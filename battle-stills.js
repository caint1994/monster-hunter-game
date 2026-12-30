// One player per battle slot. Sprite sheets are requested only for selected fighters.
// Coordinates come from the approved 1080 by 680 previews. The battle owns all stats,
// feedback numbers and outcomes. This renderer only paints poses and move effects.
(() => {
'use strict';
const w=window, d=document;
const hosts=['player','enemy'].map(side=>d.getElementById(side+'BattleMonster'));
if(!hosts.every(Boolean))return;
const media=w.matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>media.matches||d.documentElement.classList.contains('scanborn-reduced-motion');
// Let CSS reveal the portrait immediately, even between frames or on a settled result.
const style=d.createElement('style');
style.textContent=`
@media (prefers-reduced-motion: reduce){
 [data-battle-stills] > .battle-still-layer{display:none!important}
 [data-battle-stills] > img{visibility:visible!important}
}
.scanborn-reduced-motion [data-battle-stills] > .battle-still-layer{display:none!important}
.scanborn-reduced-motion [data-battle-stills] > img{visibility:visible!important}`;
d.head.append(style);
const registry=new Map(), variants=new Map(), slots=new Map(), sheets=new Map();
const norm=s=>String(s||'').trim().toLowerCase().replaceAll('’',"'");
const now=()=>performance.now();
let raf=0, bite;
const C=x=>Math.min(1,Math.max(0,x)),lerp=(a,b,f)=>a+(b-a)*f;
function E(x){x=C(x);return x*x*(3-2*x)}
const R=(t,a,b)=>E((t-a)/(b-a)),P=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const rand=i=>((Math.sin(i*36.153+4.78)*43232.2)%1+1)%1;
function drawing(g,dims){
 function path(data,fill,stroke,width=1){
  const p=new Path2D(data);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
 }
 function ellipse(x,y,rx,ry,col){if(rx<=0||ry<=0)return;g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill()}
 function ring(x,y,rx,ry,col,width=2){if(rx<=0||ry<=0||width<=0)return;g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.stroke()}
 function glow(x,y,r,col){if(r<=0)return;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
 function line(x,y,X,Y,col,width){if(width<.01)return;g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function fangs(t,x,y,start=1.17,size=1){
  const i=Math.floor((t-start)*20+1e-6);
  if(bite?.naturalWidth&&i>=0&&i<32)g.drawImage(bite,i%8*250,(i>>3)*210,250,210,x-250*size,y-210*size,500*size,420*size);
 }
 return {C,E,lerp,R,P,rand,TAU:2*Math.PI,path,ellipse,ring,glow,line,fangs,dims};
}
function sheetURL({name,radiant}){return (radiant?'assets/radiant/':'assets/stills/')+name.toLowerCase()+'.webp?v='+(!radiant&&name==='Nebuloom'?'2':'1');}
function load(rig){
 if(rig.remake)return rig.sheet;
 const {name,radiant}=rig;
 if(sheets.has(rig))return sheets.get(rig);
 const img=new Image();
 img.decoding='async';
 img.onload=wake;
 img.onerror=()=>{if(sheets.get(rig)===img)sheets.delete(rig);wake()};
 sheets.set(rig,img);
 img.src=sheetURL(rig);
 if(!bite&&['Blazetail','Infernodrake','Thundermaw','Frosttitan','Tremormaw','Frosthorn','Glacierfang'].includes(name)){
  bite=new Image();bite.src='assets/emberfang/bite.webp?v=20261221-stills1';
 }
 return img;
}
function rigFor(img){
 if(!img)return;
 const name=String(img.alt||'').replace(/^Radiant /,''),base=registry.get(name);
 const radiant=img.dataset?.radiant==='true'||name!==img.alt;
 const active=w.ScanbornRemakes?.get(name,radiant);
 if(active){active.lookup??=indexMoves(active.moves);return active}
 // Keep a visible fighter mounted even when a separate close-up evicts the warm cache.
 for(const slot of slots.values())if(slot.img===img&&slot.rig.remake&&slot.rig.name===name&&slot.rig.radiant===radiant)return slot.rig;
 if(img.dataset?.radiant!=='true'&&name===img.alt)return base;
 if(!variants.has(name)){
  const variant=base?.makeRadiant?.()||w.ScanbornRadiantStills?.make(name,base);
  if(!variant)return;
  variants.set(name,{...variant,radiant:true,lookup:indexMoves(variant.moves)});
 }
 return variants.get(name);
}
function restore(p){
 if(p.scene)w.ScanbornRemakes.clearScene(p);
 p.img.style.visibility='';p.layer.style.visibility='hidden';
 p.host.style.zIndex=p.baseZ;
}
function mount(host){
 if(!hosts.includes(host))return;
 const art=host.querySelector('.battle-artwork'),img=art?.querySelector('img'),rig=rigFor(img),old=slots.get(host);
 if(old&&old.img===img&&old.rig===rig&&old.layer.isConnected)return old;
 if(old){restore(old);old.layer.remove();delete old.art.dataset.battleStills;slots.delete(host)}
 if(!rig)return;
 const layer=d.createElement('canvas'),g=layer.getContext('2d');
 if(!g)return;
 const side=host===hosts[0]?1:-1;
 layer.className='battle-still-layer';layer.setAttribute('aria-hidden','true');
 if(rig.remake){
  layer.dataset.remake="true";
  if(rig.name==="Emberfang"&&!rig.radiant)layer.classList.add("emberfang-still-layer");
 }
 layer.style.cssText='display:block;position:absolute;pointer-events:none;visibility:hidden;max-width:none!important;max-height:none!important;z-index:2;top:50%;left:50%';
 layer.style.setProperty('transform','translate(-50%,-50%) scaleX('+(-side)+')','important');
 art.append(layer);
 const p={host,art,img,layer,g,side,rig,baseZ:host.style.zIndex,draw:drawing(g,rig.dims),at:now(),index:0,guardUntil:0,signatureUntil:0};
 slots.set(host,p);
 try{w.ScanbornBattleAudio?.prepareVoice?.(rig.name,!!rig.radiant)}catch{}
 if(!reduced())p.sheet=load(rig);
 return p;
}
function refresh(){
 for(const host of hosts)mount(host);
 // Release references to decoded atlases after team changes.
 for(const rig of sheets.keys())if(!Array.from(slots.values()).some(p=>p.rig===rig))sheets.delete(rig);
 wake();
}
function indexMoves(moves){
 const lookup=new Map(moves.map((m,i)=>[norm(m.name),i]));
 for(const [i,m] of moves.entries())for(const alias of m.aliases||[])if(!lookup.has(norm(alias)))lookup.set(norm(alias),i);
 return lookup;
}
function register(name,moves,names,dims,frame,makeRadiant){
 registry.set(name,{name,moves,names,dims,frame,makeRadiant,lookup:indexMoves(moves)});
 variants.delete(name);
 refresh();
}
// Slot 21 is a dedicated role action. Only victory and defeat end playback.
const terminal=i=>i===19||i===20;
const attacking=i=>(i>0&&i<16)||i===21||i>=23;
function start(p,index,delay=0,from=0,cinema=false){
 if(!p||p.terminal||reduced()||d.hidden)return false;
 const at=now()+Math.max(0,delay),job={index,at,from,cinema,reactionPending:index>=17&&index<=20};
 if(delay)p.pending=job;
 else {p.pending=null;Object.assign(p,job)}
 if(terminal(index))p.terminal=true;
 p.settled=false;p.next=0;wake();return true;
}
// Align the first contact to the game's 340ms impact, retaining anticipation and recovery.
function sample(p,ms){
 const {index:i,rig:r,from}=p, spec=r.moves[i],end=spec.duration;
 let t;
 if(i===0)t=(ms/1000)%end;
 else if(i===17)t=.88+ms/500;
 else if(i===20)t=.68+ms/850;
 else if(i===19)t=ms/800;
 else if(i===16||i===18||spec.self===true||/^(Healing Wave|Nature's Guard|Starfall Shift)$/.test(spec.name)){
  t=from+ms/505;
  if(i===12&&!spec.self&&t>=1.98)t=end;
 }else{
  const contact=spec.contact,impact=p.cinema?2050:340;
  t=ms<impact?contact*ms/impact:contact+(ms-impact)/(p.cinema?740:410);
 }
 if(t>=end){
  if(terminal(i)){p.settled=true;t=end-.01}
  else{p.index=0;p.at=now();p.from=0;p.cinema=false;t=0}
 }
 // Rigs with separate moving parts and shadow doubles reuse their decoded sheet.
 const pose=r.frame(r.moves[p.index],t,p.g,p.draw,p.index,p.sheet,p.signalTaken);
 // Both forms can share this registration. Swap the two paint passes only
 // after selecting a normal pose, outside the Radiant adapter.
 if(pose.ownEffects||r.radiant||!w.ScanbornNormalFX)return pose;
 return w.ScanbornNormalFX.frame(r,p.index,t,p.g,p.draw,pose);
}
// Flight and recoil can pull these fighters behind their idle positions.
// Include the final afterimage of a dash on wide fields.
const rearReach={
 Sicklecap:212,Phantarc:230,Spartant:242,Ginkata:234,Wickid:254,
 Tundrum:240,Maplance:296,Galemur:330,Solotl:306,Brontide:284,
 Spirlock:266,Skirmusk:304,Aureign:260,Orcaldera:250,Pangavolt:260
};
function paint(p,clock){
 if(p.pending&&clock>=p.pending.at){Object.assign(p,p.pending);p.pending=null}
 const {layer,g,art,rig,side}=p;
 if(!p.sheet?.naturalWidth||p.failed)return;
 const box=art.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const other=hosts[side===1?1:0].querySelector('.battle-artwork')?.getBoundingClientRect();
 const previous=p.index;
 if(rig.remake){
  const name=w.ScanbornRemakes.paint(p,clock,box,other);
  reaction(p,previous);
  present(p,clock,name);return;
 }
 const scale=Math.min(box.width/339,box.height/321,.83);
 const distance=other?.width?Math.abs(other.left+other.width/2-box.left-box.width/2):box.width;
 const gap=Math.min(distance,scale*700);
 // Oaklord's flowering arch surrounds the caster, reaching past both sides
 // of the body. Leave room for the outside branches on a narrow screen.
 const pad=rearReach[rig.name]?scale*rearReach[rig.name]:rig.radiant&&rig.name==='Oaklord'?Math.max(gap*.53,scale*216):Math.min(box.width*.53,scale*216);
 const width=gap+2*pad,height=scale*494;
 const density=Math.min(3,w.devicePixelRatio||1);
 const cw=Math.ceil(width*density),ch=Math.ceil(height*density);
 if(cw!==layer.width||ch!==layer.height){layer.width=cw;layer.height=ch}
 layer.style.setProperty('width',width+'px','important');
 layer.style.setProperty('height',height+'px','important');
 layer.style.left='calc(50% + '+(side*gap/2)+'px)';
 const frame=sample(p,Math.max(0,clock-p.at)),{k,x,y,ghost,fx,under}=frame;
 reaction(p,previous);
 const dw=frame.width;
 g.resetTransform();g.clearRect(0,0,cw,ch);
 // Source poses face left. Mirror the entire player canvas, including attack trails.
 const sx=Math.max(1,gap)/517;
 const zoom=frame.zoom??1;
 g.setTransform(-density*sx*zoom,0,0,density*scale*zoom,(width-pad+300*sx*zoom)*density,(height/2-362*scale*zoom)*density);
 for(const f of under)f();
 g.save();g.beginPath();g.rect(-300,-200,1800,726);g.clip();
 const xx=p.index===19&&!frame.freeFlight?300:x;
 function stamp(offset,alpha){
  g.save();g.translate(xx+offset,y);g.scale(-scale/sx,1);g.globalAlpha=alpha;
  if(rig.radiant){
   // The two-pixel gutter prevents colour bleed between neighbouring held poses.
   const c=rig.columns;
   g.drawImage(p.sheet,k%c*300+2,Math.floor(k/c)*300+2,296,296,-dw/2,-dw/2,dw,dw);
  }else{
   const [sw,sh]=rig.dims[k],dh=dw*sh/sw;
   // Keep the base of Tremormaw’s coils planted as its jaw extends.
   g.drawImage(p.sheet,k%5*448+3,Math.floor(k/5)*448+3,sw,sh,(frame.rightInset??dw/2)-dw,146-dh,dw,dh);
  }
  g.restore();
 }
 if(ghost>0){stamp(-54,ghost*.16);stamp(-27,ghost*.24)}
 stamp(0,1);g.restore();
 // Hit and defeat previews include a demonstration attacker. Live battles already have one.
 if(frame.reactionFX||rig.reactionFX||(p.index!==17&&p.index!==20))for(const f of fx)f();
 w.ScanbornNormalFX?.energyAccent?.(rig,p.index,clock-p.at,g,p.draw);
 present(p,clock,rig.names[k]);
}
function reaction(p,previous){
 const {rig,side}=p;
 // A delayed reaction only sounds if its first frame actually plays. Leave
 // the entrance clear for the cry and play one idle sound on returning.
 const firstRest=previous!==0&&p.index===0&&!p.playedRest;
 if(firstRest||p.reactionPending){
  p.reactionPending=false;
  if(firstRest)p.playedRest=true;
  if(p.index===previous||firstRest){
   try{w.ScanbornBattleAudio?.reaction?.(rig.name,!!rig.radiant,p.index,side===1?'player':'enemy')}catch{}
  }
 }
}
function present(p,clock,pose){
 const {art,layer,rig}=p;
 p.host.style.zIndex=attacking(p.index)?'4':p.baseZ;
 layer.dataset.pose=pose;layer.dataset.move=rig.moves[p.index].name;
 layer.style.visibility='visible';p.img.style.visibility='hidden';art.dataset.battleStills='true';
 p.next=clock+(p.index===0?(rig.remake?66:90):32);
}
function tick(t){
 raf=0;
 if(d.hidden||reduced())return;
 let running=false;
 for(const p of slots.values()){
  if(!p.art.isConnected||!p.host.offsetWidth||!p.sheet?.naturalWidth||p.failed||p.settled)continue;
  try{if(!p.next||t>=p.next||p.pending?.at<=t)paint(p,t);running=true}
  catch(error){p.failed=true;restore(p);delete p.art.dataset.battleStills;console.warn('Battle pose fallback',p.rig.name,error)}
 }
 if(running)wake();
}
function wake(){if(!raf&&!d.hidden&&!reduced()&&slots.size)raf=requestAnimationFrame(tick)}
function preference(){
 for(const p of slots.values()){
  if(d.hidden||reduced())restore(p);
  else{p.sheet=load(p.rig);p.next=0;p.settled=false}
 }
 wake();
}
function move(target,source,title){
 const p=mount(source);
 if(!p||reduced()||d.hidden||!p.sheet?.naturalWidth||p.failed)return false;
 const key=norm(title),own=target===source;
 let i=p.rig.lookup.get(key);
 if(key==='soul drain')i=12;
 if(own){
  if(p.rig.remake&&i!==undefined&&(p.rig.moves[i].self||[16,18].includes(i)||i===21&&/fortify|team heal/.test(key))){
   if(i===16||p.rig.moves[i].guard||key==='fortify')p.guardUntil=now()+3100;
  }else if((i===12||i===21)&&p.rig.moves[i].self===true){if(p.rig.moves[i].guard)p.guardUntil=now()+3100}
  else if(i===12&&/guard|healing|^starfall shift$/.test(key)){if(key.includes('guard'))p.guardUntil=now()+3100}
  else if(/guard|block|brace|shield|fortify|firewall/.test(key)){i=16;p.guardUntil=now()+3100}
  else if(/heal|reconstruct|renewal|reboot|focus|amplify|battery|accelerate/.test(key)){
   if(attacking(p.index)&&now()-p.at<1250)return false;
   i=18;
  }else return false;
 }else{
  if(i===15&&now()<p.signatureUntil)return true;
  if(i===undefined)i=/heavy attack/.test(key)?4:/attack|quick strike|physical/.test(key)?1:/energy|special/.test(key)?2:undefined;
  if(i===undefined)return false;
  p.guardUntil=p.rig.moves[i]?.guard?now()+3100:0;
 }
 return start(p,i);
}
function hit(host,delay){
 const p=mount(host);if(!p)return;
 const guarded=now()+delay<p.guardUntil;
 p.guardUntil=0;
 start(p,guarded?(p.rig.remake?22:16):17,delay,guarded?.99:0);
}
function finish(winner,loser){
 for(const [art,i] of [[winner,19],[loser,20]]){
  const p=mount(art?.parentElement);
  if(p&&art===p.art)start(p,i,650);
 }
}
function surge(name,source,done,signalTaken){
 const p=mount(source);
 if(!p||p.rig.name!==name||!p.sheet?.naturalWidth||p.failed||!start(p,15,0,0,true))return false;
 p.signatureUntil=now()+3600;
 // Memory Vault shows one returning shard for every five Signal taken.
 p.signalTaken=Number.isFinite(signalTaken)?Math.max(0,Math.min(25,signalTaken)):undefined;
 let ended=false,sound;
 try{sound=w.ScanbornBattleAudio?.play({kind:'surge',monster:name,radiant:!!p.rig.radiant,side:p.side===1?'enemy':'player',type:source.dataset?.element,delay:2050});}catch{}
 function end(){
  if(ended)return;
  ended=true;clearTimeout(timer);d.removeEventListener('visibilitychange',end);
  // Recorded signature tails can finish over the recovery, even after combat resumes.
  try{if(d.hidden||!sound?.recording)sound?.stop();}catch{}
  done?.();
 }
 const timer=setTimeout(end,2700);
 d.addEventListener('visibilitychange',end);
 return true;
}
const originalSurge=w.scanbornSurges?.play;
if(originalSurge)w.scanbornSurges.play=function(name,title,source,target,audio,done,signalTaken){
 if(!registry.has(name)&&!variants.has(name)&&!mount(source)?.rig.remake)return originalSurge.apply(this,arguments);
 return surge(name,source,done,signalTaken);
};
function overlay(g,source,target,title){
 const img=source?.querySelector?.('.creature-artwork')?.querySelector?.('img');
 if(img?.alt!=='Emberfang'||img.dataset?.radiant==='true')return;
 return w.ScanbornNormalFX?.overlay(g,drawing(g),img.alt,title,source===target,source===hosts[0]?1:-1);
}
// The scanner and training share a close-up camera. Neither owns a battle slot.
async function closeUp(img,canvas){
 const name=img.alt.replace(/^Radiant /,''),radiant=img.dataset.radiant==='true'||img.alt!==name;
 if(w.ScanbornRemakes?.has(name)){
  try{
   const current=await w.ScanbornRemakes.prepare(name,radiant);
   return w.ScanbornRemakes.closeUp(current,canvas);
  }catch{ /* The original close-up remains available on slow or failed connections. */ }
 }
 const ember=name==='Emberfang'&&!radiant;
 const atlas=new Image(),g=canvas.getContext('2d');
 if(!g)return null;
 atlas.decoding='async';
 atlas.src=ember?'assets/emberfang/poses.webp?v=20261221-stills1':sheetURL({name,radiant});
 await Promise.all([atlas.decode(),ember?null:w.ScanbornArtwork?.loadMotion(name,radiant)]);
 const rig=ember?null:rigFor(img);
 if(rig?.remake)return w.ScanbornRemakes.closeUp(rig,canvas);
 if(!ember&&!rig)return null;
 const draw=drawing(g,rig?.dims);
 function pose(i,ms){
  if(ember){
   const k=i===0?[13,12,11,12][Math.floor(ms/128)%4]
    :i===16?Math.min(10,6+Math.floor(ms/90),6+Math.max(0,Math.floor((1450-ms)/130)))
    :i===19?ms<250?13:ms<1350?23:ms<1550?11:22
    :i===20?ms<310?5:ms<1020?4:3
    :ms<145?24:ms<245?2:ms<360?14:ms<470?16:ms<600?1:ms<740?0:ms<885?18:ms<1060?19:21;
   return {k,x:300,y:360,width:410,height:410*427/560,sw:560,sh:427,sx:k%5*560,sy:Math.floor(k/5)*427};
  }
  const move=rig.moves[i];
  let t;
  if(i===0)t=(ms/1000)%move.duration;
  else if(i===16)t=ms/505;
  else if(i===19)t=ms/800;
  else if(i===20)t=.68+ms/850;
  else t=ms<600?move.contact*ms/600:move.contact+(move.duration-move.contact)*C((ms-600)/720);
  if(i===16||terminal(i))t=Math.min(move.duration-.01,t);
  const f=rig.frame(move,t,g,draw,i,atlas),{k,width,detail}=f;
  if(radiant)return {k,detail,x:f.x,y:f.y,width,height:width,sw:296,sh:296,
    sx:k%rig.columns*300+2,sy:Math.floor(k/rig.columns)*300+2};
  const [sw,sh]=rig.dims[k],height=width*sh/sw;
  return {k,detail,x:f.x+(width/2-(f.rightInset??width/2)),y:f.y+146-height/2,width,height,sw,sh,
    sx:k%5*448+3,sy:Math.floor(k/5)*448+3};
 }
 const ref=pose(0,0),air=ember||['Emberfang','Prismwing','Zephyris','Gustrel','Luminala','Tempestalon','Nebuloom','Astralume','Solmystra','Mourveil','Cindergeist','Smokewraith','Psionyx','Phantarc','Wickid','Maplance','Brontide','Orcaldera'].includes(name);
 const size=512,scale=(name==="Zephyris"?380:411)/Math.max(ref.width,ref.height);
 // The impact accent is drawn only at contact. It leaves no trail in idle.
 const element=img.parentElement?.className.match(/type-([a-z]+)/)?.[1];
 const accent=({fire:'#ff8838',water:'#42d4ff',earth:'#f7ac64',electric:'#ffd83c',frost:'#80ecff',leaf:'#87f680',shadow:'#d094ff',wind:'#7bf8e1',light:'#ffdb79',toxic:'#cda0ff',metal:'#a8cbef',psychic:'#f697ff',undead:'#9bf8ca',insect:'#c1ef62',warrior:'#ff866c'})[element]||'#8deaff';
 function streaks(ms){
  const a=P(ms,340,517,607,770);
  if(!a)return;
  g.save();g.lineCap='round';
  for(let j=0;j<24;j++){
   const theta=j*Math.PI/12.0+.05*rand(j+7),x=Math.cos(theta),y=Math.sin(theta);
   const r=202+rand(j)*55-(ms-450)*.13;
   g.globalAlpha=a*(.17+.46*rand(j+3));
   draw.line(246+x*r,244+y*r,246+x*(r+32+rand(j)*80),244+y*(r+32+rand(j)*80),j%4?'#ffffff':accent,1+rand(j)*2.6);
  }
  g.restore();
 }
 function contact(ms){
  const u=(ms-510)/425;if(u<0||u>=1)return;
  g.save();g.globalCompositeOperation='lighter';
  if(element==='light'){
   // A prismatic strike centres on the space in front of the wings.
   const q=R(u,0,.76),opacity=P(u,0,.25,.37,.91);
   g.save();g.translate(60,355);g.rotate(.17*q);
   g.globalAlpha=opacity;
   for(let j=0;j<8;j++){
    g.rotate(draw.TAU/8);const len=(j%2?66:112)*q;
    g.fillStyle=['#fff4aa','#ff88c2','#66eaff','#b086ff'][j%4];
    g.beginPath();g.moveTo(0,-8);g.lineTo(len,0);g.lineTo(0,8);g.closePath();g.fill();
   }
   draw.glow(0,0,64,'#fff3b5db');g.restore();
  }
  // Keep the scanner's small impact particles, leaving the attack pose clear of slashes.
  const q=C((u-.1)/.87);
  if(q){
   g.globalAlpha=1-q;
   for(let j=0;j<23;j++){
    const ang=rand(j+114)*Math.PI*2,r=24+(20+rand(j)*99)*Math.sqrt(q),dx=Math.cos(ang),dy=Math.sin(ang);
    const x=94+r*dx,y=291+r*dy+43*q*q;
    if(element==='frost'&&j%2){
     g.save();g.translate(x,y);g.rotate(ang+q);g.scale(1-q*.5,1-q*.5);
     draw.path('M-15 0 L2 -6 L26 0 L2 6Z','#6ebeff','#c8faff',1);
     draw.path('M-15 0 L2 -6 L26 0Z','#efffff');g.restore();
    }else if(element==='fire'){
     draw.glow(x+44,y-64*q,11*(1-q),'#ff7121f5');
     draw.line(x+44,y-64*q,x+44+dx*12,y-64*q+dy*12,'#ffd376',3*(1-q));
    }else draw.line(x,y,x+dx*18*(1-q),y+dy*18*(1-q),j%3?accent:'#fff',1+rand(j+1)*3);
   }
  }
  g.restore();
 }
 return function render(action,ms,still=false,effects=false){
  const attack=action===1;
  const s=pose(action,ms),wave=still||action!==0?0:Math.sin(ms*(air?.0039:.0032));
  const prep=attack?P(ms,55,290,325,485):0,hit=attack?P(ms,313,605,660,1075):0;
  const zoom=attack?1-.27*(1-R(ms,0,240))-.08*prep+.17*hit:1;
  const reach=s.detail?.reach||0;
  const z=ember?1.32*zoom:Math.min(scale*zoom,(attack?496:457)/Math.max(s.width+reach,s.height),
    reach?432/s.height:Infinity);
  const width=s.width*z,height=s.height*z;
  // Keep the original foot registration and compress the arena's horizontal travel.
  const cx=256+20*prep-23*hit-(s.x-ref.x)*(attack?.091:.55);
  const cy=252+(s.y-ref.y)*scale*(attack?.52:.84)+wave*(air?8:2.8)+10*prep-10*hit;
  const x=ember?cx-width/2:Math.max(6+reach*z,Math.min(size-width-6,cx-width/2));
  const y=ember?cy-height/2:Math.max(6,Math.min(size-height-6,cy-height/2));
  g.setTransform(canvas.width/size,0,0,canvas.height/size,0,0);
  g.clearRect(0,0,size,size);
  g.save();g.imageSmoothingQuality='high';
  if(attack&&effects)streaks(ms);
  g.drawImage(atlas,s.sx,s.sy,s.sw,s.sh,x,y,width,height);
  // Reproject only the actor's details into the scanner camera. Keep
  // attack trails, opponents and all other battle effects off this canvas.
  if(!still&&s.detail){
   g.save();g.translate(x+width/2,y+height/2);g.scale(-z,z);g.translate(-s.x,-s.y);
   s.detail.draw(g,atlas);g.restore();
  }
  if(attack&&effects)contact(ms);
  g.restore();
  canvas.dataset.pose=String(s.k);
 };
}
async function scanner(img,canvas){
 const render=await closeUp(img,canvas);
 if(!render)return null;
 return function play(ms,still=false){
  const attack=!still&&ms<1320;
  render(attack?1:0,still?0:attack?ms:ms-1320,still,true);
 };
}
// Training reactions are local and interruptible. A completed set holds its
// final pose without continuing to request frames. Never wait on artwork to play.
function training(canvas,{name,radiant}){
 canvas.hidden=true;
 if(!w.ScanbornArtwork?.names.includes(name))return null;
 const actions={idle:0,attack:1,defend:16,victory:19,defeat:20};
 const img={alt:name,dataset:{radiant:String(radiant===true)}};
 let render,loading=false,disposed=false,request=0,index=0,startAt=0,next=0;
 const observer=new MutationObserver(sync);
 function destroy(){
  disposed=true;
  if(request)cancelAnimationFrame(request);
  observer.disconnect();
  d.removeEventListener('visibilitychange',sync);
  media.removeEventListener?.('change',sync);
  canvas.hidden=true;
  render=null;
 }
 function tick(t){
  request=0;
  if(disposed||!canvas.isConnected)return destroy();
  if(d.hidden||reduced()){canvas.hidden=true;return}
  if(t>=next){
   let ms=Math.max(0,t-startAt);
   if((index===1&&ms>=1320)||(index===16&&ms>=1450)){
    index=0;startAt=t;ms=0;
   }
   try{render(index,ms)}catch{return destroy()}
   canvas.hidden=false;
   next=t+(index===0?100:40);
   if(terminal(index)&&ms>=3000)return;
  }
  request=requestAnimationFrame(tick);
 }
 function sync(){
  if(disposed)return;
  if(d.hidden||reduced()){
   if(request)cancelAnimationFrame(request);
   request=0;canvas.hidden=true;return;
  }
  if(render){
   next=0;
   if(!request)request=requestAnimationFrame(tick);
  }else if(!loading){
   loading=true;
   canvas.width=canvas.height=256;
   closeUp(img,canvas).then(draw=>{
    if(disposed)return;
    if(!draw)return destroy();
    render=draw;startAt=now();sync();
   }).catch(destroy);
  }
 }
 function play(action){
  if(disposed||!Object.hasOwn(actions,action))return;
  index=actions[action];startAt=now();sync();
 }
 observer.observe(d.documentElement,{attributes:true,attributeFilter:['class']});
 d.addEventListener('visibilitychange',sync);
 media.addEventListener?.('change',sync);
 sync();
 return {play,destroy};
}
w.ScanbornStills=Object.freeze({refresh,register,move,hit,finish,surge,overlay,scanner,training});
for(const host of hosts)new MutationObserver(refresh).observe(host,{childList:true,subtree:true,attributes:true,attributeFilter:['data-radiant','alt']});
new MutationObserver(preference).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
media.addEventListener?.('change',preference);
d.addEventListener('visibilitychange',preference);
w.addEventListener('resize',preference);
if(w.IntersectionObserver){const io=new IntersectionObserver(wake);for(const h of hosts)io.observe(h)}
})();
