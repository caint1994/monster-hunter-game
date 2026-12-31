'use strict';
// Chapter 13. The present, the evacuation at 11:59 and the two recordings
// share one log. The reply sent at Starfall determines which line to repair.
const deepTracks=Object.entries({
 undersea:[[8,18],[14,10],[17,29],[8,35],[28,31],[30,16],[51,39],[56,26],[74,22],[89,34],[103,16],[104,31],[115,13],[121,25],[125,36],[113,39]],
 oldtown:[[15,23],[26,19],[96,28],[109,22]],archive:[[13,15],[61,16]]
}).flatMap(([area,sites])=>sites.map(([x,y])=>({area,x,y}))).map((p,n)=>({...p,kind:'deepWild'+n,type:'person',name:'Wild tracks',wildPier:true,action:'Search'}));
const quietMinute=(()=>{
 const state=()=>progress.deep,local=o=>scene===o.area;
 const sound=id=>chartHost.coveSound?.(id);
 const rivals=[
  ['faye','Pilot Faye',6,24,'sora','My compass points at the old slipway.'],
  ['brock','Diver Brock',24,19,'flint','Every boat has the same dent in its keel.'],
  ['ada','Rescuer Ada',12,38,'mira','We found an empty cot tied to an oar.'],
  ['luke','Engineer Luke',128,25,'anvil','The grid kept running underwater.'],
  ['fern','Medic Fern',108,18,'pippa','The clinic ran out of blankets that night.'],
  ['basil','Collector Basil',118,38,'rowan','Glass remembers the hands that held it.'],
  ['ness','Baker Ness',5,21,'pippa','We wrapped hot loaves in the last towels.'],
  ['rory','Courier Rory',16,30,'rowan','I carried the mailbag onto the last boat.'],
  ['cam','Cadet Cam',114,22,'juno','We counted the children twice.'],
  ['may','Sailor May',103,31,'sailor','The fog lifted when the fourth knock came.'],
  ['elio','Archivist Elio',4,16,'anvil','Listen to the gap after the third note.'],
  ['nia','Scribe Nia',20,12,'mira','One voice is missing from the transcript.'],
  ['lark','Listener Lark',70,16,'nova','That last sound was moving.'],
  ['ben','Keeper Ben',54,12,'flint','Keep your guard up for the fourth knock.']
 ].map(([key,name,x,y,skin,line],i)=>({key,name,x,y,skin,line,area:i<6?'undersea':i<10?'oldtown':'archive',
  kind:'quiet_'+key,quietSite:true,action:'Battle'}));
 const site=(kind,name,area,x,y,action,w=110,h=98)=>({kind,name,area,x,y,action,w,h,quietSite:true,type:'site'});
 const stations=[
  ['launchSlip','Lifeboat slip','undersea',13,17,'launch'],
  ['gridCabin','Grid cabin','undersea',120,17,'grid'],
  ['aidDesk','Relief kitchen','oldtown',10,15,'aid'],
  ['lastFerry','Last ferry','oldtown',108,15,'ferry'],
  ['tapeWest','West reel','archive',10,11,'west'],
  ['tapeEast','East reel','archive',64,11,'east'],
  ['oldBeacon','Lighthouse','oldtown',55,14,'light'],
  ['oldArena','Arena shelter','oldtown',49,15,'shelter']
 ].map(([kind,name,area,x,y,page],n)=>({...site(kind,name,area,x,y,'Inspect'),page,n}));
 const boards={aidDesk:3,lastFerry:4,tapeWest:5,tapeEast:6};
 const restStops={
  undersea:site('diveInn','Diver’s inn','undersea',23,37,'Rest'),
  oldtown:site('soupHouse','Soup house','oldtown',10,32,'Rest'),
  archive:site('recordNook','Reading nook','archive',19,19,'Rest',78,70)
 };
 const drops=[
  ['Oarlock',4,15],['Pilot Light',10,28],['Brass Buckle',24,10],['Dive Weight',30,21],
  ['Cot Ribbon',5,39],['Soft Toy',20,43],['Fuse Cap',130,15],['Grid Key',124,30],
  ['White Thread',109,10],['Silver Spoon',103,23],['Prism Shard',128,40],['Glass Foot',108,41],
  ['Bread Stamp',3,13],['Blue Apron',17,17],['Last Letter',4,32],['Ink Drop',14,36],
  ['Paper Boat',115,13],['Pocket Torch',103,17],['Sea Knot',116,31],['Bell Tally',108,36],
  ['Spool Pin',3,11],['Label 59',8,21],['Pencil Stub',19,7],['Empty Line',14,22],
  ['Echo Shell',71,11],['Deep Current',66,21],['Gate Cog',55,7],['First Light',60,22]
 ].map(([name,x,y],n)=>{
  const guide=rivals[Math.floor(n/2)];
  return {...site('quietDrop'+n,name,guide.area,x,y,'Collect',24,23),type:'treasure',guide,n}
 });
 const found=o=>state().drops.includes(o.n),won=o=>state().rivals.includes(o.key);
 const known=o=>found(o)||won(o.guide),kits=()=>state().drops.length-state().used;
 const access=(s,o)=>o.area==='undersea'||s.pumps.length>=(o.area==='archive'?2:1);
 const primary=o=>o.n===(deepMapPath()?0:1);
 const clear=o=>{
  const s=state();
  if(o.n<2)return primary(o)?s.primed:s.reserve;
  if(o.n<4)return s[o.page];
  if(o.n<6)return s.seals.includes(o.page);
  return s.record
 };
 const ready=o=>access(state(),o)&&(o.n<2?state().met:o.n<4?state().lyra:o.n<6||
  state().lyra&&state().aid&&state().ferry&&deepMapPath()===(o.page==='light'));
 const items=()=>[...stations.slice(0,6),restStops[scene],...drops.filter(o=>!found(o))].filter(local);
 function people(){
  const group=rivals.filter(local);
  for(const a of group)names[a.kind]=a.name;
  return group
 }
 function restore(s,v){
  if(Array.isArray(v.rivals))s.rivals=rivals.filter(a=>access(s,a)&&v.rivals.includes(a.key)).map(a=>a.key);
  if(Array.isArray(v.drops))s.drops=drops.filter(o=>access(s,o)&&v.drops.includes(o.n)).map(o=>o.n);
  if(Number.isInteger(v.used))s.used=clamp(v.used,0,s.drops.length)
 }
 const show=(page,data={})=>openPanel('quietCard',{page,started:now,...data});
 const follow=()=>go(objective().target);
 const entry=(n,replay=false)=>show('entry',{n,replay,done:true,lights:[true,false,true],last:-1,notes:[0,1,2]});
 function puzzle(o,replay=false){
  const index=boards[o.kind];
  if(index===undefined)return show(o.page,{n:o.n,replay,lights:[false,true,false],last:-1,notes:[],wrong:false});
  if(replay)return pearlPuzzles.practice(index);
  return pearlChallenge(index,()=>{
   if(!inDeep()||!local(o)||!ready(o)||clear(o))return;
   if(o.n<4)state()[o.page]=true;
   else state().seals.push(o.page);
   sound('glass');entry(o.n)
  })
 }
 function signal(light){
  const o=stations[light?6:7];
  if(!local(o)||!ready(o))return;
  if(clear(o))return entry(o.n);
  puzzle(o)
 }
 function meet(o){
  if(!inDeep()||!o||!local(o)||!access(state(),o))return;
  const rival=rivals.find(a=>a.kind===o.kind&&local(a));
  if(rival)return show('duel',{rival});
  if(o===restStops[scene])return show('rest',{place:o});
  if(stations.includes(o)){
   if(!ready(o))return deepGuide(scene==='oldtown'?'lyra':deepMapPath()?'marina':'riven',
    scene==='oldtown'?'Find me at the lab first. I have the evacuation list.':'Check in with the dive team before you use the controls.');
   if(clear(o))return entry(o.n);
   return puzzle(o)
  }
  if(drops[o.n]!==o||found(o))return;
  state().drops.push(o.n);remember(true);sound('glass');show('find',{drop:o});
  sayLive(o.name+'. Glass drop and field kit collected.')
 }
 // A failed sequence can be retried immediately. Replaying a recording
 // from the log never mutates the active chapter or switches timelines.
 const scores={launch:[0,1,2],light:[0,0,0,1],shelter:[0,0,0,1]};
 function choose(i){
  const d=modal,s=state(),o=stations[d?.n];
  if(!inDeep()||d?.type!=='quietCard'||!o||d.page!==o.page||!Number.isInteger(i)||i<0||i>2)return;
  if(boards[o.kind]!==undefined)return;
  if(d.replay?!clear(o):!local(o)||!ready(o)||clear(o))return;
  d.last=i;d.moved=now;d.wrong=false;sound('small');
  if(o.page==='grid'){
   d.lights[i]=!d.lights[i];
   if(!d.lights[0]||d.lights[1]||!d.lights[2])return
  }else{
   const score=scores[o.page];
   if(score[d.notes.length]!==i){d.notes=[];d.wrong=true;return}
   d.notes.push(i);
   if(d.notes.length<score.length)return
  }
  if(!d.replay){
   if(o.n<2)s[primary(o)?'primed':'reserve']=true;
   else s.record=true;
   remember(true)
  }
  sound('glass');entry(o.n,d.replay)
 }
 function engage(){
  const d=modal,a=d?.rival;
  if(d?.type!=='quietCard'||d.page!=='duel'||!rivals.includes(a)||!local(a)||!access(state(),a))return;
  storyEncounter('quiet:'+a.key,win=>{
   closePanel();
   if(!win)return toast(a.name+' will wait. Heal on the Dive map.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function battle(){
  const s=state();
  if(scene!=='archive'||s.pumps.length!==2||!s.record||!s.seals.includes('west')||!s.seals.includes('east'))return;
  remember(true);
  openPanel('trainingBattle',{deep:true});beginTrainingBattle()
 }
 function heal(free=false){
  if(previewMode||!inDeep()||!free&&kits()<=0)return;
  if(free&&(modal?.page!=='rest'||modal.place!==restStops[scene]||distance(player,modal.place)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Could not heal. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Your squad is rested.':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(!access(state(),o)||o.guide&&!known(o))return;
  if(!local(o)){
   if(scene==='archive')return go('sealExit');
   if(scene==='oldtown')return go('goBack');
   return go(o.area==='oldtown'?'timeBell':'signalLab')
  }
  if(!o.guide||!found(o))return go(o.kind);
  closePanel();
  if(!walkable(o.x,o.y))return walkTo(o);
  if(City3.active()&&!reduced&&distance(player,o)>4)return openPanel('glassRide',{target:o,x:player.x,z:player.y,started:now});
  land(o)
 }
 function land(o){
  if(!inDeep()||!drops.includes(o)||!local(o)||!access(state(),o)||!found(o)||!walkable(o.x,o.y))return;
  closePanel();place(scene,o.x,o.y,'up');City3.deepLanding?.();remember(true);sound('small');toast('Glass trail  ·  '+o.name)
 }
 function paint(c,t){
  c.save();c.translate(deepOffsets[scene]*16,0);
  if(scene==='undersea')drawUndersea(c,t,progress.deep,world.core);
  else if(scene==='oldtown')drawMemory(c,t);
  else drawArchive(c,t);
  c.restore();drawQuietLand(c,t);
  const r=pencil(c);
  for(const o of drops){
   if(!local(o)||found(o))continue;
   const x=px(o.x),y=py(o.y)-4+Math.round(2*Math.sin(t/390+o.n));
   const near=known(o)||distance(player,o)<=4;
   if(near){
    for(const [i,w] of [0,1,1,2,2,3,4,5,5,6,6,6,5,4,3,1].entries()){
     r(x-w-1,y-15+i,2*w+3,2,'#121945');r(x-w,y-15+i,2*w+1,1,i<8?'#abffee':'#379bf9');
     r(x+1,y-15+i,w,1,i<9?'#59ccfc':'#7652dd')
    }
    r(x-3,y-8,2,4,cream);r(x-1,y-10,2,2,cream)
   }
   const a=near?y-19:y,m=Math.round(2+Math.cos(t/210+o.n));
   r(x-m,a,2*m+1,1,gold);r(x,a-m,1,2*m+1,cream)
  }
 }
 function label(o,at,active){
  const cache=!!o.guide;
  if(cache&&!known(o)&&distance(player,o)>4)return true;
  const done=o.key?won(o):stations.includes(o)&&clear(o);
  const height=(o.key?32:cache?21:H>=550?o.h:45)*Z,y=at.y-height;
  if(y>103&&y<H-96&&at.x>8&&at.x<W-8){
   const x=clamp(at.x,66,W-66);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-58,y-17,116,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-20)
  }
  hit(at.x-20,y+9,40,Math.max(40,height),o.name,()=>walkTo(o,o));return true
 }
 function card(d){
  const s=state(),a=d.rival,replay=d.replay;
  const view=City3.active()&&!replay&&!a&&d.page!=='find'&&d.page!=='secret',vw=Math.min(W-18,462);
  const {x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(444,472),l=x+15,S=w-30,compact=h<430;
  const top=y+(compact?54:74),by=b-(compact?52:64),bh=compact?39:46;
  const dy=compact?19:23,base=by-4*dy-(compact?5:9),high=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   box(x,y,w,top-y,15,'#082344f7','#9ff5ec',1.5);
   box(x,base-3,w,b-base+3,15,'#082344f7','#9ff5ec',1.5)
  }
  function head(title,tag){
   text(tag,l,y+19,12,gold,'left',850,S-39);closeButton(x+w-26,y+23);
   text(title,cx,y+(compact?40:49),compact?18:23,cream,'center',900,S-12)
  }
  function art(kind,title,tag='THE QUIET MINUTE'){
   head(title,tag);
   if(view||high<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawQuietCard(g,l,top,S,high,t,kind,d);g.restore()
  }
  function lines(...copy){
   for(const [i,line] of copy.entries())text(line,cx,base+dy*(i+.5),i?14:15,i===0?aqua:i===3?gold:cream,'center',i?650:850,S)
  }
  function actions(labels,callbacks){
   const gap=6,width=(S+gap)/labels.length-gap;
   labels.forEach((label,i)=>button(l+i*(width+gap),by,width,bh,label,callbacks?callbacks[i]:()=>choose(i),callbacks?(i===labels.length-1?'gold':'subtle'):'subtle'))
  }
  const action=(title,fn)=>actions([title],[fn]);
  switch(d.page){
   case 'launch':
    art('launch','A boat under the sea');
    lines('The last lifeboat never left its cradle.','Pull the pin, then crank the winch.','Set the brake before it hits the dome.',
     d.wrong?'The winch slips back. Try again.':['Locked','Pin out','Boat rising'][d.notes.length]);
    actions(['Pin','Crank','Brake']);break;
   case 'grid':
    art('grid','The emergency line');
    lines('Grid cabin  ·  Backup circuit','A note is taped to the fuse box.','“Leave the middle socket dark.”',
     d.lights.map(lit=>lit?'ON':'OFF').join('     ·     '));
    actions(['Left','Middle','Right']);break;
   case 'light':case 'shelter':{
    const beam=d.page==='light';
    art(d.page,beam?'A path through the fog':'Hold the doors');
    lines(beam?'The lighthouse bulb is still warm.':'Families wait at the arena doors.',
     beam?'Three flashes will guide the boats.':'Three pulses will open the shelter.',
     'Send all three, then listen.',d.wrong?'Signal lost. Try again.':d.notes.length+' / 3 sent');
    actions([beam?'Flash':'Pulse','Listen','Reset']);break
   }
   case 'entry':{
    const o=stations[d.n],q=objective();
    art(o.page,o.name,replay?'THE QUIET MINUTE   /   REPLAY':'THE QUIET MINUTE   /   FIELD LOG');
    lines(...[
     ['A dent runs the length of the keel.','Inside, a wet boarding card bears','a single name in blue pencil.','“Marina. Age six.”'],
     ['A message prints on the fuse tape.','“Leave the lights on at the arena.','One family is still on the pier.”','The signature is Lyra’s.'],
     ['A little girl ties the basket shut.','“Gran says we’ll need this upstairs.”','She points to a hill beyond the fog.','You recognise the hill above Genesis.'],
     ['The last family steps aboard.','One name has been crossed out.','“Marina went back for the bread.”','A girl with a basket runs down the pier.'],
     ['Three knocks, each a second apart.','You hear Lyra’s voice on the radio.','“If anyone can hear me, please.','Show them the way home.”'],
     ['A fourth pulse travels under the fleet.','It stops at each boat in turn.','There’s a scrape against a wooden keel.','Something moves behind the glass.'],
     ['Three flashes cut through the rain.','The girl with the basket waves.','A fourth knock comes from the water.','The second pump can be repaired.'],
     ['The doors slide open.','The last family carries the basket inside.','A fourth knock rattles the floor.','The second pump can be repaired.']
    ][d.n]);
    if(replay)actions(['Back to log','Replay puzzle'],[()=>openPanel('map',{tab:3}),()=>puzzle(o,true)]);
    else actions(['Explore',q.title],[closePanel,follow]);
    break
   }
   case 'rest':
    art('rest',d.place.name,'THE UNDERSEA   /   REST STOP');
    lines('Hot tea and a warm roll.','Rest to restore your whole squad.',
     'No charge. Come back any time.','Field kits left  ·  '+kits());
    action(previewMode?'Keep exploring':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art('find',d.drop.name,'GLASS DROP   /   '+s.drops.length+' OF 28');
    lines('+1 field kit for your squad','Heal from the Dive map.','Use Finds to return to collected drops.',
     s.drops.length===28?'The last piece fits the window.':'Find all 28 to restore the stained glass.');
    if(s.drops.length===28)actions(['Explore','See the window'],[closePanel,()=>show('secret')]);
    else action('Keep exploring',closePanel);
    break;
   case 'secret':
    art('secret','The new shore','SECRET   /   ALL 28 GLASS DROPS');
    lines('The sun rises over a hill.','Someone has scratched two words','into a piece of green glass.','“Home again.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}));break;
   case 'duel':case 'win':{
    const win=d.page==='win',group=rivals.indexOf(a);
    head(a.name+(win?' defeated':''),'DIVE RIVALS   /   '+areaNames[a.area].toUpperCase());
    const plan=chartHost.plan('quiet:'+a.key);
    plan.names.forEach((name,i)=>{
     const width=(S-12)/3,u=l+i*(width+6);
     box(u,top,width,high,9,ink,win?aqua:border);drawImageFit(name,u+3,top+3,width-6,high-32);
     text(name,u+width/2,base-20,13,cream,'center',800,width-9)
    });
    lines(a.line,win?'Two glass drops marked on your map.':'Three opponents  ·  Bring your squad.',
     win?'Each drop comes with a field kit.':won(a)?'Rematch  ·  Drops already marked':'Win to mark two glass drops.',
     previewMode?'Practice only  ·  No EXP':s.rivals.length+' of 14 rivals defeated');
    if(win)action('Show drops',()=>openPanel('map',{tab:2,group}));
    else action((won(a)?'Rematch ':'Challenge ')+a.name,engage);
    break
   }
  }
 }
 const paths={
  undersea:['riftLine','deepMarina','deepRiven','launchSlip','gridCabin','westPump','eastPump','timeBell','signalLab','diveInn','oldKey','clinic','supplies','residentA','residentB','escapee','returnPod'],
  oldtown:['memoryLyra','aidDesk','lastFerry','oldBeacon','oldArena','oldHome','oldMarket','goBack','soupHouse','clinic','supplies'],
  archive:['tapeWest','tapeEast','abyss','recordNook','sealExit']
 };
 function map(d){
  const p=state(),tab=d.tab||0,q=objective(),wide=W>=500&&H<540;
  const {x,y,w,h,b}=centered(wide?844:448,wide?500:748),l=x+13,S=w-26;
  text(areaNames[scene],l,y+25,21,cream,'left',900,w-174);
  button(x+w-148,y+9,92,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.44:S,maxH=wide?h-69:Math.max(58,h-402);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+50+(h-64-mh)/2:y+53;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+51:my+mh+10,dy=Math.min(65,(b-top-7)/6);
  const half=(width-7)/2,tw=(width-15)/4;
  box(mx-2,my-2,mw+4,mh+4,11,'#153150','#6cdedb',1.5);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
  hit(mx,my,mw,mh,'Walk here',(a,z)=>{
   closePanel();walkTo(loc(Math.floor((a-mx)*world.W/mw),Math.floor((z-my)*world.H/mh)))
  });
  function pin(o,icon,done=false){
   const [u,v]=point(o),r=Math.min(mw/25,10),focus=q.target===o.kind;
   disk(u,v,r,focus?gold:done?aqua:cream,ink,1.6);
   text(done?'✓':icon,u,v,r*1.25,ink,'center',900);
   hit(u-10,v-10,20,20,o.name||names[o.kind]||o.kind,()=>o.quietSite?visit(o):go(o.kind))
  }
  const all=objects(),log=[stations[deepMapPath()?0:1],stations[2],stations[3],stations[deepMapPath()?6:7],stations[4],stations[5]];
  const places=paths[scene].map(k=>all.find(o=>o.kind===k)).filter(Boolean);
  const count=Math.ceil(places.length/8),page=(d.list||0)%count,visible=places.slice(page*8,page*8+8);
  if(tab===0){
   for(const o of deepTracks.filter(local)){
    const [u,v]=point(o),k=Math.min(7,mw/42);
    disk(u,v,k,'#102542',aqua,1.3);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<=1;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
   for(const [i,o] of visible.entries())pin(o,i+1)
  }
  if(tab===1)for(const a of rivals.filter(local))pin(a,a.name.split(' ').pop()[0],won(a));
  if(tab===2)for(const o of drops.filter(local))if(known(o))pin(o,'?',found(o));
  if(tab===3)for(const o of log.filter(local))pin(o,o.n+1,clear(o));
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Places','Rivals','Finds','Log'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-7,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,title,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-7,title,fn,style)
  }
  const line=(n,str,col=aqua)=>text(str,mid,start+n*dy,14,col,'center',750,width);
  const quest=()=>pair(8,q.title,()=>go(q.target),'gold');
  if(tab===0){
   for(const [i,o] of visible.entries()){
    const name=o.name||names[o.kind]||o.kind;
    pair(i,(i+1)+'  '+name,()=>go(o.kind),q.target===o.kind?'sea':'subtle')
   }
   if(visible.length<=6){
    line(3.22,areaNames[scene],gold);
    line(3.66,p.rivals.length+' / 14 rivals   ·   '+p.drops.length+' / 28 drops')
   }
   if(count>1)pair(8,'Places  '+(page+1)+' / '+count+'  ›',()=>{d.list=(page+1)%count},'gold');
   else quest()
  }else if(tab===1){
   const team=rivals.filter(local);
   line(.2,p.rivals.length+' / 14 rivals   ·   '+team.filter(won).length+' / '+team.length+' here');
   line(.62,'Each rival marks two hidden drops.',cream);
   team.forEach((r,i)=>pair(i+2,(won(r)?'✓  ':'')+r.name,()=>visit(r),won(r)?'subtle':'sea'));
   if(team.length===4)line(3.4,scene==='archive'?'Guard when you see the fourth knock.':'These trainers are echoes of the city.',gold);
   pair(8,'Free rest',()=>go(restStops[scene].kind),'gold')
  }else if(tab===2){
   const j=d.group??rivals.findIndex(local),a=rivals[j];
   line(.2,p.drops.length+' / 28 glass drops   ·   '+areaNames[a.area]);
   line(.62,won(a)?'Marked by '+a.name:'Beat '+a.name+' to mark this pair.',cream);
   pair(2,'‹  Previous',()=>{d.group=(j+13)%14});pair(3,'Next  '+(j+1)+'/14  ›',()=>{d.group=(j+1)%14});
   for(const [i,o] of drops.filter(c=>c.guide===a).entries()){
    pair(4+i,(found(o)?'✓  ':'')+(known(o)?o.name:'Hidden '+(o.n+1)),()=>visit(o),!known(o)?'off':found(o)?'sea':'subtle')
   }
   const rest=restStops[scene];
   pair(6,(local(a)?'':'→  ')+a.name,()=>visit(a),access(p,a)?'sea':'off');pair(7,rest.name,()=>visit(rest));
   pair(8,p.drops.length===28?'Stained glass':'Window  '+p.drops.length+'/28',()=>show('secret'),p.drops.length===28?'gold':'off')
  }else{
   line(.18,'The Quiet Minute   ·   '+log.filter(clear).length+' / 6 records',gold);
   line(.61,p.pumps.length+' / 2 pumps   ·   '+(p.done?'Heartstone safe':q.title),cream);
   for(const [i,o] of log.entries()){
    const replay=clear(o);
    pair(2+i,(replay?'▷  ':'')+o.name,()=>replay?entry(o.n,true):visit(o),replay?'subtle':ready(o)?'sea':'off')
   }
   quest()
  }
  if(tab===0)pair(9,'Wild tracks',()=>go(deepTracks.filter(local).sort((a,b)=>distance(a,player)-distance(b,player))[0].kind),'sea');
  else pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {drops,known,land,people,items,restore,meet,choose,engage,signal,battle,heal,paint,label,card,map}
})();
