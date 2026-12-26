'use strict';
// Route 09 · The Borrowed Lights. Keep the story separate from the original
// seven checkpoint wins so older saves can investigate in either direction.
const lanternMarsh=(()=>{
 const here=()=>onRoad()&&progress.roads.active===8;
 const state=()=>progress.roads.marsh;
 const sound=id=>chartHost.coveSound?.(id);
 const kits=()=>state().found.length-state().used;
 const stop=(kind,name,x,y,action,roof)=>({kind,name,x,y,action,roof,type:'treasure',marsh:true});
 const sites=[
  stop('marshLamp','Dusk post',11,20,'Inspect',88),
  stop('marshReed','Glass reeds',29,66,'Listen',86),
  stop('marshLilies','Lily run',50,21,'Guide',56),
  stop('marshSluice','Old sluice',53,80,'Turn',86),
  stop('marshNursery','Glow garden',72,76,'Release',98),
  stop('marshMirror','Mirror pool',91,22,'Aim',94),
  stop('marshChimes','Bell caps',113,70,'Play',110),
  stop('marshBeacon','Last lantern',136,20,'Light',125)
 ];
 const artKeys=['lamp','reed','lilies','sluice','nursery','mirror','chimes','beacon'];
 const goals=['Inspect the lamp','Listen to the reeds','Guide the frog','Set the sluice',
  'Free the fireflies','Aim the mirror','Play the chimes','Light the beacon'];
 const spring=stop('marshTea','Tea boat',31,82,'Rest',84);
 const tower=stop('marshVista','Fen lookout',152,27,'Look',104);
 const rivals=[
  ['Lamplighter Lumi',8,70,'pippa','I filled that lamp myself this morning.'],
  ['Weaver Nell',31,17,'mira','Reeds used to bend under my fingers.'],
  ['Frogwatcher Finn',47,65,'sailor','He can jump two pads in a single leap.'],
  ['Keeper Bea',71,22,'nova','I left air holes in every lid.'],
  ['Glazier Luz',95,74,'flint','Turn a mirror and the marsh turns with it.'],
  ['Bellringer Taro',116,14,'rowan','The tall cap sings the lower note.'],
  ['Warden Maia',137,67,'sora','Terra watches the eastern shore at dusk.']
 ].map(([name,x,y,skin,line],zone)=>({name,x,y,skin,line,zone,key:marshStops.crews[zone],
  kind:'marsh_'+marshStops.crews[zone],action:'Battle',type:'person',marsh:true}));
 const caches=[
  ['Lamp Hook',5,12],['First Ferry',13,63],['Dusk Bank',6,90],
  ['Silk Bridge',23,23],['Reed Walk',34,35],['Kettle Bend',22,88],
  ['Frog Leap',44,13],['Lotus Fold',56,36],['Spillway',44,88],
  ['Wick Island',65,17],['Glow Creek',78,43],['Glass Nest',67,90],
  ['Lens Flare',87,35],['Mirror Edge',98,13],['Silver Shoal',98,89],
  ['Bell Tower',108,20],['Cap Garden',119,82],['Chime Pool',109,91],
  ['Last Spark',130,12],['Amber Arch',140,38],['Blue Dock',133,87]
 ].map(([name,x,y],n)=>({...stop('marshKit'+n,name,x,y,'Collect',23),n,zone:Math.floor(n/3)}));
 const found=o=>state().found.includes(o.n);
 const won=a=>state().rivals.includes(a.key);
 const marked=o=>found(o)||won(rivals[o.zone]);
 const people=()=>rivals;
 const objects=()=>[...rivals,...sites.slice(0,state().step+1),spring,tower,...caches.filter(o=>!found(o))];
 function setNames(){for(const a of rivals)names[a.kind]=a.name}
 const locked=n=>n>=roadWins(8)&&state().step<marshStops.required[n];
 const tracing=()=>roadWins(8)===7?state().step>0&&state().step<8:locked(roadWins(8));
 const goal=()=>({target:sites[state().step].kind,title:goals[state().step]});
 function show(page,data={}){openPanel('marshCard',{page,started:now,...data})}
 function arrive(){show('arrival')}
 function next(){go(roadGoal().target)}
 function entry(n,replay=false){show('entry',{n,replay,glow:state().glow})}
 function solve(n){
  if(!here()||n!==state().step||sites[n].x>=nextGate())return;
  state().step++;remember(true);sound('glass');entry(n)
 }
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(rivals.includes(o))return show('duel',{rival:o});
  if(o===spring)return show('spring');
  if(o===tower)return show('vista',{glow:state().glow});
  const n=sites.indexOf(o);
  if(n>=0){
   if(n<state().step)return entry(n);
   if(n>state().step)return next();
   return show(artKeys[n],{n,last:-1,checked:0,pad:0,level:5,opened:[false,false,false],
    dir:3,notes:[],lights:[false,true,false],wrong:false})
  }
  if(!caches.includes(o)||found(o))return;
  state().found.push(o.n);remember(true);sound('glass');show('cache',{cache:o});
  sayLive(o.name+'. Found a moon drop and a field kit.')
 }
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='marshCard'||!Number.isInteger(i)||i<0||i>2)return;
  if(d.n!==state().step||d.page!==artKeys[d.n]||sites[d.n].x>=nextGate())return;
  d.last=i;d.wrong=false;sound('small');
  switch(d.page){
   case 'lamp':
    d.checked|=1<<i;
    if(d.checked===7)solve(0);
    break;
   case 'reed':
    if(i===1)solve(1);else d.wrong=true;
    break;
   case 'lilies':{
    if(i===2){d.pad=0;break}
    const dest=d.pad+i+1;
    if(dest===2||dest>4){d.wrong=true;break}
    d.pad=dest;
    if(dest===4)solve(2);
    break
   }
   case 'sluice':
    if(i===1){
     if(d.level===2)solve(3);else d.wrong=true
    }else d.level=clamp(d.level+(i===0?-2:1),0,6);
    break;
   case 'nursery':{
    // Release one brood at a time so the younger fireflies can follow.
    const order=[1,0,2],count=d.opened.filter(Boolean).length;
    if(i!==order[count]){d.wrong=true;break}
    d.opened[i]=true;
    if(count===2)solve(4);
    break
   }
   case 'mirror':
    if(i===1){
     if(d.dir===1)solve(5);else d.wrong=true
    }else d.dir=(d.dir+(i===0?3:1))%4;
    break;
   case 'chimes':
    if(i===2){d.notes=[];d.last=-1;break}
    d.notes.push(i);
    if(d.notes.length===4){
     if(d.notes.join('')==='0110')solve(6);
     else{d.notes=[];d.wrong=true}
    }
    break;
   case 'beacon':
    if(d.lights.every(Boolean)){
     if(i===2){d.lights=[false,true,false];break}
     state().glow=i===0?'gold':'blue';solve(7)
    }else{
     // A shutter turns its own light and the one to its right.
     d.lights[i]=!d.lights[i];if(i<2)d.lights[i+1]=!d.lights[i+1]
    }
    break
  }
 }
 function key(k){
  if(!artKeys.includes(modal?.page)||!/^[1-3]$/.test(k))return false;
  choose(Number(k)-1);return true
 }
 function engage(){
  const a=modal?.rival;
  if(!here()||modal?.page!=='duel'||!rivals.includes(a)||a.x>=nextGate())return;
  storyEncounter('marsh:'+a.key,victory=>{
   closePanel();
   if(!victory)return toast(a.name+' will wait. Heal on the Marsh map.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!here()||previewMode||!free&&kits()===0)return;
  if(free&&(modal?.page!=='spring'||distance(player,spring)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Tea boat  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(!here()||!caches.includes(o)||!marked(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  closePanel();
  if(state().step<4||!walkable(o.x,o.y))return walkTo(loc(o.x,o.y));
  place('trail',o.x,o.y,'up');remember(true);sound('small');toast('Reed skiff  ·  '+o.name)
 }
 function paint(c,t){
  paintLanternMarsh(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(found(o))continue;
   const x=px(o.x),near=marked(o)||distance(player,o)<=4;
   const y=py(o.y)-4+Math.round(Math.sin(t/304+o.n)*2);
   if(near){
    for(let i=0;i<13;i++){
     const w=Math.min(Math.ceil(i*.6),Math.round(Math.sqrt(Math.max(0,36-(i-7)**2))));
     r(x-w,y-14+i,w*2+1,1,'#092538');
     if(w>0)r(x-w+1,y-14+i,w*2-1,1,i<6?'#dcffdc':i<10?'#5bfcd5':'#16a6ab')
    }
    r(x-3,y-8,2,3,cream);r(x-2,y-10,2,2,'#ffffff')
   }
   const a=near?y-17:y,w=2+Math.round(Math.sin(t/206+x));
   r(x-w,a,2*w+1,2,'#196367');r(x,a-w,2,2*w+1,'#196367');
   r(x-w,a-1,2*w+1,1,gold);r(x,a-w-1,1,2*w+1,cream)
  }
 }
 function label(o,at,active){
  if(caches.includes(o)&&!marked(o)&&distance(player,o)>4)return false;
  const i=sites.indexOf(o),done=i>=0?i<state().step:o.key&&won(o);
  const height=(H>=540?o.roof||33:Math.min(45,o.roof||33))*Z,y=at.y-height;
  if(y>95&&y<H-98&&at.x>10&&at.x<W-10){
   const x=clamp(at.x,69,W-69);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-61,y-17,122,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  hit(at.x-17*Z,y+10,34*Z,Math.max(40,height),o.name,()=>walkTo(o,o));return true
 }
 const pages=[
  ['A lamp full of stars','“No soot,” Iona says. “No flame either.”','The old lamps held wild fireflies.','There’s one left. It flies to a glass reed.','A second light moves inside the stem.'],
  ['A stolen reflection','The reed is hollow. The light is a reflection.','A line of false stars runs under the water.','A little frog is circling the same lily.','It’s been following them all night.'],
  ['An unexpected guide','The frog lands with a very small splash.','It hops down to a rusted sluice.','Two pale rings run around the old post.','The water is three marks too high.'],
  ['The boat under the bridge','A reed skiff drifts out of the shadows.','Use Finds to ride back to any moon drop.','You can hear wings behind the shutters.','Someone has been collecting fireflies.'],
  ['The keeper’s promise','“I put them here for one night,” Bea says.','“They chased the reflections into the water.','I thought the glass would be gone by dawn.”','A beam sweeps across Mirror Pool.'],
  ['A light that listens','The swarm turns east with the beam.','The reeds are copying each flash.','Two mushroom caps echo the rhythm.','One low note. Two high. One low.'],
  ['Two heartbeats','A wingbeat. A pause. A pulse from below.','The light under the water answers first.','“That’s what I heard on the train,” says Iona.','Terra needs to see this from Glassfen.']
 ];
 function card(d){
  const p=state(),{x,y,w,h,cx,b}=centered(448,454),l=x+15,S=w-30,small=h<392;
  const top=y+(small?55:74),by=b-(small?53:64),bh=small?40:47,dy=small?19:23;
  const base=by-dy*4-(small?6:11),height=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  function head(title,tag){
   text(tag,l,y+18,12,gold,'left',850,S-36);closeButton(x+w-27,y+23);
   text(title,cx,y+(small?40:50),small?18:23,cream,'center',900,S-8)
  }
  function art(kind,title,tag='THE BORROWED LIGHTS'){
   head(title,tag);
   if(height<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,height,10);g.clip();
   drawMarshCard(g,l,top,S,height,t,kind,d);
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
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('marsh:'+a.key);
   head(a.name+(win?' defeated':''),'MARSH RIVALS   /   '+p.rivals.length+' OF 7');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,height-32);
    text(name,u+width/2,top+height-15,13,cream,'center',800,width-9)
   });
   if(win){
    lines('Three drops marked on the Marsh map',a.line,'Every drop comes with a healing kit.','Open Finds to follow the marks.');
    action('Show finds',()=>openPanel('map',{tab:2,group:a.zone}))
   }else{
    lines(a.line,won(a)?'You’ve already earned these clues.':'Win to mark three hidden moon drops.',
     'Your squad keeps its remaining HP.',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
    action(won(a)?'Rematch':'Battle',engage,'Later')
   }
   return
  }
  switch(d.page){
   case 'arrival':
    art('arrival','The Borrowed Lights','ROUTE 09   /   LANTERN MARSH');
    lines('The train stops halfway across the marsh.','Every light on the bank has gone out.','In the water, each one is still burning.','Iona points out a lamp on the north path.');
    action('Inspect the lamp',next);break;
   case 'lamp':
    art('lamp','The empty lantern','DUSK POST   /   WEST BANK');
    lines('Examine the hood, wick and base.',
     ['Tiny scratches on the inside of the hood.','Someone has removed the wick.','A gold wing beats against the glass.'][d.last]||'A soft tick comes from inside.',
     'The water below still shines.','Checked  ·  '+[1,2,4].filter(bit=>d.checked&bit).length+' / 3');
    options(['Hood','Wick','Base'],[1,2,4].map(bit=>d.checked&bit));break;
   case 'reed':
    art('reed','Glass that sings','REED WALK   /   THE SECOND LIGHT');
    lines('Which reed carries the firefly’s light?','Iona holds her palm over the water.',
     d.wrong?'Only the wind answers. Try another stem.':'A spark catches on the rim of the glass.',
     d.wrong?'The middle stem stands tallest.':'“It flew as high as it could.”');
    options(['Left reed','Middle reed','Right reed']);break;
   case 'lilies':
    art('lilies','A leap in the dark','LILY RUN   /   FIVE PADS');
    lines('Help the frog reach pad 5.','Skip the torn leaf on pad 3.',
     d.wrong?'Find a safe landing. Try a different hop.':'Hop one pad or leap across two.',
     'Standing on pad  '+(d.pad+1)+' / 5');
    options(['Hop  +1','Leap  +2','Restart']);break;
   case 'sluice':
    art('sluice','High water','OLD SLUICE   /   BRIDGE CHANNEL');
    lines('Water  ·  '+d.level+' of 6    /    Target 2','Drain two marks or let one back in.','Latch the gate level with the second ring.',
     d.wrong?(d.level<2?'Too low. Let water in.':'Too high. Open the drain.'):'A boat is wedged under the bridge.');
    options(['Drain  −2','Latch','Fill  +1']);break;
   case 'nursery':
    art('nursery','Open the nursery','GLOW GARDEN   /   KEEPER BEA');
    lines('Release the oldest fireflies first.','The middle jar is the oldest.','The youngest are on the right.',
     d.wrong?'Let the older ones lead the way.':'Open jars  ·  '+d.opened.filter(Boolean).length+' / 3');
    options(['Left jar','Middle jar','Right jar'],d.opened);break;
   case 'mirror':
    art('mirror','Across the water','MIRROR POOL   /   SUNSET');
    lines('Send a clear beam to the east bank.','Each turn moves the beam a quarter circle.',
     'Facing  ·  '+['North','East','South','West'][d.dir],
     d.wrong?'The swarm can’t see it from there.':'Flash the mirror when it faces east.');
    options(['Turn left','Flash','Turn right']);break;
   case 'chimes':
    art('chimes','A duet at dusk','BELL CAPS   /   THE EASTERN WALK');
    lines('Low   ·   High   ·   High   ·   Low','Tap the two mushroom bells in order.',
     d.notes.length?d.notes.map(k=>k?'High':'Low').join('   ·   '):'Waiting for the first note.',
     d.wrong?'The echo fades. Start again.':'You can take as long as you need.');
    options(['Low','High','Clear']);break;
   case 'beacon':
    art('beacon','The last lantern','EAST BEACON   /   GLASSFEN');
    if(!d.lights.every(Boolean)){
     lines('Light all three lanterns.','Each shutter flips its own light','and its neighbour to the right.',
      d.lights.map(v=>v?'On':'Off').join('     ·     '));
     options(['West','Centre','East'],d.lights)
    }else{
     lines('Terra is watching. Choose your signal.','Amber guides the swarm to her door.','Blue reveals the pulse under the water.','Terra will remember your choice.');
     options(['Amber','Blue','Reset'])
    }
    break;
   case 'entry':{
    const [title,...body]=pages[d.n]||(p.glow==='blue'?
     ['A second sky','Iona cups a blue spark in the glass.','The reeds light up from the roots.','Far out, a temple answers in blue.','A woman on the platform waves you in.']:
     ['A ribbon of gold','Iona opens the amber shutter.','Fireflies lift off the water in a long ribbon.','They settle on Terra’s windowsill.','One stays behind to light your way.']);
    art(artKeys[d.n],title,'THE BORROWED LIGHTS   /   '+(d.n+1)+' OF 8');
    lines(...body);
    if(d.replay)action('Back to Lights',()=>openPanel('map',{tab:3}),null);
    else action(roadGoal().title,next);
    break
   }
   case 'spring':
    art('spring','The floating kettle','TEA BOAT   /   KETTLE BEND');
    lines('Rest your squad on the deck.','A pot of sweet reed tea restores all HP.','Stop by any time. The boat stays here.','Field kits remaining  ·  '+kits());
    action(previewMode?'Keep exploring':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'cache':
    art('drop',d.cache.name,'MOON DROP   /   '+p.found.length+' OF 21');
    lines('+1 field kit for your squad','Use a kit on the Marsh map to restore HP.',
     p.step>=4?'Ride back to this drop from Finds.':'The sluice holds the key to a reed skiff.',
     p.found.length===21?'The last drop floats up towards the sky.':'Marsh rivals can mark nearby drops.');
    if(p.found.length===21)action('Watch the bloom',()=>show('keepsake'));
    else action('Keep exploring',closePanel);
    break;
   case 'keepsake':
    art('keepsake','The night bloom','LANTERN MARSH   /   21 MOON DROPS');
    lines('The fireflies trace a flower overhead.','Iona holds up the last drop like a lens.','A tiny seed turns in the centre of the light.','“There’s life in those roots after all.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}),null);break;
   case 'vista':
    art('arrival','The eastern shore','FEN LOOKOUT   /   GLASSFEN');
    lines('Beyond the lanterns, a bell rings twice.','Iona takes the train ahead to meet Terra.',
     'A trail of lilies leads to Glassfen Station.',
     (roadWins(8)+p.rivals.length)+' / 14 rivals    ·    '+p.found.length+' / 21 drops');
    action('Travel to Glassfen',()=>go('eastRoad'));break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(8),gate=nextGate(),q=roadGoal(),tab=d.tab||0;
  const wide=W>=500&&H<550,{x,y,w,h,b}=centered(wide?854:452,wide?514:742);
  const l=x+13,S=w-26;
  text('Lantern Marsh',l,y+25,21,cream,'left',900,w-172);
  button(x+w-149,y+9,94,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.45:S,maxH=wide?h-93:Math.max(60,h-403);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-84-mh)/2:y+52;
  const left=wide?l+maxW+13:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+48:my+mh+10,dy=Math.min(62,(b-top-7)/(tab===1?8:7));
  const half=(width-7)/2,tw=(width-15)/4,group=d.group??Math.min(wins,6);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  box(mx-2,my-2,mw+4,mh+4,11,'#192348','#7bffdb',1.7);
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
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(8));
   pin(tower,'!');pin(spring,'+')
  }
  if(tab<=1)for(const a of roadRivals())pin(a,a.n+1,a.n<wins);
  if(tab===1)for(const a of rivals)pin(a,a.name.split(' ')[1][0],won(a));
  if(tab===2)for(const o of caches)if(marked(o))pin(o,'?',found(o),()=>visit(o));
  if(tab===3)for(const [i,o] of sites.entries())if(i<=p.step)pin(o,i+1,i<p.step);
  if(tab<2&&tracing())pin(sites[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e63753','#fff',1.8);g.restore();
  if(wide)text((wins+p.rivals.length)+' / 14 rivals   ·   '+p.found.length+' / 21 drops',l+maxW/2,my+mh+17,13,cream,'center',750,maxW);
  ['Route','Rivals','Finds','Lights'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-6,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-6,label,fn,style)
  }
  function entryButton(i,o,label,done=false){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':q.target===o.kind?'gold':done?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width);
  if(tab===0){
   line(.2,(wins+p.rivals.length)+' / 14 rivals   ·   '+p.found.length+' / 21 drops');
   line(.61,'The Borrowed Lights   ·   '+p.step+' / 8 clues',gold);
   entryButton(2,objectFor('westRoad'),'Ironveil');
   entryButton(3,objectFor('eastRoad'),'Glassfen');
   entryButton(4,objectFor('roadNote'),'Chart scrap',progress.roads.notes.includes(8));
   entryButton(5,spring,'Tea boat');
   pair(6,'View clues',()=>{d.tab=3},'sea');entryButton(7,tower,'Fen lookout');
   pair(8,'Rivals  '+(wins+p.rivals.length)+'/14',()=>{d.tab=1});
   pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===1){
   // Each row has one checkpoint and its optional marsh opponent.
   for(const [i,a] of roadRivals().entries())entryButton(i*2,a,(i+1)+'  '+routeTrainer(8,i).name,i<wins);
   for(const [i,a] of rivals.entries())entryButton(i*2+1,a,a.name,won(a));
   return
  }else if(tab===2){
   const a=rivals[group];
   line(.2,p.found.length+' / 21 drops  ·  '+(p.step>=4?'Skiff ready':'Look for sparks'));
   line(.62,won(a)?'Locations marked by '+a.name:'Beat '+a.name+' to reveal these stops.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+6)%7});
   pair(3,'Bank '+(group+1)+' / 7  ›',()=>{d.group=(group+1)%7});
   for(const [i,o] of caches.filter(o=>o.zone===group).entries()){
    pair(4+i,marked(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),
     !marked(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   entryButton(7,a,a.name,won(a));
   entryButton(8,spring,'Tea boat');
   pair(9,p.found.length===21?'Night bloom':'Bloom  '+p.found.length+'/21',()=>show('keepsake'),p.found.length===21?'sea':'off')
  }else{
   line(.2,'The Borrowed Lights   ·   '+p.step+' / 8',gold);
   line(.62,p.step===8?'Replay any clue.':sites[p.step].x>=gate?'Next clue beyond the rival checkpoint.':goals[p.step],cream);
   for(const [i,o] of sites.entries()){
    const replay=i<p.step;
    pair(i+2,(replay?'▷  ':'')+o.name,()=>replay?entry(i,true):go(o.kind),
     i>p.step||o.x>=gate?'off':replay?'subtle':'sea')
   }
  }
  button(left,start+5*dy,width,dy-6,q.title,next)
 }
 return {objects,people,setNames,arrive,tracing,goal,locked,meet,choose,key,engage,heal,visit,paint,label,card,map}
})();
