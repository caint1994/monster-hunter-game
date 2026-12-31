'use strict';
// Chapter previews can follow the clues without saving a puzzle result.
// The host commits the puzzle and its quest callback in a single save.
function flightChallenge(index,complete){
 if(!previewMode&&!flightPuzzles.done(index))return flightPuzzles.open(index,complete);
 complete()
}

// Route 07. The old five checkpoints stay valid even if the flight board
// has never been touched. Each new checkpoint needs its own part of the case.
const cloudTracks=[[9,44],[11,69],[33,30],[30,57],[53,30],[56,62],[80,38],[74,68],[98,33],[105,65],[119,42],[119,54]].map(([x,y],n)=>({
 kind:'cloudWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',cloud:true
}));
const cloudwalk=(()=>{
 const here=()=>onRoad()&&progress.roads.active===6;
 const state=()=>progress.roads.cloud;
 const sound=id=>chartHost.coveSound?.(id);
 const kits=()=>state().found.length-state().used;
 const site=(kind,name,x,y,action)=>({kind,name,x,y,action,type:'treasure',cloud:true});
 const sites=[
  site('flightBoard','Arrivals',10,36,'Check'),
  site('flightMill','Windmill',29,22,'Turn'),
  site('flightLoop','Gold Loop',31,66,'Glide'),
  site('flightLens','Lens lab',54,26,'Search'),
  site('flightDive','Crosswind',76,33,'Glide'),
  site('flightEcho','Echo lab',79,72,'Tune'),
  site('flightPort','Old Skyport',101,27,'Restore'),
  site('flightCase','Pilot’s case',107,16,'Listen')
 ];
 const spring=site('flightSpring','Cloud spring',50,56,'Rest');
 const tower=site('flightTower','Watchtower',120,33,'Look');
 const tasks=['Check arrivals','Align the windmill','Fly the Gold Loop','Search the lens lab',
  'Fly the Crosswind','Tune the echo lab','Restore the manifest','Open the pilot’s case'];
 const required=[1,3,4,6,8];
 const locked=n=>n>=roadWins(6)&&state().step<required[n];
 const tracing=()=>roadWins(6)===5?state().step>0&&state().step<8:locked(roadWins(6));
 const goal=()=>({target:sites[state().step].kind,title:tasks[state().step]});
 const redirect=o=>o.kind?.startsWith('roadRival')?locked(o.n):sites.indexOf(o)>state().step;
 const rivals=[
  ['tavi','Courier Tavi',9,59,'rowan','I kept a letter for a ship that never came.'],
  ['zee','Glider Zee',34,33,'mira','Even a crosswind can be a shortcut.'],
  ['orris','Observer Orris',56,64,'flint','My lens caught the shadow twice today.'],
  ['veda','Engineer Veda',84,21,'nova','That radio is older than the station.'],
  ['bryn','Captain Bryn',102,61,'anvil','One day, I’ll light that runway again.']
 ].map(([key,name,x,y,skin,line])=>({key,name,x,y,skin,line,kind:'cloud'+key[0].toUpperCase()+key.slice(1),type:'person',action:'Battle',cloud:true}));
 const marks=[0,3,7,11,15,18];
 const caches=[
  ['Bell Buoy',6,23],['Wind Rose',12,65],['Moss Jetty',6,77],
  ['Mill Run',24,15],['Petal Pond',37,23],['Kite Crag',24,57],['Golden Loop',34,79],
  ['Cloud Well',49,13],['Fern Arch',60,34],['Survey Camp',46,68],['Old Lens',58,78],
  ['Updraft',71,15],['Signal Isle',83,39],['Lantern Path',72,65],['Star Pool',86,80],
  ['Mooring',96,16],['East Crane',108,35],['Pilot’s Rest',99,79]
 ].map(([name,x,y],n)=>({...site('skyKit'+n,name,x,y,'Search'),n,zone:marks.findIndex(m=>m>n)-1}));
 const found=o=>state().found.includes(o.n);
 const visible=o=>found(o)||state().rivals.includes(rivals[o.zone].key);
 const people=()=>rivals;
 const objects=()=>[...rivals,...cloudTracks,...sites.slice(0,Math.min(8,state().step+1)),spring,tower,...caches.filter(o=>!found(o))];
 function setNames(){for(const a of rivals)names[a.kind]=a.name}
 function show(page,data={}){openPanel('flightCard',{page,started:now,...data})}
 function arrive(){show('arrival')}
 function next(){go(roadGoal().target)}
 function advance(n,save=true){
  if(!here()||state().step!==n||sites[n].x>=nextGate())return false;
  state().step=n+1;if(save)remember(true);sound('glass');return true
 }
 function investigate(step,index,page){
  if(state().step>step)return show(page);
  flightChallenge(index,()=>{if(advance(step,false))show(page)})
 }
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  const p=state(),n=sites.indexOf(o);
  if(n>p.step)return next();
  if(o===spring)return show('spring');
  if(o===tower)return show('tower');
  if(rivals.includes(o))return show('duel',{rival:o});
  switch(n){
   case 0:return show('board');
   case 1:return investigate(1,0,'wind');
   case 2:return show('launch',{course:0});
   case 3:return investigate(3,2,'lens');
   case 4:
    // Chart the approach once. Only a successful flight earns the crossing.
    if(p.step>4)return show('launch',{course:1});
    return flightChallenge(1,()=>{
     if(here()&&p===state()&&p.step===4&&o.x<nextGate())show('launch',{course:1})
    });
   case 5:return investigate(5,3,'signal');
   case 6:return p.step>6?show('list'):show('port',{wrong:-1});
   case 7:return show('voice')
  }
  if(caches[o.n]!==o||found(o))return;
  p.found.push(o.n);remember(true);sound('glass');show('cache',{cache:o});
  sayLive('Field kit at '+o.name+'. Use it from the Sky map.')
 }
 function follow(){
  if(!here()||modal?.page!=='shadow')return;
  if(!state().step)advance(0);
  next()
 }
 function listen(){
  if(!here()||modal?.page!=='voice'||state().step<7)return;
  if(state().step===7&&!advance(7))return;
  show('home')
 }
 // Each ring is [wind, altitude]. Wind and helm combine before the
 // bounds check. There is no timer: the next gust waits for a decision.
 const runs=[ [[-1,0],[1,2],[0,1],[1,1],[-1,0]], [[1,1],[-1,0],[1,2],[-1,1],[0,2],[-1,0]] ];
 const lanes=['High','Mid','Low'];
 const landing=[[36,40],[75,72]];
 const project=(d,i)=>clamp(d.lane+runs[d.course][d.leg][0]+i-1,0,2);
 function launch(){
  const d=modal;
  if(!here()||!['launch','result'].includes(d?.page)||state().step<2+d.course*2)return;
  if(d.course===1&&state().step===4&&!previewMode&&!flightPuzzles.done(1))return;
  show('glide',{course:d.course,takeoff:now,leg:0,score:0,lane:1,from:1})
 }
 function steer(d,i){
  const j=d.course,run=runs[j],n=2+2*j;
  d.from=d.lane;d.lane=project(d,i);
  d.hit=d.lane===run[d.leg][1];d.leg++;d.started=now;
  if(d.hit){d.score++;sound('small')}
  if(d.leg!==run.length)return;
  const p=state(),pass=d.score>=j+3;
  p.best[j]=Math.max(d.score,p.best[j]);
  if(!pass||p.step!==n)remember(true);else advance(n);
  show('result',{course:j,pass,score:d.score})
 }
 function land(){
  if(!here()||modal?.page!=='result'||!modal.pass)return;
  const j=modal.course,[x,y]=landing[j];
  if(state().step<3+j*2||x>=nextGate()||!walkable(x,y))return next();
  closePanel();place('trail',x,y,'right');City3.gliderLanding?.();remember(true);toast(j?'Echo lab  ·  South island':'Gold Loop  ·  Mill bridge')
 }
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='flightCard'||!Number.isInteger(i)||i<0||i>2)return;
  if(d.page==='glide')return steer(d,i);
  if(d.page==='port'){
   if(i!==1){d.wrong=i;return}
   if(advance(6))show('list')
  }
 }
 function key(k){
  const page=modal?.page;
  if(page==='glide'&&['arrowup','enter',' ','arrowdown'].includes(k)){
   choose(k==='arrowup'?0:k==='arrowdown'?2:1);return true
  }
  if(['glide','port'].includes(page)&&/^[1-3]$/.test(k)){choose(Number(k)-1);return true}
  return false
 }
 function engage(){
  const a=modal?.rival;
  if(!here()||modal?.page!=='duel'||!rivals.includes(a)||a.x>=nextGate())return;
  storyEncounter('cloud:'+a.key,won=>{
   closePanel();
   if(!won)return toast(a.name+' is ready for a rematch.');
   if(!state().rivals.includes(a.key)){state().rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function heal(free=false){
  if(!here()||previewMode||(!free&&kits()<1))return;
  if(free&&(modal?.page!=='spring'||distance(player,spring)>1))return;
  const party=chartHost.party();closePanel();
  if(!party)return toast('Team unavailable.');
  if(!party.roster.some(m=>party.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Spring restored your team.':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(!here()||!caches.includes(o)||!visible(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  if(!walkable(o.x,o.y))return;
  closePanel();
  if(state().step<5)return walkTo(loc(o.x,o.y));
  place('trail',o.x,o.y,'up');remember(true);sound('small');toast('Glider  ·  '+o.name)
 }
 function paint(c,t){
  drawCloudwalkLand(c,t);
  const r=pencil(c);
  if(state().step>=7){
   const x=px(107),y=py(16);
   r(x-5,y-17,10,8,ink);r(x-3,y-15,6,4,gold);
   r(x-10,y-13,20,13,ink);r(x-8,y-11,16,9,'#a14545');r(x-8,y-11,16,4,'#e78a42');
   for(const i of [-6,4])r(x+i,y-11,2,9,gold);
   r(x-2,y-8,4,4,cream)
  }
  for(const o of caches){
   if(found(o))continue;
   const x=px(o.x),y=py(o.y),near=visible(o)||distance(player,o)<=4;
   const w=2+Math.round(Math.sin(t/180+x));
   if(near){
    r(x-7,y-10,14,11,ink);r(x-5,y-8,10,7,'#bf4b30');r(x-5,y-8,10,2,gold);
    r(x-1,y-7,2,5,cream);r(x-3,y-5,6,1,cream)
   }
   const u=near?y-15:y-6;
   r(x-w,u,2*w+1,2,'#9a4d2c');r(x,u-w,2,2*w+1,'#9a4d2c');
   r(x-w,u-1,2*w+1,1,gold);r(x,u-w-1,1,2*w+1,cream)
  }
 }
 function label(o,at,active){
  if(caches.includes(o)&&!visible(o)&&distance(player,o)>4)return false;
  const k=sites.indexOf(o),done=k>=0?k<state().step:state().rivals.includes(o.key);
  const height=(k>=0&&k!==7?49:o===tower?54:34)*Z,y=at.y-height;
  if(y>98&&y<H-103&&at.x>12&&at.x<W-12){
   const x=clamp(at.x,67,W-67);
   sign(x,y,o.name+(done?' ✓':''),active);hit(x-60,y-17,120,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  hit(at.x-17*Z,y+12,34*Z,height,o.name,()=>walkTo(o,o));return true
 }
 function tick(d){
  if(now-d.started>=(reduced?650:4000)){sound('glass');show('shadow')}
 }
 function glideArt(d,l,top,S,height,t){
  const run=runs[d.course],X=l+S*.21;
  const k=reduced||!d.leg?1:clamp((now-d.started)/350,0,1),u=k*k*(3-2*k);
  const at=n=>top+height*(n+.5)/3;
  drawCloudCard(g,l,top,S,height,t,'glide');
  g.save();g.beginPath();g.rect(l,top,S,height);g.clip();
  for(let i=0;i<3;i++){
   const y=at(i);
   g.fillStyle='#12254c5d';g.fillRect(l,y,S,1);
   box(l+4,y-10,37,20,6,'#152249cc');text(lanes[i],l+22,y,11,cream,'center',800)
  }
  for(let i=Math.max(0,d.leg-1);i<=Math.min(d.leg+1,run.length-1);i++){
   const prev=i<d.leg;
   if(prev&&u>=1)continue;
   const x=X+S*.42*(i-d.leg+2-u),y=at(run[i][1]),r=Math.min(24,height/7);
   g.globalAlpha=prev?1-u:i===d.leg?1:.52;
   g.beginPath();g.ellipse(x,y,r*.54,r,0,0,2*Math.PI);
   g.lineWidth=7;g.strokeStyle=ink;g.stroke();
   g.lineWidth=4;g.strokeStyle=prev?d.hit?aqua:'#ff796b':gold;g.stroke();
   text(String(i+1),x,y,12,ink,'center',900)
  }
  g.globalAlpha=1;
  paintCloudGlider(g,X,at(d.from+(d.lane-d.from)*u),t,Math.sign(d.lane-d.from)*Math.sin(Math.PI*k));
  g.restore()
 }
 function card(d){
  const view=City3.active()&&['arrival','wind','launch','signal','tower','spring','voice','home','lens','board','shadow'].includes(d.page),vw=Math.min(W-18,460);
  const flying=d.page==='glide'&&City3.cloudFlight?.(d,reduced?0:Math.max(0,now-d.takeoff)/1000,runs[d.course]);
  const {x,y,w,h,cx,b}=view||flying?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(438,446),l=x+15,S=w-30,small=h<400;
  const top=y+(small?58:76),end=b-(small?122:156),height=end-top,v=(top+end)/2;
  const by=b-(small?53:62),bh=small?40:46,t=reduced?0:now-d.started;
  const s=state(),page=d.page,j=d.course,run=runs[j];
  function head(tag,title){
   text(tag,l,y+20,12,gold,'left',850,S-39);closeButton(x+w-28,y+23);
   text(title,cx,y+(small?41:51),small?18:23,cream,'center',900,S)
  }
  function lines(...copy){
   copy.forEach((line,i)=>text(line,cx,end+(small?13:21)+(small?19:24)*i,i?14:15,i?cream:aqua,'center',i?650:850,S))
  }
  function action(label,fn,other='Later',back=closePanel){
   const gap=other?S*.31:0;
   if(other)button(l,by,gap-7,bh,other,back,'subtle');
   button(l+gap,by,S-gap,bh,label,fn)
  }
  function choices(labels){
   const cw=(S+6)/labels.length;
   labels.forEach((name,i)=>button(l+cw*i,by,cw-6,bh,name,()=>choose(i),
    i===d.wrong?'subtle':'gold'))
  }
  if(view){
   box(x,y,w,top-y,15,'#10203cf2','#94deee',1.5);
   box(x,end-3,w,b-end+3,15,'#10203cf2','#94deee',1.5)
  }
  function art(kind){if(!view)drawCloudCard(g,l,top,S,height,t,kind)}
  function onward(){action(roadGoal().title,next,'Explore')}
  if(d.rival){
   const a=d.rival,win=page==='win',plan=chartHost.plan('cloud:'+a.key),index=rivals.indexOf(a);
   head('OPTIONAL RIVAL   /   '+s.rivals.length+' OF 5',a.name+(win?' defeated':''));
   plan.names.forEach((name,i)=>{
    const cw=(S-12)/3,u=l+i*(cw+6);
    box(u,top,cw,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,cw-6,height-32);
    text(name,u+cw/2,end-15,13,cream,'center',800,cw-9)
   });
   if(win){
    lines('Island locations revealed',a.line,'Open Finds for kits '+(marks[index]+1)+'–'+marks[index+1]+'.');
    action('Show finds',()=>openPanel('map',{tab:2,group:index}),'Explore')
   }else{
    lines(a.line,'Win to mark this island’s hidden kits.',previewMode?'Practice only  ·  No EXP':'Your squad keeps its remaining HP.');
    action(s.rivals.includes(a.key)?'Rematch':'Battle',engage)
   }
   return
  }
  switch(page){
   case 'arrival':
    head('ROUTE 07   /   CLOUDWALK','The Missing Flight');art('port');
    lines('“Last flight to Skyreach. All aboard.”','The voice from the Ice Prism rings out.','Flight 07 vanished years ago.');
    action('Check arrivals',()=>go('flightBoard'),'Explore');break;
   case 'board':{
    head('THE MISSING FLIGHT   /   ARRIVALS','Flight 07 to Skyreach');art('port');
    const sec=Math.max(0,4-Math.floor(t/1000)),n=Math.min(height*.52,68);
    box(cx-100,v-n/2-6,200,n+12,8,'#0a1a32ee','#c78a4a',2);
    [...('00:0'+sec)].forEach((num,i)=>{
     const u=cx+(i-2)*38;
     if(i!==2)box(u-17,v-n/2,34,n,3,'#253853');
     text(num,u,v,n*.78,gold,'center',900,31)
    });
    g.fillStyle='#101c2bba';g.fillRect(cx-94,v,188,2);
    lines('Berth 7  ·  Arriving now','The old board clicks back to life.','You hear the creak of a wooden hull.');
    action('Watch the sky',()=>show('shadow'),null);break
   }
   case 'shadow':
    head('FLIGHT 07   /   00:00','An empty sky');art('shadow');
    lines('Only a shadow passes overhead.','It slips east across the cloud tops.','The windmill turns to follow it.');
    action(s.step?'Continue':'Follow the shadow',follow,'Stay');break;
   case 'wind':
    head('WINDMILL   /   RESTORED','The launch flags lift');art('glide');
    lines('The first updraft is ready.','Take a glider from the southern island.','Watch the gust before each ring.');onward();break;
   case 'launch':
    head('GLIDER   /   COURSE '+(j+1),sites[2+2*j].name);art('glide');if(!view)paintCloudGlider(g,cx,v,t,0);
    lines('Catch '+(3+j)+' of '+run.length+' rings  ·  Best '+s.best[j],
     'Climb, hold or dive. Wind adds a shift.','Each button shows your final height.');
    action('Launch',launch);break;
   case 'glide':{
    const [gust,target]=run[d.leg];
    if(flying){
     const width=Math.min(W-16,526),left=(W-width)/2,compact=H<450;
     const headH=compact?51:74,bar=compact?80:113,bottom=H-bar-8;
     box(left,8,width,headH,14,'#10203cf5','#88dbf3',1.5);
     text((j?'CROSSWIND':'GOLD LOOP')+'   /   RING '+(d.leg+1)+' OF '+run.length+'   ·   '+d.score+' CAUGHT'+(d.score>=3+j?'  ✓':''),left+13,compact?22:28,compact?11:12,gold,'left',850,width-61);
     closeButton(left+width-24,compact?33:40);
     text(['Updraft ↑','Still air','Downdraft ↓'][gust+1]+'   ·   Aim '+lanes[target],left+13,compact?43:56,compact?17:21,cream,'left',900,width-61);
     box(left,bottom,width,bar,14,'#10203cf5','#88dbf3',1.5);
     const feedback=d.leg?(d.hit?'Ring caught':'Missed ring')+'   ·   Now '+lanes[d.lane]:'Choose your height for ring one';
     text(feedback,cx,bottom+(compact?15:19),14,aqua,'center',800,width-15);
     if(!compact)text(d.score>=3+j?'Landing secured  ·  Keep flying for a best score':'Catch '+(3+j)+' to land  ·  Buttons include the wind',cx,bottom+42,14,cream,'center',680,width-15);
     const cw=(width-12)/3;
     for(let i=0;i<3;i++)button(left+9+i*cw,H-(compact?60:65),cw-6,compact?43:47,['Climb','Hold','Dive'][i]+' · '+lanes[project(d,i)],()=>choose(i),'gold');
     break
    }
    head('RING '+(d.leg+1)+' / '+run.length+'    ·    '+d.score+' CAUGHT'+(d.score>=3+j?'  ✓':''),['Updraft ↑','Still air','Downdraft ↓'][gust+1]+'   ·   Aim '+lanes[target]);
    glideArt(d,l,top,S,height,reduced?0:now-d.takeoff);
    lines(d.leg?(d.hit?'Ring caught!':'Missed ring')+'   ·   Now '+lanes[d.lane]:'Choose your height for the first ring.',
     gust?'Wind pulls you one level '+(gust<0?'up.':'down.'):'No wind shift this turn.',
     'Buttons show where you’ll end up.');
    choices(['Climb','Hold','Dive'].map((name,i)=>name+' · '+lanes[project(d,i)]));break
   }
   case 'result':
    head('COURSE '+(j+1)+'   /   '+sites[2+j*2].name.toUpperCase(),d.score===run.length?'Perfect flight!':d.pass?'Clear landing':'Try the current again');
    art(d.pass?'home':'glide');
    lines(d.score+' of '+run.length+' rings  ·  Best '+s.best[j],d.pass?j?'The echo lab comes into view.':'The rival on Mill Bridge waves you in.':'Pick a button that ends at the ring’s height.',
     d.pass?'Replay this course from the Sky map.':'Catch '+(3+j)+' rings to cross.');
    if(d.pass)action(j?'Land by the lab':'Land on Mill Bridge',land,'Replay',launch);
    else action('Retry',launch);break;
   case 'lens':
    head('LENS LAB   /   RECOVERED','Light held in glass');art('manifest');
    lines('An unused ticket for seat 04','The lens projects the ship’s old shadow.','The ticket bears Dr Lyra’s seal.');onward();break;
   case 'signal':
    head('ECHO LAB   /   FINAL APPROACH','The pilot’s voice');art('lab');
    lines('“Tower, keep berth 7 clear.”','“My passenger stayed in Frostlock.','I’m taking the ship up alone.”');onward();break;
   case 'port':
    head('OLD SKYPORT   /   DEPARTURES','The torn passenger list');art('manifest');
    lines('Match the ticket to the radio call.',d.wrong<0?'Which record belongs to Flight 07?':'Check the seat and berth together.','Lens lab · Seat 04     Echo lab · Berth 7');
    choices(['07  /  4','04  /  7','04  /  1']);break;
   case 'list':
    head('FLIGHT 07   /   MANIFEST','Seat 04   ·   Dr Lyra');art('manifest');
    lines('Dr Lyra never boarded.','She signed for a case the pilot left behind.','It’s still on the north lookout.');onward();break;
   case 'voice':
    head('PILOT’S CASE   /   PERSONAL MESSAGE','“For Sora”');art('home');
    lines('“Love, I’ve packed your little brass wings.”','“When you’re tall enough for the pedals,','I’ll let you steer her home.”');
    action('Turn over the tag',listen);break;
   case 'home':
    head('THE MISSING FLIGHT   /   SOLVED','“All my love, Mum”');art('manifest');
    lines('The ship belonged to Sora’s mother.','Her case is empty. The flight log is gone.',progress.wind?.read?'You know where the trail led.':'Find Captain Sora in Skyreach.');onward();break;
   case 'tower':
    head('EAST WATCH   /   CLOUDWALK','Beyond the islands');art('home');
    lines('The mills of Skyreach rise out of the mist.',s.step===8?'A gold feather drifts past the railing.':'A bell rings from an abandoned skyport.',
     s.step===8?'The storm still holds a secret.':'Check Arrivals on the Flight tab.');
    action('Skyreach',()=>go('eastRoad'),'Stay');break;
   case 'spring':
    head('CLOUD SPRING   /   REST STOP','Mist on the water');art('glide');
    lines('A quiet spot to rest your squad.','Restore your whole team here for free.','Save your kits for the road.');
    if(previewMode)action('Return',closePanel,null);else action('Rest for free',()=>heal(true));break;
   case 'cache':
    head('HIDDEN REWARD   /   '+s.found.length+' OF 18',d.cache.name);art('home');
    lines('+1 field kit  ·  Heal from the Sky map.',s.found.length===18?'All eighteen caches recovered!':'Island rivals reveal nearby caches.',
     s.step>=5?'Glide back here from Finds.':'Clear both glides to fly back here.');
    action('Keep exploring',closePanel,null);break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(6),tab=d.tab||0,q=roadGoal(),wide=H<545&&W>495;
  const {x,y,w,h,b}=centered(wide?820:436,wide?490:720),l=x+14,S=w-28;
  text('Cloudwalk',l,y+26,22,cream,'left',900,w-175);
  button(x+w-150,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,maxH=wide?h-74:Math.max(64,h-370);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+52+(h-68-mh)/2:y+55;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+54:my+mh+12,dy=Math.min(65,(b-top-8)/(7));
  const tw=(width-18)/4,half=(width-7)/2;
  box(mx-2,my-2,mw+4,mh+4,11,'#123d52','#58dedb',1.6);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
  const gate=nextGate();
  if(Number.isFinite(gate)){
   const u=mx+mw*gate/world.W;
   g.fillStyle='#110f27a8';g.fillRect(u,my,mx+mw-u,mh)
  }
  hit(mx,my,mw,mh,'Walk here',(a,z)=>{
   closePanel();walkTo(loc(Math.floor((a-mx)*world.W/mw),Math.floor((z-my)*world.H/mh)))
  });
  function pin(o,s,done=false,fn=()=>go(o.kind)){
   const [u,v]=point(o),focus=q.target===o.kind,locked=o.x>=gate,r=Math.min(focus?12:9,mw/26);
   disk(u,v,r,focus?gold:done?aqua:locked?navy:cream,ink,1.7);
   if(done){
    g.beginPath();g.moveTo(u-r*.57,v);g.lineTo(u-r*.12,v+r*.43);g.lineTo(u+r*.56,v-r*.42);
    g.strokeStyle=ink;g.lineWidth=2;g.stroke()
   }else text(s,u,v,r*1.22,locked?cream:ink,'center',900);
   hit(u-12,v-12,24,24,o.name||names[o.kind],fn)
  }
  const group=d.group||0;
  if(tab===0){
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(6));
   pin(spring,'+');
   for(const o of cloudTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/41);
    disk(u,v,k,'#102542',aqua,1.4);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-8,v-8,16,16,o.name,()=>go(o.kind))
   }
  }else if(tab===1){
   for(const a of rivals)pin(a,a.name.split(' ')[1][0],p.rivals.includes(a.key))
  }else if(tab===2){
   for(const o of caches)if(visible(o))pin(o,'?',found(o),()=>visit(o))
  }else{
   for(const [k,o] of sites.entries())if(k<=p.step)pin(o,k+1,k<p.step)
  }
  if(tab<2)for(const a of roadRivals())pin(a,a.n+1,wins>a.n);
  if(tab!==2&&tracing())pin(sites[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Trail','Rivals','Finds','Flight'].forEach((s,j)=>button(left+j*(tw+6),top,tw,Math.min(44,dy-8),s,()=>{d.tab=j},j===tab?'sea':'subtle'));
  const headers=tab===1&&dy>=48;
  if(headers){
   text('Main line',left+half/2,top+dy+5,13,cream,'center',800,half);
   text('Optional',left+half*1.5+7,top+dy+5,13,cream,'center',800,half)
  }
  const start=top+dy+(headers?18:0),row=dy-(headers?3.6:0);
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*row,half,row-8,label,fn,style)
  }
  function entry(i,o,label,done){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':done||q.target===o.kind?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width-5);
  if(tab===0){
   line(.22,(wins+p.rivals.length)+' / 10 rivals   ·   '+p.found.length+' / 18 kits   ·   '+(Number(p.step>2)+Number(p.step>4))+' / 2 glides');
   line(.61,p.step===8?'Flight 07 traced  ·  Case closed':'The Missing Flight',gold);
   pair(2,'Frostlock Pass',()=>go('westRoad'));
   pair(3,'Skyreach',()=>go('eastRoad'),wins===5?'subtle':'off');
   pair(4,'Chart scrap'+(progress.roads.notes.includes(6)?' ✓':''),()=>go('roadNote'));
   entry(5,spring,'Free rest');
   pair(6,p.step===8?'Replay clues':'Track Flight 07',()=>{d.tab=3},'sea');
   pair(7,'Heal · Kit ×'+kits(),()=>heal(),kits()&&!previewMode?'sea':'off');
   pair(8,'Wild tracks',()=>{
    const dist=o=>Math.hypot(o.x-player.x,o.y-player.y);
    go(cloudTracks.filter(o=>o.x<gate).sort((a,b)=>dist(a)-dist(b))[0].kind)
   },'sea');
   entry(9,tower,'Watchtower')
  }else if(tab===1){
   roadRivals().forEach((a,i)=>entry(i*2,a,routeTrainer(6,i).name,wins>i));
   rivals.forEach((a,i)=>entry(i*2+1,a,a.name,p.rivals.includes(a.key)))
  }else if(tab===2){
   const a=rivals[group];
   line(.22,p.found.length+' / 18 kits   ·   '+(p.step>=5?'Glide to collected kits':'Look for gold glints'));
   line(.61,p.rivals.includes(a.key)?'Locations revealed by '+a.name:'Beat '+a.name+' to reveal these kits.',cream);
   for(let i=0;i<5;i++){
    const w=(width+6)/5;
    button(left+i*w,start+dy,w-6,dy-8,(marks[i]+1)+'–'+marks[i+1],()=>{d.group=i},i===group?'sea':'subtle')
   }
   for(const [k,o] of caches.slice(marks[group],marks[group+1]).entries()){
    pair(k+4,(found(o)?'✓  ':visible(o)?'':'?  ')+o.name,()=>visit(o),!visible(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   button(left,start+4*row,width,row-8,a.name,()=>go(a.kind),a.x>=gate?'off':'sea')
  }else{
   line(.23,'The Missing Flight   ·   '+p.step+' / 8',gold);
   line(.63,p.step===8?'Case solved. Replay any clue or flight.':tracing()||wins===5?tasks[p.step]:'Next lead beyond the rival checkpoint.',cream);
   for(const [i,o] of sites.entries()){
    const score=i===2||i===4?'  '+p.best[i/2-1]+'/'+runs[i/2-1].length:'';
    pair(2+i,(p.step>i?'✓  ':'')+o.name+score,()=>go(o.kind),i>p.step||o.x>=gate?'off':i===p.step?'sea':'subtle')
   }
  }
  button(left,b-8-dy,width,dy-8,q.title,()=>go(q.target))
 }
 return {caches,visible,people,objects,setNames,arrive,goal,tracing,locked,redirect,paint,label,meet,card,map,tick,key,
  choose,launch,land,follow,listen,engage,heal}
})();
