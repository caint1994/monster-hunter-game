'use strict';
// Chapter 12 · The Sky Below. Each outer instrument unlocks its own
// constellation. The three negatives meet inside the Observatory.
const skyBelow=(()=>{
 const state=()=>progress.star,local=o=>scene===o.area;
 const sound=id=>chartHost.coveSound?.(id);
 const rivals=[
  ['tavi','Pilot Tavi',13,32,'sora','I saw a kite flying under the clouds.'],
  ['elle','Sailor Elle',26,43,'mira','My shadow took the next bridge.'],
  ['koa','Climber Koa',11,64,'flint','Two sunrises in a single climb!'],
  ['niah','Baker Niah',47,73,'pippa','The sugar here falls up.'],
  ['obi','Glider Obi',82,69,'rowan','I saw the postman folding your letter.'],
  ['ami','Fisher Ami',121,69,'sailor','My line snagged on a chimney.'],
  ['rue','Painter Rue',113,48,'nova','I’ve run out of colours for the sea.'],
  ['lynn','Ranger Lynn',124,32,'juno','There’s a window below that tide lens.'],
  ['nox','Curator Nox',20,20,'anvil','Every sunrise has a shelf number.'],
  ['iris','Optician Iris',48,20,'mira','Close one eye. The city stays put.'],
  ['otto','Keeper Otto',13,39,'flint','Prismwing has guarded that reel for years.'],
  ['esme','Scholar Esme',55,39,'nova','One of the stars has a lab number.']
 ].map(([key,name,x,y,skin,line],i)=>({key,name,x,y,skin,line,area:i<8?'starfall':'starGallery',
  kind:'isles_'+key,skySite:true,action:'Battle'}));
 const site=(kind,name,area,x,y,action,w,h)=>({kind,name,area,x,y,action,w,h,skySite:true,type:'site'});
 const stations=[
  ['postBench','Letter desk','starfall',67,65,'Unfold',100,78,'letter','star','Unfold the letter'],
  ['skyKite','Sun kite','starfall',20,25,'Fly',116,139,'kite','sun','Raise the sun kite'],
  ['tideLens','Tide lens','starfall',114,26,'Aim',116,106,'tide','moon','Aim the tide lens'],
  ['skyPlate','Darkroom','starGallery',12,18,'Develop',136,109,'plate',null,'Develop the plate'],
  ['skyProjector','Projector','starGallery',56,18,'Align',150,122,'projector',null,'Align the beams']
 ].map(([kind,name,area,x,y,action,w,h,page,dial,title],n)=>({...site(kind,name,area,x,y,action,w,h),page,dial,title,n}));
 const cafe=site('moonCafe','Moon café','starfall',36,67,'Rest',121,109);
 const lounge=site('skyLounge','Reading nook','starGallery',34,40,'Rest',135,83);
 const view=site('dawnLook','Dawn terrace','starfall',103,72,'Look',116,100);
 const exit=site('skyExit','Dawn Quay','starGallery',34,49,'Leave',104,24);
 const upstairs=site('skyStairs','Upper dome','starGallery',34,15,'Climb',194,126);
 const stones=[
  ['Kite Tail',8,23],['Sun Thread',26,34],['Sail Ring',19,48],['First Light',32,39],
  ['Cloud Step',7,59],['Peak Marker',18,74],['Sugar Star',31,76],['Honey Drop',50,62],
  ['Postal Seal',60,73],['Dawn Stamp',77,78],['Silver Hook',111,77],['Cast Line',126,61],
  ['Blue Pigment',105,42],['Sky Brush',119,56],['Low Moon',107,20],['Tide Glass',127,25],
  ['Silver Salt',6,16],['Plate Rack',24,13],['Ruby Filter',45,13],['Lens Cap',62,16],
  ['Night Shift',6,35],['Brass Key',22,47],['Library Slip',62,35],['Last Page',46,47]
 ].map(([name,x,y],n)=>{
  const guide=rivals[Math.floor(n/2)];
  return {...site('skyStone'+n,name,guide.area,x,y,'Collect',26,22),type:'treasure',guide,n}
 });
 const found=o=>state().stones.includes(o.n),won=o=>state().rivals.includes(o.key);
 const known=o=>found(o)||won(o.guide),kits=()=>state().stones.length-state().used;
 const clear=o=>o.dial?state().keys.includes(o.dial):o.page==='plate'?state().plate:state().projected;
 const access=(s,o)=>o.area==='starfall'||s.tuned.length===3;
 const items=()=>[...stations,cafe,lounge,view,exit,upstairs,...stones.filter(o=>!found(o))].filter(local);
 function people(){
  const group=rivals.filter(local);
  for(const a of group)names[a.kind]=a.name;
  return scene==='starfall'?[...starPeople,...group]:group
 }
 function restore(s,v){
  if(Array.isArray(v.rivals))s.rivals=rivals.filter(a=>access(s,a)&&v.rivals.includes(a.key)).map(a=>a.key);
  if(Array.isArray(v.stones))s.stones=stones.filter(o=>access(s,o)&&v.stones.includes(o.n)).map(o=>o.n);
  if(Number.isInteger(v.used))s.used=Math.max(0,Math.min(v.used,s.stones.length))
 }
 const show=(page,data={})=>openPanel('islesCard',{page,started:now,letter:progress.roads?.shoals?.letter||'sea',...data});
 const follow=()=>go(starGoal().target);
 const goal=o=>({target:o.kind,title:o.title});
 const keyGoal=k=>goal(stations.find(a=>a.dial===k));
 function galleryGoal(){
  const s=state();
  if(!s.plate)return goal(stations[3]);
  if(!s.projected)return goal(stations[4]);
  return s.done?{target:exit.kind,title:'Back to the isles'}:{target:upstairs.kind,title:s.won?'Hear the echo':'Find Prismwing'}
 }
 const entry=(n,replay=false)=>show('entry',{n,replay,done:true,fold:3,dir:2,height:4,exposure:2,beams:[true,true,true]});
 function puzzle(o,replay=false){
  show(o.page,{n:o.n,replay,fold:0,height:1,dir:0,exposure:0,rinsed:false,beams:[false,false,false],last:-1,wrong:false})
 }
 function meet(o){
  if(!inStar()||!o||!local(o)||!access(state(),o))return;
  const rival=rivals.find(a=>a.kind===o.kind&&local(a));
  if(rival)return show('duel',{rival});
  if(o===cafe||o===lounge)return show('rest',{place:o});
  if(o===view)return show('view');
  if(o===exit)return enterRegion('starfall',67,17,'down');
  if(o===upstairs){
   if(!state().projected)return follow();
   return enterRegion('orrery',13,19,'up')
  }
  if(stations[o.n]===o){
   if(!state().met)return go('starIona');
   if(clear(o))return entry(o.n);
   if(o.page==='projector'&&!state().plate)return go('skyPlate');
   return puzzle(o)
  }
  if(stones[o.n]!==o||found(o))return;
  state().stones.push(o.n);remember(true);sound('glass');show('find',{stone:o});
  sayLive(o.name+'. Meteor fragment and field kit collected.')
 }
 const pattern=d=>d.letter==='sky'?[0,2,1]:[1,2,0];
 function choose(i){
  const d=modal,s=state();
  if(d?.type!=='islesCard'||!Number.isInteger(i)||i<0||i>2||!s.met)return;
  const o=stations[d.n];
  if(!o||o.page!==d.page||!inStar()||!access(s,o))return;
  // The log can replay a solved puzzle from any island without changing the save.
  if(d.replay?!clear(o):!local(o)||clear(o))return;
  sound('small');d.wrong=false;d.last=i;
  switch(d.page){
   case 'letter':
    if(i!==pattern(d)[d.fold]){d.fold=0;d.wrong=true;return}
    if(++d.fold<3)return;
    break;
   case 'kite':
    if(i!==1){d.height=clamp(d.height+(i===0?2:-1),1,6);return}
    if(d.height!==4){d.wrong=true;return}
    break;
   case 'tide':
    if(i!==1){d.dir=(d.dir+i+3)%4;return}
    if(d.dir!==2){d.wrong=true;return}
    break;
   case 'plate':
    if(i===2){d.exposure=0;d.rinsed=false;return}
    if(!d.rinsed){
     if(i===0){d.exposure=Math.min(3,d.exposure+1);return}
     if(d.exposure!==2){d.wrong=true;return}
     d.rinsed=true;return
    }
    if(i!==1){d.exposure=0;d.rinsed=false;return}
    break;
   case 'projector':
    if(!s.plate)return;
    d.beams[i]=!d.beams[i];
    if(i!==1)d.beams[1]=!d.beams[1];
    if(!d.beams.every(Boolean))return;
    break;
   default:return
  }
  if(d.replay)return entry(o.n,true);
  if(o.dial)s.keys.push(o.dial);
  else if(o.page==='plate')s.plate=true;
  else s.projected=true;
  remember(true);sound('glass');entry(o.n)
 }
 function engage(){
  const d=modal,a=d?.rival;
  if(d?.type!=='islesCard'||d.page!=='duel'||!rivals.includes(a)||!local(a)||!access(state(),a))return;
  storyEncounter('isles:'+a.key,win=>{
   closePanel();
   if(!win)return toast(a.name+' will wait. Heal on the Isles map.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function guardian(){
  if(scene==='orrery'&&state().projected)show('guardian')
 }
 function battle(){
  if(scene!=='orrery'||!state().projected||modal?.type!=='islesCard'||modal.page!=='guardian')return;
  remember(true);
  openPanel('trainingBattle',{star:true});beginTrainingBattle()
 }
 function heal(free=false){
  if(previewMode||!inStar()||(!free&&kits()<=0))return;
  if(free&&(modal?.page!=='rest'||!local(modal.place)||distance(player,modal.place)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Could not heal. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Your squad is rested.':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(o.guide&&!known(o))return;
  if(!local(o)){
   if(scene==='orrery')return go('exitDome');
   if(scene==='starGallery')return go('skyExit');
   return state().tuned.length===3?go('dome'):follow()
  }
  if(!o.guide||!found(o))return go(o.kind);
  closePanel();
  if(!state().tuned.length||!walkable(o.x,o.y))return walkTo(o);
  place(scene,o.x,o.y,'up');remember(true);sound('small');toast('Star path  ·  '+o.name)
 }
 function paint(c,t){
  const r=pencil(c);
  for(const o of stones){
   if(!local(o)||found(o))continue;
   const x=px(o.x),y=py(o.y)-5+Math.round(2*Math.sin(t/390+o.n));
   const near=known(o)||distance(player,o)<=4;
   if(near){
    for(const [i,w] of [2,4,5,6,6,7,7,6,5,4,2].entries()){
     r(x-w-1,y-10+i,w*2+3,2,'#221833');r(x-w,y-10+i,w*2+1,1,i<4?'#fcaa65':'#985a96');
     r(x-w,y-10+i,w,1,i<5?'#ffed95':'#ea6978')
    }
    r(x-2,y-7,3,3,cream);r(x+2,y-3,2,2,'#352066')
   }
   const a=near?y-16:y,m=Math.round(2+Math.cos(t/210+o.n));
   r(x-m,a,2*m+1,1,gold);r(x,a-m,1,2*m+1,cream)
  }
 }
 function label(o,at,active){
  const cache=!!o.guide;
  if(cache&&!known(o)&&distance(player,o)>4)return true;
  const done=o.key?won(o):stations.includes(o)&&clear(o);
  const height=(o.key?32:cache?21:H>=550?o.h:45)*Z,y=at.y-height;
  if(y>103&&y<H-96&&at.x>8&&at.x<W-8){
   const x=clamp(at.x,66,W-66);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-58,y-17,116,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-20)
  }
  hit(at.x-20,y+9,40,Math.max(40,height),o.name,()=>walkTo(o,o));return true
 }
 function card(d){
  const s=state(),a=d.rival,replay=d.replay;
  const {x,y,w,h,cx,b}=centered(444,472),l=x+15,S=w-30,compact=h<390;
  const top=y+(compact?54:74),by=b-(compact?52:64),bh=compact?39:46;
  const dy=compact?19:23,base=by-4*dy-(compact?5:9),high=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  function head(title,tag){
   text(tag,l,y+19,12,gold,'left',850,S-39);closeButton(x+w-26,y+23);
   text(title,cx,y+(compact?40:49),compact?18:23,cream,'center',900,S-12)
  }
  function art(kind,title,tag='THE SKY BELOW   /   '+(d.n+1)+' OF 5'){
   head(title,tag);
   if(high<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawSkyCard(g,l,top,S,high,t,kind,d);g.restore()
  }
  function lines(...copy){
   for(const [i,line] of copy.entries())text(line,cx,base+dy*(i+.5),i?14:15,i===0?aqua:i===3?gold:cream,'center',i?650:850,S)
  }
  function actions(labels,callbacks){
   const gap=6,width=(S+gap)/labels.length-gap;
   labels.forEach((label,i)=>button(l+i*(width+gap),by,width,bh,label,callbacks?callbacks[i]:()=>choose(i),callbacks?(i===labels.length-1?'gold':'subtle'):'subtle'))
  }
  const action=(title,fn)=>actions([title],[fn]);
  switch(d.page){
   case 'letter':{
    art('letter','The first passenger');
    const letter=progress.roads?.shoals?.letter,bird=letter==='sky',order=pattern(d).map(i=>['Left','Centre','Right'][i]);
    lines(!letter?'Iona has folded the ticket into a boat.':bird?'Your paper bird has a second wing.':'Your paper boat has a second hull.',
     'Open the folds in the order of the stamps.',order.join('   ·   '),
     d.wrong?'The paper sprang shut. Start again.':'Folds opened   ·   '+d.fold+' / 3');
    actions(['Left','Centre','Right']);break
   }
   case 'kite':
    art('kite','Above the sun');
    lines('A golden kite tugs at its tether.','Catch the fourth band of sunlight.',
     'Height   ·   '+d.height+' / 6',d.wrong?'Pin the line at height 4.':'Climb two bands or drop one.');
    actions(['Rise +2','Pin','Drop −1']);break;
   case 'tide':
    art('tide','The tide lens');
    lines('The moon dial needs a second horizon.','Look for the city beneath your feet.',
     'Facing   ·   '+['Sky','East','Sea floor','West'][d.dir],d.wrong?'Turn the lens straight down.':'Turn a quarter circle at a time.');
    actions(['Turn left','Focus','Turn right']);break;
   case 'plate':
    art('plate','A minute in silver');
    if(d.rinsed){
     lines('A face appears on the wet plate.','You recognise Lyra’s goggles.',
      'The fleck beside them looks like a wing.','Fix the image before the light fades.');
     actions(['Start over','Fix image'],[()=>choose(2),()=>choose(1)])
    }else{
     lines('Three dials cast a single image.','Expose it twice, then rinse the glass.',
      'Exposures   ·   '+d.exposure+' / 3',d.exposure===3?'Too bright. Reset the plate.':d.wrong?'The glass needs more light.':'The red lamp keeps the image safe.');
     actions(['Expose','Rinse','Reset'])
    }
    break;
   case 'projector':
    art('projector','A reel of daylight');
    lines('Light all three beams.','Each side switch also flips the centre.',
     d.beams.map((b,i)=>['Sun','Star','Moon'][i]+(b?' ●':' ○')).join('      '),
     d.beams[0]&&d.beams[2]?'Only the middle switch works alone.':'The two outer lenses catch the dawn.');
    actions(['Sun','Star','Moon']);break;
   case 'entry':{
    const o=stations[d.n],sky=d.letter==='sky';
    const [title,...copy]=[
     ['Under the crease',sky?'A ticket slips out of the bird’s wing.':'A ticket slips out of the paper keel.',
      'You wrote one line. Now there are two.','“You saved me a seat. Thank you.”','A tiny hourglass marks the star dial.'],
     ['The solar crown','The kite steadies. In its little mirror','you see the lower deck of the ferry.','Lyra is talking to an empty seat.','A crown of sunlight circles her head.'],
     ['The other horizon','A city is waking under the water.','A woman opens a window at Genesis Lab.','You recognise the tilt of her goggles.','The moon dial fills with silver light.'],
     ['Two frames','You tilt the glass. The fleck moves.','Prismwing slipped between two frames','of the same minute, catching the light','before it could fall into the sea.'],
     ['The last sunrise','A single minute plays over and over.','Lyra turns to you. Her lips move.','Prismwing folds its wings over the lens.','One last burst could burn the film.']
    ][d.n];
    art(o.page,title);lines(...copy);
    if(replay)actions(['Back to log','Replay puzzle'],[()=>openPanel('map',{tab:3}),()=>puzzle(o,true)]);
    else actions(['Explore',o.dial?dialNames[o.dial]:starGoal().title],[closePanel,o.dial?()=>go(o.dial):follow]);
    break
   }
   case 'rest':
    art('cafe',d.place.name,'STARFALL ISLES   /   REST STOP');
    lines('Tea and a warm star-shaped pastry.','Rest your whole squad here for free.',
     'Come back any time you need a break.','Field kits left  ·  '+kits());
    action(previewMode?'Explore':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'view':
    art('view','Two sunrises','STARFALL ISLES   /   DAWN TERRACE');
    lines('The brass dome opens like a flower.',s.done?'A trail of light leads into the trench.':'A second sun rises beneath the waves.',
     s.rivals.length+' / 12 rivals   ·   '+s.stones.length+' / 24 fragments',
     s.medal?'Riven’s north star points straight down.':'Riven lost a compass by the moon dial.');
    actions(['Explore',starGoal().title],[closePanel,follow]);break;
   case 'find':
    art('find',d.stone.name,'METEOR FRAGMENT   /   '+s.stones.length+' OF 24');
    lines('+1 field kit','Heal your squad from the Isles map.',
     s.tuned.length?'Use Finds to return to this spot.':'Light a dial to unlock star paths.',
     s.stones.length===24?'The fragments form a glass slide.':'Each rival can mark two fragments.');
    if(s.stones.length===24)action('Hold it to the light',()=>show('photo'));
    else action('Keep exploring',closePanel);
    break;
   case 'photo':
    art('photo','An open door','SECRET   /   ALL 24 METEOR FRAGMENTS');
    lines('A photograph of Genesis Lab.','A shoal of fish swims past the window.',
     'On the desk, in your own handwriting,','“I left the door open for you.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}));break;
   case 'guardian':
    head('Prismwing','OBSERVATORY   /   GUARDIAN');
    box(l,top,S,high,10,'#231d4a','#bd95fc');
    drawImageFit('Prismwing',l+5,top+4,S-10,high-8);
    lines(s.won?'Prismwing offers a rematch.':'Prismwing shields the recording.',
     useHostArena()?'Guard each of the three rays.':'Guard when Mirage Cascade is coming.',
     useHostArena()?'Strike while its wings are open.':'Use the gaps between its attacks.',
     s.won?'Your reply to Lyra will stay the same.':'The last minute is inside the lens.');
    actions(['Later',s.won?'Rematch':'Face Prismwing'],[closePanel,battle]);break;
   case 'duel':case 'win':{
    const win=d.page==='win',group=rivals.indexOf(a);
    head(a.name+(win?' defeated':''),'ISLAND RIVALS   /   '+areaNames[a.area].toUpperCase());
    const plan=chartHost.plan('isles:'+a.key);
    plan.names.forEach((name,i)=>{
     const width=(S-12)/3,u=l+i*(width+6);
     box(u,top,width,high,9,ink,win?aqua:border);drawImageFit(name,u+3,top+3,width-6,high-32);
     text(name,u+width/2,base-20,13,cream,'center',800,width-9)
    });
    lines(a.line,win?'Two fragments marked on your map.':'Three opponents  ·  Bring your squad.',
     win?'Each fragment comes with a field kit.':won(a)?'Rematch  ·  Fragments already marked':'Win to mark two meteor fragments.',
     previewMode?'Practice only  ·  No EXP':s.rivals.length+' of 12 rivals defeated');
    if(win)action('Show fragments',()=>openPanel('map',{tab:2,group}));
    else action((won(a)?'Rematch ':'Challenge ')+a.name,engage);
    break
   }
  }
 }
 const paths={
  starfall:['starIona','postBench','star','skyKite','sun','tideLens','moon','dome','starRiven','brass','moonCafe','dawnLook','clinic','supplies','starBoat','escapee'],
  starGallery:['skyPlate','skyProjector','skyStairs','skyLounge','skyExit'],
  orrery:['lens','exitDome']
 };
 function map(d){
  const p=state(),tab=d.tab||0,q=objective(),wide=W>=500&&H<540;
  const {x,y,w,h,b}=centered(wide?844:448,wide?500:748),l=x+13,S=w-26;
  text('Isles map',l,y+25,21,cream,'left',900,w-174);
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
   hit(u-10,v-10,20,20,o.name||names[o.kind]||o.kind,()=>o.skySite?visit(o):go(o.kind))
  }
  const all=objects(),n=stations.filter(clear).length;
  const places=paths[scene].map(k=>all.find(o=>o.kind===k)).filter(Boolean);
  const count=Math.ceil(places.length/8),page=(d.list||0)%count,visible=places.slice(page*8,page*8+8);
  if(tab===0)for(const [i,o] of visible.entries())pin(o,i+1);
  if(tab===1)for(const a of rivals.filter(local))pin(a,a.name.split(' ').pop()[0],won(a));
  if(tab===2)for(const o of stones.filter(local))if(known(o))pin(o,'?',found(o));
  if(tab===3)for(const o of stations.filter(local))pin(o,o.n+1,clear(o));
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Places','Rivals','Finds','Log'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-7,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,title,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-7,title,fn,style)
  }
  const line=(n,str,col=aqua)=>text(str,mid,start+n*dy,14,col,'center',750,width);
  const quest=()=>pair(8,q.title,()=>go(q.target),'gold');
  const boss=()=>scene==='orrery'?go('lens'):scene==='starGallery'?go('skyStairs'):go('dome');
  if(tab===0){
   for(const [i,o] of visible.entries()){
    const name=o.name||names[o.kind]||o.kind;
    pair(i,(i+1)+'  '+name,()=>go(o.kind),q.target===o.kind?'sea':'subtle')
   }
   if(visible.length<=6){
    line(3.22,areaNames[scene],gold);
    line(3.66,p.rivals.length+' / 12 rivals   ·   '+p.stones.length+' / 24 fragments')
   }
   if(count>1)pair(8,'Places  '+(page+1)+' / '+count+'  ›',()=>{d.list=(page+1)%count},'gold');
   else quest()
  }else if(tab===1){
   const group=d.team??(scene==='starfall'?0:2),a=rivals.slice(group*4,group*4+4);
   line(.42,['West isles','East isles','Star Gallery'][group]+'   ·   '+p.rivals.length+' / 12 rivals');
   pair(2,'‹  Previous',()=>{d.team=(group+2)%3});
   pair(3,'Next  '+(group+1)+' / 3  ›',()=>{d.team=(group+1)%3});
   a.forEach((r,i)=>pair(i+4,(won(r)?'✓  ':local(r)?'':'→  ')+r.name,()=>visit(r),!access(p,r)?'off':local(r)?'sea':'subtle'));
   pair(8,'Prismwing',boss,p.projected?'gold':'off')
  }else if(tab===2){
   const j=d.group??(scene==='starfall'?0:8),a=rivals[j];
   line(.2,p.stones.length+' / 24 fragments   ·   '+areaNames[a.area]);
   line(.62,won(a)?'Marked by '+a.name:'Beat '+a.name+' to mark this pair.',cream);
   pair(2,'‹  Previous',()=>{d.group=(j+11)%12});pair(3,'Next  '+(j+1)+'/12  ›',()=>{d.group=(j+1)%12});
   for(const [i,o] of stones.filter(c=>c.guide===a).entries()){
    pair(4+i,(found(o)?'✓  ':'')+(known(o)?o.name:'Hidden '+(o.n+1)),()=>visit(o),!known(o)?'off':found(o)?'sea':'subtle')
   }
   const rest=scene==='starfall'?cafe:lounge;
   pair(6,(local(a)?'':'→  ')+a.name,()=>visit(a),access(p,a)?'sea':'off');pair(7,rest.name,()=>visit(rest));
   pair(8,p.stones.length===24?'Secret photo':'Slide  '+p.stones.length+'/24',()=>show('photo'),p.stones.length===24?'gold':'off')
  }else{
   line(.18,'The Sky Below   ·   '+n+' / 5 clues',gold);
   line(.61,p.tuned.length+' / 3 dials   ·   '+(p.done?'Message sent':q.title),cream);
   for(const [i,o] of stations.entries()){
    const replay=clear(o),ok=access(p,o)&&p.met&&(i!==4||p.plate);
    pair(2+i,(replay?'▷  ':'')+o.name,()=>replay?entry(i,true):visit(o),replay?'subtle':ok?'sea':'off')
   }
   pair(7,p.won?'✓  Prismwing':'Prismwing',boss,p.projected?'sea':'off');
   quest()
  }
  pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {people,items,restore,meet,choose,engage,guardian,battle,heal,paint,label,card,map,keyGoal,galleryGoal}
})();
