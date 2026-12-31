'use strict';
// Chapter previews can follow the case without touching the saved journey.
// The frame commits its clear before handing control back to this location.
function ghostChallenge(index,complete){
 if(!previewMode&&!ghostPuzzles.done(index))return ghostPuzzles.open(index,complete);
 complete()
}

// Route 06 · The Ghost Transmission. The case can be played from the
// beginning on an old pass without closing a single unlocked crossing.
const auroraTracks=[[6,40],[12,57],[23,49],[35,63],[46,54],[56,27],[66,56],[77,41],[90,37],[94,56],[110,44]].map(([x,y],n)=>({
 kind:'auroraWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',aurora:true
}));
const aurora=(()=>{
 const here=()=>onRoad()&&progress.roads.active===5;
 const state=()=>progress.roads.aurora;
 const sound=id=>chartHost.coveSound?.(id);
 const kits=()=>state().found.length-state().used;
 const open=()=>state().step>=7;
 const weather=()=>open()&&player.y>62&&player.x>=90&&player.x<=103?0:state().step>=5 ? .26 : .85;
 const person=(kind,name,x,y,skin,key)=>({kind,name,x,y,skin,key,aurora:true,type:'person',action:key?'Battle':'Talk'});
 const item=(kind,name,x,y,action)=>({kind,name,x,y,action,type:'treasure',aurora:true});
 const riven=person('ghostRiven','Riven',11,50,'riven');
 const station=item('ghostStation','Rescue radio',28,24,'Tune');
 const tracks=item('ghostPrints','Strange tracks',26,59,'Inspect');
 const first=person('ghostTali','Ranger Tali',33,68,'pippa');
 const second=person('ghostWes','Skier Wes',48,18,'rowan');
 const wreck=item('ghostWreck','Airship wreck',72,29,'Search');
 const spring=item('ghostSpring','Steam shelf',74,69,'Rest');
 const gate=item('ghostDoor','Bunker',90,62,'Unlock');
 const mask=person('ghostMask','Masked Seeker',97,67,'nova','mask');
 const tape=item('ghostTape','Archive',100,73,'Play');
 const rivals=[
  person('ghostFen','Scout Fen',10,63,'sora','fen'),
  person('ghostMari','Medic Mari',25,36,'mira','mari'),
  person('ghostKit','Sledder Kito',53,64,'flint','kit'),
  person('ghostOrin','Climber Orin',68,66,'anvil','orin'),
  person('ghostVale','Archivist Vale',90,25,'eira','vale')
 ];
 const crew=[riven,first,second,...rivals];
 const portraits=Object.fromEntries(crew.map(a=>[a.kind,a.skin]));
 const sites=[riven,station,tracks,first,second,wreck,gate,mask,tape];
 const tasks=['Meet Riven','Tune the rescue radio','Find the tracks','Rescue Tali and Wes','Talk to Wes','Search the airship','Open the bunker','Face the Masked Seeker','Play Lyra’s tape'];
 const required=[1,4,5,6,9];
 const locked=n=>n>=roadWins(5)&&state().step<required[n];
 const investigating=()=>roadWins(5)===5?state().step>0&&state().step<9:locked(roadWins(5));
 const goal=()=>({target:sites[state().step].kind,title:tasks[state().step]});
 const redirect=o=>o.kind?.startsWith('roadRival')?locked(o.n):sites.indexOf(o)>state().step;
 const caches=[
  ['Fir Hollow',7,77],['Cloud Pier',13,14],['Sled Camp',22,76],['Watchtower',33,13],['Meltwater',35,55],
  ['Frost Arch',45,74],['Star Pool',55,14],['Split Pines',53,34],['Wreck Ridge',66,13],['Steam Shelf',75,82],
  ['Anchor Scar',78,38],['Icewell',87,80],['North Dish',98,16],['Blue Falls',101,34],['Last Gondola',112,24]
 ].map(([name,x,y],n)=>({...item('iceStar'+n,name,x,y,'Search'),n}));
 const found=o=>state().found.includes(o.n);
 const visible=o=>found(o)||state().rivals.includes(rivals[Math.floor(o.n/3)].key);
 const people=()=>state().step===7?[...crew,mask]:crew;
 const objects=()=>[...people(),...auroraTracks,station,tracks,wreck,spring,gate,...(state().step>=8?[tape]:[]),...caches.filter(o=>!found(o))];
 function setNames(){for(const a of [...crew,mask])names[a.kind]=a.name}
 function show(page,data={}){openPanel('ghostCard',{page,started:now,...data})}
 function call(){show('call')}
 function next(){go(roadGoal().target)}
 function advanceCase(n,save=true){
  if(!here()||state().step!==n||sites[n].x>=nextGate())return false;
  state().step=n+1;if(save)remember(true);sound('glass');return true
 }
 function investigate(step,index,page){
  if(state().step>step)return show(page);
  // The host saves the flag and its matching quest step together.
  ghostChallenge(index,()=>{if(advanceCase(step,false))show(page)})
 }
 function meet(o){
  if(!here()||!o||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  const p=state(),n=sites.indexOf(o);
  if(n>p.step)return next();
  if(o===riven){
   if(!p.step){
    advanceCase(0);
    if(roadWins(5)>0)return show('call',{beside:true})
   }
   return show(p.step===9?'aftermath':'answer')
  }
  if(o===station)return investigate(1,0,'radio');
  if(o===tracks)return show(p.step>2?'tracks':'prints',{wrong:-1});
  if(o===first)return investigate(3,1,'tali');
  // The sled rescues both people. Wes gives his clue beyond the next rival.
  if(o===second){
   if(p.step===4)advanceCase(4);
   return show('wes')
  }
  if(o===wreck)return investigate(5,2,'box');
  if(o===gate)return investigate(6,3,'open');
  if(o===mask&&p.step===7)return show('mask');
  if(o===tape&&p.step>=8)return show('tape');
  if(o===spring)return show('spring');
  if(rivals.includes(o))return show('duel',{rival:o});
  if(caches[o.n]!==o||found(o))return;
  p.found.push(o.n);remember(true);sound('glass');show('cache',{cache:o});
  sayLive('Ice star at '+o.name+'. One field kit added to the Spine map.')
 }
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='ghostCard'||d.page!=='prints'||!Number.isInteger(i)||i<0||i>2)return;
  if(i!==2){d.wrong=i;return}
  if(advanceCase(2))show('tracks')
 }
 function engage(){
  if(!here()||modal?.type!=='ghostCard')return;
  const boss=modal.page==='mask',a=boss?mask:modal.rival;
  if(boss?state().step!==7||roadWins(5)<4:modal.page!=='duel'||!rivals.includes(a)||a.x>=nextGate())return;
  storyEncounter('aurora:'+a.key,won=>{
   closePanel();
   if(!won)return toast(boss?'The bunker stays open. Heal and try again.':a.name+' is ready for a rematch.');
   if(boss){if(advanceCase(7))show('unmasked');return}
   const s=state();
   if(!s.rivals.includes(a.key)){s.rivals.push(a.key);remember(true)}
   show('win',{rival:a})
  })
 }
 function decode(){
  if(!here()||modal?.type!=='ghostCard'||modal.page!=='tape'||state().step<8)return;
  if(state().step===8&&!advanceCase(8))return;
  show('future');sayLive('The call came from three days in the future.')
 }
 function heal(free=false){
  if(!here()||previewMode||(!free&&kits()<1))return;
  if(free&&(modal?.page!=='spring'||distance(player,spring)>1))return;
  const party=chartHost.party();closePanel();
  if(!party)return toast('Team unavailable.');
  if(!party.roster.some(m=>party.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Steam restored your team.':'Team restored  ·  Kits left '+kits())
 }
 function visit(o){
  if(!here()||!caches.includes(o)||!visible(o)||o.x>=nextGate())return;
  if(!found(o))return go(o.kind);
  if(!walkable(o.x,o.y))return;
  closePanel();
  if(state().step<5)return walkTo(loc(o.x,o.y));
  place('trail',o.x,o.y,'up');remember(true);sound('small');toast('Rescue sled  ·  '+o.name)
 }
 function paint(c,t){
  drawAuroraLand(c,t);
  const p=state(),r=pencil(c);
  function sprite(o,fn,...args){fn(c,px(o.x),py(o.y),t,...args)}
  sprite(station,paintGhostRadio);
  sprite(tracks,paintGhostPrints);
  sprite(wreck,paintGhostBox);
  sprite(spring,paintGhostSpring);
  sprite(gate,paintGhostGate,open()?3:0);
  if(p.step>=8)sprite(tape,paintGhostTape);
  for(const o of [first,second]){
   if(p.step<4)paintGhostFlare(c,px(o.x)+15,py(o.y),t)
  }
  if(p.step<4){
   for(const [x,y] of [[27,57],[29,60],[30,61],[32,64],[48,22],[50,25]]){
    paintGhostBeacon(c,px(x),py(y),t)
   }
  }
  for(const o of caches){
   if(found(o))continue;
   const x=px(o.x),y=py(o.y);
   if(visible(o)||distance(player,o)<5)paintGhostCache(c,x,y,t);
   else{
    const w=2+Math.round(Math.sin(t/182+x));
    r(x-w,y-6,2*w+1,1,'#863b49');r(x,y-6-w,1,2*w+1,'#863b49');
    r(x-w,y-7,2*w+1,1,'#ffe55d');r(x,y-7-w,1,2*w+1,cream)
   }
  }
 }
 function label(o,at,active){
  if(caches.includes(o)&&!visible(o))return false;
  const k=sites.indexOf(o),done=k>=0?k<state().step:state().rivals.includes(o.key);
  const height=(o===station||o===spring?44:o===mask?39:34)*Z,y=at.y-height;
  if(y>98&&y<H-103&&at.x>12&&at.x<W-12){
   const x=clamp(at.x,67,W-67);
   sign(x,y,o.name+(done?' ✓':''),active);
   hit(x-60,y-17,120,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  hit(at.x-17*Z,y+12,34*Z,height,o.name,()=>walkTo(o,o));return true
 }
 function card(d){
  const film=['call','answer','future','aftermath'].includes(d.page);
  const view=City3.active()&&['call','answer','tali','wes','mask','box','open','spring','aftermath'].includes(d.page),vw=Math.min(W-20,456);
  const {x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:10,w:vw,h:H-20,cx:W/2,b:H-10}:centered(434,film?Math.max(402,232+(Math.min(434,W-20)-30)/2):492),l=x+15,S=w-30,small=h<401,t=reduced?0:now;
  const top=y+(small?58:76),end=b-(small?122:156),height=end-top,v=(top+end)/2;
  const by=b-(small?53:62),bh=small?40:46;
  const s=state(),page=d.page;
  function head(tag,title){
   text(tag,l,y+20,12,gold,'left',850,S-39);closeButton(x+w-28,y+23);
   text(title,cx,y+(small?41:51),small?18:23,cream,'center',900,S)
  }
  function lines(one,two,three){
   for(const [i,line] of [one,two,three].entries())
    text(line,cx,end+(small?13:21)+(small?19:24)*i,i?14:15,i?cream:aqua,'center',i?650:850,S)
  }
  function action(label,fn,later=false){
   const gap=later?S*.27:0;
   if(later)button(l,by,gap-7,bh,'Later',closePanel,'subtle');
   button(l+gap,by,S-gap,bh,label,fn)
  }
  function choices(labels){
   const cw=(S+6)/labels.length;
   labels.forEach((name,i)=>button(l+cw*i,by,cw-6,bh,name,()=>choose(i),i===d.wrong?'subtle':'gold'))
  }
  function sprite(fn,offset=15,size=39,x=cx,y=v,cap=6){
   const scale=Math.min(cap,(height-10)/size);
   g.save();g.translate(x,y+scale*offset);g.scale(scale,scale);g.imageSmoothingEnabled=false;
   fn(g,0,0,t);g.restore()
  }
  const rival=page==='mask'?mask:d.rival;
  if(rival){
   const boss=rival===mask,win=page==='win',plan=chartHost.plan('aurora:'+rival.key);
   if(!view)head(boss?'BUNKER   /   INTERCEPT':'OPTIONAL RIVAL   /   '+s.rivals.length+' OF 5',rival.name+(win?' defeated':''));
   if(view&&boss){
    const art=height>260?55:0;
    box(x,y,w,top-y+art+22,15,'#111c3cf2','#a985ff',1.5);
    box(x,end-3,w,b-end+3,15,'#111c3cf2','#a985ff',1.5);
    head('BUNKER   /   INTERCEPT',rival.name);
    plan.names.forEach((name,i)=>{
     const cw=S/3,u=l+i*cw;
     if(art)drawImageFit(name,u+2,top-5,cw-4,art);
     text(name,u+cw/2,top+art+5,13,aqua,'center',780,cw-4)
    })
   }else plan.names.forEach((name,i)=>{
    const cw=(S-12)/3,u=l+i*(cw+6),space=height>162?42:6;
    box(u,top,cw,height,10,ink,boss?'#a985ff':win?aqua:border);
    if(height>162){
     if(boss&&i===1)sprite(paintGhostMask,14,38,u+cw/2,top+24,1.1);
     else{disk(u+cw/2,top+23,12,win?aqua:gold,ink,2);text(win?'✓':String(i+1),u+cw/2,top+23,14,ink,'center',900)}
    }
    const art=Math.min(cw-6,height-space-27);
    drawImageFit(name,u+3,top+space+(height-space-27-art)/2,cw-6,art);
    text(name,u+cw/2,end-15,13,cream,'center',800,cw-9)
   });
   if(boss){
    lines('“That tape stays sealed.”','“I’ve seen what happens if you hear it.”','Save Signal for Rift Breaker against Stormvex.');
    return action('Battle Masked Seeker',engage,true)
   }
   const [invite,tip]={
    fen:['“A good scout can fight in a whiteout.”','Look for stars in the firs and by the pier.'],
    mari:['“I pack one kit for every icy crossing.”','Check the tower above the rescue station.'],
    kit:['“My sled team can turn on a snowflake.”','There’s a glint in the split pines.'],
    orin:['“Try keeping your footing up here!”','I found one by the fallen anchor.'],
    vale:['“Some things should stay buried.”','I’ve marked the falls and the last gondola.']
   }[rival.key];
   if(win){
    lines('Three ice stars marked on your map.',tip,'Collect them for team healing kits.');
    action('See ice stars',()=>openPanel('map',{tab:2,group:rivals.indexOf(rival)}))
   }else{
    lines(invite,'Optional match  ·  Three opponents','Win to reveal three hidden ice stars.');
    action((s.rivals.includes(rival.key)?'Rematch ':'Challenge ')+rival.name.split(' ')[1],engage,true)
   }
   return
  }
  if(view){
   box(x,y,w,top-y,15,'#111c3cf2','#76e5fe',1.5);
   box(x,end-3,w,b-end+3,15,'#111c3cf2','#76e5fe',1.5)
  }else{
  box(l,top,S,height,13,'#101936','#5262ac',2);
  g.save();g.beginPath();g.roundRect(l,top,S,height,13);g.clip();
  if(film){
   const future=page==='future'||page==='aftermath';
   const size=Math.min(height,S/2);
   ghostScene(g,cx-size,v-size/2,2*size,size,t,future?'future':'call');
   if(S>size*2+12){
    for(const side of [-1,1])for(let i=0;i<17;i++){
     const dx=(S/2-size)/2.4*(.52+.48*Math.cos(i*4.1+t/155));
     g.fillStyle=side>0?gold:aqua;
     g.fillRect(cx+side*(size+(S/2-size)/2)-dx,top+(i+1)*height/18,dx*2,2)
    }
   }
   if(page==='answer'){
    const scale=Math.min(4,height/37);
    g.save();g.translate(cx,end-6);g.scale(scale,scale);drawActor(g,'riven',0,0,'down',0,t);g.restore()
   }
  }else{
   const glow=g.createLinearGradient(l,top,l+S,end);
   glow.addColorStop(0,'#0c1d39');glow.addColorStop(.48,'#2a4686');glow.addColorStop(1,'#302056');
   g.fillStyle=glow;g.fillRect(l,top,S,height);
   for(let j=1;j<13;j++){
    g.fillStyle='#aad9ff14';g.fillRect(l+S*j/13,top,1,height);g.fillRect(l,top+height*j/13,S,1)
   }
  }
  if(page==='prints'){
   for(let i=0;i<3;i++){
    const u=l+S*(i+.5)/3;
    box(u-S*.145,top+5,S*.29,height-10,9,'#c3e7ff');
    for(let j=0;j<4;j++){
     const cx=u+(i===2?j%2?9:-9:0),cy=end-height*(.18+j*.21);
     if(i===0)disk(cx,cy,Math.min(8,height*.06),'#4475a9');
     if(i===1)for(const side of [-1,1])box(cx+side*8-2,cy-height*.11,4,height*.22,2,'#4475a9');
     if(i===2){const a=Math.min(6,height*.037);box(cx-a,cy-1.6*a,2*a,2.1*a,3,'#315082');box(cx-a,cy+a,2*a,a,1,'#315082')}
    }
   }
  }else{
   const stamp={cache:paintGhostCache,radio:paintGhostRadio,tracks:paintGhostPrints,tali:paintGhostFlare,wes:paintGhostFlare,box:paintGhostBox,open:(...a)=>paintGhostGate(...a,3),unmasked:paintGhostMask,tape:paintGhostTape,spring:paintGhostSpring}[page];
   if(stamp)sprite(stamp,['cache','tracks','box','tape'].includes(page)?10:15,40)
  }
  g.restore();
  }
  const lead=()=>action(roadGoal().title,next,true);
  switch(page){
   case 'call':
    head('ROUTE 06   /   DISTRESS CALL','The Ghost Transmission');
    lines('Riven’s voice cuts through the blizzard.','“If anyone can hear this… don’t follow the lights.”','“They’re leading us somewhere.”');
    action(d.beside?'Turn to Riven':'Find Riven',d.beside?()=>show('answer'):()=>go(riven.kind));break;
   case 'answer':
    head('AURORA SPINE   /   RIVEN','Two voices');
    lines('“That was my voice. But I’m right here.”','Riven shows you the battery in his pocket.','“The old rescue radio logs every call. Let’s go.”');
    lead();break;
   case 'radio':
    head('RESCUE LOG   /   TWO MISSING','A voice in the static');
    lines('“Tali and Wes. We lost the trail.”','“The blue lights keep moving. I’m on foot.”','Riven spots tracks south of the station.');
    lead();break;
   case 'prints':
    head('MELTWATER   /   TRAIL FORK','Which tracks are Tali’s?');
    lines(d.wrong<0?'Three trails cross the snow.':'That trail ends at a blue beacon.','Tali said she was travelling on foot.','Pick the tracks made by alternating boots.');
    choices(['Circles','Ski lines','Boots']);break;
   case 'tracks':
    head('MELTWATER   /   FOOTPRINTS','A second set of prints');
    lines('A pair of boots heads towards a red flare.','Beside them, tiny stars repeat in the ice.','Someone was following Tali.');
    lead();break;
   case 'tali':
    head('SLED CAMP   /   TALI SAFE','Four knocks');
    lines('“Wes is safe at the shelter up north.”','“Someone knocked FOUR times under the ice.”','Tali marks the shelter on your map.');
    lead();break;
   case 'wes':
    head('STAR POOL   /   WES SAFE','One knock');
    lines('“I heard ONE knock. Then the sky lit up.”','“A ship came down on the next ridge.”','Both safe. Ride the sled to collected stars.');
    lead();break;
   case 'box':
    head('FLIGHT LOG   /   LYRA’S SIGNATURE','Seven knocks');
    lines('The anchor left star prints in the ice.','Lyra’s signature. SEVEN knocks on the tape.','A cable runs from the wreck into the ice.');
    lead();break;
   case 'open':
    head('COMMUNICATIONS BUNKER   /   ENTRY','A light beneath the ice');
    lines('The door drops away. The blue beacons die.',s.step>7?'The stranger is gone.':'Someone in a white mask reaches for a tape.',s.step>7?'The archive still holds Lyra’s tape.':'The same tiny star is etched into the mask.');
    lead();break;
   case 'unmasked':
    head('BUNKER   /   SIGNAL RESTORED','The Seeker slips away');
    lines('“I was trying to stop you answering it.”','A service hatch slams shut behind them.','A tape spins inside the archive.');
    lead();break;
   case 'tape':
    head('CLASSIFIED   /   DR LYRA','Recording 06');
    lines('“I sent a signal across the ice.”','“It came back before I pressed send.”','Riven checks the timestamp on his distress call.');
    action('Compare timestamps',decode);break;
   case 'future':
    head('RIVEN   /   TIMESTAMP VERIFIED','Three days from now');
    lines('The distress call came from 72 hours ahead.','“We still have time,” Riven says.','Lyra’s final words crackle through. “Frostlock Pass.”');
    lead();break;
   case 'aftermath':
    head('AURORA SPINE   /   RIVEN','Seventy-two hours');
    lines('“You know what I can’t stop thinking about?”','“I said ‘us’ on that recording.”','“Who’s going to be with me in three days?”');
    action('Replay the call',call);break;
   case 'spring':
    head('STEAM SHELF   /   HOT SPRING','Shelter from the storm');
    lines('Warm water restores the whole team.','No field kit needed.','Come back whenever you need to rest.');
    action(previewMode?'Back':'Rest for free',previewMode?closePanel:()=>heal(true));break;
   case 'cache':
    head('ICE STAR   /   '+s.found.length+' OF 15',d.cache.name);
    lines('+1 field kit  ·  Heal from the Spine map.',s.found.length===15?'All fifteen ice stars recovered!':'Optional rivals reveal hidden stars.',s.step>=5?'Ride the sled back here from Stars.':s.step===4?'Talk to Wes to unlock the sled.':'Rescue both trainers and talk to Wes.');
    action('Keep exploring',closePanel);break
  }
 }
 function map(d){
  const p=state(),wins=roadWins(5),tab=d.tab||0,q=roadGoal(),wide=H<545&&W>495;
  const {x,y,w,h,b}=centered(wide?820:436,wide?490:720),l=x+14,S=w-28;
  text('Aurora Spine',l,y+26,22,cream,'left',900,w-175);
  button(x+w-150,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,maxH=wide?h-74:Math.max(64,h-370);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+52+(h-68-mh)/2:y+55;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+54:my+mh+12,dy=Math.min(65,(b-top-8)/(tab===2?6:7));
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
   hit(u-12,v-12,24,24,o.name,fn)
  }
  const group=d.group||0;
  const dispatch=()=>state().step===9?go(tape.kind):go(sites[state().step].kind);
  if(tab===0){
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(5));
   pin(spring,'+');
   for(const o of auroraTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/41);
    disk(u,v,k,'#102542',aqua,1.4);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-9,v-9,18,18,o.name,()=>go(o.kind))
   }
  }else if(tab===1){
   for(const a of rivals)pin(a,a.name.split(' ')[1][0],p.rivals.includes(a.key))
  }else if(tab===2){
   for(const o of caches)if(visible(o))pin(o,'?',found(o),()=>visit(o))
  }else{
   for(const [k,o] of sites.entries())if(k<=p.step&&k!==7)pin(o,k+1,k<p.step)
  }
  if(tab<2)for(const a of roadRivals())pin(a,a.n+1,wins>a.n);
  if(tab!==2&&investigating())pin(sites[p.step],'!');
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Trail','Rivals','Stars','Case'].forEach((s,j)=>button(left+j*(tw+6),top,tw,Math.min(44,dy-8),s,()=>{d.tab=j},j===tab?'sea':'subtle'));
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
   line(.22,wins+' / 5 rivals   ·   '+p.found.length+' / 15 ice stars   ·   '+(p.step>=4?2:0)+' / 2 safe');
   line(.61,p.step===9?'Lyra’s recording saved in Case.':'The Ghost Transmission',gold);
   pair(2,'High Array',()=>go('westRoad'));
   pair(3,'Frostlock Pass',()=>go('eastRoad'),wins===5?'subtle':'off');
   pair(4,'Chart scrap'+(progress.roads.notes.includes(5)?' ✓':''),()=>go('roadNote'));
   entry(5,spring,'Steam spring');
   pair(6,p.step===9?'Play tape':'Open case',()=>{if(p.step===9)dispatch();else d.tab=3},'sea');
   pair(7,'Heal · Kit ×'+kits(),()=>heal(),kits()&&!previewMode?'sea':'off');
   pair(8,'Wild tracks',()=>{
    const dist=o=>Math.hypot(o.x-player.x,o.y-player.y);
    go(auroraTracks.filter(o=>o.x<gate).sort((a,b)=>dist(a)-dist(b))[0].kind)
   },'sea');
   pair(9,p.step<5?'Ice stars':'Rescue sled',()=>{d.group=Math.floor((p.found.at(-1)||0)/3);d.tab=2})
  }else if(tab===1){
   roadRivals().forEach((a,i)=>entry(i*2,a,routeTrainer(5,i).name,wins>i));
   rivals.forEach((a,i)=>entry(i*2+1,a,a.name,p.rivals.includes(a.key)))
  }else if(tab===2){
   const a=rivals[group];
   line(.22,p.found.length+' / 15 ice stars   ·   '+(p.step>=5?'Sled ready':'Look for gold glints'));
   line(.61,p.rivals.includes(a.key)?'Locations revealed by '+a.name:'Beat '+a.name+' to reveal these three.',cream);
   for(let i=0;i<5;i++){
    const w=(width+6)/5;
    button(left+i*w,start+dy,w-6,dy-8,(3*i+1)+'–'+(3*i+3),()=>{d.group=i},i===group?'sea':'subtle')
   }
   for(const [k,o] of caches.slice(group*3,group*3+3).entries()){
    pair(k+4,(found(o)?'✓  ':visible(o)?'':'?  ')+o.name,()=>visit(o),!visible(o)||o.x>=gate?'off':found(o)?'sea':'subtle')
   }
   entry(7,a,a.name,p.rivals.includes(a.key))
  }else{
   line(.23,'The Ghost Transmission   ·   '+p.step+' / 9',gold);
   line(.63,p.step===9?'Call traced. Replay the archive below.':investigating()||wins===5?tasks[p.step]:'Next lead beyond the rival checkpoint.',cream);
   pair(2,'Riven’s call',call);
   for(const [k,label] of ['Station','Tracks','Tali','Wes','Wreck','Bunker'].entries()){
    const i=k+1;
    pair(3+k,(p.step>i?'✓  ':'')+label,()=>go(sites[i].kind),i>p.step||sites[i].x>=gate?'off':i===p.step?'sea':'subtle')
   }
   pair(9,p.step>=8?'Lyra’s tape':'Masked Seeker',dispatch,p.step>=7?'sea':'off')
  }
  button(left,b-8-dy,width,dy-8,q.title,()=>go(q.target))
 }

 return {caches,people,objects,portraits,setNames,goal,investigating,locked,redirect,open,call,weather,paint,label,meet,engage,decode,choose,heal,map,card}
})();
