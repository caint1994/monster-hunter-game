'use strict';
// The Unsent Letter. Five pieces of a single crossing, recovered along
// the banks of the Wellspring before opening the original mirror shrines.
const springTracks=[[12,31],[56,31],[16,44],[57,44],[15,61],[57,62],[12,67],[55,67],[10,85],[52,85],[13,90],[54,90],[13,99],[55,98],[13,111],[54,111],[11,115],[55,115],[13,133],[54,134],[28,146],[39,146]].map(([x,y],n)=>({x,y,kind:'springWild'+n,type:'person',wildPier:true,name:'Wild tracks',action:'Search'}));
const springLetters=(()=>{
 const state=()=>progress.origin;
 const here=()=>scene==='wellspring'&&state().arrived;
 const sound=id=>chartHost.coveSound?.(id);
 const districts=['Moonbridge','Letter Basin','Sea Glass','Singing Reeds','Old Quay','Lantern Reach'];
 const site=(kind,name,x,y,w,h,action,n)=>({kind,name,x,y,w,h,action,n,letterSite:true,type:'site'});
 const stops=[
  ['Post Office',29,64,142,123],['Glassworks',13,84,198,141],['Reed Choir',55,84,184,142],
  ['Old Quay',34,113,173,103],['Waiting Ferry',34,144,253,154]
 ].map(([name,x,y,w,h],n)=>site('letterStop'+n,name,x,y,w,h,'Inspect',n));
 // The call swaps Glassworks and Reed Choir in the story, but their board IDs stay fixed.
 const boards={letterStop1:3,letterStop2:4,letterStop3:5,letterStop4:6};
 const inns=[[41,46],[55,60],[8,93],[60,93],[25,120],[40,151]]
  .map(([x,y],n)=>site('landing'+n,districts[n],x,y,82,86,'Rest',n));
 // district, trainer, first stamp, second stamp
 const points=[
  [0,6,31,5,29,14,34],[0,62,31,63,29,55,34],[0,13,45,6,47,13,41],[0,55,47,62,47,55,41],
  [1,11,63,5,61,15,68],[1,42,67,24,70,44,62],[1,58,67,51,64,63,58],
  [2,6,87,6,81,20,92],[2,19,86,20,80,12,96],[3,48,89,48,81,55,95],[3,61,86,63,81,57,89],
  [4,32,95,29,87,39,91],[4,10,110,5,106,14,115],[4,57,111,54,108,63,115],
  [5,13,136,8,131,17,139],[5,56,136,51,130,61,138]
 ];
 const rivals=[
  ["suki", "Keeper Suki", "mira", "Each shrine has a different reflection."],
  ["jem", "Diver Jem", "sailor", "The west bank shows up on my right."],
  ["enid", "Poet Enid", "pippa", "Tonight the ink flows backwards."],
  ["teo", "Scout Teo", "rowan", "The little one has two shadows."],
  ["remi", "Paddler Remi", "sora", "I saw a red sail under the pier."],
  ["bea", "Postie Bea", "mira", "This letter is a minute early."],
  ["kip", "Sorter Kip", "anvil", "The postmark says tomorrow."],
  ["faye", "Glazier Faye", "juno", "Watch what the moonlight reveals."],
  ["otso", "Polisher Otso", "flint", "One small print on a pane of glass."],
  ["lark", "Piper Lark", "nova", "Try whistling through a hollow reed."],
  ["dara", "Singer Dara", "pippa", "Listen between the notes."],
  ["bo", "Locksmith Bo", "anvil", "Two turns to lower the water."],
  ["oona", "Keeper Oona", "mira", "A bell rang under the cobbles."],
  ["seth", "Rigger Seth", "sailor", "I tied the knots on that cradle."],
  ["june", "Pilot June", "sora", "One lamp was left burning for us."],
  ["ash", "Mate Ash", "flint", "The captain always counted twice."]
 ].map(([key,name,skin,line],i)=>{
  const [zone,x,y]=points[i];
  return {kind:'spring_'+key,letterSite:true,key,name,skin,line,zone,x,y,action:'Battle'}
 });
 const stamps=[
  'Moon Moth','Gold Leaf','East Wind','Lilypad','Hush Lily','Lacewing','Feather','Rain Drop',
  'Red Sail','Swan','Ink Bottle','Paper Crane','Wax Seal','Moon Post','Prism','Koi',
  'Spyglass','Silver Flute','Reed Wren','Piper','Chime','Nightjar','Anchor','Starfish',
  'Chain Link','Mooring','Cradle','Red Thread','Sunrise','Last Ticket','Pawprint','Homecoming'
 ].map((name,n)=>{
  const i=n>>1,j=n%2?5:3;
  return {...site('stamp'+n,name,points[i][j],points[i][j+1],20,22,'Collect',n),type:'treasure',guide:rivals[i]}
 });
 const won=o=>state().rivals.includes(o.key),found=o=>state().stamps.includes(o.n);
 const known=o=>found(o)||won(o.guide),kits=()=>state().stamps.length-state().used+postKits(state().mail);
 const unlocked=o=>state().landings.includes(o.n);
 const order=()=>sentHome()?[0,1,2,3,4]:[0,2,1,3,4];
 const index=o=>order().indexOf(o.n);
 const clear=o=>index(o)<state().letters;
 const next=()=>{
  const n=order()[state().letters];
  return {target:stops[n].kind,title:['Open the letter','Align the glass','Play the reeds','Drain the quay','Light the ferry'][n]}
 };
 function restore(s,v){
  if(s.met){
   if(v.letterVersion==null&&s.lit.length)s.letters=5;
   else if(Number.isInteger(v.letters)&&v.letters>=0&&v.letters<=5)s.letters=v.letters
  }
  if(Array.isArray(v.rivals))s.rivals=rivals.filter(a=>v.rivals.includes(a.key)).map(a=>a.key);
  if(Array.isArray(v.stamps))s.stamps=stamps.filter(o=>v.stamps.includes(o.n)).map(o=>o.n);
  if(Array.isArray(v.landings))s.landings=inns.filter(o=>o.n===0||v.landings.includes(o.n)).map(o=>o.n);
  if(Number.isInteger(v.used))s.used=clamp(v.used,0,s.stamps.length)
 }
 let named=false;
 function people(){
  if(!named){for(const a of rivals)names[a.kind]=a.name;named=true}
  return rivals
 }
 const items=()=>[...stops,...inns,...stamps.filter(o=>!found(o))];
 const show=(page,n,data={})=>openPanel('letterCard',{page,n,started:now,home:sentHome(),...data});
 const log=(tab=3,more={})=>openPanel('map',{tab,...more});
 const follow=()=>go(objective().target);
 function collect(o){
  const s=state();s.letters++;
  if(!s.landings.includes(o.n+1))s.landings.push(o.n+1)
 }
 function puzzle(o,replay=false){
  if(!replay)remember(true);
  const board=boards[o.kind];
  if(board===undefined)return show('puzzle',o.n,{replay,notes:[],last:-1,miss:false});
  if(replay)return petalPuzzles.practice(board);
  return petalChallenge(board,()=>{
   if(!here()||!state().met||index(o)!==state().letters)return;
   collect(o);sound('glass');entry(o.n)
  })
 }
 const entry=(n,replay=false)=>show('entry',n,{replay,done:true,lights:[true,true,true],level:2,seats:[true,false,true]});
 function meet(o){
  if(!here()||!o)return;
  const rival=rivals.find(a=>a.kind===o.kind);
  if(rival)return show('duel',-1,{rival});
  if(inns.includes(o)){
   if(!unlocked(o)){state().landings.push(o.n);remember(true)}
   return show('rest',6,{halt:o})
  }
  if(stops.includes(o)){
   if(!state().met||index(o)>state().letters)return springGuide(sentHome()?'lyra':'riven',
    state().met?'I can still see a trail of red thread on the water. Follow it to the missing part of the letter.':'Come to the north bank first. A letter just washed up.');
   return clear(o)?entry(o.n,true):puzzle(o)
  }
  if(stamps[o.n]!==o||found(o))return;
  state().stamps.push(o.n);remember(true);sound('glass');show('stamp',7,{stamp:o});
  sayLive(o.name+' stamp and field kit collected.')
 }
 const sequence=d=>d.home?[0,1,2]:[2,1,0];
 function choose(i){
  const d=modal;
  if(!here()||d?.type!=='letterCard'||d.page!=='puzzle'||!Number.isInteger(i)||i<0||i>2)return;
  const o=stops[d.n];
  if(o!==stops[0]||!state().met||(d.replay?!clear(o):index(o)!==state().letters))return;
  d.last=i;d.moved=now;d.miss=false;sound('small');
  const seq=sequence(d);
  if(seq[d.notes.length]!==i){d.notes=[];d.miss=true;return}
  d.notes.push(i);
  if(d.notes.length<seq.length)return;
  if(!d.replay){collect(o);remember(true)}
  sound('glass');entry(d.n,d.replay)
 }
 function engage(){
  const a=modal?.rival;
  if(!here()||modal?.type!=='letterCard'||modal.page!=='duel'||!rivals.includes(a))return;
  storyEncounter('spring:'+a.key,win=>{
   closePanel();
   if(!win)return regroup(a.zone);
   if(!won(a)){state().rivals.push(a.key);remember(true)}
   show('win',-1,{rival:a})
  })
 }
 function regroup(zone=0){
  if(previewMode)return toast('Practice over. Try again when ready.');
  show('regroup',6,{zone})
 }
 function heal(free=false){
  if(!inOrigin()||previewMode||!free&&kits()<1)return;
  if(free&&!(scene==='sourcehall'||here()&&modal?.page==='rest'&&inns.includes(modal.halt)&&distance(player,modal.halt)<=1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Could not heal. Try again.');
  if(!free){
   const s=state();
   if(s.used<s.stamps.length)s.used++;else s.mail.used++;
   remember(true)
  }
  towns.refreshAfterBattle();toast(free?'Team restored':'Team restored  ·  Kits left '+kits())
 }
 function travel(n,returnToShrines=false){
  const o=inns[n];
  if(!here()||!o)return;
  if(!unlocked(o)||!walkable(o.x,o.y+1))return go(o.kind);
  if(City3.active()&&!reduced&&distance(player,o)>3)return openPanel('springRide',{target:o,x:player.x,z:player.y,returnToShrines,started:now});
  land(o,returnToShrines)
 }
 function land(o,returnToShrines){
  if(!here()||!inns.includes(o)||!unlocked(o)||!walkable(o.x,o.y+1))return;
  closePanel();place(scene,o.x,o.y+1,'up');City3.springLanding();remember(true);sound('glass');
  if(returnToShrines)return follow();
  show('rest',6,{halt:o})
 }
 function paint(c,time){
  const r=pencil(c),t=reduced?0:time;
  for(const o of stamps){
   if(found(o))continue;
   const x=px(o.x),y=py(o.y)-5+Math.round(2*Math.sin(t/420+o.n));
   if(x<cameraX-16||x>cameraX+surface.width+16||y<cameraY-20||y>cameraY+surface.height+34)continue;
   const near=known(o)||distance(player,o)<=4;
   if(near){
    r(x-6,y-12,13,14,'#443156');r(x-5,y-11,11,12,'#fff5c3');r(x-4,y-10,9,10,'#e79b46');
    for(let k=-1;k<=1;k++)r(x-1+k*3,y-8+Math.abs(k),2,2,'#733455');
    r(x-2,y-5,5,3,'#733455');r(x-1,y-6,3,2,'#733455')
   }
   const a=near?y-16:y,m=Math.round(2+Math.cos(t/230+o.n));
   r(x-m,a,2*m+1,1,'#aaffff');r(x,a-m,1,2*m+1,cream)
  }
 }
 function label(o,at,active){
  const cache=!!o.guide;
  if(cache&&!known(o)&&distance(player,o)>4)return true;
  const done=o.key?won(o):stops.includes(o)?clear(o):!cache&&unlocked(o);
  const height=(o.key?33:cache?22:o.h+9)*Z,y=at.y-height;
  const title=inns.includes(o)?'⚓  '+o.name:o.name;
  if(y>102&&y<H-94&&at.x>10&&at.x<W-10){
   const x=clamp(at.x,66,W-66);
   sign(x,y,title+(done?' ✓':''),active);
   hit(x-58,y-17,116,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-20)
  }else if(active&&at.y>104&&at.y<H-96)drawPointer(at.x,at.y-19);
  if(cache)hit(at.x-22,at.y-34,44,44,o.name,()=>walkTo(o,o));
  return true
 }
 function card(d){
  const s=state(),home=d.home,stage=stops[d.n];
  const view=City3.active()&&!d.replay&&['puzzle','entry','rest'].includes(d.page),vw=Math.min(W-18,468);
  const {x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(448,474),l=x+15,S=w-30,thin=h<427;
  const top=y+(thin?56:73),by=b-(thin?53:65),bh=thin?39:47;
  const dy=thin?19:23,base=by-dy*4-8,high=base-top-5,t=reduced?0:Math.max(0,now-d.started);
  if(view){
   box(x,y,w,top-y,15,'#15183bf5','#ffadc6',1.5);
   box(x,base-3,w,b-base+3,15,'#15183bf5','#ffadc6',1.5)
  }
  function head(title,tag){
   text(tag,l,y+20,12,gold,'left',850,S-39);closeButton(x+w-26,y+23);
   text(title,cx,y+(thin?41:49),thin?18:23,cream,'center',900,S-8)
  }
  function art(title,tag){
   head(title,tag);
   if(view||high<8)return;
   g.save();g.beginPath();g.roundRect(l,top,S,high,10);g.clip();
   drawLetterArt(g,l,top,S,high,d,t);g.restore()
  }
  function lines(...copy){
   copy.forEach((line,i)=>text(line,cx,base+dy*(i+.5),i?14:15,i===0?aqua:i===3?gold:cream,'center',i?650:850,S))
  }
  function action(title,fn,back='Explore',other=closePanel){
   const gap=back?S*.33:0;
   if(back)button(l,by,gap-7,bh,back,other,'subtle');
   button(l+gap,by,S-gap,bh,title,fn)
  }
  if(d.rival){
   const a=d.rival,win=d.page==='win',plan=chartHost.plan('spring:'+a.key);
   head(a.name+(win?' defeated':''),'SPRING RIVALS   /   '+s.rivals.length+' OF 16');
   plan.names.forEach((name,i)=>{
    const width=(S-12)/3,u=l+i*(width+6);
    box(u,top,width,high,9,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,width-6,Math.max(1,high-32));
    text(name,u+width/2,base-20,13,cream,'center',800,width-9)
   });
   lines(a.line,win?'Two stamps marked on your Spring map.':won(a)?'You’ve marked both stamps.':'Win to mark two hidden stamps.',
    win?'Each stamp comes with a field kit.':'Your squad keeps its remaining HP.',
    previewMode?'Practice only  ·  No EXP':win?districts[a.zone]:'Optional battle  ·  Squad EXP');
   if(win)action('Show stamps',()=>log(2,{group:rivals.indexOf(a)}));
   else action(won(a)?'Rematch':'Challenge '+a.name,engage,'Later');
   return
  }
  if(d.page==='puzzle'||d.page==='entry'){
   art(stage.name,(d.replay?'REPLAY':'THE UNSENT LETTER')+'   /   '+(index(stage)+1)+' OF 5');
   if(d.page==='entry'){
    lines(...[
     [home?'Lyra warms the seal with her torch.':'Riven holds the seal over a lantern.',
      'A thread slips out of the fold.','“Grandad used to mend my scarf with this.','Why would he write to a paper boat?”'],
     ['Three beams meet on the photograph.','Two brass rings on the ferry rail.','The missing rope is tied to a cradle.','A tiny claw grips the last red strand.'],
     ['The reeds give the ferryman a voice.','“I heard you the first time, little one.','You can save your breath. Just give me','three knocks when you’re ready.”'],
     ['The clock has stopped at 11:59.','A boy is untying his scarf on the pier.',
      home?'Lyra lifts the glass. “Is that Riven?”':'Riven touches the knot at his neck.',
      home?'“It’s me. I wrote the note in the lily.”':'“I wrote that note. I gave him my seat.”'],
     ['One seat left. The ink finally dries.','“Dear Riven, I’ll go back for him.','Keep the scarf. He can borrow mine.”','Signed, Grandad. Three lamps light up north.']
    ][d.n]);
    if(d.replay)action('Replay puzzle',()=>puzzle(stage,true),'Log',()=>log());
    else if(d.n===4)action('Sail to the shrines',()=>travel(0,true));
    else action(objective().title,follow);
    return
   }
   const keys=['Bow','Seal','Stern'],score=sequence(d);
   const taps=d.miss?'Try again  ·  '+keys[score[0]]+' first':score.map((n,j)=>j<d.notes.length?'✓':keys[n]).join('   ›   ');
   lines('The red envelope is sewn shut.','Unpick the thread from one end.',
    home?'Start at the bow and work back.':'Start at the stern and work forward.',taps);
   const cw=(S+6)/3;
   keys.forEach((key,i)=>button(l+i*cw,by,cw-6,bh,key,()=>choose(i),'subtle'));
   return
  }
  if(d.page==='regroup'){
   const hall=scene==='sourcehall';
   art(hall?'The mirror settles':'A place to rest','THE WELLSPRING   /   REGROUP');
   lines(hall?'Solar Echo  ·  Quick Jab':'The landing keeper waves you in.',
    hall?'Moonwake  ·  Guard, then attack.':'Rest before you try again.',
    'The last checkpoint is safe.','Field kits left  ·  '+kits());
   action(hall?'Rest for free':unlocked(inns[d.zone])?'Ride to landing':'Walk to landing',()=>hall?heal(true):travel(d.zone),'Map',()=>log(4))
  }else if(d.page==='rest'){
   art(d.halt.name,'LANDINGS   /   '+s.landings.length+' OF 6');
   lines('You can sail back here at any time.','Open Travel on the Spring map.','Restore your whole squad for free.','Field kits left  ·  '+kits());
   action(previewMode?'Explore':'Rest for free',previewMode?closePanel:()=>heal(true),'Travel',()=>log(4))
  }else if(d.page==='stamp'){
   art(d.stamp.name,'GOLD STAMP   /   '+s.stamps.length+' OF 32');
   lines('+1 field kit for your team','Use it anywhere on the Spring map.','Rivals can mark more stamps for you.',
    s.stamps.length===32?'A final envelope slips out of the album.':'Collect all 32 for the last photograph.');
   if(s.stamps.length===32)action('See the photograph',()=>show('secret',5));
   else action('Keep exploring',closePanel,'')
  }else if(d.page==='secret'){
   art('The last photograph','GOLD STAMPS   /   COMPLETE');
   lines('On the back, in a child’s handwriting,','“Grandad, look how he holds your hand.','That’s how I knew he’d be all right.”','A little pawprint covers the date.');
   action('Back to stamps',()=>log(2),'')
  }
 }
 function map(d){
  const s=state(),hall=scene==='sourcehall',q=objective(),wide=W>=510&&H<550;
  const {x,y,w,h,b}=centered(wide?864:456,wide?512:768),l=x+13,S=w-26;
  const tab=hall?0:d.tab||0;
  text(areaNames[scene],l,y+25,20,cream,'left',900,w-165);
  button(x+w-145,y+9,91,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  const mapWidth=wide?S*.43:S,mapHeight=wide?h-70:Math.max(0,h-396);
  const left=wide?l+mapWidth+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+50:y+50+mapHeight,dy=Math.min(65,(b-top-6)/6),half=(width-7)/2,tw=(width-16)/5;
  const pair=(i,title,fn,style='subtle')=>button(left+i%2*(half+7),top+(1+Math.floor(i/2))*dy,half,dy-7,title,fn,style);
  const line=(n,str,col=aqua)=>text(str,mid,top+(1+n)*dy,14,col,'center',750,width);
  const group=d.group??Math.max(0,rivals.findIndex(a=>!won(a)));
  const all=objects(),get=k=>all.find(o=>o.kind===k);
  const places=hall?['sourceExit','keeperLight']:['ascentGate',...(!previewMode&&s.bridge?['postBox']:[]),'springLyra','springRiven','westMirror','eastMirror','northMirror','sourceGate',
   'moonstone','petal','clinic','supplies','residentA','residentB','escapee',...stops.map(o=>o.kind)];
  const stopsHere=places.map(get).filter(Boolean),pages=Math.ceil(stopsHere.length/8);
  const nearby=stopsHere.findIndex(o=>o.kind===q.target);
  const page=(d.list??Math.max(0,Math.floor(nearby/8)))%pages;
  const shown=stopsHere.slice(page*8,page*8+8),crewPage=d.side||0,crew=rivals.slice(crewPage*6,crewPage*6+6);
  const pairStamps=stamps.slice(group*2,group*2+2);
  const book=order().map(i=>stops[i]);
  // Zoom to the visible list, rather than shrinking the long lake into a thin strip.
  const pins=[shown,crew,[rivals[group],...pairStamps.filter(known)],book,inns][tab];
  function visit(o){
   if(o.guide&&found(o)){closePanel();walkTo(o);return}
   if(inns.includes(o))return travel(o.n);
   if(stops.includes(o)&&tab===3&&clear(o))return entry(o.n,true);
   go(o.kind)
  }
  if(mapHeight>40){
   const low=Math.min(...pins.map(o=>o.y)),high=Math.max(...pins.map(o=>o.y));
   const rows=hall&&s.bridge?Math.max(33,world.H):world.H;
   const range=Math.min(rows,Math.max(high-low+15,world.W*(mapHeight-10)/mapWidth));
   const start=clamp((high+low+1-range)/2,0,rows-range);
   const scale=Math.min(mapWidth/world.W,(mapHeight-10)/range);
   const mw=world.W*scale,mh=range*scale,mx=l+(mapWidth-mw)/2,my=y+50+(mapHeight-10-mh)/2;
   const point=o=>[mx+(o.x+.5)*scale,my+(o.y-start+.5)*scale];
   box(mx-2,my-2,mw+4,mh+4,11,'#16384a','#87dbd5',1.5);
   g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
   const visibleRows=Math.min(range,world.H-start);
   if(hall&&s.bridge){g.fillStyle='#17294c';g.fillRect(mx,my,mw,mh)}
   if(visibleRows>0)g.drawImage(world.cv,0,start*16,world.W*16,visibleRows*16,mx,my,mw,visibleRows*scale);
   if(s.bridge){
    const deck=(x,z,w,h)=>{
     const [u,v]=point({x,y:z});
     g.fillStyle='#ebbc64';g.fillRect(u-scale*.5,v-scale*.5,w*scale,h*scale);
     g.fillStyle='#aae4f0';g.fillRect(u-scale*.25,v-scale*.25,(w-.5)*scale,(h-.5)*scale)
    };
    if(hall)deck(12,22,3,11);
    else{
     deck(29,10,11,4);deck(33,9,3,11);if(s.done)deck(62,31,7,3);
     for(const o of [...postCrew,postBox])disk(...point(o),Math.max(1.4,scale*.65),o===postBox?gold:'#c45262',ink,1)
    }
   }
   hit(mx,my,mw,mh,'Walk here',(a,z)=>{
    closePanel();walkTo(loc(Math.floor((a-mx)/scale),Math.floor(start+(z-my)/scale)))
   });
   if(tab===0&&!hall)for(const o of springTracks){
    const [u,v]=point(o),r=Math.min(6,scale*1.45);
    if(v<my+4||v>my+mh-4)continue;
    disk(u,v,r,'#18264b',aqua,1);disk(u,v+r*.24,r*.39,aqua);
    for(let j=-1;j<=1;j++)disk(u+j*r*.48,v-r*(j?.29:.52),r*.17,aqua);
    hit(u-8,v-8,16,16,'Wild tracks',()=>go(o.kind))
   }
   pins.forEach((o,i)=>{
    const [u,v]=point(o),r=Math.min(10,scale*2.2),done=o.key?won(o):o.guide?found(o):inns.includes(o)?unlocked(o):stops.includes(o)&&clear(o);
    disk(u,v,r,q.target===o.kind?gold:done?aqua:cream,ink,1.6);
    text(done?'✓':o.guide?'?':i+1,u,v,r*1.3,ink,'center',900);
    hit(u-10,v-10,20,20,o.name||names[o.kind],()=>visit(o))
   });
   const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore()
  }
  if(hall){
   text('Source Hall   /   '+(s.won?'The mirror pool':'Solmystra’s trial'),mid,top+dy*.43,17,gold,'center',800,width);
   line(.2,s.won?'Tideclaw waits by the glass.':'Solar Echo  ·  Tactics → Quick Jab');
   line(.65,s.won?'Listen for the fourth knock.':'Moonwake  ·  Guard, then strike.',cream);
   pair(2,q.title,follow,'gold');
   if(s.done)pair(3,'Review sky key',()=>go('keeperLight'));
   else pair(3,'Leave hall',()=>go('sourceExit'));
   pair(4,'Rest for free',()=>heal(true),previewMode?'off':'sea');
   pair(5,'Spring map',()=>guideSpring(()=>log(0)));
   if(!previewMode)pair(6,'Moonbridge Post',()=>towns.post(),'sea');
   return
  }
  ['Places','Rivals','Finds','Log','Travel'].forEach((name,i)=>button(left+i*(tw+4),top,tw,dy-7,name,()=>{d.tab=i},i===tab?'sea':'subtle'));
  if(tab===0){
   shown.forEach((o,i)=>pair(i,(i+1)+'  '+(o.name||names[o.kind]),()=>visit(o),q.target===o.kind?'sea':'subtle'));
   pair(8,'Places  '+(page+1)+'/'+pages+'  ›',()=>{d.list=(page+1)%pages},'gold')
  }else if(tab===1){
   line(.21,s.rivals.length+' / 16 rivals   ·   '+s.stamps.length+' / 32 stamps');
   line(.61,'Each win reveals two stamps.',cream);
   crew.forEach((o,i)=>pair(i+2,(won(o)?'✓  ':(i+1)+'  ')+o.name,()=>visit(o),won(o)?'subtle':'sea'));
   pair(8,'Rivals  '+(crewPage+1)+'/3  ›',()=>{d.side=(crewPage+1)%3},'gold')
  }else if(tab===2){
   const a=rivals[group];
   line(.19,s.stamps.length+' / 32 stamps   ·   '+districts[a.zone]);
   line(.61,won(a)?'Marked by '+a.name:'Beat '+a.name+' to mark this pair.',cream);
   pair(2,'‹  Previous',()=>{d.group=(group+15)%16});pair(3,'Next  '+(group+1)+'/16  ›',()=>{d.group=(group+1)%16});
   pairStamps.forEach((o,i)=>pair(4+i,(found(o)?'✓  ':'')+(known(o)?o.name:'Hidden '+(o.n+1)),()=>visit(o),!known(o)?'off':found(o)?'sea':'subtle'));
   pair(6,a.name,()=>visit(a),'sea');pair(7,'Local landing',()=>travel(a.zone));
   pair(8,s.stamps.length===32?'Last photograph':'Photo  '+s.stamps.length+'/32',()=>show('secret',5),s.stamps.length===32?'gold':'off')
  }else if(tab===3){
   line(.19,'The Unsent Letter   ·   '+s.letters+' / 5',gold);
   line(.61,'Replay a memory or follow the next clue.',cream);
   book.forEach((o,i)=>pair(i+2,(clear(o)?'▷  ':(i+1)+'  ')+o.name,()=>visit(o),clear(o)?'subtle':q.target===o.kind?'sea':'off'));
   pair(7,'Journal',()=>openPanel('menu'));pair(8,q.title,follow,'gold')
  }else{
   line(.2,s.landings.length+' / 6 landings   ·   Free healing');
   line(.61,'Walk to a new stop or ride to a known one.',cream);
   inns.forEach((o,i)=>pair(2+i,(unlocked(o)?'Ride · ':'Walk · ')+o.name,()=>travel(i),unlocked(o)?'sea':'subtle'));
   pair(8,q.title,follow,'gold')
  }
  if(s.bridge&&!previewMode&&(tab===3||tab===4))pair(9,'Moonbridge Post',()=>towns.post(),'sea');
  else if(tab===0)pair(9,'Wild tracks',()=>go(springTracks.reduce((a,o)=>distance(player,o)<distance(player,a)?o:a).kind),'sea');
  else pair(9,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
 }
 return {people,items,restore,next,meet,choose,engage,heal,regroup,paint,label,card,map,travel,land,stamps,known}
})();
