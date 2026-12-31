'use strict';
// Route 11 · The Second Passenger. One errand on each island, then a
// checkpoint on the causeway. The last island holds the outgoing post.
// The board host saves the clue and its score together. Previews only follow the story.
function starlightChallenge(index,complete){
 if(previewMode)return complete();
 starlightPuzzles.open(index,complete)
}

const shoalsTracks=[[6,44],[4,75],[34,37],[34,75],[46,37],[48,75],[78,37],[69,75],[90,37],[90,68],[120,37],[124,75],[135,37],[134,75],[165,37],[157,75],[186,37],[185,73]].map(([x,y],n)=>({
 kind:'shoalWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',shoal:true
}));
const mirrorShoals=(()=>{
 const here=()=>onRoad()&&progress.roads.active===10;
 const state=()=>progress.roads.shoals;
 const sound=id=>chartHost.coveSound?.(id);
 const site=(kind,name,x,y,action,roof)=>({kind,name,x,y,action,roof,type:'treasure',shoal:true});
 const stops=[
  ['Silver basin',9,22,'Read',68,'ticket','Read the reflection'],
  ['Chime arch',30,88,'Ring',106,'bells','Ring the chimes'],
  ['Twin slips',52,24,'Board',92,'boats','Pick a ferry'],
  ['Shell line',74,83,'Call',80,'shell','Answer the shell'],
  ['Moon dial',96,18,'Turn',97,'dial','Move the shadow'],
  ['Wick works',118,87,'Light',110,'lamp','Light the lantern'],
  ['Glass whale',140,23,'Sing',89,'whale','Answer the whale'],
  ['Star wheel',162,85,'Turn',115,'orrery','Find the lost star'],
  ['Star post',182,22,'Send',108,'post','Post a letter']
 ].map(([name,x,y,action,roof,page,goal],n)=>({...site('shoalStop'+n,name,x,y,action,roof),n,page,goal}));
 const boards={shoalStop1:0,shoalStop4:1,shoalStop6:2};
 const tea=site('shoalTea','Tea house',99,88,'Rest',90);
 const lookout=site('shoalVista','Dawn watch',186,71,'Look',66);
 const rivals=[
  ['Diver Nia',10,84,'mira','My footprints filled with stars.'],
  ['Bellman Bram',28,25,'flint','The middle bell always rings first.'],
  ['Pilot Liv',50,88,'sora','Check the wake before you board.'],
  ['Caller Orin',78,20,'sailor','My phone rang before I dialled.'],
  ['Keeper Suki',90,77,'nova','A shadow can tell the time backwards.'],
  ['Wickmaker Pax',115,19,'rowan','Marina taught me that signal.'],
  ['Singer Vera',143,86,'pippa','A whale sings the last note first.'],
  ['Mapper Sol',160,23,'juno','Here, north is straight down.'],
  ['Courier Fin',181,84,'sailor','You’re the second person to post that.']
 ].map(([name,x,y,skin,line],zone)=>({name,x,y,skin,line,zone,key:shoalCrews[zone],
  kind:'shoal_'+shoalCrews[zone],type:'person',action:'Battle',shoal:true}));
 const caches=[
  ['Salt Petal',4,16],['Rose Pearl',14,73],['Tide Pool',6,96],
  ['Sea Ribbon',24,37],['Glass Tongue',35,14],['Bell Rope',23,95],
  ['Blue Wake',45,16],['Sail Pin',58,39],['Silver Knot',57,96],
  ['Shell Key',68,13],['Old Receiver',69,30],['Lost Call',80,94],
  ['Moon Dust',102,30],['Tea Leaf',101,73],['Sun Chip',93,98],
  ['Wick End',123,12],['Firefly',111,34],['Lamp Oil',111,98],
  ['Glass Rib',133,15],['Whalesong',146,34],['Whisper',134,98],
  ['Pole Star',168,16],['Star Trail',156,37],['Brass Ring',168,95],
  ['Postmark',188,12],['Dawn Ink',177,37],['Paper Boat',188,95]
 ].map(([name,x,y],n)=>({...site('shoalStar'+n,name,x,y,'Collect',24),n,zone:Math.floor(n/3)}));
 const found=o=>state().found.includes(o.n);
 const won=o=>state().rivals.includes(o.key);
 const marked=o=>found(o)||won(rivals[o.zone]);
 const kits=()=>state().found.length-state().used;
 const people=()=>rivals;
 const objects=()=>[...rivals,...shoalsTracks,...stops.slice(0,state().step+1),tea,lookout,...caches.filter(o=>!found(o))];
 function setNames(){for(const a of rivals)names[a.kind]=a.name}
 const locked=n=>n>=roadWins(10)&&state().step<=n;
 const tracing=()=>roadWins(10)<8?locked(roadWins(10)):state().step>0&&state().step<9&&!progress.star?.arrived;
 const goal=()=>({target:stops[state().step].kind,title:stops[state().step].goal});
 const show=(page,data={})=>openPanel('shoalCard',{page,started:now,beam:progress.roads.strait?.beam||'gold',...data});
 const arrive=()=>show('arrival');
 const follow=()=>go(roadGoal().target);
 const entry=(n,replay=false)=>show('entry',{n,replay,done:true,lit:true,dir:2,fold:state().letter});
 const greeting=()=>{
  switch(progress.roads?.shoals?.letter){
   case 'sky':return ['Your paper bird landed on my shoulder before you set sail. I saved you a place at the telescope.'];
   case 'sea':return ['Your paper boat washed up before you set sail. I followed its little trail of stars right to the dome.'];
   default:return []
  }
 };
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  if(rivals.includes(o))return show('duel',{rival:o});
  if(o===tea)return show('rest');
  if(o===lookout)return show('vista');
  if(stops[o.n]===o){
   if(o.n<state().step)return entry(o.n);
   if(o.n!==state().step)return follow();
   const index=boards[o.kind];
   if(index!==undefined)return starlightChallenge(index,()=>{
    if(!here()||o.n!==state().step||o.x>=nextGate())return;
    state().step++;sound('glass');entry(o.n)
   });
   return show(o.page,{n:o.n,notes:[],dir:0,lit:false,channel:0,wrong:false})
  }
  if(caches[o.n]!==o||found(o))return;
  state().found.push(o.n);remember(true);sound('glass');show('find',{cache:o});
  sayLive(o.name+'. Star shard and field kit collected.')
 }
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='shoalCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=state(),stop=stops[p.step];
  if(!stop||d.n!==p.step||d.page!==stop.page||stop.x>=nextGate())return;
  d.last=i;d.moved=now;d.wrong=false;sound('small');
  switch(d.page){
   case 'ticket':
    if(i!==2){d.wrong=true;return}
    break;
   case 'boats':
    if(i===1){d.checked=true;return}
    if(i!==2){d.wrong=true;return}
    break;
   case 'shell':
    if(i!==1){d.channel=clamp(d.channel+i-1,-1,1);return}
    if(d.channel!==1){d.wrong=true;return}
    break;
   case 'lamp':
    if(!d.lit){
     d.lit=i===(d.beam==='blue'?2:0);d.wrong=!d.lit;return
    }
    if(i===2){d.notes=[];return}
    if(i!==d.notes.length){d.notes=[];d.wrong=true;return}
    d.notes.push(i);
    if(d.notes.length<2)return;
    break;
   case 'orrery':
    if(i!==1){d.dir=(d.dir+i+3)%4;return}
    if(d.dir!==2){d.wrong=true;return}
    break;
   case 'post':
    if(i===2)return;
    if(!d.fold){d.fold=i?'sea':'sky';return}
    if(i===1){d.fold=null;return}
    p.letter=d.fold;break;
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
  storyEncounter('shoals:'+a.key,victory=>{
   closePanel();
   if(!victory)return toast(a.name+' will wait. Heal on the Shoals map.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!here()||previewMode||!free&&kits()<1)return;
  if(free&&(modal?.page!=='rest'||distance(player,tea)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Tea house  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 // Only star shards collected on foot become fast travel destinations.
 function visit(o){
  if(!here()||!caches.includes(o)||!marked(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  closePanel();
  if(state().step<3||!walkable(o.x,o.y))return walkTo(loc(o.x,o.y));
  if(City3.active()&&!reduced&&distance(o,player)>5){
   openPanel('starPath',{target:o,x:player.x,z:player.y,started:now});return
  }
  land(o)
 }
 function land(o){
  if(!here()||state().step<3||!caches.includes(o)||!found(o)||o.x>=nextGate()||!walkable(o.x,o.y))return;
  closePanel();place('trail',o.x,o.y,'up');City3.starLanding?.();remember(true);sound('small');toast('Star path  ·  '+o.name)
 }
 function paint(c,time){
  const t=reduced?0:time;
  drawShoalsLand(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(found(o)||o.x>=nextGate())continue;
   const x=px(o.x),y=py(o.y)-4+Math.round(Math.sin(t/340+o.n)*2);
   const near=marked(o)||distance(player,o)<=4;
   if(near){
    for(const [j,w] of [0,1,2,3,4,5,6,5,4,3,2,1,0].entries()){
     r(x-w-1,y-15+j,2*w+3,2,'#352050');
     r(x-w,y-15+j,w+1,1,j<6?'#fffed6':'#47f4ef');
     r(x+1,y-15+j,w,1,j<6?'#94d8ff':'#aa72eb')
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
  const done=stops.includes(o)?o.n<state().step:o.key&&won(o);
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
  const view=City3.active()&&!d.replay&&['arrival','ticket','boats','shell','lamp','orrery','post','entry','rest','vista'].includes(d.page),vw=Math.min(W-18,462);
  const p=state(),{x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(448,454),l=x+15,S=w-30,small=h<430;
  const top=y+(small?55:74),by=b-(small?53:64),bh=small?40:47,dy=small?19:23;
  const base=by-dy*4-(small?6:11),height=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   box(x,y,w,top-y,15,'#1d1945f7','#dbacfa',1.5);
   box(x,base-3,w,b-base+3,15,'#1d1945f7','#dbacfa',1.5)
  }
  function head(title,tag){
   text(tag,l,y+18,12,gold,'left',850,S-36);closeButton(x+w-27,y+23);
   text(title,cx,y+(small?40:50),small?18:23,cream,'center',900,S-8)
  }
  function art(kind,title,tag='THE SECOND PASSENGER'){
   head(title,tag);
   if(view||height<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,height,10);g.clip();
   drawShoalCard(g,l,top,S,height,t,kind,d);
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
  function pair(left,right){
   button(l,by,S/2-3,bh,left,()=>choose(0));
   button(l+S/2+3,by,S/2-3,bh,right,()=>choose(1),'sea')
  }
  function options(labels,on=[]){
   const cw=(S+6)/3;
   labels.forEach((s,i)=>button(l+i*cw,by,cw-6,bh,s,()=>choose(i),on[i]?'sea':'subtle'))
  }
  if(d.rival){
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('shoals:'+a.key);
   head(a.name+(win?' defeated':''),'ISLAND RIVALS   /   '+p.rivals.length+' OF 9');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,height-32);
    text(name,u+width/2,top+height-15,13,cream,'center',800,width-9)
   });
   if(win){
    lines('Three star shards marked',a.line,'Each shard comes with a healing kit.','Open Finds to follow the marks.');
    action('Show finds',()=>openPanel('map',{tab:2,group:a.zone}))
   }else{
    lines(a.line,won(a)?'Those star shards are on your chart.':'Win to mark three hidden star shards.',
     'Your squad keeps its remaining HP.',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
    action(won(a)?'Rematch':'Battle',engage,'Later')
   }
   return
  }
  const clue='THE SECOND PASSENGER   /   '+(d.n+1)+' OF 9';
  const blue=d.beam==='blue',sky=p.letter==='sky';
  switch(d.page){
   case 'arrival':
    art('chart','The Second Passenger','ROUTE 11   /   MIRROR SHOALS');
    lines('A second ferry glides beneath yours.',
     progress.dusk?.pin?'Iona’s anchor pin tugs at your sleeve.':'Iona leans over the rail.',
     '“There’s someone in the window.”',
     progress.dusk?.found?.length===20?'The other Lyra from the photograph.':'She’s holding a ticket just like yours.');
    action('Read the reflection',follow);break;
   case 'ticket':
    art('ticket','A name in silver',clue);
    lines('The name on the ticket runs backwards.','The silver basin is perfectly still.',
     'Where could you read the ink?',d.wrong?'Look for a surface that acts like glass.':'A star stirs beneath the water.');
    options(['In the sky','In the sand','In the pool']);break;
   case 'boats':
    art('boats','Two ferries, one trail',clue);
    lines('Both tickets say Starfall.',progress.dusk?.pin?'Iona’s pin glows beside the rail.':'A voice calls from the chime arch.',
     '“Count the stars below the boat.”',d.wrong||d.checked?'Three stars trail the boat on the right.':'Look at the wake, then pick a ferry.');
    options(['Left boat','Look closer','Right boat']);break;
   case 'shell':
    art('shell','A call across the tide',clue);
    lines('The shell rings. “Lyra here. Can you…”','Tune to the date on her ticket.',
     ['Yesterday   ·   A dial tone','Today   ·   Waves breaking','Tomorrow   ·   A familiar voice'][d.channel+1],
     d.wrong?'Try one day ahead of today.':'Tune a day at a time, then listen.');
    options(['Earlier','Listen','Later']);break;
   case 'lamp':
    art('lamp','Nell’s window',clue);
    if(!d.lit){
     lines('A child waves from the lower deck.','Give her the light you sent in the fog.',
      blue?'A blue line follows the wake.':'Amber light fills the cabin.',
      d.wrong?'Try the colour from Beacon Strait.':'Fit the matching glass.');
     options(['Amber','Violet','Blue'])
    }else{
     lines('Nell raises her lamp to the window.','Repeat the ferry call, one then three.',
      d.notes.length?'One flash sent.':'The wick catches.',
      d.wrong?'Start again with a single flash.':'She’s counting on her fingers.');
     options(['One flash','Three flashes','Reset'])
    }
    break;
   case 'orrery':
    art('orrery','The missing star',clue);
    lines('A star is missing from the sky.','Point it under the boat, then lock it.',
     'Star   ·   '+['Above','Right','Below','Left'][d.dir],
     d.wrong?'Look down into the sea.':'Each turn moves a quarter circle.');
    options(['Turn left','Lock','Turn right']);break;
   case 'post':
    art('post','A letter to Iona',clue);
    if(d.fold){
     lines('“Meet me at the observatory.”',d.fold==='sky'?'Your paper bird flutters in your hand.':'Your paper boat rocks on the water.',
      'Iona will remember how it reached her.','Send it now or change the fold.');
     pair(d.fold==='sky'?'Send bird':'Send boat','Refold')
    }else{
     lines('The clerk hands you a sheet of paper.','“You’ll want to tell Iona what you saw.”',
      'Fold your note into a bird or a boat.','You can check it before sending.');
     pair('Paper bird','Paper boat')
    }
    break;
   case 'entry':{
    const [title,...copy]=[
     ['Two names','“Dr. Lyra. Departs tomorrow.”','A second name forms under hers.','It’s yours. Three holes punch themselves','through the paper, one by one.'],
     ['The lower deck','Far below, a gangplank drops.','A little girl slides open a window.','Nell points at the two boats.','“Ours is the one with the stars!”'],
     ['Three stars astern','You step aboard. Both boats move.','In the other boat, you’re still on shore.','A pink shell rattles on a little brass hook.','Someone is calling from Genesis.'],
     ['A familiar cough','“If the ferry gets there before I do…”','Lyra coughs. The line goes dead.','Then you hear your own voice.','“I’ll save you a seat.”'],
     ['The minute in between','Your watch still reads 11:59.','Below it, the water says midnight.','For one minute the two boats overlap.','Nell has left you her lamp.'],
     ['A wave from Nell',blue?'A blue beam runs under the hull.':'Amber fills a tiny square of glass.',
      'Nell opens the window and calls out,','“You said that yesterday, too!','You always save her the same seat.”'],
     ['The whale replies','The glass ribs ring like a tuning fork.','You hear Lyra cough a second time.','Same little breath. Same click afterwards.','Even the gull cries in the same place.'],
     ['The sky below','The star clicks into an empty socket.','A thin line joins it to a brass dome.','A light comes on in the observatory.','Someone there is waiting for you.'],
     [sky?'By air':'By water',sky?'The bird catches a gust and is gone.':'A little wave carries the boat away.',
      'The clerk stamps your ticket.','“Your friend’s already signed for it.”','Iona’s signature is dated yesterday.']
    ][d.n];
    art(stops[d.n].page,title,clue);lines(...copy);
    if(d.replay){
     const index=boards[stops[d.n].kind],back=()=>openPanel('map',{tab:3});
     if(index===undefined)action('Back to clues',back,'');
     else action('Replay puzzle',()=>starlightPuzzles.practice(index),'Back to clues',back)
    }else action(roadGoal().title,follow);
    break
   }
   case 'rest':
    art('tea','A pot of moon tea','MIRROR SHOALS   /   REST STOP');
    lines('The tea smells of salt and wild roses.','Rest here for free as often as you like.',
     'Your whole squad will recover HP.','Field kits left  ·  '+kits());
    action(previewMode?'Keep exploring':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art('cache',d.cache.name,'STAR SHARD   /   '+p.found.length+' OF 27');
    lines('+1 field kit for your team','Restore squad HP from the Shoals map.',
     p.step>=3?'Tap this shard in Finds to return here.':'Board the right ferry to unlock star paths.',
     p.found.length===27?'The shards fit together like a lens.':'Each island rival can mark three shards.');
    if(p.found.length===27)action('Look through the lens',()=>show('photo'));
    else action('Keep exploring',closePanel,'');
    break;
   case 'photo':
    art('photo','The second shadow','SECRET   /   ALL 27 STAR SHARDS');
    lines('The shore comes into focus.','There you are, waiting for the ferry.','You raise a hand. One shadow waves.','The other holds the door for Lyra.');
    action('Back to Finds',()=>openPanel('map',{tab:2}),'');break;
   case 'vista':
    art('vista','First light at Dawn Quay','MIRROR SHOALS   /   LOOKOUT');
    lines('The dome catches the first light of day.','A second sunrise glows under the pier.',
     (roadWins(10)+p.rivals.length)+' / 17 rivals   ·   '+p.found.length+' / 27 shards',
     p.letter?(sky?'A paper bird circles the telescope.':'A paper boat bobs beside the pier.'):'The post office opens at dawn.');
    action(roadGoal().title,follow);break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(10),gate=nextGate(),q=roadGoal(),tab=d.tab||0;
  const wide=W>=500&&H<550,{x,y,w,h,b}=centered(wide?854:452,wide?514:742);
  const l=x+13,S=w-26;
  text('Mirror Shoals',l,y+25,21,cream,'left',900,w-172);
  button(x+w-149,y+9,94,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.45:S,maxH=wide?h-93:Math.max(60,h-403);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-84-mh)/2:y+52;
  const left=wide?l+maxW+13:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+48:my+mh+10,dy=Math.min(62,(b-top-7)/7);
  const half=(width-7)/2,tw=(width-15)/4,group=d.group??Math.min(wins,8);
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
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(10));
   pin(lookout,'!');pin(tea,'+');
   for(const o of shoalsTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/42);
    disk(u,v,k,'#102542',aqua,1.4);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
  }
  if(tab<=1)for(const a of roadRivals())pin(a,a.n+1,a.n<wins);
  if(tab===1)for(const a of rivals)pin(a,a.name.split(' ')[1][0],won(a));
  if(tab===2)for(const o of caches)if(marked(o))pin(o,'?',found(o),()=>visit(o));
  if(tab===3)for(const [i,o] of stops.entries())if(i<=p.step)pin(o,i+1,i<p.step);
  if(tab<2&&tracing())pin(stops[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e63753','#fff',1.8);g.restore();
  if(wide)text((wins+p.rivals.length)+' / 17 rivals   ·   '+p.found.length+' / 27 shards',l+maxW/2,my+mh+17,13,cream,'center',750,maxW);
  ['Route','Rivals','Finds','Clues'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-6,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-6,label,fn,style)
  }
  function entryButton(i,o,label,done=false){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':q.target===o.kind?'gold':done?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width);
  if(tab===0){
   line(.2,(wins+p.rivals.length)+' / 17 rivals   ·   '+p.found.length+' / 27 shards');
   line(.62,'The Second Passenger   ·   '+p.step+' / 9 clues',gold);
   entryButton(2,objectFor('westRoad'),'Duskport');
   entryButton(3,objectFor('eastRoad'),'Dawn Quay');
   entryButton(4,objectFor('roadNote'),'Chart scrap',progress.roads.notes.includes(10));
   entryButton(5,tea,'Tea house');
   pair(6,'Star journal',()=>{d.tab=3},'sea');entryButton(7,lookout,'Dawn watch');
   pair(8,'Wild tracks',()=>{
    const local=shoalsTracks.filter(o=>o.x<gate);
    go(local.sort((a,b)=>distance(a,player)-distance(b,player))[0].kind)
   },'sea');
   pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===1){
   const section=d.section??Math.floor(wins/3),offset=section*3;
   pair(0,'‹  Previous',()=>{d.section=(section+2)%3});
   pair(1,'Isles '+(offset+1)+'–'+(offset+3)+'  ›',()=>{d.section=(section+1)%3});
   for(const [j,a] of roadRivals().slice(offset,offset+3).entries()){
    entryButton(2+j*2,a,(a.n+1)+'  '+routeTrainer(10,a.n).name,a.n<wins)
   }
   for(const [j,a] of rivals.slice(offset,offset+3).entries())entryButton(3+j*2,a,a.name,won(a));
   if(section===2)entryButton(6,objectFor('eastRoad'),'Dawn Quay');
   line(4.25,wins+' / 8 checkpoints   ·   '+p.rivals.length+' / 9 island rivals');
   line(4.67,'Island rivals reveal nearby shards.',cream)
  }else if(tab===2){
   const a=rivals[group];
   line(.2,p.found.length+' / 27 shards  ·  '+(p.step>=3?'Star paths ready':'Look for sparks'));
   line(.62,won(a)?'Marked by '+a.name:'Beat '+a.name+' for three locations.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+8)%9});
   pair(3,'Isle '+(group+1)+' / 9  ›',()=>{d.group=(group+1)%9});
   for(const [i,o] of caches.filter(o=>o.zone===group).entries()){
    pair(4+i,marked(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),
     !marked(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   entryButton(7,a,a.name,won(a));entryButton(8,tea,'Tea house');
   pair(9,p.found.length===27?'Secret photo':'Lens  '+p.found.length+'/27',()=>show('photo'),p.found.length===27?'sea':'off')
  }else{
   for(const [i,o] of stops.entries()){
    const replay=i<p.step;
    pair(i,(replay?'▷  ':i+1+'  ')+o.name,()=>replay?entry(i,true):go(o.kind),
     i>p.step||o.x>=gate?'off':replay?'subtle':'sea')
   }
   pair(9,p.step+' / 9 clues',null,'off')
  }
  button(left,start+5*dy,width,dy-6,q.title,follow)
 }
 return {objects,people,caches,marked,land,setNames,arrive,tracing,goal,locked,meet,choose,key,engage,heal,visit,paint,label,card,map,greeting}
})();
