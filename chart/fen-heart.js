'use strict';
// Chapter 10 · The Heart Beneath. Original bell, mirror and planting records
// stay independent, including for players returning after Beacon Strait.
const fenHeart=(()=>{
 const fen=()=>progress.fen;
 const record=()=>fen().heart??={...newFen().heart,legacy:springOpen(2)};
 const glow=()=>record().glow||(progress.roads?.marsh?.glow==='blue'?'blue':'gold');
 const local=o=>o.area===scene;
 const sound=id=>chartHost.coveSound?.(id);
 const rivals=[
  ['paz','Boatwright Paz','fen',55,26,'sailor','The house keeps tapping at its moorings.'],
  ['lio','Gardener Lio','fen',86,28,'rowan','A petal nicked my thumb this morning.'],
  ['yara','Diver Yara','fen',83,56,'mira','Under the water, I can hear my pulse twice.'],
  ['renn','Reed Piper Renn','fen',51,64,'pippa','The hollow reeds sing in pairs.'],
  ['kiri','Keeper Kiri','fen',19,55,'nova','Even the smallest wing casts a shadow.'],
  ['teo','Surveyor Teo','ruins',47,19,'anvil','Two more inches and we lose the bridge.'],
  ['marn','Diver Marn','ruins',73,30,'sailor','Someone laid those tiles by hand.'],
  ['jess','Lensmaker Jess','ruins',52,51,'flint','Turn the mirror until the sky goes dark.'],
  ['orin','Archivist Orin','ruins',20,49,'rowan','That is a cradle carved into the wall.'],
  ['vael','Sentry Vael','sanctum',32,18,'sora','Scorpionyx used to sleep in the spring.'],
  ['nell','Miner Nell','sanctum',53,31,'mira','Hold a crystal up. See the veins moving?'],
  ['iris','Keeper Iris','sanctum',22,40,'pippa','A heartbeat has two parts. So does a hug.']
 ].map(([key,name,area,x,y,skin,line])=>({kind:'heart_'+key,key,name,area,x,y,skin,line,fenHeart:true}));
 const thing=(kind,name,area,x,y,action,roof)=>({kind,name,area,x,y,action,roof,type:'treasure',fenHeart:true});
 const sites=[
  thing('fenWindow','Terra’s house','fen',62,15,'Listen',98),
  thing('fenBud','Glow garden','fen',77,45,'Unfold',72),
  thing('fenReeds','Reed walk','fen',21,64,'Sample',68),
  thing('fenFlood','Causeway','ruins',68,12,'Drain',75),
  thing('fenMural','Broken mosaic','ruins',59,41,'Restore',88),
  thing('fenCurrent','Undertow','ruins',26,58,'Guide',72),
  thing('fenPrism','Prism grotto','sanctum',49,11,'Aim',86),
  thing('fenHeart','Heart spring','sanctum',34,40,'Answer',92)
 ];
 const springs=[
  thing('fenRest','Lily lodge','fen',53,41,'Rest',84),
  thing('ruinRest','Diver’s camp','ruins',43,35,'Rest',83),
  thing('crystalRest','Crystal well','sanctum',33,30,'Rest',78)
 ];
 const caches=[
  ['Heron Dock',69,13],['Leaf Lantern',94,14],['Iris Bend',74,34],['Shell Shoal',93,49],
  ['Driftwood',86,69],['Silver Pond',68,52],['Root Arch',41,70],['Wing Rest',28,48],
  ['South Jetty',8,68],['Rain Porch',9,42],['High Sill',56,11],['Glass Path',76,13],
  ['Deep Steps',64,27],['Lost Pier',73,54],['Slate Bank',43,61],['Bell Stone',34,41],
  ['Old Jetty',12,58],['Tear Pool',6,40],['Shard Walk',40,10],['Echo Wall',57,14],
  ['Quartz Vein',45,37],['Last Arch',55,47],['Secret Room',25,47],['Dawn Pool',6,33]
 ].map(([name,x,y],n)=>{
  const guide=rivals[Math.floor(n/2)];
  return {...thing('fenPetal'+n,name,guide.area,x,y,'Collect',22),n,guide}
 });
 const found=o=>record().found.includes(o.n);
 const beaten=o=>record().rivals.includes(o.key);
 const marked=o=>found(o)||beaten(o.guide);
 const kits=()=>record().found.length-record().used;
 const people=()=>[...(scene==='fen'?fenFolk:[]),...rivals.filter(local)];
 const items=()=>[...sites.filter(local),...springs.filter(local),...caches.filter(o=>local(o)&&!found(o))];
 const pages=['window','bud','reed','flood','mural','current','prism','heart'];
 const goals=['Answer the tapping','Unfold the bud','Test the water','Drain the causeway',
  'Repair the mosaic','Guide the spark','Aim the prism','Echo the heartbeat'];
 const ready=()=>record().legacy||record().step===8||fen().won;
 // One clue before each bell, then one before each spring and two in the sanctum.
 function limit(s){
  return springOpen(2,s)?8:springOpen(1,s)&&springOpen(0,s)?6:springOpen(0,s)?5:
   s.bells.length===2?4:s.bells.includes('westCap')?2:s.met?1:0
 }
 function restore(s,v){
  const p=s.heart,hall=springOpen(2,s);
  p.legacy=hall&&(v==null||v.legacy===true);
  if(!v)return;
  if(Number.isInteger(v.step)&&v.step>0&&v.step<=limit(s)){
   p.step=v.step;
   if(['blue','gold'].includes(v.glow))p.glow=v.glow
  }
  const open=o=>o.area==='fen'||(o.area==='ruins'?s.bells.length===2:hall);
  if(Array.isArray(v.rivals))p.rivals=rivals.filter(a=>open(a)&&v.rivals.includes(a.key)).map(a=>a.key);
  if(Array.isArray(v.found))p.found=caches.filter(o=>open(o)&&v.found.includes(o.n)).map(o=>o.n);
  if(Number.isInteger(v.used))p.used=Math.max(0,Math.min(p.found.length,v.used))
 }
 function goal(){
  const s=fen(),p=record(),n=p.step;
  if(!s.met||n===8||(!n&&(p.legacy||s.won))||s.won&&!s.plant)return;
  const clue=(target,title)=>({target,title});
  if(scene==='fen'){
   if(n>=3)return clue('skiff','Sail to the ruins')
  }else if(scene==='ruins'){
   if(n<3)return clue('skiffBack','Return to Glassfen');
   if(n>=6&&springOpen(2))return clue('glassGate','Enter the sanctum')
  }else if(n<6)return clue('toRuins','Follow the pulse');
  if(local(sites[n])&&n<limit(s))return clue(sites[n].kind,goals[n])
 }
 function show(page,more={}){openPanel('heartCard',{page,glow:glow(),started:now,...more})}
 function follow(){go(objective().target)}
 function entry(n,replay=false){show('entry',{n,replay})}
 function meet(o){
  if(!inFen()||!o||!local(o))return;
  const p=record(),a=rivals.find(a=>local(a)&&a.kind===o.kind);
  if(a)return show('duel',{rival:a});
  if(springs.includes(o))return show('rest',{spring:o});
  const n=sites.indexOf(o);
  if(n>=0){
   if(n<p.step)return entry(n);
   if(n!==p.step||n>=limit(fen())){
    const q=objective();
    return talk('terra',[!fen().met?'Meet me at the station first.':n>p.step?'There’s a fainter pulse. Follow it back to '+sites[p.step].name+'.':'The current is too weak. We need the next bell or spring.'],q.title,follow)
   }
   return show(pages[n],{n,notes:[],leaves:[false,true,false],checked:0,last:-1,level:4,
    pieces:[false,false,false],pad:0,dir:0,wrong:false})
  }
  if(caches[o.n]!==o||found(o))return;
  p.found.push(o.n);remember(true);sound('glass');show('find',{cache:o});
  sayLive(o.name+'. Found a glass petal and a field kit.')
 }
 function choose(i){
  const d=modal;
  if(!inFen()||d?.type!=='heartCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=record(),n=pages.indexOf(d.page);
  if(n<0||n!==p.step||!local(sites[n])||n>=limit(fen()))return;
  sound('small');d.wrong=false;d.last=i;
  switch(d.page){
   case 'window':case 'heart':{
    if(i===2){d.notes=[];return}
    const answer=n===7?'0110':d.glow==='blue'?'101':'010';
    d.notes.push(i);
    if(d.notes.length<answer.length)return;
    if(d.notes.join('')!==answer){d.wrong=true;d.notes=[];return}
    break
   }
   case 'bud':
    for(const j of [i,(i+1)%3])d.leaves[j]=!d.leaves[j];
    if(!d.leaves.every(Boolean))return;
    break;
   case 'reed':
    d.checked|=1<<i;
    if(d.checked!==7)return;
    break;
   case 'flood':
    if(i!==1){d.level=clamp(d.level+(i===0?-2:1),0,4);return}
    if(d.level!==1){d.wrong=true;return}
    break;
   case 'mural':
    if(i===1&&(!d.pieces[0]||!d.pieces[2])){d.wrong=true;return}
    d.pieces[i]=true;if(!d.pieces.every(Boolean))return;
    break;
   case 'current':{
    if(i===2){d.pad=0;return}
    const tile=d.pad+i+1;
    if(tile===2||tile>4){d.wrong=true;return}
    d.pad=tile;if(d.pad<4)return;
    break
   }
   case 'prism':
    if(i!==1){d.dir=(d.dir+(i===0?3:1))%4;return}
    if(d.dir!==(d.glow==='blue'?3:1)){d.wrong=true;return}
    break
  }
  p.glow=d.glow;p.step++;remember(true);sound('glass');entry(n)
 }
 function guardian(){
  if(scene!=='sanctum'||!springOpen(2))return;
  if(!ready())return follow();
  show('guardian')
 }
 function engage(){
  const d=modal,a=d?.rival;
  if(d?.type!=='heartCard'||d.page!=='duel'||!rivals.includes(a)||!local(a))return;
  storyEncounter('fen:'+a.key,won=>{
   closePanel();
   if(!won)return toast(a.name+' will wait. Heal on the Fen map.');
   if(!beaten(a)){record().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!inFen()||previewMode||(!free&&kits()<1))return;
  if(free&&(modal?.page!=='rest'||!springs.includes(modal.spring)||!local(modal.spring)||distance(player,modal.spring)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){record().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Your team is rested.':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(local(o)){
   if(Number.isInteger(o.n)&&found(o)){
    closePanel();
    if(!springOpen(2)||!walkable(o.x,o.y))return walkTo(o);
    place(scene,o.x,o.y,'up');remember(true);sound('small');return toast('Lily ride  ·  '+o.name)
   }
   return go(o.kind)
  }
  if(scene==='fen')return fen().bells.length===2?go('skiff'):follow();
  if(scene==='sanctum')return go('toRuins');
  if(o.area==='fen')return go('skiffBack');
  if(springOpen(2))return go('glassGate');
  follow()
 }
 function paint(c,t){
  drawFenLand(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(!local(o)||found(o))continue;
   const x=px(o.x),y=py(o.y)-4+Math.round(2*Math.sin(t/330+o.n));
   const near=marked(o)||distance(player,o)<=4;
   if(near){
    for(let j=0;j<12;j++){
     const w=Math.min(5,j+1,12-j);
     r(x-w,y-12+j,w*2+1,1,'#251a48');r(x-w+1,y-12+j,w*2-1,1,j<7?'#ff96db':'#9871d9')
    }
    r(x-3,y-8,2,5,'#ffe7d2');r(x-1,y-11,2,3,'#ffffff');r(x,y-4,2,3,'#804fa3');
    r(x-8,y-3,4,2,'#92ffd7');r(x+5,y-3,4,2,'#92ffd7')
   }
   const a=near?y-16:y,m=Math.round(2+Math.cos(t/235+o.n));
   r(x-m,a,2*m+1,1,gold);r(x,a-m,1,2*m+1,cream)
  }
 }
 function label(o,at,active){
  const cache=Number.isInteger(o.n);
  if(cache&&!marked(o)&&distance(player,o)>4)return false;
  const done=o.key?beaten(o):sites.includes(o)&&sites.indexOf(o)<record().step;
  const height=(o.key?33:cache?22:H>=550?o.roof:46)*Z,y=at.y-height;
  if(y>100&&y<H-98&&at.x>10&&at.x<W-10){
   const x=clamp(at.x,66,W-66);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-59,y-17,118,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-20)
  }
  hit(at.x-20,y+10,40,Math.max(40,height),o.name,()=>walkTo(o,o));return true
 }
 function card(d){
  const p=record(),a=d.rival,blue=d.glow==='blue',replay=d.replay;
  const {x,y,w,h,cx,b}=centered(444,456),l=x+15,S=w-30,compact=h<381;
  const top=y+(compact?54:74),by=b-(compact?52:64),bh=compact?39:46;
  const dy=compact?19:23,base=by-4*dy-(compact?5:9),high=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  function head(title,tag){
   text(tag,l,y+19,12,gold,'left',850,S-36);closeButton(x+w-26,y+23);
   text(title,cx,y+(compact?40:49),compact?18:23,cream,'center',900,S-18)
  }
  function art(kind,title,tag='THE HEART BENEATH   /   '+(d.n+1)+' OF 8'){
   head(title,tag);
   if(high<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawFenCard(g,l,top,S,high,t,kind,d);g.restore()
  }
  function lines(...copy){
   for(const [i,line] of copy.entries())text(line,cx,base+dy*(i+.5),i===0?15:14,i===0?aqua:i===3?gold:cream,'center',i===0?850:650,S)
  }
  const action=(label,fn)=>button(l,by,S,bh,replay?'Back to Heart':label,replay?()=>openPanel('map',{tab:3}):fn);
  function options(labels,selected=[]){
   const size=(S-12)/3;
   labels.forEach((label,i)=>button(l+i*(size+6),by,size,bh,label,()=>choose(i),selected[i]?'sea':'subtle'))
  }
  switch(d.page){
   case 'window':case 'heart':{
    const last=d.page==='heart',keys=last?['Low','High']:['Left','Right'];
    art(d.page,last?'A frightened heart':blue?'Below the floorboards':'Visitors at dusk');
    lines(last?'The claw is trembling. Play its rhythm.':blue?'Blue rings ripple under the house.':'Fireflies tap on the window.',
     last?'Two quick beats between two deep ones.':blue?'Trace the ripples in the reflection.':'Tap back on the same panes of glass.',
     last?'Low   ·   High   ·   High   ·   Low':blue?'Right   ·   Left   ·   Right':'Left   ·   Right   ·   Left',
     d.wrong?'It goes quiet. Start again.':d.notes.map(i=>keys[i]).join('   ·   ')||'Waiting for your reply');
    options([...keys,'Reset']);break
   }
   case 'bud':
    art('bud','Leaves of glass');
    lines('Open all three leaves.','Each touch flips a leaf and the next.','The right leaf loops back to the left.',
     d.leaves.map(on=>on?'Open':'Shut').join('     ·     '));
    options(['Left','Middle','Right'],d.leaves);break;
   case 'reed':
    art('reed','A taste of rain');
    lines('Collect water at three depths.','Terra dips a reed into the current.',
     ['The surface smells of rain.','A violet thread twists in the glass.','The mud is full of tiny crystals.'][d.last]||'Where does the venom come from?',
     'Samples   ·   '+[1,2,4].filter(n=>d.checked&n).length+' / 3');
    options(['Surface','Middle','Bed'],[1,2,4].map(n=>d.checked&n));break;
   case 'flood':
    art('flood','The drowned road');
    lines('Set the water to the single white mark.','Drain two levels or fill one.',
     d.wrong?'The latch slips. Try level 1.':'One step above the riverbed.',
     'Water level   ·   '+d.level+' / 4');
    options(['Drain −2','Latch','Fill +1']);break;
   case 'mural':
    art('mural','The missing tile');
    lines('Restore the guardian mosaic.','The centre tile rests on both claws.',
     d.wrong?'Fit the two claws first.':'A seed glints inside the right claw.',
     'Tiles   ·   '+d.pieces.filter(Boolean).length+' / 3');
    options(['Left claw','Guardian','Right claw'],d.pieces);break;
   case 'current':
    art('current','Across the undertow');
    lines('Carry the spark to stone 4.','Skip stone 2. The purple water burns.',
     d.wrong?'The current pushes you back.':'Move one or two stones at a time.',
     'Stone   ·   '+d.pad+' / 4');
    options(['Step +1','Leap +2','Reset']);break;
   case 'prism':
    art('prism','The split beam');
    lines(blue?'A blue pulse shines through the cave.':'Fireflies gather in a golden arch.',
     blue?'Aim at the western wall.':'Aim at the eastern wall.',
     d.wrong?'Only your own reflection. Turn again.':'Turn the prism and send your signal.',
     'Facing   ·   '+['North','East','South','West'][d.dir]);
    options(['Turn left','Shine','Turn right']);break;
   case 'entry':{
    const [title,...copy]=[
     blue?['A house on the water','The reflection taps back a fourth time.','Iona kneels beside the mooring rope.','“That one came from under the garden.”','Find Virofang by the west walk.']:
      ['A house full of stars','The fireflies slip through a crack.','They crowd around a pot on the sill.','A glass bud is beating like a heart.','Find Virofang by the west walk.'],
     ['The glass is growing','A single green vein runs up the stem.','“The roots are drinking something,”','Terra says. “Listen for the other bell.”','Follow Venomcoil to the east.'],
     ['The river runs backwards','A violet thread climbs the reed.','The current runs up from the ruins.','Iona hands you the oars.','“Mind the teeth on the old causeway.”'],
     ['Footprints under water','Three small prints cross the wet stone.','A deep groove runs beside them.','Something dragged a heavy claw here.','Light the Dew spring to follow it.'],
     ['The keeper of the seed','A glass seed rests in the right claw.','Terra brushes mud from a few words.','A child scratched them into the tile.','“Scorpionyx, please bring back spring.”'],
     ['A second heartbeat','The spark stops at the water’s edge.','A tiny knock comes from the temple.','Then a second, much louder one.','The Moon spring can raise the path.'],
     blue?['Two shadows','The western wall turns to clear glass.','Behind it, a claw curls around a seed.','Every pulse sends out a little venom.','One low beat, two high, one low.']:
      ['The fireflies return','The swarm settles on the eastern wall.','In their light you see a trembling claw.','A seed is wedged between its points.','One low beat, two high, one low.'],
     ['A softer sound','The seed answers. A claw lifts.','Terra takes a step towards Scorpionyx.','“It’s been asking for help all this time.”','Ease its grip and catch the seed.']
    ][d.n];
    art(pages[d.n],title);lines(...copy);action(objective().title,follow);break
   }
   case 'guardian':
    art('heart','Scorpionyx','GLASS SANCTUM   /   THREE PHASES');
    lines('Free the seed caught in its claw.','Pierce the glass claw to stop its strike.','Guard Blackthorn Sting to free a petal.','Strike while the flower blooms.');
    action(fen().won?'Rematch Scorpionyx':'Battle Scorpionyx',()=>lineup('scorpionyx'));break;
   case 'rest':
    art('rest',d.spring.name,'REST STOP   /   '+areaNames[scene].toUpperCase());
    lines('A pool of clear spring water.','Restore your whole squad to full health.','Come back any time for free.','Field kits left  ·  '+kits());
    action(previewMode?'Keep exploring':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art('drop',d.cache.name,'GLASS PETAL   /   '+p.found.length+' OF 24');
    lines('+1 field kit for your team','Use a kit on the Fen map to restore HP.',
     springOpen(2)?'Ride back to this petal from Finds.':'Light the Moon spring to unlock lily rides.',
     p.found.length===24?'A flower opens in your palms.':'Challenge rivals for more petal locations.');
    if(p.found.length===24)action('Hold it to the light',()=>show('keepsake'));
    else action('Keep exploring',closePanel);
    break;
   case 'keepsake':
    art('bloom','The lighthouse lily','ALL 24 GLASS PETALS');
    lines('A tiny lighthouse shines in the flower.','First one flash, then three, then none.','Iona turns it over in her hands.','“That’s the call for a missing ferry.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}));break;
   case 'duel':case 'win':{
    const win=d.page==='win',group=rivals.indexOf(a);
    head(a.name,areaNames[scene].toUpperCase()+'   /   '+(win?'VICTORY':'RIVAL'));
    const plan=chartHost.plan('fen:'+a.key);
    plan.names.forEach((name,i)=>{
     const width=(S-12)/3,u=l+i*(width+6);
     box(u,top,width,high,9,ink,win?aqua:border);
     drawImageFit(name,u+3,top+3,width-6,high-32);
     text(name,u+width/2,base-20,13,cream,'center',800,width-9)
    });
    lines(a.line,win?'Two petal locations marked on the map.':'Three opponents  ·  Bring your squad.',
     win?'Every petal comes with a field kit.':beaten(a)?'Rematch  ·  Petals already marked':'Win to reveal two hidden glass petals.',
     previewMode?'Practice only  ·  No EXP':p.rivals.length+' of 12 rivals defeated');
    if(win)action('Show petals',()=>openPanel('map',{tab:2,group}));
    else action((beaten(a)?'Rematch ':'Challenge ')+a.name,engage);
    break
   }
  }
 }
 const paths={
  fen:['fenTerra','Virofang','westCap','Venomcoil','eastCap','skiff','fenRest','fenRail',
   'fenIona','fenRiven','clinic','supplies','escapee','strait'],
  ruins:['skiffBack','dewPool','twinPool','moonPool','compass','ruinRest','glassGate'],
  sanctum:['toRuins','crystalRest','scorpion']
 };
 function map(d){
  const p=record(),tab=d.tab||0,q=objective(),wide=W>=500&&H<540;
  const {x,y,w,h,b}=centered(wide?844:448,wide?500:748),l=x+13,S=w-26;
  text('Fen map',l,y+25,21,cream,'left',900,w-174);
  button(x+w-148,y+9,92,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.44:S,maxH=wide?h-69:Math.max(58,h-402);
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
   hit(u-10,v-10,20,20,o.name||names[o.kind]||o.kind,()=>o.fenHeart?visit(o):go(o.kind))
  }
  const all=objects();
  const stops=paths[scene].map(k=>all.find(o=>o.kind===k)).filter(Boolean);
  const count=Math.ceil(stops.length/8),page=(d.list||0)%count,places=stops.slice(page*8,page*8+8);
  if(tab===0)for(const [i,o] of places.entries())pin(o,i+1);
  if(tab===1)for(const a of rivals.filter(local))pin(a,a.name.split(' ').pop()[0],beaten(a));
  if(tab===2)for(const o of caches.filter(local))if(marked(o))pin(o,'?',found(o));
  if(tab===3)for(const [i,o] of sites.entries())if(local(o))pin(o,i+1,p.step>i);
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Places','Rivals','Finds','Heart'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-7,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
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
    line(3.62,p.found.length+' / 24 petals   ·   '+p.rivals.length+' / 12 rivals')
   }
   if(count>1)pair(8,'More places  '+(page+1)+'/'+count,()=>{d.list=(page+1)%count});
   else quest()
  }else if(tab===1){
   const areas=['fen','ruins','sanctum'],region=d.region??areas.indexOf(scene),area=areas[region];
   const trainers=rivals.filter(a=>a.area===area);
   line(.46,areaNames[area]+'  ·  '+trainers.filter(beaten).length+' / '+trainers.length+' rivals');
   for(const [i,a] of trainers.entries())pair(2+i,(beaten(a)?'✓  ':local(a)?'':'→  ')+a.name,()=>visit(a),local(a)?'sea':'subtle');
   if(area==='fen')pair(7,fen().spar?'✓  Riven':'Spar with Riven',()=>visit({kind:'fenRiven',area:'fen'}));
   if(area==='sanctum')pair(5,'Scorpionyx',()=>visit({kind:'scorpion',area:'sanctum'}),ready()?'gold':'off');
   pair(8,'Next area  '+(region+1)+'/3  ›',()=>{d.region=(region+1)%3})
  }else if(tab===2){
   const j=d.group??rivals.findIndex(local),a=rivals[j];
   line(.21,p.found.length+' / 24 glass petals   ·   '+areaNames[a.area]);
   line(.62,beaten(a)?'Marked by '+a.name:'Beat '+a.name+' to mark these petals.',cream);
   pair(2,'‹  Previous',()=>{d.group=(j+11)%12});
   pair(3,'Next  '+(j+1)+'/12  ›',()=>{d.group=(j+1)%12});
   for(const [i,o] of caches.filter(c=>c.guide===a).entries()){
    pair(4+i,(found(o)?'✓  ':'')+(marked(o)?o.name:'Hidden '+(o.n+1)),()=>visit(o),!marked(o)?'off':found(o)?'sea':'subtle')
   }
   pair(6,(local(a)?'':'→  ')+a.name,()=>visit(a),'sea');
   const rest=springs.find(local);pair(7,rest.name,()=>visit(rest));
   pair(8,p.found.length===24?'Lighthouse lily':'Lily  '+p.found.length+'/24',()=>show('keepsake'),p.found.length===24?'sea':'off')
  }else{
   line(.19,'The Heart Beneath   ·   '+p.step+' / 8',gold);
   line(.61,p.step===8?'Replay any of the eight clues.':p.step>=limit(fen())?q.title:goals[p.step],cream);
   sites.forEach((o,i)=>{
    const replay=i<p.step;
    pair(2+i,(replay?'▷  ':'')+o.name,()=>replay?entry(i,true):visit(o),i>p.step?'off':i===p.step?'sea':'subtle')
   });
   return
  }
  pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {people,items,record,restore,glow,goal,ready,meet,choose,guardian,engage,heal,paint,label,card,map}
})();
