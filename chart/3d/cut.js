'use strict';
// Route 03. The crossing, optional rail line and mineral finds share a
// checkpoint. Only a settled victory can clear the burning bridge.
const cutTracks=[[9,40],[25,27],[39,39],[56,22],[75,31],[90,46]].map(([x,y],n)=>({
 kind:'cutWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',cut:true
}));
const cut=(()=>{
 const here=()=>onRoad()&&progress.roads.active===2;
 const state=()=>progress.roads.cut;
 const fire=()=>roadWins(2)===2&&!state()?.clear;
 const kits=()=>state().found.length-state().used;
 const sound=id=>chartHost.coveSound?.(id);
 const person=(kind,name,x,y,skin,key)=>({kind,name,x,y,skin,key,cut:true,type:'person',action:key?'Battle':'Talk'});
 const locals=[
  person('cutPip','Lift keeper Pip',10,34,'sora'),
  person('cutMina','Foreman Mina',55,32,'juno'),
  person('cutTarn','Courier Tarn',87,37,'merchant')
 ];
 const rivals=[
  person('cutMiner','Miner Tova',27,14,'pippa','miner'),
  person('cutStoker','Stoker Bram',59,53,'anvil','stoker'),
  person('cutScout','Scout Lyne',76,18,'eira','scout')
 ];
 const cast=[...locals,...rivals],beast=person('cutBeast','Blazetail',64,36,'Blazetail','blazetail');
 const portraits=Object.fromEntries(cast.map(o=>[o.kind,o.skin]));
 const item=(kind,name,x,y,action)=>({kind,name,x,y,action,type:'treasure',cut:true});
 const spring=item('cutSpring','Hot springs',32,52,'Rest');
 const tag=item('cutTag','Torn barcode',60,35,'Inspect');
 const vault=item('cutVault','Rail vault',54,60,'Open');
 const levers=[item('cutWest','West signal',42,43,'Repair'),item('cutEast','East signal',58,16,'Repair')];
 const ores=[
  ['Sunstone','Lift ledge',7,49,'#ffad4a'],
  ['Malachite','Mining camp',37,10,'#61e6b8'],
  ['Moonstone','Hot springs',24,59,'#94dfff'],
  ['Spinel','North ridge',45,20,'#ff6a8b'],
  ['Amethyst','Foundry peak',62,9,'#cba0ff'],
  ['Obsidian','Observatory',73,11,'#849aff'],
  ['Fire opal','East lookout',90,56,'#ff7556']
 ].map(([name,place,x,y,color],n)=>({...item('cutOre'+n,name,x,y,'Search'),place,n,color}));
 function setNames(){for(const a of [...cast,beast])names[a.kind]=a.name}
 function people(){return fire()&&state().trace===2?[...cast,beast]:cast}
 function objects(){
  return [...people(),...cutTracks,spring,...levers,vault,...(fire()?[tag]:[]),...ores.filter(o=>!state().found.includes(o.n))]
 }
 function goal(){
  return [{target:'cutMina',title:'Find the foreman'},{target:'cutTag',title:'Inspect the crate'},
          {target:'cutBeast',title:'Stop Blazetail'}][state().trace]
 }
 function meet(o){
  if(!here()||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  const p=state(),direct=(line,label,target)=>talk(o.kind,[line],label,()=>go(target));
  if(o.kind==='cutPip'){
   if(!p.found.includes(0))return talk(o.kind,['See that spark below the lift? Miners leave field kits by the brightest stones. Follow the path south and look for a flash of gold.']);
   if(p.vault)return talk(o.kind,['Seven stones, seven places to hop off the ore train. Open Minerals on the Cut map to ride to any stone you’ve found.']);
   if(p.levers.length===2)return direct('Both signals are green! Look for the gold trolley in the south rail vault. It carries your pass.','Visit the vault','cutVault');
   const next=p.levers.includes(0)?1:0;
   if(levers[next].x>=nextGate())return direct('The signal is past the next checkpoint. Beat the rival on the bridge to open the way.',roadGoal().title,roadGoal().target);
   return direct('Repair both signals to open the rail vault. The pass inside lets you ride to any mineral you’ve found.',next?'Find the east signal':'Find the west signal',levers[next].kind)
  }
  if(o.kind==='cutTarn')return direct('I was meant to deliver a letter to the crater. The seal melted before I got here. Can you tell Warden Cinder the lift is running again?','Ride to Emberfall','eastRoad');
  if(o.kind==='cutMina'){
   if(!fire())return direct('Hear that whistle? It’s the all clear. I owe you a ride on the ore train. The rail pass is in the vault south of Bram.','Visit the vault','cutVault');
   if(!p.trace){p.trace=1;remember(true)}
   if(p.trace===2)return direct('Blazetail is trapped by its own flames. Give it room to run when the fire breaks.','Follow the tracks','cutBeast');
   return direct('I scanned a delivery and the crate burst open. Something with a tail of fire ran onto the bridge! Check the torn barcode just east of here.','Inspect the crate','cutTag')
  }
  if(o===tag){
   if(!fire())return;
   if(!p.trace)return go('cutMina');
   if(p.trace===2)return openPanel('cutCard',{page:'tag'});
   return emberChallenge(1,()=>{
    p.trace=2;sound('forge');
    openPanel('cutCard',{page:'tag'})
   })
  }
  if(o===beast){
   if(!fire()||p.trace!==2)return;
   openPanel('cutCard',{page:'alert'});return
  }
  if(rivals.includes(o))return openPanel('cutCard',{page:'duel',rival:o});
  if(o===spring)return openPanel('cutCard',{page:'spring'});
  const n=levers.indexOf(o);
  if(n>=0){
   if(p.levers.includes(n))return openPanel('cutSignal',{n});
   if(previewMode)return openPanel('cutSignal',{n,lights:n?[false,true,false]:[true,false,true]});
   return emberChallenge(n===0?0:2,()=>{
    p.levers.push(n);sound('small');sayLive(o.name+' restored.');
    openPanel('cutSignal',{n})
   })
  }
  if(o===vault){
   if(p.vault||p.levers.length!==2)return openPanel('cutCard',{page:'vault'});
   return emberChallenge(3,()=>{
    p.vault=true;sound('glass');
    openPanel('cutCard',{page:'vault'})
   })
  }
  if(ores[o.n]!==o||p.found.includes(o.n))return;
  p.found.push(o.n);remember(true);sound('glass');
  openPanel('cutCard',{page:'ore',ore:o});sayLive(o.name+' found. One field kit earned.')
 }
 function engage(){
  if(!here()||modal?.type!=='cutCard')return;
  const incident=modal.page==='alert',r=modal.rival;
  if(incident?!fire()||state().trace!==2:modal.page!=='duel'||!rivals.includes(r)||r.x>=nextGate())return;
  storyEncounter('cut:'+(incident?beast:r).key,won=>{
   closePanel();
   if(!won)return toast(incident?'The bridge is still burning. Heal and retry.':'Your rival will wait for you.');
   const p=state(),key=incident?'clear':r.key;
   if(!p[key]){p[key]=true;remember(true)}
   if(incident)openPanel('cutClear',{started:now});
   else openPanel('cutCard',{page:'win',rival:r})
  })
 }
 function heal(free=false){
  if(!here()||previewMode||(!free&&kits()<1))return;
  if(free&&(modal?.page!=='spring'||distance(player,spring)>1))return;
  const party=chartHost.party();
  closePanel();
  if(!party)return toast('Team unavailable.');
  if(!party.roster.some(m=>party.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'The hot springs restored your team.':'Team restored  ·  '+kits()+' kits left')
 }
 function ride(o){
  if(!here()||!state().vault||!ores.includes(o)||!state().found.includes(o.n)||!walkable(o.x,o.y))return;
  closePanel();place('trail',o.x,o.y,'up');remember(true);sound('small');toast('Ore train  ·  '+o.place)
 }
 // The map preview has no puzzle frame and retains its three switches.
 function flip(i){
  const d=modal;
  if(!previewMode||!here()||d?.type!=='cutSignal'||!Number.isInteger(i)||i<0||i>2||state().levers.includes(d.n))return;
  d.lights=d.lights.map((on,j)=>Math.abs(i-j)<=1?!on:on);
  if(d.lights.every(Boolean)){
   state().levers.push(d.n);remember(true);sound('small');sayLive(levers[d.n].name+' restored.')
  }
 }
 function paint(c,t){
  paintCinderCut(c,t);
  const p=state();
  for(const o of ores)paintCutOre(c,px(o.x),py(o.y),t,o.color,p.found.includes(o.n));
  levers.forEach((o,i)=>paintCutLever(c,px(o.x),py(o.y),t,p.levers.includes(i)));
  paintCutVault(c,px(vault.x),py(vault.y),t,p.vault);
  if(fire()){
   paintCutTag(c,px(tag.x),py(tag.y),t);
   paintCutFire(c,t,-1);
   if(p.trace===2){
    const r=pencil(c);
    for(let i=0;i<6;i++){
     const x=px(tag.x)+10+i*7,y=py(tag.y)+7+(i%2)*4;
     r(x,y,4,4,'#642338');r(x+1,y,2,2,'#ffcc65');r(x+4,y-1,2,2,'#762a29')
    }
   }
  }else if(!reduced&&modal?.type==='cutClear')paintCutFire(c,t,now-modal.started)
 }
 function label(o,at,active){
  if(ores.includes(o)||locals.includes(o)&&!active)return false;
  const done=o.key?state()[o.key]:o===vault?state().vault:state().levers.includes(levers.indexOf(o));
  const height=(o===beast?60:o.type==='person'?33:28)*Z,y=at.y-height;
  if(y>98&&y<H-102&&at.x>12&&at.x<W-12){
   const x=clamp(at.x,63,W-63);
   sign(x,y,o.name+(done?'  ✓':''),active);
   hit(x-56,y-17,112,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  const width=o===beast?58:34;
  hit(at.x-width*Z/2,y+12,width*Z,height,o.name,()=>walkTo(o,o));return true
 }
 function camera(p){
  if(reduced)return cameraFollow(p.x,p.y-9);
  const k=clamp((now-modal.started)/900,0,1),f=k*k*(3-2*k);
  cameraFollow(p.x+(px(67)-p.x)*f,p.y-9+(py(38)-p.y)*f)
 }
 function finish(){
  if(modal?.type!=='cutClear')return;
  closePanel();toast('Bridge clear  ·  One rival left')
 }
 function clearScene(d){
  const age=now-d.started;
  if(!reduced&&age>790&&!d.hiss){sound('forge');d.hiss=true}
  const w=Math.min(356,W-24),y=H-88;
  box((W-w)/2,y,w,68,15,'#281935ee','#ffac58',2);
  text(reduced||age>1600?'Blazetail is free!':'The flames are dying down…',W/2,y+22,18,gold,'center',850,w-22);
  text('The east bridge is open again.',W/2,y+46,15,cream,'center',700,w-22);
  button(W-90,14,74,36,'Skip',finish,'subtle');
  if(age>(reduced?1600:3900))finish()
 }

 function signal(d){
  const {x,y,w,h,b,cx}=centered(414,395),left=x+16,S=w-32;
  const on=state().levers.includes(d.n),both=state().levers.length===2;
  text('ORE LINE   /   '+state().levers.length+' OF 2',left,y+24,12,gold);
  text(levers[d.n].name,cx,y+56,22,cream,'center',900,S);
  closeButton(x+w-28,y+25);
  const top=y+78,base=b-131,v=(top+base)/2;
  const line=(i,s)=>text(s,cx,base+18+i*24,i?14:15,i?cream:aqua,'center',750,S);
  if(on){
   const scale=Math.min(3.5,(base-top)/44);
   g.save();g.translate(cx,v+15*scale);g.scale(scale,scale);
   paintCutLever(g,0,0,reduced?0:now,true);g.restore();
   line(0,both?'The ore line is running!':'The signal is green.');
   if(!both&&levers[1-d.n].x>=nextGate()){
    const q=roadGoal();
    line(1,'Beat Nova to reach the east signal.');
    button(left,b-61,S,44,q.title,()=>go(q.target));
    return
   }
   line(1,state().vault?'Use your pass to ride to any find.':both?'Find the gold trolley south of Bram.':'Restore the other signal to open the vault.');
   button(left,b-61,S,44,state().vault?'View minerals':both?'Go to rail vault':'Find other signal',
    ()=>state().vault?openPanel('map',{tab:2}):go(both?vault.kind:levers[1-d.n].kind));
   return
  }
  const col=(S+8)/3,r=Math.min(col*.32,(base-top)*.4);
  box(left,v-6,S,12,4,'#9d623b','#f3a04c',2);
  for(let i=0;i<3;i++){
   const u=left+col*(i+.5)-4,lit=d.lights[i],color=lit?aqua:'#fa795a';
   disk(u,v,r,'#0d1729',gold,2);disk(u,v,r*.76,color);
   text(lit?'✓':'×',u,v,Math.max(15,r),ink,'center',900);
   hit(u-r,v-r,r*2,r*2,'Signal lamp '+(i+1),()=>flip(i));
   button(left+i*col,b-61,col-8,44,'Flip '+(i+1),()=>flip(i),'sea')
  }
  line(0,'Turn all three signals green.');
  line(1,'Each switch flips its lamp and its neighbours.')
 }
 function card(d){
  if(d.type==='cutSignal')return signal(d);
  const {x,y,w,h,cx,b}=centered(434,456),l=x+15,S=w-30,small=h<386;
  const top=y+(small?66:79),end=b-(small?116:141),height=end-top,v=(top+end)/2;
  const p=state(),a=d.rival,o=d.ore;
  function heading(tag,title){
   text(tag,l,y+23,12,gold,'left',850,S-39);closeButton(x+w-28,y+25);
   text(title,cx,y+(small?47:54),small?19:23,cream,'center',900,S)
  }
  function footer(line,hint,label,fn,later=false){
   text(line,cx,end+(small?16:24),15,aqua,'center',800,S);
   text(hint,cx,end+(small?39:50),14,cream,'center',650,S);
   const by=b-(small?55:63),bh=small?40:46,gap=later?S*.29:0;
   if(later)button(l,by,gap-8,bh,'Later',closePanel,'subtle');
   button(l+gap,by,S-gap,bh,label,fn)
  }
  function sprite(fn,size,offset){
   const scale=Math.min(5,(height-12)/size);
   g.save();g.translate(cx,v+scale*offset);g.scale(scale,scale);g.imageSmoothingEnabled=false;
   fn(g,0,0,reduced?0:now);g.restore()
  }
  if(a){
   const win=d.page==='win',plan=chartHost.plan('cut:'+a.key);
   heading('OPTIONAL RIVAL   /   ROUTE 03',a.name+(win?' defeated':''));
   plan.names.forEach((name,j)=>{
    const width=(S-12)/3,u=l+j*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+5,width-6,height-34);
    text(name,u+width/2,end-15,13,cream,'center',800,width-9)
   });
   const [invite,tip]={
    miner:['“My crew can split solid basalt.”','Look for green crystals above the camp.'],
    stoker:['“I train beside the furnaces. You in?”','The vault is at the end of the south rail.'],
    scout:['“Let’s see who’s quicker on the ridge.”','Check the ledge north of my telescope.']
   }[a.key];
   if(win)footer('“Well fought. Here’s a tip.”',tip,'Keep exploring',closePanel);
   else footer(invite,'This battle is off the main path.',(p[a.key]?'Rematch ':'Challenge ')+a.name.split(' ')[1],engage,true);
   return
  }
  box(l,top,S,height,13,'#311e36','#b6563c',1.5);
  if(d.page==='alert'){
   heading('BARCODE ESCAPE   /   ROUTE 03','Blazetail on the bridge');
   g.save();g.beginPath();g.roundRect(l,top,S,height,13);g.clip();
   const glow=g.createRadialGradient(cx,end,5,cx,end,S*.76);
   glow.addColorStop(0,'#ffb63e');glow.addColorStop(.42,'#af382e');glow.addColorStop(1,'#301831');
   g.fillStyle=glow;g.fillRect(l,top,S,height);
   for(let i=0;i<44;i++){
    const t=reduced?0:now,u=l+(i*81%347)*S/347;
    g.fillStyle=i%3?'#ffba57':'#ffe8ac';g.fillRect(u,end-((i*47+t/22)%height),2,2+i%4)
   }
   drawImageFit('Blazetail',l+8,top+4,S-16,height-8);g.restore();
   footer('The bridge is burning at both ends.','Defeat Blazetail so it can escape the flames.','Battle Blazetail',engage,true)
  }else if(d.page==='tag'){
   heading('FOUNDRY   /   INCIDENT 03','A scorched label');
   sprite(paintCutTag,34,9);
   footer('The last stripes spell out a name.','Blazetail! The trail ends at the bridge.','Follow the tracks',()=>go('cutBeast'))
  }else if(d.page==='spring'){
   heading('HOT SPRINGS   /   REST STOP','A pool in the basalt');
   for(let i=0;i<4;i++){
    const radius=Math.min(height*.38,76)*(1-i*.17);
    g.beginPath();g.ellipse(cx,v+height*.13,radius*1.6,radius*.46,0,0,Math.PI*2);
    g.fillStyle=['#935043','#ffc37a','#197e99','#50dcd3'][i];g.fill()
   }
   for(let i=0;i<3;i++)for(let j=0;j<12;j++){
    const z=(j+(reduced?0:now/180))%12;
    g.fillStyle='rgba(214,255,246,'+(.8-z/16)+')';
    g.fillRect(cx+(i-1)*height*.21+Math.sin(z*.6+i)*5,v+height*(.10-z*.038),6,3)
   }
   footer('The warm water restores your whole team.','No field kit needed.',previewMode?'Back to the trail':'Rest for free',previewMode?closePanel:()=>heal(true))
  }else if(o){
   heading('MINERAL   /   '+o.place.toUpperCase(),o.name);
   sprite((...args)=>paintCutOre(...args,o.color,false),32,10);
   footer('+1 field kit   ·   '+p.found.length+' / 7 minerals',p.vault?'This stop is now on your rail pass.':'Heal with a kit from the Cut map.','Keep exploring',closePanel)
  }else if(d.page==='vault'){
   heading('SOUTH RAIL YARD   /   VAULT',p.vault?'Ore train pass':'Two locks on the vault');
   sprite((...args)=>paintCutVault(...args,p.vault),32,9);
   if(p.vault)footer('The vault is open. The pass is yours.','Ride to any mineral you’ve discovered.','View stops',()=>openPanel('map',{tab:2}));
   else footer(p.levers.length+' / 2 signals restored','Repair both signals to get a rail pass.','Find a signal',()=>go(levers.find((o,i)=>!p.levers.includes(i)).kind))
  }
 }

 // Keep the route, trainer status, discovery clues and rail tasks available
 // without scrolling, including when the phone is turned sideways.
 function map(d){
  const p=state(),wins=roadWins(2),tab=d.tab||0,q=roadGoal(),wide=H<545&&W>495;
  const {x,y,w,h,b}=centered(wide?820:436,wide?490:720),l=x+14,S=w-28;
  text('Cinder Cut',l,y+26,22,cream,'left',900,w-175);
  button(x+w-150,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,maxH=wide?h-74:Math.max(68,h-375);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+52+(h-68-mh)/2:y+55;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+54:my+mh+12,dy=Math.min(65,(b-top-8)/6);
  const tw=(width-18)/4,half=(width-7)/2;
  box(mx-2,my-2,mw+4,mh+4,11,'#351a2d','#d59253',1.6);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
  const gate=nextGate();
  if(Number.isFinite(gate)){
   const u=mx+mw*gate/world.W;
   g.fillStyle='#110f27a8';g.fillRect(u,my,mx+mw-u,mh)
  }
  hit(mx,my,mw,mh,'Walk here',(a,z)=>{
   closePanel();walkTo(loc(Math.floor((a-mx)*world.W/mw),Math.floor((z-my)*world.H/mh)))
  });
  function pin(o,s,done=false,fn=()=>go(o.kind)){
   const [u,v]=point(o),focus=q.target===o.kind,locked=o.x>=gate,r=Math.min(focus?12:9,mw/26);
   disk(u,v,r,focus?gold:done?aqua:locked?navy:cream,ink,1.7);
   text(done?'✓':s,u,v,r*1.22,locked?cream:ink,'center',900);
   hit(u-12,v-12,24,24,o.name,fn)
  }
  if(tab===0){
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(2));
   pin(spring,'+');
   for(const o of cutTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/41);
    disk(u,v,k,'#093b42',aqua,1.4);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-10,v-10,20,20,o.name,()=>go(o.kind))
   }
   if(fire())pin(objectFor(q.target),'!');
   else if(!p.clear)pin(objectFor('cutMina'),'!')
  }else if(tab===1){
   for(const o of rivals)pin(o,o.name.split(' ')[1][0],p[o.key])
  }else if(tab===2){
   for(const o of ores)if(p.found.includes(o.n))pin(o,'',true,()=>visit(o))
  }else{
   levers.forEach((o,i)=>pin(o,i?'E':'W',p.levers.includes(i)));pin(vault,'?',p.vault)
  }
  if(tab<2)for(const a of roadRivals())pin(a,a.n+1,wins>a.n);
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Route','Rivals','Minerals','Rail'].forEach((s,j)=>button(left+j*(tw+6),top,tw,Math.min(44,dy-8),s,()=>{d.tab=j},j===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-8,label,fn,style)
  }
  function entry(i,o,label,done){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':q.target===o.kind?'sea':'subtle')
  }
  function visit(o){
   if(p.vault)return ride(o);
   closePanel();walkTo(loc(o.x,o.y))
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width-5);
  if(tab===0){
   line(.22,wins+' / 3 rivals   ·   '+p.found.length+' / 7 minerals   ·   '+p.levers.length+' / 2 signals');
   line(.61,fire()?'The east bridge is on fire!':p.clear?'The east bridge is clear.':'Tap a path to walk there.',fire()?gold:dim);
   pair(2,'Moonwake Reef',()=>go('westRoad'));
   pair(3,'Chart scrap'+(progress.roads.notes.includes(2)?' ✓':''),()=>go('roadNote'));
   entry(4,spring,'Hot springs');entry(5,locals[1],'Foundry');
   pair(6,'Heal · Kit ×'+kits(),()=>heal(),kits()&&!previewMode?'sea':'off');
   pair(7,'Wild tracks',()=>{
    const dist=o=>Math.hypot(o.x-player.x,o.y-player.y);
    go(cutTracks.filter(o=>o.x<gate).sort((a,b)=>dist(a)-dist(b))[0].kind)
   },'sea')
  }else if(tab===1){
   line(.22,'Main trail     /     Side paths');
   line(.62,'Dimmed paths open as you progress.',dim);
   roadRivals().forEach((a,i)=>{
    entry(2+2*i,a,routeTrainer(2,i).name,i<wins);
    entry(3+2*i,rivals[i],rivals[i].name,p[rivals[i].key])
   })
  }else if(tab===2){
   for(const o of ores){
    const found=p.found.includes(o.n);
    pair(o.n,found?o.name:'?  '+o.place,()=>visit(o),found?(p.vault?'sea':'subtle'):'off')
   }
   pair(7,p.vault?'Rail pass ✓':'Get rail pass',()=>{d.tab=3},'gold')
  }else{
   line(.22,'Ore train   ·   '+p.levers.length+' / 2 signals');
   line(.62,p.vault?'Select a mineral to ride there.':p.levers.length===2?'Free the gold trolley in the vault.':'Turn both signals green to unlock the vault.',cream);
   levers.forEach((o,i)=>entry(2+i,o,o.name,p.levers.includes(i)));
   button(left,start+2*dy,width,dy-8,p.vault?'Rail pass collected':'South rail vault',()=>go(vault.kind),wins<2?'off':'subtle');
   button(left,start+3*dy,width,dy-8,'View minerals',()=>{d.tab=2},'sea')
  }
  button(left,b-8-dy,width,dy-8,q.title,()=>go(q.target))
 }
 return {here,people,objects,setNames,portraits,fire,goal,meet,engage,heal,kits,flip,paint,label,card,map,camera,finish,clearScene}
})();
