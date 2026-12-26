'use strict';
// Chapter 11 · The Last Ferry. The rescue log follows the original harbour
// milestones, so prior crossings and both tide-course records remain valid.
const lastFerry=(()=>{
 const state=()=>progress.dusk,blue=()=>progress.roads?.strait?.beam==='blue';
 const local=o=>scene===o.area,sound=id=>chartHost.coveSound?.(id);
 const rivals=[
  ['bea','Shipwright Bea','dusk',28,25,'flint','Two wakes. One set of wet mooring lines.'],
  ['cato','Diver Cato','dusk',12,39,'sailor','Down there the rain falls up.'],
  ['dell','Sailor Dell','dusk',107,25,'mira','I can tie a bowline with my eyes closed.'],
  ['mae','Baker Mae','dusk',123,40,'pippa','Save a hot roll for the last one off.'],
  ['nico','Lookout Nico','dusk',55,19,'rowan','That minute hand just went backwards.'],
  ['orin','Pilot Orin','dusk',89,25,'nova','I know the sound a full ship makes.'],
  ['reva','Keeper Reva','clockworks',11,26,'sora','Those brass weights are older than me.'],
  ['gus','Fitter Gus','clockworks',35,26,'anvil','Two beams would tear the lens apart.'],
  ['lark','Purser Lark','nightferry',20,24,'mira','I punched that ticket myself. Twice.'],
  ['ves','Captain Ves','nightferry',35,24,'sailor','I saw our own ship coming to meet us.']
 ].map(([key,name,area,x,y,skin,line])=>({kind:'port_'+key,key,name,area,x,y,skin,line,port:true}));
 const site=(kind,name,area,x,y,action='Check',w=90,h=90)=>({kind,name,area,x,y,w,h,action,type:'site',port:true});
 const stops=[
  site('portBell','Diving bell','dusk',14,18,'Lift',100,100),
  site('portFlags','Rescue flags','dusk',120,18,'Signal',100,110),
  site('portWeight','Counterweights','clockworks',7,20,'Balance'),
  site('portPrism','Split prism','clockworks',39,20,'Focus'),
  site('portLantern','Cabin seven','nightferry',15,18,'Knock'),
  site('portTicket','First class','nightferry',39,18,'Search')
 ];
 const galley=site('portSoup','Soup stall','dusk',111,36,'Rest',90,82);
 const floats=[
  ['Slipway',5,17],['Crane rail',32,14],['Kelp net',5,31],['Mooring',24,51],
  ['Tern roost',131,16],['Silk flag',105,15],['Tea tray',131,31],['Fish crate',112,51],
  ['Clock face',46,18],['Pier cap',90,19],['Lamp wick',51,36],['Net loft',85,37],
  ['Brass tooth',4,14],['Chain link',12,31],['Oil cup',34,31],['Lens rim',42,14],
  ['Porthole',5,18],['Port rail',9,27],['Stern rail',45,27],['Cabin key',49,20]
 ].map(([name,x,y],n)=>{
  const guide=rivals[Math.floor(n/2)];
  return {...site('portFloat'+n,name,guide.area,x,y,'Collect',24,20),type:'treasure',guide,n}
 });
 const found=o=>state().found.includes(o.n),won=a=>state().rivals.includes(a.key),known=o=>found(o)||won(o.guide);
 const kits=()=>state().found.length-state().used;
 const people=()=>[...(scene==='dusk'?portFolk:[]),...rivals.filter(local)];
 const items=()=>[...stops.filter(local),...floats.filter(o=>local(o)&&!found(o)),...(local(galley)?[galley]:[])];
 const pages=['bell','flags','weight','prism','lamp','ticket'];
 const step=()=>state().rescue+state().gears+Number(state().lantern)+Number(state().done);
 const available=n=>n===step()&&local(stops[n])&&(n<2?state().clock:n<4?state().west&&state().east:state().lit);
 const show=(page,extra={})=>openPanel('portCard',{page,started:now,...extra});
 const follow=()=>go(objective().target);
 function restore(s,d){
  const access=o=>o.area==='dusk'||(o.area==='clockworks'?s.east&&s.west:s.lit);
  if(Array.isArray(d.rivals))s.rivals=rivals.filter(a=>access(a)&&d.rivals.includes(a.key)).map(a=>a.key);
  if(Array.isArray(d.found))s.found=floats.filter(o=>access(o)&&d.found.includes(o.n)).map(o=>o.n);
  if(Number.isInteger(d.used))s.used=Math.min(s.found.length,Math.max(0,d.used))
 }
 function meet(o){
  if(!inDusk()||!o||!local(o))return;
  const rival=rivals.find(a=>a.kind===o.kind&&local(a));
  if(rival)return show('duel',{rival});
  if(o.kind===galley.kind)return show('rest');
  const n=stops.findIndex(a=>a.kind===o.kind);
  if(n>=0){
   if(n<step())return n===5?openPanel('duskEnd'):show('entry',{n});
   if(!available(n))return portHint(['Wind the tide clock to release the brake.','Fetch the pennant caught on the diving bell first.',
    'The staircase is still locked.','The prism needs a steady platform.','The cabin is locked.','A little girl next door has the key.'][n]);
   return show(pages[n],{n,seq:[],wrong:false,load:0,dir:0})
  }
  if(floats[o.n]!==o||found(o))return;
  state().found.push(o.n);remember(true);sound('glass');show('find',{float:o});
  sayLive(o.name+'. Found a glass float and a field kit.')
 }
 // The under-water reflections reverse the order of the signal flags.
 const signal=()=>blue()?'201':'102';
 function choose(i){
  const d=modal;
  if(!inDusk()||d?.type!=='portCard'||!Number.isInteger(i)||i<0||i>2)return;
  const n=pages.indexOf(d.page);
  if(n<0||!available(n))return;
  const s=state();d.wrong=false;sound('small');
  switch(n){
   case 0:
    if(i===2){d.seq=[];return}
    if(i!==[0,0,1,0,1][d.seq.length]){d.wrong=true;d.seq=[];return}
    if(d.seq.push(i)<5)return;
    break;
   case 1:
    if(d.seq.includes(i)){d.seq=[];d.wrong=true;return}
    if(d.seq.push(i)<3)return;
    if(d.seq.join('')!==signal()){d.seq=[];d.wrong=true;return}
    break;
   case 2:
    if(i!==1){d.load=clamp(d.load+(i===0?3:-2),0,9);return}
    if(d.load!==4){d.wrong=true;return}
    break;
   case 3:
    if(i!==1){d.dir=(d.dir+(i===0?3:1))%4;return}
    if(d.dir!==(blue()?3:1)){d.wrong=true;return}
    break;
   case 4:
    if(i===2){d.seq=[];return}
    if(d.seq.push(i)<4)return;
    if(d.seq.join('')!=='0111'){d.wrong=true;d.seq=[];return}
    break;
   case 5:
    if(i!==[1,2,0][d.seq.length]){d.wrong=true;return}
    if(d.seq.push(i)<3)return;
    break
  }
  if(n<2)s.rescue++;else if(n<4)s.gears++;else if(n===4)s.lantern=true;else s.done=true;
  remember(true);sound('glass');show('entry',{n})
 }
 function engage(){
  const d=modal,a=d?.rival;
  if(d?.type!=='portCard'||d.page!=='duel'||!rivals.includes(a)||!local(a))return;
  storyEncounter('port:'+a.key,win=>{
   closePanel();
   if(!win)return toast(a.name+' will wait. Heal on the Port map.');
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function guardian(){if(scene==='beacon'&&state().gears===2)show('guardian')}
 function battle(){
  if(scene!=='beacon'||state().gears!==2||modal?.page!=='guardian')return;
  // Flush the converted lantern-room checkpoint before the host reads the slot.
  remember(true);
  openPanel('trainingBattle',{dusk:true});beginTrainingBattle()
 }
 function board(){if(scene==='dusk'&&state().done)show('board')}
 function heal(free=false){
  if(previewMode||!inDusk()||(!free&&kits()<=0))return;
  if(free&&(modal?.page!=='rest'||!local(galley)||distance(player,galley)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Could not heal. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Your squad is rested.':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(local(o)){
   if(!found(o))return go(o.kind);
   closePanel();
   if(!state().lit||!walkable(o.x,o.y))return walkTo(o);
   place(scene,o.x,o.y,'up');remember(true);sound('small');return toast('Harbour hop  ·  '+o.name)
  }
  if(scene==='nightferry')return go('gangway');
  if(scene==='beacon')return go('stairs');
  if(scene==='clockworks')return go('portDown');
  if(o.area==='clockworks'&&state().west&&state().east)return go('tower');
  if(o.area==='nightferry'&&state().lit)return go('ferryPier');
  follow()
 }
 function paint(c,t){
  const r=pencil(c);
  for(const o of floats){
   if(!local(o)||found(o))continue;
   const x=px(o.x),y=py(o.y)-5+Math.round(1.7*Math.sin(t/390+o.n));
   const near=known(o)||distance(player,o)<=4;
   if(near){
    r(x-4,y-9,9,11,'#161630');r(x-6,y-7,13,7,'#161630');
    r(x-3,y-8,7,9,'#158a99');r(x-5,y-6,11,5,'#34cebf');r(x-3,y-7,6,4,'#83ffe8');
    r(x-3,y-6,2,2,'#fffadc');r(x-6,y-4,13,1,'#f6be64');r(x+1,y-9,1,11,'#ffc37a');
    r(x-2,y-12,5,3,'#41234b');r(x-1,y-12,3,2,'#ffe690')
   }
   const a=near?y-16:y,m=Math.round(2+Math.cos(t/210+o.n));
   r(x-m,a,2*m+1,1,gold);r(x,a-m,1,2*m+1,cream)
  }
 }
 function label(o,at,active){
  const cache=!!o.guide;
  if(cache&&!known(o)&&distance(player,o)>4)return false;
  const done=o.key?won(o):stops.includes(o)&&stops.indexOf(o)<step();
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
  const s=state(),a=d.rival,cyan=blue(),replay=d.replay;
  const {x,y,w,h,cx,b}=centered(444,472),l=x+15,S=w-30,compact=h<390;
  const top=y+(compact?54:74),by=b-(compact?52:64),bh=compact?39:46;
  const dy=compact?19:23,base=by-4*dy-(compact?5:9),high=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  function head(title,tag){
   text(tag,l,y+19,12,gold,'left',850,S-39);closeButton(x+w-26,y+23);
   text(title,cx,y+(compact?40:49),compact?18:23,cream,'center',900,S-12)
  }
  function art(kind,title,tag='THE LAST FERRY   /   '+(d.n+1)+' OF 6'){
   head(title,tag);
   if(high<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawPortCard(g,l,top,S,high,t,kind,d,cyan);g.restore()
  }
  function lines(...copy){
   for(const [i,line] of copy.entries())text(line,cx,base+dy*(i+.5),i?14:15,i===0?aqua:i===3?gold:cream,'center',i?650:850,S)
  }
  function actions(labels,callbacks){
   const gap=6,width=(S+gap)/labels.length-gap;
   labels.forEach((label,i)=>button(l+i*(width+gap),by,width,bh,label,callbacks?callbacks[i]:()=>choose(i),callbacks?(i===labels.length-1?'gold':'subtle'):'subtle'))
  }
  const action=(title,fn)=>actions([title],[fn]);
  const row=keys=>d.seq.map(i=>keys[i]).join('   ·   ');
  switch(d.page){
   case 'bell':
    art('bell','Voices under the pier');
    lines('The winch drum is slipping.','Lift twice and latch the brake.','Lift once more, then brake again.',d.wrong?'The chain slipped. Try again.':row(['Lift','Brake'])||'Listen for the voices.');
    actions(['Lift','Brake','Reset']);break;
   case 'flags':
    art('flags','A flag for each lifeboat');
    lines(cyan?'Your blue beam lit the wake.':'Amber light caught the cabin glass.','The pennant reads Sun, Moon, Star.',cyan?'Send the colours in reverse.':'Send the symbols in that order.',
     d.wrong?'The lifeboats turn back. Try again.':row(['Moon','Sun','Star'])||'Hoist all three flags.');
    actions(['Moon','Sun','Star']);break;
   case 'weight':
    art('weight','A ton of brass');
    lines('The lens is tilting towards the sea.','Match the brass weight on the left.','Left   4      /      Right   '+d.load,d.wrong?'Add three twice, then remove two.':'Balance the pans, then lock.');
    actions(['Add 3','Lock','Remove 2']);break;
   case 'prism':
    art('prism','Two ships in the glass');
    lines('Only one reflection casts a shadow.',cyan?'Follow the wake towards the west.':'Follow the lamp towards the east.',
     'Lens pointing  ·  '+['North','East','South','West'][d.dir],d.wrong?'Only fog. Turn the prism.':'Aim the beam and focus.');
    actions(['Turn left','Focus','Turn right']);break;
   case 'lamp':
    art('lamp','The girl at the window');
    lines('“I can see you! Do you know our call?”','Knock once, then ring three times.','It’s the signal from Beacon Strait.',
     d.wrong?'“Once on the door, three on the bell!”':row(['Knock','Ring'])||'One, then three.');
    actions(['Knock','Ring','Reset']);break;
   case 'ticket':
    art('ticket','The empty cabin');
    lines('A folded ticket is stuck to the pane.','The ink runs backwards in the glass.',
     ['Warm the frost on the window.','Lift the dry ticket off the glass.','Now read its reflection.'][d.seq.length],
     d.wrong?'Try the next step in order.':'Dr. Lyra  ·  Seat 01');
    actions(['Mirror','Warm','Peel']);break;
   case 'entry':{
    const [title,...copy]=[
     ['A dry pennant','A child’s voice rises from the bell.','“Can you see my lamp?” The line goes dead.','The rope holds a flag, perfectly dry.','Take it to the lifeboat station.'],
     ['A boat with no shadow','Three lifeboats answer the call.','One crew reports two identical ferries.','“The one on the left has no shadow.”','Light the second brazier.'],
     ['A step at a time','The staircase unwinds above you.','Deep scratches run across the gears.','Iona holds up a bright blue scale.','“Riptalon tried to stop the lens.”'],
     ['The second wake',cyan?'Your blue light finds a trail of foam.':'A small lamp dances in the east window.','The other ferry passes through a reef.','Riptalon kept the beam off the decoy.','Show it you can guide the ship.'],
     ['A warm brass key','“You waved back!” The girl grins.','“The lady in first class gave me this.','She said you’d need it tomorrow.”','The key has an L scratched into it.'],
     ['A ticket for tomorrow','The seat is empty. The cushion is warm.','You recognise Dr. Lyra’s handwriting.','“If I’m still in Genesis,','who got off at Starfall?”']
    ][d.n];
    art(pages[d.n],title);lines(...copy);
    if(replay)action('Back to log',()=>openPanel('map',{tab:3}));
    else if(d.n===5)action('Turn it over',()=>openPanel('duskEnd'));
    else actions(['Explore',objective().title],[closePanel,follow]);
    break
   }
   case 'rest':
    art('rest','Midnight chowder','DUSKPORT   /   NIGHT MARKET');
    lines('A pot of hot soup for the ferry crew.','Rest here to heal your whole squad.','There’s always enough to share.','Field kits left  ·  '+kits());
    action(previewMode?'Explore':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art('float',d.float.name,'GLASS FLOAT   /   '+s.found.length+' OF 20');
    lines('+1 field kit','Heal your squad from the Port map.',s.lit?'Hop to this spot from Finds.':'Harbour hops unlock when the ferry docks.',
     s.found.length===20?'A picture forms inside the glass.':'Defeat rivals to mark hidden floats.');
    if(s.found.length===20)action('Hold them to the light',()=>show('photo'));else action('Keep exploring',closePanel);
    break;
   case 'photo':
    art('photo','The twentieth reflection','SECRET   /   ALL 20 GLASS FLOATS');
    lines('Iona holds the glass to the light.','A photograph of the first-class cabin.','Lyra checks her screen by the window.','Outside, a second Lyra looks in.');
    action('Back to Finds',()=>openPanel('map',{tab:2}));break;
   case 'guardian':
    art('guardian','Riptalon','LANTERN ROOM   /   TIDE GUARDIAN');
    lines('Riptalon shields the great lens.','Guard when Cyclone Dive is coming.','Strike while Riptalon is staggered.',useHostArena()?'At high tide, a missed guard means a repeat.':'Follow the tide and watch its fins.');
    if(s.lit)actions(['Steer again','Rematch'],[()=>startBuoys(1),battle]);else action('Face Riptalon',battle);
    break;
   case 'board':
    art('photo','The midnight ferry','DUSKPORT   /   DEPARTURES');
    lines('The crew welcomes you back.','Revisit the passengers and their cabins','or take your ticket to the next crossing.','Route 11  ·  Mirror Shoals');
    actions(['Explore deck','Sail Route 11'],[()=>enterRegion('nightferry',27,32,'up'),()=>takeRoad(10)]);break;
   case 'duel':case 'win':{
    const win=d.page==='win',group=rivals.indexOf(a);
    head(a.name,areaNames[scene].toUpperCase()+'   /   '+(win?'VICTORY':'RIVAL'));
    const plan=chartHost.plan('port:'+a.key);
    plan.names.forEach((name,i)=>{
     const width=(S-12)/3,u=l+i*(width+6);
     box(u,top,width,high,9,ink,win?aqua:border);drawImageFit(name,u+3,top+3,width-6,high-32);
     text(name,u+width/2,base-20,13,cream,'center',800,width-9)
    });
    lines(a.line,win?'Two floats marked on your map.':'Three opponents  ·  Bring your squad.',
     win?'Each glass float contains a field kit.':won(a)?'Rematch  ·  Floats already marked':'Win to mark two hidden floats.',
     previewMode?'Practice only  ·  No EXP':s.rivals.length+' of 10 rivals defeated');
    if(win)action('Show floats',()=>openPanel('map',{tab:2,group}));
    else action((won(a)?'Rematch ':'Challenge ')+a.name,engage);
    break
   }
  }
 }
 const paths={
  dusk:['portMarina','clock','portBell','portFlags','west','east','tower','ferryPier','portIona','bottle','portSoup','clinic','supplies','escapee','straitBack'],
  clockworks:['portWeight','portPrism','portUp','portDown'],beacon:['duel','stairs'],
  nightferry:['portLantern','portTicket','gangway']
 };
 function map(d){
  const p=state(),tab=d.tab||0,q=objective(),wide=W>=500&&H<540;
  const {x,y,w,h,b}=centered(wide?844:448,wide?500:748),l=x+13,S=w-26;
  text('Port map',l,y+25,21,cream,'left',900,w-174);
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
   hit(u-10,v-10,20,20,o.name||names[o.kind]||o.kind,()=>o.port?visit(o):go(o.kind))
  }
  const all=objects(),n=step();
  const places=paths[scene].map(k=>all.find(o=>o.kind===k)).filter(Boolean);
  const count=Math.ceil(places.length/8),page=(d.list||0)%count,visible=places.slice(page*8,page*8+8);
  if(tab===0)for(const [i,o] of visible.entries())pin(o,i+1);
  if(tab===1)for(const a of rivals.filter(local))pin(a,a.name.split(' ').pop()[0],won(a));
  if(tab===2)for(const o of floats.filter(local))if(known(o))pin(o,'?',found(o));
  if(tab===3)for(const [i,o] of stops.entries())if(local(o))pin(o,i+1,n>i);
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Port','Rivals','Finds','Log'].forEach((s,i)=>button(left+i*(tw+5),top,tw,dy-7,s,()=>{d.tab=i},i===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,title,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-7,title,fn,style)
  }
  const line=(n,str,col=aqua)=>text(str,mid,start+n*dy,14,col,'center',750,width);
  const quest=()=>pair(8,q.title,follow,'gold');
  if(tab===0){
   for(const [i,o] of visible.entries()){
    const name=o.name||names[o.kind]||o.kind;
    pair(i,(i+1)+'  '+name,()=>go(o.kind),q.target===o.kind?'sea':'subtle')
   }
   if(visible.length<=6){
    line(3.22,areaNames[scene],gold);
    line(3.63,p.found.length+' / 20 floats   ·   '+p.rivals.length+' / 10 rivals')
   }
   if(count>1)pair(8,'More places  '+(page+1)+'/'+count,()=>{d.list=(page+1)%count});
   else quest()
  }else if(tab===1){
   const areas=['dusk','clockworks','nightferry'],region=d.region??(scene==='beacon'?1:areas.indexOf(scene)),area=areas[region];
   const trainers=rivals.filter(a=>a.area===area);
   line(.43,areaNames[area]+'  ·  '+trainers.filter(won).length+' / '+trainers.length+' rivals');
   for(const [i,a] of trainers.entries())pair(2+i,(won(a)?'✓  ':local(a)?'':'→  ')+a.name,()=>visit(a),local(a)?'sea':'subtle');
   if(area==='clockworks')pair(5,'Riptalon',()=>scene==='beacon'?go('duel'):scene==='clockworks'?go('portUp'):visit(trainers[0]),p.gears===2?'gold':'off');
   pair(8,'Next area  '+(region+1)+'/3  ›',()=>{d.region=(region+1)%3})
  }else if(tab===2){
   const j=d.group??(scene==='beacon'?6:rivals.findIndex(local)),a=rivals[j];
   line(.21,p.found.length+' / 20 glass floats   ·   '+areaNames[a.area]);
   line(.62,won(a)?'Marked by '+a.name:'Beat '+a.name+' to mark these floats.',cream);
   pair(2,'‹  Previous',()=>{d.group=(j+9)%10});pair(3,'Next  '+(j+1)+'/10  ›',()=>{d.group=(j+1)%10});
   for(const [i,o] of floats.filter(c=>c.guide===a).entries()){
    pair(4+i,(found(o)?'✓  ':'')+(known(o)?o.name:'Hidden '+(o.n+1)),()=>visit(o),!known(o)?'off':found(o)?'sea':'subtle')
   }
   pair(6,(local(a)?'':'→  ')+a.name,()=>visit(a),'sea');pair(7,galley.name,()=>visit(galley));
   pair(8,p.found.length===20?'Secret photo':'Photo  '+p.found.length+'/20',()=>show('photo'),p.found.length===20?'gold':'off')
  }else{
   line(.19,'The Last Ferry   ·   '+n+' / 6',gold);
   line(.61,n===6?'Replay the six rescue scenes.':q.title,cream);
   stops.forEach((o,i)=>{
    const replay=i<n;
    pair(2+i,(replay?'▷  ':'')+o.name,()=>replay?show('entry',{n:i,replay:true}):follow(),i>n?'off':i===n?'sea':'subtle')
   });
   quest()
  }
  pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {people,items,restore,meet,choose,engage,guardian,board,heal,paint,label,card,map}
})();
