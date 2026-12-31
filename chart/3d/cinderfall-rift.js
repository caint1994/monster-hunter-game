'use strict';
// Route 13 · Someone Came Back. Each station is on the near side of its
// checkpoint. The final passenger roll opens the existing Emberdeep lift.
// The board host commits the station and its score together. Previews
// advance the story without opening a scored attempt.
function chimeChallenge(index,complete){
 if(previewMode)return complete();
 chimePuzzles.open(index,complete)
}

const riftTracks=[[5,34],[9,77],[33,34],[38,77],[51,34],[55,77],[81,34],[78,77],[100,34],[105,77],[128,34],[123,77],[150,34],[156,77],[173,34],[171,77],[197,34],[201,77],[223,34],[220,77],[231,34],[231,77]].map(([x,y],n)=>({
 kind:'riftWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',rift:true
}));
const cinderfallRift=(()=>{
 const here=()=>onRoad()&&progress.roads.active===12;
 const state=()=>progress.roads.rift;
 const sound=id=>chartHost.coveSound?.(id);
 const site=(kind,name,x,y,action,roof)=>({kind,name,x,y,action,roof,type:'treasure',rift:true});
 const stops=[
  ['Pressure lock','lock','Vent','Open the lock'],
  ['Blackglass span','span','Cross','Test the glass'],
  ['Ash post','post','Read','Clean the postcard'],
  ['Switchyard','switch','Turn','Divert the rails'],
  ['Cooling mill','mill','Cool','Start the mill'],
  ['Bell mould','mould','Ring','Cast the chime'],
  ['Lost carriage','coach','Search','Search the carriage'],
  ['Rescue platform','rescue','Winch','Raise the cradle'],
  ['Signal tower','tower','Send','Call the platform'],
  ['Emberdeep lift','roll','Restore','Read the last line']
 ].map(([name,page,action,goal],n)=>({...site('riftStop'+n,name,10+n*24,n%2?86:24,action,96),n,page,goal}));
 const boards={riftStop1:0,riftStop3:1,riftStop7:2};
 const halts=stops.map((s,n)=>({...site('riftHalt'+n,'Halt '+(n+1),s.x-3,n%2?39:72,'Rest',72),n}));
 const rivals=[
  ['Diver Inez','mira','Those wet footprints lead out of the lock.'],
  ['Glazier Moss','flint','You can see the old rails through the glass.'],
  ['Courier Wren','sora','A child paid the postage with a button.'],
  ['Driver Ruy','sailor','The last carriage came back on its own.'],
  ['Fitter Lina','nova','Someone left the cold tap running.'],
  ['Caster Bram','rowan','The smallest bell rang first.'],
  ['Inspector Ida','juno','A claw scratched the glass from inside.'],
  ['Rescuer Nell','pippa','We sent that cradle down empty.'],
  ['Keeper Hal','flint','Only a child would know that signal.'],
  ['Porter Roza','mira','I counted one more shadow than tickets.'],
  ['Conductor Cal','sailor','The last passenger left a mark in the ash.']
 ].map(([name,skin,line],n)=>({name,skin,line,x:n===10?234:12+n*24,y:n===10?70:n%2?25:86,
  zone:Math.min(9,n),key:riftCrews[n],kind:'rift_'+riftCrews[n],type:'person',action:'Battle',rift:true}));
 const caches=[
  'Salt Rivet','Gauge Pin','Misty Lens','Glass Slipper','Bright Sand','Soot Rose',
  'Red Button','Paper Bird','Letter Seal','Track Key','Switch Lamp','Brass Wheel',
  'Mill Tooth','Cold Coal','Silver Pipe','Bell Wax','Copper Ear','Hollow Star',
  'Aisle Light','Ticket Clip','Tiny Buckle','Pulley Rim','Spare Sling','Rescue Knot',
  'Torch Glass','Warm Wire','Lightkeeper','Lift Tag','Fare Token','Last Print'
 ].map((name,n)=>{
  const zone=Math.floor(n/3),x=stops[zone].x;
  const [u,v]=[[x-6,16],[x+6,39],[x-5,96]][n%3];
  return {...site('riftStamp'+n,name,u,v,'Collect',24),n,zone,guide:n===29?10:zone}
 });
 const found=o=>state().found.includes(o.n),won=o=>state().rivals.includes(o.key);
 const marked=o=>found(o)||won(rivals[o.guide]),kits=()=>state().found.length-state().used;
 const people=()=>rivals;
 const objects=()=>[...rivals,...riftTracks,...stops.slice(0,state().step+1),...halts,...caches.filter(o=>!found(o))];
 function setNames(){for(const a of rivals)names[a.kind]=a.name}
 const locked=n=>n>=roadWins(12)&&state().step<=n;
 const canCross=()=>state().legacy||state().step===stops.length;
 const tracing=()=>state().step<=roadWins(12)&&(!state().legacy||state().step>0);
 const goal=()=>({target:stops[state().step].kind,title:stops[state().step].goal});
 const show=(page,data={})=>openPanel('riftCard',{page,started:now,bell:progress.star.reply==='map',...data});
 const arrive=()=>show('arrival',{n:10});
 const follow=()=>go(roadGoal().target);
 const entry=(n,replay=false)=>show('entry',{n,replay,done:true,dir:1,pressure:2,lights:[true,false,true],last:-1,notes:[]});
 function puzzle(o,replay=false){
  const index=boards[o.kind];
  if(index===undefined)return show(o.page,{n:o.n,replay,notes:[],pressure:5,lights:[false,true,false],last:-1,wrong:false});
  if(replay)return chimePuzzles.practice(index);
  return chimeChallenge(index,()=>{
   if(!here()||o.n!==state().step||o.x>=nextGate())return;
   state().step++;sound('glass');entry(o.n)
  })
 }
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  if(rivals.includes(o))return show('duel',{rival:o});
  if(halts.includes(o)){
   if(!state().halts.includes(o.n)){state().halts.push(o.n);remember(true);sound('small')}
   return show('halt',{halt:o,n:11})
  }
  if(stops[o.n]===o){
   if(o.n<state().step)return entry(o.n);
   if(o.n!==state().step)return follow();
   return puzzle(o)
  }
  if(caches[o.n]!==o||found(o))return;
  state().found.push(o.n);remember(true);sound('glass');show('find',{cache:o,n:12});
  sayLive(o.name+'. Ember stamp and field kit collected.')
 }
 // The light and the shelter cable carry different messages. Neither
 // relies on hearing a sound or pressing a button under a time limit.
 function score(d){
  return {post:[0,1,2],mould:[1,0,2,1],coach:[1,2,0],
   tower:d.bell?[0,0,1,2]:[1,0,0,2],roll:[2,0,1]}[d.page]
 }
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='riftCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=state(),stop=stops[d.n];
  if(!stop||d.page!==stop.page||stop.x>=nextGate()||(d.replay?d.n>=p.step:d.n!==p.step))return;
  d.last=i;d.moved=now;d.wrong=false;sound('small');
  switch(d.page){
   case 'lock':
    if(i!==1){d.pressure=clamp(d.pressure+i-1,0,6);return}
    if(d.pressure!==2){d.wrong=true;return}
    break;
   case 'mill':
    d.lights[i]=!d.lights[i];
    if(!d.lights[0]||d.lights[1]||!d.lights[2])return;
    break;
   default:{
    const order=score(d);
    if(!order)return;
    if(order[d.notes.length]!==i){d.wrong=true;d.notes=[];return}
    d.notes.push(i);
    if(d.notes.length<order.length)return
   }
  }
  if(!d.replay){p.step++;remember(true)}
  sound('glass');entry(d.n,d.replay)
 }
 function key(k){
  if(!/^[1-3]$/.test(k)||!stops[modal?.n]||modal.page!==stops[modal.n].page)return false;
  choose(Number(k)-1);return true
 }
 function engage(){
  const a=modal?.rival;
  if(!here()||modal?.page!=='duel'||!rivals.includes(a)||a.x>=nextGate())return;
  storyEncounter('rift:'+a.key,victory=>{
   closePanel();
   if(!victory)return toast(a.name+' will wait. Rest at a halt.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!here()||previewMode||!free&&kits()<1)return;
  if(free&&(modal?.page!=='halt'||!halts.includes(modal.halt)||distance(player,modal.halt)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Halt  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function travel(n){
  const o=halts[n];
  if(!here()||!o||o.x>=nextGate())return;
  if(!state().halts.includes(n)||!walkable(o.x,o.y))return go(o.kind);
  if(City3.active()&&!reduced&&distance(o,player)>3)return openPanel('railRide13',{target:o,x:player.x,z:player.y,started:now});
  land(o)
 }
 function land(o){
  if(!here()||!halts.includes(o)||!state().halts.includes(o.n)||o.x>=nextGate()||!walkable(o.x,o.y))return;
  closePanel();place('trail',o.x,o.y,'up');City3.riftLanding?.();remember(true);sound('small');show('halt',{halt:o,n:11})
 }
 function visit(o){
  if(!here()||!caches.includes(o)||!marked(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  closePanel();walkTo(loc(o.x,o.y))
 }
 function paint(c,time){
  const t=reduced?0:time;
  drawRiftLand(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(found(o)||o.x>=nextGate())continue;
   const x=px(o.x),y=py(o.y)-4+Math.round(Math.sin(t/340+o.n)*2);
   const near=marked(o)||distance(player,o)<=4;
   if(near){
    r(x-8,y-13,17,13,'#33192d');r(x-6,y-15,13,17,'#33192d');
    r(x-6,y-12,13,11,'#ffd887');r(x-5,y-14,11,15,'#ffd887');
    r(x-4,y-12,9,11,'#b34237');r(x-2,y-8,5,4,cream);
    for(let j=-1;j<=1;j++)r(x+3*j-1,y-11+Math.abs(j),2,2,cream)
   }
   const a=near?y-19:y,w=2+Math.round(Math.sin(t/213+o.n));
   r(x-w,a,2*w+1,1,'#94fffb');r(x,a-w,1,2*w+1,cream)
  }
 }
 function label(o,at,active){
  if(o.x>=nextGate())return true;
  if(caches.includes(o)&&!marked(o)&&distance(player,o)>4)return true;
  const done=stops.includes(o)?o.n<state().step:halts.includes(o)?state().halts.includes(o.n):o.key&&won(o);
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
  const view=City3.active()&&!d.replay&&!d.rival&&!['secret','find'].includes(d.page),vw=Math.min(W-18,468);
  const p=state(),{x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(448,454),l=x+15,S=w-30,small=h<427;
  const top=y+(small?55:74),by=b-(small?53:64),bh=small?40:47,dy=small?19:23;
  const base=by-dy*4-(small?6:11),height=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   box(x,y,w,top-y,15,'#251635f7','#ffb64f',1.5);
   box(x,base-3,w,b-base+3,15,'#251635f7','#ffb64f',1.5)
  }
  function head(title,tag){
   text(tag,l,y+18,12,gold,'left',850,S-36);closeButton(x+w-27,y+23);
   text(title,cx,y+(small?40:50),small?18:23,cream,'center',900,S-8)
  }
  function art(title,tag='SOMEONE CAME BACK'){
   head(title,tag);
   if(view||height<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,height,10);g.clip();
   drawRiftArt(g,l,top,S,height,d,t);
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
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('rift:'+a.key);
   head(a.name+(win?' defeated':''),'RIFT RIVALS   /   '+p.rivals.length+' OF 11');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,height-32);
    text(name,u+width/2,top+height-15,13,cream,'center',800,width-9)
   });
   if(win){
    lines('Stamps marked on your map',a.line,'Each stamp comes with a healing kit.','Open Finds to follow the marks.');
    action('Show finds',()=>openPanel('map',{tab:2,group:a.zone}))
   }else{
    lines(a.line,won(a)?'You have the coordinates.':'Win to mark '+(a.key==='cal'?'one':a.key==='roza'?'two':'three')+(a.key==='cal'?' hidden stamp.':' hidden stamps.'),
     'Your squad keeps its remaining HP.',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
    action(won(a)?'Rematch':'Challenge '+a.name,engage,'Later')
   }
   return
  }
  const bell=d.bell,notes=d.notes?.length||0;
  const log=()=>openPanel('map',{tab:3});
  if(stops[d.n]?.page===d.page&&boards[stops[d.n].kind]===undefined){
   art(stops[d.n].name,(d.replay?'REPLAY':'SOMEONE CAME BACK')+'   /   '+(d.n+1)+' OF 10');
   const switches=d.lights.map(on=>on?'On':'Off').join('   ·   ');
   const [lead,clue,hint,labels]={
    lock:['The pump dial is in the red.','Vent to 2, then seal the lock.','Pressure  ·  '+d.pressure+' / 6',['Vent','Seal','Fill']],
    post:['A postcard is stuck to the chute.','Brush off the ash, soften the glue,','then blot the paper dry.',['Brush','Steam','Blot']],
    mill:['Steam fills the old casting shed.','Open both ends. Close the middle.',switches,['Left','Centre','Right']],
    mould:['The Heartstone hums against the cast.','Match the four notes in the metal.','Middle, low, high, middle.',['Low','Middle','High']],
    coach:['Something climbed into this carriage.','Follow a wet strap to a muddy seat,','then look up at the glass.',['Window','Strap','Seat']],
    tower:[bell?'The last beam reaches the tower.':'The shelter line still has power.',
     bell?'Flash the beam, then listen.':'Pulse the cable, then listen.',
     bell?'Short, short, long.':'Long, short, short.',['Short','Long','Listen']],
    roll:['Three marks are missing from the roll.','A child rang a bell. A little paw','pressed into the warm wax.',['Bell','Paw','Child']]
   }[d.page];
   const order=score(d);
   const tip=d.wrong?(order?'Try again from the first mark.':'Check the setting and try again.'):
    order?notes+' / '+order.length+'   ·   '+(notes?d.notes.map(i=>labels[i]).join('  ›  '):'Choose in order'):
    d.n===4?'Lit valves are open.':'Each turn changes the dial by 1.';
   lines(lead,clue,hint,tip);
   options(labels,d.n===4?d.lights:labels.map((_,i)=>d.last===i));
   return
  }
  switch(d.page){
   case 'arrival':
    art('Someone Came Back','ROUTE 13   /   CINDERFALL RIFT');
    lines('A carriage glides out of the mist.',bell?'Marina lifts the lantern to the glass.':'Riven wipes steam from the window.',
     '“Empty. So who pulled the brake?”','A wet footprint dries on the step.');
    action('Check the lock',follow);break;
   case 'entry':{
    art(stops[d.n].name,(d.replay?'RAILWAY LOG':'SOMEONE CAME BACK')+'   /   '+(d.n+1)+' OF 10');
    lines(...[
     ['The carriage doors slide open.','One seat is still wet. On the floor','lies an old ticket to Emberdeep.','It’s punched for the return journey.'],
     [bell?'A light shines through the bridge.':'The shelter cable lights the bridge.',
      'Two sets of tracks cross the glass.','Small boots heading uphill.','Little claw marks heading back.'],
     ['A note in a child’s handwriting','“We made it onto the last boat.','I left my bell on the platform.','If you find it, wait for my friend.”'],
     ['The switch clicks into place.','A brass plate slides out of the ash.','LAST SERVICE   ·   11:59','RETURN REQUEST   ·   12:00'],
     ['Cold water rushes under the rails.','In the quiet you hear a little chime.','Tideclaw leans into the spray.','It knows that sound.'],
     ['A child’s voice comes through.','“I rang it every day after school.','Even in the fog, he could always','find his way home.”'],
     ['A pawprint high on the window.','The strap hangs low over the brake.','A little passenger could have pulled it','by standing on that seat.'],
     ['A red thread unravels from the sling.','At the end of it hangs a little bell.','A tooth has dented the brass.','Someone carried it all this way.'],
     [bell?'Marina catches a flash of gold.':'Riven hears the line crackle.',
      '“I told him to wait on the boat.”','A laugh breaks through the static.','“He went back for my bell.”'],
     ['The last line fills with a tiny print.','Tideclaw puts a paw beside it.','The marks fit exactly.','The lift starts down to Emberdeep.']
    ][d.n]);
    if(d.replay)action('Replay puzzle',()=>puzzle(stops[d.n],true),'Log',log);
    else action(roadGoal().title,follow);
    break
   }
   case 'halt':
    art(d.halt.name+'  ·  '+stops[d.halt.n].name,'CINDER LINE   /   '+p.halts.length+' OF 10');
    lines('Fast travel unlocked','Return from Halts on the Rift map.','Rest for free to restore your squad.','Field kits left  ·  '+kits());
    action(previewMode?'Explore':'Rest for free',previewMode?closePanel:()=>heal(true),'Halts',()=>openPanel('map',{tab:4}));break;
   case 'find':
    art(d.cache.name,'EMBER STAMP   /   '+p.found.length+' OF 30');
    lines('+1 field kit for your team','Heal from the Rift map.','Rivals mark stamps on your map.',
     p.found.length===30?'Flick the pages with your thumb.':'Find all 30 to finish the flipbook.');
    if(p.found.length===30)action('See flipbook',()=>show('secret',{n:13}));
    else action('Keep exploring',closePanel,'');
    break;
   case 'secret':
    art('The walk home','SECRET   /   ALL 30 EMBER STAMPS');
    lines('A child walks along the platform.','Two steps, then a little hop.','A row of prints follows close behind.','Two steps, then a little hop.');
    action('Back to Finds',()=>openPanel('map',{tab:2}),'');break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(12),gate=nextGate(),q=roadGoal(),tab=d.tab||0;
  const wide=W>=500&&H<550,{x,y,w,h,b}=centered(wide?854:452,wide?514:742);
  const l=x+13,S=w-26;
  text('Cinderfall Rift',l,y+25,21,cream,'left',900,w-172);
  button(x+w-149,y+9,94,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.45:S,maxH=wide?h-93:Math.max(60,h-403);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-84-mh)/2:y+52;
  const left=wide?l+maxW+13:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+48:my+mh+10,dy=Math.min(62,(b-top-7)/7);
  const half=(width-7)/2,tw=(width-20)/5,group=d.group??wins;
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  box(mx-2,my-2,mw+4,mh+4,11,'#321928','#ffbe65',1.7);
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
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
   for(const o of riftTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/42);
    disk(u,v,k,'#241936','#ffce69',1.4);disk(u,v+k*.3,k*.34,'#ffce69');
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,'#ffce69');
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(12))
  }
  if(tab<=1)for(const a of roadRivals())pin(a,a.n+1,a.n<wins);
  if(tab===1)for(const a of rivals)pin(a,a.name.split(' ')[1][0],won(a));
  if(tab===2)for(const o of caches)if(marked(o))pin(o,'?',found(o),()=>visit(o));
  if(tab===3)for(const [i,o] of stops.entries())if(i<=p.step)pin(o,i+1,i<p.step);
  if(tab===4)for(const o of halts)pin(o,o.n+1,p.halts.includes(o.n),()=>travel(o.n));
  if(tab<2&&tracing())pin(stops[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e63753','#fff',1.8);g.restore();
  const totals=(wins+p.rivals.length)+' / 20 rivals   ·   '+p.found.length+' / 30 stamps';
  if(wide)text(totals,l+maxW/2,my+mh+17,13,cream,'center',750,maxW);
  ['Route','Rivals','Finds','Log','Halts'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-6,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-6,label,fn,style)
  }
  function entryButton(i,o,label,done=false){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':q.target===o.kind?'gold':done?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width);
  if(tab===0){
   line(.2,totals);line(.62,'Someone Came Back   ·   '+p.step+' / 10 stops',gold);
   entryButton(2,objectFor('westRoad'),'The Undersea');
   entryButton(3,objectFor('eastRoad'),'Emberdeep lift');
   entryButton(4,objectFor('roadNote'),'Chart scrap',progress.roads.notes.includes(12));
   pair(5,'Free rest  ·  Halt '+(wins+1),()=>travel(wins),'sea');
   pair(6,'Railway log',()=>{d.tab=3});
   pair(7,'Fast travel '+p.halts.length+'/10',()=>{d.tab=4},'sea');
   pair(8,'Wild tracks',()=>{
    const local=riftTracks.filter(o=>o.x<gate);
    go(local.sort((a,b)=>distance(a,player)-distance(b,player))[0].kind)
   },'sea');
   pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===1){
   const section=d.section??Math.floor(wins/3),offset=section*3;
   pair(0,'‹  Previous',()=>{d.section=(section+3)%4});
   pair(1,(section===3?'Stop 10':'Stops '+(offset+1)+'–'+(offset+3))+'  ›',()=>{d.section=(section+1)%4});
   for(const [j,a] of roadRivals().slice(offset,offset+3).entries()){
    entryButton(2+j*2,a,(a.n+1)+'  '+routeTrainer(12,a.n).name,a.n<wins)
   }
   for(const [j,a] of rivals.slice(offset,offset+3).entries())entryButton(section===3?2+j:3+j*2,a,a.name,won(a));
   if(section===3)entryButton(4,stops[9],'Passenger roll',p.step===10);
   line(4.25,wins+' / 9 checkpoints   ·   '+p.rivals.length+' / 11 crew');
   line(4.67,'Optional rivals reveal nearby stamps.',cream)
  }else if(tab===2){
   const a=rivals[group];
   line(.2,p.found.length+' / 30 stamps  ·  Look for sparks');
   line(.62,group===9?'Roza marks two. Cal marks the last.':won(a)?'Marked by '+a.name:'Beat '+a.name+' for three locations.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+9)%10});
   pair(3,'Stop '+(group+1)+' / 10  ›',()=>{d.group=(group+1)%10});
   for(const [i,o] of caches.filter(o=>o.zone===group).entries()){
    pair(4+i,marked(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),
     !marked(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   pair(7,p.found.length===30?'Flipbook':'Flipbook '+p.found.length+'/30',()=>show('secret',{n:13}),p.found.length===30?'sea':'off');
   entryButton(8,a,a.name,won(a));
   if(group===9)entryButton(9,rivals[10],rivals[10].name,won(rivals[10]));
   else pair(9,'Halts',()=>{d.tab=4})
  }else if(tab===3){
   for(const [i,o] of stops.entries()){
    const replay=i<p.step;
    pair(i,(replay?'▷  ':i+1+'  ')+o.name,()=>replay?entry(i,true):go(o.kind),
     i>p.step||o.x>=gate?'off':replay?'subtle':'sea')
   }
  }else{
   for(const [i,o] of halts.entries()){
    const ready=p.halts.includes(i);
    pair(i,(ready?'Ride ':'Walk ')+(i+1)+' · '+stops[i].name,()=>travel(i),o.x>=gate?'off':ready?'sea':'subtle')
   }
  }
  button(left,start+5*dy,width,dy-6,q.title,follow)
 }
 return {objects,people,marked,caches,land,setNames,arrive,tracing,goal,locked,canCross,meet,choose,key,engage,heal,travel,visit,paint,label,card,map}
})();
