// Comics accompany The Lost Chart. Only the original
// scanner, arena and quest handlers commit a reward or advance the journey.
(function(W){
 'use strict';
 const chapters=["The First Signal","The Bell of Brinebell","The Tide Awakens","Heart of the Crater","Verdant Hollow","Stormspire","Frostlock Pass","Skyreach","Ironveil","Glassfen","The Last Ferry","The Sky Below","The Quiet Minute","The First Bell","The Wellspring","The Final Awakening"];
 const counts=[5,4,4,4,4,4,4,4,4,4,5,5,5,5,7,10];
 const issues=[
  [1,"The second bowl","Genesis City · Years ago"],
  [1,"The wrong hand","Genesis Lab"],
  [1,"The invitation","Genesis Lab"],
  [1,"A fair fight","Training Arena"],
  [1,"A wet sleeve","Sunwake Quay"],
  [2,"The one with the pencil","Sunwake Pier"],
  [2,"Both hands","Tidal Coast"],
  [2,"The bell without a tongue","Brinebell Cove"],
  [2,"Half each","Sol’s pier"],
  [3,"Two keys","Coral Steps · Moonwake Reef"],
  [3,"Through the ink","Reef Research Lab"],
  [3,"A raised paw","Anchor Shrine"],
  [3,"The long gap","Moonwake Reef"],
  [4,"Under the knot","Cinder Cut · Emberfall"],
  [4,"A job well done","Emberfall · East yard"],
  [4,"The weight of a wing","Crater Heart"],
  [4,"Backwards","Emberfall · Evening"],
  [5,"An ear to the bark","Fernway · Verdant Hollow"],
  [5,"A watering chart","Highbough · The nursery"],
  [5,"The first tree","Rootheart"],
  [5,"A mark you can print","Beneath Rootheart"],
  [6,"The last train","Copper Heights"],
  [6,"A length of gold","Stormspire"],
  [6,"The fifth click","Power Station"],
  [6,"One further night","High Array"],
  [7,"Us","Aurora Spine"],
  [7,"Recording 06","Archive bunker"],
  [7,"The other traveller","Icefall Basin"],
  [7,"Both of us","Aurora Vault"],
  [8,"Seat 04","Cloudwalk"],
  [8,"The girl on the boots","Skyreach"],
  [8,"The dry pages","Eye of the Storm"],
  [8,"Six seconds of film","Skyreach · Signal room"],
  [9,"One wing","Foundry Run"],
  [9,"The Midnight line","Ironveil"],
  [9,"The second carriage","Old Foundry"],
  [9,"The spare jacket","Ironveil · Night shift"],
  [10,"The borrowed lights","Lantern Marsh"],
  [10,"Your voice in the reeds","Glassfen"],
  [10,"Please bring back spring","Glass Sanctum"],
  [10,"The long watch","Glassfen · Reed landing"],
  [11,"A light for Marina","Beacon Strait"],
  [11,"A dry pennant","Duskport"],
  [11,"The ship between the fins","Duskport lighthouse"],
  [11,"One dark window","The midnight ferry"],
  [11,"Passengers still out","The service pier"],
  [12,"The second passenger","Mirror Shoals"],
  [12,"The last boat still out","Dawn Quay"],
  [12,"The same hand twice","Starfall Isles"],
  [12,"The cough","The Observatory"],
  [12,"One message left","The upper dome"],
  [13,"The road beneath the pier","Pearl Trench"],
  [13,"A minute in the glass","The Undersea"],
  [13,"She went back for the bread","Old Genesis"],
  [13,"Something swims between the reels","The archive"],
  [13,"The order of the stops","The Undersea"],
  [14,"The return journey","Cinderfall Rift"],
  [14,"What the lift needs","The Cable Works"],
  [14,"What I did","The Cable Works"],
  [14,"The other side of the bell","Emberdeep"],
  [14,"One ticket short","The Crucible"],
  [15,"The wrong side of the window","Moonpetal Way"],
  [15,"The unsent letter","The Wellspring"],
  [15,"A way to stand still","The three shrines"],
  [15,"Show him","Source Hall · 11.59 pm"],
  [15,"The thirty-ninth passenger","Upper relay room"],
  [15,"Six seconds","Project Override"],
  [15,"An open channel","The Wellspring · upper landing"],
  [16,"The low rope","Dawn Ascent"],
  [16,"Best of three","Last checkpoint"],
  [16,"The water rose","The Citadel"],
  [16,"One more, no ticket","The three anchors"],
  [16,"Take the weight","Sky Vault"],
  [16,"Room for one more","Sky Vault · open channel"],
  [16,"The last name","The high quay"],
  [16,"Who signed for it?","End titles · days to come"],
  [16,"One black thread","Genesis Lab"],
  [16,"The second bowl","Sunwake Pier · then home"]
 ];
 const first=chapters.map((_,k)=>issues.findIndex(([c])=>c===k+1));
 // Inclusive screenplay references. A scene can span more than one visit to
 // the field, and the same panels can be read without any story callbacks.
 const spans={
  opening:[[0,0,11,'Explore Genesis City']],
  lab:[[0,12,12,'Meet Dr Lyra'],[1,0,14,'First Hunt'],[2,0,6,'Scan the card']],
  claimed:[[0,12,12,'Meet Dr Lyra'],[1,0,14,'First Hunt'],[2,0,6,'Meet your partner']],
  answer:[[2,7,15,'Choose your team']],
  duel:[[3,0,8,'Battle Riven']],
  tuned:[[3,9,14,'Find the relays']],
  call:[[4,0,1,'Cross to the quay']],
  fire:[[4,2,8,'Battle Cindercub']],
  rescue:[[4,9,13,'Return to the quay']]
 };
 let current=null,pending=null,reader=null,sound=true,auto=false;
 function available(){
  return chartHost.storyFirst&&chartHost.world3D&&!chartHost.beta&&!previewMode&&!!document.body;
 }
 // Each span is tied to an existing, saved objective. Indexes are inclusive
 // line references in the approved screenplay. Native puzzles, choices and
 // knocks own their input between spans. A Journal replay includes both sides.
 const sequence=[];
 const road=n=>p=>p.roads.active===n&&!p.roads.back||p.roads.won.includes(n);
 const clear=i=>Object.assign(p=>p.field.cleared.includes(i),{escape:i});
 const visit=i=>p=>districtVisited(i,p);
 const done=i=>p=>districtDone(i,p);
 const stepAt=(key,n)=>p=>p.roads[key]?.step>=n;
 const tail=Infinity;
 function cue(id,from,to,when,action='Continue',duel=''){
  sequence.push({id,from,to,when,action,duel,chapter:issues[id][0]})
 }
 // The Bell of Brinebell
 cue(5,0,4,p=>p.stage===4,'Walk to Sunwake Pier');
 cue(5,5,tail,visit(1),'Step ashore');
 cue(6,0,3,visit(1),'Find Storm Tower');
 cue(6,4,tail,clear(1),'Explore the coast');
 cue(7,0,4,p=>p.area==='cove'||p.forged,'Find the three marks');
 cue(7,5,8,p=>p.forged,'Tune the chimes');
 cue(7,9,tail,p=>p.rang,'Look for Sol');
 cue(8,0,tail,done(1),'Leave for Coral Steps');
 // The Tide Awakens
 cue(9,0,2,road(1),'Cross Coral Steps');
 cue(9,3,tail,visit(2),'Find the keys');
 cue(10,0,4,p=>p.wins.length===2||p.moon?.trace>=1,'Visit the lab');
 cue(10,5,tail,p=>p.moon?.trace>=2||p.low,'Follow the wake');
 cue(11,0,9,p=>p.low,'Go to the shrine');
 cue(11,10,tail,p=>p.crest);
 cue(12,0,12,done(2),'Continue','amara');
 cue(12,13,tail,done(2),'Take the lift');
 // Heart of the Crater
 cue(13,0,2,road(2),'Cross Cinder Cut');
 cue(13,3,tail,visit(3),'Find the gloves');
 cue(14,0,3,p=>p.fire.gloves,'Secure the cart');
 cue(14,4,9,p=>p.fire.fall.brake,'Find Cragclaw');
 cue(14,10,tail,clear(3));
 cue(15,0,1,clear(3),'Cool the bridge');
 cue(15,2,7,p=>p.fire.bridge,'Enter Crater Heart');
 cue(15,8,tail,p=>p.fire.won);
 cue(16,0,tail,done(3),'Return to Emberfall');
 // Verdant Hollow
 cue(17,0,2,road(3),'Walk the trail');
 cue(17,3,tail,visit(4),'Climb to Highbough');
 cue(18,0,8,p=>p.wood.rubbing,'Help the nursery');
 cue(18,9,tail,clear(4));
 cue(19,0,0,clear(4),'Trace the stones');
 cue(19,1,8,p=>p.wood.open,'Enter Rootheart');
 cue(19,9,tail,p=>p.wood.victory);
 cue(20,0,tail,p=>p.wood.sigil||p.wood.read,'Return to Terra');
 // Stormspire
 cue(21,0,8,road(4),'Follow the sparks');
 cue(21,9,tail,p=>p.roads.copper.clear);
 cue(22,0,7,visit(5),'Find a Thunder signal');
 cue(22,8,10,p=>p.storm.rods.length>0,'Inspect the depot');
 cue(22,11,tail,clear(5),'Charge the rods');
 cue(23,0,9,p=>p.storm.rods.length===2,'Power the station');
 cue(23,10,15,p=>p.storm.power,'Continue','kit');
 cue(23,16,tail,p=>p.storm.power);
 cue(24,0,3,p=>p.storm.power,'Climb the High Array');
 cue(24,4,6,p=>p.storm.won,'Tune the radio');
 cue(24,8,tail,done(5),'Return to the summit');
 // Frostlock Pass
 cue(25,0,4,road(5),'Tune the rescue radio');
 cue(25,5,7,stepAt('aurora',2),'Follow the prints');
 cue(25,8,tail,stepAt('aurora',5),'Find the bunker');
 cue(26,0,6,stepAt('aurora',7),'Face the Masked Seeker');
 cue(26,7,tail,stepAt('aurora',8),'Listen to the tape');
 cue(27,0,4,visit(6),'Find the falls');
 cue(27,5,tail,p=>p.ice.echo.step>=2,'Signal the trail');
 cue(28,0,6,p=>p.ice.echo.step>=4,'Protect the slope');
 cue(28,7,9,clear(6),'Wake the chimes');
 cue(28,10,10,p=>p.ice.bridge,'Enter the vault');
 cue(28,11,tail,p=>p.ice.won,'Return to Frostlock');
 // Skyreach
 cue(29,0,4,road(6),'Fly the Gold Loop');
 cue(29,5,8,stepAt('cloud',4),'Trace the flight');
 cue(29,9,tail,stepAt('cloud',8));
 cue(30,0,7,visit(7),'Find Thundermaw');
 cue(30,8,9,clear(7),'Sort the mail');
 cue(30,10,tail,p=>p.wind.flight.step>=1,'Start the mills');
 cue(31,0,3,p=>p.wind.mills.length===2,'Fly the Windway');
 cue(31,4,6,p=>p.wind.flight.step>=4,'Enter the Eye');
 cue(31,7,tail,p=>p.wind.won);
 cue(32,0,tail,done(7),'Leave the signal room');
 // Ironveil
 cue(33,0,2,road(7),'Search the glider');
 cue(33,3,5,stepAt('foundry',2),'Sort the mail');
 cue(33,6,8,stepAt('foundry',4),'Set the junction');
 cue(33,9,tail,stepAt('foundry',6),'Move the mail van');
 cue(34,0,5,visit(8),'Clear the platform');
 cue(34,6,tail,clear(8),'Open the Midnight line');
 cue(35,0,3,p=>p.iron.rescue.step>=4||p.area==='foundry','Enter the foundry');
 cue(35,4,tail,p=>p.iron.won);
 cue(36,0,tail,done(8),'Return to Ironveil');
 // Glassfen
 cue(37,0,7,road(8),'Find the north lamp');
 cue(37,8,10,stepAt('marsh',4),'Light the lanterns');
 cue(37,12,tail,p=>!!p.roads.marsh.glow);
 cue(38,0,7,visit(9),'Protect the boardwalk');
 cue(38,8,tail,clear(9),'Ring the bells');
 cue(39,0,5,p=>p.fen.bells.length===2,'Raise the path');
 cue(39,6,10,p=>p.area==='sanctum'||p.fen.heart.step>=7,'Face Scorpionyx');
 cue(39,11,tail,p=>p.fen.won,'Plant the seed');
 cue(40,1,tail,done(9),'Return to the landing');
 // The Last Ferry
 cue(41,0,6,road(9),'Find the lifeboat');
 cue(41,7,15,stepAt('strait',5),'Send the signal');
 cue(41,17,tail,p=>!!p.roads.strait.beam);
 cue(42,0,7,visit(10),'Wind the clock');
 cue(42,8,tail,p=>p.dusk.rescue>=1,'Guide the light');
 cue(43,0,4,p=>p.dusk.west&&p.dusk.east,'Balance the weights');
 cue(43,5,11,p=>p.dusk.gears===2,'Face Riptalon');
 cue(43,12,tail,p=>p.dusk.won,'Steer the light');
 cue(44,0,5,p=>p.dusk.lit,'Board the ferry');
 cue(44,6,11,p=>p.area==='nightferry','Search first class');
 cue(44,12,tail,done(10));
 cue(45,0,tail,done(10),'Return to the pier');
 // The Sky Below
 cue(46,0,3,road(10),'Follow the ticket');
 cue(46,4,11,stepAt('shoals',3),'Answer the whale');
 cue(46,12,13,stepAt('shoals',7),'Fold the letter');
 cue(46,15,tail,p=>!!p.roads.shoals.letter);
 cue(47,0,tail,visit(11),'Continue','mirelle');
 cue(48,0,8,p=>p.star.met,'Clear the false stars');
 cue(48,9,12,clear(11),'Wake the dials');
 cue(48,13,tail,p=>p.star.projected,'Climb to the dome');
 cue(49,0,tail,p=>p.star.won);
 cue(50,0,9,p=>p.star.won,'Send a message');
 cue(50,11,tail,done(11),'Head to the pier');
 // The Quiet Minute
 cue(51,0,2,road(11),'Tune the sonar');
 cue(51,3,6,stepAt('trench',4),'Find Station Seven');
 cue(51,7,9,stepAt('trench',7),'Relight the buoy');
 cue(51,10,tail,stepAt('trench',9));
 cue(52,0,1,visit(12),'Protect the divers');
 cue(52,2,8,clear(12),'Restore the pumps');
 cue(52,9,tail,p=>p.deep.pumps.length>=1);
 cue(53,0,6,p=>p.deep.pumps.length>=1,'Visit Old Genesis');
 cue(53,7,14,p=>p.deep.aid&&p.deep.ferry,'Send three pulses');
 cue(53,15,tail,p=>p.deep.record,'Return to the fountain');
 cue(54,0,0,p=>p.deep.pumps.length===2,'Play the recordings');
 cue(54,1,11,p=>p.deep.seals.length===2,'Face Abyssalord');
 cue(54,12,tail,p=>p.deep.won);
 cue(55,0,tail,done(12),'Enter the rift');
 // The First Bell
 cue(56,0,3,road(12),'Search the carriage');
 cue(56,4,9,stepAt('rift',5),'Restore the roll');
 cue(56,10,tail,stepAt('rift',10));
 cue(57,0,0,visit(13),'Clear the channel');
 cue(57,1,10,clear(13),'Continue','arun');
 cue(57,11,tail,clear(13));
 cue(58,0,tail,p=>p.kiln.met);
 cue(59,0,5,p=>p.kiln.met,'Repair the bell');
 cue(59,6,tail,p=>p.kiln.rung,'Enter the Crucible');
 cue(60,0,3,p=>p.kiln.echoes.length===2,'Face Lavabastion');
 cue(60,4,9,p=>p.kiln.won,'Choose a direction');
 cue(60,11,tail,done(13),'Return to the bell');
 // The Wellspring
 cue(61,0,9,road(13),'Follow the koi');
 cue(61,10,tail,stepAt('petal',4),'Bring the piers together');
 cue(62,0,5,visit(14),'Visit the post office');
 cue(62,6,tail,p=>p.origin.letters>=5);
 cue(63,0,9,p=>p.origin.letters>=5,'Link the shrines');
 cue(63,10,13,p=>p.origin.bridge,'Enter Source Hall');
 cue(63,14,tail,p=>p.origin.won);
 cue(64,0,9,p=>p.origin.won,'Teach the ferry call');
 cue(64,11,tail,p=>p.origin.answer);
 cue(65,0,tail,p=>p.origin.answer);
 cue(66,0,0,p=>p.origin.answer,'Duel Director Voss','voss');
 cue(66,1,tail,p=>p.origin.answer,'Follow the light');
 cue(67,0,tail,done(14),'Return to the spring');
 // The Final Awakening
 cue(68,0,3,road(14),'Climb Dawn Ascent');
 cue(68,4,9,stepAt('dawn',3),'Reach Falls Tower');
 cue(68,10,tail,stepAt('dawn',7),'Light Sun Tower');
 cue(69,0,9,p=>p.roads.won.includes(14),'Continue','rematch');
 cue(69,10,tail,p=>p.roads.won.includes(14),'Enter the Citadel');
 cue(70,0,10,visit(15),'Ring the Ferry Bell');
 cue(70,11,tail,p=>p.finale.echoes>=1,'Light the anchors');
 cue(71,0,6,p=>p.finale.echoes>=1,'Light the next anchor');
 cue(71,7,13,p=>p.finale.seals.length===3,'Protect the landing');
 cue(71,14,tail,p=>p.finale.open);
 cue(72,0,7,p=>p.finale.open,'Test the chain');
 cue(72,8,12,p=>p.finale.echoes>=5,'Face Krakenor');
 cue(72,13,tail,p=>p.finale.won);
 cue(73,0,tail,p=>p.finale.won);
 cue(74,0,10,p=>p.finale.won,'Choose a way home');
 cue(74,12,tail,p=>p.finale.choice);
 cue(75,0,tail,p=>p.finale.choice);
 cue(76,0,0,p=>p.finale.choice,'Answer the window');
 cue(76,2,tail,done(15));
 cue(77,0,tail,done(15),'Finish The Lost Chart');
 const spareKeys=['amara','kit','mirelle','arun','flower','rematch'];
 const voss=sequence.findIndex(c=>c.duel==='voss');
 const afterEscape=[];
 sequence.forEach(({when},i)=>{if(when.escape!=null)afterEscape[when.escape]??=i});
 const pad=n=>String(n).padStart(2,'0');
 const lastPart=issues.map((_,i)=>sequence.reduce((end,c,k)=>c.id===i?k:end,-1));
 let bound=null,book=null,dirty=false,through=0,playingDuel=false,held=false;
 // Never use the comic bookmark to grant an unlock. Work backwards from the
 // real story, including verified legacy completions that predate these flags.
 function reached(p){
  if(p.stage!==4)return 0;
  for(let k=sequence.length-1;k>=0;k--){
   const part=sequence[k],d=part.chapter-1;
   if(districtDone(d,p))return k+1;
   // Town errands can be done out of order. Meeting Cinder, for example,
   // must not play the Bouldrake aftermath or Arun's challenge early.
   if(k>=afterEscape[d]&&!p.field.cleared.includes(d))continue;
   if((d===1||districtVisited(d,p)||road(d-1)(p))&&part.when(p))return k+1
  }
  return 0
 }
 function bind(){
  if(bound===progress)return;
  const saved=progress.comics;
  through=reached(progress);
  // Older saves begin at their current checkpoint with the back catalogue
  // available. An unfinished span can resume after a reload or view switch.
  const next=Number.isInteger(saved?.next)&&saved.next>=0?Math.min(saved.next,through):through;
  book={next,choices:{}};
  for(const k of spareKeys){
   const v=saved?.choices?.[k];
   if(v===0||v===1)book.choices[k]=v
  }
  bound=progress;dirty=true;held=false;playingDuel=false;retry=false
 }
 function checkpoint(p){
  if(p!==bound||!book)return;
  if(p.stage===4)p.comics=book;
  dirty=true
 }
 function state(info){
  const p=progress,r=p.roads,partner=towns.lead()||info.starterName;
  const choices=book?.choices||{};
  const roster=chartHost.party?.()?.roster||[];
  const fresh=roster.find(m=>m.name===partner&&!!m.radiant===!!towns.leadRadiant());
  return {
   partner,partnerForm:towns.lead()?+towns.leadRadiant():+!!info.starterRadiant,
   history:+(partner!==info.starterName&&fresh?.level===1),
   chart:+!!r.notes?.length,help:+!!p.tide?.calls?.length,tag:+!!p.kiln?.found,
   lens:+(p.storm.reply==='terra'),glow:+(r.marsh.glow==='blue'),garden:+(p.fen.plant==='wood'),
   beam:+(r.strait.beam==='blue'),letter:+(r.shoals.letter==='sea'),descent:+(p.star.reply==='warn'),
   guide:+(p.kiln.call==='below'),ride:+(p.finale.choice==='sky'),
   amara:1,kit:1,mirelle:1,arun:1,rematch:1,flower:1,...choices,
   ...(p.origin.flower?{flower:0}:{}),...(r.dawn.riven?{rematch:0}:{})
  }
 }
 function unlocked(i,limit){
  if(!available()||!Number.isInteger(i)||!issues[i])return false;
  if(i===0)return true;
  if(i===1||i===2)return progress.stage>=1;
  if(i===3)return progress.stage>=2;
  if(i===4)return progress.field?.cleared.includes(0);
  // Leave the result of a split encounter hidden until its last span.
  return lastPart[i]<(limit??Math.min(book?.next??0,reached(progress)))
 }
 function library(){
  const limit=Math.min(book?.next??0,reached(progress));
  return chapters.map((name,k)=>{
   const list=issues.flatMap(([c,title,where],i)=>c===k+1&&unlocked(i,limit)?
    [['scene'+i,pad(i-first[k]+1)+'  ·  '+title,where]]:[]);
   return {name,list}
  })
 }
 function page(n){
  const items=library();
  if(!n&&!items[1].list.length)n=1;
  if(n&&items[n-1]?.list.length)return [items[n-1].name,items[n-1].list];
  return ['Story comics',items.flatMap(({name,list},i)=>list.length?
   [['issue'+(i+1),pad(i+1)+'  ·  '+name,list.length+' / '+counts[i]+' scenes']]:[])]
 }
 function rows(){return page()[1]}
 function spar(part,save,index){
  if(playingDuel||progress!==save||previewMode||chartHost.paused)return;
  playingDuel=true;
  let ended=false;
  const finish=won=>{
   if(ended||progress!==save||save!==bound)return;
   ended=true;playingDuel=false;
   // These duels borrow the team. Only the Voss duel gates a story beat.
   // No items, HP, XP, awards or squad records are written by this callback.
   if(part.duel==='voss'){
    held=!won;
    if(won&&book.next===index){book.next++;remember(true)}
    if(!won)retry=true
   }
   dirty=true
  };
  try{if(chartHost.practice?.('comic:'+part.duel,finish)||ended)return}catch{}
  finish(false)
 }
 let retry=false;
 function retryVoss(){
  // The gate can also be opened by keyboard while the last panels settle.
  if(!available()||bound!==progress||book?.next>lastPart[66]||progress.origin.done||
     !progress.origin.answer||chartHost.sessionOnly)return false;
  held=false;retry=false;dirty=true;
  return true
 }
 const safe=new Set(['dialogue','end','radio','lens','threeKnocks','awakenGate','originEnd','garden',
  'seed','starChoice','echo','kilnCall','kilnEcho','finaleChoice','dawnFilm','lastWindow','finalCredits','finaleEnd']);
 function tick(){
  if(current||pending||playingDuel||chartHost.paused||chartHost.sessionOnly||!available()||document.hidden||
   W.Cinema7?.active||W.TideCompanion?.active||modal&&!safe.has(modal.type))return;
  if(bound!==progress)bind();
  if(retry){
   retry=false;
   if(held&&scene==='sourcehall'){
    closePanel();
    toast('Regroup and return to the light to challenge Director Voss again.',4200)
   }
   return
  }
  if(!dirty||held||step||inRivalBattle())return;
  dirty=false;
  through=reached(progress);
  if(book.next>=through)return;
  // A player who already earned the sky key never owes the new duel,
  // including a partially preserved bookmark from another view.
  if(book.next===voss&&progress.origin.done){book.next++;dirty=true;return}
  const index=book.next,part=sequence[index],save=progress;
  const edits={};
  const run=()=>{
   if(progress!==save||book.next!==index)return;
   const key=part.duel;
   Object.assign(book.choices,edits);
   if(key!=='voss')book.next++;
   remember(true);
   if(key==='voss'||key&&edits[key]===0)spar(part,save,index)
  };
  const ticket={queue:[[part.id,part.from,part.to,part.action]],save,place:scene,stage:save.stage,
   field:true,done:run,onChoice:(k,v)=>{if(spareKeys.includes(k))edits[k]=v}};
  if(!start(ticket))dirty=true
 }
 function same(ticket){
  return progress===ticket.save&&scene===ticket.place&&progress.stage===ticket.stage&&!previewMode;
 }
 function complete(ticket){
  if(current!==ticket)return;
  current=null;
  clearTimeout(ticket.timer);
  ticket.dispose?.();
  ticket.curtain.remove();
  document.getElementById('frame').inert=ticket.inert;
  lastTime=0;
  if(!same(ticket)||chartHost.paused)return;
  if(ticket.field&&ticket.panel===modal&&modal?.started!=null)modal.started+=performance.now()-ticket.clock;
  screenEl.focus({preventScroll:true});
  // The game has already settled before a post-battle panel starts.
  // Leaving the comic can only resume the intended action once.
  ticket.done();
  draw()
 }
 function start(ticket){
  if(!same(ticket)||current||chartHost.paused)return false;
  const root=document.getElementById('frame'),curtain=document.createElement('div');
  current=ticket;ticket.inert=root.inert;ticket.curtain=curtain;
  if(ticket.field){
   release();ticket.panel=modal;ticket.clock=performance.now()
  }else pause();
  fieldUI.hide();W.FieldCues?.hide();W.Sfx7?.sleep?.();
  root.inert=true;
  curtain.setAttribute('role','status');
  curtain.style.cssText='position:fixed;inset:0;display:grid;place-content:center;z-index:2147483598;background:#07182d;color:#ffce54;text-transform:uppercase;letter-spacing:.07em;font:bold italic 1.45rem system-ui';
  curtain.textContent=chapters[issues[ticket.queue[0][0]][0]-1];
  document.body.append(curtain);
  function fail(){
   if(current!==ticket)return;
   complete(ticket)
  }
  function panel(){
   if(current!==ticket)return;
   if(!ticket.queue.length)return complete(ticket);
   const [sceneId,from,to,action]=ticket.queue.shift();
   const info=chartHost.details()||{};
   const canSound=W.Sfx7?.enabled!==false;
   try{
    ticket.dispose=reader.playScene({
      scene:sceneId,from,to,action,first:info.starterName,form:info.starterRadiant?1:0,
      canSound,sound,auto,reduced,replay:!!ticket.replay,onChoice:ticket.onChoice,
      state:sceneId>=5?state(info):{},
      onSettings:settings=>{auto=settings.auto;if(canSound)sound=settings.sound},
      onDone:panel
    });
    const host=document.getElementById('scanborn-comic');
    if(!reduced)host?.animate?.([{opacity:.3,transform:'translateX(2%)'},{opacity:1,transform:'translateX(0)'}],{duration:180,easing:'ease-out'})
   }catch{fail()}
  }
  // Ignore a late download if a slow or offline connection has already
  // returned the player to the action. Assets have their own text fallback.
  ticket.timer=setTimeout(fail,8000);
  import('../comic/reader.js?v=20270102-chart16').then(module=>{
   if(current!==ticket)return;
   clearTimeout(ticket.timer);reader=module;
   panel()
  },fail);
  return true
 }
 function show(queue,done,replay=false){
  if(!available()||!queue?.length)return false;
  if(current||pending)return true;
  const ticket={queue:queue.slice(),save:progress,place:scene,stage:progress.stage,done,replay};
  if(chartHost.paused){pending=ticket;return true}
  return start(ticket)
 }
 function play(key,done){
  return show(spans[key],done)
 }
 function resume(){
  const ticket=pending;pending=null;
  if(ticket&&same(ticket))start(ticket)
 }
 function replay(i,done){
  if(!unlocked(i))return false;
  // A legacy save can predate the First Hunt receipt. Never invent a species.
  const known=chartHost.details()?.starterName;
  const list=i===2&&!known?[[2,0,6,'Continue'],[2,10,15,'Journal']]:[[i,0,Infinity,'Journal']];
  return show(list,done,true)
 }
 function begin(){
  if(available())bind();
  if(!available()||progress.stage!==0||scene!=='city'||modal||chartHost.sessionOnly)return;
  try{if(chartHost.read())return}catch{return}
  play('opening',()=>{
   // A stage-zero bookmark suppresses replays on refresh without changing
   // First Hunt ownership or creating a second save key.
   if(!chartHost.sessionOnly&&!chartHost.read()&&!progress.stage)remember(true);
   stageFade=now;toast('Years later · Genesis City',2200)
  })
 }
 W.FirstSignal=Object.freeze({play,begin,resume,replay,rows,page,tick,checkpoint,retryVoss,get active(){return !!current}})
})(window);
