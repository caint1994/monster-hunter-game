
// ── roads.js ──
'use strict';
// Stable journey IDs. Future regions append to this list without changing old saves.
// A road is a walkable scene between its endpoints. Finishing a duel never sets a chapter flag.
const districts=[
 ['Genesis City','city lab arena shop home lighthouse clinic postoffice cafe museum','Genesis Lab · Harbour · Training Arena','Meet Dr. Lyra and restore the harbour relays.',22,18],
 ['Tidal Coast','coast cove beachCafe inn forge brineMedic brineMart lanternHouse brineArchive boatYard surfClinic fishMarket sailLoft tideLab lifeboat stormTower','Tide Lab · Storm Tower · Brinebell Cove','Ring the bell and visit Angler Sol.',8,19],
 ['Moonwake Reef','reef shrine moonClinic moonMart moonHome moonLab moonCave','Tide sluice · Moon Gate · Anchor Shrine','Bring the Tidal Crest to Marina.',9,43],
 ['Ember Crater','ember mine heart lodge smithy','Emberfall · Lava Caves · Crater Heart','Recover the Ember Crown.',8,24],
 ['Verdant Hollow','wood canopy root','Highbough · Rootheart · Terra’s camp','Read the message hidden in the roots.',25,32],
 ['Stormspire','spire grid summit','Power Station · High Array','Send a reply from the High Array.',23,31],
 ['Frostlock Pass','pass icefall glacier icevault','Icefall Basin · Caves · Aurora Vault','Trace the ghost call and decode the ice.',22,30],
 ['Skyreach','reach aerie eye','Windway · Eye of the Storm','Read the flight log.',23,31],
 ['Ironveil','iron tunnels foundry','Abandoned railway · Old Foundry','Bring Iona home to Ironveil.',23,31],
 ['Glassfen','fen ruins sanctum','Sunken Ruins · Glass Sanctum','Plant the glass seed.',24,32],
 ['Duskport','dusk clockworks beacon nightferry','Boatyard · Night market · Lighthouse · Ferry','Bring the midnight ferry home.',68,37],
 ['Starfall Isles','starfall starGallery orrery','Dawn Quay · Three dials · Observatory','Discover who used Lyra’s ticket.',67,46],
 ['The Undersea','undersea oldtown archive','Tide pumps · Old Genesis · Signal Archive','Solve the mystery of the frozen minute.',67,44],
 ['Emberdeep','emberdeep crucible wickHouse','Cooling towers · Bell court · Crucible','Wake the First Bell and answer the call.',80,45],
 ['The Wellspring','wellspring sourcehall skyLodge','Letter Basin · Waiting Ferry · Source Hall','Reach the hatchling across the water.',34,49],
 ['The Citadel','awakening skyvault','The Fourth Knock · Sky Vault · East lookout','Free Krakenor and bring Lyra’s Tideclaw home.',36,52]
].slice(0,chartBeta?3:undefined).map(([name,areas,sites,goal,x,y])=>({name,areas:areas.split(' '),sites,goal,x,y}));
const crossingData=[
 ['Sunwake Pier','ferry','city','coast','The relays draw a line out to sea. Someone marked the far end with a black star.'],
 ['Coral Steps','ferry','cove','reef','A bell is carved below the star. Its clapper points towards the mountains.'],
 ['Cinder Cut','lift','reef','ember','A line of ash crosses the chart. On the other side, someone drew a tree with a door.'],
 ['Fernway','pass','ember','wood','The roots spell out a warning. “When the storm breaks, listen twice.”'],
 ['Copper Heights','rail','wood','spire','A second pulse hides inside the thunder. It sounds like Lyra’s lab signal.'],
 ['Aurora Spine','cable','summit','pass','The snow has kept a perfect print of an airship’s anchor. A tiny star marks the tip.'],
 ['Cloudwalk','ship','pass','reach','A pilot traced a route under the clouds. It ends at a railway that went missing years ago.'],
 ['Foundry Run','shaftRide','reach','iron','There’s a name scratched beneath the old timetable. Iona. Her last stop was Glassfen.'],
 ['Lantern Marsh','fenTrain','iron','fen','A line runs north-east to a lighthouse. The ink is still wet.'],
 ['Beacon Strait','portRide','fen','dusk','A ferry ticket lies between the folds. Look away, then look back. The date has changed again.'],
 ['Mirror Shoals','isleRide','dusk','starfall','The ink reads backwards. Hold it to the water and three words appear. “Tomorrow remembers you.”'],
 ['Pearl Trench','bellRide','starfall','undersea','A red line crosses the seabed like a heartbeat. At its centre someone has written “Listen for the fourth knock.”'],
 ['Cinderfall Rift','kilnRide','undersea','emberdeep','A child has drawn a bell on the back. A tiny clawprint sits beside it. Underneath are three words. “Someone came back.”'],
 ['Moonpetal Way','originRide','emberdeep','wellspring','Two sets of tracks on opposite shores. When the little one stops, the other waits. A flower grows in each footprint.'],
 ['Dawn Ascent','ascentRide','wellspring','awakening','Two children stand on the roof of Genesis Lab. One is holding a scanner. The other has signed the drawing. “Veyr, age nine.”']
];
// Keep one fewer crossing than locations in this edition. The omitted
// transport types must still be intercepted before they open a cutscene.
const crossings=crossingData.slice(0,districts.length-1).map(([name,type,west,east,note],i)=>({name,type,west,east,note,number:String(i+1).padStart(2,'0')}));
// Victory lines can be replayed in a rematch and never change the story state.
const roadClues=[
 ['“Gustrel brought me a torn chart.','See that black star? Find the bell.”'],
 ['“The bell rang under the waves.','Something down there rang back.”'],
 ['“The ash on my boots is still hot.','Follow my tracks to Emberfall.”'],
 ['“Listen for a knock in the hollow.','The tree has a door.”'],
 ['“I heard Lyra on the radio.','Then I heard her voice twice.”'],
 ['“The last airship vanished weeks ago.','Its anchor left a mark in the ice.”'],
 ['“Look down as you cross the clouds.','Those lines are railway tracks.”'],
 ['“The last train left with one pilot.','I found her ticket. It says Iona.”'],
 ['“Nine roads, and we beat the tide!','Who’s lighting that empty tower?”'],
 ['“Eleven fifty-nine. Same as last night.','Look at the clock across the strait.”'],
 ['“Lyra just left on the ferry.','So why is she still on the dock?”'],
 ['“Three knocks came from the deep.','Tideclaw answered with a fourth.”'],
 ['“I found a bell below the sea.','Tideclaw knows the way.”'],
 ['“See the moon in the pool?','It rose over Genesis a century ago.”'],
 ['“That chain is pulling the clouds down.','You’d better get up there, Seeker.”']
];
const newSteps=()=>({clear:false,diver:false,surfer:false,bells:[],found:[],used:0});
const newCut=()=>({clear:false,trace:0,miner:false,stoker:false,scout:false,levers:[],vault:false,found:[],used:0});
const newFern=()=>({clear:false,trace:0,rivals:[],lit:[],found:[],used:0});
const newCopper=()=>({clear:false,trace:0,rivals:[],lit:[],found:[],used:0});
// Story step and rival wins are independent, so legacy passes still work.
const newAurora=()=>({step:0,rivals:[],found:[],used:0});
const newCloud=()=>({step:0,rivals:[],found:[],used:0,best:[0,0]});
// Foundry Run keeps its six original main-line saves. A second set of
// trainers reveals optional sidings without advancing the main line.
const runStops={required:[1,2,4,5,7,8],ends:[3,6,10,14,17,20],crews:['ada','hugo','mei','kit','otto','tess']};
const newRun=()=>({step:0,rivals:[],found:[],used:0});
const marshStops={required:[1,2,4,5,6,7,8],crews:['lumi','nell','finn','bea','luz','taro','maia']};
const newMarsh=()=>({step:0,glow:null,rivals:[],found:[],used:0});
const straitStops={required:[1,2,4,5,6,7,9,9],crews:['ada','keel','faye','will','pia','hugo','sera','otto']};
const newStrait=()=>({step:0,beam:null,rivals:[],found:[],used:0});
const shoalCrews=['nia','bram','liv','orin','suki','pax','vera','sol','fin'];
const newShoals=()=>({step:0,letter:null,rivals:[],found:[],used:0});
const trenchCrews=['ada','beck','mira','joss','ren','vera','sol','tama','orin','lu'];
const newTrench=()=>({step:0,rivals:[],found:[],used:0,docks:[],legacy:false});
const riftCrews=['inez','moss','wren','ruy','lina','bram','ida','nell','hal','roza','cal'];
const newRift=()=>({step:0,rivals:[],found:[],used:0,halts:[],legacy:false});
const petalCrew=['nellie','kit','amari','sylvie','jiro','maeve','jonas','isla','dev','orla','hen','finn'];
const petalZone=k=>k===10?4:k===11?9:k;
const pearlZone=k=>k===30?2:k===31?6:Math.floor(k/3);
const newPetal=()=>({step:0,rivals:[],found:[],used:0,halts:[],legacy:false,choices:[]});
const dawnCrew=['lux','kip','raine','sol','orin','ness'];
const dawnZones=[0,2,3,5,7,9];
const featherZone=k=>k===30?3:k===31?7:Math.floor(k/3);
const newDawn=()=>({step:0,found:[],halts:[],rivals:[],used:0,riven:false});
const newRoads=()=>({dawn:newDawn(),petal:newPetal(),rift:newRift(),trench:newTrench(),shoals:newShoals(),strait:newStrait(),marsh:newMarsh(),foundry:newRun(),cloud:newCloud(),aurora:newAurora(),copper:newCopper(),fern:newFern(),cut:newCut(),steps:newSteps(),won:[],beaten:[],notes:[],active:-1,back:false,pier:{power:false,angler:false,found:[],used:0}});
function restoreRoads(data){
 const r=newRoads();
 // Before routes existed, reaching the coast by ferry was the first crossing.
 // Keep any explicit route record, including a partially completed pier.
 const s=data.roads??(data.sailed===true||data.area==='coast'||data.area==='cove'?{won:[0]}:null);
 if(!s||data.stage!==4)return r;
 for(let i=0;i<crossings.length;i++){
  if(Array.isArray(s.notes)&&s.notes.includes(i))r.notes.push(i);
  if(!Array.isArray(s.won)||!s.won.includes(i)){
   const n=s.beaten?.[i];
   if(Number.isInteger(n)&&n>0&&n<rivalCount(i))r.beaten[i]=n;
   break
  }
  r.won.push(i)
 }
 // Grandfather every completed crossing. Earlier saves had no power station.
 const p=s.pier,cleared=r.won.includes(0),middle=cleared||r.beaten[0]===1;
 r.pier.power=cleared||middle&&p?.power===true;
 r.pier.angler=middle&&p?.angler===true;
 if(Array.isArray(p?.found))r.pier.found=[0,1,2,3].filter(n=>p.found.includes(n)&&(n===0||n===1&&middle||r.pier.power));
 if(Number.isInteger(p?.used))r.pier.used=Math.max(0,Math.min(r.pier.found.length,p.used));
 // Only accept discoveries reachable at this crossing's last checkpoint.
 const v=s.steps,k=r.steps,done=r.won.includes(1),n=done?3:r.beaten[1]||0;
 k.clear=done||n>=2&&v?.clear===true;
 k.diver=n>=1&&v?.diver===true;
 k.surfer=k.clear&&v?.surfer===true;
 if(n>=2&&Array.isArray(v?.bells))k.bells=[0,1].filter(j=>v.bells.includes(j));
 if(r.won.includes(0)&&Array.isArray(v?.found)){
  const unlocked=[true,n>=1,n>=1,n>=2,k.clear,done];
  k.found=unlocked.flatMap((open,j)=>open&&v.found.includes(j)?[j]:[])
 }
 if(Number.isInteger(v?.used))k.used=Math.max(0,Math.min(k.found.length,v.used));
 // Preserve the original crossing even if the player predates the foundry.
 // A partial save retains earned rivals, never access beyond that gate.
 if(crossings[2]&&r.won.includes(1)){
  const saved=s.cut,c=r.cut,through=r.won.includes(2),wins=through?3:r.beaten[2]||0;
  c.clear=through||wins===2&&saved?.clear===true&&saved.trace===2;
  c.trace=c.clear?2:wins===2&&[1,2].includes(saved?.trace)?saved.trace:0;
  c.miner=wins>=1&&saved?.miner===true;
  c.stoker=wins>=2&&saved?.stoker===true;
  c.scout=c.clear&&saved?.scout===true;
  if(Array.isArray(saved?.levers))c.levers=[0,1].filter(j=>wins>j&&saved.levers.includes(j));
  c.vault=c.levers.length===2&&saved.vault===true;
  const open=[true,wins>=1,wins>=1,wins>=1,wins>=2,c.clear,through];
  if(Array.isArray(saved?.found))c.found=open.flatMap((ok,j)=>ok&&saved.found.includes(j)?[j]:[]);
  if(Number.isInteger(saved?.used))c.used=Math.max(0,Math.min(c.found.length,saved.used))
 }
 // A completed Fernway stays open. Filter optional finds by the last
 // bridge the player reached, including the one blocked by Briarhorn.
 if(crossings[3]&&r.won.includes(2)){
  const saved=s.fern,f=r.fern,through=r.won.includes(3),wins=through?4:r.beaten[3]||0;
  f.clear=through||wins===3&&saved?.clear===true&&saved.trace===2;
  f.trace=f.clear?2:wins===3&&[1,2].includes(saved?.trace)?saved.trace:0;
  const available=through?10:f.clear?9:1+2*wins;
  if(Array.isArray(saved?.rivals))f.rivals=['lyle','hazel','syl','arlo'].filter((id,j)=>(j===3?f.clear:wins>j)&&saved.rivals.includes(id));
  if(Array.isArray(saved?.lit))f.lit=[0,1,2].filter(j=>wins>j&&saved.lit.includes(j));
  if(Array.isArray(saved?.found))f.found=Array.from({length:available},(_,j)=>j).filter(j=>saved.found.includes(j));
  if(Number.isInteger(saved?.used))f.used=clamp(saved.used,0,f.found.length)
 }
 // Old rail passes stay valid. Keep only rewards from unlocked platforms.
 if(crossings[4]&&r.won.includes(3)){
  const saved=s.copper,c=r.copper,through=r.won.includes(4),wins=through?4:r.beaten[4]||0;
  c.clear=through||wins===3&&saved?.clear===true&&saved.trace===2;
  c.trace=c.clear?2:wins===3&&[1,2].includes(saved?.trace)?saved.trace:0;
  const available=through?12:c.clear?11:[2,4,7,9][wins];
  if(Array.isArray(saved?.rivals))c.rivals=['pax','kite','brix','pip','sola'].filter((id,j)=>
   (j===4?c.clear:wins>=Math.max(1,j))&&saved.rivals.includes(id));
  if(Array.isArray(saved?.lit))c.lit=[0,1,2].filter(j=>wins>j&&saved.lit.includes(j));
  if(Array.isArray(saved?.found))c.found=Array.from({length:available},(_,j)=>j).filter(j=>saved.found.includes(j));
  if(Number.isInteger(saved?.used))c.used=clamp(saved.used,0,c.found.length)
 }
 if(crossings[5]&&r.won.includes(4)){
  const saved=s.aurora,a=r.aurora,wins=r.won.includes(5)?5:r.beaten[5]||0;
  const maxStep=[1,4,5,6,9,9][wins],available=[2,5,8,11,14,15][wins];
  if(Number.isInteger(saved?.step)&&saved.step>=0&&saved.step<=maxStep)a.step=saved.step;
  if(Array.isArray(saved?.rivals))a.rivals=['fen','mari','kit','orin','vale'].filter((id,j)=>j<=wins&&saved.rivals.includes(id));
  if(Array.isArray(saved?.found))a.found=Array.from({length:available},(_,j)=>j).filter(j=>saved.found.includes(j));
  if(Number.isInteger(saved?.used))a.used=clamp(saved.used,0,a.found.length)
 }
 // Old passes retain their cleared checkpoints. Only restore finds and
 // recorded flights from islands the player could already have visited.
 if(crossings[6]&&r.won.includes(5)){
  const c=r.cloud,save=s.cloud,wins=r.won.includes(6)?5:r.beaten[6]||0;
  const limit=[1,3,4,6,8,8][wins],available=[3,7,11,15,18,18][wins];
  if(Number.isInteger(save?.step)&&save.step>=0&&save.step<=limit)c.step=save.step;
  if(Array.isArray(save?.rivals))c.rivals=['tavi','zee','orris','veda','bryn'].filter((id,j)=>j<=wins&&save.rivals.includes(id));
  if(Array.isArray(save?.found))c.found=Array.from({length:available},(_,j)=>j).filter(j=>save.found.includes(j));
  if(Number.isInteger(save?.used))c.used=clamp(save.used,0,c.found.length);
  for(const [j,start] of [2,4].entries()){
   const score=save?.best?.[j],pass=j+3;
   if(c.step>=start&&Number.isInteger(score)&&score>=0&&score<=j+5&&
      (score>=pass)===(c.step>start))c.best[j]=score
  }
 }
 if(crossings[7]&&r.won.includes(6)){
  const p=r.foundry,v=s.foundry,n=r.won.includes(7)?5:r.beaten[7]||0;
  if(Number.isInteger(v?.step)&&v.step>=0&&v.step<=runStops.required[n])p.step=v.step;
  if(Array.isArray(v?.rivals))p.rivals=runStops.crews.filter((id,k)=>k<=n&&v.rivals.includes(id));
  if(Array.isArray(v?.found))p.found=Array.from({length:runStops.ends[n]},(_,k)=>k).filter(k=>v.found.includes(k));
  if(Number.isInteger(v?.used))p.used=clamp(v.used,0,p.found.length)
 }
 if(crossings[8]&&r.won.includes(7)){
  const p=r.marsh,v=s.marsh,n=r.won.includes(8)?6:r.beaten[8]||0;
  if(Number.isInteger(v?.step)&&v.step>=0&&v.step<=marshStops.required[n])p.step=v.step;
  if(p.step===8){
   if(['blue','gold'].includes(v.glow))p.glow=v.glow;
   else p.step=7
  }
  if(Array.isArray(v?.rivals))p.rivals=marshStops.crews.filter((id,k)=>k<=n&&v.rivals.includes(id));
  if(Array.isArray(v?.found))p.found=Array.from({length:3*(n+1)},(_,k)=>k).filter(k=>v.found.includes(k));
  if(Number.isInteger(v?.used))p.used=clamp(v.used,0,p.found.length)
 }
 // Checkpoint wins are independent of the new ferry journal. Existing
 // crossings retain both exits even when there is no journal to restore.
 if(crossings[9]&&r.won.includes(8)){
  const p=r.strait,v=s.strait,n=r.won.includes(9)?7:r.beaten[9]||0;
  if(Number.isInteger(v?.step)&&v.step>=0&&v.step<=straitStops.required[n])p.step=v.step;
  if(p.step===9){
   if(v.beam==='gold'||v.beam==='blue')p.beam=v.beam;
   else p.step=8
  }
  if(Array.isArray(v?.rivals))p.rivals=straitStops.crews.filter((id,k)=>k<=n&&v.rivals.includes(id));
  if(Array.isArray(v?.found))p.found=Array.from({length:3*(n+1)},(_,k)=>k).filter(k=>v.found.includes(k));
  if(Number.isInteger(v?.used))p.used=clamp(v.used,0,p.found.length)
 }
 // Old checkpoint wins survive. Players can start the new trail of clues
 // on a return crossing without giving up either of their unlocked exits.
 if(crossings[10]&&r.won.includes(9)){
  const p=r.shoals,v=s.shoals,n=r.won.includes(10)?8:r.beaten[10]||0;
  if(Number.isInteger(v?.step)&&v.step>=0&&v.step<=n+1)p.step=v.step;
  if(p.step===9){
   if(v.letter==='sky'||v.letter==='sea')p.letter=v.letter;
   else p.step=8
  }
  if(Array.isArray(v?.rivals))p.rivals=shoalCrews.filter((id,k)=>k<=n&&v.rivals.includes(id));
  if(Array.isArray(v?.found))p.found=Array.from({length:3*(n+1)},(_,k)=>k).filter(k=>v.found.includes(k));
  if(Number.isInteger(v?.used))p.used=clamp(v.used,0,p.found.length)
 }
 // The former trench had eight battles and no signal log. Preserve its
 // passes, but never infer completed puzzles or rewards from a battle.
 if(crossings[11]&&r.won.includes(10)){
  const p=r.trench,v=s.trench,clear=r.won.includes(11),n=clear?8:r.beaten[11]||0;
  p.legacy=clear&&(!v||v.legacy===true);
  if(Number.isInteger(v?.step)&&v.step>=0&&v.step<=n+1)p.step=v.step;
  if(Array.isArray(v?.rivals))p.rivals=trenchCrews.filter((id,k)=>Math.min(k,8)<=n&&v.rivals.includes(id));
  const ids=(list,length)=>Array.isArray(list)?Array.from({length},(_,k)=>k).filter(k=>list.includes(k)):[];
  p.docks=ids(v?.docks,n+1);
  p.found=ids(v?.found,n===8?28:3*(n+1));
  if(Number.isInteger(v?.used))p.used=clamp(v.used,0,p.found.length)
 }
 // Retain earned checkpoints from the previous crossing. A completed
 // route stays open, even when revisiting to investigate the carriage.
 if(crossings[12]&&r.won.includes(11)){
  const p=r.rift,v=s.rift,clear=r.won.includes(12),n=clear?9:r.beaten[12]||0;
  p.legacy=clear&&(!v||v.legacy===true);
  if(Number.isInteger(v?.step)&&v.step>=0&&v.step<=n+1)p.step=v.step;
  if(Array.isArray(v?.rivals))p.rivals=riftCrews.filter((id,k)=>Math.min(k,9)<=n&&v.rivals.includes(id));
  const indices=(items,max)=>Array.isArray(items)?Array.from({length:max},(_,k)=>k).filter(k=>items.includes(k)):[];
  p.halts=indices(v?.halts,n+1);
  p.found=indices(v?.found,3*(n+1));
  if(Number.isInteger(v?.used))p.used=clamp(v.used,0,p.found.length)
 }
 // The old crossing had nine gates but no shore log. Retain those
 // victories, including a completed crossing in either direction.
 if(crossings[13]&&r.won.includes(12)){
  const p=r.petal,v=s.petal,clear=r.won.includes(13),n=clear?9:r.beaten[13]||0;
  p.legacy=clear&&(!v||v.legacy===true);
  if(Number.isInteger(v?.step)&&v.step>=0&&v.step<=n+1)p.step=v.step;
  if(Array.isArray(v?.rivals))p.rivals=petalCrew.filter((key,k)=>petalZone(k)<=n&&v.rivals.includes(key));
  const ids=(list,count)=>Array.isArray(list)?Array.from({length:count},(_,k)=>k).filter(k=>list.includes(k)):[];
  p.halts=ids(v?.halts,n+1);
  p.found=ids(v?.found,32).filter(k=>pearlZone(k)<=n);
  // Every pearl from the previous release gave a kit, including spent ones.
  // Only a new milestone can create a pending choice.
  p.choices=Array.from({length:Math.floor(p.found.length/8)},(_,i)=>{
   const choice=Array.isArray(v?.choices)?v.choices[i]:null;
   return ['pending','crystal','xp_refined'].includes(choice)?choice:'kit'
  });
  const kits=p.found.length-p.choices.filter(choice=>choice!=='kit').length;
  if(Number.isInteger(v?.used))p.used=clamp(v.used,0,kits)
 }
 // Each old checkpoint already cleared grants its memory for replay.
 // A pending puzzle can be at most one step ahead of the last win.
 if(crossings[14]&&r.won.includes(13)){
  const p=r.dawn,v=s.dawn,wins=r.won.includes(14)?10:r.beaten[14]||0;
  p.step=wins+Number(wins<10&&v?.step===wins+1);
  const ids=(list,count)=>Array.isArray(list)?Array.from({length:count},(_,k)=>k).filter(k=>list.includes(k)):[];
  p.halts=ids(v?.halts,Math.min(wins+1,10));
  p.found=ids(v?.found,32).filter(k=>featherZone(k)<=wins);
  if(Number.isInteger(v?.used))p.used=clamp(v.used,0,p.found.length);
  if(Array.isArray(v?.rivals))p.rivals=dawnCrew.filter((key,k)=>dawnZones[k]<=wins&&v.rivals.includes(key));
  p.riven=wins===10&&v?.riven===true
 }
 if(Number.isInteger(s.active)&&crossings[s.active]&&s.active<=r.won.length){
  r.active=s.active;r.back=!!s.back&&r.won.includes(s.active)
 }
 return r
}
function chartAllowsArea(id){
 return !chartBeta||districts.some(d=>d.areas.includes(id))||id==='trail'&&roadOpen(progress.roads.active)
}
function districtIndex(id=scene){
 if(id==='trail')return progress.roads.active+Number(progress.roads.back);
 return Math.max(0,districts.findIndex(d=>d.areas.includes(id)))
}
function districtVisited(i,p=progress){
 if(!districts[i])return false;
 return !![true,p.sailed,p.visited,p.fire.arrived,p.wood.arrived,p.storm.arrived,p.ice.arrived,p.wind.arrived,p.iron.arrived,p.fen.arrived,p.dusk.arrived,p.star.arrived,p.deep.arrived,p.kiln?.arrived,p.origin?.arrived,p.finale?.arrived][i]
}
function districtDone(i,p=progress){
 if(!districts[i])return false;
 return !![p.stage===4,p.shell&&p.rang,p.message,p.fire.crown,p.wood.read,p.storm.reply,p.ice.decoded,p.wind.read,p.iron.home,p.fen.plant,p.dusk.done,p.star.done,p.deep.done,p.kiln?.done,p.origin?.done,p.finale?.done][i]
}
function roadOpen(i){
 return !!crossings[i]&&districtDone(i)&&districtVisited(i)&&progress.roads.won.length>=i
}
function onRoad(){return scene==='trail'}
function routeInterception(type,d){
 if(!crossings.some(row=>row.type===type))return chartBeta&&crossingData.some(row=>row[1]===type);
 const target=type==='shaftRide'?(d.down?'iron':'reach'):type==='fenTrain'?(d.toFen?'fen':'iron'):d.to;
 const i=crossings.findIndex(row=>row.type===type&&(row.west===target||row.east===target));
 if(i<0)return false;
 takeRoad(i,target===crossings[i].west);return true
}
function takeRoad(i,back=false,ashore=false){
 if(!ashore){
  if(i===14&&!back&&scene==='wellspring'&&roadOpen(i))return shoreWalk('ascentGate');
  if(i===14&&!back&&atLodge())return shoreWalk('lodgeEast');
  if(i===13&&!back&&!previewMode&&scene==='emberdeep'){
   if(roadOpen(i)&&!progress.roads.won.includes(i)&&towns.blockDeparture(i))return;
   return shoreWalk('petalGate')
  }
  if(i===13&&!back&&atWick())return shoreWalk('wickEast');
  if(i===0&&!back&&scene==='city')return shoreWalk('sunwalk');
  if(i===1&&scene==='cove')return shoreWalk('toCafe');
  if(i===1&&onBeachCafe())return shoreWalk('cafeEast');
  if(i===1&&scene==='reef')return shoreWalk('reefWalk')
 }
 if(!Number.isInteger(i)||i<0||i>=crossings.length)return;
 if(back&&!progress.roads.won.includes(i))return;
 if(!roadOpen(i)||back&&!districtVisited(i+1))return;
 if(!back&&!progress.roads.won.includes(i)&&typeof towns!=='undefined'&&towns.blockDeparture(i))return;
 if(i===11&&!ashore){
  if(onRoad()&&progress.roads.active===11){closePanel();return}
  if(back)return takeRoad(11,true,true);
  pause();modal={type:'trenchDive',down:true,started:now};until=0;return
 }
 if(i===10&&!ashore){
  if(onRoad()&&progress.roads.active===10){closePanel();return}
  if(back)return takeRoad(10,true,true);
  pause();modal={type:'shoalsSail',east:true,started:now};until=0;return
 }
 if(i===9&&!ashore){
  if(onRoad()&&progress.roads.active===9){closePanel();return}
  if(back)return takeRoad(9,true,true);
  pause();modal={type:'straitSail',east:true,started:now};until=0;return
 }
 if(i===8&&!ashore){
  if(onRoad()&&progress.roads.active===8){closePanel();return}
  if(back)return takeRoad(8,true,true);
  pause();modal={type:'fenTrain',toFen:true,marsh:true,started:now};until=0;return
 }
 if(i===7&&!ashore){
  if(onRoad()&&progress.roads.active===7){closePanel();return}
  if(back)return takeRoad(7,true,true);
  pause();modal={type:'shaftRide',down:true,run:true,started:now};until=0;return
 }
 if(i===6&&!ashore){
  if(onRoad()&&progress.roads.active===6){closePanel();return}
  pause();modal={type:'ship',to:'cloud',back,started:now};until=0;return
 }
 if(i===5&&!ashore){
  if(onRoad()&&progress.roads.active===5){closePanel();return}
  pause();modal={type:'cable',to:'spine',back,started:now};until=0;return
 }
 if(i===4&&!ashore){
  if(onRoad()&&progress.roads.active===4){closePanel();return}
  pause();modal={type:'rail',to:'copper',back,started:now};until=0;return
 }
 if(i===3&&!ashore){
  if(onRoad()&&progress.roads.active===3){closePanel();return}
  pause();modal={type:'pass',to:'fern',back,started:now};until=0;return
 }
 if(i===2&&!ashore){
  if(onRoad()&&progress.roads.active===2){closePanel();return}
  pause();modal={type:'lift',to:'cut',back,started:now};until=0;return
 }

 const s=progress.roads;
 s.active=i;s.back=back;
 closePanel();placeRoad(false);remember(i>=2&&i<=14)
}
function resumeRoad(){
 const s=progress.roads;
 if(s.active<0)return;
 if(!roadOpen(s.active)||s.back&&!districtVisited(s.active+1)){s.active=-1;s.back=false;return}
 placeRoad(true)
}
function placeRoad(resume){
 const {active:i,back,won}=progress.roads,d=crossings[i];
 if(!d)return;
 if(i===0) {
  // Chapter practice checkpoints can predate the pier.
  progress.roads.pier??=restoreRoads(progress).pier;
  pier.setNames()
 }
 if(i===1){
  progress.roads.steps??=restoreRoads(progress).steps;
  steps.setNames()
 }
 if(i===2){
  progress.roads.cut??=restoreRoads(progress).cut;
  cut.setNames()
 }
 if(i===3){
  progress.roads.fern??=restoreRoads(progress).fern;
  fern.setNames()
 }
 if(i===4){
  progress.roads.copper??=restoreRoads(progress).copper;
  copper.setNames()
 }
 if(i===5){
  progress.roads.aurora??=restoreRoads(progress).aurora;
  aurora.setNames()
 }
 if(i===6){
  progress.roads.cloud??=restoreRoads(progress).cloud;
  cloudwalk.setNames()
 }
 if(i===7){
  progress.roads.foundry??=restoreRoads(progress).foundry;
  foundryRun.setNames()
 }
 if(i===8){
  progress.roads.marsh??=restoreRoads(progress).marsh;
  lanternMarsh.setNames()
 }
 if(i===9){
  progress.roads.strait??=restoreRoads(progress).strait;
  beaconStrait.setNames()
 }
 if(i===10){
  progress.roads.shoals??=restoreRoads(progress).shoals;
  mirrorShoals.setNames()
 }
 if(i===11){
  progress.roads.trench??=restoreRoads(progress).trench;
  pearlTrench.setNames()
 }
 if(i===12){
  progress.roads.rift??=restoreRoads(progress).rift;
  cinderfallRift.setNames()
 }
 if(i===13){
  progress.roads.petal??=restoreRoads(progress).petal;
  moonpetalWay.setNames()
 }
 if(i===14){
  // Reconcile older checkpoint records and direct previews on route entry.
  if(!progress.roads.dawn||progress.roads.dawn.step<roadWins(i))progress.roads.dawn=restoreRoads(progress).dawn;
  dawnAscent.setNames()
 }
 areaNames.trail='R'+d.number+'  ·  '+d.name;
 for(const o of roadRivals())names[o.kind]=routeTrainer(i,o.n).name;
 const x=back?roadWidth(i)-7:won.includes(i)?(resume?roadWidth(i)-9:6):i===0&&progress.roads.pier.power?31:i===1&&progress.roads.steps.clear?67:roadWins(i)?rivalX(i,roadWins(i)-1)+3:6;
 place('trail',x,roadY(i,x),back?'left':'right');
 if(i===0&&!roadWins(0)&&!progress.bookmark)toast('Tap a name to walk  ·  Drag to look',3300);
 else toast(resume?'Back on '+d.name:'Route '+d.number+'  ·  '+d.name);
 if(i===5&&!resume&&!back&&!roadWins(i)&&!progress.roads.aurora.step)aurora.call();
 if(i===6&&!resume&&!back&&!roadWins(i)&&!progress.roads.cloud.step)cloudwalk.arrive();
 if(i===7&&!resume&&!back&&!roadWins(i)&&!progress.roads.foundry.step)foundryRun.arrive();
 if(i===8&&!resume&&!back&&!roadWins(i)&&!progress.roads.marsh.step)lanternMarsh.arrive();
 if(i===9&&!resume&&!back&&!roadWins(i)&&!progress.roads.strait.step)beaconStrait.arrive();
 if(i===10&&!resume&&!back&&!roadWins(i)&&!progress.roads.shoals.step)mirrorShoals.arrive();
 if(i===11&&!resume&&!back&&!roadWins(i)&&!progress.roads.trench.step)pearlTrench.arrive();
 if(i===12&&!resume&&!back&&!roadWins(i)&&!progress.roads.rift.step)cinderfallRift.arrive();
 if(i===13&&!resume&&!back&&!roadWins(i)&&!progress.roads.petal.step)moonpetalWay.arrive();
 if(i===14&&!resume&&!back&&!roadWins(i)&&!progress.roads.dawn.step)dawnAscent.arrive();
 hasMoved=true
}
function leaveRoad(east){
 if(!onRoad())return;
 const s=progress.roads,i=s.active,d=crossings[i];
 if(!d)return;
 if(east&&!s.won.includes(i)){go(roadGoal().target);return}
 if(east&&i===1&&!progress.shell)return;
 if(i===1||i===0&&!east)return shoreWalk(east?'eastRoad':'westRoad');
 if(i===11){
  if(east){
   if(pearlTrench.tracing())return go(pearlTrench.goal().target);
   return divePearl(true)
  }
  pause();modal={type:'trenchDive',down:false,started:now};until=0;return
 }
 if(i===10){
  if(east){
   if(mirrorShoals.tracing())return go(mirrorShoals.goal().target);
   return starDeparture(true)
  }
  pause();modal={type:'shoalsSail',east:false,started:now};until=0;return
 }
 if(i===9){
  if(east){arrivePort(true);remember(true);return}
  pause();modal={type:'straitSail',east:false,started:now};until=0;return
 }
 if(east&&i===8){
  const first=!progress.fen.arrived;
  progress.fen.arrived=true;enterRegion('fen',24,32,'up');remember(true);
  toast(first?'Glassfen  ·  Meet Terra by the station':'Glassfen  ·  South platform',3000);return
 }
 if(east&&i===7){
  const first=!progress.iron.arrived;
  progress.iron.arrived=true;
  enterRegion('iron',23,31,'up');remember(true);
  toast(first?'Ironveil  ·  Meet Sora at the station':'Ironveil  ·  Lower station',2900);return
 }
 if(d.type==='ascentRide')return crossAscent(east);
 if(d.type==='originRide')return crossMoonpetal(east);
 if(d.type==='kilnRide')return crossRift(east);
 if(d.type==='bellRide')return divePearl(east);
 if(d.type==='isleRide')return starDeparture(east);
 if(d.type==='portRide')return arrivePort(east);
 // Keep the last safe checkpoint until the arrival actually commits.
 const extra=d.type==='shaftRide'?{down:east}:d.type==='fenTrain'?{toFen:east}:{to:east?d.east:d.west};
 pause();modal={type:d.type,...extra,started:now};until=0;
 if(d.type==='ferry'&&extra.to==='coast'&&!reduced&&window.Cinema7){
  const crossing=modal;
  Cinema7.play('ferry',()=>{if(modal===crossing)land()})
 }
}
function travelKnown(i){
 if(!districtVisited(i)||!Number.isInteger(i)||i<0||i>progress.roads.won.length)return;
 const d=districts[i];
 enterRegion(d.areas[0],d.x,d.y,'up');toast(d.name)
}
// IDs without a suffix keep the original route leader and seeded lineup.
function rivalCount(i){return 2+Math.round(8*i/14)}
// Subsequent crossings keep their original growth curve once it overtakes the Steps.
function roadWidth(i){return i===0?63:i===5?120:i===6?128:i===7?144:i===8?160:i===9?176:i===10?192:i===11?216:i===12?240:i===13?256:i===14?304:Math.max(95+i,57+8*i)}
function rivalX(i,n){
 if(i===14)return 24+28*n;
 if(i===13)return 20+26*n;
 if(i===11||i===12)return 18+24*n;
 if(i===10)return 16+22*n;
 return 16+Math.round(n*(roadWidth(i)-32)/(rivalCount(i)-1))
}
function roadWins(i){
 const s=progress.roads;
 return s.won.includes(i)?rivalCount(i):s.beaten?.[i]||0
}
function nextGate(i=progress.roads.active){
 if(i===0&&pier.outage())return 34;
 if(i===1&&steps.surge())return 66;
 if(i===2&&cut.fire())return 68;
 if(i===3&&fern.tangled())return 73;
 if(i===4&&copper.fault())return 75;
 return roadWins(i)===rivalCount(i)?Infinity:rivalX(i,roadWins(i))+2
}
function rivalId(i,n){return 'route:'+i+(n?':'+n:'')}
function routeTrainer(i,n){
 if(!n)return routeTrainers[i];
 const info=chartHost.plan?.(rivalId(i,n));
 return info?{name:info.trainer,team:info.names}:routeTrainers[i]
}
function roadRivals(){
 const i=progress.roads.active;
 return Array.from({length:rivalCount(i)},(_,n)=>{
  const x=rivalX(i,n);
  return {kind:n?'roadRival'+n:'roadRival',n,skin:['rowan','mira','flint','nova'][(i+n)%4],x,y:roadY(i,x)}
 })
}
function roadObjects(){
 const {active:i,notes}=progress.roads,east=roadWidth(i)-5;
 const sign=(kind,name,x,y,action,w=50,h=33)=>({type:'site',x,y,w,h,kind,name,action});
 return [...roadRivals().map(o=>({...o,type:'person',name:names[o.kind],action:o.n<roadWins(i)?'Rematch':i===0&&o.n===1&&pier.jammed()?'Ramp':'Battle'})),
  sign('westRoad',i===14?'Skylark Lodge':i===13?'Lantern House':i===1?'Beach Café':i===3?'Emberfall':i===5?'High Array':districts[i].name,4,roadY(i,4),'Travel'),
  sign('eastRoad',i===0?'Tidal Coast':i===1?'Reef causeway':i===2?'Emberfall lift':i===3?'Hollow Watch':i===4?'East Station':i===5?'Frostlock Pass':i===6?'Skyreach':i===7?'Ironveil gate':i===8?'Glassfen gate':i===9?'Enter Duskport':i===10?'Dawn Quay':i===11?'Undersea gate':i===12?'Emberdeep lift':i===13?'Wellspring ferry':i===14?'Citadel gate':districts[i+1].name,east,roadY(i,east),i===0?'Sail':'Travel'),
  sign('roadNote',notes.includes(i)?'Chart scrap ✓':'Chart scrap',world.post.x,world.post.y,notes.includes(i)?'Read':'Look',42,31),
  ...(i===0?pier.objects():i===1?steps.objects():i===2?cut.objects():i===3?fern.objects():i===4?copper.objects():i===5?aurora.objects():i===6?cloudwalk.objects():i===7?foundryRun.objects():i===8?lanternMarsh.objects():i===9?beaconStrait.objects():i===10?mirrorShoals.objects():i===11?pearlTrench.objects():i===12?cinderfallRift.objects():i===13?moonpetalWay.objects():i===14?dawnAscent.objects():[])]
}
function roadGoal(){
 const {active:i,won,back}=progress.roads,n=roadWins(i);
 if(i===10&&mirrorShoals.tracing())return mirrorShoals.goal();
 if(i===10&&won.includes(i))return back?{target:'westRoad',title:'Sail to Duskport'}:{target:'eastRoad',title:'Reach Dawn Quay'};
 if(i===11&&pearlTrench.tracing())return pearlTrench.goal();
 if(i===11&&won.includes(i))return back?{target:'westRoad',title:'Surface at Starfall'}:{target:'eastRoad',title:'Enter The Undersea'};
 if(i===12&&cinderfallRift.tracing())return cinderfallRift.goal();
 if(i===12&&won.includes(i))return back?{target:'westRoad',title:'Return to The Undersea'}:{target:'eastRoad',title:'Descend to Emberdeep'};
 if(i===13&&moonpetalWay.tracing())return moonpetalWay.goal();
 if(i===13&&won.includes(i))return back?{target:'westRoad',title:'Back to Lantern House'}:{target:'eastRoad',title:'Follow the paper ferry'};
 if(i===14&&dawnAscent.tracing())return dawnAscent.goal();
 if(i===14&&won.includes(i))return back?{target:'westRoad',title:'Back to Skylark Lodge'}:{target:'eastRoad',title:'Reach the Citadel gate'};
 if(i===9&&beaconStrait.tracing())return beaconStrait.goal();
 if(i===9&&won.includes(i))return back?{target:'westRoad',title:'Sail to Glassfen'}:{target:'eastRoad',title:'Enter Duskport'};
 if(i===8&&lanternMarsh.tracing())return lanternMarsh.goal();
 if(i===8&&won.includes(i))return back?{target:'westRoad',title:'Train to Ironveil'}:{target:'eastRoad',title:'Enter Glassfen'};
 if(i===7&&foundryRun.tracing())return foundryRun.goal();
 if(i===7&&won.includes(i))return back?{target:'westRoad',title:'Lift to Skyreach'}:{target:'eastRoad',title:'Enter Ironveil'};
 if(i===6&&cloudwalk.tracing())return cloudwalk.goal();
 if(i===6&&won.includes(i))return back?{target:'westRoad',title:'Return to Frostlock Pass'}:{target:'eastRoad',title:'Fly to Skyreach'};
 if(i===5&&aurora.investigating())return aurora.goal();
 if(i===5&&won.includes(i))return back?{target:'westRoad',title:'High Array'}:{target:'eastRoad',title:'Gondola to Frostlock'};
 if(i===4&&copper.fault())return copper.goal();
 if(i===4&&won.includes(i))return back?{target:'westRoad',title:'To Verdant Hollow'}:{target:'eastRoad',title:'Reach East Station'};
 if(i===3&&fern.tangled())return fern.goal();
 if(i===3&&won.includes(i))return back?{target:'westRoad',title:'To Emberfall'}:{target:'eastRoad',title:'To Verdant Hollow'};
 if(i===2&&cut.fire())return cut.goal();
 if(i===2&&won.includes(i))return back?{target:'westRoad',title:'To Moonwake Reef'}:{target:'eastRoad',title:'Ride to Emberfall'};
 if(i===1&&steps.surge())return {target:'stepsBeast',title:'Stop Coralith'};
 if(i===1&&won.includes(i))return back?{target:'westRoad',title:'To the Beach Café'}:{target:'eastRoad',title:'Cross to Moonwake Reef'};
 if(i===0&&won.includes(0)&&!back)return {target:'eastRoad',title:'Sail to Tidal Coast'};
 if(i===0&&pier.outage())return {target:'pierVolt',title:pier.hidden()?'Find Voltrix':'Stop Voltrix'};
 if(i===0&&pier.jammed())return {target:'roadRival1',title:'Lower the ferry ramp'};
 if(!won.includes(i))return {target:n?'roadRival'+n:'roadRival',title:(n+1)+'/'+rivalCount(i)+' · '+routeTrainer(i,n).name};
 return {target:back?'westRoad':'eastRoad',title:'To '+districts[back?i:i+1].name}
}
function meetRoad(o){
 const s=progress.roads,i=s.active;
 if(i===10&&o.shoal)return mirrorShoals.meet(o);
 if(i===11&&o.trench)return pearlTrench.meet(o);
 if(i===12&&o.rift)return cinderfallRift.meet(o);
 if(i===13&&o.petalWay)return moonpetalWay.meet(o);
 if(i===14&&o.dawnWay)return dawnAscent.meet(o);
 if(i===10&&o.kind.startsWith('roadRival')&&mirrorShoals.locked(o.n))return go(roadGoal().target);
 if(i===11&&o.kind.startsWith('roadRival')&&pearlTrench.locked(o.n))return go(roadGoal().target);
 if(i===12&&o.kind.startsWith('roadRival')&&cinderfallRift.locked(o.n))return go(roadGoal().target);
 if(i===13&&o.kind.startsWith('roadRival')&&moonpetalWay.locked(o.n))return go(roadGoal().target);
 if(i===14&&o.kind.startsWith('roadRival')&&dawnAscent.locked(o.n))return go(roadGoal().target);
 if(i===9&&o.strait)return beaconStrait.meet(o);
 if(i===9&&o.kind.startsWith('roadRival')&&beaconStrait.locked(o.n))return go(roadGoal().target);
 if(i===8&&o.marsh)return lanternMarsh.meet(o);
 if(i===8&&o.kind.startsWith('roadRival')&&lanternMarsh.locked(o.n))return go(roadGoal().target);
 if(i===7&&o.foundry)return foundryRun.meet(o);
 if(i===7&&o.kind.startsWith('roadRival')&&foundryRun.locked(o.n))return go(roadGoal().target);
 if(i===6&&o.cloud)return cloudwalk.meet(o);
 if(i===6&&o.kind.startsWith('roadRival')&&cloudwalk.locked(o.n))return go(roadGoal().target);
 if(i===5&&o.aurora)return aurora.meet(o);
 if(i===5&&o.kind.startsWith('roadRival')&&aurora.locked(o.n))return go(roadGoal().target);
 if(i===4&&o.copper)return copper.meet(o);
 if(i===4&&o.kind==='roadRival3'&&copper.fault())return go(copper.goal().target);
 if(i===3&&o.fern)return fern.meet(o);
 if(i===3&&o.kind==='roadRival3'&&fern.tangled())return go(fern.goal().target);
 if(i===2&&o.cut)return cut.meet(o);
 if(i===2&&o.kind==='roadRival2'&&cut.fire())return go(cut.goal().target);
 if(i===1&&o.steps)return steps.meet(o);
 if(i===1&&o.kind==='roadRival2'&&steps.surge())return go('stepsBeast');
 if(i===0&&o.pier)return pier.meet(o);
 if(i===0&&o.kind==='roadRival1'){
  if(pier.outage())return go('pierVolt');
  // Winning this battle unlocks travel, so clear the ramp before the challenge.
  if(pier.jammed())return harbourPuzzles.open(3,()=>openPanel('rivalIntro',{i,n:1}))
 }
 if(o.kind.startsWith('roadRival')){openPanel('rivalIntro',{i,n:o.n||0});return}
 if(o.kind==='roadNote'){
  if(!s.notes.includes(i)){s.notes.push(i);remember(i>=9&&i<=14)}
  openPanel('chartNote',{i});return
 }
 if(o.kind==='eastRoad'||o.kind==='westRoad')leaveRoad(o.kind==='eastRoad')
}
function challengeRoad(i){
 if(!onRoad()||progress.roads.active!==i||!progress.stage||modal?.type!=='rivalIntro')return;
 const n=modal.n||0;
 if(i===10&&mirrorShoals.locked(n))return;
 if(i===11&&pearlTrench.locked(n))return;
 if(i===12&&cinderfallRift.locked(n))return;
 if(i===13&&moonpetalWay.locked(n))return;
 if(i===14&&dawnAscent.locked(n))return;
 if(i===9&&beaconStrait.locked(n))return;
 if(i===8&&lanternMarsh.locked(n))return;
 if(i===7&&foundryRun.locked(n))return;
 if(i===6&&cloudwalk.locked(n))return;
 if(i===5&&aurora.locked(n))return;
 if(n>roadWins(i)||n>=rivalCount(i)||i===0&&n===1&&(pier.outage()||pier.jammed())||i===1&&n===2&&steps.surge()||i===2&&n===2&&cut.fire()||i===3&&n===3&&fern.tangled()||i===4&&n===3&&copper.fault())return;
 openPanel('roadBattle',{i,n});
 if(useHostArena())return storyEncounter(rivalId(i,n),won=>endRouteBattle(i,won));
 beginRouteBattle(i)
}
function endRouteBattle(i,won){
 if(modal?.type!=='roadBattle'||modal.i!==i||progress.roads.active!==i||!onRoad())return;
 const s=progress.roads,n=modal.n||0,again=n<roadWins(i);
 closePanel();stageFade=now;
 if(won===true){
  if(i===10&&(n>roadWins(i)||mirrorShoals.locked(n)))return;
  if(i===11&&(n>roadWins(i)||pearlTrench.locked(n)))return;
  if(i===12&&(n>roadWins(i)||cinderfallRift.locked(n)))return;
  if(i===13&&(n>roadWins(i)||moonpetalWay.locked(n)))return;
  if(i===14&&(n>roadWins(i)||dawnAscent.locked(n)))return;
  if(i===9&&(n>roadWins(i)||beaconStrait.locked(n)))return;
  if(i===8&&(n>roadWins(i)||lanternMarsh.locked(n)))return;
  if(i===7&&(n>roadWins(i)||foundryRun.locked(n)))return;
  if(i===6&&(n>roadWins(6)||cloudwalk.locked(n)))return;
  if(i===5&&(n!==roadWins(5)&&!again||aurora.locked(n)))return;
  if(i===4&&n===3&&copper.fault())return;
  if(i===0&&n===1&&(n>roadWins(i)||pier.outage()||pier.jammed()))return;
  if(!again){
   (s.beaten??=[])[i]=n+1;
   if(n+1===rivalCount(i))s.won.push(i);
   remember(true)
  }
  openPanel('routeClear',{i,n,again})
 }else if(i===14)dawnAscent.regroup(n);
 else if(i===13)moonpetalWay.regroup(n);
 else toast('Your progress is safe. Check My Scanborn or the Town directory before retrying.')
 draw()
}
;

// ── road-land.js ──
'use strict';
// Trail elevations and colour keys. The continuous centreline determines both paving and collision.
const routeTones=[
 // deep, shoal, foam, turf, highlight, sand, trail, accent, shade
 ['184b85','229eb3','aff8e2','59b65f','a8e376','ffe5a0','efbd75','ff5650','35715a'],
 ['203575','2873b6','74ecdb','43868b','7fd9a4','ecbd92','ffdcad','ff6dac','365079'],
 ['552649','ba3835','ffca55','8a4544','c86a47','633444','cb8251','ff9e2e','412038'],
 ['124455','198889','93edcb','43874d','99c857','82b84b','e1b663','ffc83d','224854'],
 ['302b61','6074b2','d1bbfd','53717b','8aaab1','36456f','afa6a0','ffee66','253353'],
 ['285089','429bc0','e2faff','bbe5f6','ffffff','81bfd9','e0e7e8','55edd4','547499'],
 ['5576bd','79bbed','fffffd','62b6a5','bef69f','f9edd4','ebbc8f','fb7293','405890'],
 ['241f3f','67405d','ff9775','765163','b87665','4a364e','b28a80','ffb131','312443'],
 ['172653','463575','82f2cd','21686f','44b498','263f5a','ba795b','ff80de','152e49'],
 ['0b204e','106187','5cded5','2c7479','65c9b3','27395c','bd8866','ffae43','15213f'],
 ['184980','2ba5b6','bffff6','50b4a0','abfbb9','ffe9b5','edbd85','ff879c','35375e'],
 ['0e224b','146081','6dfde2','43658a','84bbbc','3e425c','ffa85c','f0797f','0e2144'],
 ['441b38','db4239','ffed95','7b4858','cd6760','83495c','c6927b','d93835','562340'],
 ['164574','14afa8','d1fff8','389576','9df0af','80becca','fff5e6','bc5388','27526f'],
 ['13204d','2361a7','ffefb1','3c467e','eded8c','542959','ffd686','ec6743','422758']
].map(p=>p.map(s=>'#'+s));
function stepsY(x){
 if(x<=24||x>=65)return 30;
 if(x<=36)return 30-Math.round((x-24)/2);
 return x<=53?24:24+Math.round((x-53)/2)
}
function roadY(i,x){
 if(i===13)return 58+Math.round(5*Math.sin((x-6)*Math.PI/52));
 if(i===11||i===12)return 56+Math.round(5*Math.sin((x-6)*Math.PI/48));
 if(i===10)return 56+Math.round(6*Math.sin((x-6)*Math.PI/44));
 if(i===9)return 56+Math.round(5*Math.sin((x-6)*Math.PI/36));
 if(i===8){
  const rise=a=>Math.round(clamp(x-a,0,16)/2);
  return 52-rise(19)+rise(40)+rise(62)-rise(83)-rise(104)+rise(126)
 }
 if(i===7){
  const rise=(a,length)=>Math.round(clamp(x-a,0,length)*8/length);
  return 48-rise(18,18)+rise(40,18)+rise(64,16)-rise(86,18)-rise(110,16)
 }
 if(i===6)return 47-Math.round(clamp(x-20,0,16)*7/16)+Math.round(clamp(x-44,0,16)*7/16)+Math.round(clamp(x-68,0,16)*7/16)-Math.round(clamp(x-92,0,16)*7/16);
 if(i===5)return 51-Math.round(clamp(x-19,0,16)/2)+Math.round(clamp(x-42,0,16)/2)-Math.round(clamp(x-64,0,16)/2)+Math.round(clamp(x-86,0,16)/2);
 if(i===4)return 49-Math.round(clamp(x-20,0,16)/2)+Math.round(clamp(x-43,0,12)/2)-Math.round(clamp(x-64,0,20)/2);
 if(i===3)return 40-Math.round(clamp(x-20,0,14)/2)+Math.round(clamp(x-42,0,14)/2)-Math.round(clamp(x-64,0,14)/2);
 if(i===2)return 36-Math.round(clamp(x-21,0,14)/2)+Math.round(clamp(x-51,0,20)/2);
 if(i===1)return stepsY(x);
 if(i===0)return 27;
 if(i===14)return 76-Math.round((x-4)*.08)+Math.round(4*Math.sin((x-4)*Math.PI/56));
 const a=[0,1,-1,1,-1,-1,0,1,-1,1,-1,0,1,0][i];
 const v=(x-28)/(roadWidth(i)-33);
 return 18+Math.round(Math.sin((x-28)*(.19+i%3*.04))*[3,-4,3,-4,3,4,-5,4,3,-4,4,-5,4,-4][i]*Math.min(1,Math.max(0,(Math.abs(x-28)-5)/4))+v*a*2)
}
let lastTrail;
function buildRoad(i){
 if(lastTrail?.i===i)return lastTrail;
 if(i===0)return lastTrail=buildPier();
 if(i===1)return lastTrail=buildCoralSteps();
 if(i===2)return lastTrail=buildCinderCut();
 if(i===3)return lastTrail=buildFernway();
 if(i===4)return lastTrail=buildCopperHeights();
 if(i===5)return lastTrail=buildAuroraSpine();
 if(i===6)return lastTrail=buildCloudwalk();
 if(i===7)return lastTrail=buildFoundryRun();
 if(i===8)return lastTrail=buildLanternMarsh();
 if(i===10)return lastTrail=buildMirrorShoals();
 if(i===11)return lastTrail=buildPearlTrench();
 if(i===12)return lastTrail=buildCinderfallRift();
 if(i===13)return lastTrail=buildMoonpetalWay();
 if(i===14)return lastTrail=buildDawnAscent();
 if(i===9)return lastTrail=buildBeaconStrait();
 const W=roadWidth(i),H=38,cv=tileCanvas(W*16,H*16),c=cv.getContext('2d'),r=pencil(c),rand=prng(48717+i*5399);
 const [deep,shallow,foam,turf,hi,edge,dust,flag,shade]=routeTones[i],mc='#24213d',light='#fff7c8';
 const path=new Set(),blocked=new Set(),surf=[],glints=[],trees=[],j=i%2?40:15;
 const post={x:j,y:roadY(i,j)-7},bridge=i===0||i===1||i===8||i===9||i===10||i===11;
 const circle=(x,y,w,h,col)=>{
  for(let b=-h;b<=h;b++){const a=Math.round(w*Math.sqrt(1-b*b/(h*h)));r(x-a,y+b,2*a+1,1,col)}
 };
 const bar=(x,y,w,h,col,stroke)=>{r(x-1,y-1,w+2,h+2,stroke||mc);r(x,y,w,h,col)};
 const pad=(x,y,a,b)=>{for(let u=x-a;u<=x+a;u++)for(let v=y-b;v<=y+b;v++)path.add(u+','+v)};
 for(let x=3;x<=W-4;x++)pad(x,roadY(i,x),0,1);
 pad(28,18,3,2);
 for(let n=0;n<rivalCount(i);n++){
  const x=rivalX(i,n);pad(x,roadY(i,x),2,2)
 }
 for(let y=post.y;y<=roadY(i,j);y++)pad(j,y,1,0);
 pad(j,post.y,2,1);
 for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(!path.has(x+','+y))blocked.add(x+','+y);
 const centre=x=>roadY(i,clamp(Math.floor(x/16),3,W-4))*16+8;
 const falls=[];
 {
 r(0,0,W*16,H*16,deep);
 // Ripple bands with irregular shallow banks. Ash, sea, mist or clouds depending on region.
 for(let k=0;k<1550;k++){
  const x=rand()*cv.width,y=rand()*cv.height,w=5+rand()*47;
  r(x,y,w,1+Math.floor(rand()*3),k%2?shallow+'60':shade+'57');
  if(k%6===0){r(x+3,y+2,7,1,foam+'9c');surf.push([x,y,k])}
 }
 if(i===6||i===4)for(let k=0;k<73;k++){
  const x=rand()*cv.width,y=rand()*cv.height;
  for(let a=0;a<5;a++){
   const h=Math.round(6+rand()*10),v=y+rand()*5;
   circle(x+a*16,v+6,h*2,h,shallow);circle(x+a*16,v,h*2,h,foam)
  }
 }
 // Offshore details are a separate layer, behind all walkable banks.
 const tide=prng(726951+i*90),pick=n=>Math.floor(tide()*n);
 function sail(x,y,dir,col){
  circle(x,y+2,29,5,shallow);
  for(let k=0;k<7;k++)r(x-dir*(24+k*2),y+k-3,3+pick(10),1,foam+'ad');
  for(let k=0;k<8;k++){
   r(x-23+k,y-8+k,45-k*2,1,mc);
   if(k<6)r(x-20+k,y-8+k,40-k*2,1,k<2?'#fff8ce':k<4?col:'#ac533e')
  }
  bar(x-1,y-44,2,36,'#eda652');
  for(let k=0;k<8;k++)r(x+dir*(k+2),y-44+Math.floor(k/3),2,6-Math.floor(k*.6),col);
  for(const side of [-1,1])for(let a=0;a<28;a++){
   const w=Math.ceil(a*(dir===side?.48:.66)),u=side<0?x-3-w:x+3;
   r(u-1,y-38+a,w+2,2,'#29405d');
   r(u,y-38+a,w,1,a>=23&&a<26?col:side<0?'#fff8d1':'#ace8ed');
   if(a>4)r(u,y-38+a,1,1,'#ffffff')
  }
  for(let k=0;k<4;k++)r(x-12+pick(16),y+5+k*3,5+pick(7),1,k%2?foam+'ac':deep)
 }
 function palm(x,y,dir){
  circle(x,y,9,3,'#90504988');
  for(let a=0;a<26;a++){
   const u=x+Math.round(dir*5*Math.sin(a/14));
   r(u-3,y-a,7,2,'#683742');r(u-2,y-a,5,1,a%5?'#d57c44':'#a55640');r(u-2,y-a,2,1,a%5?'#ffd571':'#eda752')
  }
  x+=5*dir;y-=25;
  for(const [dx,dy] of [[-9,-12],[13,-10],[-21,2],[20,4],[-13,13],[10,14]]){
   for(let a=0;a<=18;a++){
    const q=a/18,f=Math.sin(q*Math.PI),u=x+dx*q,v=y+dy*q-8*f,w=Math.round(f*3)+1;
    r(u-w,v-w,w*2+2,2*w+3,'#174757');r(u-w,v-w+1,w*2,2*w,'#288464');
    r(u-w,v-w,w*2,w+1,'#41af63');r(u-w,v-w,w+1,1,'#c4ed69')
   }
  }
  for(const [u,v] of [[0,1],[-5,4],[2,5]]){circle(x+u,y+v,3,3,'#773c3c');r(x+u-1,y+v-2,3,2,gold)}
 }
 function fan(x,y){
  for(let a=-2;a<=2;a++){
   const h=9+pick(13),coral=a%2?'#fd6d87':'#ec93de';
   for(let k=0;k<h;k++){
    const u=x+a*Math.min(k,6)+Math.round(Math.sin(k*.6));
    r(u-2,y-k-1,6,5,'#653174');r(u-1,y-k,4,3,coral);r(u-1,y-k,2,1,'#ffd2b7');
    if(k===h-1)r(u-1,y-k,4,2,light)
   }
  }
 }
 function shard(x,y,n){
  for(let k=-1;k<=1;k++){
   const h=k?Math.floor(n*.6):n;
   for(let a=0;a<h;a++){
    const w=Math.min(7,a+1),u=x+k*(8+Math.round((h-a)/3)),v=y-h+a;
    r(u-w-1,v,w*2+3,2,'#394b8b');r(u-w,v,w*2+1,1,i===5?'#5187df':'#6654a6');
    r(u-w,v,w,1,i===5?'#83edfd':'#a485f7');r(u-1,v,2,1,foam);
    if(a<9)r(u-w,v,w,1,'#f5feff')
   }
   r(x+k*8-6,y,12,2,foam)
  }
  glints.push([x,y-n+6])
 }
 function geyser(x,y){
  circle(x,y,23,6,'#ad2b2e');circle(x,y,19,4,'#ff6429');circle(x,y,13,2,foam);
  for(let a=0;a<30;a++){
   const w=Math.floor(9-a*.3),u=x+Math.sin(a*.38)*2;
   r(u-w-2,y-a,2*w+4,2,'#ec4228');r(u-w,y-a,2*w,1,'#ff8a26');
   r(u-w,y-a,w+1,1,a<20?'#fff696':'#ffcd40')
  }
  for(let k=0;k<12;k++){
   const u=x+pick(31)-15,v=y-42+pick(22);
   r(u,v,2,4,'#f45227');r(u,v,2,2,foam);if(k%3===0)glints.push([u,v])
  }
 }
 function coil(x,y){
  for(const d of [-1,1])for(let k=0;k<45;k++){
   const u=x+d*(10-Math.round(k*.15));
   r(u-2,y-k,5,1,mc);r(u-1,y-k,3,1,k%7===0?light:'#cb744b')
  }
  for(let a=0;a<5;a++){
   const u=13-a,v=y-15-a*6;
   bar(x-u,v,u*2,3,'#e68557');r(x-u,v,2*u-3,1,gold);r(x-2,v-2,4,1,foam)
  }
  bar(x-1,y-55,2,13,gold);circle(x,y-56,6,6,'#8567a5');circle(x,y-56,4,4,flag);r(x-2,y-59,3,3,light);
  glints.push([x,y-52])
 }
 function balloon(x,y,col){
  bar(x-6,y-6,12,7,'#b45c4c');r(x-6,y-5,12,2,gold);
  for(let a=-1;a<=1;a+=2)r(x+5*a,y-18,1,12,mc);
  circle(x,y-33,19,22,mc);circle(x,y-33,18,21,col);circle(x,y-34,12,20,light);circle(x,y-34,6,20,col);
  r(x-14,y-43,4,4,'#ffffff');bar(x-6,y-14,12,3,gold)
 }
 function viaduct(y){
  for(let x=0;x<cv.width;x+=72){
   bar(x-4,y+6,8,27,'#714058');
   for(let k=0;k<24;k++){
    r(x-k-5,y+32-k,3,2,'#734756');r(x+k+3,y+32-k,3,2,'#804f60')
   }
   circle(x,y+34,16,4,mc);circle(x,y+33,13,3,'#945458');
   bar(x-8,y+26,16,5,shade);r(x-7,y+27,11,1,flag);r(x-3,y+7,2,19,'#c38465')
  }
  r(0,y+6,cv.width,6,mc);r(0,y+8,cv.width,2,'#a4646b');
  for(let x=0;x<cv.width;x+=8)bar(x-2,y-8,5,17,'#8e5360');
  for(const d of [-6,6]){bar(0,y+d,cv.width,2,'#9d8295');r(0,y+d,cv.width,1,light)}
 }
 function rail(x,y){
  for(let k=-1;k<=1;k++){
   const u=x+25*k;
   for(const s of [-7,7]){circle(u+s,y+6,4,4,mc);circle(u+s,y+6,2,2,gold)}
   bar(u-10,y-9,20,12,'#ae4f39');bar(u-9,y-12,18,5,shade);
   r(u-9,y-2,18,2,flag);r(u-9,y-5,3,8,gold);
   for(let a=0;a<6;a++)r(u-8+pick(12),y-13-pick(3),5,4,k?'#837698':'#ff7235')
  }
 }
 function padIsland(x,y,w,h){
  if(i===6)for(let a=-2;a<=2;a++){const b=pick(10);circle(x+a*12,y+b,20,14,shallow);circle(x+a*12,y+b-3,20,12,foam)}
  for(const [dy,extra,ink] of [[8,8,shallow],[7,4,foam],[5,2,mc],[4,1,edge],[2,0,shade],[0,0,i===0?edge:turf]]){
   circle(x,y+dy,w+extra,h+Math.floor(extra*.65),ink)
  }
  for(let k=0;k<18;k++)r(x+pick(w*1.55)-w*.8,y+pick(h)-h*.5,1+pick(4),1,k%2?hi:shade+'70')
 }
 if(i===7)for(const y of [65,545]){
  viaduct(y);
  for(const x of y===65?[130,414,770]:[242,562,850])rail(x,y)
 }
 // Two irregular belts of rocks, trees and destination-specific landmarks.
 for(const s of [-1,1])for(let k=0;k<9;k++){
  const x=29+k*103+pick(42),v=centre(x),y=v+s*(bridge?103+pick(38):119+pick(39));
  const alt=k%2===(s<0?1:0);
  if(s<0&&Math.abs(x-px(j))<83)continue;
  if(!i&&alt){sail(x,y+(s<0?-22:k===2?116:52),s,k%3?flag:'#37bcb7');continue}
  if(i===2&&alt){geyser(x,y);continue}
  if(i===6&&alt){balloon(x,y,k%3?flag:'#389ac9');continue}
  if(i===7&&alt)continue;
  if(i===1&&alt){fan(x,y);continue}
  if(i===8&&alt){circle(x,y,15,6,turf);circle(x-2,y-3,15,6,hi);flower(c,x-1,y-6,2);continue}
  padIsland(x,y,20+pick(19),11+pick(10));
  switch(i){
   case 0:
    if(k%3===0)palm(x-11*s,y+6,-s);
    palm(x+3*s,y,s);leaves(c,x-13*s,y+5,6,k+45);break;
   case 1:fan(x-8,y);shard(x+10,y+3,17);break;
   case 2:stone(x-10,y);geyser(x+12,y+4);break;
   case 3:for(let a=-1;a<=1;a++)leaves(c,x+17*a,y+6*Math.abs(a),11+pick(8),542+k+a*65,k%3);flower(c,x+7,y+6,k%3);break;
   case 4:if(alt)coil(x,y);else shard(x,y,30);break;
   case 5:if(alt)pine(x-5,y);shard(x+7,y+5,alt?20:41);break;
   case 6:leaves(c,x,y,14,k+45);flower(c,x+13,y+3,k%3);break;
   case 7:stone(x-12,y);bar(x+7,y-33,10,34,'#8d565e');bar(x+4,y-36,16,6,flag);r(x+10,y-29,3,21,gold);break;
   case 8:mushroom(x-7,y);if(alt)mushroom(x+7,y+3);else lantern(c,x+11,y+3);break
  }
 }
 for(let k=0;k<72;k++){
  const x=pick(cv.width),y=pick(cv.height);
  if(Math.abs(y-centre(x))<172||k%3!==0)continue;
  if(i===0||i===1||i===8){
   circle(x,y,16,4,shallow);
   if(i!==8)r(x-10,y+1,17,1,foam);
   if(i===8){circle(x,y-1,10,4,hi);flower(c,x-3,y-4,2)}
   else if(i===1)fan(x,y);
   else if(k%2===0){bar(x-3,y-8,6,10,flag);r(x-3,y-5,6,3,light);r(x,y-13,1,5,mc);r(x,y-13,5,2,gold)}
   else{circle(x,y-2,8,4,shade);circle(x-2,y-3,6,3,edge)}
  }else if(i===2&&k%2===0)geyser(x,y);
  else if(i===5){circle(x,y,19,6,shallow);circle(x,y-3,18,5,turf);r(x-7,y-4,9,1,hi)}
  else if(i===3){circle(x,y,10,4,turf);flower(c,x,y-4,k%3)}
 }

 // Paint the cliffs in successive stepped strata, then the meadow above each.
 const islands=[];
 for(let x=3;x<W-3;x+=2){
  const side=Math.abs(x-28),span=x===j?145:33+rand()*29+Math.cos(x*.45+i)*15;
  if(bridge&&x!==j&&side>4&&Math.abs(x-j)>3&&Math.abs(x-(56-j))>3)continue;
  if(!bridge&&(x===9+i%3*2||x===35+i%3*2))continue;
  islands.push([px(x),centre(px(x)),Math.round(x===j?52:33+rand()*14),Math.round(span+(side<4?17:0))])
 }
 islands.push([px(j),py(post.y),62,46],[px(28),py(18),80,72]);
 for(const [add,dy,col] of [[10,15,shallow],[5,15,foam],[3,14,shade],[2,11,mc],[1,10,edge],[0,5,shade],[0,3,hi],[0,0,turf]]){
  for(const [x,y,w,h] of islands)circle(x,y+dy,w+add,h+add,col)
 }
 for(let k=0;k<3000;k++){
  let [x,y,w,h]=islands[k%islands.length];const a=rand()*6.28,b=Math.sqrt(rand())*.94;
  x+=Math.cos(a)*w*b;y+=Math.sin(a)*h*b;
  r(x,y,2+Math.round(rand()*6),2,k%4?turf:hi+'ad');
  if(k%13===0){
   r(x,y-3,1,4,shade);r(x-2,y-2,1,2,hi);r(x+2,y-2,1,3,hi);
   if(k%3===0){r(x-1,y-5,4,3,k%2?flag:light);r(x,y-4,2,1,gold)}
  }
 }
 const board=x=>bridge&&(x<24||x>32)&&Math.abs(x-j)>2||Math.abs(x-(i%2?20:37))<3||i===7;
 for(const k of path){
  const [x,y]=k.split(',').map(Number),u=x*16,v=y*16;
  const exposed=(dx,dy)=>!path.has((x+dx)+','+(y+dy));
  if(board(x)){
   const metal=i===7;
   r(u,v,16,16,mc);
   for(let a=0;a<2;a++){
    const l=u+8*a;
    r(l,v,7,16,metal?'#84768a':i===8?'#a96158':'#b9714c');
    r(l,v,7,2,metal?'#b1a1aa':i===8?'#d99069':'#edac69');
    r(l+1,v+2,1,11,metal?'#a199a7':'#e89766');
    r(l+4,v+3,1,2,mc);r(l+4,v+7,1,6,shade+'66')
   }
   if(exposed(0,1)){r(u,v+14,16,2,mc);r(u,v+16,16,4,'#65374a');r(u,v+20,16,2,mc)}
  }else{
   r(u,v,16,16,dust);
   for(let a=0;a<7;a++)r(u+rand()*13,v+rand()*14,2,1,a%3?light+'63':shade+'64');
   for(const [dx,dy] of [[0,-1],[1,0],[0,1],[-1,0]])if(exposed(dx,dy)){
    r(u+(dx===1?14:0),v+(dy===1?14:0),dx?2:16,dy?2:16,dy>0?light:shade+'96')
   }
  }
 }
 function pine(x,y,z){
  bar(x-3,y-15,6,15,'#824c39');
  for(let j=0;j<3;j++){
   for(let k=0;k<13;k++){
    const width=Math.round((14-3*j)*(k+3)/15);
    const yy=y-24-j*10+k;
    r(x-width,yy,2*width,2,k>10?shade:i===5?'#397299':'#265f56');
    r(x-width+1,yy,width*1.46,1,i===5?'#88cde2':'#519956');
    if(k<8||k%3===0)r(x-width+1,yy,width,1,i===5?'#efffff':hi)
   }
  }
 }
 function stone(x,y){
  const polar=i===5||i===4;
  for(let j=0;j<3;j++){
   const u=x+j*8-9,k=j===1?22:14;
   for(let a=0;a<k;a++){
    const w=Math.min(a+1,6),v=y-k+a;
    r(u-w,v,w*2,2,mc);r(u-w+1,v,Math.max(1,w*2-2),1,shade);
    r(u-w+1,v,Math.max(1,w),1,polar?foam:edge);r(u,v,2,1,i===7?flag:hi)
   }
  }
 }
 function mushroom(x,y){
  bar(x-3,y-22,6,21,'#5a5b9c');r(x-2,y-20,2,17,'#ffb3fd');
  for(let k=0;k<12;k++){
   const w=Math.round(Math.sqrt(144-(k-11)*(k-11))*1.32);
   r(x-w,y-31+k,w*2,3,mc);r(x-w+1,y-31+k,w*2-1,1,k>8?'#7942a8':k>4?'#ac5ac4':flag)
  }
  r(x-8,y-26,3,3,light);r(x+3,y-29,5,3,light);r(x+9,y-24,3,2,light);
  r(x-8,y-18,16,1,flag);glints.push([x,y-20])
 }
 // Cluster silhouettes along the banks. Keep their crowns clear of the walkable strip.
 for(const [u,v,w,h] of islands)for(const side of [-1,1]){
  for(let k=0;k<3;k++){
   const x=u+(k-1)*21+rand()*6,y=Math.round(v+side*(h*.74+rand()*7));
   const tile=Math.floor(x/16),delta=y-centre(x);
   if(x<6||x>cv.width-7||delta>-35&&delta<72||Math.abs(tile-j)<4&&delta<36||Math.abs(tile-28)<4)continue;
   trees.push([x,y])
  }
 }
 trees.sort((a,b)=>a[1]-b[1]).forEach(([x,y],k)=>{
  if(i===8&&k%3)mushroom(x,y);
  else if(i===0&&k%3===0&&Math.abs(x-px(j))>66)palm(x,y,1);
  else if(i===1&&k%2===0)fan(x,y);
  else if(i===5||i===4&&k%3===0)pine(x,y,k);
  else if(i===1||i===2||i===7||i===8||k%7===0)stone(x,y);
  else leaves(c,x,y,k%3===0?9:15,3026+k,i%3)
 });
 // Small border gardens frame the checkpoint without crossing its path.
 for(const side of [-1,1]){
  const x=px(28)+side*45,y=py(18)+57;
  if(i===8)mushroom(x,y);
  else if(i===5||i===4||i===7)shard(x,y,16);
  else if(i===1)fan(x,y);
  else if(i===2)stone(x,y);
  else{leaves(c,x,y,9,75+i+side,1);flower(c,x-side*12,y,i%3)}
  const u=px(j)+side*40,v=py(post.y)-4;
  if(!i)palm(u,v,side);
  else if(i===1)fan(u,v);
  else if(i===4||i===5)shard(u,v,28);
  else if(i===2||i===7)stone(u,v);
  else if(i===8)mushroom(u,v);
  else leaves(c,u,v,15,135+side)
 }
 // Dock rails, lamps and the rally circle around the rival.
 for(let x=3;x<=W-4;x++){
  const y=roadY(i,x);
  if(x===j||Math.abs(x-28)<5)continue;
  if(board(x)&&Math.abs(x-j)>2){
   for(const dy of [-1,2]){
    const v=(y+dy)*16-2;
    r(16*x,v,16,3,mc);r(16*x,v,16,1,'#e9ac74');
    if(x%2===0){bar(px(x)-3,v-9,6,12,'#995747');r(px(x)-3,v-8,6,3,'#ffd584')}
   }
  }
  if(x%7===0&&Math.abs(x-j)>3){lantern(c,px(x),py(y-2));glints.push([px(x),py(y-2)-21])}
 }
 }
 const cx=px(28),cy=py(18);
 // Three angled scanner marks form the seal on the rally floor and banners.
 function seal(x,y,n){
  for(const d of [-1,0,1]){
   const h=(d===0?10:7)*n;
   for(let k=0;k<h;k++){
    const u=x+d*5*n+Math.floor((h/2-k)*.42)-n,v=y+k-Math.floor(h/2);
    r(u-1,v,3*n+1,2,mc);
    r(u,v,3*n-1,1,d===0?gold:light)
   }
  }
 }
 for(const [a,h,col] of [[55,30,mc],[53,28,gold],[51,26,shade],[46,23,flag],[43,21,mc]]){
  circle(cx,cy,a,h,col)
 }
 for(const side of [-1,1])for(let t=0;t<3;t++){
  const u=cx+side*(23+6*t);
  for(let b=-6;b<=6;b++)r(u+side*Math.floor((6-Math.abs(b))/2),cy+5+b,2,1,t===0?gold:flag)
 }
 seal(cx,cy+9,2);
 for(const x of [cx-43,cx+43]){
  bar(x-2,cy-83,4,43,'#ae6648');bar(x-16,cy-84,32,2,gold);
  r(x-12,cy-81,25,28,mc);r(x-11,cy-81,23,25,flag);
  for(let a=0;a<10;a++){r(x-11+a,cy-56+a,23-2*a,1,mc);r(x-10+a,cy-57+a,21-2*a,1,flag)}
  seal(x,cy-68,1);bar(x-6,cy-45,12,6,edge)
 }
 for(const x of [4,W-5]){
  const u=px(x),v=py(roadY(i,x));
  for(const k of [-1,1]){
   bar(u+16*k-3,v-38,6,37,'#8e5142');r(u+16*k-2,v-34,2,29,'#ffc571')
  }
  bar(u-22,v-43,44,11,'#5e3542');r(u-21,v-42,42,2,gold);
  for(let k=0;k<3;k++)for(let a=-3;a<=3;a++)r(u+(x===4?-1:1)*(k*7+2-Math.abs(a))-7*(x===4?-1:1),v-38+a,2,1,light)
 }
 const a=px(j),b=py(post.y);
 bar(a-4,b-23,8,23,'#794943');bar(a-16,b-32,32,19,'#a3664f');
 r(a-15,b-30,30,14,'#fbdfa2');r(a-11,b-27,12,2,'#995548');r(a-11,b-23,18,1,mc);
 r(a+6,b-21,6,4,flag);lantern(c,a-24,b);
 lastTrail={i,cv,W,H,blocked,surf,glints,falls,post,decor:[]};return lastTrail
}
function roadDetails(c,t){
 const r=pencil(c),s=progress.roads,i=s.active;
 if(i===0)pier.paint(c,t);
 if(i===1)steps.paint(c,t);
 if(i===2)cut.paint(c,t);
 if(i===3)fern.paint(c,t);
 if(i===4)copper.paint(c,t);
 if(i===5)aurora.paint(c,t);
 if(i===6)cloudwalk.paint(c,t);
 if(i===7)foundryRun.paint(c,t);
 if(i===8)lanternMarsh.paint(c,t);
 if(i===9)beaconStrait.paint(c,t);
 if(i===10)mirrorShoals.paint(c,t);
 if(i===11)pearlTrench.paint(c,t);
 if(i===12)cinderfallRift.paint(c,t);
 if(i===13)moonpetalWay.paint(c,t);
 if(i===14)dawnAscent.paint(c,t);
 for(const [x,y,k] of world.surf){
  if(world.blocked.has(Math.floor(x/16)+','+Math.floor(y/16))&&Math.sin(k+t/431)>.62)r(x+Math.sin(k+t/508)*5,y,4+k%5,1,'#fffcd7ae')
 }
 for(const [x,y] of world.glints){
  const f=Math.sin(t/510+x)*2;r(x+f,y-5,2,2,'#fffdbb')
 }
 if(!s.notes.includes(i)){
  const u=px(world.post.x),v=py(world.post.y)-41+Math.round(Math.sin(t/360)*2);
  r(u-4,v,9,1,gold);r(u,v-4,1,9,cream)
 }
 const gate=nextGate(i);
 if(!Number.isFinite(gate)||i===0&&pier.outage()||i===1&&steps.surge()||i===2&&cut.fire()||i===3&&fern.tangled()||i===4&&copper.fault())return;
 const x=px(gate),y=py(roadY(i,gate));
 for(const k of [-1,1]){
  lantern(c,x,y+k*42);
  if(!s.won.includes(i))for(let j=0;j<6;j++){
   const v=y+k*(j*7+4);r(x-2,v,5,5,'#62283e');r(x-1,v,3,3,'#ff9663')
  }
 }
}
