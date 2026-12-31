'use strict';
// Route 10 · The Missing Minute. Seven checkpoints retain their old IDs.
// Clues, eight optional crews and token ownership travel with the story save.
// The board host checkpoints the clue and score together. Previews only follow the story.
function beaconChallenge(index,complete){
 if(previewMode)return complete();
 beaconPuzzles.open(index,complete)
}

const straitTracks=[[7,42],[7,66],[35,35],[24,70],[53,35],[60,75],[70,29],[71,72],[106,40],[97,69],[117,32],[125,80],[154,35],[145,72],[168,33],[165,75]].map(([x,y],n)=>({
 kind:'straitWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',strait:true
}));
const beaconStrait=(()=>{
 const here=()=>onRoad()&&progress.roads.active===9;
 const state=()=>progress.roads.strait;
 const sound=id=>chartHost.coveSound?.(id);
 const site=(kind,name,x,y,action,roof)=>({kind,name,x,y,action,roof,type:'treasure',strait:true});
 const stops=[
  ['Ticket office',10,18,'Inspect',90,'ticket','Check the ticket'],
  ['Fog station',30,86,'Call',108,'horn','Answer the horn'],
  ['Tide gauge',53,25,'Adjust',94,'tide','Lower the water'],
  ['Mail crane',54,84,'Lift',88,'winch','Raise the mailbag'],
  ['Flag mast',76,18,'Signal',108,'flags','Raise the flags'],
  ['Lifeboat',100,88,'Search',78,'boat','Search the lifeboat'],
  ['Lens works',122,21,'Aim',106,'lens','Focus the lens'],
  ['Buoy field',146,90,'Pilot',76,'buoys','Trace the channel'],
  ['Watch light',153,21,'Send',139,'signal','Send the signal']
 ].map(([name,x,y,action,roof,page,goal],n)=>({...site('straitStop'+n,name,x,y,action,roof),n,page,goal}));
 const boards={straitStop3:0,straitStop4:1,straitStop7:2};
 const galley=site('straitGalley','Warm galley',80,87,'Rest',86);
 const lookout=site('straitVista','Harbour view',168,25,'Look',66);
 const rivals=[
  ['Purser Ada',10,82,'nova','I punched that ticket an hour ago.'],
  ['Diver Keel',29,18,'sailor','The bell is louder under the pier.'],
  ['Rigger Faye',48,68,'pippa','That mailbag weighs more than a boat.'],
  ['Lookout Will',81,32,'rowan','The flags are flying against the wind.'],
  ['Skipper Pia',101,19,'mira','The ferry left a wake on both sides.'],
  ['Keeper Hugo',127,91,'flint','The glass is fine. Look at the reflection.'],
  ['Pilot Sera',147,38,'sora','I saw my own boat coming towards me.'],
  ['Ferryman Otto',168,81,'sailor','I can still hear the passengers singing.']
 ].map(([name,x,y,skin,line],zone)=>({name,x,y,skin,line,zone,key:straitStops.crews[zone],
  kind:'strait_'+straitStops.crews[zone],type:'person',action:'Battle',strait:true}));
 const caches=[
  ['Torn Stub',4,22],['Coil of Rope',14,72],['Low Wharf',5,95],
  ['Gull Rock',22,30],['Signal Box',37,12],['Bell Chain',36,98],
  ['Gantry',45,15],['Silt Bank',61,39],['Cargo Hook',46,96],
  ['High Watch',85,12],['Sail Loft',71,72],['Pantry',86,97],
  ['Bowline',95,32],['Spindrift',109,13],['Broken Oar',108,79],
  ['Glass Dust',132,15],['Pilot Steps',118,73],['Anchor Ring',133,98],
  ['Lamplight',143,14],['Bell Buoy',157,68],['Blue Channel',155,99],
  ['Last Light',172,13],['Outer Pier',165,40],['Star Wake',171,95]
 ].map(([name,x,y],n)=>({...site('straitToken'+n,name,x,y,'Collect',24),n,zone:Math.floor(n/3)}));
 const found=o=>state().found.includes(o.n);
 const won=o=>state().rivals.includes(o.key);
 const marked=o=>found(o)||won(rivals[o.zone]);
 const kits=()=>state().found.length-state().used;
 const people=()=>rivals;
 const objects=()=>[...rivals,...straitTracks,...stops.slice(0,state().step+1),galley,lookout,...caches.filter(o=>!found(o))];
 function setNames(){for(const a of rivals)names[a.kind]=a.name}
 const locked=n=>n>=roadWins(9)&&state().step<straitStops.required[n];
 const tracing=()=>roadWins(9)===7?state().step>0&&state().step<9:locked(roadWins(9));
 const goal=()=>({target:stops[state().step].kind,title:stops[state().step].goal});
 const show=(page,data={})=>openPanel('straitCard',{page,started:now,beam:state().beam,...data});
 const arrive=()=>show('arrival');
 const follow=()=>go(roadGoal().target);
 const entry=(n,replay=false)=>show('entry',{n,replay});
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  if(rivals.includes(o))return show('duel',{rival:o});
  if(o===galley)return show('rest');
  if(o===lookout)return show('vista',{docked:!!progress.dusk?.lit});
  if(stops[o.n]===o){
   if(o.n<state().step)return entry(o.n);
   if(o.n!==state().step)return follow();
   const index=boards[o.kind];
   if(index!==undefined)return beaconChallenge(index,()=>{
    if(!here()||o.n!==state().step||o.x>=nextGate())return;
    state().step++;sound('glass');entry(o.n)
   });
   return show(o.page,{n:o.n,notes:[],level:5,dir:0,checked:0,flashes:[],last:-1,wrong:false})
  }
  if(caches[o.n]!==o||found(o))return;
  state().found.push(o.n);remember(true);sound('glass');show('find',{cache:o});
  sayLive(o.name+'. Ferry token and field kit collected.')
 }
 const west=()=>progress.fen?.plant==='fen';
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='straitCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=state(),stop=stops[p.step];
  if(!stop||d.n!==p.step||d.page!==stop.page||stop.x>=nextGate())return;
  d.moved=now;d.last=i;d.wrong=false;sound('small');
  switch(d.page){
   case 'ticket':
    if(i!==1){d.wrong=true;return}
    break;
   case 'horn':
    if(i===2){d.notes=[];return}
    d.notes.push(i);
    if(d.notes.length<4)return;
    if(d.notes.join('')!=='0111'){d.wrong=true;d.notes=[];return}
    break;
   case 'tide':
    if(i!==1){d.level=clamp(d.level+(i===0?-2:1),0,5);return}
    if(d.level!==2){d.wrong=true;return}
    break;
   case 'boat':
    d.checked|=1<<i;
    if(d.checked!==7)return;
    break;
   case 'lens':
    if(i!==1){d.dir=(d.dir+(i===0?3:1))%4;return}
    if(d.dir!==(west()?3:1)){d.wrong=true;return}
    break;
   case 'signal':
    if(d.flashes.length===2){
     if(i===2){d.flashes=[];return}
     p.beam=i?'blue':'gold';
    }else{
     if(i===2){d.flashes=[];return}
     if(i!==d.flashes.length){d.flashes=[];d.wrong=true;return}
     d.flashes.push(i?3:1);return
    }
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
  storyEncounter('strait:'+a.key,victory=>{
   closePanel();
   if(!victory)return toast(a.name+' will wait. Heal on the Strait map.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!here()||previewMode||!free&&kits()<1)return;
  if(free&&(modal?.page!=='rest'||distance(player,galley)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Galley  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 // The lifeboat can only take the player to a landing already visited on foot.
 function visit(o){
  if(!here()||!caches.includes(o)||!marked(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  closePanel();
  if(state().step<6||!walkable(o.x,o.y))return walkTo(loc(o.x,o.y));
  if(City3.active()&&!reduced&&distance(o,player)>6){
   openPanel('lifeRide',{target:o,from:player.x,started:now});return
  }
  land(o)
 }
 function land(o){
  if(!here()||state().step<6||!caches.includes(o)||!found(o)||o.x>=nextGate()||!walkable(o.x,o.y))return;
  closePanel();place('trail',o.x,o.y,'up');City3.lifeLanding?.();remember(true);sound('small');toast('Lifeboat  ·  '+o.name)
 }
 function paint(c,time){
  const t=reduced?0:time;
  drawStraitLand(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(found(o)||o.x>=nextGate())continue;
   const x=px(o.x),y=py(o.y)-4+Math.round(Math.sin(t/340+o.n)*2);
   const near=marked(o)||distance(player,o)<=4;
   if(near){
    for(const [j,w] of [0,1,1,2,7,6,5,4,3,3,4,4,2].entries()){
     r(x-w-1,y-15+j,2*w+3,2,'#251939');
     if(j!==12)r(x-w,y-15+j,2*w+1,1,j<5?'#fff2a6':j<8?'#ffb743':'#e46a29')
    }
    r(x-1,y-9,3,3,'#8d3f36');r(x-4,y-4,3,2,gold);r(x+2,y-4,3,2,gold)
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
  const view=City3.active()&&!d.replay&&['arrival','entry','ticket','horn','tide','boat','lens','signal','rest','vista'].includes(d.page),vw=Math.min(W-18,460);
  const p=state(),{x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(448,454),l=x+15,S=w-30,small=h<430;
  const top=y+(small?55:74),by=b-(small?53:64),bh=small?40:47,dy=small?19:23;
  const base=by-dy*4-(small?6:11),height=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   // Brief rain at the watch light clears after the reply. Keep it behind the controls.
   if(d.page==='signal'||d.page==='entry'&&d.n===8&&!reduced&&t<1450){
    g.save();g.globalAlpha=d.page==='entry'?1-t/1450:1;
    g.fillStyle='#132d5c51';g.fillRect(0,0,W,H);
    if(!reduced){
     const count=Math.min(190,Math.ceil(W*H/4200));
     g.strokeStyle='#b7f1ff85';g.lineWidth=1.25;g.beginPath();
     for(let i=0;i<count;i++){
      const z=.59+.29*(i%4),y=((i*127.36+t*.53*z)%(H+42))-21,x=(i*211.73+W-y*.23)%W;
      g.moveTo(x,y);g.lineTo(x-2.5*z,y+11*z)
     }
     g.stroke()
    }
    g.restore()
   }
   box(x,y,w,top-y,15,'#101f3af5','#ffb873',1.5);
   box(x,base-3,w,b-base+3,15,'#101f3af5','#ffb873',1.5)
  }
  function head(title,tag){
   text(tag,l,y+18,12,gold,'left',850,S-36);closeButton(x+w-27,y+23);
   text(title,cx,y+(small?40:50),small?18:23,cream,'center',900,S-8)
  }
  function art(kind,title,tag='THE MISSING MINUTE'){
   head(title,tag);
   if(view||height<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,height,10);g.clip();
   drawStraitCard(g,l,top,S,height,t,kind,d);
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
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('strait:'+a.key);
   head(a.name+(win?' defeated':''),'STRAIT RIVALS   /   '+p.rivals.length+' OF 8');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,height-32);
    text(name,u+width/2,top+height-15,13,cream,'center',800,width-9)
   });
   if(win){
    lines('Three token sites marked',a.line,'Each token comes with a healing kit.','Open Finds to follow the marks.');
    action('Show finds',()=>openPanel('map',{tab:2,group:a.zone}))
   }else{
    lines(a.line,won(a)?'Those token sites are on your chart.':'Win to mark three hidden ferry tokens.',
     'Your squad keeps its remaining HP.',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
    action(won(a)?'Rematch':'Battle',engage,'Later')
   }
   return
  }
  const clue='THE MISSING MINUTE   /   '+(d.n+1)+' OF 9';
  const blue=p.beam==='blue';
  switch(d.page){
   case 'arrival':
    art('arrival','The Missing Minute','ROUTE 10   /   BEACON STRAIT');
    lines('A bell rings out in the fog.',
     progress.fen?.heart?.found?.length===24?'Your lighthouse lily flashes in reply.':'One flash, then three. The water goes dark.',
     'Iona drops her bags and starts running.','“That’s the call for a missing ferry!”');
    action('Check the ticket',follow);break;
   case 'ticket':
    art('ticket','The last departure',clue);
    lines('A warm ticket slides out of the slot.','The ferry left one minute before midnight.',
     'Which time should Ada punch?',d.wrong?'Try the last minute of the day.':'Choose a departure time.');
    options(['11:58 pm','11:59 pm','Midnight']);break;
   case 'horn':
    art('horn','Across the fog',clue);
    lines('Repeat the ferry’s call.','One deep note, then three high ones.','Low   ·   High   ·   High   ·   High',
     d.wrong?'No reply. Try again.':d.notes.map(n=>n?'High':'Low').join('  ·  ')||'Sound the horn.');
    options(['Low','High','Clear']);break;
   case 'tide':
    art('tide','The drowned pier',clue);
    lines('Set the tide gauge to level 2.','Drain two marks or fill one.','Water level   ·   '+d.level+' / 5',
     d.wrong?'The brake slips. Set it at level 2.':'Lock the brake at the white line.');
    options(['Drain −2','Lock','Fill +1']);break;
   case 'boat':
    art('boat','An empty lifeboat',clue);
    lines('Search the three parts of the boat.','Iona steadies the bow.',
     ['The rope was untied by hand.','A small boot print, still wet.','The compass points at the lens works.'][d.last]||'A little compass ticks like a clock.',
     'Checked   ·   '+[1,2,4].filter(k=>k&d.checked).length+' / 3');
    options(['Bow','Seat','Compass'],[1,2,4].map(k=>k&d.checked));break;
   case 'lens':
    art('lens','A light from home',clue);
    lines(west()?'Your glass lily shines in the west.':'A bright root reaches from the east.',
     west()?'Turn the lens west and focus.':'Turn the lens east and focus.',
     'Facing   ·   '+['North','East','South','West'][d.dir],
     d.wrong?'Only a reflection. Try another direction.':'A quarter turn with each tap.');
    options(['Turn left','Focus','Turn right']);break;
   case 'signal':
    art('signal','The watch light',clue);
    if(d.flashes.length===2){
     lines('A hand appears at a cabin window.','Choose a light for Marina to follow.',
      'Amber lights the decks. Blue lights the sea.','Your choice will be saved.');
     options(['Amber','Blue','Reset'])
    }else{
     lines('Send the missing ferry’s signal.','One flash, then three.','Iona shields the lens from the rain.',
      d.wrong?'Start with one flash.':d.flashes.length?'One sent. Send three.':'The light is ready.');
     options(['One flash','Three flashes','Reset'])
    }
    break;
   case 'entry':{
    const [title,...copy]=[
     ['Tomorrow’s ticket','Ada checks the date. “Tomorrow?”','A second ticket slides out, still warm.','The date advances. The time stays put.','A horn sounds from the next pier.'],
     ['An answer','The ferry answers twice.','One call rolls across the water.','The other comes up through the planks.','“Look at the tide gauge,” says Iona.'],
     ['Below the tide','The water drains from the old steps.','A red bag swings under the mail crane.','A drop falls from it, hits the water…','…and lands back on the bag.'],
     ['A letter from Nell','“Dad, I’ve saved you a window seat.”','A child has drawn two high flags','and a low one between them.','The postmark reads 11:59.'],
     ['The window seat','The flags snap into place.','For a second you see a girl waving.','Then the fog closes around her.','An empty lifeboat bumps the pier.'],
     ['One minute adrift','The compass ticks sixty times.','The needle jumps back to the start.','“They’re sailing the same minute!”','Use your lifeboat at found tokens.'],
     ['A scratch in the glass','Two fins have left marks on the lens.','Something kept the beam off the rocks.','A row of buoys glows in the water.','Only the odd numbers cast a shadow.'],
     ['A seam in the mist','The last buoy rings. Fog peels back.','The same little girl waves once more.','“Every time she waves, she sees us,”','says Iona. “Let’s wave back.”'],
     blue?['Under the hull','Blue light catches a ribbon of foam.','The wake folds over itself again.','Marina answers from Duskport.','“I can see her. Meet me on the quay!”']:
      ['At the window','An amber light warms the cabin.','The girl holds up a lamp of her own.','Marina answers from Duskport.','“I can see her. Meet me on the quay!”']
    ][d.n];
    art(stops[d.n].page,title,clue);lines(...copy);
    if(d.replay)action('Back to clues',()=>openPanel('map',{tab:3}),'');
    else action(roadGoal().title,follow);
    break
   }
   case 'rest':
    art('rest','The warm galley','BEACON STRAIT   /   REST STOP');
    lines('Soup bubbles on the stove.','Rest here for free as often as you like.',
     'Your whole squad will recover HP.','Field kits left  ·  '+kits());
    action(previewMode?'Keep exploring':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art('find',d.cache.name,'FERRY TOKEN   /   '+p.found.length+' OF 24');
    lines('+1 field kit for your team','Restore squad HP from the Strait map.',
     p.step>=6?'Choose this token in Finds to sail here.':'Search the lifeboat to unlock fast travel.',
     p.found.length===24?'The stars on the tokens line up.':'Each rival crew knows three locations.');
    if(p.found.length===24)action('Line up the stars',()=>show('keepsake'));
    else action('Keep exploring',closePanel,'');
    break;
   case 'keepsake':
    art('keepsake','A sky below the deck','ALL 24 FERRY TOKENS');
    lines('The stars form a boat, upside down.','Iona runs a finger along its keel.',
     '“I drew this once, on the back of a note.”','“Where did I put that green bottle?”');
    action('Back to Finds',()=>openPanel('map',{tab:2}),'');break;
   case 'vista':
    art('vista','The far shore','BEACON STRAIT   /   LOOKOUT');
    lines('Duskport rises out of the mist.',progress.dusk?.lit?'The ferry rests against the eastern quay.':'The hands of the tide clock read 11:59.',
     (roadWins(9)+p.rivals.length)+' / 15 rivals   ·   '+p.found.length+' / 24 tokens',
     p.beam?(blue?'Blue light follows the wake.':'Amber light fills the windows.'):'The harbour lights wink across the water.');
    action('Enter Duskport',()=>go('eastRoad'));break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(9),gate=nextGate(),q=roadGoal(),tab=d.tab||0;
  const wide=W>=500&&H<550,{x,y,w,h,b}=centered(wide?854:452,wide?514:742);
  const l=x+13,S=w-26;
  text('Beacon Strait',l,y+25,21,cream,'left',900,w-172);
  button(x+w-149,y+9,94,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.45:S,maxH=wide?h-93:Math.max(60,h-403);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-84-mh)/2:y+52;
  const left=wide?l+maxW+13:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+48:my+mh+10,dy=Math.min(62,(b-top-7)/7);
  const half=(width-7)/2,tw=(width-15)/4,group=d.group??Math.min(wins,7);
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
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(9));
   pin(lookout,'!');pin(galley,'+');
   for(const o of straitTracks)if(o.x<gate){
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
  if(wide)text((wins+p.rivals.length)+' / 15 rivals   ·   '+p.found.length+' / 24 tokens',l+maxW/2,my+mh+17,13,cream,'center',750,maxW);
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
   line(.2,(wins+p.rivals.length)+' / 15 rivals   ·   '+p.found.length+' / 24 tokens');
   line(.62,'The Missing Minute   ·   '+p.step+' / 9 clues',gold);
   entryButton(2,objectFor('westRoad'),'Glassfen');
   entryButton(3,objectFor('eastRoad'),'Enter Duskport');
   entryButton(4,objectFor('roadNote'),'Chart scrap',progress.roads.notes.includes(9));
   entryButton(5,galley,'Warm galley');
   pair(6,'Ferry journal',()=>{d.tab=3},'sea');entryButton(7,lookout,'Harbour view');
   pair(8,'Wild tracks',()=>{
    const local=straitTracks.filter(o=>o.x<gate);
    go(local.sort((a,b)=>distance(a,player)-distance(b,player))[0].kind)
   },'sea');
   pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===1){
   const east=d.east??wins>=4,offset=east?4:0;
   pair(0,'West  ·  1–4',()=>{d.east=false},east?'subtle':'sea');
   pair(1,'East  ·  5–8',()=>{d.east=true},east?'sea':'subtle');
   for(const [j,a] of roadRivals().slice(offset,offset+4).entries()){
    entryButton(2+j*2,a,(a.n+1)+'  '+routeTrainer(9,a.n).name,a.n<wins)
   }
   for(const [j,a] of rivals.slice(offset,offset+4).entries())entryButton(3+j*2,a,a.name,won(a));
   if(east)entryButton(8,objectFor('eastRoad'),'Enter Duskport')
  }else if(tab===2){
   const a=rivals[group];
   line(.2,p.found.length+' / 24 tokens  ·  '+(p.step>=6?'Lifeboat ready':'Look for sparks'));
   line(.62,won(a)?'Marked by '+a.name:'Beat '+a.name+' for three locations.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+7)%8});
   pair(3,'Pier '+(group+1)+' / 8  ›',()=>{d.group=(group+1)%8});
   for(const [i,o] of caches.filter(o=>o.zone===group).entries()){
    pair(4+i,marked(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),
     !marked(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   entryButton(7,a,a.name,won(a));entryButton(8,galley,'Warm galley');
   pair(9,p.found.length===24?'Star chart':'Stars  '+p.found.length+'/24',()=>show('keepsake'),p.found.length===24?'sea':'off')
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
 return {objects,people,caches,marked,land,setNames,arrive,tracing,goal,locked,meet,choose,key,engage,heal,visit,paint,label,card,map}
})();
