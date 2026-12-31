'use strict';
// The First Bell. Glass and cable can be restored in either order. The
// help arrow follows the line that powered the player's Old Genesis rescue.
const kilnTracks=Object.entries({
 emberdeep:[[5,20],[14,9],[11,32],[24,35],[31,21],[39,28],[54,30],[69,16],[91,16],[106,30],[121,28],[129,21],[136,35],[149,32],[146,9],[155,20]],
 crucible:[[15,14],[13,7],[22,15],[31,17],[59,17],[68,15],[77,7],[75,14]]
}).flatMap(([area,sites])=>sites.map(([x,y])=>({area,x,y}))).map((p,n)=>({...p,kind:'kilnWild'+n,type:'person',name:'Wild tracks',wildPier:true,action:'Search'}));
const firstBell=(()=>{
 const state=()=>progress.kiln,local=o=>o.area===scene;
 const sound=id=>chartHost.coveSound?.(id);
 const site=(kind,name,area,x,y,action='Inspect',h=98)=>({kind,name,area,x,y,action,type:'site',bellSite:true,h});
 const stations=[
  ['glassBench','Glazier’s shop',12,18,'glass','supply'],
  ['cableBench','Cable works',148,18,'cable','supply'],
  ['tuningFork','Tuning fork',34,36,'fork','tuning'],
  ['testHammer','Test hammer',126,36,'hammer','tuning'],
  ['hullPrint','Hull archive',11,13,'print','echoes'],
  ['echoForge','Echo forge',79,13,'forge','echoes']
 ].map(([id,name,x,y,page,stage],n)=>({...site(id,name,n<4?'emberdeep':'crucible',x,y),page,stage,n,side:n%2?'east':'west'}));
 const boards={glassBench:3,cableBench:4,hullPrint:5,echoForge:6};
 const inns=[
  site('glassInn','Glasshouse inn','emberdeep',10,40,'Rest',80),
  site('coilInn','Coil inn','emberdeep',150,40,'Rest',80),
  site('copperRest','Copper rest','crucible',23,20,'Rest',67),
  site('keeperRest','Bellkeeper’s rest','crucible',67,20,'Rest',67)
 ];
 const rivals=[
  ['esme','Locksmith Esme','mira','I found a little key inside the lens.'],
  ['toby','Porter Toby','sailor','The last crate was humming.'],
  ['rafe','Smith Rafe','flint','Every hammer in town rang with it.'],
  ['gwen','Diver Gwen','sora','The hull was warm under the water.'],
  ['milo','Courier Milo','rowan','I have a letter addressed to a bell.'],
  ['vera','Weaver Vera','pippa','That red thread came from my loom.'],
  ['jade','Pilot Jade','sora','The shelter line lit up under my feet.'],
  ['otto','Potter Otto','anvil','I used that clay to seal the cable.'],
  ['rae','Welder Rae','juno','I can feel a pulse through my gloves.'],
  ['zed','Keeper Zed','nova','I heard the chime before the hammer fell.'],
  ['dell','Tuner Dell','flint','The last note was an octave lower.'],
  ['otis','Caster Otis','rowan','Hot bronze keeps the shape of a sound.'],
  ['ines','Scribe Ines','pippa','The ferry log has one empty line.'],
  ['fil','Chimer Fil','mira','Three knocks. Wait for an answer.'],
  ['quin','Warden Quin','anvil','Guard when the third flame rises.'],
  ['lux','Ringer Lux','nova','Rain draws the heat out of the wall.']
 ].map(([key,name,skin,line],i)=>{
  const town=i<10,west=town?i<5:i<13;
  const [x,y]=town?[[5,15],[20,22],[34,15],[7,31],[38,41]][i%5]:[[5,15],[18,10],[12,21]][(i-10)%3];
  return {key,name,skin,line,area:town?'emberdeep':'crucible',x:west?x:(town?160:90)-x,y,kind:'bell_'+key,bellSite:true,action:'Battle'}
 });
 const chips=[
  'Lampwick','Star Glass','Packing Pin','Brass Hinge','Mica Leaf','Cobalt Dust','Harbour Seal','Sea Coal','Fork Tip','Pitch Mark',
  'Red Thread','Linen Knot','Wire Loop','Copper Wing','Clay Heart','Glazed Moon','Weld Star','Blue Spark','Mallet Pin','Anvil Tooth',
  'Chime Tab','Octave Key','Ferry Rivet','Mould Flake','Ink Stone','Ticket Edge','Reed Pipe','Echo Disc','Shield Boss','Cold Ember','Rain Bead','Last Note'
 ].map((name,n)=>{
  const guide=rivals[n>>1],town=n<20,west=town?n<10:n<26;
  const [x,y]=town?[[4,10],[13,24],[22,12],[23,27],[39,11],[40,21],[5,36],[16,44],[29,32],[32,46]][n%10]:
   [[4,10],[6,20],[22,7],[27,13],[16,18],[26,22]][(n-20)%6];
  return {...site('bellChip'+n,name,guide.area,west?x:(town?160:90)-x,y,'Collect',22),n,guide,type:'treasure'}
 });
 const access=(s,o)=>s.arrived&&(o.area==='emberdeep'||s.rung);
 const found=o=>state().chips.includes(o.n),won=o=>state().rivals.includes(o.key);
 const known=o=>found(o)||won(o.guide),kits=()=>state().chips.length-state().used;
 const clear=o=>state()[o.stage].includes(o.side);
 const ready=o=>access(state(),o)&&state().met&&(o.stage!=='tuning'||state().cooled.includes(o.side));
 const items=()=>[...stations,...inns,...chips.filter(o=>!found(o))].filter(local);
 const teamByArea={emberdeep:rivals.slice(0,10),crucible:rivals.slice(10)};
 function people(){
  const team=teamByArea[scene];
  for(const a of team)names[a.kind]=a.name;
  return team
 }
 function restore(s,v){
  if(Array.isArray(v.rivals))s.rivals=rivals.filter(a=>access(s,a)&&v.rivals.includes(a.key)).map(a=>a.key);
  if(Array.isArray(v.chips))s.chips=chips.filter(o=>access(s,o)&&v.chips.includes(o.n)).map(o=>o.n);
  if(Number.isInteger(v.used))s.used=clamp(v.used,0,s.chips.length)
 }
 const show=(page,n,data={})=>openPanel('bellCard',{page,n,started:now,bell:progress.star.reply==='map',...data});
 const follow=()=>go(objective().target);
 const entry=(n,replay=false)=>show('entry',n,{done:true,replay,angles:[0,0,0],lights:[true,true,true],pitch:4,notes:[],last:-1});
 function puzzle(o,replay=false){
  const index=boards[o.kind];
  if(index===undefined)return show(o.page,o.n,{replay,pitch:1,notes:[],last:-1,wrong:false});
  if(replay)return chimePuzzles.practice(index);
  return chimeChallenge(index,()=>{
   if(!inKiln()||!local(o)||!ready(o)||clear(o))return;
   state()[o.stage].push(o.side);sound('glass');entry(o.n)
  })
 }
 function meet(o){
  if(!inKiln()||!o||!local(o)||!access(state(),o))return;
  const rival=rivals.find(a=>a.kind===o.kind&&local(a));
  if(rival)return show('duel',-1,{rival});
  if(inns.includes(o))return show('rest',6,{place:o});
  if(stations.includes(o)){
   if(!ready(o))return kilnLead('cinder',!state().met?'Find me in the bell court. Bring the Heartstone.':'That instrument is still red hot. Cool the '+o.side+' tower first.');
   return clear(o)?entry(o.n):puzzle(o)
  }
  if(chips[o.n]!==o||found(o))return;
  state().chips.push(o.n);remember(true);sound('glass');show('find',7,{chip:o});
  sayLive(o.name+'. Bell Chip and field kit collected.')
 }
 const hammer=[0,0,1,2];
 function choose(i){
  const d=modal;
  if(!inKiln()||d?.type!=='bellCard'||!Number.isInteger(i)||i<0||i>2)return;
  if(d.page==='drill'){
   if(d.done)return;
   const hot=d.notes.length===2;
   if(!hot&&i!==0||hot&&i===0){d.wrong=true;d.notes=[];return}
   d.wrong=false;d.notes.push(i);d.done=hot;sound(hot?'glass':'small');return
  }
  const o=stations[d.n];
  if(!o||boards[o.kind]!==undefined||d.page!==o.page||(d.replay?!clear(o):!local(o)||!ready(o)||clear(o)))return;
  d.last=i;d.moved=now;d.wrong=false;sound('small');
  if(d.page==='fork'){
   if(i!==1){d.pitch=clamp(d.pitch+i-1,1,5);return}
   if(d.pitch!==4){d.wrong=true;return}
  }else{
   if(hammer[d.notes.length]!==i){d.wrong=true;d.notes=[];return}
   d.notes.push(i);
   if(d.notes.length<hammer.length)return
  }
  if(!d.replay){state()[o.stage].push(o.side);remember(true)}
  sound('glass');entry(o.n,d.replay)
 }
 function engage(){
  const d=modal,a=d?.rival;
  if(d?.type!=='bellCard'||d.page!=='duel'||!rivals.includes(a)||!local(a)||!access(state(),a))return;
  storyEncounter('bell:'+a.key,win=>{
   closePanel();
   if(!win)return toast(a.name+' will wait. Heal on the Bell map.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',-1,{rival:a})
  })
 }
 function battle(){
  const s=state();
  if(scene!=='crucible'||!s.rung||s.won||!s.echoes.includes('west')||!s.echoes.includes('east'))return;
  remember(true);openPanel('trainingBattle',{kiln:true});beginTrainingBattle()
 }
 function heal(free=false){
  if(previewMode||!inKiln()||!free&&kits()<=0)return;
  if(free&&(modal?.page!=='rest'||!inns.includes(modal.place)||!local(modal.place)||distance(player,modal.place)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Could not heal. Try again.');
  state().used+=free?0:1;remember(true);
  towns.refreshAfterBattle();toast(free?'Your squad is rested.':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(!access(state(),o)||o.guide&&!known(o))return;
  if(!local(o))return go(scene==='crucible'?'outKiln':'kilnDoor');
  if(!o.guide||!found(o))return go(o.kind);
  closePanel();
  if(!walkable(o.x,o.y))return walkTo(o);
  if(City3.active()&&!reduced&&distance(player,o)>4)return openPanel('bellRide14',{target:o,x:player.x,z:player.y,started:now});
  land(o)
 }
 function land(o){
  if(!inKiln()||!chips.includes(o)||!local(o)||!access(state(),o)||!found(o)||!walkable(o.x,o.y))return;
  closePanel();place(scene,o.x,o.y,'up');City3.kilnLanding?.();remember(true);sound('small');toast('Bell trail  ·  '+o.name)
 }
 function paint(c,time){
  const t=reduced?0:time;
  c.save();c.translate(kilnOffsets[scene]*16,0);
  if(scene==='emberdeep')drawEmberdeep(c,t,progress.kiln,world.core);
  else drawCrucible(c,t);
  c.restore();drawBellLand(c,t);
  const r=pencil(c);
  for(const o of chips){
   if(!local(o)||found(o))continue;
   const x=px(o.x),y=py(o.y)-4+Math.round(2*Math.sin(t/390+o.n));
   const near=known(o)||distance(player,o)<=4;
   if(near){
    r(x-2,y-17,5,17,'#2b1335');r(x-5,y-13,11,10,'#2b1335');r(x-7,y-7,15,4,'#2b1335');
    r(x-1,y-16,3,15,'#ffc047');r(x-4,y-12,9,7,'#f5893d');r(x-6,y-6,13,2,'#ffe478');
    r(x-3,y-12,3,6,'#ffdb60');r(x-3,y-11,1,4,cream)
   }
   const a=near?y-20:y,m=Math.round(2+Math.cos(t/210+o.n));
   r(x-m,a,2*m+1,1,'#aaffff');r(x,a-m,1,2*m+1,cream)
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
  const view=City3.active()&&!replay&&!a&&!['drill','find','secret'].includes(d.page),vw=Math.min(W-18,462);
  const {x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(444,472),l=x+15,S=w-30,compact=h<430;
  const top=y+(compact?54:74),by=b-(compact?52:64),bh=compact?39:46;
  const dy=compact?19:23,base=by-4*dy-(compact?5:9),high=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   box(x,y,w,top-y,15,'#281832f7','#ffb958',1.5);
   box(x,base-3,w,b-base+3,15,'#281832f7','#ffb958',1.5)
  }
  function head(title,tag){
   text(tag,l,y+19,12,gold,'left',850,S-39);closeButton(x+w-26,y+23);
   text(title,cx,y+(compact?40:49),compact?18:23,cream,'center',900,S-12)
  }
  function art(title,tag='THE FIRST BELL'){
   head(title,tag);
   if(view||high<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawBellArt(g,l,top,S,high,d,t);g.restore()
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
   case 'fork':
    art('The missing note');
    lines('Match the Heartstone’s pitch.','The fourth notch is worn smooth.','Pitch   ·   '+d.pitch+' / 5',d.wrong?'Still out of tune. Adjust and strike.':'Strike when the notes match.');
    actions(['Lower','Strike','Raise']);break;
   case 'hammer':{
    const keys=['Wind','Latch','Strike'];
    art('A hammer without a hand');
    lines('The spring needs two turns.','Wind twice and latch the arm','before you strike.',
     d.wrong?'Try again from the start.':d.notes.length+' / '+hammer.length+'  ·  '+(d.notes.length?d.notes.map(i=>keys[i]).join('  ›  '):'Choose in order'));
    actions(keys);break
   }
   case 'entry':{
    const o=stations[d.n];art(o.name,replay?'BELL LOG':'THE FIRST BELL');
    lines(...[
     [d.bell?'The beam you lit finds its way home.':'Light slips through the salt.',
      'A glazier holds the lens to the sky.','“I made this for the lighthouse.','I never saw it from the sea.”'],
     [d.bell?'A cable hums in the old shelter.':'The shelter lights come back on.',
      'The wire is wrapped in red thread.','Riven unwinds a length of it.','“It matches the sling on the railway.”'],
     ['Two notes slide into one.','A child’s voice travels up the fork.','“If he can hear my bell,','he’ll know which boat I’m on.”'],
     ['The hammer stops in mid-air.','A chime rings out below the floor.','Cinder lowers the handle.','“Who struck the bell first?”'],
     ['Three marks, close together.','Two are deep. The third trails off.','Tideclaw curls a paw over the print.','A splinter is missing from the hull.'],
     ['A low note rises beneath the taps.','The fourth knock came from the sea.','Cinder turns towards the casting.','“Someone answered the little one.”']
    ][o.n]);
    if(replay)actions(['Back to log','Replay puzzle'],[()=>openPanel('map',{tab:3}),()=>puzzle(o,true)]);
    else actions(['Explore',objective().title],[closePanel,follow]);
    break
   }
   case 'drill':{
    art('Caldera Wall','TRAINING   /   NO HP OR EXP CHANGES');
    if(d.done){
     const rain=d.notes[2]===2;
     lines(rain?'Heavy Rain cools the wall.':'Guard catches the strike.',rain?'You get two safe attacks.':'You get one safe attack.',
      'In battle, watch the heat meter.',rain?'Use Field if your lead has Rain.':'Any team can Guard.');
     actions(['Try again','Bell map'],[drill,()=>openPanel('map',{tab:3})])
    }else{
     const hot=d.notes.length===2;
     lines('Heat   ·   '+(d.notes.length+1)+' / 3',hot?'Caldera Wall is coming.':'Strike on beats one and two.',
      'On beat three, Guard or use Rain.',d.wrong?'Reset. Try the rhythm again.':hot?'Defend now.':'Build Signal before the wall.');
     actions(['Strike','Guard','Rain'])
    }
    break
   }
   case 'rest':
    art(d.place.name,'FREE REST   /   '+areaNames[scene].toUpperCase());
    lines('A fire, a bowl of stew and a bed.','Rest to restore your whole squad.','Come back any time.','Field kits left  ·  '+kits());
    action(previewMode?'Keep exploring':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art(d.chip.name,'BELL CHIP   /   '+s.chips.length+' OF 32');
    lines('+1 field kit for your squad','Heal from the Bell map.','Use Finds to return to collected chips.',
     s.chips.length===32?'The last tooth slots into the wheel.':'Find all 32 to repair the music box.');
    if(s.chips.length===32)actions(['Explore','Wind the box'],[closePanel,()=>show('secret',8)]);
    else action('Keep exploring',closePanel);
    break;
   case 'secret':
    art('The little ferry','KEEPSAKE   /   ALL 32 BELL CHIPS');
    lines('The boat turns in a tiny circle.','A little bell rocks above the bow.','On the base, in a child’s handwriting,','“For the one who came back.”');
    action('Back to Finds',()=>openPanel('map',{tab:2}));break;
   case 'duel':case 'win':{
    const win=d.page==='win',group=rivals.indexOf(a);
    head(a.name+(win?' defeated':''),'BELL RIVALS   /   '+areaNames[a.area].toUpperCase());
    const plan=chartHost.plan('bell:'+a.key);
    plan.names.forEach((name,i)=>{
     const width=(S-12)/3,u=l+i*(width+6);
     box(u,top,width,high,9,ink,win?aqua:border);drawImageFit(name,u+3,top+3,width-6,high-32);
     text(name,u+width/2,base-20,13,cream,'center',800,width-9)
    });
    lines(a.line,win?'Two Bell Chips marked on your map.':'Three opponents  ·  Bring your squad.',
     win?'Each chip comes with a field kit.':won(a)?'Rematch  ·  Chips already marked':'Win to mark two Bell Chips.',
     previewMode?'Practice only  ·  No EXP':s.rivals.length+' of 16 rivals defeated');
    if(win)action('Show chips',()=>openPanel('map',{tab:2,group}));
    else action((won(a)?'Rematch ':'Challenge ')+a.name,engage);
    break
   }
  }
 }
 const drill=()=>show('drill',9,{notes:[],done:false,wrong:false});
 const paths={
  emberdeep:['petalGate','kilnCinder','glassBench','westTank','tuningFork','cableBench','eastTank','testHammer','firstBell',
   'kilnDoor','riftLift','glassInn','coilInn','kilnRiven','tin','clinic','supplies','residentA','residentB','escapee'],
  crucible:['hullPrint','echoForge','bastion','outKiln','copperRest','keeperRest']
 };
 function map(d){
  const p=state(),tab=d.tab||0,q=objective(),wide=W>=500&&H<540;
  const {x,y,w,h,b}=centered(wide?844:448,wide?500:748),l=x+13,S=w-26;
  text(areaNames[scene],l,y+25,21,cream,'left',900,w-174);
  button(x+w-148,y+9,92,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const maxW=wide?S*.44:S,maxH=wide?h-69:Math.max(58,h-402);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+50+(h-64-mh)/2:y+53;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+51:my+mh+10,dy=Math.min(65,(b-top-7)/6);
  const half=(width-7)/2,tw=(width-15)/4;
  box(mx-2,my-2,mw+4,mh+4,11,'#3e2642','#efb767',1.5);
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
   hit(u-10,v-10,20,20,o.name||names[o.kind]||o.kind,()=>o.bellSite?visit(o):go(o.kind))
  }
  const all=objects(),log=stations;
  const places=paths[scene].map(k=>all.find(o=>o.kind===k)).filter(Boolean);
  const count=Math.ceil(places.length/8),page=(d.list||0)%count,visible=places.slice(page*8,page*8+8);
  if(tab===0){
   for(const o of kilnTracks.filter(local)){
    const [u,v]=point(o),k=Math.min(7,mw/42);
    disk(u,v,k,'#291431',gold,1.3);disk(u,v,k*.32,cream);
    for(let j=-1;j<=1;j++)disk(u+j*k*.43,v-k*(j?.26:.42),k*.149,cream);
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
   for(const [i,o] of visible.entries())pin(o,i+1)
  }
  if(tab===1)for(const a of rivals.filter(local))pin(a,a.name.split(' ').pop()[0],won(a));
  if(tab===2)for(const o of chips.filter(local))if(known(o))pin(o,'?',found(o));
  if(tab===3)for(const o of log.filter(local))pin(o,o.n+1,clear(o));
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Places','Rivals','Finds','Log'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-7,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,title,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-7,title,fn,style)
  }
  const line=(n,str,col=aqua)=>text(str,mid,start+n*dy,14,col,'center',750,width);
  const quest=()=>pair(8,q.title,()=>go(q.target),'gold');
  const inn=inns.filter(local).sort((a,b)=>distance(player,a)-distance(player,b))[0];
  if(tab===0){
   for(const [i,o] of visible.entries()){
    const name=o.name||names[o.kind]||o.kind;
    pair(i,(i+1)+'  '+name,()=>go(o.kind),q.target===o.kind?'sea':'subtle')
   }
   if(visible.length<=6){
    line(3.22,areaNames[scene],gold);
    line(3.66,p.rivals.length+' / 16 rivals   ·   '+p.chips.length+' / 32 chips')
   }
   if(count>1)pair(8,'Places  '+(page+1)+' / '+count+'  ›',()=>{d.list=(page+1)%count},'gold');
   else quest()
  }else if(tab===1){
   const team=rivals.filter(local),town=scene==='emberdeep',side=d.side??Number(player.x>=world.W/2);
   line(.2,p.rivals.length+' / 16 rivals   ·   '+team.filter(won).length+' / '+team.length+' here');
   line(.62,'Each win marks two Bell Chips.',cream);
   const shown=town?team.slice(5*side,5*side+5):team;
   shown.forEach((r,i)=>pair(i+2,(won(r)?'✓  ':'')+r.name,()=>visit(r),won(r)?'subtle':'sea'));
   if(town)pair(7,side?'‹  West crew':'East crew  ›',()=>{d.side=1-side});
   pair(8,'Free rest',()=>go(inn.kind),'gold')
  }else if(tab===2){
   const j=d.group??rivals.findIndex(local),a=rivals[j];
   line(.2,p.chips.length+' / 32 Bell Chips   ·   '+areaNames[a.area]);
   line(.62,won(a)?'Marked by '+a.name:'Beat '+a.name+' to mark this pair.',cream);
   pair(2,'‹  Previous',()=>{d.group=(j+15)%16});pair(3,'Next  '+(j+1)+'/16  ›',()=>{d.group=(j+1)%16});
   for(const [i,o] of chips.filter(c=>c.guide===a).entries()){
    pair(4+i,(found(o)?'✓  ':'')+(known(o)?o.name:'Hidden '+(o.n+1)),()=>visit(o),!known(o)?'off':found(o)?'sea':'subtle')
   }
   pair(6,(local(a)?'':'→  ')+a.name,()=>visit(a),access(p,a)?'sea':'off');pair(7,inn.name,()=>visit(inn));
   pair(8,p.chips.length===32?'Music box':'Music box  '+p.chips.length+'/32',()=>show('secret',8),p.chips.length===32?'gold':'off')
  }else{
   line(.18,'The First Bell   ·   '+log.filter(clear).length+' / 6 records',gold);
   line(.61,p.cooled.length+' / 2 towers   ·   '+(p.done?'First cast safe':q.title),cream);
   for(const [i,o] of log.entries()){
    const replay=clear(o);
    pair(2+i,(replay?'▷  ':'')+o.name,()=>replay?entry(o.n,true):visit(o),replay?'subtle':ready(o)?'sea':'off')
   }
   pair(8,'Practise the wall',drill,'gold')
  }
  if(tab===0)pair(9,'Wild tracks',()=>go(kilnTracks.filter(local).sort((a,b)=>distance(a,player)-distance(b,player))[0].kind),'sea');
  else pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {chips,known,land,people,items,restore,meet,choose,engage,battle,heal,paint,label,card,map}
})();
