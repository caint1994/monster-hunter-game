
// ── roads.js ──
'use strict';
// Stable journey IDs. Future regions append to this list without changing old saves.
// A road is a walkable scene between its endpoints. Finishing a duel never sets a chapter flag.
const districts=[
 ['Genesis City','city lab arena shop home lighthouse clinic postoffice cafe museum','Genesis Lab · Harbour · Training Arena','Meet Dr. Lyra and restore the harbour relays.',22,18],
 ['Tidal Coast','coast cove inn forge brineMedic brineMart lanternHouse brineArchive boatYard surfClinic fishMarket sailLoft tideLab lifeboat stormTower','Tide Lab · Storm Tower · Brinebell Cove','Ring the bell and visit Angler Sol.',8,19],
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
 ['Emberdeep','emberdeep crucible','Cooling towers · Bell court · Crucible','Wake the First Bell and answer the call.',32,45],
 ['The Wellspring','wellspring sourcehall','Mirror shrines · Moonbridge · Source Hall','Reach the hatchling across the water.',34,49],
 ['The Awakening','awakening skyvault','Three anchors · Sky Vault · East lookout','Free Krakenor and bring Tideclaw home.',36,52]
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
 ['“I found a bell below the sea.','Your partner knows the way.”'],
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
const newRoads=()=>({trench:newTrench(),shoals:newShoals(),strait:newStrait(),marsh:newMarsh(),foundry:newRun(),cloud:newCloud(),aurora:newAurora(),copper:newCopper(),fern:newFern(),cut:newCut(),steps:newSteps(),won:[],beaten:[],notes:[],active:-1,back:false,pier:{power:false,angler:false,found:[],used:0}});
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
function takeRoad(i,back=false){
 if(!roadOpen(i)||back&&!districtVisited(i+1))return;
 if(!back&&!progress.roads.won.includes(i)&&typeof towns!=='undefined'&&towns.blockDeparture(i))return;
 const s=progress.roads;
 s.active=i;s.back=back;
 closePanel();placeRoad(false);remember()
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
 areaNames.trail='R'+d.number+'  ·  '+d.name;
 for(const o of roadRivals())names[o.kind]=routeTrainer(i,o.n).name;
 const x=back?roadWidth(i)-7:won.includes(i)?(resume?roadWidth(i)-9:6):i===0&&progress.roads.pier.power?31:i===1&&progress.roads.steps.clear?67:roadWins(i)?rivalX(i,roadWins(i)-1)+3:6;
 place('trail',x,roadY(i,x),back?'left':'right');
 toast(resume?'Back on '+d.name:'Route '+d.number+'  ·  '+d.name);
 if(i===5&&!resume&&!back&&!roadWins(i)&&!progress.roads.aurora.step)aurora.call();
 if(i===6&&!resume&&!back&&!roadWins(i)&&!progress.roads.cloud.step)cloudwalk.arrive();
 if(i===7&&!resume&&!back&&!roadWins(i)&&!progress.roads.foundry.step)foundryRun.arrive();
 if(i===8&&!resume&&!back&&!roadWins(i)&&!progress.roads.marsh.step)lanternMarsh.arrive();
 if(i===9&&!resume&&!back&&!roadWins(i)&&!progress.roads.strait.step)beaconStrait.arrive();
 if(i===10&&!resume&&!back&&!roadWins(i)&&!progress.roads.shoals.step)mirrorShoals.arrive();
 if(i===11&&!resume&&!back&&!roadWins(i)&&!progress.roads.trench.step)pearlTrench.arrive();
 hasMoved=true
}
function leaveRoad(east){
 if(!onRoad())return;
 const s=progress.roads,i=s.active,d=crossings[i];
 if(!d)return;
 if(east&&!s.won.includes(i)){go(roadGoal().target);return}
 if(d.type==='ascentRide')return crossAscent(east);
 if(d.type==='originRide')return crossMoonpetal(east);
 if(d.type==='kilnRide')return crossRift(east);
 if(d.type==='bellRide')return divePearl(east);
 if(d.type==='isleRide')return starDeparture(east);
 if(d.type==='portRide')return arrivePort(east);
 // Keep the last safe checkpoint until the arrival actually commits.
 const extra=d.type==='shaftRide'?{down:east}:d.type==='fenTrain'?{toFen:east}:{to:east?d.east:d.west};
 pause();modal={type:d.type,...extra,started:now};until=0
}
function travelKnown(i){
 if(!districtVisited(i)||!Number.isInteger(i)||i<0||i>progress.roads.won.length)return;
 const d=districts[i];
 enterRegion(d.areas[0],d.x,d.y,'up');toast(d.name)
}
// IDs without a suffix keep the original route leader and seeded lineup.
function rivalCount(i){return 2+Math.round(8*i/14)}
// Subsequent crossings keep their original growth curve once it overtakes the Steps.
function roadWidth(i){return i===0?63:i===5?120:i===6?128:i===7?144:i===8?160:i===9?176:i===10?192:i===11?216:Math.max(95+i,57+8*i)}
function rivalX(i,n){
 if(i===11)return 18+24*n;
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
 return [...roadRivals().map(o=>({...o,type:'person',name:names[o.kind],action:o.n<roadWins(i)?'Rematch':'Battle'})),
  sign('westRoad',i===1?'Brinebell Cove':i===3?'Emberfall':districts[i].name,4,roadY(i,4),'Travel'),
  sign('eastRoad',districts[i+1].name,east,roadY(i,east),'Travel'),
  sign('roadNote',notes.includes(i)?'Chart scrap ✓':'Chart scrap',world.post.x,world.post.y,notes.includes(i)?'Read':'Look',42,31),
  ...(i===0?pier.objects():i===1?steps.objects():i===2?cut.objects():i===3?fern.objects():i===4?copper.objects():i===5?aurora.objects():i===6?cloudwalk.objects():i===7?foundryRun.objects():i===8?lanternMarsh.objects():i===9?beaconStrait.objects():i===10?mirrorShoals.objects():i===11?pearlTrench.objects():[])]
}
function roadGoal(){
 const {active:i,won,back}=progress.roads,n=roadWins(i);
 if(i===10&&mirrorShoals.tracing())return mirrorShoals.goal();
 if(i===11&&pearlTrench.tracing())return pearlTrench.goal();
 if(i===9&&beaconStrait.tracing())return beaconStrait.goal();
 if(i===8&&lanternMarsh.tracing())return lanternMarsh.goal();
 if(i===7&&foundryRun.tracing())return foundryRun.goal();
 if(i===6&&cloudwalk.tracing())return cloudwalk.goal();
 if(i===5&&aurora.investigating())return aurora.goal();
 if(i===4&&copper.fault())return copper.goal();
 if(i===3&&fern.tangled())return fern.goal();
 if(i===3&&won.includes(i)&&back)return {target:'westRoad',title:'To Emberfall'};
 if(i===2&&cut.fire())return cut.goal();
 if(i===1&&steps.surge())return {target:'stepsBeast',title:'Stop Coralith'};
 if(i===1&&won.includes(i)&&back)return {target:'westRoad',title:'To Brinebell Cove'};
 if(i===0&&pier.outage())return {target:'pierVolt',title:'Stop Voltrix'};
 if(!won.includes(i))return {target:n?'roadRival'+n:'roadRival',title:(n+1)+'/'+rivalCount(i)+' · '+routeTrainer(i,n).name};
 return {target:back?'westRoad':'eastRoad',title:'To '+districts[back?i:i+1].name}
}
function meetRoad(o){
 const s=progress.roads,i=s.active;
 if(i===10&&o.shoal)return mirrorShoals.meet(o);
 if(i===11&&o.trench)return pearlTrench.meet(o);
 if(i===10&&o.kind.startsWith('roadRival')&&mirrorShoals.locked(o.n))return go(roadGoal().target);
 if(i===11&&o.kind.startsWith('roadRival')&&pearlTrench.locked(o.n))return go(roadGoal().target);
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
 if(i===0&&o.kind==='roadRival1'&&pier.outage())return go('pierVolt');
 if(o.kind.startsWith('roadRival')){openPanel('rivalIntro',{i,n:o.n||0});return}
 if(o.kind==='roadNote'){
  if(!s.notes.includes(i)){s.notes.push(i);remember()}
  openPanel('chartNote',{i});return
 }
 if(o.kind==='eastRoad'||o.kind==='westRoad')leaveRoad(o.kind==='eastRoad')
}
function challengeRoad(i){
 if(!onRoad()||progress.roads.active!==i||!progress.stage||modal?.type!=='rivalIntro')return;
 const n=modal.n||0;
 if(i===10&&mirrorShoals.locked(n))return;
 if(i===11&&pearlTrench.locked(n))return;
 if(i===9&&beaconStrait.locked(n))return;
 if(i===8&&lanternMarsh.locked(n))return;
 if(i===7&&foundryRun.locked(n))return;
 if(i===6&&cloudwalk.locked(n))return;
 if(i===5&&aurora.locked(n))return;
 if(n>roadWins(i)||n>=rivalCount(i)||i===0&&n===1&&pier.outage()||i===1&&n===2&&steps.surge()||i===2&&n===2&&cut.fire()||i===3&&n===3&&fern.tangled()||i===4&&n===3&&copper.fault())return;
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
  if(i===9&&(n>roadWins(i)||beaconStrait.locked(n)))return;
  if(i===8&&(n>roadWins(i)||lanternMarsh.locked(n)))return;
  if(i===7&&(n>roadWins(i)||foundryRun.locked(n)))return;
  if(i===6&&(n>roadWins(6)||cloudwalk.locked(n)))return;
  if(i===5&&(n!==roadWins(5)&&!again||aurora.locked(n)))return;
  if(i===4&&n===3&&copper.fault())return;
  if(!again){
   (s.beaten??=[])[i]=n+1;
   if(n+1===rivalCount(i))s.won.push(i);
   remember(true)
  }
  openPanel('routeClear',{i,n,again})
 }else toast('Your progress is safe. Use Team or Town before retrying.')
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
 if(i===11)return 56+Math.round(5*Math.sin((x-6)*Math.PI/48));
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
 if(i===14){
  const d=(x-28)*24/(roadWidth(i)-33),s=Math.max(0,Math.abs(d)-5);
  return 18-Math.sign(d)*Math.round(s*.36+Math.sin(s*.43)*1.18)
 }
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
 const vents=[],falls=[];
 if(i===14){
  dawnTerrain(c,cv,path,post,centre,glints);
 }else if(i===13){
  moonpetalTerrain(c,cv,path,post,centre,glints,falls,surf);
 }else if(i===12){
  riftTerrain(c,cv,path,post,centre,glints,vents,falls);
 }else{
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
 lastTrail={i,cv,W,H,blocked,surf,glints,vents,falls,post,decor:[]};return lastTrail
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
 if(i===12)riftDetails(c,t);
 if(i===13)moonpetalDetails(c,t);
 if(i===14)dawnDetails(c,t);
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

// Cinderfall Rift. A cutaway through basalt columns, with pipes fed by
// the Undersea pumps, bright falls and a copper causeway above the flow.
function riftTerrain(c,cv,path,post,centre,glints,vents,falls){
 const {width:w,height:h}=cv,r=pencil(c),seed=prng(1447761),n=k=>Math.floor(seed()*k);
 const {sin,cos,round,abs,max,min,sqrt}=Math;
 const dark='#191932',amber='#ffbe4b',white='#fff5ad',aqua='#66f3e4',blue='#2193b7';
 const bed=['#251b3a','#462043','#662540','#962c39','#c8342c','#f44b28','#ff792e','#ffb835','#ffe865','#fff9bb'];
 const rock=[dark,'#28213e','#432845','#5c3450','#86405a','#ba5349','#f87240'];
 const iron=[dark,'#393050','#594065','#91556a','#b48177','#eab685','#ffda8d'];
 const copper=[dark,'#682738','#a6473a','#d16b3a','#fd9b46','#ffd86b','#fffcbb'];
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){const d=round(a*sqrt(1-(j/(b+.35))**2));r(x-d,y+j,2*d+1,1,k)}
 }
 function plate(x,y,w,h,p){
  r(x-1,y-1,w+2,h+2,p[0]);r(x,y,w,h,p[1]);r(x,y,w-2,h-2,p[3]);
  r(x+1,y+1,w-4,h-4,p[4]);r(x+1,y+1,w-4,1,p[6]);r(x+1,y+2,1,h-5,p[5])
 }
 // Moving seams in the lava are drawn separately, leaving the texture cached.
 const sheet=c.createImageData(w,h),pixels=new Uint32Array(sheet.data.buffer);
 const pixelsFor=bed.map(hex=>{
  const k=parseInt(hex.slice(1),16),rgba=new Uint8Array([k>>16,k>>8,k,255]);
  return new Uint32Array(rgba.buffer)[0]
 });
 const axis=Array.from({length:w/2},(_,i)=>centre(i*2));
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const u=x+9*sin(y*.13)+6*sin(y*.041+x*.032),v=y+8*sin(x*.035)+7*cos(x*.063+y*.052);
  const a=sin(u*.093+v*.07)+cos(u*.037-v*.128)+cos(v*.088+u*.018);
  const b=min(1,abs(y-axis[x/2])/235),j=y*w+x;
  const col=pixelsFor[max(0,min(8,round(5.29+a*1.16-b*1.57+n(3)*.2)))];
  pixels[j]=pixels[j+1]=pixels[j+w]=pixels[j+w+1]=col
 }
 c.putImageData(sheet,0,0);
 for(let k=0;k<3200;k++){
  const x=n(w),y=n(h);
  r(x,y,n(10)+2,1,k%6?bed[n(3)+4]+'95':white)
 }
 function column(x,y,d,e,col){
  const offset=round(d*.46);
  oval(x,y+3,d+3,offset+3,bed[5]);oval(x,y+3,d+1,offset+1,bed[8]);
  for(let j=-d;j<=d;j++){
   const shift=offset-round(max(0,abs(j)-d*.39)*.58);
   const ix=j<=-d+1||j>=d-1?0:j<-d*.4?3:j<=d*.47?2:1;
   r(x+j,y-e+shift,1,e,col[ix]);
   r(x+j,y+shift-n(2),1,2,col[ix+3]);
   if(ix&&j%5===1)r(x+j,y-e+shift+1,1,e*.7,col[ix+1]+'90')
  }
  for(let j=-offset;j<=offset;j++){
   const u=d-round(max(0,abs(j)-offset*.29)*1.18);
   r(x-u,y-e+j,2*u+1,1,col[0]);r(x-u+1,y-e+j,2*u-1,1,col[j<0?4:3]);
   if(j===offset)r(x-u,y-e+j,2*u,1,col[5])
  }
  for(let k=0;k<d*.6;k++)r(x+n(d)-d*.5,y-e+n(offset)-offset*.5,2+n(4),1,col[2])
 }
 for(let j=0;j<4;j++)for(let x=0;x<w+45;){
  const d=n(21)+10,e=n(47)+46;
  const y=round(centre(x)-286-42*cos(x*.023+j*.7)+j*49+n(23));
  column(x,y,d,e,rock);x+=d+n(d)+5
 }
 // Vertical chutes follow the roofline down to molten pools on the fault.
 function cascade(x,y,d){
  for(let i=-d-2;i<=d+2;i++){
   const edge=d-abs(i),u=x+i,v=y+n(5);
   r(u,0,1,v,bed[edge<0?2:edge<3?5:edge<6?7:i%15<4?8:9]);
   if(edge>1)for(let k=0;k<18;k++)r(u,n(y),n(2)+1,n(23)+2,bed[5+n(4)])
  }
  for(let k=0;k<7;k++)oval(x-d-10+n(d*2+20),y+n(4)-2,n(8)+5,n(5)+3,bed[6+n(4)]);
  for(let i=0;i<14;i++)r(x-d-17+n(2*d+34),y+5+n(11),2+n(9),2,bed[n(4)+6]);
  falls.push([x,y,d])
 }
 for(const [x,d] of [[12,22],[125,8],[146,4],[350,18],[501,7],[518,9],[678,25],[831,8],[852,15]])cascade(x,centre(x)-91-n(14),d);
 // Bedrock, side chimneys and lantern-blue crystal clusters.
 function crystal(x,y,h,lean){
  for(let j=0;j<=h;j++){
   const u=x+round(lean*j/h),v=y-j,d=max(0,round(min(5,(h-j)*.49,2+j*.46)));
   r(u-d-1,v,2*d+3,1,dark);r(u-d,v,2*d+1,1,blue);r(u-d,v,d,1,aqua);
   if(j>h*.4)r(u-d,v,2,1,'#dcfffd')
  }
  glints.push([x+lean,y-h+3])
 }
 for(let j=0;j<3;j++){
  for(let x=0;x<w;){
   const d=n(16)+12,e=n(31)+21,y=round(centre(x)+170+47*j+n(29));
   if(y-e>centre(x)+78){
    column(x,y,d,e,rock);
    if(n(4)===0)for(const dir of [-1,1,0])crystal(x+5*dir,y-e,dir?15:24,dir*6)
   }
   x+=n(32)+34
  }
 }
 function platform(x,y,a,b){
  for(const [i,k] of [bed[8],dark,rock[2],rock[4],rock[1],copper[4],dark,iron[2],iron[3]].entries()){
   oval(x,y+[17,16,12,9,7,1,0,0,-1][i],a-round(i*.7),b-round(i*.7),k)
  }
  for(let j=0;j<a*1.1;j++){
   const theta=n(360)*.017453,q=.72+n(15)/100;
   r(x+cos(theta)*a*q,y+sin(theta)*b*q,n(5)+1,1,iron[n(3)+1])
  }
 }
 function pylon(x,y){
  plate(x-8,y-29,17,32,iron);
  for(let j=0;j<3;j++)plate(x-12,y-7-j*9,25,6,copper);
  plate(x-7,y-35,15,12,iron);r(x-4,y-32,9,5,dark);r(x-3,y-31,7,3,aqua);
  plate(x-11,y-39,23,7,iron);oval(x,y-39,8,2,dark);oval(x,y-40,6,1,aqua);
  vents.push([x,y-40])
 }
 for(const x of [px(4),px(cv.width/16-5)]){
  const y=centre(x);
  platform(x,y,90,67);
  for(const side of [-1,1]){
   pylon(x+side*42,y-37);
   for(const a of [-1,0,1])crystal(x+side*39+a*6,y+46,a?14:23,a*6)
  }
 }
 const cx=px(28),cy=py(18),nx=px(post.x),ny=py(post.y);
 platform(cx,cy,101,78);
 platform(nx,ny,67,46);platform(nx,centre(nx),60,51);
 for(const side of [-1,1]){
  pylon(cx+side*76,cy-36);pylon(nx+side*42,ny+5);
  for(const a of [-1,0,1])crystal(cx+side*51+a*5,cy+51,a?14:22,a*6)
 }
 // The low guard rail follows the actual collision mask, including corners.
 for(const cell of path){
  const [x,y]=cell.split(',').map(Number),u=x*16,v=y*16;
  if(path.has(x+','+(y+1)))continue;
  plate(u-1,v+15,18,10,iron);
  r(u,v+19,16,2,'#bb502e');
  if(x%3===0){r(u,v+21,4,13,dark);r(u+1,v+21,2,11,copper[4])}
 }
 for(const cell of path){
  const [x,y]=cell.split(',').map(Number),u=x*16,v=y*16;
  const exposed=(dx,dy)=>!path.has((x+dx)+','+(y+dy));
  const light=(x+y)%2===0;
  r(u,v,16,16,'#663547');r(u,v,15,15,light?'#e8ab74':'#d99364');
  r(u,v,15,1,'#ffcd8c');r(u,v,1,15,'#efb885');
  for(let j=0;j<3;j++)r(u+2+n(9),v+2+n(9),2+n(3),1,light?'#e29b65':'#cd815d');
  for(const dy of [-1,1])if(exposed(0,dy)){
   const b=v+(dy===1?13:0);
   r(u,b,16,4,dark);r(u,b+1,16,2,copper[4]);r(u+4,b+1,5,2,iron[2]);r(u+13,b+1,2,2,amber);
   if(dy<0&&x%4===0&&abs(x-28)>5&&abs(x-15)>3){
    plate(u+3,b-13,10,17,copper);plate(u+1,b-17,14,7,iron);
    r(u+5,b-15,6,3,aqua);glints.push([u+7,b-11])
   }
  }
  for(const dx of [-1,1])if(exposed(dx,0)){
   const a=u+(dx===1?13:0);
   r(a,v,3,16,dark);r(a+1,v,1,16,copper[4]);
   for(let j=0;j<2;j++)r(a+1,v+j*8+2,1,4,iron[2])
  }
 }
 // A directional rhythm in the decking leads to the next bell.
 for(const x of [9,19,22,35,40,45,48]){
  const u=px(x),v=centre(u);
  for(let j=0;j<2;j++)for(const dir of [-1,1]){
   const a=u-7+j*6;
   for(let q=0;q<5;q++){
    r(a+q,v+dir*(4-q),4,2,copper[1]);r(a+q,v+dir*(4-q),2,1,white)
   }
  }
 }
}
function riftDetails(c,t){
 const r=pencil(c),{round,sin,cos}=Math;
 for(const [x,y,d] of world.falls)for(let i=0;i<9;i++){
  const f=(i*.617+t/1134+x)%1;
  r(x+sin(i*3.32)*d*.83,y*f,2,i%2?13:7,i%3?'#fffec3':'#ff8d38');
  r(x+cos(i*5.4)*(d+17)*f,y-3-sin(f*3.14)*12,2,2,'#fff5b3')
 }
 for(const [x,y] of world.vents)for(let j=0;j<7;j++){
  const f=(j*.145+t/1911+x*.003)%1,u=x+5*sin(f*6)+f*11,v=y-38*f,d=round(3+5*f);
  r(u-d,v-d,d*2,d+4,j%3?'#fff6da44':'#ccfcff77');r(u-d+1,v-d,d*2-2,2,'#fffbeb62')
 }
 for(let k=0;k<112;k++){
  const x=round(k*82.41%910),y=roadY(12,Math.floor(x/16))*16+8;
  const f=(t/2794+k*.526)%1,v=y+(k%2?76:-72)-f*83+29*sin(k*88);
  if(Math.abs(v-y)<34)continue;
  r(x+sin(f*5+k)*11,v,2,k%4?2:3,k%3?'#ffce4a':'#fff6b5')
 }
}

// Moonpetal Way. The walkable bridge is baked from the route's collision
// strip. The upper aqueduct and the lower grove have reflections in the lake.
function moonpetalTerrain(c,cv,path,post,centre,glints,falls,surf){
 const {width:w,height:h}=cv,{round,floor,sqrt,sin,cos,max,min,abs,PI}=Math;
 const image=c.createImageData(w,h),pxs=new Uint32Array(image.data.buffer),pal=Object.create(null);
 const seed=prng(151425),n=k=>floor(seed()*k),halo=[];
 const ink='#22254d',navy='#223869',oak='#54305e',mint='#81ffdf',white='#fffbf0',gold='#ffcf5d',sun='#fffcaf';
 const water=[navy,'#154886','#125d90','#106b94','#107fa0','#119caa','#1fbbb6','#3cdbbf','#63eed0',mint,'#c3ebef'];
 const stone=[ink,'#47588e','#748aba','#a0b8d2','#bfe1ea','#e6f9ef',white];
 const brass=[ink,'#823650','#bb6240','#e28742',gold,'#fff485',white];
 const greens=['#193957','#105574','#197466','#268875','#40b888','#9ce583','#ddfd95'];
 const pink=['#5c326e','#943971','#c35382','#f88ba8','#ffbac7','#ffe5de',white];
 function color(k){
  if(typeof k==='number')return k;
  if(pal[k])return pal[k];
  const val=parseInt(k.slice(1),16);
  return pal[k]=new Uint32Array(new Uint8Array([val>>16,val>>8,val,255]).buffer)[0]
 }
 function r(x,y,a,b,k){
  const l=max(0,round(x)),u=max(0,round(y)),m=min(w,round(x+a)),v=min(h,round(y+b));if(m<=l||v<=u)return;
  const col=color(k);
  for(let j=u;j<v;j++)pxs.fill(col,j*w+l,j*w+m)
 }
 function oval(x,y,a,b,k){
  b=round(b);
  for(let j=-b;j<=b;j++){const d=round(a*sqrt(1-(j/(b+.32))**2));r(x-d,y+j,2*d+1,1,k)}
 }
 function line(x,y,X,Y,d,k){
  const len=max(1,round(Math.hypot(x-X,y-Y)));
  for(let i=0;i<=len;i++)r(x+(X-x)*i/len,y+(Y-y)*i/len,d,d,k)
 }
 function plate(x,y,a,b,p=stone){
  r(x-1,y-1,a+2,b+2,p[0]);r(x,y,a,b,p[2]);r(x,y,a-2,b-2,p[4]);
  r(x+1,y,a-4,1,p[6]);r(x+1,y+1,2,b-3,p[5]);r(x+5,y+3,a/3,1,p[6])
 }
 // Blue shelves glimmer beneath the surface. Pre-render one depth field.
 const shelf=Array.from({length:w},(_,x)=>centre(x)),blue=water.map(color);
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const v=y+8*sin(x*.041)+4*cos(x*.12+y*.086),u=x+21*sin(y*.048)+11*cos(v*.12+x*.023);
  const d=abs(shelf[x]-y),q=sin(v*.05+u*.035)+.8*cos(u*.07)+.58*sin(v*.13-u*.094);
  const k=min(8,max(0,round(8.3+q-d*.023))),a=y*w+x;
  pxs[a]=pxs[a+1]=pxs[a+w]=pxs[a+w+1]=blue[k]
 }
 for(let j=0;j<2400;j++){
  const x=n(w),y=n(h),a=1+n(18);
  if(j%14===0)surf.push([x,y,j]);
  r(x,y,a,1,n(6)?water[3+n(4)]:mint);
  if(j%8===0)r(x+n(5),y+2,2+n(6),1,white)
 }
 function pool(x,y,a,b){
  for(const [i,k] of [water[3],mint,water[4],ink,stone[2],stone[4],stone[6],greens[2],greens[5],greens[4]].entries()){
   oval(x,y+[9,8,7,5,4,2,0,-2,-3,-4][i],a-i,b-floor(i*.8),k)
  }
  for(let j=0;j<a;j++){
   const z=n(360)*.017453,u=x+cos(z)*(a-10-n(8)),v=y+sin(z)*(b-10-n(7))-4;
   r(u,v,3,1,greens[2+n(5)]);r(u+2,v-2,2,2,j%5?greens[5]:pink[3])
  }
 }
 function column(x,y,a,b){
  plate(x-a,y-b,a*2+1,b);
  for(let i=3;i<2*a;i+=4){r(x-a+i,y-b+1,1,b-4,stone[3]);r(x-a+i+1,y-b+1,1,b-4,white)}
  for(const u of [y-b,y-16]){
   plate(x-a-3,u,a*2+7,7,brass);plate(x-a-6,u+6,a*2+13,7)
  }
 }
 function moon(x,y,d){
  for(const [i,k] of [ink,brass[2],gold,white,'#914593','#d9639e','#ffdbe7'].entries())oval(x,y,d-i,d-i,k);
  for(let j=-6;j<=6;j++){
   const a=round(max(0,4-abs(j)*.65));r(x-a,y+j,2*a+1,1,white)
  }
  halo.push([x,y,d*2.7,'#ffecbe77']);glints.push([x,y+5])
 }
 function lily(x,y,d){
  oval(x,y+3,d+3,d*.5,water[3]);oval(x,y+1,d,d*.5,greens[2]);oval(x-2,y,d-2,d*.43,greens[4]);
  r(x-d+2,y,d+4,1,greens[6]);r(x+4,y+1,d*.55,1,greens[2]);
  for(const s of [-1,1]){
   for(const k of [0,1,2]){
    const ex=x+s*(k+1)*d*.31,ey=y-(1.16-k*.27)*d;
    for(let j=0;j<=13;j++){
     const a=j/13,u=x+(ex-x)*a,v=y+(ey-y)*a,b=max(1,round(.27*d*sin(PI*a)));
     r(u-b-1,v,2*b+2,2,pink[1]);r(u-b,v,2*b,2,pink[j<4?2:j<10?4:6]);r(u,v,b,1,pink[5])
    }
   }
  }
  oval(x,y-3,3,2,gold);r(x-1,y-5,3,2,sun);halo.push([x,y-d*.44,2*d,'#ffdab46b']);
  if(d>9)glints.push([x-3,y-d+4])
 }
 function tree(x,y,d){
  const j=round(d*.62);
  oval(x,y,d,5,greens[2]);
  for(const s of [-1,1]){
   for(let k=0;k<3;k++){
    const u=x+round(s*j*.51),v=y-2*j;
    line(x-3,y-9,x+s*j,y-3,4,oak);
    line(x-4,y-6,u,v,7,oak);line(u,v,u+s*(k+1)*5,v-16,4,oak);
    line(x-2,y-6,u+3,v,2,brass[3])
   }
  }
  for(let k=0;k<d*1.65;k++){
   const u=x+sin(k*.17)*3,a=round(3+d*.3*(1-k/d/1.65))+(k<6?6-k:0);
   r(u-a,y-k,2*a+1,1,ink);r(u-a+1,y-k,2*a-1,1,oak);
   r(u-a+2,y-k,a*.77,1,brass[2]);r(u-a+3,y-k,2,1,brass[3]);
   if(k%6<4)r(u-2,y-k,1,1,brass[1])
  }
  for(let k=0;k<31;k++){
   const u=round(x-d*1.2+n(d*2.4)),a=round(y-d*1.87+n(d*.85)-.25*(d-abs(x-u)));
   line(u,a,u+2,a+n(d*.6),2,pink[2])
  }
  const tops=Array.from({length:21},()=>{
   const u=-d+n(2*d);
   return [x+u,round(y-1.75*d+abs(u)*.3-n(d*.65)),round(d*(.36+n(28)*.01))]
  }).sort((a,b)=>a[1]-b[1]);
  for(const [u,v,z] of tops){
   for(let j=0;j<5;j++)oval(u-j*.5,v-j*2,z-j,round(z*.68)-j,pink[j+1]);
   for(let j=0;j<z;j++){
    const p=u+n(z*1.45)-z*.72,q=v-3-n(z*.94);
    r(p,q,2+n(3),2,pink[3+n(4)]);if(j%7===0)r(p+2,q-2,1,5,white)
   }
  }
  for(let k=0;k<d;k++){
   const u=x-d+n(2*d),v=y+3-n(d*1.5);
   r(u,v,3,1,pink[3+n(4)])
  }
 }
 // Old aqueduct. Strips are mirrored into the lake under the steps.
 const top=152;
 for(let j=0;j<230;j++){
  const x=n(w),y=top-26-n(80),a=n(24)+13;
  oval(x,y,a,round(a*.83),greens[n(3)])
 }
 for(let x=-20;x<w+120;x+=112){
  for(const [j,k] of [ink,stone[2],stone[4],stone[6],brass[3],ink].entries()){
   for(let a=0;a<172;a++){
    const theta=PI*a/171;
    r(x+56+cos(theta)*(56-j*2)-1,top-58-sin(theta)*(71-j*2),4,4,k)
   }
  }
  column(x,top,10,72);
  for(let j=0;j<13;j++)r(x-10+n(20),top-61,1,9+n(17),greens[2+n(3)]);
  moon(x+56,top-122,11)
 }
 for(const [x,d] of [[36,27],[140,18],[162,7],[274,11],[367,24],[487,29],[523,9],[723,12],[808,26],[885,14]]){
  const y=top+13+n(20);
  for(let j=0;j<d;j++){
   const start=top-83-n(3),k=water[5+n(6)];
   r(x+j,start,1,y-start,k);r(x+j,start-1,1,4,white);
   for(let a=0;a<7;a++)r(x+j,start+n(77),1,4+n(19),water[5+n(6)])
  }
  for(let j=0;j<16;j++)oval(x+n(d+13)-6,y+n(5),4+n(6),2+n(3),[water[8],white,mint][j%3]);
  falls.push([x,y,d])
 }
 for(let j=0;j<700;j++){
  const y=top+n(26),x=n(w-12),d=n(12)+1,a=(top*2-y-13)*w+x;
  if(j%3)pxs.copyWithin(y*w+x,a,a+d)
 }
 // Place floating flowers before the overhanging branches.
 for(const [x,y,d] of [[32,322,13],[91,342,8],[121,353,11],[113,373,9],[169,340,8],[16,581,10],
  [90,568,15],[271,561,11],[279,581,9],[251,605,14],[225,418,9],[375,408,10],[384,431,16],
  [401,437,7],[403,579,14],[429,562,9],[516,403,11],[518,380,7],[570,378,14],[623,574,9],
  [650,586,14],[707,409,8],[788,489,12],[801,505,9],[823,527,8],[856,599,14]])lily(x,y,d);
 // Rocky banks and blossom islands.
 for(const [x,y,d] of [[-8,170,40],[92,167,38],[208,147,25],[317,171,30],[432,145,28],[585,164,33],[709,166,29],[889,160,35],[941,185,39],
  [50,474,38],[192,548,42],[337,512,32],[491,546,34],[606,512,41],[742,541,24],[899,497,44]]){
  pool(x,y,d+26,d+1);tree(x,y,d)
 }
 for(const x of [px(4),px(cv.width/16-5)]){
  const y=centre(x);pool(x,y,84,54);
  tree(x-41,y-27,24);tree(x+39,y-31,20);
  for(const s of [-1,1])lily(x+s*38,y+48,13)
 }
 const cx=px(28),cy=py(18),nx=px(post.x),ny=py(post.y);
 pool(nx,ny,61,47);pool(cx,cy,97,76);
 for(const s of [-1,1]){
  column(cx+64*s,cy-32,9,58);moon(cx+64*s,cy-98,11);
  lily(cx+35*s,cy+64,19);lily(cx+62*s,cy+52,12);
  lily(nx+41*s,ny+12,11)
 }
 // Marble causeway. The clipped corner pattern and the inset gold line
 // identify the reachable paving beneath the overhanging branches.
 for(const cell of path){
  const [x,y]=cell.split(',').map(Number),u=x*16,v=y*16;
  if(!path.has(x+','+(y+1))){
   plate(u,v+14,16,13);r(u,v+21,16,2,brass[3]);
   if(x%3===1){column(u+8,v+41,3,26);oval(u+8,v+41,12,2,mint)}
  }
 }
 for(const cell of path){
  const [x,y]=cell.split(',').map(Number),u=x*16,v=y*16;
  const outer=(dx,dy)=>!path.has((x+dx)+','+(y+dy));
  r(u,v,16,16,stone[3]);r(u,v,15,15,(x+y)%2?'#f4ebd3':'#fff8df');
  r(u,v,15,1,white);r(u,v,1,15,white);
  for(let k=0;k<3;k++)r(u+3+n(9),v+3+n(10),2,1,'#efdbbd');
  for(const dx of [-1,1])for(const dy of [-1,1]){
   const a=u+(dx>0?14:0),b=v+(dy>0?14:0);
   r(a,b,2,2,stone[3]);r(a,b,1,1,sun)
  }
  for(const dy of [-1,1])if(outer(0,dy)){
   const l=v+(dy<0?0:12);
   r(u,l,16,4,ink);r(u,l+1,16,2,gold);r(u,l+4*dy,16,2,stone[4]);
   if(x%5===0&&abs(x-post.x)>2&&abs(x-28)>5){
    const z=u+8;
    plate(z-5,l-12,11,15);plate(z-8,l-17,17,5,brass);
    moon(z,l-20,8)
   }
  }
  for(const dx of [-1,1])if(outer(dx,0)){
   const a=u+(dx<0?0:13);r(a,v,3,16,ink);r(a+1,v,1,16,gold)
  }
 }
 for(const x of [8,14,19,23,33,37,44,48]){
  const u=px(x),v=centre(u);
  for(let j=-6;j<=6;j++){
   const d=6-abs(j);
   r(u-d,v+j,2*d+1,1,brass[2]);r(u-d+1,v+j,2*d-1,1,gold);
   if(d>2)r(u-d+3,v+j,2*d-5,1,water[5])
  }
 }
 c.putImageData(image,0,0);
 for(const [x,y,d,col] of halo){
  const fade=c.createRadialGradient(x,y,0,x,y,d);
  fade.addColorStop(0,col);fade.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=fade;c.fillRect(x-d,y-d,2*d,2*d)
 }
}
function moonpetalDetails(c,t){
 const r=pencil(c),{sin,cos,round}=Math;
 for(const [x,y,d] of world.falls){
  for(let k=0;k<11;k++){
   const a=(t/1466+k*.37+x)%1,u=x+(.5+.46*sin(k*5.5))*d;
   r(u,72+(y-86)*a,1+k%2,4+k%6,k%2?'#fffdfabf':'#aceffadb');
   r(x+(d+15)*k/11-7,y-10+sin(a*6)*8,2,2,'#fffbe7ca')
  }
 }
 // Small koi swim below the bridge, drifting with the current.
 const fish=[[171,388,30],[190,401,18],[464,406,28],[476,421,22],[594,340,26],[611,356,22],[791,451,14]];
 for(let j=0;j<fish.length;j++){
  const [cx,cy,span]=fish[j],p=t/3157+j;
  const x=cx+span*sin(p),y=cy+7*sin(p*2),side=cos(p)>0?1:-1;
  for(let k=0;k<14;k++){
   const u=x+k*side,v=y-3+round(sin(k*.3+t/230)*.8),a=round(3*sin((k+1)*.22));
   r(u,v-a,1,2*a,k%7<4?'#ffce8fbd':'#ff706abc')
  }
  const a=2*sin(t/243+j);
  r(x-side*4,y-6+a,4,5,'#fff5bcab');r(x+10*side,y-4,1,1,'#532755')
 }
 for(let j=0;j<87;j++){
  const f=(j*.71246+t/5791)%1,u=(j*157)%912+28*f+9*sin(t/655+j),v=(j*11)%530-38+123*f;
  r(u,v,2+round(1.4*sin(j+t/418)),2,j%2?'#fff9f4':'#ffacd1');
  r(u+1,v+2,2,1,'#f99cbf')
 }
}

// Dawn Ascent. The west end hangs below the last storm. The bridge climbs
// into direct sunlight, where the gate is visible beyond the final arch.
function dawnTerrain(c,cv,path,post,centre,glints){
 const {sin,cos,hypot,PI,abs,round,min,max,floor,sqrt}=Math;
 const W=cv.width,H=cv.height,image=c.createImageData(W,H),pix=new Uint32Array(image.data.buffer);
 const seed=prng(160015),n=k=>floor(seed()*k),glow=[];
 const dark='#121533',ink='#222144',slate='#42416f',blue='#685e96',lilac='#9886ce',pearl='#fffae1';
 const bronze='#743750',rust='#b25035',amber='#ed8a38',gold='#ffc851',sun='#fff695',aqua='#74faff';
 const brass=[dark,bronze,rust,amber,gold,sun,pearl],basalt=[dark,ink,slate,blue,lilac,'#eed9f4',pearl];
 const pal=Object.create(null);
 function color(k){
  if(pal[k])return pal[k];
  const a=parseInt(k.slice(1),16);
  return pal[k]=new Uint32Array(new Uint8Array([a>>16,a>>8,a,255]).buffer)[0]
 }
 function r(x,y,w,h,k){
  const l=max(0,round(x)),u=max(0,round(y)),a=min(W,round(x+w)),b=min(H,round(y+h));
  if(a<=l||b<=u)return;
  const col=color(k);
  for(let j=u;j<b;j++)pix.fill(col,j*W+l,j*W+a)
 }
 function oval(x,y,a,b,k){
  b=round(b);
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.32))**2));
   r(x-d,y+j,2*d+1,1,k)
  }
 }
 const dot=(x,y,d,k)=>oval(x,y,d,d,k);
 const star=(x,y,d,k)=>{r(x-d,y,d*2+1,1,k);r(x,y-d,1,d*2+1,k);r(x-1,y-1,3,3,k)};
 function block(x,y,w,h,p=basalt){
  r(x-1,y-1,w+2,h+2,p[0]);r(x,y,w,h,p[1]);r(x+1,y,w-2,h-2,p[3]);
  r(x+1,y,w-3,2,p[5]);r(x+2,y+2,2,h-4,p[4]);r(x+6,y+3,w-9,h-6,p[2])
 }
 function jewel(x,y,d){
  for(const [j,k] of [dark,amber,sun,ink,'#3989bd',aqua,pearl].entries())dot(x,y,d-j,k);
  star(x,y,4,pearl);glow.push([x,y,d*2,'#6cfcff6b']);glints.push([x,y+1])
 }
 const bands=['#101438','#171f4d','#27306b','#413c80','#584890','#7b5296','#a95e97','#e57485','#f98e71','#ffb969','#ffdc7d','#ffefa7','#fff8ce'];
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){
  const distance=hypot((x-751)*.58,y-118),k=max(0,min(12,round(17-distance*.041+sin(x*.04+y*.064)*.35+sin(x*.11+y*.12)*.16)));
  r(x,y,2,2,bands[k])
 }
 for(let j=0;j<1500;j++){
  const x=n(W),y=n(375);
  if(j%22===0)star(x,y,n(4)+1,sun);else r(x,y,1+n(2),1,j%3?pearl:lilac)
 }
 for(let x=0;x<W;x+=2){
  const y=76+sin(x*.026)*14+cos(x*.045)*8,span=18+sin(x*.027)*12+n(8);
  for(let j=0;j<span;j++)r(x,y-j,2,1,['#ffed8f','#fcab84','#ea899d','#bc75aa','#8668a3'][floor(j/span*5)])
 }
 // Celestial rays and distant fragments of volcanic rock.
 for(let j=0;j<44;j++){
  const a=j*.143,u=cos(a),v=sin(a);
  for(let d=66;d<258;d+=3)r(747+u*d,106+v*d,3,3,j%2?sun:'#fff7d7')
 }
 function island(x,y,d,h){
  for(let j=-d;j<=d;j++){
   const l=round(h*(1-.85*abs(j/d)))+n(5);
   r(x+j,y,1,l,[dark,ink,slate,blue][max(0,round(1.2+sin(j*.65)+j/d))]);
   if(j%4===1)r(x+j,y+l-1+n(8),2,2,amber)
  }
  oval(x,y,d,6,dark);oval(x,y-2,d-2,5,rust);oval(x,y-4,d-4,3,sun);
  for(let i=-1;i<=1;i++){
   const u=x+round(d*i*.56),a=n(16)+13;
   block(u-4,y-a-4,9,a);block(u-6,y-a-6,13,5,brass);
   star(u,y-a-9,4,pearl)
  }
 }
 island(66,146,46,62);island(352,105,35,49);island(508,147,55,67);island(141,196,20,26);
 // Layered thunderheads. Several slopes pass behind and below the bridge.
 for(let row=0;row<7;row++){
  for(let x=-60;x<W+68;x+=15+n(37)){
   const y=207+row*84+45*sin(x*.025+row)+n(18),d=34+n(36);
   const f=max(0,min(8,round(x/78)-row));
   const p=f<3?['#a9b6f4','#737ec9','#5655a2','#3e4082','#282f67','#141d48']:
    f<6?['#ffdbcc','#dcabd8','#9a83d5','#6a63b8','#514a91','#3b3372']:
    ['#ffffcf','#ffe5ad','#ffbf9c','#e094af','#ad7abb','#7968b1'];
   for(let j=0;j<6;j++)oval(x+4*j,y+j*6,d,d*.62,p[j]);
   for(let j=0;j<6;j++){
    const px=x+n(d*2)-d,py=y+32+n(34);
    r(px,py,14+n(d),2,p[2+n(3)])
   }
  }
 }
 // A double chain passes through each pair of pylons. Bright links alternate
 // with foreshortened links so the twist remains legible while scrolling.
 function chain(x,y,u,v,sag){
  const steps=round((hypot(u-x,v-y)+sag*.63)/10);
  for(let j=0;j<=steps*12;j++){
   const t=j/(steps*12),a=x+(u-x)*t,b=y+(v-y)*t+sag*4*t*(1-t);
   r(a-2,b-2,5,5,dark);r(a-1,b-1,3,3,amber)
  }
  for(let j=0;j<=steps;j++){
   const t=j/steps,a=x+(u-x)*t,b=y+(v-y)*t+sag*4*t*(1-t),d=j%2?3:6;
   oval(a,b,9,d+1,dark);oval(a,b,8,d,bronze);oval(a,b-1,7,d-1,gold);
   if(d>3){oval(a,b,5,d-2,rust);oval(a,b,4,d-3,dark)}
   r(a-4,b-d,7,1,pearl)
  }
 }
 chain(-33,-55,196,113,37);chain(196,113,371,-43,53);
 chain(414,-48,527,62,29);chain(527,62,662,-47,38);
 for(const [x,y] of [[196,113],[527,62]]){
  jewel(x,y,13);
  for(let j=0;j<6;j++)block(x-3,y+12+j*8,7,9,brass);
  jewel(x,y+61,9)
 }
 // The two wings are made from individually inlaid feathers.
 const cx=753,cy=99;
 for(const s of [-1,1])for(let j=0;j<6;j++){
  const len=124-j*17;
  for(let k=0;k<len;k++){
   const f=k/len,u=cx+s*(50+k),v=cy-8+j*9-(65-6*j)*f*f,d=round(11*(1-f*f))+1;
   r(u,v-d,2,d*2+2,dark);r(u,v-d+2,2,d*2-2,rust);
   r(u,v-d+2,2,d*1.64,gold);r(u,v-d+2,2,d,pearl);
   if(j%2===0)r(u,v,2,d*.5,sun)
  }
 }
 for(const [d,k] of [[75,dark],[73,gold],[71,sun],[68,ink],[65,slate],[58,dark],[55,amber],[52,sun],[50,ink],[47,'#f27971'],[44,'#ffa947'],[40,'#ffd45f'],[34,sun],[28,pearl]])dot(cx,cy,d,k);
 for(let j=0;j<32;j++){
  const a=PI*j/16,x=cos(a),y=sin(a);
  if(j%4===0){
   for(let k=0;k<27;k++){
    const d=round(10*(1-k/27)),u=cx+(k+65)*x,v=cy+(k+65)*y;
    for(let i=-d;i<=d;i++)r(u-y*i,v+x*i,3,3,abs(i)===d?dark:i<0?gold:rust)
   }
   jewel(cx+62*x,cy+62*y,9)
  }else{dot(cx+62*x,cy+62*y,4,dark);dot(cx+62*x,cy+62*y,2,gold)}
  for(let k=0;k<36;k++)r(cx+k*x,cy+k*y,3,3,pearl)
 }
 for(let j=-43;j<=43;j++){
  const d=round(2+23*(1-abs(j/43))**4);
  r(cx-d,cy+j,2*d+1,1,ink);r(cx+j,cy-d,1,2*d+1,ink)
 }
 jewel(cx,cy,15);glow.push([cx,cy,64,'#ffd1766e']);
 // Suspended stone stairs, beacon platforms, and chain counterweights.
 const anchors=[4,16,24,32,43,52];
 while(anchors.at(-1)<cv.width/16-5)anchors.push(Math.min(anchors.at(-1)+12,cv.width/16-5));
 for(const [j,a] of [-3,...anchors].entries()){
  const b=anchors[j]??(cv.width/16+5);
  const x=px(a),u=px(b),y=centre(x)+27,v=centre(u)+27;
  chain(x,y,u,v,58);
  chain(x,y+8,u,v+8,124)
 }
 for(const x of anchors){
  const u=px(x),v=centre(u);
  block(u-14,v+30,29,75);block(u-19,v+44,39,12,brass);block(u-17,v+98,35,10,brass);
  for(let j=0;j<49;j++){
   const d=round(15*(1-j/49));
   r(u-d,v+108+j,2*d+1,1,dark);r(u-d+1,v+108+j,d,1,slate);r(u,v+108+j,2,1,gold)
  }
  jewel(u,v+73,11)
 }
 for(const [x,y,a,b] of [[px(post.x),py(post.y),55,40],[px(28),py(18),105,62]]){
  for(let j=0;j<9;j++)oval(x,y+22-j*3,a,b,[dark,slate,ink,amber,gold,dark,lilac,ink,slate][j]);
  for(const k of [-1,1]){
   const u=x+(a-14)*k;
   block(u-6,y-55,13,61);block(u-10,y-57,21,9,brass);jewel(u,y-62,11)
  }
 }
 for(const cell of path){
  const [x,y]=cell.split(',').map(Number);
  if(!path.has(x+','+(y+1))){
   block(x*16,y*16+14,16,19);block(x*16,y*16+18,16,5,brass)
  }
 }
 for(const cell of path){
  const [x,y]=cell.split(',').map(Number),u=x*16,v=y*16;
  const edge=(dx,dy)=>!path.has((x+dx)+','+(y+dy));
  r(u,v,16,16,ink);r(u+1,v,15,15,blue);r(u+1,v+1,14,13,(x+y)%2?'#a7a0d5':'#c7b8da');
  r(u+1,v,14,1,pearl);r(u+1,v+1,1,13,'#eee1e3');
  for(let t=0;t<4;t++)r(u+2+n(10),v+2+n(10),2,1,'#b797c9');
  if(y===roadY(14,x)){
   r(u,v+6,16,4,amber);r(u,v+7,16,2,sun);
   if(x%3===0)for(let j=-6;j<=6;j++){
    const d=6-abs(j);r(u+8-d,v+7+j,d*2+1,1,ink);r(u+9-d,v+7+j,d*2-1,1,d<4?gold:sun)
   }
  }
  for(const s of [-1,1]){
   if(edge(0,s))block(u+1,v+(s<0?0:11),14,4,brass);
   if(edge(s,0))r(u+(s<0?0:13),v,3,16,gold)
  }
 }
 for(const x of [7,12,20,36,40,48]){
  const u=px(x),v=centre(u);
  block(u-4,v-56,9,32);block(u-7,v-59,15,5,brass);
  jewel(u,v-63,9);jewel(u,v+42,9)
 }
 c.putImageData(image,0,0);
 for(const [x,y,d,col] of glow){
  const fade=c.createRadialGradient(x,y,0,x,y,d);
  fade.addColorStop(0,col);fade.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=fade;c.fillRect(x-d,y-d,d*2,d*2)
 }
}
function dawnDetails(c,t){
 const r=pencil(c),{sin,cos,round,PI}=Math;
 for(let j=0;j<36;j++){
  const a=j*PI/18+t*.00043,d=44+3*cos(j*5+t/650);
  r(753+cos(a)*d,99+sin(a)*d,2,2,j%2?'#fffedc':'#ffe6a1')
 }
 for(let j=0;j<100;j++){
  const f=(j*.681+t/6170)%1,x=(j*67)%920+32*sin(f*3+j),y=(j*47)%602+83-174*f;
  const d=1+round(2*f);
  r(x,y,d,d,j%3?'#fffcc5':'#ffb441');
  if(j%7===0){r(x-2,y+1,d+4,1,'#fff6b5');r(x+1,y-2,1,d+4,'#fffdfa')}
 }
}
;
