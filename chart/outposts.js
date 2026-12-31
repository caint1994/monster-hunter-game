'use strict';
// The world owns local people, jobs and cleared incidents. The host owns the
// collection, validation, combat, purchases and all inventory transactions.
const towns=(()=>{
 const root=document.getElementById('townPanel');
 const spots=[
  // Centre, shop (Genesis uses its existing Market), residents, escape
  [null,null,[21,22],[25,21],[56,19]],
  [null,null,[13,23],[27,22],[65,22]],
  [null,null,null,null,[41,37]],
  [[10,20],[13,25],[10,29],[14,21],[68,27]],
  [[22,32],[28,32],[20,31],[29,29],[72,31]],
  [[20,31],[26,30],[16,34],[26,26],[72,32]],
  [[19,30],[25,30],[19,33],[25,27],[16,28]],
  [[21,30],[25,31],[21,33],[26,26],[22,24]],
  [[21,31],[25,31],[21,27],[25,27],[29,27]],
  [[22,31],[26,31],[21,28],[28,28],[22,24]],
  [[65,37],[71,37],[63,33],[69,32],[72,34]],
  [[64,46],[72,45],[63,48],[74,47],[67,39]],
  [[64,44],[70,43],[64,41],[72,45],[69,40]],
  [[77,45],[83,44],[75,42],[84,41],[81,40]],
  [[31,49],[37,49],[28,49],[32,45],[39,48]],
  [[33,52],[39,52],[30,52],[34,48],[41,49]]
 ];
 // Secondary town squares share the district's team and quest history.
 const satellites={oldtown:[[39,19],[49,19]]};
 const patrols=[
  ['First watch','My little brother wants to be a Seeker. Show him how to win a battle.'],
  ['Fog patrol','The crews are too nervous to sail in this fog. Lead a practice bout on the pier.'],
  ['Reef sentry','We need a guard for the tide gate. Show me you can hold your ground.'],
  ['A convoy of coal','Our carts have to cross Cinder Cut. Help the road patrol train before we set out.'],
  ['Keep the nursery safe','The gardeners are tending the saplings. Take the next watch for us.'],
  ['Blackout drill','Half the station is dark. Give the apprentices a few battles to practise by torchlight.'],
  ['Avalanche team','I need a Seeker who can work under pressure to escort the rescue crew.'],
  ['Air mail','My satchel is full of letters. Train with the rivals along the delivery routes.'],
  ['The night shift','The night train needs a guard. Can you qualify before it pulls out?'],
  ['Reed runners','Our scouts can hear trouble but can’t see through the reeds. Help them train.'],
  ['Harbour lights','The ferries are running late. Take the long watch while we light the lamps.'],
  ['Flight clearance','Pilots pick their escorts from the road patrol. Show me your record against the rivals.'],
  ['Deep dive','The dive crew needs an experienced Seeker. Let me see how you handle a run of battles.'],
  ['Bell keepers','Our watch changes at the fourth knock. Cover a few shifts while we repair the bell.'],
  ['Across the mirror','I can see two of every fighter in the lake. Give me a few real victories to log.'],
  ['Last ascent','The last supply flight is waiting. Help the route trainers get ready to defend it.']
 ];
 const reports=[
  ['Cindercub burst through a parcel’s barcode. The stalls are burning! Stop it before the fire reaches the ferry.','The fire is out! The stalls are safe and the Tide Museum has reopened. We found a scorched barcode in the ropes.'],
  ['Stormvex burst out of a crate of bell parts. Every flash sends another boat towards the rocks.','The false lights go out. The boats turn back towards the bell.'],
  ['A torn bait label let Reefrazor loose. It’s cutting the nets that protect the tide sluice.','The keeper pulls the last net tight. The sluice is safe.'],
  ['Cragclaw tore out of a barcode on a load of ore. The safety brake is holding, but its claws are caught in the coupling. Battle to free it before the pins give way!','The cart is safe.'],
  ['Blazetail burst out of the seed delivery. The sluice is open. Draw it away from the seedlings while the water rises!','The gardeners stamp out the last sparks and save the seedlings.'],
  ['Gearmantis tore free of a parts label. The coils are off. Draw it out before it cuts through the cables!','The rods hum again. A pulse travels north through the wires.'],
  ['Tremormaw escaped a freight label. One more stomp will bring the snow down on the cable cars.','The slope settles. The stranded passengers wave from the cable car.'],
  ['Airmail is falling out of the sky. Thundermaw tore through a postage barcode and scattered the flock.','The first bird returns with a letter addressed to Pilot Iona.'],
  ['Venomcoil slipped off a luggage tag and into the station. Nobody can reach the points lever.','The platform clears and the tracks slide back into place.'],
  ['Mourveil escaped a bottle label. It’s calling people off the boardwalk in their friends’ voices.','The voices fade. A real bell rings across the marsh.'],
  ['Smokewraith just stepped out of a midnight ferry ticket. Its smoke is hiding the beacon.','The light cuts through the smoke. Three passengers find their way back.'],
  ['Nebuloom fell out of a telescope label. Look up. Those extra stars are steering the pilots in circles.','The false stars blink out. One bright point remains below the horizon.'],
  ['A diving tank lost its barcode. Now Riptalon is tearing through our air hoses.','The divers patch the last leak. The pressure gauge holds steady.'],
  ['Bouldrake rolled out of a cooling valve label. It’s blocking the channel to the bell court.','Water rushes back into the channel. Steam lifts from the stone.'],
  ['Scorpionyx broke out of a sample label and is dripping venom into the spring.','The water clears. The reflection of a chain hangs across the pool.'],
  ['The last barcode is on Lyra’s case. Tempestalon ripped it open and is pulling the anchors out of the sky.','The wind drops. All sixteen signals point to the Sky Vault.']
 ];
 const locals=['Ada','Bram','Cleo','Dara','Elio','Faye','Gus','Hana','Idris','Joss','Kei','Lumi','Milo','Nia','Ori','Paz'];
 const seals=['Sunwake','Sea glass','Pearl','Obsidian','Twinleaf','Copper','Snowdrop','Kite','Iron key','Lily','Lantern','Comet','Shell','First Bell','Moonpetal','Dawn'];
 const roles=['Courier','Lookout','Medic','Scout','Ranger','Guide','Keeper','Pilot'];
 const art=new Map(),native=new Set(['Tideclaw',...species,...fireSpecies,...leafKinds,...sparks,...frostKinds,'Zephyris',...metalKinds,...toxicKinds]);
 const keys=['clinic','supplies','residentA','residentB','escapee'];
 const labels=['Healing Centre','Shop','Talk','Talk','Battle'];
 let squad=null,leader=null;
 function refresh(){
  squad=chartHost.party?.()||null;
  leader=squad?.roster.find(m=>m.code===squad.order[0])
 }
 refresh();
 function lead(){return previewMode?'Tideclaw':leader?.name}
 function partnerLabel(battle=false){
  const m=battle?memberList().find(member=>member.hp>0):leader;
  if(previewMode||!m?.name)return 'your partner';
  return (m.name==='Tideclaw'?'your ':'')+(m.radiant?'Radiant ':'')+m.name
 }
 function memberList(){return squad?.order.map(code=>squad.roster.find(m=>m.code===code)).filter(Boolean)||[]}
 function healthy(){return memberList().some(m=>m.hp>0)}
 function area(){return districtIndex()}
 const foes=[];
 function opponent(i){return foes[i]??=chartHost.plan('escape:'+i).names[0]}
 function npc(i,n){
  const k=(progress.field.seed+i*7+n*5)%locals.length;
  return roles[(k+i)%roles.length]+' '+locals[k]
 }
 let last=null;
 function positions(){
  if(previewMode||!progress.field||onRoad())return [];
  const i=area();
  if(scene!==districts[i].areas[0]&&!satellites[scene])return [];
  const visible=progress.stage>=2&&!progress.field.cleared.includes(i);
  if(last?.field===progress.field&&last.scene===scene&&last.visible===visible)return last.list;
  const list=[];
  for(const [index,spot] of (satellites[scene]||spots[i]).entries()){
   if(!spot||index===4&&!visible)continue;
   const kind=keys[index],name=index===4?opponent(i):index>=2?npc(i,index-2):labels[index];
   list.push({x:spot[0],y:spot[1],kind,name,local:true,index,type:'person',action:index<2?(index?'Shop':'Heal'):labels[index]})
  }
  last={scene,field:progress.field,visible,list};
  return list
 }
 let trainingReturn=null;
 function refreshAfterBattle(){
  refresh();
  const repeat=trainingReturn;
  trainingReturn=null;
  if(previewMode||!progress.stage||modal)return;
  if(squad?.order.length&&!healthy())return team('Your team is down. Visit a Healing Centre or change your team.');
  if(repeat===progress)train(true)
 }
 function beforeBattle(){
  refresh();
  if(previewMode||!squad?.order.length||healthy())return true;
  closePanel();team('No healthy Scanborn. Visit a Healing Centre or change your team.');return false
 }
 // The host dismisses a guardian warning without settling the duel. Release
 // its waiting panel before opening a different one or resuming travel.
 chartHost.onPrepare?.(action=>{
  if(chartHost.paused||previewMode)return;
  closePanel();
  if(action==='train')return train();
  if(action==='team')return team();
  screenEl.focus({preventScroll:true});draw()
 });
 function train(again=false){
  if(previewMode)return toast('Return to your saved story to train.');
  if(progress.stage<2)return toast('Win your first battle with Riven to unlock wild training.');
  if(chartHost.sessionOnly)return toast('Check Save & Recovery before training.');
  refresh();
  if(!healthy())return team('Choose a healthy Scanborn or visit a Healing Centre.');
  // Route levels belong to the crossing, even while travelling backwards.
  const road=onRoad()?crossings[progress.roads.active]:null;
  const i=road?progress.roads.active+1:area();
  const id='train:'+i,plan=chartHost.plan?.(id);
  if(!plan)return toast('Wild training is unavailable here.');
  const body=panel('Wild training',road?'Route '+road.number+'  ·  '+road.name:districts[i].name);
  node('strong','Wild Scanborn  ·  Lv '+plan.level,'',body);
  node('p',plan.pool.slice(0,3).join('  ·  '),'note',body);
  const rare=node('div',null,'member',body);
  imageOf(plan.pool[3],rare);
  const info=node('div',null,'stats',rare);
  node('small','Rare  ·  '+Math.round(plan.rareChance*100)+'% chance','',info);
  node('strong',plan.pool[3]+'  ·  Lv '+plan.rareLevel,'',info);
  node('p','Win for extra EXP.','note',info);
  action(again?'Train again':'Find a wild Scanborn',()=>{
   if(chartHost.paused||!body.isConnected)return;
   close();openPanel('incident',{i});
   storyEncounter(id,()=>{
    // The parent handles battle EXP and HP. A training win never records a
    // sighting, clears an incident or advances a quest.
    closePanel();trainingReturn=progress
   })
  },'primary',body);
  const tools=node('div',null,'pair',body);
  action('Manage squad',()=>team(),'',tools);
  action('Leave',close,'light',tools);
  for(const [j,m] of memberList().entries())member(m,j,body);
  node('p','Train for free as often as you like. Your squad keeps any damage it takes. Scan real barcodes to collect new partners.','note',body)
 }
 function seek(i,kind){
  close();
  if(i===2&&['clinic','supplies'].includes(kind))return moon.service(kind);
  if(i===0&&['clinic','supplies'].includes(kind)){
   if(area()!==0||onRoad())travelKnown(0);
   return quay.service(kind==='clinic'?'clinic':'shop')
  }
  if(satellites[scene]&&area()===i&&['clinic','supplies'].includes(kind))return go(kind);
  if(i===1&&region()==='cove'&&['clinic','supplies'].includes(kind))return brine.service(kind==='clinic'?'brineMedic':'brineMart');
  if(i===1&&['clinic','supplies'].includes(kind))return tidal.service(kind==='clinic'?'surfClinic':'fishMarket');
  if(i===1)tidal.returnToCoast();
  else if(scene!==districts[i].areas[0])travelKnown(i);
  if(scene!==districts[i].areas[0])return;
  go(kind==='supplies'&&i===0?'shop':kind)
 }
 function blockDeparture(i){
  if(previewMode||progress.field.cleared.includes(i))return false;
  seek(i,'escapee');toast('Defeat the escaped '+opponent(i)+' first.');return true
 }
 function task(i,n){
  const id=i*2+n,record=progress.field.jobs[id],who=npc(i,n);
  const info=chartHost.details(),stage=1+Math.floor(i/3);
  const choices=[
   [...patrols[i],'Win '+stage+(stage===1?' battle':' battles')+' after accepting this job',info.wins,stage,true],
   ['Lost labels','Help me catalogue the torn labels before another one breaks.','Discover '+stage*2+' unique barcodes',info.discoveries,stage*2,false],
   ['Chart keeper','I’m piecing together the chart from scraps left along the roads.','Find '+Math.ceil(i/2)+' route chart scrap'+(i>2?'s':''),progress.roads.notes.length,Math.ceil(i/2),false],
   ['Training partners','The new recruits want to meet a trained partner.','Bring a team member at level '+(i+2)+' or above',Math.max(0,...memberList().map(m=>m.level)),i+2,false],
   ['All clear','My neighbours are waiting for the all-clear. Can you stop the local escape?','Defeat escaped '+opponent(i),Number(progress.field.cleared.includes(i)),1,false],
   [...patrols[i],'Beat '+(i*2)+' different route rivals',crossings.reduce((sum,_,j)=>sum+roadWins(j),0),Math.max(1,i*2),false]
  ];
  const count=i===0?0:1+(progress.field.seed+i)%3;
  const [title,brief,goal,value,need,relative]=choices[n===0?(i%4===3?5:0):count||4];
  // Once handed in, keep the meter full even if the qualifying team changes.
  const current=record?.done?need:Math.max(0,(value||0)-(relative?(record?.start??value):0));
  return {id,title,brief,goal,who,need,value,accepted:!!record,done:!!record?.done,current:Math.min(need,current),ready:!!record&&current>=need}
 }
 function status(q){return q.done?'Complete':q.ready?'Report back':q.accepted?q.current+' / '+q.need:'New'}
 function seal(i){return [0,1].every(n=>progress.field.jobs[i*2+n]?.done)}
 function node(tag,txt,cls,parent=root){
  const el=document.createElement(tag);if(cls)el.className=cls;
  if(txt!=null)el.textContent=txt;parent.append(el);return el
 }
 function action(label,fn,cls='',parent=root){
  const b=node('button',label,cls,parent);b.type='button';b.onclick=fn;return b
 }
 // Newer species use individual art directories. Share the host's roster
 // manifest for First Hunt, the team panel and followers, including Radiants.
 function portraitSource(name,radiant){
  return chartHost.portrait?.(name,radiant)||
   (radiant?'../assets/radiant/portraits/'+encodeURIComponent(name.toLowerCase()):'../artwork/roster-v2/'+encodeURIComponent(name))+'.webp'
 }
 function portrait(name,radiant=false){
  const key=radiant?'radiant:'+name:name;
  if(!art.has(key)){
   const img=new Image();img.src=portraitSource(name,radiant);art.set(key,img)
  }
  return art.get(key)
 }
 function imageOf(name,parent,radiant=false){
  const el=node('img',null,'',parent);el.src=portraitSource(name,radiant);el.alt=(radiant?'Radiant ':'')+name
 }
 function close(){
  if(root.open)root.close();
  closePanel();screenEl.focus({preventScroll:true});lastTime=0
 }
 function panel(title,kicker){
  openPanel('town');root.replaceChildren();
  const head=node('header',null,'');
  const left=node('div',null,'',head);
  node('small',kicker,'',left);node('h2',title,'',left);
  action('×',close,'cross',head).setAttribute('aria-label','Close');
  const body=node('div',null,'townBody');
  if(!root.open)root.showModal();
  else head.querySelector('button').focus({preventScroll:true});
  root.scrollTop=0;
  return body
 }
 root.addEventListener('cancel',e=>{e.preventDefault();close()});
 function localJob(i,n){
  const q=task(i,n),body=panel(q.title,q.who+'  ·  '+districts[i].name);
  node('p',q.done?'Thanks, Seeker. Word has already travelled to the next town.':q.brief,'',body);
  node('strong',q.goal,'',body);
  meter(q.current,q.need,body);
  node('p',q.current+' / '+q.need+'  ·  '+status(q),'note',body);
  node('p',seal(i)?seals[i]+' seal earned.':'Complete both local requests for the '+seals[i]+' seal.','',body);
  if(!q.accepted||q.ready&&!q.done)action(q.accepted?'Complete request':'Accept request',()=>{
   const entry=task(i,n);
   if(entry.done||entry.accepted&&!entry.ready)return;
   if(entry.accepted)progress.field.jobs[q.id].done=true;
   else progress.field.jobs[q.id]={start:entry.value||0,done:false};
   remember(true);localJob(i,n)
  },'primary',body);
  if(q.accepted&&!q.done&&!q.ready&&q.goal.startsWith('Defeat escaped')&&progress.stage>=2)action('Find '+opponent(i),()=>seek(i,'escapee'),'primary',body);
  action('Town directory',directory,'',body)
 }
 function directory(){
  if(previewMode)return toast('Leave preview to visit town.');
  refresh();
  const i=area(),d=districts[i],inCove=region()==='cove',body=panel(inCove?'Brinebell Cove':d.name,'Town directory');
  if(!inCove&&scene!==d.areas[0]&&!satellites[scene])node('p','Choosing a destination takes you back to town. Rival victories are saved.','note',body);
  const row=node('div',null,'pair',body);
  action('Healing Centre',()=>seek(i,'clinic'),'primary',row);
  action('Shop',()=>seek(i,'supplies'),'',row);
  if(progress.stage>=2&&!progress.field.cleared.includes(i))action('Find escaped '+opponent(i),()=>seek(i,'escapee'),'alert',body);
  else if(progress.field.cleared.includes(i))node('p','✓  '+opponent(i)+' defeated  ·  District safe','note',body);
  if(roadOpen(i))action('Route '+crossings[i].number+'  ·  '+roadWins(i)+' / '+rivalCount(i)+' rivals',()=>{close();takeRoad(i)},'',body);
  if(i===0){
   action('Explore Genesis City',cityGuide,'',body)
  }else if(i===1)action('Tidal Coast guide',()=>{close();if(region()!=='coast')tidal.returnToCoast();if(region()==='coast')openPanel('map',{tab:1})},'',body);
  if(i===2)action('Reef map and requests',()=>{close();if(region()!=='reef')travelKnown(2);if(region()==='reef')openPanel('map',{tab:2})},'',body);
  if(inCove)action('Brinebell Cove guide',()=>{close();openPanel('map',{tab:2})},'',body);
  node('h3',inCove?'Tidal Coast requests':'Local requests','',body);
  for(const n of [0,1]){
   const q=task(i,n),b=action(q.who+'  ·  '+status(q),()=>seek(i,keys[2+n]),'request',body);
   node('span',q.goal,'',b)
  }
  const badges=districts.map((_,k)=>k).filter(seal);
  node('h3','Town seals   '+badges.length+' / '+districts.length,'',body);
  node('p',badges.length?badges.map(k=>seals[k]).join('  ·  '):'Finish both requests here to earn the '+seals[i]+' seal.','note',body);
  action('My team',()=>team(),'',body)
 }
 function cityGuide(){
  const body=panel('Genesis City','Walking guide');
  const list=node('div',null,'pair',body);
  for(const b of cityBuildings){
   action(b.name,()=>{close();if(onRoad())travelKnown(0);go(b.kind)},'',list)
  }
  action('Harbour',()=>seek(0,'marina'),'',list);
  const stamps=progress.field.stamps;
  node('h3','Harbour stamps   '+stamps.length+' / 4','',body);
  node('p','Each hidden stamp unlocks a permanent shortcut from this guide.','note',body);
  for(const s of quay.stashes){
   if(stamps.includes(s.id))action('Travel to '+s.name,()=>{close();quay.warp(s)},'primary',body);
   else node('p',s.hint,'note',body)
  }
  action('Back to town directory',directory,'',body)
 }
 function escape(i){
  if(i===5&&!spire.isolated())return spire.warn();
  if(i===4&&!hollow.water())return hollow.warn();
  if(i===3&&!progress.fire.fall.brake)return fall.warn();
  const name=opponent(i),body=panel(name,i===1?'False lights  ·  Storm Tower':'Barcode escape  ·  '+districts[i].name);
  imageOf(name,body);node('p',reports[i][0],'',body);
  node('p','Win to clear the area. Only real barcode scans add new Scanborn to your collection.','note',body);
  action('Battle '+name,()=>{
   if(progress.field.cleared.includes(i)||districts[i].areas[0]!==scene)return close();
   close();openPanel('incident',{i});
   storyEncounter('escape:'+i,won=>{
    closePanel();
    if(!won)return toast(name+' is still loose. Return when you’re ready.');
    progress.field.cleared.push(i);remember(true);
    if(i===5)return spire.rescued();
    if(i===4)return hollow.rescued();
    if(i===3)fall.rescued();
    else if(i===2)moonScenes.repair();
    else if(i===1)openPanel('tideClear',{started:now});
    else if(i===0)quay.putOut(reports[0][1]);
    else talk('lyra',[reports[i][1]],'Continue')
   })
  },'primary',body);
  action('Check team',()=>team(),'',body)
 }
 function meter(hp,max,parent){
  const bar=node('div',null,'meter',parent),fill=node('div',null,'',bar);
  fill.style.width=Math.round(100*hp/max)+'%';
  if(hp/max<.3)fill.style.background='#de6346'
 }
 function member(m,index,body){
  const row=node('article',null,'member',body);
  imageOf(m.name,row,m.radiant===true);
  const right=node('div',null,'stats',row);
  node('strong',(m.radiant===true?'Radiant ':'')+m.name+'  ·  Lv '+m.level,'',right);
  meter(m.hp,m.max,right);
  node('small',(index===0?'Lead   ·   ':'')+(m.hp?m.hp+' / '+m.max+' HP':'Fainted'),'',right);
  return row
 }
 function clinic(msg=''){
  refresh();
  const body=panel('Healing Centre',region()==='cove'?'Brinebell Cove':districts[area()].name);
  node('p',msg||'Restore the HP of your travelling team, including fainted Scanborn. Treatment is free.','',body);
  for(const [j,m] of memberList().entries())member(m,j,body);
  if(!memberList().length)node('p','Choose a team after meeting Dr. Lyra.','note',body);
  else if(memberList().some(m=>m.hp<m.max))action('Heal my team',()=>{
   const saved=chartHost.party('centre');
   clinic(saved?'Your team is back at full health.':'Could not save treatment. Check Save & Recovery.')
  },'primary',body);
  else if(!msg)node('p','Everyone is at full health.','note',body);
  action('My team',()=>team(),'',body);
  action('Back to town',()=>{close();if(scene==='moonClinic')return go('moonExit');if(scene==='clinic'||scene==='surfClinic'||scene==='brineMedic')walkTo(findObj('exit'),findObj('exit'))},'',body)
 }
 function team(msg=''){
  if(previewMode)return toast('Leave preview to change your team.');
  refresh();
  const body=panel('My team','Story Mode   ·   '+(squad?.order.length||0)+' / 3');
  if(!squad)return node('p','Your team could not load. Check Save & Recovery.','',body);
  if(!squad.roster.length){
   node('p','Meet Dr. Lyra or bring an available Scanborn out of the Sanctuary.','',body);
   if(progress.stage)action('Open Sanctuary',()=>{close();chartHost.visit('reserve')},'primary',body);
   return
  }
  const order=squad.order;
  function change(next){
   const saved=chartHost.party('order',next);
   team(saved?'':'Choose up to three available Scanborn, including at most one Mythical.')
  }
  node('p',msg||'Your lead follows you alongside Lyra’s guide. Your first healthy Scanborn opens each battle.',msg?'warning':'note',body);
  for(const [j,m] of memberList().entries()){
   const row=member(m,j,body),tools=node('div',null,'tools',row);
   const others=order.filter(code=>code!==m.code);
   if(j)action('Lead',()=>change([m.code,...others]),'',tools);
   if(j>1)action('Move up',()=>change([order[0],m.code,order[1]]),'',tools);
   if(m.hp&&m.hp<m.max&&squad.potions)action('Potion ×'+squad.potions,()=>team(chartHost.party('potion',m.code)?'Used one potion.':'Could not use potion.'),'',tools);
   if(others.length)action('Remove',()=>change(others),'light',tools)
  }
  const row=node('div',null,'pair',body);
  action('Healing Centre',()=>seek(area(),'clinic'),'primary',row);
  action('Town',directory,'',row);
  const bench=squad.roster.filter(m=>!order.includes(m.code));
  if(bench.length){
   node('h3',order.length===3?'Remove a member to swap':'Available Scanborn','',body);
   const list=node('div',null,'bench',body);
   let offset=0;
   const more=()=>{
    const batch=bench.slice(offset,offset+12);offset+=batch.length;
    for(const m of batch){
     const row=member(m,-1,list);
     if(order.length<3)action('Add',()=>change([...order,m.code]),'',row)
    }
    if(offset<bench.length)action('Show more',e=>{e.currentTarget.remove();more()},'',list)
   };
   more()
  }
 }
 function meet(o){
  if(o.index===0)return clinic();
  if(o.index===1)return shop();
  if(o.index===4)return escape(area());
  return localJob(area(),o.index-2)
 }
 function shop(){close();if(!chartHost.visit('market'))toast('Shop unavailable.')}
 // Native walking sprites only depict Standard forms.
 function drawLead(c,x,y,dir,t,walk=0){
  if(!previewMode&&leader)creature(c,{kind:leader.name,x,y,dir,walk},t)
 }
 function creature(c,a,t){
  const name=a.kind;
  const radiant=!a.local&&!previewMode&&leader?.name===name&&leader?.radiant===true;
  if(!radiant&&native.has(name))return actorStamp(c,{...a,kind:name==='Tideclaw'?'tideclaw':name},t);
  const img=portrait(name,radiant);
  if(!img.naturalWidth)return;
  const scale=(a.local?37:27)/Math.max(img.naturalWidth,img.naturalHeight);
  const w=Math.round(scale*img.naturalWidth),h=Math.round(scale*img.naturalHeight);
  c.save();c.translate(Math.round(a.x),Math.round(a.y));if(a.dir==='right')c.scale(-1,1);
  c.fillStyle='#16264663';c.fillRect(-9,-3,18,3);
  c.imageSmoothingEnabled=true;c.drawImage(img,-Math.round(w/2),-h-(a.walk&&!reduced?2:0),w,h);c.restore()
 }
 function drawLocal(c,a,t){
  if(a.index===4){
   if(scene==='spire')return spire.beast(c,a,t);
   if(scene==='wood')return paintCutBeast(c,a.x,a.y,t);
   if(scene==='ember')return fall.beast(c,a,t);
   if(scene==='reef')return moonScenes.beast(c,a,t);
   if(scene==='coast')return tidal.drawStormvex(c,a,t);
   const r=pencil(c);
   for(let j=0;j<11;j++)r(a.x-16+j*3,a.y-4+(j%3),j%2?2:1,5,'#ff503b');
   return creature(c,{...a,kind:a.name,dir:'left'},t)
  }
  if(a.index>1)return drawActor(c,['merchant','neighbour','sailor','riven'][(area()+a.index+progress.field.seed)%4],a.x,a.y,'down',0,t);
  const r=pencil(c),x=a.x,y=a.y,edge='#212b48',shop=a.index===1,bright=shop?'#ffbf43':'#55e1ce',shade=shop?'#cd572d':'#0f8c88';
  const block=(u,v,w,h,color)=>r(x+u,y+v,w,h,color);
  block(-16,-3,32,4,'#21203960');block(-14,-22,28,21,edge);block(-12,-20,24,17,'#ffe8ad');
  block(-10,-13,20,11,shade);block(-8,-12,16,10,edge);block(-7,-11,14,8,'#6292a9');
  block(-1,-11,2,9,edge);block(-9,-2,18,2,'#fff5c5');
  for(let j=0;j<6;j++){
   block(-11-j,-29+2*j,22+j*2,4,edge);block(-10-j,-28+2*j,20+j*2,2,j<4?bright:shade)
  }
  block(-16,-17,32,4,edge);
  for(let k=0;k<6;k++)block(-15+k*5,-18,5,4,shop&&k%2?'#fff4cf':bright);
  block(-7,-32,14,14,edge);block(-6,-31,12,12,'#fff9d5');
  if(shop){block(-4,-26,8,5,shade);block(-2,-29,4,3,shade);block(-1,-28,2,2,'#fff9d5')}
  else{block(-2,-30,4,10,shade);block(-5,-27,10,4,shade)}
 }
 function label(o,p,active){
  if(scene==='spire'&&o.index===4)return spire.label(o,p,active);
  if(scene==='wood'&&o.index===4)return hollow.label(o,p,active);
  const isJob=o.index===2||o.index===3,job=isJob?progress.field.jobs[area()*2+o.index-2]:null;
  const txt=isJob?(job?.done?'✓':job?'…':'!'):o.index===4?'Escape':o.index===0?'Heal':'Shop';
  const y=p.y-(isJob?26:38)*Z-7;
  if(y<75||y>H-12)return;
  if(isJob){
   disk(p.x,y,11,job?.done?aqua:gold,ink,2);text(txt,p.x,y,15,ink,'center',900)
  }else sign(p.x,y,txt,o.index===4);
  if(active)drawPointer(p.x,y-23);
  hit(p.x-24,y-18,48,36,txt,()=>walkTo(o,o))
 }
 function hud(){
  if(previewMode||!progress.stage||H<445||W<310)return;
  const m=memberList()[0],x=W/2,y=H-67,w=Math.min(W-245,121);
  if(!m||w<72)return;
  box(x-w/2,y-18,w,47,10,'#12243bf5','#95bbba',1.5);
  text('TEAM  ·  '+squad.order.length,x,y-6,11,cream,'center',800,w-12);
  box(x-w/2+9,y+4,w-18,5,2,'#50637b');
  if(m.hp)box(x-w/2+9,y+4,(w-18)*m.hp/m.max,5,2,m.hp>m.max*.3?aqua:'#ff8970');
  text(m.hp?m.hp+' / '+m.max+' HP':'Fainted',x,y+18,11,m.hp?aqua:'#ff9477','center',800,w-6);
  hit(x-w/2,y-18,w,47,'My team',()=>team())
 }
 return {
  jobs:()=>{refresh();return [0,1].map(n=>{const q=task(area(),n);return {n,q,status:status(q)}})},
  directJob:n=>seek(area(),keys[2+n]),
  positions,meet,shop,clinic,cityGuide,team,train,directory,lead,partnerLabel,refreshAfterBattle,beforeBattle,blockDeparture,portrait,creature,drawLead,drawLocal,label,hud}
})();
