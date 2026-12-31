'use strict';
// Route 08 · The Missing Flight, part III. The signal trail and the
// original six rival victories are independent on older crossings.
// The board host saves the clue and its score together on return.
// Preview chapters have no puzzle records and never write progress.
function forgeChallenge(index,complete){
 if(previewMode)return complete();
 forgePuzzles.open(index,complete)
}

const foundryTracks=[[9,36],[11,54],[24,52],[33,74],[47,25],[51,58],[68,41],[76,77],[91,44],[103,78],[114,35],[122,55],[135,28],[137,52]].map(([x,y],n)=>({
 kind:'runWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',foundry:true
}));
const foundryRun=(()=>{
 const here=()=>onRoad()&&progress.roads.active===7;
 const state=()=>progress.roads.foundry;
 const sound=id=>chartHost.coveSound?.(id);
 const kits=()=>state().found.length-state().used;
 const stop=(kind,name,x,y,action)=>({kind,name,x,y,action,type:'treasure',foundry:true});
 const sites=[
  stop('runGlider','Pine Hollow',12,15,'Search'),
  stop('runTicket','Ticket office',26,31,'Punch'),
  stop('runBoiler','Boiler house',48,67,'Fire up'),
  stop('runMail','Mail depot',54,18,'Sort'),
  stop('runSwitch','North junction',74,28,'Switch'),
  stop('runRadio','Telegraph',95,73,'Send'),
  stop('runCrane','Gantry crane',98,21,'Lift'),
  stop('runTrain','Signal bluff',118,64,'Look')
 ];
 const artKeys=['glider','ticket','boiler','mail','switch','radio','crane','train'];
 const boards={runTicket:0,runBoiler:1,runSwitch:2};
 const goals=['Search the glider','Match the ticket','Start the boiler','Find Iona’s post',
  'Set the signals','Call the train','Move the mail van','Spot the carriage'];
 const spring=stop('runSpring','Steam baths',32,62,'Rest');
 const tower=stop('runVista','East lookout',135,20,'Look');
 const rivals=[
  ['Spotter Ada',9,62,'mira','I saw a white sail in the pines.'],
  ['Stoker Hugo',30,18,'anvil','Cold hands? Try the pools south of here.'],
  ['Welder Mei',52,36,'nova','A little steam goes a long way.'],
  ['Courier Kita',75,69,'pippa','If I seal it, I deliver it. Even on foot.'],
  ['Driver Otto',96,39,'rowan','That red van weighs more than my engine!'],
  ['Inspector Tess',119,19,'sora','I’ll keep the line clear while you search.']
 ].map(([name,x,y,skin,line],zone)=>({name,x,y,skin,line,zone,key:runStops.crews[zone],
  kind:'run_'+runStops.crews[zone],action:'Battle',type:'person',foundry:true}));
 const caches=[
  ['Pine Needle',5,16],['Bell Gorge',13,72],['Cloud Drain',6,82],
  ['Cinder Path',22,13],['Brass Corner',35,25],['Warm Pool',24,76],
  ['Night Shift',45,30],['Steam Stack',58,13],['Flue Bend',59,61],['Firebrick',51,83],
  ['Hill Spur',69,13],['Lamp Walk',80,37],['Mint Hollow',67,65],['Red Bridge',80,81],
  ['Cable End',91,27],['Whistle Stop',102,66],['Signal Box',93,83],
  ['Ash Terrace',112,12],['Ticket Arch',123,28],['Last Siding',114,80]
 ].map(([name,x,y],n)=>({...stop('runKit'+n,name,x,y,'Collect'),n,zone:runStops.ends.findIndex(end=>n<end)}));
 const found=o=>state().found.includes(o.n);
 const won=a=>state().rivals.includes(a.key);
 const marked=o=>found(o)||won(rivals[o.zone]);
 const people=()=>rivals;
 const objects=()=>[...rivals,...foundryTracks,...sites.slice(0,state().step+1),spring,tower,...caches.filter(o=>!found(o))];
 function setNames(){for(const a of rivals)names[a.kind]=a.name}
 const locked=n=>n>=roadWins(7)&&state().step<runStops.required[n];
 const tracing=()=>roadWins(7)===6?state().step>0&&state().step<8:locked(roadWins(7));
 const goal=()=>({target:sites[state().step].kind,title:goals[state().step]});
 const redirect=o=>o.kind?.startsWith('roadRival')?locked(o.n):sites.indexOf(o)>state().step;
 function show(page,data={}){openPanel('runCard',{page,started:now,...data})}
 function arrive(){show('arrival')}
 function next(){go(roadGoal().target)}
 function entry(n,replay=false){show('entry',{n,replay})}
 function solve(n,save=true){
  if(!here()||n!==state().step||sites[n].x>=nextGate())return;
  state().step++;if(save)remember(true);sound('glass');entry(n)
 }
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  if(rivals.includes(o))return show('duel',{rival:o});
  if(o===spring)return show('spring');
  if(o===tower)return show('vista');
  const n=sites.indexOf(o);
  if(n>=0){
   if(n<state().step)return entry(n);
   if(n>state().step)return next();
   const index=boards[o.kind];
   if(index!==undefined)return forgeChallenge(index,()=>solve(n,false));
   return show(artKeys[n],{n,last:-1,checked:0,
    signal:[],hook:2,from:2,loaded:false,wrong:false})
  }
  if(!caches.includes(o)||found(o))return;
  state().found.push(o.n);remember(true);sound('glass');show('cache',{cache:o});
  sayLive(o.name+'. Found a brass token and a field kit.')
 }
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='runCard'||!Number.isInteger(i)||i<0||i>2)return;
  if(d.n!==state().step||d.page!==artKeys[d.n]||sites[d.n].x>=nextGate())return;
  d.wrong=false;sound('small');
  switch(d.page){
   case 'glider':
    d.last=i;d.checked|=1<<i;
    if(d.checked===7)solve(0);
    break;
   case 'mail':
    d.last=i;
    if(i===1)solve(3);
    break;
   case 'radio':
    if(i===2){d.signal=[];break}
    d.signal.push(i);
    if(d.signal.length===3){
     if(d.signal.join('')==='001')solve(5);
     else{d.signal=[];d.wrong=true}
    }
    break;
   case 'crane':
    if(i!==1){
     d.from=d.hook;d.hook=clamp(d.hook+i-1,0,4);d.moved=now
    }else if(d.loaded&&d.hook===0)solve(6);
    else if(!d.loaded&&d.hook===4)d.loaded=true;
    else d.wrong=true;
    break;
   case 'train':
    d.last=i;
    if(i===2)solve(7);
    break
  }
 }
 function key(k){
  if(!artKeys.includes(modal?.page))return false;
  if(/^[1-3]$/.test(k)){choose(Number(k)-1);return true}
  if(modal.page==='crane'&&['arrowleft','enter',' ','arrowright'].includes(k)){
   choose(k==='arrowleft'?0:k==='arrowright'?2:1);return true
  }
  return false
 }
 function engage(){
  const a=modal?.rival;
  if(!here()||modal?.page!=='duel'||!rivals.includes(a)||a.x>=nextGate())return;
  storyEncounter('foundry:'+a.key,victory=>{
   closePanel();
   if(!victory)return toast(a.name+' will wait. Heal on the Run map.');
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
  towns.refreshAfterBattle();toast(free?'Steam baths  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(!here()||!caches.includes(o)||!marked(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  closePanel();
  if(state().step<5||!walkable(o.x,o.y))return walkTo(loc(o.x,o.y));
  if(City3.active()&&!reduced&&distance(o,player)>6){
   openPanel('runCart',{target:o,from:player.x,started:now});return
  }
  land(o)
 }
 function land(o){
  if(!here()||!caches.includes(o)||!found(o)||o.x>=nextGate())return;
  closePanel();place('trail',o.x,o.y,'up');City3.cartLanding?.();remember(true);sound('small');toast('Rail trolley  ·  '+o.name)
 }
 function paint(c,t){
  paintFoundryRun(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(found(o))continue;
   const x=px(o.x),y=py(o.y),near=marked(o)||distance(o,player)<=4;
   if(near){
    for(let j=-6;j<=6;j++){
     const w=1+Math.round(Math.sqrt(36-j*j));
     r(x-w,y-7+j,2*w,1,'#472440');
     if(w>1)r(x-w+1,y-7+j,2*w-2,1,j<0?'#ffdc72':'#df7834')
    }
    r(x-3,y-10,6,6,'#8a432b');r(x-2,y-9,4,4,'#ffe487');r(x-1,y-8,2,2,ink)
   }
   const z=near?y-18:y-6,w=2+Math.round(Math.sin(t/220+x));
   r(x-w,z,2*w+1,2,'#a64825');r(x,z-w,2,2*w+1,'#a64825');
   r(x-w,z-1,2*w+1,1,gold);r(x,z-w-1,1,2*w+1,cream)
  }
 }
 function label(o,at,active){
  if(caches.includes(o)&&!marked(o)&&distance(player,o)>4)return false;
  const i=sites.indexOf(o),done=i>=0?i<state().step:o.key&&won(o);
  const height=(i>=0||o===tower?(H>=500?92:53):o.n!==undefined?22:35)*Z,y=at.y-height;
  if(y>95&&y<H-98&&at.x>10&&at.x<W-10){
   const x=clamp(at.x,69,W-69);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-61,y-17,122,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  hit(at.x-19*Z,y+10,38*Z,Math.max(40,height),o.name,()=>walkTo(o,o));return true
 }
 // The van can only be lifted from the broken line and lowered over the
 // siding. These controls also work one move at a time with reduced motion.
 function gantry(d,l,top,S,h){
  const t=reduced||!d.moved?1:clamp((now-d.moved)/165,0,1);
  const u=d.from+(d.hook-d.from)*t*t*(3-2*t),y=top+h-5,step=(S-60)/4;
  const X=i=>l+30+step*i;
  box(l+8,y-42,S-16,42,8,'#0d1b36ed','#ba7850');
  box(X(0),y-35,S-60,3,1,'#c0c9cc');
  for(let i=0;i<5;i++)disk(X(i),y-33,3,i===d.hook?gold:cream);
  const x=X(u),van=d.loaded?x:X(4),height=d.loaded?y-25:y-19;
  box(X(0)-19,y-7,38,4,2,aqua);
  box(x-11,y-39,22,9,3,gold);box(x-1,y-32,3,10,1,gold);box(x-1,y-24,7,3,1,gold);
  box(van-16,height,32,12,2,'#df4142','#ffcd78');
  for(const k of [-10,0,10])box(van+k-3,height+2,6,4,1,cream);
  for(const k of [-10,10])disk(van+k,height+12,3,'#132134','#b4bfdc',1)
 }
 const pages=[
  ['A safe landing','Sora finds her mother’s spare goggles.','The harness is folded, the pilot gone.','A ticket stub has two holes and a long slot.','“She caught the valley train.”'],
  ['One ticket to Ironveil','Passenger  ·  Iona, pilot of Flight 07','The clerk remembers her muddy boots.','“She told me her daughter would follow.”','He hands Sora a brass boiler key.'],
  ['Post from the mountains','The pneumatic tube coughs out a mailbag.','Sora kneels to catch it before it rolls away.','A tag reads “For the girl with brass wings.”','The depot has the rest of the post.'],
  ['A letter in two hands','“Sora, take the trolley up the outer rails.”','“Keep the middle track clear for the mail.”','Someone has added a line in blue pencil.','“Last carriage stranded. Send help.”'],
  ['The outer line opens','The rail trolley rattles back to life.','Use Finds to ride to any collected token.','Three clicks travel down the track.','A telegraph key taps back in the south.'],
  ['A knock from inside','“Mum? It’s Sora. Can you hear me?”','Two short taps. One long. Then a message.','“Red van loose. Stop it before the bend.”','The gantry crane is still powered.'],
  ['A clear line of sight','The van settles onto the siding.','In the dust, one set of rails ends in mid-air.','A lantern swings over the empty space.','Sora runs towards Signal Bluff.'],
  ['The last carriage','A hand draws one wing on the misted glass.','Sora draws the other half in the air.','“Mum. I’m coming to get you.”','The only way down is through Ironveil.']
 ];
 function card(d){
  const view=City3.active()&&!d.replay&&['arrival','entry','glider','mail','radio','crane','train','spring','vista'].includes(d.page),vw=Math.min(W-18,460);
  const p=state(),{x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(448,454),l=x+15,S=w-30,small=h<430;
  const top=y+(small?55:74),by=b-(small?53:64),bh=small?40:47,dy=small?19:23;
  const base=by-dy*4-(small?6:11),height=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   box(x,y,w,top-y,15,'#152039f5','#ffc573',1.5);
   box(x,base-3,w,b-base+3,15,'#152039f5','#ffc573',1.5)
  }
  function head(title,tag){
   text(tag,l,y+18,12,gold,'left',850,S-36);closeButton(x+w-27,y+23);
   text(title,cx,y+(small?40:50),small?18:23,cream,'center',900,S-8)
  }
  function art(kind,title,tag='THE MISSING FLIGHT   /   III'){
   head(title,tag);
   if(view||height<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,height,10);g.clip();
   drawFoundryCard(g,l,top,S,height,t,kind,d);
   if(d.page==='crane')gantry(d,l,top,S,height);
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
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('foundry:'+a.key);
   head(a.name+(win?' defeated':''),'SIDING RIVALS   /   '+p.rivals.length+' OF 6');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,height-32);
    text(name,u+width/2,top+height-15,13,cream,'center',800,width-9)
   });
   const count=runStops.ends[a.zone]-(runStops.ends[a.zone-1]||0);
   if(win){
    lines('Siding marked on your Run map',a.line,'There are '+count+' tokens along this stretch.','Open Finds to follow the marks.');
    action('Show finds',()=>openPanel('map',{tab:2,group:a.zone}))
   }else{
    lines(a.line,won(a)?'You’ve already earned these clues.':'Win to mark '+count+' hidden tokens on your map.',
     'Your squad keeps its remaining HP.',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
    action(won(a)?'Rematch':'Battle',engage,'Later')
   }
   return
  }
  switch(d.page){
   case 'arrival':
    art('arrival','The Missing Flight','ROUTE 08   /   FOUNDRY RUN');
    lines('Part III  ·  The last carriage','The lift sinks below the clouds.','Sora points to a scrap of red sail in a pine.','“That’s the glider from Mum’s log!”');
    action('Search the glider',next);break;
   case 'glider':
    art('glider','Where the pilot landed','PINE HOLLOW   /   FLIGHT 07');
    lines('Search all three parts of the glider.',
     ['A clean cut. The pilot walked away.','Goggles tucked under the spare harness.','A ticket stub with two holes and a slot.'][d.last]||'A branch has caught the left wing.',
     'A trail of boot prints leads towards the rails.','Checked  ·  '+[1,2,4].filter(bit=>d.checked&bit).length+' / 3');
    options(['Sail','Harness','Seat'],[1,2,4].map(bit=>d.checked&bit));break;
   case 'mail':
    art('mail','The undelivered post','MAIL DEPOT   /   LOST LETTERS');
    lines('Find the letter for Sora.','The clerk used a stamp instead of a name.','“For the girl with brass wings.”',
     d.last===0?'The bell belongs to the harbour.':d.last===2?'This star is bound for the islands.':'Which stamp did Iona choose?');
    options(['Bell','Wings','Star']);break;
   case 'radio':
    art('radio','The family knock','TELEGRAPH HUT   /   IRONVEIL');
    lines('Repeat the signal from the wreck.','Two short knocks, then a long one.',
     [0,1,2].map(i=>['•','—'][d.signal[i]]||'○').join('       '),
     d.wrong?'The wire went quiet. Try again.':'The third knock sends the signal.');
    options(['Short','Long','Reset']);break;
   case 'crane':
    art('crane','Catch the mail van','EAST GANTRY   /   EMERGENCY STOP');
    lines(d.loaded?'Carry the van to the blue siding.':'Move the hook over the red van.',
     d.loaded?'The siding is on the far left.':'The van is on the far right.',
     'Hook position  ·  '+(d.hook+1)+' / 5',
     d.wrong?'Line up the hook before you try again.':d.loaded?'Lower the van at position 1.':'Lift the van at position 5.');
    options(['←  Left',d.loaded?'Lower':'Lift','Right  →']);break;
   case 'train':
    art('train','A light in the gorge','SIGNAL BLUFF   /   LAST SIGHTING');
    lines('One yellow light is hanging over the gap.','The engine has no lights. The van is safe.','Where is the pilot?',
     d.last===0?'Cold iron. The driver’s seat is empty.':d.last===1?'The mail van is on the siding.':'Look along the broken line.');
    options(['Engine','Mail van','Last coach']);break;
   case 'entry':{
    const [title,...body]=pages[d.n];
    art(artKeys[d.n],title,'FLIGHT 07   /   CLUE '+(d.n+1)+' OF 8');
    if(d.n===7&&progress.iron?.home)body.splice(2,2,'“That’s where we found her.”','The carriage is safe in Ironveil now.');
    lines(...body);
    if(d.replay)action('Back to Flight 07',()=>openPanel('map',{tab:3}),null);
    else action(roadGoal().title,next);
    break
   }
   case 'spring':
    art('spring','Steam baths','WEST SIDING   /   REST STOP');
    lines('Warm water rises through the rock.','Restore the whole squad here for free.','You can come back after any battle.','Field kits remaining  ·  '+kits());
    if(previewMode)action('Keep exploring',closePanel,null);else action('Rest for free',()=>heal(true));break;
   case 'cache':
    art('cache',d.cache.name,'BRASS TOKEN   /   '+p.found.length+' OF 20');
    lines('+1 field kit for your squad','Heal from the Run map between battles.',
     p.step<5?'Fix the junction to unlock trolley travel.':'Ride back to this stop from Finds.',
     p.found.length===20?'All 20! An extra letter is waiting in Finds.':'Siding rivals reveal nearby tokens.');
    if(p.found.length===20)action('Open the letter',()=>show('keepsake'));
    else action('Keep exploring',closePanel,null);
    break;
   case 'keepsake':
    art('mail','A ticket for two','20 OF 20   /   SORA’S LETTER');
    lines('“Dear Mum, I’ve saved every fare.”','“There’s enough to take us both home.”','The last word is in a child’s handwriting.','“Please let me drive.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}),null);break;
   case 'vista':
    art('arrival','Ironveil at dusk','EAST LOOKOUT   /   FOUNDRY RUN');
    lines('The chimney lights come on one by one.','Two brass rails vanish into the mountain.',
     progress.iron?.home?'Sora waves from the station below.':'A station bell rings deep inside the rock.',
     p.found.length+' / 20 tokens   ·   '+(roadWins(7)+p.rivals.length)+' / 12 rivals');
    action('Ironveil gate',()=>go('eastRoad'));break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(7),gate=nextGate(),q=roadGoal(),tab=d.tab||0;
  const wide=W>=500&&H<550,{x,y,w,h,b}=centered(wide?854:452,wide?514:742);
  const l=x+13,S=w-26;
  text('Foundry Run',l,y+25,21,cream,'left',900,w-172);
  button(x+w-149,y+9,94,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.45:S,maxH=wide?h-93:Math.max(60,h-403);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-84-mh)/2:y+52;
  const left=wide?l+maxW+13:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+48:my+mh+10,dy=Math.min(62,(b-top-7)/7);
  const half=(width-7)/2,tw=(width-15)/4,group=d.group??Math.min(wins,5);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  box(mx-2,my-2,mw+4,mh+4,11,'#38283c','#eba662',1.7);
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
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(7));
   pin(tower,'!');pin(spring,'+');
   for(const o of foundryTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/42);
    disk(u,v,k,'#102542',aqua,1.4);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
  }
  if(tab<=1)for(const a of roadRivals())pin(a,a.n+1,a.n<wins);
  if(tab===1)for(const a of rivals)pin(a,a.name.split(' ')[1][0],won(a));
  if(tab===2)for(const o of caches)if(marked(o))pin(o,'?',found(o),()=>visit(o));
  if(tab===3)for(const [i,o] of sites.entries())if(i<=p.step)pin(o,i+1,i<p.step);
  if(tab<2&&tracing())pin(sites[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e63753','#fff',1.8);g.restore();
  if(wide)text((wins+p.rivals.length)+' / 12 rivals   ·   '+p.found.length+' / 20 tokens',l+maxW/2,my+mh+17,13,cream,'center',750,maxW);
  ['Route','Rivals','Finds','Flight 07'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-6,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-6,label,fn,style)
  }
  function entryButton(i,o,label,done=false){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':q.target===o.kind?'gold':done?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width);
  if(tab===0){
   line(.2,(wins+p.rivals.length)+' / 12 rivals   ·   '+p.found.length+' / 20 tokens');
   line(.61,'The Missing Flight   ·   '+p.step+' / 8 clues',gold);
   entryButton(2,objectFor('westRoad'),'Skyreach');
   entryButton(3,objectFor('eastRoad'),'Ironveil gate');
   entryButton(4,objectFor('roadNote'),'Chart scrap',progress.roads.notes.includes(7));
   entryButton(5,spring,'Steam baths');
   pair(6,'View clues',()=>{d.tab=3},'sea');entryButton(7,tower,'East lookout');
   pair(8,'Wild tracks',()=>{
    const local=foundryTracks.filter(o=>o.x<gate);
    go(local.sort((a,b)=>distance(a,player)-distance(b,player))[0].kind)
   },'sea');
   pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===1){
   // Each row has one checkpoint and its optional siding opponent.
   for(const [i,a] of roadRivals().entries())entryButton(i*2,a,(i+1)+'  '+routeTrainer(7,i).name,i<wins);
   for(const [i,a] of rivals.entries())entryButton(i*2+1,a,a.name,won(a));
   return
  }else if(tab===2){
   const a=rivals[group];
   line(.2,p.found.length+' / 20 tokens  ·  '+(p.step>=5?'Trolley open':'Look for sparks'));
   line(.62,won(a)?'Locations marked by '+a.name:'Beat '+a.name+' to reveal these stops.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+5)%6});
   pair(3,'Siding '+(group+1)+' / 6  ›',()=>{d.group=(group+1)%6});
   for(const [i,o] of caches.filter(o=>o.zone===group).entries()){
    pair(4+i,marked(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),
     !marked(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   entryButton(8,a,a.name,won(a));
   pair(9,p.found.length===20?'Extra letter':'Letter  '+p.found.length+'/20',()=>show('keepsake'),p.found.length===20?'sea':'off')
  }else{
   line(.2,'The Missing Flight   ·   '+p.step+' / 8',gold);
   line(.62,p.step===8?'Replay any clue.':sites[p.step].x>=gate?'Next clue beyond the rival checkpoint.':goals[p.step],cream);
   for(const [i,o] of sites.entries()){
    const replay=i<p.step;
    pair(i+2,(replay?'▷  ':'')+o.name,()=>replay?entry(i,true):go(o.kind),
     i>p.step||o.x>=gate?'off':replay?'subtle':'sea')
   }
  }
  button(left,start+5*dy,width,dy-6,q.title,next)
 }
 return {objects,people,caches,marked,land,setNames,arrive,tracing,goal,locked,redirect,meet,choose,key,engage,heal,visit,paint,label,card,map}
})();
