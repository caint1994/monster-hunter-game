'use strict';
// Route 05. Keep the rail journey separate from the Stormspire district
// incident. A pass opens travel, signal repairs only unlock shortcuts.
const copperTracks=[[10,47],[10,36],[24,41],[31,55],[46,27],[55,49],[68,33],[67,61],[80,47],[90,48]].map(([x,y],n)=>({
 kind:'copperWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',copper:true
}));
const copper=(()=>{
 const here=()=>onRoad()&&progress.roads.active===4;
 const state=()=>progress.roads.copper;
 const fault=()=>roadWins(4)===3&&!state()?.clear;
 const kits=()=>state().found.length-state().used;
 const express=()=>state().lit.length===3;
 const sound=id=>chartHost.coveSound?.(id);
 const person=(kind,name,x,y,skin,key)=>({kind,name,x,y,skin,key,copper:true,type:'person',action:key?'Battle':'Talk'});
 const staff=[
  person('copperStation','Stationmaster Ada',10,45,'merchant'),
  person('copperKeeper','Signalman Dax',53,49,'rowan'),
  person('copperEngineer','Engineer Nell',65,45,'juno')
 ];
 const rivals=[
  person('copperPax','Lineman Pax',27,23,'flint','pax'),
  person('copperKite','Pilot Kite',33,65,'sora','kite'),
  person('copperBrix','Smith Brix',51,65,'anvil','brix'),
  person('copperPip','Courier Pip',68,26,'pippa','pip'),
  person('copperSola','Conductor Sola',79,62,'nova','sola')
 ];
 const cast=[...staff,...rivals],beast=person('copperBeast','Ferravex',71,43,'Ferravex','ferravex');
 const portraits=Object.fromEntries(cast.map(o=>[o.kind,o.skin]));
 const item=(kind,name,x,y,action)=>({kind,name,x,y,action,type:'treasure',copper:true});
 const tag=item('copperTag','Torn freight label',68,55,'Inspect');
 const spring=item('copperSpring','Steam spring',47,59,'Rest');
 const relays=[
  item('copperRelay0','Valley signal',30,55,'Connect'),
  item('copperRelay1','Quarry signal',53,21,'Connect'),
  item('copperRelay2','Lake signal',69,66,'Connect')
 ];
 const tickets=[
  ['Pine Bluffs',7,68],['Cloud Pier',15,13],['Turbine Row',34,10],['Cable Shed',23,74],
  ['Copper Vein',46,15],['Steam Baths',58,71],['Bell Foundry',55,34],['Storm Glass',66,13],
  ['Kite Lake',70,74],['High Signal',79,15],['Crane Yard',80,75],['Last Stop',92,53]
 ].map(([name,x,y],n)=>({...item('copperTicket'+n,name,x,y,'Collect'),n}));
 const found=o=>state().found.includes(o.n);
 const visible=o=>found(o)||state().lit.includes(Math.floor(o.n/4));
 function setNames(){for(const a of [...cast,beast])names[a.kind]=a.name}
 function people(){return fault()&&state().trace===2?[...cast,beast]:cast}
 function objects(){
  return [...people(),...copperTracks,spring,...relays,...(fault()&&state().trace<2?[tag]:[]),...tickets.filter(o=>!found(o))]
 }
 function goal(){
  return [{target:'copperEngineer',title:'Find Engineer Nell'},{target:'copperTag',title:'Inspect the freight label'},
          {target:'copperBeast',title:'Free Ferravex'}][state().trace]
 }
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  const p=state(),direct=(line,label,target)=>talk(o.kind,[line],label,()=>go(target));
  if(o===staff[0]){
   if(p.found.length===12)return talk(o.kind,['Every ticket punched! I’ll put your name in the log beside the first crew who crossed these peaks.']);
   if(!p.found.length)return talk(o.kind,['Pax sends out Voltrix first. Guard to soften a hit and build Signal for '+playerPartner(true)+'.','A gust swept twelve gold tickets off my desk. One sailed past the pines to the south. Another went up to Cloud Pier.','Each ticket comes with a field kit. Open the Rail map to heal your team.']);
   return talk(o.kind,['Light a signal and it will show four lost tickets on the map. Light all three to ride the express to any ticket you’ve collected.'])
  }
  if(o===staff[1])return direct('Hear the static? Two voices saying the same thing, a beat apart. It started when the train stopped. Rest at the spring before you go east.','Visit the spring',spring.kind);
  if(o===staff[2]){
   if(!fault())return direct('Ferravex squeezed under the fence and ran off up the mountain. The line is open! Listen for the echo as you cross.','To East Station','eastRoad');
   if(!p.trace){p.trace=1;remember(true)}
   if(p.trace===2)return direct('Those sparks are jumping from its horn to the rails. Keep Ferravex facing you while I cut the power.','Follow the sparks',beast.kind);
   return direct('I scanned a crate of spare brakes. Something punched through the lid and jammed the points! The shipping label blew south, towards the lake.','Find the label',tag.kind)
  }
  if(o===tag){
   if(!fault()||p.trace===2)return;
   if(!p.trace)return go(staff[2].kind);
   return voltageChallenge(3,()=>{
    p.trace=2;sound('small');
    openPanel('copperCard',{page:'tag'})
   })
  }
  if(o===beast){
   if(fault()&&p.trace===2)openPanel('copperCard',{page:'alert',started:now});
   return
  }
  if(rivals.includes(o))return openPanel('copperCard',{page:'duel',rival:o});
  if(o===spring)return openPanel('copperCard',{page:'spring'});
  const n=relays.indexOf(o);
  if(n>=0){
   if(p.lit.includes(n))return openPanel('copperRelay',{n});
   return voltageChallenge(n,()=>{
    p.lit.push(n);sound('glass');
    openPanel('copperRelay',{n});
    sayLive(o.name+' online. Four tickets marked on your map.')
   })
  }
  if(tickets[o.n]!==o||found(o))return;
  p.found.push(o.n);remember(true);sound('glass');
  openPanel('copperCard',{page:'ticket',ticket:o});sayLive('Ticket found at '+o.name+'. One field kit earned.')
 }
 function engage(){
  if(!here()||modal?.type!=='copperCard')return;
  const incident=modal.page==='alert',r=modal.rival;
  if(incident?!fault()||state().trace!==2:modal.page!=='duel'||!rivals.includes(r)||r.x>=nextGate())return;
  storyEncounter('copper:'+(incident?beast:r).key,won=>{
   closePanel();
   if(!won)return toast(incident?'The train is safe. Heal and retry Ferravex.':'Your rival will wait for you.');
   const p=state();
   if(incident){
    p.clear=true;remember(true);openPanel('copperClear',{started:now})
   }else{
    if(!p.rivals.includes(r.key)){p.rivals.push(r.key);remember(true)}
    openPanel('copperCard',{page:'win',rival:r})
   }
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
  towns.refreshAfterBattle();toast(free?'The steam spring restored your team.':'Team restored  ·  '+kits()+' kits left')
 }
 function visit(o){
  if(!here()||!tickets.includes(o)||!visible(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  if(!walkable(o.x,o.y))return;
  closePanel();
  if(!express())return walkTo(loc(o.x,o.y));
  place('trail',o.x,o.y,'up');remember(true);sound('small');toast('Express  ·  '+o.name)
 }
 function paint(c,t){
  drawCopperHeights(c,t);
  const p=state(),r=pencil(c);
  for(const o of tickets)if(!found(o))paintCopperTicket(c,px(o.x),py(o.y),t);
  relays.forEach((o,i)=>paintCopperRelay(c,px(o.x),py(o.y),t,i,p.lit.includes(i)));
  for(let j=0;j<3;j++){
   const x=px(spring.x)+(j-1)*7,y=py(spring.y);
   for(let n=0;n<7;n++){
    const z=(n+t/230+j*2)%7;
    r(x+Math.sin(z+j)*2,y-4-z*3,3,3,'#c7fff8a8')
   }
  }
  if(fault()||modal?.type==='copperClear'){
   const k=fault()?0:reduced?1:clamp((now-modal.started-360)/1250,0,1);
   paintCopperGate(c,px(75),py(roadY(4,75)),t,k);
   if(fault()&&p.trace<2)paintCopperTag(c,px(tag.x),py(tag.y),t);
   if(fault()&&p.trace===2){
    for(let j=0;j<8;j++){
     const x=px(tag.x)+j*5,y=py(tag.y)-j*22;
     r(x,y,4,5,'#613338');r(x+1,y-1,2,4,'#ffc755');
     if(Math.sin(t/200+j)>.32)r(x+1,y-5,2,3,'#fffaa0')
    }
   }
  }
 }
 function label(o,at,active){
  if(tickets.includes(o)||staff.includes(o)&&!active)return false;
  const done=o.key?state().rivals.includes(o.key):state().lit.includes(relays.indexOf(o));
  const height=(o===beast?51:o.type==='person'?33:relays.includes(o)?50:28)*Z,y=at.y-height;
  if(y>95&&y<H-103&&at.x>12&&at.x<W-12){
   const x=clamp(at.x,67,W-67);
   sign(x,y,o.name+(done?'  ✓':''),active);
   hit(x-60,y-17,120,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  const width=o===beast?70:34;
  hit(at.x-width*Z/2,y+12,width*Z,height,o.name,()=>walkTo(o,o));return true
 }
 function camera(p){
  if(reduced)return cameraFollow(p.x,p.y-9);
  const k=clamp((now-modal.started)/930,0,1),f=k*k*(3-2*k);
  cameraFollow(p.x+(px(74)-p.x)*f,p.y-9+(py(41)-p.y)*f)
 }
 function finish(){
  if(modal?.type!=='copperClear')return;
  closePanel();toast('Skyrail open  ·  One rival left')
 }
 function clearScene(d){
  const age=now-d.started;
  if(!reduced&&age>1040&&!d.chime){sound('glass');d.chime=true}
  const w=Math.min(366,W-24),y=H-88;
  box((W-w)/2,y,w,68,15,'#102437f5','#ffc067',2);
  text(reduced||age>1570?'The east line is clear!':'Nell cuts the power…',W/2,y+22,18,gold,'center',850,w-22);
  text('Ferravex slips free of the rails.',W/2,y+46,15,cream,'center',700,w-22);
  button(W-90,14,74,36,'Skip',finish,'subtle');
  if(age>(reduced?1600:3600))finish()
 }
 function relay(d){
  const {x,y,w,h,b,cx}=centered(430,445),left=x+16,S=w-32;
  const short=h<360;
  text('SKYRAIL   /   '+state().lit.length+' OF 3',left,y+23,12,gold);
  text(relays[d.n].name,cx,y+52,22,cream,'center',900,S);
  closeButton(x+w-28,y+25);
  const top=y+70,base=b-(short?113:128),v=(top+base)/2;
  const line=(i,s)=>text(s,cx,base+(short?15:21)+i*23,i?14:15,i?cream:aqua,'center',750,S);
  const scale=Math.min(3.5,(base-top)/55);
  g.save();g.translate(cx,v+21*scale);g.scale(scale,scale);
  paintCopperRelay(g,0,0,reduced?0:now,d.n,true);g.restore();
  line(0,express()?'Express service restored!':'Signal online! Four tickets marked.');
  line(1,express()?'Ride to any stop with a punched ticket.':'Fix all three signals to unlock the express.');
  button(left,b-58,S,42,'View tickets',()=>openPanel('map',{tab:2,half:d.n===2?1:0}));
 }
 function card(d){
  if(d.type==='copperRelay')return relay(d);
  if(d.page==='alert'&&City3.active()){
   const w=Math.min(W-24,416),l=(W-w)/2,h=H<420?103:117;
   box(W/2-134,12,268,54,16,'#10243aef','#ffb957',1.5);
   text('BARCODE ESCAPE   /   ROUTE 05',W/2,28,12,gold,'center',850,243);
   text('Ferravex on the line',W/2,48,20,cream,'center',900,244);
   box(l,H-h-11,w,h,16,'#10243af3','#f3a142',1.5);
   text('Its horn is wedged in the points!',W/2,H-h+7,15,aqua,'center',850,w-20);
   text('Keep it busy while Nell cuts the power.',W/2,H-h+26,14,cream,'center',680,w-20);
   button(l+9,H-h+36,w*.26,h-55,'Later',closePanel,'subtle');
   button(l+16+w*.26,H-h+36,w*.74-25,h-55,'Battle Ferravex',engage);
   return
  }
  const {x,y,w,h,cx,b}=centered(434,456),l=x+15,S=w-30,small=h<386;
  const top=y+(small?66:79),end=b-(small?116:141),height=end-top,v=(top+end)/2;
  const p=state(),a=d.rival,o=d.ticket;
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
   const win=d.page==='win',plan=chartHost.plan('copper:'+a.key);
   heading('OPTIONAL RIVAL   /   ROUTE 05',a.name+(win?' defeated':''));
   plan.names.forEach((name,j)=>{
    const width=(S-12)/3,u=l+j*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+5,width-6,height-34);
    text(name,u+width/2,end-15,13,cream,'center',800,width-9)
   });
   const [invite,tip]={
    pax:['“See how fast those blades turn? Try to keep up.”','A ticket got caught by the turbines up north.'],
    kite:['“I can see the whole line from up there.”','Look south of the old cable shed.'],
    brix:['“Steel withstands the heat. Can you?”','Search the ledge by the bell foundry.'],
    pip:['“I’ll race you to the top of the ridge.”','I saw gold by the glass on the north ridge.'],
    sola:['“Last call before Stormspire!”','Follow the crane down to the lower yard.']
   }[a.key];
   if(win)footer('“Well fought. Here’s a tip.”',tip,'Keep exploring',closePanel);
   else footer(invite,'Optional match  ·  Three opponents',(p.rivals.includes(a.key)?'Rematch ':'Challenge ')+a.name.split(' ')[1],engage,true);
   return
  }
  box(l,top,S,height,13,'#143347','#438680',1.5);
  if(d.page==='alert'){
   heading('BARCODE ESCAPE   /   ROUTE 05','Ferravex on the line');
   g.save();g.beginPath();g.roundRect(l,top,S,height,13);g.clip();
   const glow=g.createRadialGradient(cx,end,5,cx,end,S*.76);
   glow.addColorStop(0,'#ffbf77');glow.addColorStop(.42,'#b33629');glow.addColorStop(1,'#102435');
   g.fillStyle=glow;g.fillRect(l,top,S,height);
   for(let i=0;i<44;i++){
    const t=reduced?0:now,u=l+(i*81%347)*S/347;
    g.fillStyle=i%3?'#ff9944':'#ffe8ac';g.fillRect(u,end-((i*47+t/22)%height),2,2+i%4)
   }
   drawImageFit('Ferravex',l+8,top+4,S-16,height-8);g.restore();
   footer('Its horn is wedged in the points!','Keep it busy while Nell cuts the power.','Battle Ferravex',engage,true)
  }else if(d.page==='tag'){
   heading('COPPER HEIGHTS   /   INCIDENT 05','A scorched barcode');
   sprite(paintCopperTag,34,9);
   footer('Nell’s scanner picks up a Metal signal.','The torn label reads Ferravex. Sparks lead north.','Follow the sparks',()=>go('copperBeast'))
  }else if(d.page==='spring'){
   heading('STEAM SPRING   /   REST STOP','A bath in the clouds');
   for(let i=0;i<4;i++){
    const radius=Math.min(height*.38,76)*(1-i*.17);
    g.beginPath();g.ellipse(cx,v+height*.13,radius*1.6,radius*.46,0,0,Math.PI*2);
    g.fillStyle=['#612d38','#ffa959','#197e99','#50dcd3'][i];g.fill()
   }
   for(let i=0;i<3;i++)for(let j=0;j<12;j++){
    const z=(j+(reduced?0:now/180))%12;
    g.fillStyle='rgba(214,255,246,'+(.8-z/16)+')';
    g.fillRect(cx+(i-1)*height*.21+Math.sin(z*.6+i)*5,v+height*(.10-z*.038),6,3)
   }
   footer('The warm water restores your whole team.','No field kit needed.',previewMode?'Back to the trail':'Rest for free',previewMode?closePanel:()=>heal(true))
  }else if(o){
   heading('SKYRAIL TICKET   /   '+String(o.n+1).padStart(2,'0'),o.name);
   const scale=Math.min(8,(height-35)/23,S/28);
   g.save();g.translate(cx,v+scale*4);g.scale(scale,scale);g.imageSmoothingEnabled=false;
   paintCopperTicket(g,0,0,reduced?0:now);g.restore();
   const dx=Math.min(28,S/13);
   for(let j=0;j<tickets.length;j++){
    const u=cx+(j-5.5)*dx;
    box(u-7,end-23,14,13,4,p.found.includes(j)?gold:'#34536a');
    if(p.found.includes(j))disk(u,end-16,3,ink)
   }
   footer('+1 field kit   ·   '+p.found.length+' / 12 tickets',p.found.length===12?'Every ticket punched!':express()?'Ride back here from the Tickets tab.':'Heal your team from the Rail map.','Keep exploring',closePanel)
  }
 }
 function map(d){
  const p=state(),wins=roadWins(4),tab=d.tab||0,q=roadGoal(),wide=H<545&&W>495;
  const {x,y,w,h,b}=centered(wide?820:436,wide?490:720),l=x+14,S=w-28;
  text('Copper Heights',l,y+26,22,cream,'left',900,w-175);
  button(x+w-150,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,maxH=wide?h-74:Math.max(64,h-370);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+52+(h-68-mh)/2:y+55;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+54:my+mh+12,dy=Math.min(65,(b-top-8)/(tab===1?7:6));
  const tw=(width-18)/4,half=(width-7)/2;
  box(mx-2,my-2,mw+4,mh+4,11,'#123d52','#e99255',1.6);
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
   if(done){
    g.beginPath();g.moveTo(u-r*.57,v);g.lineTo(u-r*.12,v+r*.43);g.lineTo(u+r*.56,v-r*.42);
    g.strokeStyle=ink;g.lineWidth=2;g.stroke()
   }else text(s,u,v,r*1.22,locked?cream:ink,'center',900);
   hit(u-12,v-12,24,24,o.name,fn)
  }
  if(tab===0){
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(4));
   pin(spring,'+');
   for(const o of copperTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/41);
    disk(u,v,k,'#093b42',aqua,1.4);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-9,v-9,18,18,o.name,()=>go(o.kind))
   }
   if(fault())pin(objectFor(q.target),'!');
  }else if(tab===1){
   for(const o of rivals)pin(o,o.name.split(' ')[1][0],p.rivals.includes(o.key))
  }else if(tab===2){
   for(const o of tickets)if(visible(o))pin(o,'?',found(o),()=>visit(o))
  }else{
   relays.forEach((o,i)=>pin(o,i+1,p.lit.includes(i)))
  }
  if(tab<2)for(const a of roadRivals())pin(a,a.n+1,wins>a.n);
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Line','Rivals','Tickets','Signals'].forEach((s,j)=>button(left+j*(tw+6),top,tw,Math.min(44,dy-8),s,()=>{d.tab=j},j===tab?'sea':'subtle'));
  const headers=tab===1&&dy>=48;
  if(headers){
   text('Main line',left+half/2,top+dy+5,13,cream,'center',800,half);
   text('Optional',left+half*1.5+7,top+dy+5,13,cream,'center',800,half)
  }
  const start=top+dy+(headers?18:0),row=dy-(headers?3.6:0);
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*row,half,row-8,label,fn,style)
  }
  function entry(i,o,label,done){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':done||q.target===o.kind?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width-5);
  if(tab===0){
   line(.22,wins+' / 4 rivals   ·   '+p.found.length+' / 12 tickets   ·   '+p.lit.length+' / 3 signals');
   line(.61,fault()?'Skyrail stopped! Sparks on the east line.':p.clear?'Ferravex is safe.':'Find the gold tickets along the mountain trails.',fault()?gold:dim);
   pair(2,'Verdant Hollow',()=>go('westRoad'));
   pair(3,'Chart scrap'+(progress.roads.notes.includes(4)?' ✓':''),()=>go('roadNote'));
   entry(4,spring,'Steam spring');
   if(fault())entry(5,staff[2],'Engineer Nell');
   else entry(5,staff[0],'Stationmaster');
   pair(6,'Heal · Kit ×'+kits(),()=>heal(),kits()&&!previewMode?'sea':'off');
   pair(7,'Wild tracks',()=>{
    const dist=o=>Math.hypot(o.x-player.x,o.y-player.y);
    go(copperTracks.filter(o=>o.x<gate).sort((a,b)=>dist(a)-dist(b))[0].kind)
   },'sea')
  }else if(tab===1){
   roadRivals().forEach((a,i)=>entry(2*i,a,routeTrainer(4,i).name,i<wins));
   rivals.forEach((a,i)=>entry(2*i+1,a,a.name,p.rivals.includes(a.key)));
   text(p.rivals.length+' / 5 side wins',left+half/2,start+row*4.4,13,aqua,'center',800,half-3)
  }else if(tab===2){
   const east=!!d.half;
   pair(0,'West   1–6',()=>{d.half=0},east?'subtle':'sea');
   pair(1,'East   7–12',()=>{d.half=1},east?'sea':'subtle');
   tickets.slice(east?6:0,east?12:6).forEach((o,j)=>{
    const known=visible(o)&&o.x<gate;
    pair(j+2,(found(o)?'✓  ':known?'':'?  ')+o.name,()=>visit(o),known?(found(o)?'sea':'subtle'):'off')
   })
  }else{
   line(.22,'Signal repairs   ·   '+p.lit.length+' / 3');
   line(.62,express()?'Tap a punched ticket to ride the express.':'Each repair reveals four tickets.',cream);
   relays.forEach((o,i)=>entry(2+i,o,o.name,p.lit.includes(i)));
   pair(5,'View tickets',()=>{d.tab=2},'sea');
   line(3.42,express()?'Express service online.':'Repair all three to unlock express travel.',express()?gold:dim)
  }
  button(left,b-8-dy,width,dy-8,q.title,()=>go(q.target))
 }
 return {people,objects,setNames,portraits,fault,goal,meet,engage,heal,kits,paint,label,card,map,camera,finish,clearScene}
})();
