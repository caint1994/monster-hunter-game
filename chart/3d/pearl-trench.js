'use strict';
// Route 12 · The Fourth Knock. Eight relays open the checkpoints. The
// last bell answers the distress call before the descent to the city.
// Save each clue with its board result. Previews only follow the story.
function pearlChallenge(index,complete){
 if(previewMode)return complete();
 pearlPuzzles.open(index,complete)
}

const trenchTracks=[[7,34],[11,75],[29,34],[38,77],[51,34],[57,77],[78,34],[85,74],[100,32],[110,76],[124,35],[134,78],[148,32],[154,77],[172,35],[181,76],[197,34],[201,77],[206,34],[210,82]].map(([x,y],n)=>({
 kind:'trenchWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',trench:true
}));
const pearlTrench=(()=>{
 const here=()=>onRoad()&&progress.roads.active===11;
 const state=()=>progress.roads.trench;
 const sound=id=>chartHost.coveSound?.(id);
 const site=(kind,name,x,y,action,roof)=>({kind,name,x,y,action,roof,type:'treasure',trench:true});
 const stops=[
  ['Bell landing','sonar','Tune','Tune the sonar'],
  ['Coral choir','reef','Play','Wake the reef'],
  ['Wreck bridge','wreck','Signal','Enter the wreck'],
  ['Tide vane','current','Turn','Reverse the flow'],
  ['Black smokers','vents','Vent','Cool the vents'],
  ['Echo cave','cave','Listen','Trace the echo'],
  ['Station Seven','lab','Play','Recover the tape'],
  ['Rescue buoy','buoy','Light','Relight the buoy'],
  ['Last bell','fourth','Knock','Answer the call']
 ].map(([name,page,action,goal],n)=>({...site('trenchStop'+n,name,10+n*24,n%2?86:24,action,96),n,page,goal}));
 const boards={trenchStop3:0,trenchStop4:1,trenchStop7:2};
 const docks=stops.map((s,n)=>({...site('trenchDock'+n,'Dock '+(n+1),s.x-3,n%2?39:72,'Rest',72),n}));
 const rivals=[
  ['Diver Ada','mira','My gauge says we’re above sea level.'],
  ['Salvager Beck','flint','A coral branch grew through the hull.'],
  ['Medic Mira','sora','Everyone made it off that ship.'],
  ['Pilot Joss','sailor','The tide turned twice in a minute.'],
  ['Engineer Ren','nova','The pipe is hot. The knock is cold.'],
  ['Biologist Vera','rowan','Some echoes swim against the tide.'],
  ['Surveyor Sol','juno','I found my own name on the tape.'],
  ['Captain Tama','pippa','We steered by a sound in the fog.'],
  ['Keeper Orin','sailor','I cut that bell rope years ago.'],
  ['Listener Lu','mira','Hold your breath. It comes closer.']
 ].map(([name,skin,line],n)=>({name,skin,line,x:n===9?210:12+n*24,y:n===9?70:n%2?25:86,
  zone:Math.min(8,n),key:trenchCrews[n],kind:'trench_'+trenchCrews[n],type:'person',action:'Battle',trench:true}));
 const caches=[
  'Bell Lip','Blue Flare','Salt Button','Coral Bud','Rose Fan','Glass Anemone',
  'Ship’s Log','Pocket Anchor','Cabin Key','Windlass','Tide Mark','Spiral Shell',
  'Cinder Pearl','Sulphur Ring','Warm Stone','Echo Drop','Crystal Tooth','Lanternfish',
  'Name Tag','Film Reel','Lost Glove','Lightkeeper','Prism Lens','Beacon Wick',
  'Bell Rope','Brass Clapper','Silent Pearl','Minute Hand'
 ].map((name,n)=>{
  const zone=Math.min(8,Math.floor(n/3)),x=stops[zone].x;
  const [u,v]=n===27?[210,96]:[[x-6,16],[x+6,39],[x-5,96]][n%3];
  return {...site('trenchPearl'+n,name,u,v,'Collect',24),n,zone,guide:n<26?zone:9}
 });
 const found=o=>state().found.includes(o.n);
 const won=o=>state().rivals.includes(o.key);
 const marked=o=>found(o)||won(rivals[o.guide]);
 const kits=()=>state().found.length-state().used;
 const people=()=>rivals;
 const objects=()=>[...rivals,...trenchTracks,...stops.slice(0,state().step+1),...docks,...caches.filter(o=>!found(o))];
 function setNames(){for(const a of rivals)names[a.kind]=a.name}
 const locked=n=>n>=roadWins(11)&&state().step<=n;
 const tracing=()=>roadWins(11)<8?locked(roadWins(11)):state().step<9&&(!state().legacy||state().step>0);
 const goal=()=>({target:stops[state().step].kind,title:stops[state().step].goal});
 const show=(page,data={})=>openPanel('trenchCard',{page,started:now,bell:progress.star.reply==='map',...data});
 const arrive=()=>show('arrival');
 const follow=()=>go(roadGoal().target);
 const entry=(n,replay=false)=>show('entry',{n,replay,done:true,channel:progress.star.reply==='map'?0:2,
  last:-1,dir:2,pressure:2,notes:[0,1,2],lights:[true,false,true]});
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  if(rivals.includes(o))return show('duel',{rival:o});
  if(docks.includes(o)){
   if(!state().docks.includes(o.n)){state().docks.push(o.n);remember(true);sound('small')}
   return show('dock',{dock:o})
  }
  if(stops[o.n]===o){
   if(o.n<state().step)return entry(o.n);
   if(o.n!==state().step)return follow();
   const index=boards[o.kind];
   if(index!==undefined)return pearlChallenge(index,()=>{
    if(!here()||o.n!==state().step||o.x>=nextGate())return;
    state().step++;sound('glass');entry(o.n)
   });
   return show(o.page,{n:o.n,notes:[],dir:0,channel:1,last:-1,wrong:false})
  }
  if(caches[o.n]!==o||found(o))return;
  state().found.push(o.n);remember(true);sound('glass');show('find',{cache:o});
  sayLive(o.name+'. Black pearl and field kit collected.')
 }
 const sequence=d=>d.page==='reef'?[0,2,1]:d.page==='cave'?[1,2,0]:d.page==='lab'?[0,1,2]:[0,0,0,1];
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='trenchCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=state(),stop=stops[p.step];
  if(!stop||d.n!==p.step||d.page!==stop.page||stop.x>=nextGate())return;
  d.last=i;d.moved=now;d.wrong=false;sound('small');
  switch(d.page){
   case 'sonar':
    if(i!==1){d.channel=clamp(d.channel+i-1,0,2);return}
    if(d.channel!==(d.bell?0:2)){d.wrong=true;return}
    break;
   case 'reef':case 'cave':case 'lab':case 'fourth':{
    const score=sequence(d);
    if(i!==score[d.notes.length]){d.wrong=true;d.notes=[];return}
    d.notes.push(i);
    if(d.notes.length<score.length)return;
    break
   }
   case 'wreck':
    d.dir=i+1;
    if(i!==(d.bell?2:0)){d.wrong=true;return}
    break;
   default:return
  }
  p.step++;remember(true);sound('glass');entry(d.n)
 }
 function key(k){
  if(!/^[1-3]$/.test(k)||modal?.page!==stops[state().step]?.page)return false;
  choose(Number(k)-1);return true
 }
 function engage(){
  const a=modal?.rival;
  if(!here()||modal?.page!=='duel'||!rivals.includes(a)||a.x>=nextGate())return;
  storyEncounter('trench:'+a.key,victory=>{
   closePanel();
   if(!victory)return toast(a.name+' will wait. Rest at a dock.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!here()||previewMode||!free&&kits()<1)return;
  if(free&&(modal?.page!=='dock'||!docks.includes(modal.dock)||distance(player,modal.dock)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Dock  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function travel(n){
  const o=docks[n];
  if(!here()||!o||o.x>=nextGate())return;
  if(!state().docks.includes(n)||!walkable(o.x,o.y))return go(o.kind);
  moveTo(o,'tube')
 }
 function moveTo(o,way){
  if(City3.active()&&!reduced&&distance(player,o)>3)
   return openPanel('tubeRide',{target:o,x:player.x,z:player.y,way,started:now});
  land(o,way)
 }
 function land(o,way){
  if(!here()||!o||o.x>=nextGate()||!walkable(o.x,o.y))return;
  if(way==='tube'&&(!docks.includes(o)||!state().docks.includes(o.n)))return;
  if(way==='current'&&(o!==docks[3]||state().step<4))return;
  if(way==='hatch'&&(o!==caches[7]||state().step<3))return;
  closePanel();place('trail',o.x,o.y,'up');City3.trenchLanding?.();remember(true);sound('small');
  if(caches.includes(o)&&found(o))toast('Secret passage  ·  '+o.name);else meet(o)
 }
 // Both shortcuts stay inside their own checkpoint. Revisit the site
 // in person to use it again. Reading the log never moves the player.
 function shortcut(n,o){
  if(!here()||modal?.page!=='entry'||modal.n!==n||modal.replay||state().step<=n||
    distance(player,stops[n])>1||o.x>=nextGate()||!walkable(o.x,o.y))return;
  moveTo(o,n===2?'hatch':'current')
 }
 const ride=()=>shortcut(3,docks[3]);
 const passage=()=>shortcut(2,caches[7]);
 function visit(o){
  if(!here()||!caches.includes(o)||!marked(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  closePanel();walkTo(loc(o.x,o.y))
 }
 function paint(c,time){
  const t=reduced?0:time;
  drawTrenchLand(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(found(o)||o.x>=nextGate())continue;
   const x=px(o.x),y=py(o.y)-4+Math.round(Math.sin(t/340+o.n)*2);
   const near=marked(o)||distance(player,o)<=4;
   if(near){
    for(const [j,w] of [0,1,2,3,4,5,6,5,4,3,2,1,0].entries()){
     r(x-w-1,y-15+j,2*w+3,2,'#352050');
     r(x-w,y-15+j,w+1,1,j<6?'#fffed6':'#ffacdf');
     r(x+1,y-15+j,w,1,j<6?'#f688d5':'#aa72eb')
    }
    r(x-1,y-11,3,6,cream);r(x-3,y-9,7,2,cream)
   }
   const a=near?y-19:y,w=2+Math.round(Math.sin(t/213+o.n));
   r(x-w,a,2*w+1,1,gold);r(x,a-w,1,2*w+1,cream)
  }
 }
 function label(o,at,active){
  if(o.x>=nextGate())return true;
  if(caches.includes(o)&&!marked(o)&&distance(player,o)>4)return true;
  const done=stops.includes(o)?o.n<state().step:docks.includes(o)?state().docks.includes(o.n):o.key&&won(o);
  const height=(H>=540?o.roof||33:Math.min(44,o.roof||33))*Z,y=at.y-height;
  if(y>98&&y<H-98&&at.x>10&&at.x<W-10){
   const x=clamp(at.x,68,W-68);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-59,y-17,118,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  hit(at.x-16*Z,y+10,32*Z,Math.max(40,height),o.name,()=>walkTo(o,o));return true
 }
 function card(d){
  const view=City3.active()&&!d.replay&&!d.rival&&d.page!=='find',vw=Math.min(W-18,468);
  const p=state(),{x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(448,454),l=x+15,S=w-30,small=h<427;
  const top=y+(small?55:74),by=b-(small?53:64),bh=small?40:47,dy=small?19:23;
  const base=by-dy*4-(small?6:11),height=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   box(x,y,w,top-y,15,'#071f42f7','#6ef3db',1.5);
   box(x,base-3,w,b-base+3,15,'#071f42f7','#6ef3db',1.5)
  }
  function head(title,tag){
   text(tag,l,y+18,12,gold,'left',850,S-36);closeButton(x+w-27,y+23);
   text(title,cx,y+(small?40:50),small?18:23,cream,'center',900,S-8)
  }
  function art(kind,title,tag='THE FOURTH KNOCK'){
   head(title,tag);
   if(view||height<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,height,10);g.clip();
   drawTrenchCard(g,l,top,S,height,t,kind,d);
   g.restore()
  }
  function lines(...copy){
   copy.forEach((s,i)=>text(s,cx,base+dy*(i+.5),i?14:15,i===0?aqua:i===3?gold:cream,'center',i?650:850,S))
  }
  function action(label,fn,other='Explore',back=closePanel){
   const gap=other?S*.32:0;
   if(other)button(l,by,gap-7,bh,other,back,'subtle');
   button(l+gap,by,S-gap,bh,label,fn)
  }
  function options(labels,on=[]){
   const cw=(S+6)/3;
   labels.forEach((s,i)=>button(l+i*cw,by,cw-6,bh,s,()=>choose(i),on[i]?'sea':'subtle'))
  }
  if(d.rival){
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('trench:'+a.key);
   head(a.name+(win?' defeated':''),'TRENCH RIVALS   /   '+p.rivals.length+' OF 10');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,height-32);
    text(name,u+width/2,top+height-15,13,cream,'center',800,width-9)
   });
   if(win){
    lines('Pearls marked on your map',a.line,'Each pearl comes with a healing kit.','Open Finds to follow the marks.');
    action('Show finds',()=>openPanel('map',{tab:2,group:a.zone}))
   }else{
    lines(a.line,won(a)?'You have the coordinates.':'Win to mark '+(a.zone===8?'two':'three')+' hidden pearls.',
     'Your squad keeps its remaining HP.',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
    action(won(a)?'Rematch':'Challenge '+a.name,engage,'Later')
   }
   return
  }
  const bell=d.bell,notes=d.notes?.length||0;
  const count=d.wrong?'Signal lost. Try the sequence again.':notes+' of 3 pulses';
  switch(d.page){
   case 'arrival':
    art('arrival','The Fourth Knock','ROUTE 12   /   PEARL TRENCH');
    lines(bell?'Marina lowers a brass diving bell.':'Riven seals the silver service pod.',
     bell?'“Lyra’s coordinates lead straight down.”':'“The lab is sealed. Take the service shaft.”',
     'Three knocks come through the hull.','Then a fourth, from somewhere below.');
    action('Follow the signal',follow);break;
   case 'sonar':
    art('sonar','A call from the seabed');
    lines(bell?'Marina  ·  Rescue channel 1':'Riven  ·  Service channel 3',
     'A city is sending a distress call.','Tune the receiver, then connect.',
     d.wrong?'Only static on channel '+(d.channel+1):'Channel '+(d.channel+1)+' / 3');
    options(['Lower','Connect','Higher'],[false,true,false]);break;
   case 'reef':
    art('reef','A forest of bells');
    lines('Relay 02  ·  Coral choir','Three shells flash in turn.','Pink, then mint, then gold.',count);
    options(['Pink','Gold','Mint']);break;
   case 'wreck':
    art('wreck','The sunken wheelhouse');
    lines('A brass telegraph still has power.',bell?'The bell cable runs to the stern.':'A service pipe leads to the bow.',
     bell?'Open the aft hatch.':'Open the forward hatch.',d.wrong?'That hatch is buried in sand.':'Choose an exit from the wreck.');
    options(['Bow','Midship','Stern']);break;
   case 'cave':
    art('cave','A voice in the rock');
    lines('The cave plays the reef call backwards.','Send the three notes in reverse.','Gold, then mint, then pink.',count);
    options(['Pink','Gold','Mint']);break;
   case 'lab':
    art('lab','The last recording');
    lines('The dive station is empty.','Someone left a tape in the recorder.',
     'Rewind, play, then save the call.',d.wrong?'Tape jammed. Start again.':['At the end','Rewound','Playing  ·  11:59'][notes]);
    options(['Rewind','Play','Save']);break;
   case 'fourth':
    art('fourth','The last bell');
    lines('The line to Genesis is open.','Send three knocks. Then listen.',
     notes?'Knock. '.repeat(notes):'The hull falls silent.',d.wrong?'No reply. Try the call again.':notes===3?'Something stirs in the deep.':'Your signal  ·  '+notes+' of 3');
    options(['Knock','Listen','Reset']);break;
   case 'entry':{
    const o=stops[d.n];
    art(o.page,o.name,'THE FOURTH KNOCK   /   '+(d.n+1)+' OF 9');
    lines(...[
     ['“Genesis Harbour. Can anyone hear us?”','A child counts three sharp knocks.',
      bell?'Marina grips the bell rope.':'Riven turns off the engine.','Something knocks back.'],
     ['The reef hums in reply.','One by one, the corals light up.','A mast casts a shadow across the trail.','The broken cable leads into the wreck.'],
     ['A hidden passage opens.',bell?'A brass ladder drops from the stern.':'A crawlway opens in the bow.','On the wall, someone has scratched','“We followed the fourth.”'],
     ['The current reverses.','The cable lifts out of the sand.','A return jet rushes towards the dock.','Ride it to the recovery tube.'],
     ['The steam clears.','A pipe runs into a hollow in the rock.','Three knocks rattle through the pipe.','The fourth comes through the water.'],
     ['A hydrophone wakes up.','“This is Station Seven. We’ve lost','the lighthouse. Send a boat.”','A red light blinks across the ravine.'],
     ['11:59  ·  Genesis evacuation log','“I counted every boat as it left.','Each time, something answered.','I never saw it come up for air.”'],
     ['Two lights cut through the dark.','Far below, a street lights up.','You know the turn by the fountain.','It’s the way to Dr. Lyra’s lab.'],
     ['A fourth knock rocks the hull.',bell?'Marina points to the western pump.':'Riven spots the eastern service pipe.',
      'The city clock reads 11:59.','The second hand is perfectly still.']
    ][d.n]);
    if(d.replay){
     const index=boards[o.kind],back=()=>openPanel('map',{tab:3});
     if(index===undefined)action('Back to log',back,'');
     else action('Replay puzzle',()=>pearlPuzzles.practice(index),'Back to log',back)
    }
    else if(d.n===3)action('Ride the current',ride,'Next',follow);
    else if(d.n===2)action('Use the passage',passage,'Next',follow);
    else action(roadGoal().title,follow);
    break
   }
   case 'dock':
    art('dock',d.dock.name+'  ·  '+stops[d.dock.n].name,'PRESSURE TUBE   /   '+p.docks.length+' OF 9');
    lines('Fast travel unlocked','Return here from Docks on the map.','Rest for free to restore your squad.','Field kits left  ·  '+kits());
    action(previewMode?'Explore':'Rest for free',previewMode?closePanel:()=>heal(true),'Docks',()=>openPanel('map',{tab:4}));break;
   case 'find':
    art('find',d.cache.name,'BLACK PEARL   /   '+p.found.length+' OF 28');
    lines('+1 field kit for your team','Heal from the Trench map.',
     'Rivals can mark more pearls for you.',p.found.length===28?'The pearls form a window.':'Find all 28 for a hidden view.');
    if(p.found.length===28)action('Look through',()=>show('secret'));
    else action('Keep exploring',closePanel,'');
    break;
   case 'secret':
    art('secret','One minute to midnight','SECRET   /   ALL 28 BLACK PEARLS');
    lines('The clock face fills the glass.','In every window, a little lamp burns.','One goes out. Then another.','The lights are moving out to sea.');
    action('Back to Finds',()=>openPanel('map',{tab:2}),'');break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(11),gate=nextGate(),q=roadGoal(),tab=d.tab||0;
  const wide=W>=500&&H<550,{x,y,w,h,b}=centered(wide?854:452,wide?514:742);
  const l=x+13,S=w-26;
  text('Pearl Trench',l,y+25,21,cream,'left',900,w-172);
  button(x+w-149,y+9,94,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.45:S,maxH=wide?h-93:Math.max(60,h-403);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-84-mh)/2:y+52;
  const left=wide?l+maxW+13:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+48:my+mh+10,dy=Math.min(62,(b-top-7)/7);
  const half=(width-7)/2,tw=(width-20)/5,group=d.group??Math.min(wins,8);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  box(mx-2,my-2,mw+4,mh+4,11,'#192348','#7bffdb',1.7);
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(City3.active()?world.chartImage:world.cv,mx,my,mw,mh);
  if(Number.isFinite(gate)){
   const barrier=mx+gate*mw/world.W;
   g.fillStyle='#100d29a8';g.fillRect(barrier,my,mx+mw-barrier,mh);
   g.fillStyle='#ffc970b8';g.fillRect(barrier-1,my,2,mh)
  }
  hit(mx,my,mw,mh,'Walk here',(u,v)=>{
   closePanel();walkTo(loc(Math.floor((u-mx)*world.W/mw),Math.floor((v-my)*world.H/mh)))
  });
  function pin(o,s,done=false,fn=()=>go(o.kind)){
   const [u,v]=point(o),focus=o.kind===q.target,r=Math.min(focus?12:9,mw/25);
   disk(u,v,r,focus?gold:o.x>=gate?navy:done?aqua:cream,ink,1.7);
   text(done?'✓':s,u,v,r*1.28,o.x>=gate?cream:ink,'center',850);
   if(o.x<gate)hit(u-11,v-11,22,22,o.name||names[o.kind],fn)
  }
  if(tab===0){
   for(const o of trenchTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/42);
    disk(u,v,k,'#102542',aqua,1.4);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(11))
  }
  if(tab<=1)for(const a of roadRivals())pin(a,a.n+1,a.n<wins);
  if(tab===1)for(const a of rivals)pin(a,a.name.split(' ')[1][0],won(a));
  if(tab===2)for(const o of caches)if(marked(o))pin(o,'?',found(o),()=>visit(o));
  if(tab===3)for(const [i,o] of stops.entries())if(i<=p.step)pin(o,i+1,i<p.step);
  if(tab===4)for(const o of docks)pin(o,o.n+1,p.docks.includes(o.n),()=>travel(o.n));
  if(tab<2&&tracing())pin(stops[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e63753','#fff',1.8);g.restore();
  const totals=(wins+p.rivals.length)+' / 18 rivals   ·   '+p.found.length+' / 28 pearls';
  if(wide)text(totals,l+maxW/2,my+mh+17,13,cream,'center',750,maxW);
  ['Route','Rivals','Finds','Log','Docks'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-6,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-6,label,fn,style)
  }
  function entryButton(i,o,label,done=false){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':q.target===o.kind?'gold':done?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width);
  if(tab===0){
   line(.2,totals);line(.62,'The Fourth Knock   ·   '+p.step+' / 9 signals',gold);
   entryButton(2,objectFor('westRoad'),'Starfall Isles');
   entryButton(3,objectFor('eastRoad'),'The Undersea');
   entryButton(4,objectFor('roadNote'),'Chart scrap',progress.roads.notes.includes(11));
   pair(5,'Free rest  ·  Dock '+(wins+1),()=>travel(wins),'sea');
   pair(6,'Signal log',()=>{d.tab=3});
   pair(7,'Fast travel '+p.docks.length+'/9',()=>{d.tab=4},'sea');
   pair(8,'Wild tracks',()=>{
    const local=trenchTracks.filter(o=>o.x<gate);
    go(local.sort((a,b)=>distance(a,player)-distance(b,player))[0].kind)
   },'sea');
   pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===1){
   const section=d.section??Math.floor(wins/3),offset=section*3;
   pair(0,'‹  Previous',()=>{d.section=(section+2)%3});
   pair(1,'Sectors '+(offset+1)+'–'+(offset+3)+'  ›',()=>{d.section=(section+1)%3});
   for(const [j,a] of roadRivals().slice(offset,offset+3).entries()){
    entryButton(2+j*2,a,(a.n+1)+'  '+routeTrainer(11,a.n).name,a.n<wins)
   }
   for(const [j,a] of rivals.slice(offset,offset+3).entries())entryButton(3+j*2,a,a.name,won(a));
   if(section===2)entryButton(6,rivals[9],rivals[9].name,won(rivals[9]));
   line(4.25,wins+' / 8 checkpoints   ·   '+p.rivals.length+' / 10 divers');
   line(4.67,'Optional rivals reveal nearby pearls.',cream)
  }else if(tab===2){
   const a=rivals[group];
   line(.2,p.found.length+' / 28 pearls  ·  Look for sparks');
   line(.62,group===8?'Orin and Lu each mark two pearls.':won(a)?'Marked by '+a.name:'Beat '+a.name+' for three locations.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+8)%9});
   pair(3,'Sector '+(group+1)+' / 9  ›',()=>{d.group=(group+1)%9});
   for(const [i,o] of caches.filter(o=>o.zone===group).entries()){
    pair(4+i,marked(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),
     !marked(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   entryButton(8,a,a.name,won(a));
   if(group===8)entryButton(9,rivals[9],rivals[9].name,won(rivals[9]));
   else pair(7,'Docks',()=>{d.tab=4});
   if(group!==8)pair(9,p.found.length===28?'Hidden view':'View  '+p.found.length+'/28',()=>show('secret'),p.found.length===28?'sea':'off')
  }else if(tab===3){
   for(const [i,o] of stops.entries()){
    const replay=i<p.step;
    pair(i,(replay?'▷  ':i+1+'  ')+o.name,()=>replay?entry(i,true):go(o.kind),
     i>p.step||o.x>=gate?'off':replay?'subtle':'sea')
   }
   if(p.found.length===28)pair(9,'Hidden view',()=>show('secret'),'sea');
   else pair(9,p.step+' / 9 signals',null,'off')
  }else{
   for(const [i,o] of docks.entries()){
    const ready=p.docks.includes(i);
    pair(i,(ready?'Ride ':'Walk ')+(i+1)+' · '+stops[i].name,()=>travel(i),o.x>=gate?'off':ready?'sea':'subtle')
   }
   pair(9,p.docks.length+' / 9 linked',null,'off')
  }
  button(left,start+5*dy,width,dy-6,q.title,follow)
 }
 return {objects,people,marked,caches,land,setNames,arrive,tracing,goal,locked,meet,choose,key,engage,heal,travel,visit,paint,label,card,map}
})();
