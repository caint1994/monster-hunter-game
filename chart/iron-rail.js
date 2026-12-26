'use strict';
// Chapter 9 · The Missing Flight, part IV. The rescue trail runs alongside
// the existing points puzzles. Preserve completed crossings and best scores.
const ironRail=(()=>{
 const iron=()=>progress.iron;
 const record=()=>iron().rescue??={...newIron().rescue,legacy:lineClear(2)};
 const sound=id=>chartHost.coveSound?.(id);
 const local=o=>o.area===scene;
 const rivals=[
  ['wren','Timekeeper Wren','iron',55,27,'mira','Seven o’clock. The minute hand never moved.'],
  ['ivo','Driver Ivo','iron',75,48,'rowan','I heard a knock in an empty engine.'],
  ['pia','Fitter Pia','iron',15,60,'nova','Put the kettle on. I’ll mend the axle.'],
  ['orin','Miner Orin','tunnels',68,23,'anvil','Sound carries for miles through these rails.'],
  ['jin','Signalman Jin','tunnels',48,39,'sailor','Leave one ear free for the return signal.'],
  ['rosa','Guard Rosa','tunnels',15,51,'pippa','I counted everyone out. One pilot missing.'],
  ['zed','Caster Zed','foundry',31,18,'flint','Steelarchon caught the whole coach.'],
  ['uma','Foreman Uma','foundry',34,37,'sora','Outer braces first. Then the centre pin.']
 ].map(([key,name,area,x,y,skin,line])=>({kind:'rail_'+key,key,name,area,x,y,skin,line,ironRail:true}));
 const thing=(kind,name,area,x,y,action)=>({kind,name,area,x,y,action,type:'treasure',ironRail:true});
 const stations=[
  thing('ironClock','Ticket clock','iron',66,17,'Wind'),
  thing('ironRelay','Signal relay','tunnels',57,14,'Call'),
  thing('ironWinch','Cable winch','tunnels',27,48,'Hoist'),
  thing('ironCradle','Rescue cradle','foundry',42,16,'Brace')
 ];
 const spring=thing('ironTea','Tea house','iron',29,54,'Rest');
 const caches=[
  ['Mint Bridge',56,11],['East Depot',85,17],['Bell Square',82,34],
  ['Lantern Walk',60,46],['Kiln Row',82,63],['Crow’s Nest',49,66],
  ['Tea Garden',24,63],['West Dock',7,51],
  ['Split Crystal',46,11],['Echo Falls',71,11],['Signal Pool',64,33],
  ['Ore Store',71,52],['Night Pier',45,57],['Cable Shed',32,42],['Prism Cave',7,54],
  ['Bellows',32,9],['Clock Loft',53,14],['Ladle Bay',51,35],['Hammer Deck',23,41],['Chain Bridge',9,32]
 ].map(([name,x,y],n)=>{
  const guide=rivals[[3,6,8,10,13,15,17,20].findIndex(end=>n<end)];
  return {...thing('ironKit'+n,name,guide.area,x,y,'Collect'),n,guide}
 });
 const found=o=>record().found.includes(o.n);
 const beaten=a=>record().rivals.includes(a.key);
 const marked=o=>found(o)||beaten(o.guide);
 const kits=()=>record().found.length-record().used;
 const people=()=>[...(scene==='iron'?ironFolk:[]),...rivals.filter(local)];
 const items=()=>[...[...stations,spring].filter(local),...caches.filter(o=>local(o)&&!found(o))];
 function restore(s,v){
  const p=s.rescue,cart=s.wheels.length===2,hall=lineClear(2,s);
  p.legacy=hall&&(v==null||v.legacy===true);
  if(!v)return;
  const limit=hall?4:lineClear(0,s)&&lineClear(1,s)?3:lineClear(0,s)?2:s.met?1:0;
  if(Number.isInteger(v.step)&&v.step>0&&v.step<=limit)p.step=v.step;
  const available=o=>o.area==='iron'||(o.area==='tunnels'?cart:hall);
  if(Array.isArray(v.rivals))p.rivals=rivals.filter(a=>available(a)&&v.rivals.includes(a.key)).map(a=>a.key);
  if(Array.isArray(v.found))p.found=caches.filter(o=>available(o)&&v.found.includes(o.n)).map(o=>o.n);
  if(Number.isInteger(v.used))p.used=Math.max(0,Math.min(p.found.length,v.used))
 }
 const ready=()=>record().legacy||record().step===4||iron().won;
 const steps=['Wind the ticket clock','Answer the knock','Balance the winch','Brace the carriage'];
 const challenges=['clock','relay','winch','cradle'];
 function goal(){
  const s=iron(),p=record(),n=p.step;
  if(!s.met||n===4||!n&&(p.legacy||s.won)||s.won&&!s.home)return;
  const clue=(target,title)=>({target,title});
  if(scene==='iron'){
   if(!n)return clue('ironClock',steps[0]);
   if(s.wheels.length===2)return clue('railStation','Board the minecart')
  }else if(scene==='tunnels'){
   if(!n)return clue('cartBack','Find the ticket clock');
   if(n===1&&lineClear(0)||n===2&&lineClear(1))return clue(stations[n].kind,steps[n]);
   if(n===3&&lineClear(2))return clue('forgeGate','Find the carriage')
  }else if(scene==='foundry')return n===3?clue('ironCradle',steps[3]):clue('toTunnel','Follow the signal')
 }
 function show(page,more={}){openPanel('ironCard',{page,started:now,...more})}
 function follow(){go(objective().target)}
 function entry(n,replay=false){show('entry',{n,replay})}
 function meet(o){
  if(!inIron()||!o||!local(o))return;
  const p=record(),a=rivals.find(a=>a.kind===o.kind&&local(a));
  if(a)return show('duel',{rival:a});
  if(o===spring)return show('spring');
  const n=stations.indexOf(o);
  if(n>=0){
   if(!iron().met)return go('railSora');
   if(n<p.step)return entry(n);
   if(n>p.step){toast('First, '+steps[p.step].toLowerCase()+'.');return visit(stations[p.step])}
   if(n>0&&!lineClear(n-1))return talk('sora',[
    ['','The relay needs a battery from the west cart.','The winch needs the east cart’s cable.','Open the Midnight line first.'][n]
   ],'Follow the rails',follow);
   return show(challenges[n],{hour:5,signal:[],left:1,right:5,braces:[false,false,false],wrong:false})
  }
  if(caches[o.n]!==o||found(o))return;
  p.found.push(o.n);remember(true);sound('glass');show('find',{cache:o});
  sayLive(o.name+'. Found a luggage tag and a field kit.')
 }
 function choose(i){
  const d=modal;
  if(!inIron()||d?.type!=='ironCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=record(),n=challenges.indexOf(d.page);
  if(n<0||n!==p.step||!local(stations[n])||!iron().met||n>0&&!lineClear(n-1))return;
  sound('small');d.wrong=false;
  if(n===0){
   if(i!==1){d.hour=(d.hour-1+(i===0?11:1))%12+1;return}
   if(d.hour!==7){d.wrong=true;return}
  }else if(n===1){
   if(i===2){d.signal=[];return}
   d.signal.push(i);
   if(d.signal.length<3)return;
   if(d.signal.join('')!=='001'){d.signal=[];d.wrong=true;return}
  }else if(n===2){
   if(i===0)d.left=Math.min(6,d.left+1);
   if(i===1)d.right=Math.min(6,d.right+1);
   if(i===2){d.left=Math.max(0,d.left-1);d.right=Math.max(0,d.right-1)}
   if(d.left!==3||d.right!==3)return
  }else{
   if(i===1&&!(d.braces[0]&&d.braces[2])){d.wrong=true;return}
   d.braces[i]=true;
   if(!d.braces.every(Boolean))return
  }
  p.step++;remember(true);sound('glass');entry(n)
 }
 function guardian(){
  if(scene!=='foundry'||!lineClear(2))return;
  if(!ready())return follow();
  show('guardian')
 }
 function family(){
  if(scene==='foundry'&&iron().key&&!iron().home)show('family')
 }
 function finish(){
  if(scene!=='foundry'||modal?.page!=='family'||!iron().key||iron().home)return;
  iron().home=true;remember(true);openPanel('forgeEnd',{started:now})
 }
 function engage(){
  const d=modal,a=d?.rival;
  if(d?.type!=='ironCard'||d.page!=='duel'||!rivals.includes(a)||!local(a))return;
  storyEncounter('rail:'+a.key,won=>{
   closePanel();
   if(!won)return toast(a.name+' will wait. Heal on the Rail map.');
   if(!beaten(a)){record().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!inIron()||previewMode||(!free&&kits()<1))return;
  if(free&&(!local(spring)||modal?.page!=='spring'||distance(player,spring)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){record().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Tea house  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(local(o)){
   if(o.n!==undefined&&found(o)){
    closePanel();
    if(!lineClear(2)||!walkable(o.x,o.y))return walkTo(o);
    place(scene,o.x,o.y,'up');remember(true);sound('small');return toast('Handcar  ·  '+o.name)
   }
   return go(o.kind)
  }
  if(scene==='iron')return iron().wheels.length===2?go('railStation'):follow();
  if(scene==='foundry')return go('toTunnel');
  if(o.area==='iron')return go('cartBack');
  if(lineClear(2))return go('forgeGate');
  follow()
 }
 function paint(c,t){
  drawIronLand(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(!local(o)||found(o))continue;
   const x=px(o.x),y=py(o.y)-5+Math.round(2*Math.sin(t/315+o.n));
   if(marked(o)||distance(player,o)<=4){
    r(x-2,y-13,6,4,'#422238');r(x,y-12,2,2,'#ffdf93');
    r(x-7,y-10,16,12,'#3d2030');r(x-6,y-9,14,10,'#a54c49');
    r(x-6,y-9,14,3,'#ffdd7b');
    for(const j of [-4,4])r(x+j,y-9,2,10,'#e88a46');
    r(x-1,y-6,4,4,'#401f3d');r(x,y-5,2,2,cream)
   }
   const a=marked(o)||distance(player,o)<=4?y-17:y;
   const m=3+Math.round(Math.sin(t/230+o.n));
   r(x-m,a,2*m+1,2,'#5c2a39');r(x,a-m,2,2*m+1,'#5c2a39');
   r(x-m,a,2*m+1,1,gold);r(x,a-m,1,2*m+1,cream)
  }
 }
 function label(o,at,active){
  const cache=Number.isInteger(o.n);
  if(cache&&!marked(o)&&distance(player,o)>4)return false;
  const done=o.key?beaten(o):stations.includes(o)&&stations.indexOf(o)<record().step;
  const roof=o===spring?104:[126,125,94,114][stations.indexOf(o)];
  const height=(o.key?33:cache?22:H>=550?roof:48)*Z,y=at.y-height;
  if(y>100&&y<H-98&&at.x>10&&at.x<W-10){
   const x=clamp(at.x,66,W-66);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-59,y-17,118,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-20)
  }
  hit(at.x-20,y+10,40,Math.max(40,height),o.name,()=>walkTo(o,o));return true
 }
 function card(d){
  const p=record(),a=d.rival,replay=d.replay;
  const {x,y,w,h,cx,b}=centered(444,446),l=x+15,S=w-30,compact=h<381;
  const top=y+(compact?54:74),by=b-(compact?52:64),bh=compact?39:46;
  const dy=compact?19:23,base=by-4*dy-(compact?5:9),high=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  function head(title,tag){
   text(tag,l,y+19,12,gold,'left',850,S-36);closeButton(x+w-26,y+23);
   text(title,cx,y+(compact?40:49),compact?18:23,cream,'center',900,S-18)
  }
  function art(kind,title,tag='THE MISSING FLIGHT   /   IV'){
   head(title,tag);
   if(high<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawIronCard(g,l,top,S,high,t,kind,d);g.restore()
  }
  function lines(...copy){
   for(const [i,line] of copy.entries())text(line,cx,base+dy*(i+.5),i===0?15:14,i===0?aqua:i===3?gold:cream,'center',i===0?850:650,S)
  }
  const action=(label,fn)=>button(l,by,S,bh,replay?'Back to Flight 07':label,replay?()=>openPanel('map',{tab:3}):fn);
  const next=()=>action(objective().title,follow);
  function options(labels){
   const size=(S-12)/3;
   labels.forEach((label,i)=>button(l+i*(size+6),by,size,bh,label,()=>choose(i),d.braces?.[i]?'sea':'subtle'))
  }
  switch(d.page){
   case 'clock':
    art('clock','The silent clock','IRONVEIL   /   TICKET CLOCK');
    lines('Set the hour to Iona’s flight number.','Sora reaches into the ticket slot.','“It only opens when the bell rings.”',
     d.wrong?'Flight 07. Try seven o’clock.':'Hour  ·  '+d.hour+' o’clock');
    options(['− 1 hour','Ring bell','+ 1 hour']);break;
   case 'relay':
    art('relay','A voice in the rails','WEST CART   /   SIGNAL RELAY');
    lines('Answer with the family knock.','Two short taps, then one long tap.',
     'Sent  ·  '+(d.signal.map(i=>i?'Long':'Short').join('   ')||'Waiting'),
     d.wrong?'Only static. Tap the pattern again.':'Sora presses her ear to the speaker.');
    options(['Short','Long','Clear']);break;
   case 'winch':
    art('winch','Counterweights','EAST CART   /   CABLE WINCH');
    lines('Raise both weights to mark 3.','Each drum raises one weight by one.','Lowering drops both, down to zero.',
     'Left  '+d.left+' / 6     ·     Right  '+d.right+' / 6');
    options(['Left +1','Right +1','Lower both']);break;
   case 'cradle':
    art('cradle','Beneath the last coach','OLD FOUNDRY   /   RESCUE CRADLE');
    lines('Fit the braces under the carriage.','Both ends have to bear the load.',
     d.wrong?'The centre pin slipped. Fit both ends first.':'Slide the centre pin in last.',
     'Braces locked  ·  '+d.braces.filter(Boolean).length+' / 3');
    options(['Left','Centre','Right']);break;
   case 'entry':{
    const [title,...body]=[
     ['One unclaimed ticket','A return ticket falls into Sora’s hand.','On the back is a message in pencil.','“One wing for you. One for me.”','Below it, a sketch of the west relay.'],
     ['Iona answers','Two short taps. One long. A rush of air.','“Sora? Tell the driver to stop the line.','Steelarchon has the carriage in its arms.','Get the winch cable from the east cart!”'],
     ['An empty platform','The cable pulls up a rescue cradle.','A pair of goggles hangs on the rail.','Sora wipes the soot off the lenses.','“I’ll give these back to her myself.”'],
     ['Hold on, Mum','The cradle slides under the carriage.','Steelarchon’s arms are locked tight.','“It can’t let go. We’ll have to take','the weight one cable at a time.”']
    ][d.n];
    art(challenges[d.n],title,'FLIGHT 07   /   RESCUE '+(d.n+1)+' OF 4');
    lines(...body);next();break
   }
   case 'guardian':
    art('guardian','Steelarchon','METAL GUARDIAN   /   THREE PHASES');
    lines('Help Steelarchon lower the carriage.','Use Breaker against its armoured brace.','Guard Iron Dominion to secure a cable.','Strike during Lift while its arms are full.');
    action(iron().home?'Rematch Steelarchon':'Battle Steelarchon',()=>lineup('archon'));break;
   case 'family':
    art('family','Two wings, one flight');
    lines('Sora slips the goggles over Mum’s eyes.','“Still fit?” Iona smiles and holds out a boot.',
     'Sora steps up, just like she used to.','Flight 07  ·  All accounted for');
    action('See the city lights',finish);break;
   case 'spring':
    art('spring','The night shift','IRONVEIL   /   TEA HOUSE');
    lines('The kettle is always on.','Warm up by the stove to heal your team.','Come back any time for free.','Field kits remaining  ·  '+kits());
    action(previewMode?'Keep exploring':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art('cache',d.cache.name,'LUGGAGE TAG   /   '+p.found.length+' OF 20');
    lines('+1 field kit for your team','Use a kit on the Rail map to restore HP.',
     lineClear(2)?'Ride back to this tag from Finds.':'The Midnight line unlocks handcar rides.',
     p.found.length===20?'The last tag belongs to Sora.':'Beat rail rivals to mark more luggage.');
    if(p.found.length===20)action('Open the album',()=>show('keepsake'));
    else action('Keep exploring',closePanel);
    break;
   case 'keepsake':
    art('keepsake','Twin Wings','LOST LUGGAGE   /   ALBUM COMPLETE');
    lines('A photo slips out of a battered case.','Two pilots in matching leather caps.','The smaller one is standing on a crate.','“Captain Sora. Age five. First flight.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}));break;
   case 'duel':case 'win':{
    const win=d.page==='win',group=rivals.indexOf(a),count=caches.filter(o=>o.guide===a).length;
    head(a.name,areaNames[scene].toUpperCase()+'   /   '+(win?'VICTORY':'RIVAL'));
    const plan=chartHost.plan('rail:'+a.key);
    plan.names.forEach((name,i)=>{
     const width=(S-12)/3,u=l+i*(width+6);
     box(u,top,width,high,9,ink,win?aqua:border);
     drawImageFit(name,u+3,top+3,width-6,high-32);
     text(name,u+width/2,base-20,13,cream,'center',800,width-9)
    });
    lines(a.line,win?count+' hiding places marked on your map.':'Three opponents  ·  Bring your squad.',
     win?'Each tag comes with a healing kit.':beaten(a)?'Rematch  ·  Tags already marked':'Win to locate '+count+' brass tags.',
     previewMode?'Practice only  ·  No EXP':p.rivals.length+' of 8 rail rivals defeated');
    if(win)action('Show tags',()=>openPanel('map',{tab:2,group}));
    else action((beaten(a)?'Rematch ':'Challenge ')+a.name,engage);
    break
   }
  }
 }
 const paths={
  iron:['railSora','ironClock','Ferravex','westWheel','Gearmantis','eastWheel','railStation','ironTea',
   'railFlint','ironRiven','clinic','supplies','upShaft','escapee','fenPlatform'],
  tunnels:['cartBack','railWest','ironRelay','railEast','ironWinch','railMid','toolbox','forgeGate'],
  foundry:['ironCradle','steelBoss','toTunnel']
 };
 function map(d){
  const p=record(),tab=d.tab||0,q=objective(),wide=W>=500&&H<540;
  const {x,y,w,h,b}=centered(wide?844:448,wide?500:748),l=x+13,S=w-26;
  text('Rail map',l,y+25,21,cream,'left',900,w-174);
  button(x+w-148,y+9,92,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.44:S,maxH=wide?h-69:Math.max(58,h-398);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+50+(h-64-mh)/2:y+53;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+51:my+mh+10,dy=Math.min(65,(b-top-7)/6);
  const half=(width-7)/2,tw=(width-15)/4;
  box(mx-2,my-2,mw+4,mh+4,11,'#153150','#6cdedb',1.5);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
  hit(mx,my,mw,mh,'Walk here',(a,z)=>{
   closePanel();walkTo(loc(Math.floor((a-mx)*world.W/mw),Math.floor((z-my)*world.H/mh)))
  });
  function pin(o,icon,done=false){
   const [u,v]=point(o),r=Math.min(mw/25,10),focus=q.target===o.kind;
   disk(u,v,r,focus?gold:done?aqua:cream,ink,1.6);
   text(done?'✓':icon,u,v,r*1.25,ink,'center',900);
   hit(u-10,v-10,20,20,o.name||names[o.kind]||o.kind,()=>o.ironRail?visit(o):go(o.kind))
  }
  const all=objects();
  const stops=paths[scene].map(k=>all.find(o=>o.kind===k)).filter(Boolean);
  const count=Math.ceil(stops.length/8),page=(d.list||0)%count,places=stops.slice(page*8,page*8+8);
  if(tab===0)for(const [i,o] of places.entries())pin(o,i+1);
  if(tab===1)for(const a of rivals.filter(local))pin(a,a.name.split(' ').pop()[0],beaten(a));
  if(tab===2)for(const o of caches.filter(local))if(marked(o))pin(o,'?',found(o));
  if(tab===3)for(const [i,o] of stations.entries())if(local(o))pin(o,i+1,p.step>i);
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Places','Rivals','Finds','Flight 07'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-7,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,title,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-7,title,fn,style)
  }
  const line=(n,str,col=aqua)=>text(str,mid,start+n*dy,14,col,'center',750,width);
  const quest=()=>pair(8,q.title,follow,'gold');
  if(tab===0){
   for(const [i,o] of places.entries()){
    const name=o.name||names[o.kind]||o.kind;
    pair(i,(i+1)+'  '+name,()=>go(o.kind),q.target===o.kind?'sea':'subtle')
   }
   if(places.length<=6){
    line(3.23,areaNames[scene],gold);
    line(3.62,p.found.length+' / 20 tags   ·   '+p.rivals.length+' / 8 rivals')
   }
   if(count>1)pair(8,'More places  '+(page+1)+'/'+count,()=>{d.list=(page+1)%count});
   else quest()
  }else if(tab===1){
   for(const [i,a] of rivals.entries())pair(i,(beaten(a)?'✓  ':local(a)?'':'→  ')+a.name,()=>visit(a),local(a)?'sea':'subtle');
   pair(8,iron().spar?'✓  Riven':'Spar with Riven',()=>visit({kind:'ironRiven',area:'iron'}))
  }else if(tab===2){
   const j=d.group??rivals.findIndex(local),a=rivals[j];
   line(.21,p.found.length+' / 20 luggage tags   ·   '+areaNames[a.area]);
   line(.62,beaten(a)?'Marked by '+a.name:'Defeat '+a.name+' for these locations.',cream);
   pair(2,'‹  Previous',()=>{d.group=(j+7)%8});
   pair(3,'Next  '+(j+1)+'/8  ›',()=>{d.group=(j+1)%8});
   for(const [i,o] of caches.filter(c=>c.guide===a).entries()){
    pair(4+i,(found(o)?'✓  ':'')+(marked(o)?o.name:'Hidden '+(o.n+1)),()=>visit(o),!marked(o)?'off':found(o)?'sea':'subtle')
   }
   pair(7,(local(a)?'':'→  ')+a.name,()=>visit(a),'sea');
   pair(8,p.found.length===20?'Twin Wings':'Album  '+p.found.length+'/20',()=>show('keepsake'),p.found.length===20?'sea':'off')
  }else{
   line(.22,'The Missing Flight   ·   '+p.step+' / 4',gold);
   line(.62,p.step===4?(iron().home?'Flight 07  ·  All accounted for':'The cradle is ready.'):steps[p.step],cream);
   stations.forEach((o,i)=>{
    const replay=i<p.step;
    pair(2+i,(replay?'▷  ':'')+o.name,()=>replay?entry(i,true):visit(o),i>p.step?'off':i===p.step?'sea':'subtle')
   });
   pair(6,'Steelarchon',()=>visit({kind:'steelBoss',area:'foundry'}),lineClear(2)&&ready()?'subtle':'off');
   pair(7,iron().home?'▷  Reunited':'Reunited',()=>show('family',{replay:true}),iron().home?'sea':'off');
   quest()
  }
  pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {people,items,record,restore,goal,ready,meet,choose,guardian,family,finish,engage,heal,paint,label,card,map}
})();
