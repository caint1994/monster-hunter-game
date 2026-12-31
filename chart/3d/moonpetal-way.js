'use strict';
// Moonpetal Way · The Waiting Shore. The story follows the bell's destination.
// Its two banks always tell the same story from opposite points of view.
// Commit the clue and board result together. Preview runs follow the
// story without starting a scored attempt.
function petalChallenge(index,complete){
 if(previewMode)return complete();
 petalPuzzles.open(index,complete)
}

const petalTracks=[[11,47],[16,76],[26,33],[31,77],[53,35],[60,75],[95,39],[79,85],[104,36],[105,85],[130,25],[148,70],[155,32],[164,75],[181,32],[181,80],[208,33],[216,75],[233,28],[235,77],[249,14],[249,98]].map(([x,y],n)=>({
 kind:'petalWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',petalWay:true
}));
const moonpetalWay=(()=>{
 const here=()=>onRoad()&&progress.roads.active===13;
 const state=()=>progress.roads.petal,home=()=>progress.kiln.call==='home';
 const sound=id=>chartHost.coveSound?.(id);
 const site=(kind,name,x,y,action,roof)=>({kind,name,x,y,action,roof,type:'treasure',petalWay:true});
 const stops=[
  ['Bell landing','chime','Ring','Answer the bell'],
  ['Twin shallows','tracks','Follow','Pair the tracks'],
  ['Koi lock','sluice','Open','Free the koi'],
  ['Paper garden','fold','Fold','Fold a lily'],
  ['Hollow belfry','tune','Tune','Tune the hollow bell'],
  ['Silver darkroom','plate','Develop','Develop the glass'],
  ['Reed nursery','weave','Weave','Mend the cradle'],
  ['Lantern bend','lamps','Light','Cast a shadow'],
  ['Mirror pier','span','Cross','Join the piers'],
  ['Waiting shore','send','Launch','Launch the paper ferry']
 ].map(([name,page,action,goal],n)=>({...site('petalStop'+n,name,11+26*n,n%2?89:25,action,99),n,page,goal}));
 const boards={petalStop2:0,petalStop3:1,petalStop8:2};
 const halts=stops.map((o,n)=>({...site('petalHalt'+n,'Pavilion '+(n+1),o.x-3,n%2?40:75,'Rest',79),n}));
 const rivals=[
  ['Botanist Nellie','mira','Every flower faces the far bank.'],
  ['Lamplighter Kit','flint','One lantern stays lit after sunrise.'],
  ['Boater Amari','sailor','The koi know a way past the lock.'],
  ['Florist Sylvie','sora','Hold that lily up to the light.'],
  ['Bellmaker Jiro','rowan','My hammer has never touched that bell.'],
  ['Archivist Maeve','juno','The camera caught two shadows.'],
  ['Keeper Jonas','nova','I found a reed tied in a tiny knot.'],
  ['Weaver Isla','pippa','Someone hemmed that sail with red thread.'],
  ['Observer Dev','flint','Step back. Watch your reflection.'],
  ['Pilot Orla','mira','I can still see the wake.'],
  ['Scribe Hen','sora','I recognise the ferryman’s writing.'],
  ['Ferryman Finn','sailor','The last fare was a handful of petals.']
 ].map(([name,skin,line],n)=>({
  name,skin,line,x:n===10?119:n===11?250:stops[n].x+2,y:n===10?72:n===11?69:n%2?25:89,
  zone:petalZone(n),key:petalCrew[n],kind:'petal_'+petalCrew[n],type:'person',action:'Battle',petalWay:true
 }));
 const pearls=[
  'First Light','Petal Chime','Mist Drop','Soft Step','Dawn Pool','Blue Paw',
  'Gold Scale','Snow Koi','Lock Key','Rose Fold','Paper Moon','Lily Thread',
  'Cloud Bronze','Bell Heart','Ink Dot','Silver Bloom','Foxglove','Plate Star',
  'Pale Reed','Down Tuft','Dew Knot','Silk Flame','Moon Wick','Lantern Eye',
  'Half Sun','Hollow Moon','Glass Wake','Last Fare','Tiny Oar','Home Star',
  'Ripple Ring','Nest Pearl'
 ].map((name,n)=>{
  const zone=pearlZone(n),x=stops[zone].x;
  const [u,v]=n===30?[72,77]:n===31?[173,96]:[[x-6,16],[x+6,39],[x-5,99]][n%3];
  return {...site('petalPearl'+n,name,u,v,'Collect',26),n,zone,guide:n===14?10:n===29?11:zone}
 });
 const found=o=>state().found.includes(o.n),won=o=>state().rivals.includes(o.key);
 const marked=o=>found(o)||won(rivals[o.guide]);
 const kits=()=>state().found.length-state().used-state().choices.filter(c=>c!=='kit').length;
 const rewardOptions=['kit','crystal','xp_refined'];
 const rewardNames=['Field kit','Rare Crystal','Refined Essence'];
 function pick(i){
  const p=state(),d=modal;
  if(!here()||previewMode||d?.type!=='petalCard'||d.page!=='find'||!Number.isInteger(i)||!rewardOptions[i]||
     p.choices[d.count/8-1]!=='pending')return;
  const receipt=chartHost.pearlReward?.(d.count,rewardOptions[i]);
  if(!rewardOptions.includes(receipt)){
   d.problem=true;
   return sayLive('Check your bag space and save. You can try again.')
  }
  p.choices[d.count/8-1]=receipt;
  remember(true);sound('glass');sayLive(rewardNames[rewardOptions.indexOf(receipt)]+' collected.')
 }
 const people=()=>rivals;
 const objects=()=>[...rivals,...petalTracks,...stops.slice(0,state().step+1),...halts,...pearls.filter(o=>!found(o))];
 function setNames(){for(const a of rivals)names[a.kind]=a.name}
 const locked=n=>n>=roadWins(13)&&state().step<=n;
 const canCross=()=>state().legacy||state().step===stops.length;
 const tracing=()=>state().step<=roadWins(13)&&(!state().legacy||state().step>0);
 const goal=()=>({target:stops[state().step].kind,title:stops[state().step].goal});
 const show=(page,data={})=>openPanel('petalCard',{page,started:now,home:home(),...data});
 const arrive=()=>show('arrival',{n:10});
 const follow=()=>go(roadGoal().target);
 const entry=(n,replay=false)=>show('entry',{n,replay,done:true,a:n===8?2:4,b:n===8?2:4,
  pitch:home()?4:2,lights:[true,true,true],notes:[],last:-1});
 function puzzle(o,replay=false){
  const index=boards[o.kind];
  if(index===undefined)return show(o.page,{n:o.n,replay,notes:[],last:-1,wrong:false,pitch:3,
   a:home()?0:1,b:home()?1:0,lights:[false,false,false]});
  if(replay)return petalPuzzles.practice(index);
  return petalChallenge(index,()=>{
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
   if(o.n===0&&lampStamp('light')){
    talk('lampMedic',['The night lamp catches. A line of tiny paw prints winds out of the ash and into the light. Uma is waiting at Lantern House.'],'Rest at the pavilion',()=>show('halt',{halt:o,n:11}));return
   }
   return show('halt',{halt:o,n:11})
  }
  if(stops[o.n]===o){
   if(o.n<state().step)return entry(o.n);
   if(o.n!==state().step)return follow();
   remember(true);return puzzle(o)
  }
  if(pearls[o.n]!==o||found(o))return;
  const p=state(),count=p.found.push(o.n),milestone=count%8===0&&!previewMode;
  if(count%8===0)p.choices.push(milestone?'pending':'kit');
  remember(true);sound('glass');show('find',{cache:o,n:12,count:milestone?count:null});
  sayLive(o.name+(milestone?'. Dew Pearl collected. Choose a reward.':'. Dew Pearl and field kit collected.'))
 }
 const score=d=>({
  chime:d.home?[0,0,0,2]:[2,2,2,0],plate:[2,0,1],weave:[0,1,0,1,2],
  send:d.home?[0,1,2,0]:[2,1,0,2]
 })[d.page];
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='petalCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=state(),o=stops[d.n];
  if(!o||d.page!==o.page||o.x>=nextGate()||(d.replay?d.n>=p.step:d.n!==p.step))return;
  d.last=i;d.moved=now;d.wrong=false;sound('small');
  switch(d.page){
   case 'tracks':
    // One set of prints is a step behind. Either bank can wait.
    if(i!==2)d.a=Math.min(4,d.a+1);
    if(i!==0)d.b=Math.min(4,d.b+1);
    if(Math.abs(d.a-d.b)>1||d.a!==d.b&&Math.max(d.a,d.b)===4){
     d.a=d.home?0:1;d.b=1-d.a;d.wrong=true;return
    }
    if(d.a!==4||d.b!==4)return;
    break;
   case 'lamps':
    d.lights=d.lights.map((on,k)=>k===i||k===i+(d.home?1:-1)?!on:on);
    if(!d.lights.every(Boolean))return;
    break;
   case 'tune':
    if(i!==1){d.pitch=clamp(d.pitch+i-1,1,5);return}
    if(d.pitch!==(d.home?4:2)){d.wrong=true;return}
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
  if(/^[1-3]$/.test(k)&&modal?.page==='find'&&state().choices[modal.count/8-1]==='pending'){
   pick(Number(k)-1);return true
  }
  if(!/^[1-3]$/.test(k)||!stops[modal?.n]||modal.page!==stops[modal.n].page)return false;
  choose(Number(k)-1);return true
 }
 function engage(){
  const a=modal?.rival;
  if(!here()||modal?.page!=='duel'||!rivals.includes(a)||a.x>=nextGate())return;
  storyEncounter('petal:'+a.key,victory=>{
   closePanel();
   if(!victory)return regroup(a.zone);
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function regroup(zone){
  if(previewMode)return toast('Practice over. Try again when ready.');
  show('regroup',{n:11,zone})
 }
 function heal(free=false){
  if(!here()||previewMode||!free&&kits()<1)return;
  if(free&&(modal?.page!=='halt'||!halts.includes(modal.halt)||distance(player,modal.halt)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Pavilion  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function travel(n){
  const o=halts[n];
  if(!here()||!o||o.x>=nextGate())return;
  if(!state().halts.includes(n)||!walkable(o.x,o.y))return go(o.kind);
  if(City3.active()&&!reduced&&distance(o,player)>3)return openPanel('petalRide',{target:o,x:player.x,z:player.y,started:now});
  land(o)
 }
 function land(o){
  if(!here()||!halts.includes(o)||!state().halts.includes(o.n)||o.x>=nextGate()||!walkable(o.x,o.y))return;
  closePanel();place('trail',o.x,o.y,'up');City3.petalLanding?.();remember(true);sound('small');show('halt',{halt:o,n:11})
 }
 function visit(o){
  if(!here()||!pearls.includes(o)||!marked(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  closePanel();walkTo(loc(o.x,o.y))
 }
 function paint(c,time){
  const t=reduced?0:time;
  drawPetalLand(c,t);
  const r=pencil(c);
  for(const o of pearls){
   if(found(o)||o.x>=nextGate())continue;
   const x=px(o.x),y=py(o.y)-4+Math.round(Math.sin(t/340+o.n)*2);
   const near=marked(o)||distance(player,o)<=4;
   if(near){
    // A sphere cupped in pink petals. Distant, unmarked pearls only sparkle.
    r(x-8,y-5,17,5,'#492052');r(x-6,y-3,13,5,'#492052');
    r(x-7,y-4,15,3,'#fa70a6');r(x-5,y-3,11,4,'#ffccdb');
    for(let j=-6;j<=6;j++){
     const u=Math.round(Math.sqrt(40-j*j));
     r(x-u,y+j-9,2*u+1,1,'#271845');
     if(u>1)r(x-u+1,y+j-9,2*u-1,1,j<-2?'#bafffc':j<1?'#70dedc':j<4?'#8e99f6':'#ffb9e9')
    }
    r(x-3,y-13,3,3,cream);r(x+2,y-6,2,1,cream)
   }
   const a=near?y-19:y,w=2+Math.round(Math.sin(t/213+o.n));
   r(x-w,a,2*w+1,1,'#94fffb');r(x,a-w,1,2*w+1,cream)
  }
 }
 function label(o,at,active){
  if(o.x>=nextGate())return true;
  if(pearls.includes(o)&&!marked(o)&&distance(player,o)>4)return true;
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
  const view=City3.active()&&!d.replay&&!d.rival&&!['find','regroup'].includes(d.page),vw=Math.min(W-18,468);
  const p=state(),{x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(448,454),l=x+15,S=w-30,small=h<427;
  const top=y+(small?55:74),by=b-(small?53:64),bh=small?40:47,dy=small?19:23;
  const base=by-dy*4-(small?6:11),height=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   box(x,y,w,top-y,15,'#15183bf5','#ffadc6',1.5);
   box(x,base-3,w,b-base+3,15,'#15183bf5','#ffadc6',1.5)
  }
  function head(title,tag){
   text(tag,l,y+18,12,gold,'left',850,S-36);closeButton(x+w-27,y+23);
   text(title,cx,y+(small?40:50),small?18:23,cream,'center',900,S-8)
  }
  function art(title,tag='THE WAITING SHORE'){
   head(title,tag);
   if(view||height<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,height,10);g.clip();
   drawPetalArt(g,l,top,S,height,d,t);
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
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('petal:'+a.key);
   head(a.name+(win?' defeated':''),'SHORE RIVALS   /   '+p.rivals.length+' OF 12');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,height-32);
    text(name,u+width/2,top+height-15,13,cream,'center',800,width-9)
   });
   if(win){
    lines('Dew Pearls marked on your map',a.line,'Choose a reward every eight pearls.','Open Finds to follow the marks.');
    action('Show finds',()=>openPanel('map',{tab:2,group:a.zone}))
   }else{
    const count=pearls.filter(o=>rivals[o.guide]===a).length;
    lines(a.line,won(a)?'Your map has the pearl locations.':'Win to mark '+count+(count===1?' hidden pearl.':' hidden pearls.'),
     'Your squad keeps its remaining HP.',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
    action(won(a)?'Rematch':'Challenge '+a.name,engage,'Later')
   }
   return
  }
  const home=d.home,log=()=>openPanel('map',{tab:3});
  if(stops[d.n]?.page===d.page&&boards[stops[d.n].kind]===undefined){
   art(stops[d.n].name,(d.replay?'REPLAY':'THE WAITING SHORE')+'   /   '+(d.n+1)+' OF 10');
   const order=score(d),switches=d.lights.map(on=>on?'On':'Off').join('   ·   ');
   const [lead,clue,hint,labels]={
    chime:[home?'Three knocks on Lyra’s window.':'Three knocks beneath the causeway.',
     'Repeat the call, then its echo.',home?'Low, low, low, high.':'High, high, high, low.',['Low','Middle','High']],
    tracks:['One set of tracks is a step behind.','Let the smaller number catch up.','Then walk together to 4.',
     ['Small','Both','Large']],
    tune:['The bell has lost its clapper.','Match the glowing mark, then hum.',home?'Find the fourth note.':'Find the second note.',['Lower','Hum','Higher']],
    plate:['A glass plate in a red room.','Dip it in developer. Rinse in water.','Set the image with fixer.',['Rinse','Fix','Develop']],
    weave:['A cradle has come apart.','Weave over, under, over, under.','Tie the ends with red thread.',['Over','Under','Tie']],
    lamps:['Three lamps share a wick.','Each tap flips that lamp and the one',
     (home?'to its right.':'to its left.')+' Light all three.',['Left','Centre','Right']],
    send:[home?'Follow the light from Genesis.':'Follow the current under the bell.',
     'Rock the boat, then push it free.',home?'Left, both, right, left.':'Right, both, left, right.',['Left','Both','Right']]
   }[d.page];
   const hintLine=d.wrong?(order?'Start again from the first mark.':d.page==='tune'?'Move the note closer to the gold ring.':'Try again. Keep the pair together.'):
    order?d.notes.length+' / '+order.length+'   ·   '+(d.notes.length?d.notes.map(i=>labels[i]).join('  ›  '):'Choose in order'):
    d.page==='tracks'?'Small  '+d.a+'   ·   Large  '+d.b:
    d.page==='tune'?'Pitch  '+d.pitch+' / 5':switches;
   lines(lead,clue,hint,hintLine);
   options(labels,d.page==='lamps'?d.lights:labels.map((_,i)=>d.last===i));
   return
  }
  switch(d.page){
   case 'arrival':
    art('The Waiting Shore','ROUTE 14   /   MOONPETAL WAY');
    lines('The First Bell falls silent.',home?'Lyra calls from the lab window.':'Riven kneels beside the fault.',
     home?'“Seeker, is Tideclaw still with you?”':'“There’s that name in the stone again.”',
     home?'“Then whose paw is on my glass?”':'“Why is the writing still wet?”');
    action('Answer the bell',follow);break;
   case 'entry':{
    art(stops[d.n].name,(d.replay?'SHORE LOG':'THE WAITING SHORE')+'   /   '+(d.n+1)+' OF 10');
    lines(...[
     [home?'Lyra holds a torch to the pane.':'Riven lowers a lamp into the crack.',
      'A small paw wipes away the mist.','On the far bank, a flower opens','in a print half the size of Tideclaw’s.'],
     ['The last step makes two splashes.','Tideclaw lifts a foot. Across the pool,','the little one lifts the same foot.','Both wait for you to move.'],
     ['The silver koi swims upstream.','It slips through the reflection of a door.','A moment later it swims back,','trailing a strip of paper.'],
     ['A lily made from a ferry timetable.','In the folds, a child has written,','“Please keep my seat. He can’t swim','that far on his own.”'],
     [home?'A voice comes through the window.':'A voice rises through the stone.',
      '“I can see him under the ferry!','He keeps opening his mouth,','but the bell’s gone quiet.”'],
     ['The plate shows the last ferry.','Two brass rings catch the light.','Under one hangs a rope.','The other holds a single red thread.'],
     ['Tideclaw climbs into the cradle.','It barely fits one paw inside.','On the far bank, the little one','curls up in the very same space.'],
     ['A shadow slides over the water.','For a second, the boat is overhead.',
      home?'Lyra whispers, “Look at the clock.”':'Riven points to the dock clock.','The hands read 11:59.'],
     ['The piers meet in the middle.','A tiny claw taps the wood once.','Tideclaw taps back twice.','The little one looks up at your hand.'],
     ['Your paper ferry catches the current.',home?'It bumps against a bright window.':'A name appears backwards on the hull.',
      home?'“I’ve got it,” says Lyra.':'Riven turns his scanner to the water.',
      home?'“Meet me at the Wellspring.”':'“I can read it from the Wellspring.”']
    ][d.n]);
    if(d.replay)action('Replay puzzle',()=>puzzle(stops[d.n],true),'Log',log);
    else action(roadGoal().title,follow);
    break
   }
   case 'regroup':
    art('Rest your squad','MOONPETAL WAY   /   '+stops[d.zone].name.toUpperCase());
    lines('Your progress is safe.','The local pavilion offers free healing.',
     'You can also use a kit on the Petal map.','Field kits left  ·  '+kits());
    action('Go to Pavilion '+(d.zone+1),()=>travel(d.zone),'Petal map',()=>openPanel('map'));break;
   case 'halt':
    art(d.halt.name+'  ·  '+stops[d.halt.n].name,'PAVILIONS   /   '+p.halts.length+' OF 10');
    lines('Fast travel unlocked','Choose Rest on the Petal map to return.','Restore your squad here for free.','Field kits left  ·  '+kits());
    action(previewMode?'Explore':'Rest for free',previewMode?closePanel:()=>heal(true),'Travel',()=>openPanel('map',{tab:4}));break;
   case 'find':{
    const choice=d.count?p.choices[d.count/8-1]:'kit';
    if(choice==='pending'){
     head('Choose your reward','MOONPETAL WAY   /   '+d.count+' PEARLS');
     const gap=small?6:10,room=b-top-3*bh-2*gap;
     text('You keep all your Dew Pearls.',cx,top+room*.18,15,aqua,'center',800,S);
     ['Field kit  ·  Heal your team on this route','Rare Crystal  ·  Gear and habitats','Refined Essence  ·  300 EXP'].forEach((label,i)=>{
      button(l,top+room*.37+i*(bh+gap),S,bh,label,()=>pick(i),i===0?'sea':i===1?'subtle':'gold')
     });
     text(d.problem?'Check bag space and save, then retry.':'You can close this and choose later.',cx,b-room*.39,14,d.problem?gold:cream,'center',750,S);
     text('Petal map  ›  Route  ›  Choose reward',cx,b-room*.18,13,aqua,'center',750,S);
     break
    }
    art(d.cache?.name||'Pearl reward','DEW PEARL   /   '+(d.count||p.found.length)+' OF 32');
    lines('+1 '+rewardNames[rewardOptions.indexOf(choice)],choice==='kit'?'Use a kit from the Petal map.':'Saved in your inventory.','Shore rivals can mark hidden pearls.',
     p.found.length===32?'A tiny red flag rises from the water.':'Find all 32 to see the secret ferry.');
    if(p.found.length===32)action('See the ferry',()=>show('secret',{n:13}));
    else action('Keep exploring',closePanel,'');
    break
   }
   case 'secret':
    art('One place left','SECRET   /   ALL 32 DEW PEARLS');
    lines('A little flag unfolds in the breeze.','On one side, a child has drawn a paw.',
     'On the other, in the ferryman’s hand,','“I’ll wait as long as it takes.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}),'');break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(13),gate=nextGate(),q=roadGoal(),tab=d.tab||0;
  const wide=W>=500&&H<550,{x,y,w,h,b}=centered(wide?854:452,wide?514:742);
  const l=x+13,S=w-26;
  text('Moonpetal Way',l,y+25,21,cream,'left',900,w-172);
  button(x+w-149,y+9,94,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.45:S,maxH=wide?h-93:Math.max(60,h-403);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-84-mh)/2:y+52;
  const left=wide?l+maxW+13:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+48:my+mh+10,dy=Math.min(62,(b-top-7)/7);
  const half=(width-7)/2,tw=(width-20)/5,group=d.group??wins;
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  box(mx-2,my-2,mw+4,mh+4,11,'#1d2754','#ffa3bb',1.7);
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
  if(Number.isFinite(gate)){
   const barrier=mx+gate*mw/world.W;
   g.fillStyle='#100d29a8';g.fillRect(barrier,my,mx+mw-barrier,mh);
   g.fillStyle='#ffc3e2';g.fillRect(barrier-1,my,2,mh)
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
   for(const o of petalTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/42);
    disk(u,v,k,'#251634','#ffcf81',1.4);disk(u,v+k*.3,k*.34,'#ffcf81');
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,'#ffcf81');
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(13))
  }
  if(tab<=1)for(const a of roadRivals())pin(a,a.n+1,a.n<wins);
  if(tab===1)for(const a of rivals)pin(a,a.name.split(' ')[1][0],won(a));
  if(tab===2)for(const o of pearls)if(marked(o))pin(o,'?',found(o),()=>visit(o));
  if(tab===3)for(const [i,o] of stops.entries())if(i<=p.step)pin(o,i+1,i<p.step);
  if(tab===4)for(const o of halts)pin(o,o.n+1,p.halts.includes(o.n),()=>travel(o.n));
  if(tab<2&&tracing())pin(stops[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e63753','#fff',1.8);g.restore();
  const totals=(wins+p.rivals.length)+' / 21 rivals   ·   '+p.found.length+' / 32 pearls';
  if(wide)text(totals,l+maxW/2,my+mh+17,13,cream,'center',750,maxW);
  ['Route','Rivals','Finds','Log','Rest'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-6,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-6,label,fn,style)
  }
  function entryButton(i,o,label,done=false){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':q.target===o.kind?'gold':done?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width);
  if(tab===0){
   line(.2,totals);line(.62,'The Waiting Shore   ·   '+p.step+' / 10 stops',gold);
   entryButton(2,objectFor('westRoad'),'Lantern House');
   entryButton(3,objectFor('eastRoad'),'Wellspring ferry');
   entryButton(4,objectFor('roadNote'),'Chart scrap',progress.roads.notes.includes(13));
   pair(5,'Rest  ·  Pavilion '+(wins+1),()=>travel(wins),'sea');
   pair(6,'Wild tracks',()=>{
    const local=petalTracks.filter(o=>o.x<gate);
    go(local.sort((a,b)=>distance(a,player)-distance(b,player))[0].kind)
   },'sea');
   pair(7,'Fast travel '+p.halts.length+'/10',()=>{d.tab=4},'sea');
   const pending=p.choices.indexOf('pending');
   if(pending>=0)pair(8,'Choose reward',()=>show('find',{count:(pending+1)*8,n:12}),'gold');
   else pair(8,'Dew Pearls '+p.found.length+'/32',()=>{d.tab=2});
   pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===1){
   const section=d.section??Math.floor(wins/2),offset=section*2;
   pair(0,'‹  Previous',()=>{d.section=(section+4)%5});
   pair(1,'Stops '+(offset+1)+'–'+(offset+2)+'  ›',()=>{d.section=(section+1)%5});
   for(const [j,a] of roadRivals().slice(offset,offset+2).entries()){
    entryButton(2+j*2,a,(a.n+1)+'  '+routeTrainer(13,a.n).name,a.n<wins)
   }
   for(const [j,a] of rivals.slice(offset,offset+2).entries())entryButton(3+j*2,a,a.name,won(a));
   if(offset===8)entryButton(4,stops[9],'Paper ferry',p.step===10);
   if(offset===4||offset===8){
    const a=rivals[offset===4?10:11];
    entryButton(6,a,a.name,won(a))
   }else pair(6,'Visit pavilion',()=>travel(Math.min(wins,offset)));
   pair(7,'Local finds',()=>{d.tab=2;d.group=offset});
   line(4.25,wins+' / 9 checkpoints   ·   '+p.rivals.length+' / 12 shore rivals');
   line(4.67,'Shore rivals mark hidden pearls.',cream)
  }else if(tab===2){
   const guides=rivals.filter(a=>a.zone===group),local=pearls.filter(o=>o.zone===group);
   const complete=p.found.length===pearls.length;
   line(.2,p.found.length+' / 32 Dew Pearls   ·   '+stops[group].name);
   line(.62,local.every(marked)?'All locations revealed.':group>wins?'Clear the next checkpoint to explore.':'Win against '+guides.map(a=>a.name.split(' ')[1]).join(' and ')+' to mark the map.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+9)%10});
   pair(3,'Stop '+(group+1)+' / 10  ›',()=>{d.group=(group+1)%10});
   for(const [i,o] of local.entries()){
    pair(4+i,marked(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),
     !marked(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   for(const [i,a] of guides.entries())entryButton(8-i,a,a.name,won(a));
   pair(9,complete?'See the ferry':'Ferry '+p.found.length+'/32',()=>show('secret',{n:13}),complete?'sea':'off')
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
 return {objects,people,marked,pearls,land,setNames,arrive,tracing,goal,locked,canCross,meet,choose,key,engage,regroup,heal,travel,visit,paint,label,card,map}
})();
