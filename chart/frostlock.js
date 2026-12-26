'use strict';
// Chapter 7 • The Ghost Transmission. An already open cave stays open when
// an older save returns. The listening post can still be visited in full.
const frostlock=(()=>{
 const ice=()=>progress.ice;
 const record=()=>ice().echo??=newIce().echo;
 const pending=()=>ice().met&&!ice().bells.length&&record().step<4;
 const rivals=[
  ['liv','Skater Liv','pass',6,26,'sora','Watch the runner’s edge. I turn on the last beat.'],
  ['bo','Keeper Bo','pass',29,12,'rowan','The chapel bell can shake snow off a rooftop.'],
  ['jem','Driller Jem','glacier',27,24,'anvil','Hear that? Three knocks from under the bridge.'],
  ['nellie','Pilot Nellie','icefall',29,48,'mira','I flew the search when the airship went down.'],
  ['sion','Climber Sion','icefall',25,22,'flint','You can hear your own boots before you step here.'],
  ['inga','Warden Inga','icefall',57,26,'nova','An empty mask rolled past me in the snow.']
 ].map(([key,name,area,x,y,skin,line])=>({key,name,area,x,y,skin,line,kind:'frost_'+key,frost:true}));
 const thing=(area,kind,name,x,y,action='Inspect')=>({area,kind,name,x,y,action,type:'treasure',frost:true});
 const caches=[
  ['pass','Snowman',4,19],['pass','Lantern Row',14,29],['pass','Fir Lane',35,29],
  ['pass','West Bells',6,12],['pass','Clock Steps',18,20],['pass','East Bells',38,12],
  ['glacier','Blue Mirror',3,19],['glacier','South Spires',14,25],['glacier','Quartz Bay',32,21],
  ['icefall','Fox Den',7,53],['icefall','Blue Cairn',20,42],['icefall','Fir Bend',6,33],
  ['icefall','Radio Ridge',13,12],['icefall','Mirror Pool',31,12],['icefall','Frost Veil',50,10],
  ['icefall','Signal Ledge',76,31],['icefall','Steam Arch',55,42],['icefall','Moon Dock',74,55]
 ].map(([area,name,x,y],n)=>({...thing(area,'frostCache'+n,name,x,y,'Search'),n}));
 const lift=thing('pass','basinLift','Icefall Basin',39,26,'Ride');
 const home=thing('icefall','snowLift','Village lift',41,56,'Ride');
 const post=thing('icefall','echoPost','Listening post',14,25,'Tune');
 const falls=thing('icefall','echoFalls','Echo chamber',41,16,'Listen');
 const beacon=thing('icefall','echoBeacon','Beacon tower',69,20,'Send');
 const bath=thing('icefall','echoSpring','Hot spring',66,47,'Rest');
 const stations=[lift,post,falls,beacon],sites=[...stations,home,bath];
 const tasks=['Ride to Icefall Basin','Tune the receiver','Follow the knocks','Reach the beacon','Return to Frostlock'];
 const at=o=>o.area===scene;
 const people=()=>[...(scene==='pass'?snowFolk:[]),...rivals.filter(at)];
 const found=o=>record().found.includes(o.n);
 const beaten=o=>record().rivals.includes(o.key);
 const marked=o=>found(o)||beaten(rivals[Math.floor(o.n/3)]);
 const items=()=>[...sites.filter(at),...caches.filter(o=>at(o)&&!found(o))];
 const kits=()=>record().found.length-record().used;
 const sound=id=>chartHost.coveSound?.(id);
 function restore(s,v){
  const p=s.echo;
  if(!v)return;
  if(s.met&&Number.isInteger(v.step)&&v.step>0&&v.step<=4)p.step=v.step;
  const available=o=>o.area==='pass'||(o.area==='glacier'?s.bells.length===3:p.step>0);
  if(Array.isArray(v.found))p.found=caches.filter(o=>available(o)&&v.found.includes(o.n)).map(o=>o.n);
  if(Array.isArray(v.rivals))p.rivals=rivals.filter(o=>available(o)&&v.rivals.includes(o.key)).map(o=>o.key);
  if(Number.isInteger(v.used))p.used=Math.max(0,Math.min(p.found.length,v.used))
 }
 function goal(){
  const n=record().step;
  return {target:(stations[n]||home).kind,title:tasks[n]}
 }
 function show(page,extra={}){openPanel('frostCard',{page,started:now,wrong:false,index:0,...extra})}
 function next(){go(objective().target)}
 function liftRide(){
  if(scene!=='pass'||!ice().met||modal?.page!=='lift')return;
  if(!record().step)record().step=1;
  enterRegion('icefall',41,53,'up');toast('Icefall Basin  ·  '+goal().title)
 }
 function meet(o){
  if(!inSnow()||!o||!at(o))return;
  const p=record(),n=stations.indexOf(o);
  if(o===lift){
   if(!ice().met)return talk('eira',['The east lift is on standby. Meet me in the lower square for a radio.'],'Meet Eira',()=>go('eira'));
   return show('lift')
  }
  if(o===home){
   enterRegion('pass',38,26,'left');
   toast(p.step<4?'The listening post will keep your place.':'Frostlock Pass  ·  '+objective().title);return
  }
  if(o===bath)return show('spring');
  if(n>0){
   if(n>p.step){toast('First, '+tasks[p.step].toLowerCase()+'.');return next()}
   return show((p.step===n?['','tune','knock','clock']:['','pair','voices','sent'])[n])
  }
  const rival=rivals.find(a=>o.kind===a.kind&&at(a));
  if(rival)return show('duel',{rival});
  if(caches[o.n]!==o||found(o))return;
  p.found.push(o.n);remember(true);sound('glass');show('find',{cache:o});
  sayLive(o.name+'. One field kit added to the Frost map.')
 }
 // The rhythm clues are also printed in full. No audio or timed input required.
 const knocks=[2,0,1];
 function choose(i){
  const d=modal;
  if(d?.type!=='frostCard'||scene!=='icefall'||!Number.isInteger(i)||i<0||i>2)return;
  const p=record(),n=['','tune','knock','clock'].indexOf(d.page);
  if(n<1||p.step!==n)return;
  const answer=n===1?1:n===2?knocks[d.index]:0;
  if(i!==answer){d.wrong=true;d.index=0;return}
  sound('small');d.wrong=false;
  if(n===2&&++d.index<knocks.length)return;
  if(n===3)return show('send');
  p.step++;remember(true);show(n===1?'pair':'voices')
 }
 function send(){
  if(scene!=='icefall'||modal?.type!=='frostCard'||modal.page!=='send'||record().step!==3)return;
  record().step=4;remember(true);sound('glass');show('sent')
 }
 function engage(){
  const d=modal,a=d?.rival;
  if(d?.type!=='frostCard'||d.page!=='duel'||!rivals.includes(a)||!at(a))return;
  storyEncounter('frost:'+a.key,won=>{
   closePanel();
   if(!won)return toast(a.name+' will wait. Heal on the Frost map.');
   if(!beaten(a)){record().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function titan(){
  if(scene==='icevault'&&ice().bridge)show('titan')
 }
 function epilogue(){show('after')}
 function heal(free=false){
  if(!inSnow()||previewMode||(!free&&kits()<=0))return;
  if(free&&(!at(bath)||modal?.page!=='spring'||distance(player,bath)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){record().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Hot spring  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function paint(c,t){
  if(scene==='icefall')drawIcefall(c,t);else snowDetails(c,t);
  const r=pencil(c);
  if(scene==='pass'){
   c.save();c.translate((lift.x-16)*T,(lift.y-14)*T);tramDock(c,t);c.restore()
  }
  for(const o of items()){
   if(!Number.isInteger(o.n))continue;
   const x=px(o.x),y=py(o.y)-4,i=Math.round(2*Math.sin(t/285+o.n));
   if(marked(o)||distance(player,o)<5){
    r(x-6,y,12,2,'#33467566');
    const z=y-8+i;
    for(let j=-5;j<=5;j++){
     const w=5-Math.abs(j);r(x-w-1,z+j,w*2+3,1,'#421c50');
     r(x-w,z+j,w*2+1,1,j<1?'#fff4b4':'#fc9163');r(x,z+j,w+1,1,j<1?'#ffbf56':'#d75367')
    }
    r(x-3,z-2,3,2,'#ffffff')
   }else{
    const a=3+i;r(x-a,y,2*a+1,1,'#934a5e');r(x,y-a,1,2*a+1,'#934a5e');
    r(x-a,y-1,2*a+1,1,'#ffce54');r(x-1,y-a,1,2*a+1,'#fff5bd')
   }
  }
 }
 function label(o,pos,active){
  if(o.n!==undefined&&!marked(o))return false;
  const done=o.key?beaten(o):stations.includes(o)&&record().step>stations.indexOf(o);
  const y=pos.y-(o.key?34:o.n!==undefined?21:o===lift?48:40)*Z;
  if(y>108&&y<H-95&&pos.x>12&&pos.x<W-12){
   const x=clamp(pos.x,63,W-63);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-60,y-16,120,32,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  hit(pos.x-20,y+13,40,Math.max(38,pos.y-y-8),o.name,()=>walkTo(o,o));return true
 }
 function card(d){
  const p=record(),a=d.rival,replay=d.replay;
  const {x,y,w,h,cx,b}=centered(444,424),l=x+16,S=w-32,compact=h<371;
  const top=y+(compact?54:72),by=b-(compact?51:63),bh=compact?39:46;
  const row=compact?19:23,base=by-4*row-(compact?6:10),t=reduced?0:Math.max(0,now-d.started);
  const header='THE GHOST TRANSMISSION   /   II';
  function art(kind,title,tag=header){
   text(tag,l,y+19,12,gold,'left',850,S-36);closeButton(x+w-26,y+23);
   text(title,cx,y+(compact?39:49),compact?18:23,cream,'center',900,S-25);
   const high=base-top-6;
   if(high<10)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawFrostCard(g,l,top,S,high,t,kind);g.restore()
  }
  function lines(...copy){
   for(const [i,line] of copy.entries())text(line,cx,base+row*(i+.5),i===0?16:14,i===0?aqua:i===3?gold:cream,'center',i===0?850:650,S)
  }
  const action=(label,fn)=>button(l,by,S,bh,replay?'Back to recordings':label,replay?()=>openPanel('map',{tab:3}):fn);
  function options(labels){
   const size=(S-14)/3;
   labels.forEach((label,i)=>button(l+i*(size+7),by,size,bh,label,()=>choose(i),'subtle'))
  }
  switch(d.page){
   case 'lift':
    art('listen','The second voice',p.step?'FROSTLOCK   /   EAST LIFT':header);
    if(!p.step||d.replay)lines('Riven  ·  “I said ‘us’ on that call.”','“Who’s out there with me in three days?”','The radio picks up three quiet knocks.','A dish turns high above the village.');
    else lines('Icefall Basin','Ride up to the listening post and frozen falls.','The hot spring lies east of the lift.',p.step===4?'Signal delivered':tasks[p.step]);
    action('Ride the lift',liftRide);break;
   case 'tune':
    art('listen','A voice under the static');
    lines('Each dial plays one knock per mark.','Two quick knocks. A long gap. Then one more.','I    • — • — •       II    • • — — •       III    • — — • •',d.wrong?'Try again. The first two knocks touch.':'Which channel carries the call?');
    options(['Dial I','Dial II','Dial III']);break;
   case 'pair':
    art('listen','Two people on the line');
    lines('Riven  ·  “If anyone can hear this…”','“I should’ve let you answer in the bunker.”','Riven pulls the headphones off. “I know that voice.”','The knocks echo from the frozen falls.');
    action('Follow the knocks',()=>go(falls.kind));break;
   case 'knock':
    art('falls','Under the waterfall');
    lines('Three ice columns answer in turn.','The right one rings first. The middle rings last.',
     'Your echo    '+[0,1,2].map(i=>i<d.index?['Left','Middle','Right'][knocks[i]]:'○').join('   ·   '),
     d.wrong?'The echo faded. Start again on the right.':'Tap the columns in the order they rang.');
    options(['Left','Middle','Right']);break;
   case 'voices':
    art('falls','The other traveller');
    lines('“Riven, the blue lights go over the edge!”','The Masked Seeker gasps. “Riven, hold on.”','“I know why it found us. It follows voices.”','The beacon can send a light instead.');
    action('Climb to the beacon',()=>go(beacon.kind));break;
   case 'clock':
    art('beacon','The broken clock');
    lines('The tower clock runs six hours fast.','The call came from three days ahead.','How many hours forward should the beam go?',d.wrong?'Three days is 72 hours. Subtract six.':'Allow for the six hours already on the clock.');
    options(['+66 h','+72 h','+78 h']);break;
   case 'send':
    art('beacon','A light they can trust');
    lines('Riven  ·  “Remember the red flares?”','Two red flashes. A pause. One more.','In three days, two people will be watching.','Send the rescue pattern down the safe trail.');
    action('Send red flares',send);break;
   case 'sent':
    art('beacon','Two sets of tracks');
    lines('“Red flares! This way. I’ve got you.”','Two sets of footprints appear in the snow.','They turn away from the drop. The radio falls quiet.',ice().decoded?'The Ice Prism catches a final word.':'Far below, Frosttitan knocks three times.');
    action(ice().decoded?'Raise the Ice Prism':'Return to the lift',ice().decoded?epilogue:()=>go(home.kind));break;
   case 'after':
    art('beacon','One last transmission');
    lines('The Ice Prism splits the call in two.','Riven laughs. “We made it. Both of us.”','A mask clatters on a metal deck. A pilot calls out.','“Last flight to Skyreach. All aboard.”');
    action(scene==='icevault'?'See the northern lights':'Return to the lift',()=>scene==='icevault'?openPanel('aurora',{started:now}):go(home.kind));break;
   case 'titan':
    art('titan','Frosttitan','AURORA VAULT   /   GUARDIAN');
    lines(ice().won?'The keeper wants another round.':'Three knocks shake the frozen capsule.',
     'Guard during Whiteout to heal and catch a shard.','Your next damaging hit spends the shard.','Below half health, Whiteout comes more often.');
    action(ice().won?'Rematch Frosttitan':'Battle Frosttitan',()=>lineup('titan'));break;
   case 'spring':
    art('spring','Hot spring','ICEFALL BASIN   /   REST');
    lines('Steam rises through the snow.','Rest here to heal your whole team for free.','You can come back after any battle.','Field kits remaining  ·  '+kits());
    action(previewMode?'Back':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art('find',d.cache.name,'HIDDEN REWARD   /   '+p.found.length+' OF 18');
    lines('You found a sunstone!','Inside the case is a field kit for your team.','Use it from anywhere on the Frost map.',p.found.length===18?'Every sunstone recovered.':'Defeat rivals for more locations.');
    action('Pocket the kit',closePanel);break;
   case 'duel':{
    const plan=chartHost.plan('frost:'+a.key);
    art(a.area==='icefall'?'beacon':a.area==='pass'?'listen':'falls',a.name,'FROSTLOCK   /   RIVAL');
    lines(a.line,'Three opponents',plan.names.join('   ·   '),beaten(a)?'Rematch  ·  Locations already marked':'Win to reveal three sunstones.');
    action((beaten(a)?'Rematch ':'Challenge ')+a.name,engage);break
   }
   case 'win':
    art('beacon',a.name,'FROSTLOCK   /   VICTORY');
    lines('Three locations marked on the Frost map.','Each sunstone holds one team healing kit.',p.rivals.length+' of 6 local rivals defeated.',p.rivals.length===6?'Every cache is marked.':'Search for a golden glint on the ice.');
    action('See sunstones',()=>openPanel('map',{tab:2,group:rivals.indexOf(a)}));break
  }
 }
 // Remote markers lead to the next physical exit. Neither a locked gate
 // nor unfinished travel can be bypassed by tapping a marker.
 function reach(o){
  if(at(o)){
   if(o.n!==undefined&&found(o)){closePanel();return walkTo(o)}
   return go(o.kind)
  }
  if(scene!=='pass')return go({glacier:'snowTown',icevault:'toCaves',icefall:home.kind}[scene]);
  if(o.area==='glacier'&&ice().bells.length<3||!ice().met)return next();
  go(o.area==='glacier'?'cavern':lift.kind)
 }
 const paths={
  pass:['eira','basinLift','westBell','midBell','eastBell','cavern','Frosthorn','Glacierfang','pippa','cableHome','skyDock','escapee'],
  icefall:['echoPost','echoFalls','echoBeacon','echoSpring','snowLift'],
  glacier:['west','east','iceDoor','redScarf','northGate','snowTown'],
  icevault:['titan','toCaves']
 };
 function map(d){
  const p=record(),tab=d.tab||0,q=objective(),wide=W>=510&&H<540;
  const {x,y,w,h,b}=centered(wide?844:448,wide?498:746),l=x+13,S=w-26;
  text('Frost map',l,y+25,21,cream,'left',900,w-174);
  button(x+w-148,y+9,92,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.44:S,maxH=wide?h-69:Math.max(60,h-404);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+50+(h-64-mh)/2:y+53;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+51:my+mh+10,dy=Math.min(68,(b-top-6)/6);
  const half=(width-7)/2,tw=(width-15)/4;
  box(mx-2,my-2,mw+4,mh+4,11,'#153150','#6cdedb',1.5);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
  hit(mx,my,mw,mh,'Walk here',(a,z)=>{
   closePanel();walkTo(loc(Math.floor((a-mx)*world.W/mw),Math.floor((z-my)*world.H/mh)))
  });
  function pin(o,icon,done=false){
   if(!o)return;
   const [u,v]=point(o),r=Math.min(mw/25,10),focus=q.target===o.kind;
   disk(u,v,r,focus?gold:done?aqua:cream,ink,1.6);
   text(done?'✓':icon,u,v,r*1.25,ink,'center',900);
   hit(u-11,v-11,22,22,o.name||names[o.kind]||'Visit',()=>o.frost?reach(o):go(o.kind))
  }
  const local=objects();
  const stops=paths[scene].map(k=>local.find(o=>o.kind===k)).filter(Boolean);
  if(tab===0)for(const [i,o] of stops.entries())pin(o,i+1);
  if(tab===1)for(const a of rivals.filter(at))pin(a,a.name.split(' ')[1][0],beaten(a));
  if(tab===2)for(const o of caches.filter(at))if(marked(o))pin(o,'?',found(o));
  if(tab===3)for(const [i,o] of stations.entries())if(at(o))pin(o,i+1,p.step>i);
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Places','Rivals','Stones','Signal'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-7,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,title,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-7,title,fn,style)
  }
  const line=(n,str,col=aqua)=>text(str,mid,start+n*dy,14,col,'center',750,width);
  if(tab===0){
   const count=Math.ceil(stops.length/8),page=(d.list||0)%count;
   for(const [i,o] of stops.slice(page*8,page*8+8).entries()){
    const name=o.name||names[o.kind]||o.kind;
    pair(i,(page*8+i+1)+'  '+name,()=>go(o.kind),q.target===o.kind?'sea':'subtle')
   }
   if(stops.length<=6){
    line(3.23,areaNames[scene],gold);
    line(3.6,p.found.length+' / 18 sunstones   ·   '+p.rivals.length+' / 6 rivals')
   }
   if(count>1)pair(8,'More places  '+(page+1)+'/'+count,()=>{d.list=(page+1)%count});
   else pair(8,'Follow quest',next,'gold')
  }else if(tab===1){
   line(.23,p.rivals.length+' / 6 local rivals   ·   '+(ice().spar?'Riven beaten':'Riven awaits'));
   line(.62,'An arrow leads to the exit for another area.',cream);
   for(const [i,a] of rivals.entries())pair(2+i,(beaten(a)?'✓  ':!at(a)?'→  ':'')+a.name,()=>reach(a),at(a)?'sea':'subtle');
   pair(8,'Spar with Riven',()=>reach({area:'pass',kind:'snowRiven'}))
  }else if(tab===2){
   const group=d.group??rivals.findIndex(at),j=group<0?2:group,a=rivals[j];
   line(.22,p.found.length+' / 18 sunstones   ·   '+areaNames[a.area]);
   line(.62,beaten(a)?'Marked by '+a.name:'Defeat '+a.name+' for these locations.',cream);
   for(let i=0;i<6;i++){
    const step=(width+5)/6;
    button(left+i*step,start+dy,step-5,dy-7,String(i+1),()=>{d.group=i},i===j?'sea':'subtle')
   }
   for(const [i,o] of caches.slice(3*j,3*j+3).entries()){
    pair(4+i,(found(o)?'✓  ':'')+(marked(o)?o.name:'Hidden '+(o.n+1)),()=>reach(o),!marked(o)?'off':found(o)?'sea':'subtle')
   }
   pair(7,(at(a)?'':'→  ')+a.name,()=>reach(a));
   pair(8,'Next group',()=>{d.group=(j+1)%6})
  }else{
   line(.22,'The Ghost Transmission   ·   '+p.step+' / 4',gold);
   line(.62,p.step===4?'Red flares confirmed. Replay the recordings.':tasks[p.step],cream);
   ['East lift','Two voices','The mask','Red flares'].forEach((label,i)=>{
    const replay=i<p.step;
    pair(2+i,(replay?'▷  ':'')+label,()=>replay?show(['lift','pair','voices','sent'][i],{replay}):reach(stations[i]),i>p.step?'off':i===p.step?'sea':'subtle')
   });
   pair(6,'Final call',()=>show('after',{replay:true}),ice().decoded&&p.step===4?'sea':'off');
   pair(7,scene==='icefall'?'Listening post':'Icefall Basin',()=>reach(at(lift)?lift:post));
   pair(8,'Follow quest',next,'gold')
  }
  pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {restore,people,items,pending,goal,meet,engage,choose,send,paint,label,titan,epilogue,card,map}
})();
