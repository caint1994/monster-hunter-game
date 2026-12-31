'use strict';
// Dawn Ascent · The Fourth Knock. Each relay opens one checkpoint.
// The six sky crews and Riven are entirely optional.
// Only the story board can advance a checkpoint. A replay can earn a
// flag, while a chapter preview continues with no writes or score.
function dawnChallenge(index,replay,complete){
 if(replay)return dawnPuzzles.practice(index);
 if(previewMode)return complete();
 dawnPuzzles.open(index,complete)
}

const ascentTracks=[[9,46],[17,91],[35,49],[44,94],[65,47],[73,93],[93,43],[101,95],[101,13],[95,110],[124,46],[128,96],[149,46],[156,94],[176,46],[185,93],[205,44],[213,95],[234,45],[240,96],[240,13],[234,111],[258,45],[268,94]].map(([x,y],n)=>({
 kind:'ascentWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',dawnWay:true
}));
const dawnAscent=(()=>{
 const here=()=>onRoad()&&progress.roads.active===14;
 const state=()=>progress.roads.dawn,home=()=>progress.kiln.call==='home';
 const sound=id=>chartHost.coveSound?.(id),base=n=>13+n*28;
 const site=(kind,name,x,y,action,roof)=>({kind,name,x,y,action,roof,type:'treasure',dawnWay:true});
 const stops=[
  ['Key cradle','knock','Tap','Answer the Sky Key'],
  ['Storm tower','storm','Connect','Restore Storm tower'],
  ['Roof garden','focus','Focus','Focus the lens'],
  ['Cable house','cable','Haul','Rescue the cable car'],
  ['Falls tower','water','Divert','Restore Falls tower'],
  ['Paper fleet','fold','Sail','Launch the red sail'],
  ['Sound archive','voice','Tune','Find Veyr’s voice'],
  ['Cloud window','glass','Trace','Answer Tideclaw'],
  ['Sun tower','sun','Light','Restore Sun tower'],
  ['Sky span','bridge','Raise','Raise the bridge']
 ].map(([name,page,action,goal],n)=>({...site('dawnStop'+n,name,base(n),28,action,[1,4,8].includes(n)?136:106),n,page,goal}));
 const towers={storm:0,water:1,sun:2};
 const halts=stops.map((o,n)=>({...site('dawnHalt'+n,'Sky dock '+(n+1),o.x-4,roadY(14,o.x)-7,'Rest',76),n}));
 const rivals=[
  ['Glider Lux','mira','You can see stars below the rain.'],
  ['Rigger Kip','flint','I used to race him up those stairs.'],
  ['Forecaster Raine','juno','Listen to the gaps in the wind.'],
  ['Keeper Vale','rowan','The smallest boat made it back first.'],
  ['Diver Orin','sailor','Look at the steam on that window.'],
  ['Navigator Ness','nova','There’s a shadow on the far side.']
 ].map(([name,skin,line],n)=>{
  const zone=dawnZones[n],key=dawnCrew[n];
  return {name,skin,line,zone,key,kind:'dawn_'+key,type:'person',x:base(zone)+1,y:99,action:'Battle',dawnWay:true}
 });
 const riven={name:'Riven',skin:'riven',zone:9,key:'riven',kind:'dawn_riven',type:'person',x:294,y:33,action:'Battle',dawnWay:true};
 const crew=[...rivals,riven];
 const feathers=[
  'Black Kite','Storm Petrel','Thunderhead','Rain Glass','Blue Static','Cloud Finch',
  'Sky Chalk','Paper Star','Lab Sparrow','Red Cord','Snow Gull','Crosswind',
  'Foam Wren','Kingfisher','Water Silk','Waxwing','Rose Sail','Sundrop',
  'Brass Quill','Lark Song','Copper Echo','Little Claw','Mist Wing','Quiet Snow',
  'Solar Wind','Daybreak','Golden Jay','First Flight','White Raven','Homeward',
  'Kestrel','Last Light'
 ].map((name,n)=>{
  const zone=featherZone(n),x=base(zone);
  const [u,v]=n>=30?[x+7,91]:[[x-7,17],[x+7,41],[x-6,110]][n%3];
  return {...site('dawnFeather'+n,name,u,v,'Collect',29),n,zone,guide:rivals.find(a=>a.zone===zone)}
 });
 const found=o=>state().found.includes(o.n),won=o=>o===riven?state().riven:state().rivals.includes(o.key);
 const marked=o=>found(o)||(o.guide?won(o.guide):roadWins(14)>o.zone);
 const kits=()=>state().found.length-state().used+lodgeKits(lodgeState());
 const people=()=>crew;
 const objects=()=>[...crew,...ascentTracks,...stops.slice(0,state().step+1),...halts,...feathers.filter(o=>!found(o))];
 function setNames(){for(const a of crew)names[a.kind]=a.name}
 const locked=n=>n>=roadWins(14)&&state().step<=n;
 const tracing=()=>state().step<10&&state().step<=roadWins(14);
 const goal=()=>({target:stops[state().step].kind,title:stops[state().step].goal});
 const show=(page,data={})=>openPanel('dawnCard',{page,started:now,home:home(),...data});
 const arrive=()=>show('arrival',{n:0});
 const overlook=()=>show('gate');
 const follow=()=>go(roadGoal().target);
 const entry=(n,replay=false)=>show('entry',{n,replay,done:true,lights:[true,true,true],notes:[],last:-1});
 function puzzle(o,replay=false){
  const index=towers[o.page];
  if(index===undefined)return show(o.page,{n:o.n,replay,notes:[],last:-1,wrong:false,level:o.page==='voice'?6:1});
  return dawnChallenge(index,replay,()=>{
   if(!here()||o.n!==state().step||o.x>=nextGate())return;
   state().step++;sound('glass');entry(o.n)
  })
 }
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  if(crew.includes(o))return show('duel',{rival:o});
  if(halts.includes(o)){
   if(!state().halts.includes(o.n)){state().halts.push(o.n);remember(true);sound('small')}
   return show('halt',{halt:o,n:11})
  }
  if(stops[o.n]===o){
   if(o.n<state().step){if(o.n===3)stampLodge('cable');return entry(o.n,true)}
   if(o.n!==state().step)return follow();
   remember(true);return puzzle(o)
  }
  if(feathers[o.n]!==o||found(o))return;
  state().found.push(o.n);remember(true);sound('glass');show('find',{cache:o,n:10});
  sayLive(o.name+'. Wind Feather and field kit collected.')
 }
 function score(d){
  const a=d.home?0:2,b=2-a;
  if(d.page==='knock')return [a,a,a,b];
  if(d.page==='fold')return [a,1,b,1];
  if(d.page==='glass')return [1,a,1,b];
  if(d.page==='bridge')return [0,1,2];
  return []
 }
 const goalLevel=d=>d.page==='voice'?9:d.page==='cable'?4:d.home?3:4;
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='dawnCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=state(),o=stops[d.n];
  if(!o||towers[o.page]!==undefined||d.page!==o.page||o.x>=nextGate()||(d.replay?d.n>=p.step:d.n!==p.step))return;
  d.last=i;d.moved=now;d.wrong=false;sound('small');
  switch(d.page){
   case 'focus':
   case 'cable':
   case 'voice':{
    if(i!==1){
     const delta=i===0?-1:d.page==='cable'?2:1;
     d.level=clamp(d.level+delta,0,d.page==='voice'?12:6);
     return
    }
    if(d.level!==goalLevel(d)){d.wrong=true;return}
    break
   }
   default:{
    const order=score(d);
    if(order[d.notes.length]!==i){d.wrong=true;d.notes=[];return}
    d.notes.push(i);if(d.notes.length<order.length)return
   }
  }
  if(!d.replay){p.step++;if(d.n===3)stampLodge('cable');remember(true)}
  sound('glass');entry(d.n,d.replay)
 }
 function key(k){
  if(!/^[1-3]$/.test(k)||!stops[modal?.n]||modal.page!==stops[modal.n].page)return false;
  choose(Number(k)-1);return true
 }
 function engage(){
  const a=modal?.rival;
  if(!here()||modal?.page!=='duel'||!crew.includes(a)||a.x>=nextGate())return;
  storyEncounter('dawn:'+a.key,victory=>{
   closePanel();
   if(!victory)return regroup(a.zone);
   if(!won(a)){
    if(a===riven)state().riven=true;
    else state().rivals.push(a.key);
    remember(true)
   }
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
  if(!free){if(state().used<state().found.length)state().used++;else lodgeState().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Sky dock  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function travel(n){
  const o=halts[n];
  if(!here()||!o||o.x>=nextGate())return;
  if(!state().halts.includes(n)||!walkable(o.x,o.y))return go(o.kind);
  if(City3.active()&&!reduced&&distance(o,player)>3)return openPanel('ascentGlide',{target:o,x:player.x,z:player.y,started:now});
  land(o)
 }
 function land(o){
  if(!here()||!halts.includes(o)||!state().halts.includes(o.n)||o.x>=nextGate()||!walkable(o.x,o.y))return;
  if(halts.some(from=>from!==o&&state().halts.includes(from.n)&&distance(player,from)<=1))stampLodge('flight');
  closePanel();place('trail',o.x,o.y,'up');City3.ascentLanding?.();remember(true);sound('small');show('halt',{halt:o,n:11})
 }
 function visit(o){
  if(!here()||!feathers.includes(o)||!marked(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  closePanel();walkTo(loc(o.x,o.y))
 }
 function paint(c,time){
  const t=reduced?0:time;
  paintAscent(c,t);
  const r=pencil(c),p=state(),m=c.getTransform(),gate=nextGate();
  const visible=o=>{
   const x=px(o.x)*m.a+m.e,y=py(o.y)*m.d+m.f;
   return x>=-80*m.a&&x<=c.canvas.width+80*m.a&&y>=-40*m.d&&y<=c.canvas.height+160*m.d
  };
  for(const o of stops)if(visible(o))drawDawnSite(c,px(o.x),py(o.y),o.n,t,p.step>o.n);
  for(const o of halts)if(visible(o))drawDawnHalt(c,px(o.x),py(o.y),t,p.halts.includes(o.n));
  for(const o of feathers){
   if(found(o)||o.x>=gate||!visible(o))continue;
   const x=px(o.x),y=py(o.y)-5+Math.round(Math.sin(t/340+o.n)*2);
   const near=marked(o)||distance(player,o)<=4;
   if(near){
    for(let j=0;j<18;j++){
     const u=x-7+Math.floor(j*.74),w=Math.round(5*Math.sin(j*.182));
     r(u-w-1,y-j,2*w+3,2,ink);
     if(j>3&&j!==8)r(u-w,y-j,w+1,1,j<12?'#ffa54a':'#ffe689');
     if(j>3&&j!==12)r(u,y-j,w+1,1,'#79f6ed')
    }
    for(let j=0;j<18;j++)r(x-7+Math.floor(j*.74),y-j,2,1,cream)
   }
   const a=near?y-21:y,w=2+Math.round(Math.sin(t/213+o.n));
   r(x-w,a,2*w+1,1,'#fff797');r(x,a-w,1,2*w+1,cream)
  }
 }
 function label(o,at,active){
  if(o.x>=nextGate())return true;
  if(feathers.includes(o)&&!marked(o)&&distance(player,o)>4)return true;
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
   box(x,y,w,top-y,15,'#171936f5','#ffbf7b',1.5);
   box(x,base-3,w,b-base+3,15,'#171936f5','#ffbf7b',1.5)
  }
  function head(title,tag){
   text(tag,l,y+18,12,gold,'left',850,S-36);closeButton(x+w-27,y+23);
   text(title,cx,y+(small?40:50),small?18:23,cream,'center',900,S-8)
  }
  function art(title,tag='THE FOURTH KNOCK'){
   head(title,tag);
   if(view||height<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,height,10);g.clip();
   drawDawnCard(g,l,top,S,height,t,d.page==='gate'?{...d,page:'entry',n:9,done:true,notes:[]}:d);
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
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('dawn:'+a.key);
   head(a.name+(win?' defeated':''),a===riven?'ONE LAST BATTLE   /   OPTIONAL':'SKY RIVALS   /   '+p.rivals.length+' OF 6');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,height-32);
    text(name,u+width/2,top+height-15,13,cream,'center',800,width-9)
   });
   if(a===riven){
    if(win){
     lines('Riven winds his scarf around the rail.','“So I can find this spot again.','Rematch here when we get back?','Bring '+playerPartner()+'.”');
     action('To the Citadel',()=>go('eastRoad'))
    }else{
     lines(won(a)?'“I’ve been practising. Ready?”':'“Remember our first practice match?”',
      '“I promised Emberfang one more.','No rush. I’ll wait up here.”',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
     action(won(a)?'Rematch':'Challenge Riven',engage,'Later')
    }
   }else if(win){
    lines('Wind Feathers marked on your map',a.line,'Each feather holds a field kit.','Open Finds to follow the marks.');
    action('Show finds',()=>openPanel('map',{tab:2,group:a.zone}))
   }else{
    lines(a.line,won(a)?'Your map has the feather locations.':'Win to reveal the local feathers.',
     'Your squad keeps its remaining HP.',previewMode?'Practice only  ·  No EXP':'Optional battle  ·  Squad EXP');
    action(won(a)?'Rematch':'Challenge '+a.name,engage,'Later')
   }
   return
  }
  const home=d.home,log=()=>openPanel('map',{tab:3});
  if(stops[d.n]?.page===d.page&&towers[d.page]===undefined){
   art(stops[d.n].name,(d.replay?'REPLAY':'THE FOURTH KNOCK')+'   /   '+(d.n+1)+' OF 10');
   const seq=score(d);
   if(seq.length){
    const [title,line,hint,keys]={
     knock:['The key taps the side of its case.','Copy the three knocks on the ferry.',home?'Let the sky answer.':'Let the sea answer.',['Sea','Key','Sky']],
     fold:['One little boat has a red sail.','Tilt its wings to catch the breeze.',home?'Launch from the left bank.':'Launch from the right bank.',['Left','Lift','Right']],
     glass:['A pawprint appears in the mist.','Touch the four prints in order.',home?'Follow the trail from the lab.':'Follow the trail from the ferry.',['Hand','Paw','Key']],
     bridge:['Three towers. One last crossing.','Call each tower in the order','you brought it back to life.',['Storm','Falls','Sun']]
    }[d.page];
    lines(title,line,hint,d.wrong?'Try again  ·  Start with '+keys[seq[0]]:seq.map((k,j)=>j<d.notes.length?'✓':keys[k]).join('  ›  '));
    options(keys);return
   }
   const [title,line,unit,keys]={
    focus:['Two children on the lab roof.',home?'The lens is three clicks out.':'Read the fourth mark from below.','Lens',['−1','Focus','+1']],
    cable:['The car is drifting away.','Catch the rope at platform 4.','Platform',['Down 1','Catch','Up 2']],
    voice:['A child scratched his age in the wax.','“Veyr, age nine.” Tune to that track.','Track',['Back','Play','Next']]
   }[d.page];
   lines(title,line,unit+'   '+d.level+'  /  '+(d.page==='voice'?12:6),
    d.wrong?'Try the mark at '+goalLevel(d):d.level===goalLevel(d)?'Ready  ·  '+keys[1]:'Set the mark to '+goalLevel(d));
   options(keys,[false,d.level===goalLevel(d),false]);return
  }
  switch(d.page){
   case 'arrival':
    art('The Fourth Knock','ROUTE 15   /   DAWN ASCENT');
    lines('Three taps. Then a fourth.','At Pearl Trench it shook the hull.','Here, high above the Wellspring,','the Sky Key knocks in your pocket.');
    action('Follow the sound',follow);break;
   case 'gate':
    art('The Citadel gate','ROUTE 15   /   COMPLETE');
    lines('The Fourth Knock   ·   3 / 3 towers',
     (p.rivals.length+roadWins(14))+' / 16 rivals   ·   '+p.found.length+' / 32 Wind Feathers',
     p.riven?'Riven’s scarf flies above the last rail.':'Riven is waiting for one last battle.',
     'Next chapter   ·   The Final Awakening');
    action('Enter the Citadel',enterCitadel,p.riven?'Rematch':'Meet Riven',()=>go('dawn_riven'));break;
   case 'entry':{
    art(stops[d.n].name,(d.replay?'MEMORY':'THE FOURTH KNOCK')+'   /   '+(d.n+1)+' OF 10');
    lines(...[
     [home?'Lyra calls from the lab.':'Riven calls from the Hollow.','“That sound came down through','three old towers. Light them again.','I’ll listen at this end.”'],
     ['Storm tower  ·  Signal 1 of 3','A flash of lightning. A child’s voice.','“You stay here with the key.','I’ll climb up and knock.”'],
     ['The lens clears. Two children,','one scanner between them. The boy','has scrawled his name on the lens.','Veyr. His knees are both grazed.'],
     ['The car swings back into its cradle.','Inside, someone has tied a rope','low enough for a little paw to reach.',home?'“That knot again,” says Lyra.':'“Grandad taught me that,” says Riven.'],
     ['Falls tower  ·  Signal 2 of 3','Behind the water, the boy is counting.','“Three means I’m ready. Don’t pull','until you hear the fourth.”'],
     ['The sail unfolds above the clouds.','Inside is a drawing of the rescue car.','One big seat and one tiny one.','Someone crossed out the word “one”.'],
     ['Veyr’s voice crackles out of the wax.','“It left without him yesterday.','So we changed the lock. Now it waits','for a paw as well as a hand.”'],
     ['Tideclaw presses the misted glass.','Your palm fits the other print.',home?'In the lab, Lyra hears one clear tap.':'In the Hollow, Riven feels one clear tap.','The Sky Key stirs between you.'],
     ['Sun tower  ·  Signal 3 of 3','The fourth knock comes from the key.','All those years, it was waiting','for two passengers to answer.'],
     ['The sky bridge rises out of the mist.','From the far side, a scarf waves.',home?'“Riven got through!” Lyra laughs.':'“I found a way up!” Riven calls.','“Race you to the last checkpoint.”']
    ][d.n]);
    if(d.replay)action('Replay puzzle',()=>puzzle(stops[d.n],true),'Log',log);
    else action(roadGoal().title,follow);
    break
   }
   case 'regroup':
    art('Rest your squad','DAWN ASCENT   /   '+stops[d.zone].name.toUpperCase());
    lines('Your progress is safe.','The local sky dock offers free healing.',
     'You can also use a kit on the Dawn map.','Field kits left  ·  '+kits());
    action('Go to sky dock '+(d.zone+1),()=>travel(d.zone),'Dawn map',()=>openPanel('map'));break;
   case 'halt':
    art(d.halt.name+'  ·  '+stops[d.halt.n].name,'SKY DOCKS   /   '+p.halts.length+' OF 10');
    lines('Fast travel unlocked','Choose Rest on the Dawn map to return.','Restore your squad here for free.','Field kits left  ·  '+kits());
    action(previewMode?'Explore':'Rest for free',previewMode?closePanel:()=>heal(true),'Travel',()=>openPanel('map',{tab:4}));break;
   case 'find':
    art(d.cache.name,'WIND FEATHER   /   '+p.found.length+' OF 32');
    lines('+1 field kit for your team','Use a kit from the Dawn map.','Local rivals can mark more feathers.',
     p.found.length===32?'A small door opens under the seat.':'Collect all 32 to unlock the last track.');
    if(p.found.length===32)action('Play the last track',()=>show('secret',{n:6}));
    else action('Keep exploring',closePanel,'');
    break;
   case 'secret':
    art('Side B','HIDDEN RECORDING   /   ALL 32 FEATHERS');
    lines('The recorder runs a little longer.','“You can let go now. We’re home.”','A sleepy squeak. Two children laugh.','“All right. One more ride.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}),'');break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(14),gate=nextGate(),q=roadGoal(),tab=d.tab||0;
  const wide=W>=500&&H<550,{x,y,w,h,b}=centered(wide?854:452,wide?514:742);
  const l=x+13,S=w-26;
  text('Dawn Ascent',l,y+25,21,cream,'left',900,w-172);
  button(x+w-149,y+9,94,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.45:S,maxH=wide?h-93:Math.max(60,h-403);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-84-mh)/2:y+52;
  const left=wide?l+maxW+13:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+48:my+mh+10,dy=Math.min(62,(b-top-7)/7);
  const half=(width-7)/2,tw=(width-20)/5,group=d.group??Math.min(wins,9);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  box(mx-2,my-2,mw+4,mh+4,11,'#1d2754','#ffd068',1.7);
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
  if(Number.isFinite(gate)){
   const barrier=mx+gate*mw/world.W;
   g.fillStyle='#100d29a8';g.fillRect(barrier,my,mx+mw-barrier,mh);
   g.fillStyle='#ffd88d';g.fillRect(barrier-1,my,2,mh)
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
   for(const o of ascentTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/44);
    disk(u,v,k,'#192c53','#7dffe3',1.4);disk(u,v+k*.3,k*.34,'#7dffe3');
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,'#7dffe3');
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(14))
  }
  if(tab<=1)for(const a of roadRivals())pin(a,a.n+1,a.n<wins);
  if(tab<=1&&wins===10)pin(riven,'R',p.riven);
  if(tab===1)for(const a of rivals)pin(a,a.name.split(' ')[1][0],won(a));
  if(tab===2)for(const o of feathers)if(marked(o))pin(o,'?',found(o),()=>visit(o));
  if(tab===3)for(const [i,o] of stops.entries())if(i<=p.step)pin(o,i+1,i<p.step,()=>i<p.step?entry(i,true):go(o.kind));
  if(tab===4)for(const o of halts)pin(o,o.n+1,p.halts.includes(o.n),()=>travel(o.n));
  if(tab<2&&tracing())pin(stops[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e63753','#fff',1.8);g.restore();
  const totals=(wins+p.rivals.length)+' / 16 rivals   ·   '+p.found.length+' / 32 feathers';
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
   const lit=[1,4,8].filter(n=>p.step>n).length;
   line(.2,totals);line(.62,'The Fourth Knock   ·   '+lit+' / 3 towers',gold);
   entryButton(2,objectFor('westRoad'),'Skylark Lodge');
   entryButton(3,objectFor('eastRoad'),'Citadel gate');
   entryButton(4,objectFor('roadNote'),'Chart scrap',progress.roads.notes.includes(14));
   entryButton(5,riven,p.riven?'Riven rematch':'Meet Riven',p.riven);
   pair(6,'Wild tracks',()=>{
    const local=ascentTracks.filter(o=>o.x<gate);
    go(local.sort((a,b)=>distance(a,player)-distance(b,player))[0].kind)
   },'sea');
   pair(7,'Fast travel '+p.halts.length+'/10',()=>{d.tab=4},'sea');
   pair(8,'Wind Feathers '+p.found.length+'/32',()=>{d.tab=2});
   pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===1){
   const section=d.section??Math.min(4,Math.floor(wins/2)),offset=section*2;
   pair(0,'‹  Previous',()=>{d.section=(section+4)%5});
   pair(1,'Stops '+(offset+1)+'–'+(offset+2)+'  ›',()=>{d.section=(section+1)%5});
   for(const [j,a] of roadRivals().slice(offset,offset+2).entries()){
    entryButton(2+j*2,a,(a.n+1)+'  '+routeTrainer(14,a.n).name,a.n<wins);
    const alt=rivals.find(x=>x.zone===a.n);
    if(alt)entryButton(3+j*2,alt,alt.name,won(alt));
    else entryButton(3+j*2,halts[a.n],halts[a.n].name,p.halts.includes(a.n))
   }
   pair(6,'Local finds',()=>{d.tab=2;d.group=offset});
   entryButton(7,riven,p.riven?'Rematch Riven':'Meet Riven',p.riven);
   line(4.22,wins+' / 10 checkpoints   ·   '+p.rivals.length+' / 6 sky rivals');
   line(4.65,'Riven waits beyond the last checkpoint.',cream)
  }else if(tab===2){
   const local=feathers.filter(o=>o.zone===group),guide=local[0].guide||roadRivals()[group];
   const who=guide.name||routeTrainer(14,group).name,complete=p.found.length===feathers.length;
   line(.2,p.found.length+' / 32 Wind Feathers   ·   '+stops[group].name);
   line(.62,local.every(marked)?'All locations revealed.':group>wins?'Clear the next checkpoint to explore.':'Beat '+who+' to reveal these feathers.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+9)%10});
   pair(3,'Stop '+(group+1)+' / 10  ›',()=>{d.group=(group+1)%10});
   for(const [i,o] of local.entries()){
    pair(4+i,marked(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),
     !marked(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   entryButton(8,guide,who,guide.key?won(guide):wins>group);
   pair(9,complete?'Last track':'Track '+p.found.length+'/32',()=>show('secret',{n:6}),complete?'sea':'off')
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
  if(tab===0&&!previewMode){
   pair(10,'Jobs  '+lodgeCount(lodgeState())+'/3',()=>{closePanel();towns.lodge('board')},'sea');
   pair(11,q.title,follow,'gold')
  }else button(left,start+5*dy,width,dy-6,q.title,follow)
 }
 return {objects,people,stops,halts,feathers,marked,land,overlook,setNames,arrive,tracing,goal,locked,meet,choose,key,engage,regroup,heal,travel,visit,paint,label,card,map}
})();
