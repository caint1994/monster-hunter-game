'use strict';
// Chapter 8. The pilot's mail is tracked separately from the original
// glider scores and flight log, so completed journeys can revisit each clue.
const skyreach=(()=>{
 const wind=()=>progress.wind;
 const record=()=>wind().flight??={...newWind().flight,legacy:courseDone(2)};
 const sound=id=>chartHost.coveSound?.(id);
 const local=o=>o.area===scene;
 const rivals=[
  ['nia','Postie Nia','reach',57,22,'pippa','I keep the undelivered letters in my hat.'],
  ['sol','Kite Maker Sol','reach',78,42,'anvil','My kites can lift a full mailbag. Can yours?'],
  ['reed','Pilot Reed','reach',31,56,'rowan','I still keep a lamp lit for Flight 07.'],
  ['ora','Glider Ora','aerie',48,18,'mira','Watch the flags. The middle one sticks.'],
  ['finn','Navigator Finn','aerie',64,39,'sailor','If you hear bells up here, count the notes.'],
  ['bea','Engineer Bea','aerie',21,51,'nova','That tower sings even with the power off.'],
  ['lark','Scout Lark','eye',37,14,'flint','A wing the size of a sail covered the wreck.'],
  ['vale','Captain Vale','eye',19,35,'sora','There’s a still moment just after the dive.']
 ].map(([key,name,area,x,y,skin,line])=>({kind:'sky_'+key,key,name,area,x,y,skin,line,skyreach:true}));
 const thing=(kind,name,area,x,y,action)=>({kind,name,area,x,y,action,type:'treasure',skyreach:true});
 const stations=[
  thing('wingPost','Sorting office','reach',65,12,'Sort'),
  thing('wingVanes','Wind signals','aerie',63,14,'Turn'),
  thing('wingTower','Signal tower','aerie',33,44,'Play'),
  thing('wingBeacon','Flight 07 wreck','eye',46,12,'Signal')
 ];
 const spring=thing('wingSpring','Cloud spring','reach',14,57,'Rest');
 const caches=[
  ['Post Road',53,12],['Paper Trail',71,19],['Kite Point',83,28],
  ['Silk Bend',67,37],['Sun Pier',72,61],['Wing Walk',51,53],
  ['Dawn Garden',26,65],['Mist Pool',8,50],
  ['North Buoy',55,9],['Gust Ridge',69,20],
  ['Tailwind',55,31],['Storm Lookout',65,52],
  ['Relay Trail',43,47],['Echo Bluff',32,55],['West Gap',8,43],
  ['Cloud Break',33,7],['Black Box',50,19],
  ['Quiet Arc',42,36],['Hush Point',30,41],['Last Light',7,31]
 ].map(([name,x,y],n)=>{
  const guide=rivals[[3,6,8,10,12,15,17,20].findIndex(end=>n<end)];
  return {...thing('wingKit'+n,name,guide.area,x,y,'Collect'),n,guide}
 });
 const found=o=>record().found.includes(o.n);
 const beaten=a=>record().rivals.includes(a.key);
 const marked=o=>found(o)||beaten(o.guide);
 const kits=()=>record().found.length-record().used;
 const people=()=>[...(scene==='reach'?windFolk:[]),...rivals.filter(local)];
 const items=()=>[...[...stations,spring].filter(local),...caches.filter(o=>local(o)&&!found(o))];
 function restore(s,v){
  const p=s.flight,lift=s.mills.length===2,eye=courseDone(2,s);
  p.legacy=eye&&(v==null||v.legacy===true);
  if(!v)return;
  const limit=eye?4:canFlyHigh(s)?3:lift?2:s.met?1:0;
  if(Number.isInteger(v.step)&&v.step>0&&v.step<=limit)p.step=v.step;
  const available=o=>o.area==='reach'||(o.area==='aerie'?lift:eye);
  if(Array.isArray(v.rivals))p.rivals=rivals.filter(a=>available(a)&&v.rivals.includes(a.key)).map(a=>a.key);
  if(Array.isArray(v.found))p.found=caches.filter(o=>available(o)&&v.found.includes(o.n)).map(o=>o.n);
  if(Number.isInteger(v.used))p.used=Math.max(0,Math.min(p.found.length,v.used))
 }
 const canEnter=()=>record().legacy||record().step>=3||wind().won;
 const steps=['Find Sora’s letter','Set the wind signals','Play the tower bells','Light the beacon'];
 function goal(){
  const s=wind(),p=record(),n=p.step;
  // Original high-course passes keep their approach and rematch. Starting
  // the post-office trail opts those pilots into the new objective hints.
  if(!s.met||n===4||!n&&(p.legacy||s.won)||s.won&&!s.read)return;
  const target=(target,title)=>({target,title});
  if(scene==='reach'){
   if(!n)return target('wingPost',steps[n]);
   if(s.mills.length===2)return target('windLift','Ride the wind lift')
  }else if(scene==='aerie'){
   if(!n)return target('downWind','Get Sora’s letter');
   if(n===1||n===2&&canFlyHigh())return target(stations[n].kind,steps[n]);
   if(n===3&&courseDone(2))return target('eyeGate','Find the wreck')
  }else if(scene==='eye')return n===3?target('wingBeacon',steps[3]):target('toAerie','Follow the mail trail')
 }
 function show(page,more={}){openPanel('skyCard',{page,started:now,...more})}
 function follow(){go(objective().target)}
 const challenges=['post','vanes','tower','beacon'],entries=['letter','code','radio','answer'];
 function meet(o){
  if(!inWind()||!o||!local(o))return;
  const p=record(),a=rivals.find(a=>a.kind===o.kind&&local(a));
  if(a)return show('duel',{rival:a});
  if(o===spring)return show('spring');
  const n=stations.indexOf(o);
  if(n>=0){
   if(!wind().met)return go('sora');
   if(n<p.step)return show(entries[n]);
   if(n>p.step){toast('First, '+steps[p.step].toLowerCase()+'.');return visit(stations[p.step])}
   if(n===2&&!canFlyHigh())return talk('sora',['The bells need air from both glider docks. Clear the west and east runs to open their vents.'],'To the launch',()=>go(courseDone(0)?'runEast':'runWest'));
   return show(challenges[n],{flags:[false,true,true],notes:0,wrong:false})
  }
  if(caches[o.n]!==o||found(o))return;
  p.found.push(o.n);remember(true);sound('glass');show('find',{cache:o});
  sayLive('Brass feather found. A field kit was added to the Flight map.')
 }
 function choose(i){
  const d=modal;
  if(!inWind()||d?.type!=='skyCard'||!Number.isInteger(i)||i<0||i>2)return;
  const p=record(),n=challenges.indexOf(d.page);
  if(n!==p.step||!local(stations[n])||!wind().met)return;
  if(n===1){
   d.flags[i]=!d.flags[i];
   if(i<2)d.flags[i+1]=!d.flags[i+1];
   sound('small');
   if(!d.flags.every(Boolean))return
  }else if(n===2){
   if(!canFlyHigh())return;
   if(i!==[2,0,1][d.notes]){d.notes=0;d.wrong=true;return}
   d.wrong=false;sound('small');
   if(++d.notes<3)return
  }else if(i!==(n===0?1:0)){d.wrong=true;return}
  p.step++;remember(true);sound('glass');show(entries[n])
 }
 function tempest(){
  if(scene!=='eye'||!courseDone(2))return;
  if(!wind().won&&!record().legacy&&record().step!==4)return follow();
  show('guardian')
 }
 function log(){
  if(scene==='eye'&&wind().plume)show('log')
 }
 function finish(){
  if(scene!=='eye'||modal?.page!=='reply'||!wind().plume)return;
  wind().read=true;remember(true);openPanel('horizon',{started:now})
 }
 function engage(){
  const d=modal,a=d?.rival;
  if(d?.type!=='skyCard'||d.page!=='duel'||!rivals.includes(a)||!local(a))return;
  storyEncounter('sky:'+a.key,won=>{
   closePanel();
   if(!won)return toast(a.name+' will wait. Heal on the Flight map.');
   if(!beaten(a)){record().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!inWind()||previewMode||(!free&&kits()<1))return;
  if(free&&(!local(spring)||modal?.page!=='spring'||distance(player,spring)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){record().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Cloud spring  ·  Team restored':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(local(o)){
   if(o.n!==undefined&&found(o)){
    closePanel();
    if(!courseDone(2)||!walkable(o.x,o.y))return walkTo(o);
    place(scene,o.x,o.y,'up');remember(true);sound('small');return toast('Glider  ·  '+o.name)
   }
   return go(o.kind)
  }
  if(scene==='reach')return wind().mills.length===2?go('windLift'):follow();
  if(scene==='eye')return go('toAerie');
  if(o.area==='reach')return go('downWind');
  if(courseDone(2)&&canEnter())return go('eyeGate');
  follow()
 }
 function paint(c,t){
  drawSkyreachLand(c,t);
  const r=pencil(c);
  for(const o of caches){
   if(!local(o)||found(o))continue;
   const x=px(o.x),y=py(o.y)-5+Math.round(2*Math.sin(t/315+o.n));
   if(marked(o)||distance(player,o)<=4){
    for(let j=0;j<12;j++){
     const z=Math.round(j*.72),w=Math.min(j+1,4,12-j);
     r(x-5+z-w,y-j,w*2+1,2,'#693749');
     r(x-5+z-w+1,y-j,w*2-1,1,j%3?'#ffb438':'#ffda5f');
     r(x-5+z,y-j,1,1,cream)
    }
    r(x+3,y-14,1,5,'#fff4bf');r(x+1,y-12,5,1,'#fff4bf')
   }else{
    const m=3+Math.round(Math.sin(t/208+o.n));
    r(x-m,y,2*m+1,2,'#704047');r(x,y-m,2,2*m+1,'#704047');
    r(x-m,y,2*m+1,1,gold);r(x,y-m,1,2*m+1,cream)
   }
  }
 }
 function label(o,at,active){
  const cache=Number.isInteger(o.n);
  if(cache&&!marked(o)&&distance(player,o)>4)return false;
  const done=o.key?beaten(o):stations.includes(o)&&stations.indexOf(o)<record().step;
  const height=(o.key?33:cache?22:o===spring?34:55)*Z,y=at.y-height;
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
  function art(kind,title,tag='THE MISSING FLIGHT   /   II'){
   head(title,tag);
   if(high<=0)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawSkyreachCard(g,l,top,S,high,t,kind,d);g.restore()
  }
  function lines(...copy){
   for(const [i,line] of copy.entries())text(line,cx,base+dy*(i+.5),i===0?15:14,i===0?aqua:i===3?gold:cream,'center',i===0?850:650,S)
  }
  const action=(label,fn)=>button(l,by,S,bh,replay?'Back to Flight 07':label,replay?()=>openPanel('map',{tab:3}):fn);
  const next=()=>action(objective().title,follow);
  function options(labels){
   const size=(S-12)/3;
   labels.forEach((label,i)=>button(l+i*(size+6),by,size,bh,label,()=>choose(i),d.page==='vanes'&&d.flags[i]?'sea':'subtle'))
  }
  switch(d.page){
   case 'post':
    art('post','Three red envelopes','SKYREACH   /   SORTING OFFICE');
    lines('Sora  ·  “Mum always weighed her mail.”','An empty envelope weighs 7 grams.','Each brass wing adds 4 grams.',d.wrong?'Count both wings and the envelope.':'Which envelope holds the pair?');
    options(['11 g','15 g','18 g']);break;
   case 'letter':
    art('post','Too small for the pedals');
    lines('Two brass wings fall into Sora’s palm.','“I used to stand on her boots to steer.”','A note is tucked behind the second wing.','“Follow the east wind. Ring our bells.”');
    next();break;
   case 'vanes':
    art('vanes','The east wind','WINDWAY   /   SIGNAL RIDGE');
    lines('Turn all three flags east  →','Each lever flips its flag and the one to its right.','The last lever only flips its own flag.','Work from left to right.');
    options(d.flags.map((v,i)=>['Left','Centre','Right'][i]+(v?'  →':'  ←')));break;
   case 'code':
    art('tower','A song in the wires');
    lines('The flags snap east. Three bells ring.','High, then low, then the middle bell.','“That’s how Mum used to call me home.”','Clear both side runs to power the tower.');
    next();break;
   case 'tower':
    art('tower','Call Flight 07','WINDWAY   /   SIGNAL TOWER');
    lines('Repeat the bells from Signal Ridge.','High   ·   Low   ·   Middle',
     [0,1,2].map(i=>i<d.notes?['High','Low','Middle'][i]:'○').join('    ·    '),
     d.wrong?'The line went quiet. Start with High.':'Three notes open the pilot’s channel.');
    options(['Low','Middle','High']);break;
   case 'radio':
    art('tower','A voice above the wind');
    lines('“Flight 07. I’m letting the ship go.”','“There’s a nest below the hull. I can’t land.”','“If you find the wreck, send two short lights','and one long. It knows that means home.”');
    next();break;
   case 'beacon':
    art('beacon','The cradle in the wreck','EYE OF THE STORM   /   FLIGHT 07');
    lines('Three young Gustrel sleep in the cockpit.','A great wing shelters them from the rain.','Send the pilot’s signal. A dot is a short light.',d.wrong?'Two short lights first. Then one long.':'Which pattern means home?');
    options(['•  •  —','—  •  •','•  —  •']);break;
   case 'answer':
    art('beacon','The last delivery');
    lines('Tempestalon opens its wings.','The flock lifts off towards Skyreach.','Sora spots a brass tube on its leg.',wind().read?'“It kept Mum’s log dry through all that.”':'“It’s waiting for us to take the log.”');
    next();break;
   case 'guardian':
    art('beacon','Tempestalon','EYE OF THE STORM   /   GUARDIAN');
    lines('Attack on Tailwind to catch a gust.','Guard each dive to bank more wind.','Strike in the calm Eye to release your gusts.','Below half health, expect a second dive.');
    action(wind().won?'Rematch Tempestalon':'Battle Tempestalon',()=>lineup('tempest'));break;
   case 'log':
    art('log','In the pilot’s own hand','FLIGHT 07   /   FLIGHT LOG');
    lines('“Sora, I took the emergency glider.”','“Tempestalon stayed to guide you.”','“I followed a pulse below the clouds.”',
     progress.storm.reply==='terra'?'Terra’s roots twist around a railway.':'Lyra’s scanner is wired to a railway.');
    button(l,by,S,bh,'Turn the page',()=>show('reply',{replay}));break;
   case 'reply':
    art('log','One fresh line of ink','FLIGHT 07   /   LAST ENTRY');
    lines('“Reached Ironveil. Still owe you a flight.”','Sora runs a thumb over yesterday’s date.',p.step?'“She’s alive.” She pins on the brass wings.':'“She’s alive.” Sora clutches the log.','“This time I’ll fly us home.”');
    action('Look above the clouds',finish);break;
   case 'spring':
    art('vanes','Cloud spring','SKYREACH   /   SOUTH GARDENS');
    lines('Rest in the warm mist.','Your whole team recovers here for free.','You can return after any battle.','Field kits remaining  ·  '+kits());
    action(previewMode?'Keep exploring':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'find':
    art('post',d.cache.name,'BRASS FEATHER   /   '+p.found.length+' OF 20');
    lines('+1 field kit for your team','Heal from the Flight map in all three areas.',
     courseDone(2)?'Fly back to this spot from Finds.':'The high course unlocks return flights.',
     p.found.length===20?'Every brass feather recovered!':'Island rivals mark other hiding places.');
    action('Keep exploring',closePanel);break;
   case 'duel':case 'win':{
    const win=d.page==='win',group=rivals.indexOf(a),count=caches.filter(o=>o.guide===a).length;
    head(a.name,areaNames[scene].toUpperCase()+'   /   '+(win?'VICTORY':'RIVAL'));
    const plan=chartHost.plan('sky:'+a.key);
    plan.names.forEach((name,i)=>{
     const width=(S-12)/3,u=l+i*(width+6);
     box(u,top,width,high,9,ink,win?aqua:border);
     drawImageFit(name,u+3,top+3,width-6,high-32);
     text(name,u+width/2,base-20,13,cream,'center',800,width-9)
    });
    lines(a.line,win?count+' hiding places marked on your map.':'Three opponents  ·  Bring your squad.',
     win?'Each feather comes with a healing kit.':beaten(a)?'Rematch  ·  Feathers already marked':'Win to locate '+count+' brass feathers.',
     previewMode?'Practice only  ·  No EXP':p.rivals.length+' of 8 island rivals defeated');
    if(win)action('Show feathers',()=>openPanel('map',{tab:2,group}));
    else action((beaten(a)?'Rematch ':'Challenge ')+a.name,engage);
    break
   }
  }
 }
 const paths={
  reach:['sora','wingPost','Zephyris','westMill','Gustrel','eastMill','windLift','wingSpring','airHome','ironDock','airPip','windRiven','clinic','supplies','escapee'],
  aerie:['downWind','wingVanes','runWest','runEast','wingTower','runHigh','eyeGate','packet'],
  eye:['wingBeacon','tempest','toAerie']
 };
 function map(d){
  const p=record(),tab=d.tab||0,q=objective(),wide=W>=500&&H<540;
  const {x,y,w,h,b}=centered(wide?844:448,wide?500:748),l=x+13,S=w-26;
  text('Flight map',l,y+25,21,cream,'left',900,w-174);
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
   hit(u-10,v-10,20,20,o.name||names[o.kind]||o.kind,()=>o.skyreach?visit(o):go(o.kind))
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
    line(3.62,p.found.length+' / 20 feathers   ·   '+p.rivals.length+' / 8 rivals')
   }
   if(count>1)pair(8,'More places  '+(page+1)+'/'+count,()=>{d.list=(page+1)%count});
   else quest()
  }else if(tab===1){
   for(const [i,a] of rivals.entries())pair(i,(beaten(a)?'✓  ':local(a)?'':'→  ')+a.name,()=>visit(a),local(a)?'sea':'subtle');
   pair(8,wind().spar?'✓  Riven':'Spar with Riven',()=>visit({kind:'windRiven',area:'reach'}))
  }else if(tab===2){
   const j=d.group??rivals.findIndex(local),a=rivals[j];
   line(.21,p.found.length+' / 20 brass feathers   ·   '+areaNames[a.area]);
   line(.62,beaten(a)?'Marked by '+a.name:'Defeat '+a.name+' for these locations.',cream);
   pair(2,'‹  Previous',()=>{d.group=(j+7)%8});
   pair(3,'Next  '+(j+1)+'/8  ›',()=>{d.group=(j+1)%8});
   for(const [i,o] of caches.filter(c=>c.guide===a).entries()){
    pair(4+i,(found(o)?'✓  ':'')+(marked(o)?o.name:'Hidden '+(o.n+1)),()=>visit(o),!marked(o)?'off':found(o)?'sea':'subtle')
   }
   pair(7,(local(a)?'':'→  ')+a.name,()=>visit(a),'sea');
   quest()
  }else{
   line(.22,'The Missing Flight   ·   '+p.step+' / 4',gold);
   line(.62,p.step===4?'The flock is safe. Replay the clues.':steps[p.step],cream);
   ['Sora’s letter','Wind signals','Tower bells','The beacon'].forEach((label,i)=>{
    const replay=i<p.step;
    pair(2+i,(replay?'▷  ':'')+label,()=>replay?show(entries[i],{replay}):visit(stations[i]),i>p.step?'off':i===p.step?'sea':'subtle')
   });
   pair(6,'Flight log',()=>show('log',{replay:true}),wind().read?'sea':'off');
   pair(7,'Tempestalon',()=>visit({kind:'tempest',area:'eye'}),courseDone(2)&&canEnter()?'subtle':'off');
   quest()
  }
  pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {people,items,record,restore,goal,canEnter,meet,choose,tempest,log,finish,engage,heal,paint,label,card,map}
})();
