'use strict';
// The world owns local people, jobs and cleared incidents. The host owns the
// collection, validation, combat, purchases and all inventory transactions.
const cafeCast=[
 {kind:'cafeBoard',name:'Quest board',type:'site',x:5,y:8,action:'Read',w:32,h:32},
 {kind:'cafeMedic',name:'Tali · Heal',type:'person',x:8,y:8,action:'Heal',skin:'eira'},
 {kind:'cafeTrader',name:'Pico · Supplies',type:'person',x:12,y:8,action:'Shop',skin:'merchant'},
 {kind:'cafeChef',name:'Chef Saffy',type:'person',x:16,y:8,action:'Talk',skin:'pippa'}
];
for(const o of [lightKeeper,...lodgeCrew,...postCrew,postBox,...postDrops,...lampCast,...cafeCast])names[o.kind]=o.name;
function cafeObjects(){return cafeCast}
function cafeObjective(){
 const {brew,post,trail,read}=cafeState();
 if([brew,post,trail].includes(2))return {target:'cafeBoard',title:'Claim a café kit'};
 if(brew===1)return {target:'cafeChef',title:'Mix tea with Saffy'};
 if(post===1)return {target:'cafeWest',title:'Find Courier Orla'};
 if(read&&shoreLock(shorePath('cafeEast')))return {target:'cafeWest',title:'Back to Brinebell Cove'};
 if(trail===1)return {target:'cafeEast',title:'Wild tracks on R02'};
 if(!read&&!brew&&!post&&!trail)return {target:'cafeBoard',title:'Café side quests'};
 return {target:'cafeEast',title:'To Coral Steps'}
}
function cafeDirectory(){return towns.beach('directory')}
function meetCafe(o){
 if(!onBeachCafe()||!o||!cafeCast.some(p=>p.kind===o.kind))return false;
 towns.beach(o.kind);return true
}
function cafeStamp(key){
 const state=cafeState();
 if(previewMode||state[key]!==1)return false;
 state[key]=2;remember(true);chartHost.coveSound?.('glass');return true
}
function cafeDeliver(){
 talk('brineOrla',['Is that a warm bun? Tali even drew a tiny ferry on the paper. I’ll take my break right here.', 'Take this stamped wrapper back to the café. Tali will know it reached me.'],'Hand over the bun',()=>{
  if(scene==='cove'&&cafeStamp('post'))toast('Delivered  ·  Claim your kit at the café',3200)
 })
}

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
  [[64,44],[70,43],[64,41],[72,45],[72,40]],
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
  leader=memberList().find(m=>m.hp>0);
  globalThis.GenPartners?.refresh?.(squad?.roster)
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
  const body=panel('Wild battles',road?'Route '+road.number+'  ·  '+road.name:districts[i].name);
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
   storyEncounter(id,won=>{
    // Only optional errands advance here. The parent handles team EXP and HP.
    closePanel();
    if(won&&onRoad()&&progress.roads.active===13&&id==='train:14'&&lampStamp('oil')){
     talk('lampShop',['A parcel with Ren’s seal is wedged between two reeds. You shake off the dew and pack it for the walk back to Lantern House.'],'Take the parcel');return
    }
    if(won&&onRoad()&&progress.roads.active===1&&id==='train:2'&&cafeStamp('trail')){
     talk('cafeTrader',['You find a little spice tin between the tracks. A feather sticks out from under its lid. Take it back to Pico at Brinebell Beach Café.'],'Pack the tin');return
    }
    trainingReturn=progress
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
  if(atLodge()&&(kind==='clinic'||kind==='supplies'))return go(kind==='clinic'?'lodgeMedic':'lodgeShop');
  if(atWick()&&(kind==='clinic'||kind==='supplies'))return go(kind==='clinic'?'lampMedic':'lampShop');
  if(onBeachCafe()&&(kind==='clinic'||kind==='supplies'))return go(kind==='clinic'?'cafeMedic':'cafeTrader');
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
 // The desks occupy existing furniture. They never replace the story NPC,
 // move a door, change the collision map or add anything to a save.
 const deskLabels={
  lab:'Research projects',mythicals:'Mythical essence',dex:'BornDex',healing:'Heal my team',
  training:'Training Centre',battles:'Arena',challenges:'Challenges',endgame:'Endgame',online:'Online & clubs',
  breeding:'Hatchery',reserve:'Sanctuary',habitats:'Habitats',market:'Supplies and upgrades · HC and ST',
  outfit:'Try on outfits',seeker:'Seeker profile',rewards:'Reward Centre',
  clubs:'Seeker Clubs',hunt:'Community Hunt',expeditions:'Expeditions',missions:'Missions',
  picnic:'Travel supplies',requests:'Local requests',partner:'Walking companion',squad:'My team'
 };
 const stations={
  lab:[['Research',4,7,'lab','dex'],['Mythicals',10,7,'mythicals']],
  arena:[['Training Centre',2,7,'training'],['Stadium',12,7,'battles','challenges','endgame','online']],
  clinic:[['Hatchery',4,7,'breeding'],['Sanctuary',10,7,'reserve','habitats']],
  shop:[['Market',4,7,'market'],['Clothing shop',10,7,'outfit']],
  postoffice:[['Expeditions',4,8,'expeditions'],['Club HQ',10,8,'clubs','hunt']],
  home:[['At home',4,7,'partner','squad'],['Seeker desk',10,6,'seeker','rewards']],
  cafe:[['Café counter',4,8,'picnic'],['Noticeboard',10,8,'requests','missions']],
  tideLab:[['Research',4,6,'lab','dex'],['Mythicals',10,6,'mythicals']],
  sailLoft:[['Clothing shop',10,6,'outfit']],
  surfClinic:[['Hatchery',4,6,'breeding'],['Sanctuary',10,6,'reserve','habitats']],
  brineMedic:[['Hatchery',4,7,'breeding'],['Sanctuary',10,7,'reserve','habitats']],
  inn:[['Supplies',4,8,'picnic'],['Rest stop',10,8,'healing','squad']],
  lodge:[['Rest stop',4,7,'healing','squad'],['Supplies',10,7,'picnic']]
 };
 for(const [room,rows] of Object.entries(stations)){
  stations[room]=rows.map(([name,x,y,...services],i)=>({
   kind:'desk-'+room+'-'+i,type:'counter',action:'Use',room,x,y,name,services
  }))
 }
 const noDesks=[];
 const counters=()=>previewMode?noDesks:stations[scene]||noDesks;
 function useCounter(desk){
  const here=()=>!chartHost.paused&&counters().includes(desk)&&distance(player,desk)<=1;
  if(!here())return;
  function launch(key){
   if(!here()||!desk.services.includes(key))return;
   if(key==='picnic')return counter(desk.name,areaNames[scene],
    body=>here()&&root.open&&modal?.type==='town'&&body.isConnected,
    body=>action('Done',close,'light',body));
   if(key==='healing')return clinic();
   if(key==='squad')return team();
   close();
   if(key==='partner')return City3.companions();
   if(key==='outfit')return City3.edit();
   if(key==='requests')return fieldMenu.open('requests');
   if(!chartHost.visit(key))toast('Could not open '+deskLabels[key]+'.')
  }
  if(desk.services.length===1)return launch(desk.services[0]);
  const body=panel(desk.name,areaNames[scene]);
  for(const [n,key] of desk.services.entries()){
   action(deskLabels[key],()=>{if(root.open&&body.isConnected)launch(key)},n?'':'primary',body)
  }
  action('Done',close,'light',body)
 }
 // Route each leg with the regular walker. A tap elsewhere cancels the whole
 // trip. Leaving an interior follows its own exit instead of teleporting.
 function walkToDesk(desk){
  if(previewMode||chartHost.paused)return;
  if(scene===desk.room)return walkTo(desk,desk);
  if(region()!==region(desk.room))return toast('Visit '+areaNames[region(desk.room)]+' first.');
  const target=outsideMap()?findObj('building',desk.room):findObj('exit');
  if(target)walkTo(target,target,()=>walkToDesk(desk));
  else toast('Return to town to continue.')
 }
 function services(){
  if(previewMode)return toast('Return to your journey to visit a building.');
  const body=panel('Building guide',areaNames[scene]||districts[area()].name);
  const here=counters();
  function add(desk){
   const row=action(desk.name,()=>{close();walkToDesk(desk)},'request',body);
   node('span',desk.services.map(k=>deskLabels[k]).join('  ·  '),'',row)
  }
  if(here.length){
   node('p','Choose a counter to walk to it.','note',body);
   for(const desk of here)add(desk);
   const host=findObj('person');
   if(host)action(host.kind==='nurse'?'Visit the medic':'Talk to '+(host.name||names[host.kind]||'the host'),()=>{close();walkTo(host,host)},'light',body)
  }else node('p','Pick a service or tap a counter inside a building.','note',body);
  if(atLodge()||atWick()||onBeachCafe())action('Rest stop services',directory,'primary',body);
  else{
   // Genesis lists its Market counter below. Other towns use their local vendor.
   const hasMarket=region()==='city';
   const row=hasMarket?body:node('div',null,'pair',body);
   action('Healing Centre',()=>seek(area(),'clinic'),'primary',row);
   if(!hasMarket)action('Market',()=>seek(area(),'supplies'),'',row)
  }
  for(const {kind,name} of doors()){
   if(kind===scene||!stations[kind])continue;
   node('h3',name,'',body);
   for(const desk of stations[kind])add(desk)
  }
  if(region()!=='city'){
   node('h3','Genesis City','',body);
   node('p','Visit the lab, stadium, clinic, market, post office, café and cottage. You can also use the Seeker menu from here.','note',body);
   action('Travel to Genesis City',()=>{close();travelKnown(0);if(scene==='city')services()},'light',body)
  }
  action('Town directory',directory,'light',body)
 }
 function directory(){
  if(previewMode)return toast('Leave preview to visit town.');
  if(atLodge())return lodge();
  if(atWick())return lantern('directory');
  if(onBeachCafe())return beach('directory');
  refresh();
  const i=area(),d=districts[i],inCove=region()==='cove',body=panel(inCove?'Brinebell Cove':d.name,'Town directory');
  if(!inCove&&scene!==d.areas[0]&&!satellites[scene])node('p','Choosing a destination takes you back to town. Rival victories are saved.','note',body);
  const row=node('div',null,'pair',body);
  action('Healing Centre',()=>seek(i,'clinic'),'primary',row);
  action('Shop',()=>seek(i,'supplies'),'',row);
  action('Building guide',services,'',body);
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
  action('Walk to a service counter',services,'primary',body);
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
   close();
   if(i===0&&window.FirstSignal?.play('fire',battle))return;
   battle()
  },'primary',body);
  action('Check team',()=>team(),'',body);
  function battle(){
   if(progress.field.cleared.includes(i)||districts[i].areas[0]!==scene)return;
   openPanel('incident',{i});
   storyEncounter('escape:'+i,won=>{
    closePanel();
    if(!won)return toast(name+' is still loose. Return when you’re ready.');
    progress.field.cleared.push(i);remember(true);
    if(i===5)return spire.rescued();
    if(i===4)return hollow.rescued();
    if(i===3)fall.rescued();
    else if(i===2)moonScenes.repair();
    else if(i===1)openPanel('tideClear',{started:now});
    else if(i===0){
     const clear=()=>quay.putOut(reports[0][1]);
     if(!window.FirstSignal?.play('rescue',clear))clear()
    }
    else talk('lyra',[reports[i][1]],'Continue')
   })
  }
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
  node('small',(m===leader?'Lead   ·   ':'')+(m.hp?m.hp+' / '+m.max+' HP':'Fainted'),'',right);
  return row
 }
 function healTeam(){
  const saved=chartHost.party('centre');
  if(saved)window.FieldCues?.respond('heal');
  return saved
 }
 function clinic(msg=''){
  refresh();
  const body=panel('Healing Centre',atLodge()?'Skylark Lodge':atWick()?'Lantern House':onBeachCafe()?'Brinebell Beach Café':region()==='cove'?'Brinebell Cove':districts[area()].name);
  node('p',msg||'Restore the HP of your travelling team, including fainted Scanborn. Treatment is free.','',body);
  for(const [j,m] of memberList().entries())member(m,j,body);
  if(!memberList().length)node('p','Choose a team after meeting Dr. Lyra.','note',body);
  else if(memberList().some(m=>m.hp<m.max))action('Heal my team',()=>{
   const saved=healTeam();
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
  const mp=progress.origin.mail;
  if(mp&&postKits(mp)>0&&memberList().some(m=>m.hp<m.max))action('Heal team  ·  Post kit ×'+postKits(mp),()=>{
   if(previewMode||!root.open||!body.isConnected||mp!==progress.origin.mail||postKits(mp)<1)return;
   refresh();
   if(!memberList().some(m=>m.hp<m.max))return team('Team at full health. Your kit is safe.');
   if(!healTeam())return team('Could not heal. Your kit is safe.');
   mp.used++;remember(true);team('Team restored with a post kit.')
  },'primary',body);

  const sk=lodgeState();
  if(lodgeKits(sk)>0&&memberList().some(m=>m.hp<m.max))action('Heal team  ·  Skylark kit ×'+lodgeKits(sk),()=>{
   if(previewMode||!root.open||!body.isConnected||sk!==lodgeState()||lodgeKits(sk)<1)return;
   refresh();
   if(!memberList().some(m=>m.hp<m.max))return team('Team at full health. Your kit is safe.');
   if(!healTeam())return team('Could not heal. Your kit is safe.');
   sk.used++;remember(true);team('Team restored with a Skylark kit.')
  },'primary',body);

  const lp=lampState();
  if(lampKits(lp)>0&&memberList().some(m=>m.hp<m.max))action('Heal team  ·  Lantern kit ×'+lampKits(lp),()=>{
   if(previewMode||!root.open||!body.isConnected||lp!==lampState()||lampKits(lp)<1)return;
   refresh();
   if(!memberList().some(m=>m.hp<m.max))return team('Team at full health. Your kit is safe.');
   if(!healTeam())return team('Could not heal. Your kit is safe.');
   lp.used++;remember(true);team('Team restored with a lantern kit.')
  },'primary',body);

  const cp=cafeState();
  if(cafeKits(cp)>0&&memberList().some(m=>m.hp<m.max))action('Heal team  ·  Café kit ×'+cafeKits(cp),()=>{
   if(previewMode||!root.open||!body.isConnected||cp!==cafeState()||cafeKits(cp)<1)return;
   refresh();
   if(!memberList().some(m=>m.hp<m.max))return team('Team at full health. Your kit is safe.');
   if(!healTeam())return team('Could not heal. Your kit is safe.');
   cp.used++;remember(true);team('Team restored with a café kit.')
  },'primary',body);

  function change(next){
   const saved=chartHost.party('order',next);
   team(saved?'':'Choose up to three available Scanborn, including at most one Mythical.')
  }
  if(cut.here()&&!healthy())msg=roadWins(2)>0?'Rest at the hot springs for free or use a kit on the Cut map.':'Use a kit on the Cut map or return to the reef for healing.';
  node('p',msg||'Your first healthy Scanborn opens each battle. Tide travels independently of your team.',msg?'warning':'note',body);
  for(const [j,m] of memberList().entries()){
   const row=member(m,j,body),tools=node('div',null,'tools',row);
   const others=order.filter(code=>code!==m.code);
   if(j)action('Lead',()=>change([m.code,...others]),'',tools);
   if(j>1)action('Move up',()=>change([order[0],m.code,order[1]]),'',tools);
   if(m.hp&&m.hp<m.max&&squad.potions)action('Potion ×'+squad.potions,()=>team(chartHost.party('potion',m.code)?'Used one potion.':'Could not use potion.'),'',tools);
   if(others.length)action('Remove',()=>change(others),'light',tools)
  }
  const row=node('div',null,'pair',body);
  if(cut.here()&&roadWins(2)>0)action('Hot springs',()=>{close();go('cutSpring')},'primary',row);
  else action('Healing Centre',()=>seek(area(),'clinic'),'primary',row);
  if(cut.here())action('Cut map',()=>{close();openPanel('map')},'',row);
  else action('Town',directory,'',row);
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
// Reuse the town dialog for touch, keyboard focus and hardware Back.
 function counter(title,stop,allowed,footer,note=''){
   const stock=chartHost.party('cafeStock');
   const body=panel(title,stop+'  ·  Honour Coins');
   if(!stock?.items){node('p','Supplies unavailable. Check Save & Recovery.','warning',body);return}
   node('strong',stock.coins+' HC available','',body);
   if(note)node('p',note,'note',body).setAttribute('role','status');
   else node('p','“Need supplies on the road? Win a rival battle for Honour Coins.”','note',body);
   for(const item of stock.items){
    const why=!stock.writable?'Save unavailable':item.owned>=9999?'Bag full':item.price>stock.coins?(item.price-stock.coins)+' HC short':'';
    const b=action('Buy '+item.label+'  ·  '+item.price+' HC',()=>{
     if(!allowed(body)||why)return;
     const result=chartHost.party('cafeBuy',item.id);
     if(result?.ok)chartHost.coveSound?.('small');
     counter(title,stop,allowed,footer,result?.message||'Could not buy supplies. Check Save & Recovery.')
    },'request',body);
    b.disabled=!!why;if(why)b.style.opacity='.72';
    node('span','Owned '+item.owned+(why?'  ·  '+why:'')+'  ·  '+item.desc,'',b)
   }
   footer(body)
  }
 function lodge(where='directory'){
  if(previewMode)return toast('Return to your journey to visit Skylark Lodge.');
  const p=lodgeState(),journey=progress;
  const at=key=>atLodge()&&lodgeCrew.some(o=>o.kind===key&&distance(o,player)<=1);
  const live=b=>b.isConnected&&root.open&&modal?.type==='town'&&!previewMode&&journey===progress&&p===lodgeState();
  const walk=key=>{close();go(key)};
  const jobs=[
   ['chimes','Clear for Takeoff','Pilot Tess','lodgePilot',
    '“The cloud is too thick for hand signals. Will you ring the departure call? My apprentice is waiting in that glider.”',
    'Play the four-note call beside Tess.',
    '“She’s answered! See how she dips a wing? She’s been practising that for weeks.”'],
   ['cable','The Empty Harness','Medic Fia','lodgeMedic',
    '“A cable car stalled above Stop 4. The rescue crew came back with an empty harness. Did the last passenger make it?”',
    'Rescue the cable car at Stop 4. If it’s already safe, check the car again.',
    '“A passenger list! He was on the first car with his little sister. I’ll take both names off the board.”'],
   ['flight','A Parcel of Sky','Trader Pax','lodgeShop',
    '“My daughter asked what a cloud feels like. Take this jar up in a glider and catch me a little piece of sky.”',
    'Visit two sky docks, then ride between them using Rest on the route map.',
    '“There’s a drop on the lid. She’ll be thrilled to hear we live above the rain.”']
  ];
  const status=k=>['New','In progress','Ready to claim','Complete'][p[k]];
  const back=b=>action('Flight board',()=>board(),'light',b);
  function board(note){
   const b=panel('Skylark Lodge','Optional jobs  ·  '+lodgeCount(p)+' / 3 complete');
   node('p',note||'Pick up jobs at the lodge. Claim a healing kit for each job here or in Journal → Side quests.','note',b);
   for(const q of jobs){
    const btn=action(q[1]+'  ·  '+status(q[0]),()=>job(q),'request',b);
    node('span',q[2],'',btn)
   }
   if(atLodge()){
    action('Lodge services',()=>lodge(),'light',b);
    action('Walk to Dawn Ascent',()=>walk('lodgeEast'),'primary',b)
   }else if(climbing()){
    action('Return to Skylark Lodge',()=>walk('westRoad'),'light',b);
    action('Follow the route',()=>walk(roadGoal().target),'primary',b)
   }else if(scene==='wellspring'&&progress.origin.done)action('Walk to Skylark Lodge',()=>walk('ascentGate'),'light',b);
   action('My team  ·  Kits '+lodgeKits(p),()=>team(),'light',b)
  }
  function job(q){
   const [id,title,who,key,intro,task,done]=q,v=p[id],b=panel(title,who+'  ·  '+status(id));
   node('p',v>=2?done:intro,'',b);
   if(v<2)node('strong',task,'',b);
   if(!v&&atLodge())action('Accept job',()=>{
    if(!live(b)||!atLodge()||p[id])return;
    p[id]=1;remember(true);job(q)
   },'primary',b);
   else if(v===2)action('Claim healing kit',()=>{
    if(!live(b)||p[id]!==2)return;
    p[id]=3;remember(true);chartHost.coveSound?.('glass');
    board('Kit added. Use it in My Scanborn or on the Dawn Ascent map.')
   },'primary',b);
   else if(v===3)node('p','Healing kit claimed.','note',b);
   else if(atLodge())action(id==='chimes'?(at(key)?'Ring the chimes':'Walk to Tess'):'Walk to Dawn Ascent',()=>{
    if(!live(b))return;
    if(id==='chimes'&&at(key))chimes([]);else walk(id==='chimes'?key:'lodgeEast')
   },'primary',b);
   else if(climbing()&&v&&id!=='chimes'){
    const d=progress.roads.dawn;
    if(id==='cable'){
     const ready=d.step>=3&&roadWins(14)>=3;
     action(ready?'Walk to Cable house':'Follow the route to Stop 4',()=>walk(ready?'dawnStop3':roadGoal().target),'primary',b)
    }else{
     const open=dawnAscent.halts.find(o=>o.x<nextGate()&&!d.halts.includes(o.n));
     node('p',d.halts.length+' / 10 docks visited. Start the ride beside a dock.','note',b);
     if(open)action('Walk to '+open.name,()=>walk(open.kind),'',b);
     if(d.halts.length>=2){
      const nearby=dawnAscent.halts.find(o=>d.halts.includes(o.n)&&distance(player,o)<=1);
      if(!nearby)action('Walk to the nearest open dock',()=>walk(dawnAscent.halts.filter(o=>d.halts.includes(o.n)).sort((a,b)=>distance(a,player)-distance(b,player))[0].kind),'',b);
      else action('Fly to another dock',()=>{close();openPanel('map',{tab:4})},'primary',b)
     }else if(!open)action('Open the next checkpoint',()=>walk(roadGoal().target),'primary',b)
    }
   }else if(climbing())action('Return to Skylark Lodge',()=>walk('westRoad'),'',b);
   else if(scene==='wellspring'&&progress.origin.done)action('Walk to Skylark Lodge',()=>walk('ascentGate'),'',b);
   else node('p','Visit Skylark Lodge at the west end of Route 15.','note',b);
   back(b)
  }
  function chimes(seq,wrong=false){
   const b=panel('Clear for Takeoff','Departure call  ·  '+seq.length+' / 4');
   node('p','“Start in the middle, then left, then right. Finish where you began.”','',b);
   const bells=['Coral','Gold','Aqua'];
   node('strong',wrong?'A head shakes in the cockpit. Try again.':seq.length?seq.map(i=>bells[i]).join(' · '):'Choose a chime.','',b);
   const rack=node('div',null,'pair',b);
   rack.style.gridTemplateColumns='repeat(3,minmax(0,1fr))';
   bells.forEach((name,i)=>action(name,()=>{
    if(!live(b)||p.chimes!==1||!at('lodgePilot'))return;
    if(i!==[1,0,2,1][seq.length])return chimes([],true);
    if(seq.length<3){chartHost.coveSound?.('small');return chimes([...seq,i])}
    stampLodge('chimes');job(jobs[0])
   },['alert','','primary'][i],rack));
   back(b)
  }
  if(where==='directory'&&atLodge()){
   const b=panel('Skylark Lodge','Route 15  ·  Rest stop'),pair=node('div',null,'pair',b);
   action('Heal team',()=>walk('lodgeMedic'),'primary',pair);
   action('Buy supplies',()=>walk('lodgeShop'),'primary',pair);
   action('Flight board  ·  '+lodgeCount(p)+' / 3 complete',()=>walk('lodgeBoard'),'',b);
   action('Pilot Tess  ·  '+status('chimes'),()=>walk('lodgePilot'),'',b);
   action('The Wellspring',()=>walk('lodgeWest'),'light',b);
   action('Dawn Ascent',()=>walk('lodgeEast'),'primary',b);return
  }
  if(where==='lodgePilot'&&at(where))return job(jobs[0]);
  if(where==='lodgeMedic'&&at(where)){
   refresh();const b=panel('Medic Fia','Skylark Lodge');
   node('p','“The cold takes it out of you up here. I can get the whole team back on their feet.”','',b);
   if(memberList().some(m=>m.hp<m.max))action('Heal my team  ·  Free',()=>{
    if(!live(b)||!at(where))return;
    const ok=healTeam();refresh();clinic(ok?'Everyone is back at full health.':'Could not save treatment. Try again.')
   },'primary',b);
   else node('p','Your team is at full health.','note',b);
   action('Fia’s job  ·  '+status('cable'),()=>job(jobs[1]),'',b);back(b);return
  }
  if(where==='lodgeShop'&&at(where))return counter('Pax’s supplies','Skylark Lodge',b=>live(b)&&at(where),b=>{
   action('Pax’s job  ·  '+status('flight'),()=>job(jobs[2]),'',b);back(b)
  });
  board()
 }
 function lastLight(where='desk',note=''){
  if(!lightActive()||previewMode)return;
  const p=progress.finale,journey=progress;
  const here=()=>scene==='awakening'&&distance(player,lightKeeper)<=1;
  const active=b=>!previewMode&&lightActive()&&journey===progress&&p===progress.finale&&modal?.type==='town'&&root.open&&b.isConnected;
  const walk=()=>{close();navigateLight('awakening','lightKeeper')};
  const back=b=>action('Last Light',()=>lastLight(),'light',b);
  const jobs=b=>action('Luma’s requests  ·  '+p.lights.length+' / 3',()=>lastLight('jobs'),'request',b);
  if(where==='jobs'){
   const b=panel('Luma’s requests','Last Light  ·  '+p.lights.length+' / 3');
   node('p','Find three keepsakes for Luma. Each earns an extra field kit when you show it to her. You keep every find.','note',b);
   for(const q of lightJobs){
    const o=lastKnock.tokens[q.token],complete=p.lights.includes(q.token),found=p.tokens.includes(q.token);
    const button=action((complete?'✓  ':'')+q.title,()=>lastLight(q),'request',b);
    node('span',complete?'Done':found?'Show Luma':q.place,'',button)
   }
   back(b);return
  }
  if(lightJobs.includes(where)){
   const q=where,o=lastKnock.tokens[q.token],complete=p.lights.includes(q.token),found=p.tokens.includes(q.token);
   const b=panel(q.title,'Last Light  ·  '+q.place);
   node('p',complete?q.reply:q.hint,'',b);
   if(complete)node('p','Field kit earned. Use it from the Rest tab on the local map.','note',b);
   else if(!found)action('Look for the '+o.name,()=>{close();navigateLight(o.area,o.kind)},'primary',b);
   else if(!here())action('Return to Luma',walk,'primary',b);
   else action('Show '+o.name+'  ·  +1 field kit',()=>{
    if(!active(b)||!here()||p.lights.includes(q.token)||!p.tokens.includes(q.token))return;
    p.lights.push(q.token);remember(true);chartHost.coveSound?.('glass');lastLight(q)
   },'primary',b);
   jobs(b);back(b);return
  }
  if(where==='shop'&&here())return counter('Luma’s supplies','Last Light',b=>active(b)&&here(),back);
  const b=panel(here()?'Keeper Luma':'Last Light','The Citadel  ·  Sky Vault');
  if(here()){
   refresh();
   if(note)node('p',note,'note',b).setAttribute('role','status');
   else node('p',p.done?'“The bell carried all the way to the pier this morning. Someone rang back.”':p.won?'“For the first time in years I can hear the gulls over the chains.”':p.echoes===4?'“One echo left. Find the Broken Chain and listen for the fourth knock.”':p.echoes<4?'“Two echoes left across the bridge. Listen by the Tide Lens, then find the Broken Chain.”':'“Listen for three knocks. Guard on the fourth. That’s when the chain pulls tight.”','',b);
   if(memberList().some(m=>m.hp<m.max))action('Heal my team  ·  Free',()=>{
    if(!active(b)||!here())return;
    const ok=healTeam();refresh();
    if(ok)chartHost.coveSound?.('glass');
    lastLight('desk',ok?'Your team is back at full health.':'Could not save treatment. Please try again.')
   },'primary',b);
   else if(!note&&memberList().length)node('p','Your team is at full health.','note',b);
   action('Restock supplies',()=>lastLight('shop'),'',b)
  }else{
   node('p','The little stall under the red awning sits just off the bridge. Luma offers free healing and sells supplies for Honour Coins.','',b);
   action('Walk to Keeper Luma',walk,'primary',b)
  }
  jobs(b);
  action(scene==='awakening'?'Cross to the Sky Vault':'Cross to the Citadel',()=>{close();crossLight()},'',b);
  if(!lightGate(finaleGoal().target))action(finaleGoal().title,()=>{close();go(finaleGoal().target)},'light',b)
 }

 function post(where='directory'){
  if(!postActive())return;
  if(previewMode)return toast('Return to your saved journey to use Moonbridge Post.');
  const p=progress.origin.mail,journey=progress;
  const at=o=>scene===(o.area||'wellspring')&&distance(o,player)<=1;
  const active=b=>root.open&&b.isConnected&&modal?.type==='town'&&!previewMode&&postActive()&&journey===progress&&p===progress.origin.mail;
  const walk=key=>{close();walkToPost(key)};
  const follow=q=>{close();springNavigate(q.area,q.kind)};
  const status=q=>p.delivered&q.bit?'Delivered':p.carried&q.bit?'In your bag':'Waiting';
  const jobs=b=>action('Letters  ·  '+postCount(p)+' / 3 delivered',board,'light',b);
  function board(){
   const b=panel('Moonbridge Post','Optional deliveries  ·  '+postCount(p)+' / 3');
   node('p',p.delivered===7?'The box has turned gold. For the first time in years, every letter has found a home.':'Three envelopes washed up when the gate opened. Each delivery earns a kit that heals your team. Track your letters in Journal → Side quests.','note',b);
   for(const q of postDrops){
    const button=action(q.title+'  ·  '+status(q),()=>letter(q),'request',b);
    node('span',q.place,'',button)
   }
   if(!at(postBox))action('Walk to the postbox',()=>walk('postBox'),'',b);
   action('Post services',directory,'light',b)
  }
  function letter(q){
   const b=panel(q.title,q.place+'  ·  '+status(q));
   const read=!!(p.delivered&q.bit),carrying=!!(p.carried&q.bit);
   node('p',read?q.result:q.text,'',b);
   if(read)node('strong','Delivered  ·  Post kit earned','',b);
   else if(!carrying){
    if(at(postBox))action('Take this letter',()=>{
     if(!active(b)||!at(postBox)||p.carried&q.bit)return;
     p.carried|=q.bit;remember(true);chartHost.coveSound?.('small');letter(q)
    },'primary',b);
    else action('Collect at Moonbridge Post',()=>walk('postBox'),'primary',b)
   }else{
    action(at(q)?'Deliver letter':'Walk to '+q.place,()=>at(q)?deliver(q):follow(q),'primary',b)
   }
   jobs(b);
   if(read)action('My team  ·  '+postKits(p)+(postKits(p)===1?' post kit':' post kits'),()=>team(),'light',b)
  }
  function deliver(q,again=false){
   if(!at(q)||!(p.carried&q.bit)||p.delivered&q.bit)return letter(q);
   const b=panel(q.title,q.place);
   node('p',q.clue,'',b);
   if(again)node('p','The seal stays shut. Read the clue and try again.','warning',b);
   q.options.forEach((option,i)=>action(option,()=>{
    if(!active(b)||!at(q)||!(p.carried&q.bit)||p.delivered&q.bit)return;
    if(q.answer!==i)return deliver(q,true);
    p.delivered|=q.bit;remember(true);chartHost.coveSound?.('glass');
    sayLive('Delivered. One post kit earned.');letter(q)
   },'',b));jobs(b)
  }
  function directory(){
   const b=panel('Moonbridge Post','The Wellspring  ·  Rest stop');
   const pair=node('div',null,'pair',b);
   action('Heal team',()=>walk('postEda'),'primary',pair);
   action('Buy supplies',()=>walk('postNeri'),'primary',pair);
   action('Postbox  ·  '+postCount(p)+' / 3 delivered',()=>at(postBox)?board():walk('postBox'),'',b);
   if(p.carried&~p.delivered)action('Check my letters',board,'light',b);
   if(scene==='wellspring')action('Walk into Source Hall',()=>{close();guideSpring()},'light',b);
   else action('Leave Source Hall',()=>{close();guideSpring()},'light',b);
   if(!springPassageHere(originGoal().target))action('Follow story  ·  '+originGoal().title,()=>{close();go(originGoal().target)},'',b)
  }
  if(where==='postEda'&&at(postCrew[0])){
   refresh();const b=panel('Medic Eda','Moonbridge Post');
   node('p','“It’s a long way back to the landings. Sit down for a moment. I can help everyone, even those who fainted.”','',b);
   if(memberList().some(m=>m.hp<m.max))action('Heal my team  ·  Free',()=>{
    if(!active(b)||!at(postCrew[0]))return;
    const ok=healTeam();refresh();
    if(ok)chartHost.coveSound?.('glass');
    const a=panel('Medic Eda','Moonbridge Post');
    node('p',ok?'Your team is back at full health.':'Could not save treatment. Please try again.','',a);
    action('Post services',directory,'',a);action('My team',()=>team(),'light',a)
   },'primary',b);
   else node('p','Your team is at full health.','note',b);
   jobs(b);return
  }
  if(where==='postNeri'&&at(postCrew[1]))return counter('Neri’s supplies','Moonbridge Post',b=>active(b)&&at(postCrew[1]),jobs);
  if(where==='postBox'||where==='board')return board();
  const q=postDrops.find(o=>o.kind===where);
  if(q)return deliver(q);
  directory()
 }
 function lantern(where){
  if(previewMode)return toast('Return to your saved journey to use Lantern House.');
  const p=lampState(),journey=progress,at=key=>atWick()&&lampCast.some(o=>o.kind===key&&distance(o,player)<=1);
  const active=body=>body.isConnected&&root.open&&!previewMode&&journey===progress&&modal?.type==='town';
  const walk=key=>{close();go(key)};
  const jobs=[
   ['signal','A Light to Follow','Keeper Iri','lampKeeper',
    '“The fog took our signal flags. Will you help me hang three lamps so the ferry pilot knows where to turn?”',
    'Put the three signal lamps in order at Iri’s counter.',
    '“Look across the water. Three lights answering ours. The pilot saw you!”'],
   ['light','The Last Match','Medic Uma','lampMedic',
    '“Someone’s been leaving little paw prints in the ash at Pavilion 1. Could you light the night lamp for them?”',
    'Walk east onto Moonpetal Way. Visit Pavilion 1, south of the first landing, to light the wick.',
    '“See the glow? Now even the smallest traveller can find the way back.”'],
   ['oil','A Leaky Parcel','Trader Ren','lampShop',
    '“A wild Scanborn dragged off my parcel. I followed a trail of lamp oil to the shallows, then the prints doubled back.”',
    'Win one wild training battle on Moonpetal Way. Look for tracks north of the first landing.',
    '“The cork’s still in! That shiny trail must have been dew. We’ll have oil all winter.”']
  ];
  const count=jobs.filter(([k])=>p[k]===3).length;
  const status=k=>['New','In progress','Ready to claim','✓ Complete'][p[k]];
  const back=b=>action('View all requests',board,'light',b);
  function board(message=''){
   const b=panel('Lantern House','Optional requests  ·  '+count+' / 3 complete');
   node('p',message||'Each request earns a field kit. Open My Scanborn to use it between battles.','note',b);
   for(const q of jobs){
    const btn=action(q[1]+'  ·  '+status(q[0]),()=>job(q),'request',b);
    node('span',p[q[0]]===1?q[5]:q[2],'',btn)
   }
   if(atWick())action('Moonpetal Way  →',()=>walk('wickEast'),'',b);
   else if(onRoad()&&progress.roads.active===13)action('←  Return to Lantern House',()=>walk('westRoad'),'',b);
   else if(scene==='emberdeep')action('Walk to Lantern House',()=>walk('petalGate'),'',b);
   action('My team  ·  '+lampKits(p)+' kits',()=>team(),'light',b)
  }
  function job(q){
   const [id,title,who,key,intro,task,done]=q,v=p[id],b=panel(title,who+'  ·  '+status(id));
   node('p',v>=2?done:intro,'',b);
   if(v<2)node('strong',task,'',b);
   node('p',v===3?'✓ Field kit claimed':'Reward  ·  One field kit for the whole team','note',b);
   if(v===0||v===2){
    if(at(key)||at('lampBoard'))action(v===0?'Accept request':'Claim field kit',()=>{
     if(!active(b)||p[id]!==v||!at(key)&&!at('lampBoard'))return;
     p[id]++;remember(true);chartHost.coveSound?.('glass');
     if(v===2)return board('Field kit earned  ·  '+lampKits(p)+' in My team');
     job(q)
    },'primary',b);
    else if(atWick())action('Walk to '+who,()=>walk(key),'primary',b);
    else node('p','Visit Lantern House at the west end of Moonpetal Way.','note',b)
   }
   if(v===1){
    if(id==='signal'&&at(key))action('Hang the lamps',()=>lamps([]),'primary',b);
    else if(atWick())action(id==='signal'?'Find Keeper Iri':'Walk to Moonpetal Way',()=>walk(id==='signal'?key:'wickEast'),'primary',b);
    else if(onRoad()&&progress.roads.active===13)action(id==='signal'?'Back to Lantern House':id==='light'?'Find Pavilion 1':'Find wild tracks',()=>walk(id==='signal'?'westRoad':id==='light'?'petalHalt0':'petalWild0'),'primary',b);
    node('p','Follow your requests from Journal → Side quests.','note',b)
   }
   back(b)
  }
  function lamps(order,msg=''){
   const b=panel('A Light to Follow','West to east  ·  '+order.length+' / 3');
   node('p','“Put the moon immediately east of the flame. The leaf hangs west of both.”','',b);
   if(msg)node('p',msg,'warning',b);
   node('strong',order.length?order.join('  →  '):'Choose the western lamp first.','',b);
   for(const item of ['Moon','Leaf','Flame'])if(!order.includes(item))action('Hang '+item,()=>{
    if(!active(b)||!at('lampKeeper')||p.signal!==1)return;
    const set=[...order,item];
    chartHost.coveSound?.('small');
    if(set.length<3)return lamps(set);
    if(set.join()!=='Leaf,Flame,Moon')return lamps([],'No answer from the ferry pilot. Try a different order.');
    lampStamp('signal');job(jobs[0])
   },'',b);
   back(b)
  }
  if(where==='directory'){
   const b=panel('Lantern House','Route 14  ·  Rest stop'),pair=node('div',null,'pair',b);
   action('Heal team',()=>walk('lampMedic'),'primary',pair);
   action('Buy supplies',()=>walk('lampShop'),'primary',pair);
   action('Request board  ·  '+count+' / 3 complete',()=>walk('lampBoard'),'',b);
   action('Keeper Iri  ·  '+status('signal'),()=>walk('lampKeeper'),'',b);
   action('←  Emberdeep',()=>walk('wickWest'),'light',b);
   action('Moonpetal Way  →',()=>walk('wickEast'),'light',b);
   return
  }
  if(where==='lampKeeper'&&at(where))return job(jobs[0]);
  if(where==='lampMedic'&&at(where)){
   refresh();
   const b=panel('Medic Uma','Lantern House');
   node('p','“Come in from the heat. I can treat your whole team, even the ones who fainted.”','',b);
   if(memberList().some(m=>m.hp<m.max))action('Heal my team  ·  Free',()=>{
    if(!active(b)||!at(where))return;
    const ok=healTeam();refresh();clinic(ok?'Everyone is back at full health.':'Could not save treatment. Try again.')
   },'primary',b);
   else node('p','Your team is at full health.','note',b);
   action('Uma’s request  ·  '+status('light'),()=>job(jobs[1]),'',b);back(b);return
  }
  if(where==='lampShop'&&at(where))return counter('Ren’s supplies','Lantern House',b=>active(b)&&at(where),b=>action('Ren’s request  ·  '+status('oil'),()=>job(jobs[2]),'',b));
  board()
 }
 function beach(where){
  if(previewMode)return toast('Return to your saved journey to use the café.');
  const p=cafeState(),atCafe=onBeachCafe(),journey=progress;
  const at=kind=>atCafe&&cafeCast.some(o=>o.kind===kind&&distance(o,player)<=1);
  const atBoard=at('cafeBoard');
  const jobs=[
   {id:'brew',title:'Three Tides Tea',host:'Chef Saffy',npc:'cafeChef',
    intro:'“Grandad wrote his recipe as a riddle. I’ll put the kettle on if you can work it out.”',
    task:'Mix three ingredients with Chef Saffy at the east end of the counter.',
    done:'“That’s it! I’d know that smell anywhere. I’ll put Grandad’s tea back on the menu.”'},
   {id:'post',title:'First Class Breakfast',host:'Medic Tali',npc:'cafeMedic',
    intro:'“Orla’s still on her first delivery run. I baked her a warm bun and she’s forgotten to pick it up again.”',
    task:'Take the bun west to Courier Orla. She walks the road just inside Brinebell Cove’s west gate.',
    done:'“She stamped the wrapper like a letter! That’s how I know she stopped for breakfast.”'},
   {id:'trail',title:'A Trail of Crumbs',host:'Trader Pico',npc:'cafeTrader',
    intro:'“A Gustrel flew off with my tin of spices. I can see crumbs all the way to Coral Steps. Something’s guarding the tin.”',
    task:'Go east to Route 02. Win one wild training battle on Coral Steps. Try the tracks south of Rae or use Battles → Wild battles there.',
    done:'“My spice tin! And a tiny feather stuck in the lid. I’ll keep the windows shut next time.”'}
  ];
  const count=jobs.filter(q=>p[q.id]===3).length;
  const active=body=>body.isConnected&&root.open&&!previewMode&&journey===progress&&modal?.type==='town';
  const navigate=kind=>{close();go(kind)};
  const back=body=>action('Back to requests',board,'light',body);
  const status=q=>['New','In progress','Ready to claim','✓ Complete'][p[q.id]];
  function board(msg=''){
   if(atBoard&&!p.read){p.read=true;remember(true)}
   const body=panel('Beach Café requests','Optional  ·  '+count+' / 3 complete');
   if(msg)node('strong',msg,'',body);
   else node('p','Each request earns a field kit. Use it from My Scanborn to restore your whole squad anywhere between battles.','note',body);
   for(const q of jobs){
    const b=action(q.title+'   ·   '+status(q),()=>job(q),'request',body);
    node('span',p[q.id]===1?q.task:p[q.id]===2?'Return to '+q.host+' or the board for your field kit.':q.host,'',b)
   }
   if(count===3)node('p','Saffy has pinned a little gold spoon beside your name on the board.','note',body);
   else if(atBoard){
    if(shoreLock(shorePath('cafeEast')))action('←  Return to Brinebell Cove',()=>navigate('cafeWest'),'light',body);
    else action('Continue to Coral Steps  →',()=>navigate('cafeEast'),'light',body)
   }
   action('My team  ·  '+cafeKits(p)+' café kits',()=>team(),'',body)
  }
  function job(q){
   const id=q.id,v=p[id],body=panel(q.title,q.host+'  ·  '+status(q));
   node('p',v>=2?q.done:q.intro,'',body);
   if(v<2)node('strong',q.task,'',body);
   node('p',v===3?'✓ Field kit claimed. Open My Scanborn to use it.':'Reward  ·  One field kit for your whole team.','note',body);
   if(v===0||v===2){
    if(atBoard||at(q.npc)){
     action(v===0?'Accept request':'Claim field kit',()=>{
      if(!active(body)||p[id]!==v||!at('cafeBoard')&&!at(q.npc))return;
      p[id]++;remember(true);chartHost.coveSound?.('glass');
      if(v===2)return beach('claimed');
      job(q)
     },'primary',body)
    }else if(atCafe)action('Walk to '+q.host,()=>navigate(q.npc),'primary',body);
    else node('p','Visit the café between Brinebell Cove and Coral Steps to '+(v?'collect your kit.':'accept this request.'),'note',body)
   }
   if(v===1){
    if(atCafe){
     if(id==='brew'&&at(q.npc))action('Brew the tea',()=>recipe([]),'primary',body);
     else action(id==='brew'?'Find Chef Saffy':id==='post'?'West to Brinebell Cove':'East to Coral Steps',()=>navigate(id==='brew'?q.npc:id==='post'?'cafeWest':'cafeEast'),'primary',body)
    }
    if(id==='post'&&scene==='cove')action('Find Courier Orla',()=>navigate('brineOrla'),'primary',body);
    if(id==='trail'&&onRoad()&&progress.roads.active===1)action('Find wild tracks',()=>navigate('stepsWild0'),'primary',body);
    node('p','Track café requests from Journal → Side quests.','note',body)
   }
   back(body)
  }
  function recipe(cup,msg=''){
   const ingredients=['Sea mint','Sun honey','Lime zest'];
   const body=panel('Three Tides Tea','Chef Saffy  ·  '+cup.length+' / 3');
   node('p','“The green leaves go in before the honey. The sharpest taste floats on top. Which goes in next?”','',body);
   if(msg)node('p',msg,'warning',body);
   node('strong',cup.length?cup.join('  +  '):'The cup is empty.','',body);
   for(const item of ['Lime zest','Sea mint','Sun honey']){
    if(cup.includes(item))continue;
    action('Add '+item,()=>{
     if(!active(body)||!at('cafeChef')||p.brew!==1)return;
     if(item!==ingredients[cup.length])return recipe([],'Saffy shakes her head and passes you a clean cup. Try mint first, then honey.');
     if(cup.length===2){cafeStamp('brew');return job(jobs[0])}
     chartHost.coveSound?.('small');recipe([...cup,item])
    },'',body)
   }
   back(body)
  }
  if(where==='directory'){
   if(!atCafe)return board();
   const body=panel('Brinebell Beach Café','Walk to a counter or exit');
   const pair=node('div',null,'pair',body);
   action('Heal team',()=>navigate('cafeMedic'),'primary',pair);
   action('Buy supplies',()=>navigate('cafeTrader'),'primary',pair);
   action('Quest board  ·  '+count+' / 3 complete',()=>navigate('cafeBoard'),'',body);
   action('Chef Saffy  ·  '+status(jobs[0]),()=>navigate('cafeChef'),'',body);
   action('←  Brinebell Cove',()=>navigate('cafeWest'),'light',body);
   action('Coral Steps  →',()=>navigate('cafeEast'),'light',body);
   return
  }
  if(where==='claimed')return board('Field kit earned  ·  '+cafeKits(p)+' in My team');
  if(where==='cafeMedic'&&at(where)){
   refresh();
   const body=panel('Medic Tali','Brinebell Beach Café');
   node('p','“Rest here a moment. I can bring your whole team back to full health, even the ones who fainted.”','',body);
   if(memberList().some(m=>m.hp<m.max))action('Heal my team  ·  Free',()=>{
    if(!active(body)||!at('cafeMedic'))return;
    const saved=healTeam();
    clinic(saved?'Your team is back at full health.':'Could not save treatment. Check Save & Recovery.')
   },'primary',body);
   else node('strong',memberList().length?'Your team is at full health.':'Choose a team first.','',body);
   action('Tali’s request  ·  '+status(jobs[1]),()=>job(jobs[1]),'',body);
   for(const [j,m] of memberList().entries())member(m,j,body);
   action('My team',()=>team(),'light',body);
   return
  }
  if(where==='cafeTrader'&&at(where))return counter('Pico’s supplies','Beach Café',b=>active(b)&&at(where),b=>action('Pico’s request  ·  '+status(jobs[2]),()=>job(jobs[2]),'',b));
  if(where==='cafeChef'&&at(where))return job(jobs[0]);
  board()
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
  const m=leader||memberList()[0],x=W/2,y=H-67,w=Math.min(W-245,121);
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
  services,counters,useCounter,hasCounter:()=>counters().length>0,
  lastLight,lodge,post,lantern,beach,leadRadiant:()=>!!leader?.radiant,positions,meet,shop,clinic,cityGuide,team,train,directory,lead,partnerLabel,refreshAfterBattle,beforeBattle,blockDeparture,portrait,creature,drawLead,drawLocal,label,hud}
})();
