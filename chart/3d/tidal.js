'use strict';
// Tidal Coast. The parent owns team health and battles. The chart owns errands,
// discoveries and how many of the two one-time treatments have been used.
const tidal=(()=>{
 const crew={
  surfClinic:['Medic Pearl','eira'],fishMarket:['Trader Finn','merchant'],
  sailLoft:['Sailmaker Tess','pippa'],tideLab:['Dr. Cleo','juno'],
  lifeboat:['Coxswain Beck','sailor'],stormTower:['Keeper Mara','sora']
 };
 for(const b of tidalDoors){
  areaNames[b.kind]=b.name;
  people[b.kind]=b.kind+'Host';
  names[people[b.kind]]=crew[b.kind][0]
 }
 const hostSkin=kind=>crew[kind]?.[1];
 const walkers=[
  ['tidePip','Kai','nova',11,19,8],['tideDot','Fisher Dot','anvil',21,25,6],
  ['tideMae','Weaver Mae','mira',16,34,7],['tideRen','Diver Ren','rowan',36,18,7],
  ['tideJo','Lifeguard Jo','terra',42,36,6],['tideTia','Pilot Tia','sora',59,24,6]
 ].map(([kind,name,skin,x,y,dx],i)=>{
  names[kind]=name;
  return {kind,skin,x,y,dx,dy:0,start:{x,y},walker:true,dir:'down',delta:1,delay:i*91,duration:330+i%3*47,walk:0}
 });
 const shells=[
  [11,33,'Sunset fan','West of the Sail Loft','#ff976e'],
  [34,9,'Moon pearl','On the bluff above the lab','#9cd9ff'],
  [50,41,'Lagoon star','Below the Rescue Station','#38e6c4'],
  [71,36,'Rose cockle','On the far eastern beach','#ff9dbe'],
  [60,11,'Crown shell','Above the Storm Tower','#fadb63']
 ].map(([x,y,name,hint,color],n)=>({x,y,name,hint,color,n,kind:'tideCache'+n,type:'treasure',action:'Search'}));
 const buoys=[[55,31],[38,38],[68,32]].map(([x,y],n)=>({x,y,n,type:'treasure',kind:'tideBuoy'+n,action:'Light'}));
 const kite={x:29,y:12,kind:'tideKite',type:'treasure',action:'Untangle'};
 const portraits=Object.fromEntries([...walkers.map(a=>[a.kind,a.skin]),...tidalDoors.map(o=>[people[o.kind],hostSkin(o.kind)])]);
 const state=()=>progress.field?.tide||tideRecords();
 const storm=()=>!previewMode&&progress.stage===4&&!!progress.field&&!progress.field.cleared.includes(1);
 const kits=p=>Number(p.watch===2)+Number(p.kite===3)-p.used;
 const nextLight=p=>buoys.find(o=>!p.lit.includes(o.n))?.kind||'lifeboat';
 // A local return remains available to older coast saves without a pier record.
 function returnToCoast(){
  if(tidalRooms.includes(scene))changeRoom('coast');
  else if(region()==='cove')enterRegion('coast',76,25,'left');
  else if(scene!=='coast')travelKnown(1)
 }
 function service(kind){
  if(scene===kind)return go(kind);
  returnToCoast();
  if(scene==='coast'){
   closePanel();
   const o=objectFor(kind);
   if(o)walkTo(o,o,()=>go(kind))
  }
 }
 function items(){
  if(previewMode)return [];
  const p=state(),list=shells.filter(o=>!p.found.includes(o.n));
  if(p.kite===1)list.push(kite);
  if(p.watch===1)list.push(...buoys.filter(o=>!p.lit.includes(o.n)));
  return list
 }
 function collect(o){
  if(distance(player,o)>1||!items().some(v=>v.kind===o.kind))return;
  const p=state();
  if(o.kind===kite.kind){
   p.kite=2;remember(true);
   return talk('tidePip',['The tail is tangled in a fishing line. You slip it free and wind the string back onto the reel.'],'Return to Kai',()=>go('tidePip'))
  }
  if(o.kind.startsWith('tideBuoy')){
   p.lit.push(o.n);remember(true);
   const done=p.lit.length===3;
   return talk(people.lifeboat,[done?'All three lights are green. Beck waves from the station.':'The lens clicks into place. '+p.lit.length+' of 3 lights are guiding boats home.'],done?'Return to Beck':'Next buoy',()=>go(nextLight(p)))
  }
  p.found.push(o.n);remember(true);
  openPanel('tideFind',{n:o.n});sayLive(o.name+' discovered. Fast travel unlocked.')
 }
 function kit(){
  const p=state();
  if(previewMode||kits(p)<1)return;
  const team=chartHost.party();
  if(!team?.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max)){modal.kitMessage='Your team is already at full health.';return}
  if(!chartHost.party('centre')){modal.kitMessage='Could not heal. You kept your kit.';return}
  p.used++;remember(true);closePanel();towns.refreshAfterBattle();toast('Field kit used  ·  Team restored')
 }
 function reward(key,completed){
  const p=state();
  if(p[key]!==completed-1)return;
  p[key]=completed;remember(true);
  toast('Field kit earned  ·  Coast map → Jobs',3200)
 }
 function chat(o){
  const a=walkers.find(w=>w.kind===o.kind);
  a.to=null;a.dir=facing(a,player);a.delay=1600;
  const p=state(),say=(line,label,target)=>talk(a.kind,[line],label,()=>go(target));
  switch(a.kind){
   case 'tidePip':
    if(previewMode||p.kite===3)return talk(a.kind,['My dad spots my kite from the ferry. See the fork in the tail? That’s how he knows it’s mine.']);
    if(p.kite===2)return talk(a.kind,['You saved the tail! Dad will see it on his way home. Take this field kit to heal your team when you need it.'],'Fly the kite',()=>reward('kite',3));
    if(p.kite===1)return say('I saw the red tail just past the market roof.','Find the kite','tideKite');
    return talk(a.kind,['A gust snatched my kite! Dad looks for it on his way back to port. Can you check behind the market? I’ve got a field kit for you.'],'Find the kite',()=>{p.kite=1;remember(true);go('tideKite')});
   case 'tideDot':return say('A shell glinted up on the bluff above the lab. Find one and you can jump back to that spot from your Coast map.','Visit Tide Lab','tideLab');
   case 'tideMae':return say('We used to stitch every sail by hand. Tess still sews a little gold fish into every hem for luck.','Meet Tess','sailLoft');
   case 'tideRen':return !objectFor('Coralith')?say('The lab has a living reef in its window. Wait for the tiny blue fish to dart between the branches.','Visit Tide Lab','tideLab'):say('I followed Coralith down to the tide pools. Those pink branches light up right before a wave breaks.','Find Coralith','Coralith');
   case 'tideJo':return say(p.watch===2?'I can swim the whole channel by the light of those buoys now.':'Beck needs a hand with the channel lights. You’ll find him under the orange roof.','Rescue Station','lifeboat');
   case 'tideTia':return storm()?say('That’s my sister’s boat! The tower is flashing purple. She’s steering straight at the reef!','Stop Stormvex','escapee'):say('My sister made it past the reef. She’s taking the long way home, past the bell.','Brinebell Cove','east')
  }
 }
 function counter(kind){
  const p=state(),who=people[kind],say=(line,label,target)=>talk(who,[line],label,()=>go(target));
  switch(kind){
   case 'surfClinic':return previewMode?toast('Treatment is available on your own journey.'):towns.clinic();
   case 'fishMarket':return previewMode?toast('The market is available on your own journey.'):towns.shop();
   case 'sailLoft':return say(p.kite===3?'There goes Kai’s kite. That red tail used to be the corner of a rescue sail.':'I made Kai a kite from an old rescue sail. Look for a red tail down by the ferry.','Find Kai','tidePip');
   case 'tideLab':{
    const next=species.find(k=>!progress.sightings.includes(k));
    return next?say('The cove bell needs three wild marks. You have '+coastalBonds()+' of 3. I’ll show you where '+next+' lives.','Find '+next,next):say('All three marks! Take them to the workshop in Brinebell Cove.','Brinebell Cove','east')
   }
   case 'lifeboat':
    if(previewMode||p.watch===2)return talk(who,['Three steady green lights. Even on a foggy night I can guide a boat through that channel now.']);
    if(p.lit.length===3)return talk(who,['That’s the last one! We can send the rescue crew out even in fog. Here’s a field kit for the road.'],'Take field kit',()=>reward('watch',2));
    if(p.watch===1)return say('I can see '+p.lit.length+' of 3 lights from here. Turn the next lens until it clicks.','Next buoy',nextLight(p));
    return talk(who,['The storm jammed three buoy lights. Will you turn the lenses back to green? I’ll pack you a field kit.'],'Light the buoys',()=>{p.watch=1;remember(true);go(nextLight(p))});
   case 'stormTower':return storm()?say('Every time I turn the lamp, Stormvex bends the beam back onto the rocks. It’s right outside!','Stop Stormvex','escapee'):say('Look through the glass. That little teal flag means the crew made it through. The way to the cove is clear.','Brinebell Cove','east')
  }
 }

 function glint(r,x,y,k){
  r(x-k,y,2*k+1,1,'#844840');r(x,y-k,1,2*k+1,'#844840');
  r(x-2,y-2,5,5,'#ffae29');r(x-k+1,y,2*k-1,1,'#ffe353');r(x,y-k+1,1,2*k-1,'#ffe353');r(x-1,y-1,3,3,'#fffef1')
 }
 function fly(c,x,y,t,high){
  const r=pencil(c),dx=high?19+5*Math.sin(t/735):1,dy=high?55+3*Math.cos(t/430):14;
  for(let i=0;i<dy;i++)r(x+dx*i/dy+2*Math.sin(i/dy*Math.PI),y-i,1,1,'#473e57');
  x+=dx;y-=dy;
  for(let j=-8;j<12;j++){
   const d=Math.round((j<0?(8+j)/8:1-j/12)*8);
   r(x-d,y+j,2*d+1,1,'#682e4e');
   if(d>0){r(x-d+1,y+j,d,1,j<0?'#fff5b6':'#ff4642');r(x+1,y+j,d-1,1,j<0?'#ff4642':'#ffbc40')}
  }
  for(let i=0;i<3;i++){
   const u=x-4-i*3+2*Math.cos(i+t/230),v=y+10+i*3;
   r(u-1,v,5,2,'#ab2440');r(u,v-1,3,2,'#ff6659')
  }
 }
 function ease(k){
  const v=clamp(k,0,1);return v*v*(3-2*v)
 }
 function rescuePan(x){
  if(reduced)return x;
  const elapsed=now-modal.started;
  // Follow the boat into open water, then ease back to the Seeker.
  return x+(1165-x)*ease(elapsed/950)*ease((3800-elapsed)/950)
 }
 function paint(c,t){
  const r=pencil(c),p=state(),bad=storm();
  const sailing=modal?.type==='tideClear'&&!reduced?ease((now-modal.started-650)/2200):1;
  paintTide(c,t,!bad,sailing);
  if(!previewMode)for(const s of shells){
   if(p.found.includes(s.n))continue;
   const x=px(s.x),y=py(s.y)-5,j=Math.sin(t/290+s.n);
   r(x-5,y+4,11,2,'#4e375858');glint(r,x,y,Math.round(5+j*2));
   r(x+5,y-5-j*3,2,2,'#fffbd2')
  }
  if(p.kite===1)fly(c,px(kite.x),py(kite.y),t,false);
  if(p.kite===3){
   const a=quay.pose(walkers[0]);fly(c,a.x+5,a.y-11,t,true)
  }
  for(const b of buoys){
   const x=px(b.x),y=py(b.y),on=p.lit.includes(b.n);
   r(x-8,y-3,17,4,'#29415875');r(x-5,y-17,11,16,'#2b3857');
   r(x-4,y-15,9,13,'#ee5641');r(x-4,y-7,9,3,'#ffffd4');r(x-7,y-3,15,2,'#643749');
   r(x-3,y-14,7,6,on?'#1ddfaf':'#802451');r(x-2,y-14,4,4,on?'#fcffbf':'#ff8461');
   if(on||p.watch===1&&Math.sin(t/310)>0)for(const s of [-1,1])r(x+s*8-1,y-13,3,2,on?'#d4ffb6':'#ffe946')
  }
  // The false bearing points at the reef. After the rescue the beam sweeps out to sea.
  const x=px(65),y=18*T-88,dy=bad?130+7*Math.sin(t/620):29+56*Math.sin(t/1800);
  c.save();
  const grad=c.createLinearGradient(x,y,x+190,y+dy);
  grad.addColorStop(0,bad?'#ca86ffec':'#fbffb1df');grad.addColorStop(1,bad?'#ac65ff00':'#fff5c600');
  c.fillStyle=grad;c.beginPath();c.moveTo(x,y-5);c.lineTo(x+190,y+dy-35);c.lineTo(x+190,y+dy+35);c.lineTo(x,y+5);c.fill();
  r(x-6,y-4,13,9,bad?'#be85ff':'#fffbb0');r(x-3,y-3,6,7,'#fffefa');
  c.restore()
 }
 function drawStormvex(c,a,t){
  const x=a.x,y=a.y,r=pencil(c),pic=images.Stormvex;
  c.save();
  c.fillStyle='#1c133f9c';c.beginPath();c.ellipse(x,y-1,28,7,0,0,Math.PI*2);c.fill();
  // Barcode on the splintered shipping crate.
  r(x+17,y-14,17,15,'#392c52');r(x+18,y-12,15,10,'#b5613c');r(x+20,y-11,12,7,'#fff5cd');
  for(const j of [21,23,24,27,30])r(x+j,y-10,1,5,'#292847');
  for(let i=0;i<26;i++){
   const k=i*Math.PI/13+t/780,u=x+Math.cos(k)*29,v=y-2+Math.sin(k)*7;
   r(u-1,v-1,5,3,'#a84afa');r(u,v,3,1,'#fff0ff')
  }
  if(pic.naturalWidth){
   const s=63/Math.max(pic.width,pic.height);
   c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(pic,x-pic.width*s/2,y-pic.height*s-4+2*Math.sin(t/410),pic.width*s,pic.height*s)
  }
  for(let i=0;i<14;i++){
   const k=(i*8+t/46)%60;
   r(x+Math.sin(i*13.3+k*.08)*29,y-k,2,3,i%3?'#ffffc4':'#f3a2ff')
  }
  c.restore()
 }
 function weather(c,t){
  if(!storm())return;
  const x=px(65),y=py(22);
  if(cameraX+surface.width<x-262||cameraY>y+245)return;
  c.save();
  const shade=c.createRadialGradient(x,y-61,38,x,y-61,259);
  shade.addColorStop(0,'#43146e12');shade.addColorStop(.43,'#21206955');shade.addColorStop(1,'#251f6500');
  c.fillStyle=shade;c.fillRect(x-260,y-321,520,520);
  if(!reduced){
   c.strokeStyle='#f7f8ff99';c.lineWidth=.85;c.beginPath();
   for(let i=0;i<122;i++){
    const v=(t*.20+i*127)%377,u=(i*67-v*.26+400)%360;
    c.moveTo(x+u-176,y+v-247);c.lineTo(x+u-174,y+v-254)
   }
   c.stroke()
  }
  // Short travelling arcs, with no full-screen flashes.
  const side=Math.sin(t/700)>0?1:-1;
  if(!reduced&&t%1740<720){
   c.beginPath();c.moveTo(x,18*T-88);
   for(let i=1;i<=9;i++)c.lineTo(x+side*(Math.sin(i*.33)*32+Math.sin(i*12.91+t*.016)*12),18*T-88+i*13);
   c.strokeStyle='#983afa';c.lineWidth=4;c.stroke();c.strokeStyle='#fff1ff';c.lineWidth=1.2;c.stroke()
  }
  c.restore()
 }
 function label(o,at){
  const p=state(),x=at.x,y=at.y;
  if(o.kind==='escapee'){
   const top=y-68*Z;
   sign(x,top-9,'Stormvex',1);
   hit(x-29*Z,top-22,58*Z,y-top+28,'Stormvex',()=>walkTo(o,o));return true
  }
  if(o.kind==='tidePip'&&!previewMode&&p.kite!==3){
   const cy=y-34*Z;
   disk(x,cy,11,gold,ink,1.5);text(p.kite===2?'?':'!',x,cy+1,16,ink,'center',900);
   hit(x-19,cy-19,38,38,'Talk to Kai',()=>walkTo(o,o));return true
  }
  if(o.type==='treasure'&&o.kind.indexOf('tideCache')!==0){
   drawPointer(x,y-Z*26);hit(x-23,y-Z*28-14,46,Z*28+20,o.action,()=>walkTo(o,o));return true
  }
  return false
 }
 function clearScene(d){
  const ms=now-d.started,p=City3.active()?City3.projectPier(65,22):worldPoint(px(65),py(22)-16);
  if(!reduced)for(let i=0;i<34;i++){
   const a=i*2.4,k=(ms/1850+i*.12)%1;
   disk(p.x+Math.cos(a)*k*125,p.y+Math.sin(a)*k*115-85*k,3*(1-k),i%2?aqua:gold)
  }
  const y=H*.76,w=Math.min(W-28,358);
  box((W-w)/2,y-36,w,72,14,'#112b44ef',aqua,2);
  text('Stormvex dispersed',W/2,y-11,20,cream,'center',900);
  text('Signal restored  ·  Crew safe',W/2,y+15,14,aqua,'center');
  if(ms>(reduced?800:3800)){
   const goal=objective();
   talk('marina',['See that green flag? You and '+playerPartner()+' got the crew past the reef! Now let’s get the cove bell ringing again.'],goal.title,()=>go(goal.target))
  }
 }
 // Scalloped shell motif shared between the discovery card and map.
 function shell(x,y,size,col){
  g.save();g.translate(x,y);g.scale(size/100,size/100);
  shape([[-13,21],[-24,41],[24,41],[13,21]],col,ink,3);
  for(let i=-3;i<=3;i++){
   g.save();g.translate(0,31);g.rotate(i*.36);
   const h=76-Math.abs(i)*6;
   g.beginPath();g.moveTo(0,0);g.lineTo(-14,-h+14);g.bezierCurveTo(-16,-h-8,14,-h-8,14,-h+14);g.closePath();
   g.fillStyle=col;g.fill();g.lineWidth=2;g.strokeStyle='#482e4e';g.stroke();
   shape([[0,-4],[-10,-h+16],[-3,-h+6]],'#fff9cc88');g.restore()
  }
  disk(0,20,12,'#fff2cb','#a85e59',3);disk(-3,16,5,'#fff');g.restore()
 }
 function card(d){
  const s=shells[d.n],{x,y,w,h,b,cx}=centered(368,399),mid=y+h*.35,size=Math.min(126,h*.29);
  text('HIDDEN SHELL     '+state().found.length+' / 5',cx,y+30,14,gold,'center',900);
  disk(cx,mid,size*.66,'#12334f','#30617b',2);disk(cx,mid,size*.57,'#14607b');
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,k=size*(.73+.05*Math.sin(i+(reduced?0:now)/400));
   disk(cx+k*Math.cos(a),mid+k*Math.sin(a),i%2?2:3,i%2?aqua:gold)
  }
  shell(cx,mid,size,s.color);
  text(s.name,cx,b-140,24,cream,'center',900);
  text('Fast travel unlocked',cx,b-107,16,aqua,'center');
  text('Return here from Coast map → Shells.',cx,b-82,14,'#fff','center',600,w-24);
  button(x+16,b-60,w-32,43,'Keep exploring',closePanel)
 }
 function map(d){
  const p=state(),tab=previewMode?0:d.tab||0,side=H<530&&W>540;
  const {x,y,w,h,b}=centered(side?800:436,side?474:684);
  text('Tidal Coast',x+18,y+27,20,cream,'left',900,w-172);
  button(x+w-151,y+9,96,34,'World map',openAtlas,'subtle');closeButton(x+w-27,y+26);
  const cv=maps.coast.cv,ratio=cv.width/cv.height;
  const mw=Math.min(side?w*.46:w-28,(side?h-76:Math.max(80,h-365))*ratio);
  const mh=mw/ratio,mx=side?x+14:x+(w-mw)/2,my=side?y+50+(h-62-mh)/2:y+54;
  box(mx-2,my-2,mw+4,mh+4,10,ink,'#78c4cc',1);
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,8);g.clip();g.imageSmoothingEnabled=true;
  g.imageSmoothingQuality='high';g.drawImage(cv,mx,my,mw,mh);g.restore();
  const pin=(o,tag,color,fn)=>{
   const u=mx+mw*px(o.x)/cv.width,v=my+mh*py(o.y)/cv.height,r=Math.min(10,mw/25);
   disk(u,v,r,color,ink,1.7);text(tag,u,v+1,Math.min(12,r*1.55),ink,'center',900);
   if(fn)hit(u-15,v-15,30,30,String(tag),fn)
  };
  if(tab===0){
   tidalDoors.forEach((o,i)=>pin(o.kind==='stormTower'&&storm()?{x:o.x,y:o.y-3}:o,i+1,cream,()=>go(o.kind)));
   if(storm())pin({x:65,y:22},'!',gold,()=>go('escapee'));
   for(const o of shoal){
    if(progress.field?.wild.includes(o.kind))continue;
    const u=mx+mw*px(o.x)/cv.width,v=my+mh*py(o.y)/cv.height,r=Math.min(12,mw/21);
    disk(u,v,r,'#16394b',aqua,1.5);
    g.save();g.translate(u,v);g.scale(r/16,r/16);
    drawWild(g,o.kind,0,11,'left',0,0);g.restore();
    hit(u-14,v-14,28,28,o.kind,()=>go(o.kind))
   }
  }else if(tab===1){
   if(p.kite<3)pin(p.kite===1?kite:walkers[0],'K',gold,()=>go(p.kite===1?kite.kind:'tidePip'));
   if(p.watch===1)for(const o of buoys)pin(o,p.lit.includes(o.n)?'✓':'!',p.lit.includes(o.n)?aqua:gold,p.lit.includes(o.n)?null:()=>go(o.kind))
  }else for(const n of p.found)pin(shells[n],n+1,shells[n].color,()=>warp(n));
  const here=tidalDoors.find(o=>o.kind===scene)||player;
  disk(mx+mw*px(here.x)/cv.width,my+mh*py(here.y)/cv.height,5,'#ff4853','#fff2cc',2);
  const l=side?mx+mw+12:x+14,r=x+w-14,top=side?y+53:my+mh+12,width=r-l;
  const bh=Math.min(39,(b-top-17)/6.9);
  ['Places','Jobs','Shells '+p.found.length+'/5'].forEach((name,i)=>{
   button(l+i*(width+6)/3,top,(width-12)/3,bh,name,()=>{d.tab=i},tab===i?'sea':previewMode?'off':'subtle')
  });
  const ty=top+bh+11,row=(b-12-ty)/5,rh=row-7;
  function warp(n){
   if(!state().found.includes(n))return;
   const s=shells[n];enterRegion('coast',s.x,s.y,'down');remember(true);toast(s.name+'  ·  Tidal Coast')
  }
  function pair(i,label,fn,style='subtle'){
   button(l+i%2*(width+7)/2,ty+Math.floor(i/2)*row,(width-7)/2,rh,label,fn,style)
  }
  if(tab===0){
   tidalDoors.forEach((o,i)=>pair(i,(i+1)+'   '+o.name,()=>go(o.kind)));
   pair(6,'West ferry',()=>go('captain'));pair(7,'Brinebell Cove',()=>go('east'));
   const goal=storm()?{title:'Stop Stormvex',target:'escapee'}:objective();
   button(l,ty+4*row,width,rh,goal.title+'   ›',()=>go(goal.target))
  }else if(tab===1){
   const sideJob=(i,title,label,target)=>{
    const yy=ty+i*row;
    box(l,yy,width,rh,10,'#132942',border);
    text(title,l+11,yy+rh/2,14,cream,'left',800,width*.53-14);
    if(target)button(l+width*.53,yy,width*.47,rh,label,()=>go(target),'subtle');
    else text('Complete',r-12,yy+rh/2,14,aqua,'right')
   };
   sideJob(0,'Kai’s kite',['Meet Kai','Find kite','Return kite'][p.kite],p.kite===3?null:p.kite===1?kite.kind:'tidePip');
   sideJob(1,'Lights in the fog',p.watch===0?'Meet Beck':p.lit.length===3?'Report back':'Light '+p.lit.length+'/3',p.watch===2?null:p.watch===1?nextLight(p):'lifeboat');
   if(!previewMode){
    pair(4,'Pier request',()=>go('residentA'));pair(5,'Market request',()=>go('residentB'))
   }
   text(d.kitMessage||'Kai and Beck each offer one field kit.',l+width/2,ty+3.4*row,14,dim,'center',600,width);
   const n=kits(p);
   button(l,ty+4*row,width,rh,n?'Use field kit  × '+n+'   ·   Heal team':'No field kits available',kit,n?'gold':'off')
  }else for(const s of shells){
   const yy=ty+row*s.n,found=p.found.includes(s.n);
   box(l,yy,width,rh,10,'#112940',border);
   shell(l+22,yy+rh/2,Math.min(rh-2,32),found?s.color:'#718699');
   text(found?s.name:s.hint,l+45,yy+rh/2,14,found?cream:dim,'left',700,width-(found?142:54));
   if(found)button(r-90,yy,90,rh,'Travel',()=>warp(s.n),'sea')
  }
 }
 return {walkers,portraits,storm,hostSkin,service,returnToCoast,buoys,kite,shells,shell,items,collect,chat,counter,paint,weather,drawStormvex,label,rescuePan,clearScene,map,card}
})();
