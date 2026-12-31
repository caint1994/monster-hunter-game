'use strict';
// Moonwake Reef. The two old Seeker keys and the guardian's crest remain
// the story milestones. The other four challengers guard optional rewards.
const reefTracks=[[19,39],[31,27],[64,35],[46,48]].map(([x,y],n)=>({
 kind:'reefWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',shoal:n===3
}));
const visibleTracks=()=>progress.low?reefTracks:reefTracks.slice(0,3);
const moon=(()=>{
 const doors=[
  ['moonClinic','Healing Centre',13,30],['moonMart','Reef Shop',23,30],
  ['moonHome','Netmaker’s cottage',7,20],['moonLab','Research Lab',19,17],
  ['moonCave','Crystal Caverns',60,12]
 ].map(([kind,name,x,y])=>({kind,name,x,y,w:86,h:63}));
 const rivals=[
  ['aya','Angler Aya','mira',31,39,'I learned to read a current from the way a fishing line bends. Let’s see how well you can read my team.'],
  ['ivo','Diver Ivo','sailor',67,44,'I train below the east falls. No room for hesitation when you’ve got one breath left.'],
  ['lux','Warden Lux','eira',39,49,'I guard the western stone. Win a match and you can read what the sea covered up.'],
  ['sol','Warden Solan','rowan',51,49,'The eastern stone remembers an evacuation. Show me you can protect your partners.']
 ].map(([id,name,skin,x,y,line],i)=>({kind:'moon_'+id,id,name,skin,x,y,line,ruin:i>=2}));
 const walkers=[
  ['residentA','Reef sentry','anvil',11,24,5],['moonMara','Sailmaker Mara','sora',14,41,5],
  ['moonFinn','Referee Finn','riven',26,34,4],['residentB','Harbour scout','merchant',56,34,5]
 ].map(([kind,name,skin,x,y,dx],i)=>({kind,name,skin,x,y,dx,dy:0,start:{x,y},walker:true,
   dir:'down',delta:1,delay:i*120,duration:390+27*i,walk:0}));
 const castaway={kind:'moonLost',name:'Fisher Bram',x:16,y:53,skin:'sailor'};
 const portraits={};
 const state=()=>progress.moon;
 const loose=()=>!previewMode&&!!progress.field&&!progress.field.cleared.includes(2);
 const kits=()=>state().found.length-state().used;
 const cleared=id=>progress.wins.includes(id)||state().rivals.includes(id);
 const victories=()=>progress.wins.length+state().rivals.length;
 const sound=kind=>chartHost.coveSound?.(kind);
 function init(){
  for(const a of [...walkers,...rivals,castaway,...reefRooms.flatMap(id=>moonRooms.people(id))]){
   portraits[a.kind]=a.skin;names[a.kind]=a.name
  }
 }
 const people=()=>[...reefPeople,...walkers,...rivals.filter(a=>!a.ruin||progress.low),
   ...(progress.low&&!state().rescued?[castaway]:[])];
 const loot=[
  ['Net','Coil of rope',5,27],['Net','Brass floats',22,45],['Net','Spare mesh',69,36],
  ['Cache','Lab supply case',25,14],['Cache','Arena case',34,27],['Cache','Diver’s case',76,46],
  ['Seal','West tablet',35,54],['Seal','Heart of the ruins',45,55],['Seal','East tablet',55,54]
 ].map(([group,name,x,y],i)=>({group,kind:'moon'+group+i%3,n:i%3,x,y,name,type:'treasure',action:group==='Seal'?'Read':'Collect'}));
 const chest={kind:'moonVault',type:'treasure',name:'Sunken vault',group:'Vault',action:'Search',x:45,y:55};
 function items(){
  const s=state();
  return loot.filter(o=>o.group==='Seal'?progress.low&&!s.seals.includes(o.n):
    o.group==='Net'?!s.nets.includes(o.n):!s.found.includes(o.kind)).concat(
    progress.low&&s.seals.length===3&&!s.chest?[chest]:[])
 }
 function roomObjects(){
  return [...moonRooms.people(scene),...moonRooms.objects(scene).map(o=>o.kind==='moonExit'?{...o,type:'exit'}:o)]
 }
 const goal=(target,title)=>({target,title});
 function roomGoal(){
  if(scene==='moonCave'){
   const o=objects().find(o=>o.type==='treasure');
   if(o)return goal(o.kind,o.kind==='moonCaveChest'?'Open crystal chest':'Fragments   '+state().shards.length+' / 5')
  }
  const a=moonRooms.people(scene)[0];
  return a?goal(a.kind,a.action+' · '+a.name):goal('moonExit','Return to reef')
 }
 function leave(after){
  const d=doors.find(d=>d.kind===scene);
  if(!d)return;
  closePanel();place('reef',d.x,d.y,'down');remember(true);
  if(after)after()
 }
 function service(kind){
  const id=kind==='clinic'?'moonClinic':'moonMart';
  if(scene===id)return go(moonRooms.people(id)[0].kind);
  if(region()!=='reef')travelKnown(2);
  if(region()==='reef')go(id)
 }
 function submerged(){
  const q=nextReef(),target=state().unlocked?'altar':q.target;
  talk('marina',['The passage is under water. Use both keys at the tide sluice to bring the reef back into the moonlight.'],state().unlocked?'Visit the sluice':q.title,()=>go(target))
 }
 function tidePanel(){
  const low=progress.low;
  talk('marina',[low?'Both keys are in place. Raising the tide will cover the ruins, caverns and Moon Gate. You can lower it again whenever you like.':'The sluice is working. Let the water out to uncover the caverns, ruins and northern causeway.'],low?'Raise tide':'Lower tide',()=>changeTide(!low))
 }
 function changeTide(low){
  if(scene!=='reef'||progress.wins.length!==2)return;
  // Once restored, the sluice stays usable at either tide, including on older journeys.
  if(!state().unlocked){
   if(!low||loose())return;
   if(previewMode?modal?.type!=='sluice'||!flow(modal.tiles).done:!reefPuzzles.done(4))return
  }
  const old=world;
  state().unlocked=true;progress.low=low;
  place('reef',44,30,'up');remember(true);sound('tower');
  openPanel('ebb',{old,started:now});sayLive(low?'Low tide. The Moon Gate and ruins are open.':'High tide. The western causeway remains open.')
 }
 function trail(){
  return state().trace===0?goal('moonMara','Check the torn nets'):state().trace===1?goal('moonLab','Repair the barcode'):goal('escapee','Stop Reefrazor')
 }
 function trace(){
  if(!loose())return request('nets');
  if(!state().trace){state().trace=1;remember(true)}
  if(state().trace===1)return talk('moonMara',['This net was sliced clean through. See the bait label in the knot? I scanned it and a steel fin shot out of the crate.','Take the torn barcode to Dr. Oriel. That star on the back wasn’t there when we left port.'],'Go to the lab',()=>go('moonLab'));
  talk('moonMara',['Follow the silver wake to the south side of the sluice. I’ll keep the boats clear.'],'Track Reefrazor',()=>go('escapee'))
 }
 function research(){
  if(loose()&&state().trace===1){
   if(!reefPuzzles.done(3))return reefPuzzles.open(3,research);
   state().trace=2;remember(true);sound('glass');
   return talk('moonDoctor',['The star cuts across the ink, right where you joined the strips. Someone stamped it after the label was printed.','Only the labels marked with that black star are splitting open. Follow the ripples south of the sluice. I’ll warn Marina.'],'Track Reefrazor',()=>go('escapee'))
  }
  request('crystals')
 }
 function collect(o){
  const s=state();
  if(o.kind==='moonCaveChest'||o.group==='Cache'){
   if(s.found.includes(o.kind))return;
   s.found.push(o.kind);remember(true);sound('glass');
   talk('moonMara',[o.name+' found! One field kit added. Use it from the Reef map when your team needs healing.'],'Keep exploring');return
  }
  if(o.kind.startsWith('moonShard')||o.group==='Net'){
   const net=o.group==='Net',list=net?s.nets:s.shards,id=net?'nets':'crystals';
   if(list.includes(o.n))return;
   list.push(o.n);remember(true);sound('glass');
   if(list.length===(net?3:5))return request(id);
   toast((net?o.name:'Glowing fragment')+'  ·  '+list.length+' / '+(net?3:5));return
  }
  if(o.group==='Seal'){
   if(!progress.low||s.seals.includes(o.n))return;
   const guard=rivals.find(a=>a.ruin&&!cleared(a.id)&&(o.n===1||o.n===0&&a.id==='lux'||o.n===2&&a.id==='sol'));
   if(guard)return talk(guard.kind,['This stone answers to my seal. Win it in a battle and the inscription will shine.'],'Challenge '+guard.name,()=>go(guard.kind));
   s.seals.push(o.n);remember(true);sound('forge');
   const line=['“A bell to tell the boats to leave.” Below it is a row of tiny figures, each carrying a lamp.',
    '“A fourth knock from below.” The carving shows a huge fin propping up a city as the water rises.',
    '“A bell to lead them home.” Someone has carved a route out to sea, following a trail of lights.'][o.n];
   const open=s.seals.length===3;
   talk('marina',[line,open?'Three numbers appear on the centre tablet. They tell us how far the buried chest lies from each stone.':'Tablet '+s.seals.length+' of 3. Search the other terraces while the water is out.'],open?'Search the vault':'Keep exploring',open?()=>go('moonVault'):closePanel);return
  }
  if(o.kind==='moonVault'&&progress.low&&s.seals.length===3&&!s.chest){
   if(!previewMode&&!reefPuzzles.done(6))return reefPuzzles.open(6,()=>collect(o));
   s.chest=true;remember(true);sound('tower');request('ruins')
  }
 }
 function inside(o,after){
  switch(o.kind){
   case 'moonExit':return leave(after);
   case 'moonNurse':return towns.clinic();
   case 'moonVendor':return towns.shop();
   case 'moonFisher':return request('fisher');
   case 'moonDoctor':return research();
   case 'moonLog':return talk('moonFisher',['Bram’s last entry reads “Taking the little skiff south of the landing. Back before the moon clears the gate.”'],'Check his route',()=>request('fisher'));
   case 'moonScope':return talk('moonDoctor',[loose()?'A jagged line slices through the sound of the bell. Someone has written “Not a tide pattern” under the printout.':'A steady pulse below the shrine. Every fourth beat, something answers from deep beneath the reef.'],'Read the survey',()=>request('crystals'));
   default:collect(o)
  }
 }
 function meet(o){
  if(o.type==='building'){
   if(o.kind==='moonCave'&&!progress.low){submerged();return true}
   place(o.kind,...moonRooms.spawn(o.kind),'up');remember(true);
   if(o.kind==='moonCave')toast('Crystal Caverns  ·  '+state().shards.length+' / 5');
   return true
  }
  if(o.walker){
   const a=walkers.find(a=>a.kind===o.kind);
   a.to=null;a.dir=facing(a,player);a.delay=1900;
   if(o.kind==='moonMara')trace();
   else if(o.kind==='moonFinn')request('champion');
   else towns.meet({index:o.kind==='residentA'?2:3});
   return true
  }
  if(o.kind==='escapee'&&state().trace<2){
   const q=trail();talk('marina',['Look at those slashes. We need to know what came through the label before we get any closer.'],q.title,()=>go(q.target));return true
  }
  if(o.kind==='moonLost'){
   state().rescued=true;remember(true);sound('glass');
   talk('moonLost',['I used my last flare hours ago. You found the path! I can get back to June from here.'],'Send word to June',()=>request('fisher'));return true
  }
  if(o.type==='treasure'){collect(o);return true}
  if(o.id){openPanel('moonCard',{rival:o});return true}
  return false
 }
 function fight(a){
  if(scene!=='reef'||modal?.rival!==a||a.ruin&&!progress.low)return;
  openPanel('moonDuel');
  storyEncounter('moon:'+a.id,won=>{
   closePanel();
   if(!won)return toast('Your rival is ready for a rematch.');
   if(!cleared(a.id))state().rivals.push(a.id);
   remember(true);
   if(victories()===6&&!state().claimed.includes('champion'))return request('champion');
   talk(a.kind,[a.ruin?'The tablet is yours to read. Our oldest stories were carved below the tide line.':a.name+' defeated. You’ve won '+victories()+' of 6 reef challenges.'],a.ruin?'Find the tablet':'Keep exploring',a.ruin?()=>guide('ruins'):closePanel)
  })
 }
 const jobs={
  fisher:['The Missing Fisherman','Netmaker June','Bram never made it home. When the tide turns, search the wreck south of the harbour.','120 Hunter Coins','Bram made it! He’s hanging up that leaky old skiff for good.'],
  crystals:['Glowing Fragments','Dr. Oriel','Five crystals in the caverns echo Sol’s shell. Bring me a shard from each vein so I can compare the signals.','2 Charged Essences · 200 XP','Four short pulses, then a long one. The anchor is calling for help.'],
  nets:['Broken Nets','Sailmaker Mara','Bring back rope from the western jetty, floats from the harbour and mesh from the east falls.','3 Healing Potions','There. The mended nets will keep stray boats away from the sluice.'],
  champion:['Reef Champion','Referee Finn','Win against both key holders, two local challengers and the two wardens who guard the ruins.','Rare Guardian Armour','Six wins! I’ll hang your pennant at the Moonlight Arena.'],
  ruins:['Secrets of the Deep','Keeper Marina','At low tide, earn both wardens’ seals. Read the three tablets below the sluice and use their clues to find the chest.','Refined Essence · 2 Rare Crystals · Shield Capsule','A city under the reef, and something down there is still ringing a bell.']
 };
 function entry(id){
  const s=state(),[title,owner,line,prize,thanks]=jobs[id];
  const [count,total]={fisher:[+s.rescued,1],crystals:[s.shards.length,5],nets:[s.nets.length,3],champion:[victories(),6],ruins:[s.seals.length+Number(s.chest),4]}[id];
  return {id,title,owner,line,prize,thanks,count,total,ready:count===total,done:s.claimed.includes(id),accepted:s.accepted.includes(id)}
 }
 function request(id){
  if(id==='ruins'&&state().chest&&!state().accepted.includes(id))accept(id);
  openPanel('moonCard',{job:id})
 }
 function accept(id){
  if(state().accepted.includes(id))return;
  state().accepted.push(id);remember(true)
 }
 function claim(id){
  const j=entry(id);
  if(!j.ready||j.done||!j.accepted||previewMode||modal?.job!==id)return;
  const got=chartHost.reefReward?.(id);
  if(!got){modal.failure=true;return}
  state().claimed.push(id);remember(true);sound('glass');
  openPanel('moonCard',{job:id,received:got===true})
 }
 function guide(id){
  const s=state();
  if(entry(id).ready)return request(id);
  if(id==='nets')return go(items().find(o=>o.group==='Net').kind);
  if(id==='champion'){
   const k=['rivenReef','nella'].find(v=>!cleared(v));
   if(k)return go(k);
   const a=rivals.find(a=>!cleared(a.id));
   if(!a.ruin||progress.low)return go(a.kind)
  }
  if(!progress.low)return submerged();
  if(id==='fisher')return go('moonLost');
  if(id==='crystals')return go(scene==='moonCave'?roomGoal().target:'moonCave');
  if(id==='ruins'){
   if(s.seals.length===3)return go('moonVault');
   const n=[0,2,1].find(k=>!s.seals.includes(k));
   return go('moonSeal'+n)
  }
 }
 function heal(){
  if(!kits()||previewMode)return;
  const team=chartHost.party();
  closePanel();
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Your team is healthy. Field kit saved.');
  if(!chartHost.party('centre'))return toast('Unable to heal. Field kit saved.');
  state().used++;remember(true);towns.refreshAfterBattle();toast('Team restored  ·  '+kits()+' kits left')
 }
 function paint(c,t){
  paintMoonReef(c,t);
  for(const item of items())moonScenes.treasure(c,item,t);
  moonScenes.nets(c,t,loose());
  for(const a of [...reefPeople,...rivals]){
   if(cleared(a.id||a.kind)&&(!a.ruin||progress.low))pencil(c)(px(a.x)-6,py(a.y)+1,13,2,'#ffda65')
  }
 }
 return {doors,walkers,portraits,rivals,init,loose,trail,people,items,roomObjects,roomGoal,leave,service,submerged,
  tidePanel,changeTide,inside,meet,fight,jobs,entry,request,accept,claim,guide,paint,kits,heal,cleared,victories}
})();
