'use strict';
// The nursery uses the district's escape flag. The travel posts, wind
// chimes and amber finds are optional, independent of the Verdant Sigil.
function hollowRecord(data,open=false){
 const keep=(list,values)=>Array.isArray(list)?values.filter(k=>list.includes(k)):[];
 const found=keep(data?.found,Array.from({length:open?12:10},(_,i)=>i));
 const trace=[1,2].includes(data?.trace)?data.trace:0;
 return {trace,water:trace===2&&data.water===true,chimes:data?.chimes===true,
  posts:keep(data?.posts,open?['wood','canopy','root']:['wood','canopy']),
  rivals:keep(data?.rivals,['tess','lev','uma','elio','nora',...(open?['aldan']:[])]),
  found,used:Number.isInteger(data?.used)?Math.min(found.length,Math.max(0,data.used)):0}
}
const hollow=(()=>{
 const state=()=>progress.wood.hollow;
 const safe=()=>previewMode||!progress.field||progress.field.cleared.includes(4);
 const water=()=>safe()||!!state()?.water;
 const kits=()=>state().found.length-state().used;
 const sound=id=>chartHost.coveSound?.(id);
 const rivals=[
  ['tess','Nursery Hand Tess','pippa','wood',12,48,'If you trample my lilies, you’re replanting them.','Try the bank beyond the lotus flowers.'],
  ['lev','Tracker Lev','rowan','wood',46,52,'Three sets of tracks. Guess who made them.','Try the north end of the glass gardens.'],
  ['uma','Herbalist Uma','eira','wood',74,14,'I have a remedy for every move you know.','Follow the mist north of the sluice.'],
  ['elio','Glider Elio','sora','canopy',40,20,'Catch me before the next gust!','Check the landing at the kite dock.'],
  ['nora','Bellmaker Nora','mira','canopy',26,39,'Our bells can carry a call to the forest floor.','Follow the high bridges to the chimes.'],
  ['aldan','Warden Aldan','anvil','root',29,14,'Every blow in here echoes twice. Ready?','Follow the blue water up to Moonwell.']
 ].map(([id,name,skin,area,x,y,line,hint])=>({kind:'hollow_'+id,name,id,skin,area,x,y,line,hint,hollow:true}));
 const keeper={kind:'nursery',name:'Gardener Linn',skin:'juno',x:55,y:28,area:'wood',hollow:true};
 const portraits=Object.fromEntries([...rivals,keeper].map(o=>[o.kind,o.skin]));
 const peopleByArea={
  wood:[...woodNPC,keeper,...rivals.slice(0,3)],
  canopy:[...treeNPC,...rivals.slice(3,5)],
  root:rivals.slice(5)
 };
 const people=()=>peopleByArea[scene];
 const item=(kind,name,area,x,y,action)=>({kind,name,area,x,y,action,hollow:true,type:'treasure'});
 const spring=item('dewPool','Lotus spring','wood',32,46,'Rest');
 const tag=item('seedBag','Seed sack','wood',61,32,'Inspect');
 const sluice=item('gardenGate','Sluice','wood',59,16,'Turn');
 const bells=item('windChimes','Wind chimes','canopy',54,34,'Play');
 const posts=[item('postWood','Hollow','wood',50,39,'Travel'),item('postCanopy','Highbough','canopy',40,32,'Travel'),item('postRoot','Rootheart','root',32,29,'Travel')];
 const post=()=>posts.find(p=>p.area===scene);
 const caches=[
  ['Lily Bank',6,57],['Reed Shrine',26,56],['Glass Gardens',50,45],['Amber Mill',74,55],['Silent Falls',55,9],['Sunspire',77,23],
  ['Observatory',42,9],['Kite Dock',59,21],['Chime Garden',54,42],['Nest House',8,41],['Moonwell',40,9],['Heartwood',12,31]
 ].map(([name,x,y],n)=>({...item('amber'+n,name,n<6?'wood':n<10?'canopy':'root',x,y,'Search'),n}));
 const nearby=()=>caches.filter(o=>o.area===scene);
 const has=o=>state().found.includes(o.n);
 function init(){
  progress.wood.hollow??=hollowRecord();
  for(const o of [...rivals,keeper])names[o.kind]=o.name
 }
 function items(){
  const list=[post(),...nearby().filter(o=>!has(o))];
  if(scene==='wood'){
   list.push(spring);
   if(!safe()){
    if(state().trace<2)list.push(tag);
    if(!water())list.push(sluice)
   }
  }else if(scene==='canopy')list.push(bells);
  return list
 }
 function emergency(){
  const f=progress.wood;
  return !safe()&&(f.rubbing&&!f.open||f.read&&!progress.roads.won.includes(4))
 }
 function goal(){
  if(!state().trace)return {target:keeper.kind,title:'Smoke at the nursery'};
  if(state().trace===1)return {target:tag.kind,title:'Inspect the seed sack'};
  if(!water())return {target:sluice.kind,title:'Open the sluice'};
  return {target:'escapee',title:'Lead Blazetail away'}
 }
 function warn(){
  const q=goal();
  talk(keeper.kind,[water()?'Water is on the way! Keep Blazetail busy while I move the seedlings.':'Smoke is pouring out of the nursery! We need water from the falls before anyone gets closer.'],q.title,()=>go(q.target))
 }
 function meet(o){
  if(!inWood()||!o.hollow||scene!==o.area)return;
  const s=state();
  if(o.kind===keeper.kind){
   if(safe())return talk(keeper.kind,['A green shoot came up through the ash this morning. Nora says her wind chimes can make the amber around its roots glow. Look for the chime garden in Highbough.'],'Climb to Highbough',()=>go('climb'));
   if(!s.trace){s.trace=1;remember(true)}
   if(s.trace===1)return talk(keeper.kind,['I scanned a sack of seeds and something tore straight through the label! Find the sack by the footbridge. There’s a watering chart sewn inside.'],'Inspect seed sack',()=>go(tag.kind));
   return warn()
  }
  if(o===tag){
   if(safe()||s.trace===2)return;
   if(!s.trace)return go(keeper.kind);
   s.trace=2;remember(true);sound('small');
   return openPanel('hollowCard',{page:'sack'})
  }
  if(o===sluice){
   if(water())return;
   if(s.trace!==2)return go(goal().target);
   return openPanel('hollowCard',{page:'sluice',beds:[0,0,0]})
  }
  if(o===bells)return openPanel('hollowCard',{page:'chimes',steps:0,started:now});
  if(o===spring)return openPanel('hollowCard',{page:'spring'});
  if(o===post()){
   if(!s.posts.includes(scene)){s.posts.push(scene);remember(true);sound('small')}
   return openPanel('hollowCard',{page:'post'})
  }
  const rival=rivals.find(a=>a.kind===o.kind&&a.area===scene);
  if(rival)return openPanel('hollowCard',{page:'rival',rival});
  if(!caches.includes(o)||has(o))return;
  s.found.push(o.n);remember(true);sound('glass');
  openPanel('hollowCard',{page:'amber',o});sayLive('Amber at '+o.name+'. A field kit added to the Forest map.')
 }
 const flow=[2,1,3],echo=[0,2,1,2,0];
 function tap(i){
  const d=modal;
  if(d?.type!=='hollowCard'||!Number.isInteger(i)||i<0||i>2)return;
  const s=state();
  if(d.page==='sluice'&&scene==='wood'&&s.trace===2&&!water()){
   d.beds[i]=(d.beds[i]+1)%4;sound('small');
   if(d.beds.every((v,n)=>v===flow[n])){
    s.water=true;remember(true);sound('glass');
    openPanel('hollowCard',{page:'flood'});sayLive('The water is running. Lead Blazetail out of the nursery.')
   }
  }
  if(d.page==='chimes'&&scene==='canopy'&&!s.chimes){
   if(echo[d.steps]!==i){d.steps=0;d.retry=true;d.started=now;return}
   d.steps++;sound('small');
   if(d.steps===echo.length){
    s.chimes=true;remember(true);sound('glass');sayLive('The chimes reveal buried amber on the Forest map.')
   }
  }
 }
 function challenge(){
  const a=modal?.rival;
  if(modal?.type!=='hollowCard'||modal.page!=='rival'||!rivals.includes(a)||scene!==a.area)return;
  storyEncounter('hollow:'+a.id,won=>{
   closePanel();
   if(!won)return toast(a.name+' is ready for a rematch.');
   const s=state();
   if(!s.rivals.includes(a.id)){s.rivals.push(a.id);remember(true)}
   openPanel('hollowCard',{page:'win',rival:a})
  })
 }
 function guardian(){
  if(scene==='root'&&progress.wood.open)openPanel('hollowCard',{page:'boss'})
 }
 function rescued(){
  sound('glass');openPanel('hollowClear',{started:now})
 }
 function finish(){
  if(modal?.type!=='hollowClear')return;
  closePanel();toast('Nursery safe  ·  Blazetail returned to the hills.')
 }
 function clearScene(d){
  const age=now-d.started,w=Math.min(368,W-24),y=H-90;
  box((W-w)/2,y,w,68,15,'#102f32ee','#83eebb',2);
  text(reduced||age>1550?'The last spark goes out!':'Water rushes through the beds…',W/2,y+22,18,gold,'center',850,w-22);
  text('Linn carries the seedlings to safety.',W/2,y+46,15,cream,'center',700,w-22);
  button(W-90,14,74,36,'Skip',finish,'subtle');
  if(age>(reduced?1600:3700))finish()
 }
 function heal(free=false){
  if(previewMode||!inWood()||(!free&&!kits()))return;
  if(free&&(scene!=='wood'||modal?.page!=='spring'||distance(player,spring)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'The spring restored your team.':'Restored  ·  '+kits()+' kits left')
 }
 function travel(p){
  if(!inWood()||!posts.includes(p)||p.area==='root'&&!progress.wood.open||!state().posts.includes(p.area))return;
  enterRegion(p.area,p.x,p.y,'down');remember(true);sound('small');toast('Moth post  ·  '+p.name)
 }
 function visit(o){
  if(!caches.includes(o)||o.area!==scene)return;
  if(!has(o)){if(state().chimes)go(o.kind);return}
  closePanel();
  if(state().rivals.length===6&&walkable(o.x,o.y)){
   place(scene,o.x,o.y,'down');remember(true);sound('small');toast('Moth flight  ·  '+o.name)
  }else walkTo(loc(o.x,o.y))
 }
 // Field sprites. The small glint becomes a moth beacon after the chime
 // puzzle, but buried amber can also be found just by walking the trails.
 function moth(c,x,y,t){
  const r=pencil(c),flap=2+Math.round(2*Math.sin(t/115));
  for(const side of [-1,1]){
   const u=side<0?x-4-flap:x+1;
   r(u,y-6,4+flap,5,'#452352');r(u+1,y-7,2+flap,4,'#ffc560');
   r(u+1,y-5,2+flap,4,'#ff895c');r(u+2,y-6,1+flap,1,'#ffffac');
   r(x+side*3-1,y-2,3,4,'#ea6a86');r(x+side*3-1,y-1,2,2,'#ffeb94');
   r(x+side*2,y-8,1,3,'#4b233a')
  }
  r(x-1,y-6,3,8,'#432342');r(x,y-5,1,5,'#fff4bc')
 }
 function amber(c,x,y,t){
  const r=pencil(c),f=t/630+x;
  r(x-8,y-2,17,4,'#141b3960');
  for(const j of [-1,1]){
   r(x+j*5-2,y-5,5,5,'#174642');r(x+j*5-1,y-5,4,2,'#ccdc66')
  }
  for(let j=0;j<14;j++){
   const n=Math.min(5,1+j,16-j);
   r(x-n,y-14+j,2*n+1,1,'#501d43');
   if(j>0&&j<13)r(x-n+1,y-14+j,2*n-1,1,j<5?'#ffe172':'#ea651f')
  }
  r(x-2,y-9,4,5,'#ffb52b');r(x-2,y-10,2,3,'#fffdd1');
  const u=x+Math.round(Math.sin(f)*4),a=1+Math.round(1.5+Math.sin(3*f));
  r(u-a,y-15,a*2+1,1,'#ffef96');r(u,y-15-a,1,2*a+1,'#fffde4')
 }
 function lantern(c,x,y,t,lit){
  const r=pencil(c),wood='#602d43',edge='#221f39';
  r(x-11,y-2,23,4,'#0b213870');r(x-4,y-24,9,25,edge);r(x-2,y-21,5,21,wood);
  r(x-2,y-20,2,18,'#d16c4f');r(x-10,y-24,21,17,edge);
  r(x-8,y-23,17,14,lit?'#ffa325':'#57405d');
  r(x-6,y-22,13,11,lit?'#ffea73':'#77608c');r(x-3,y-21,7,9,lit?'#fffec5':'#b2b2c0');
  for(let n=0;n<7;n++){
   const w=12-n;
   r(x-w,y-24-n,2*w+1,1,edge);r(x-w+2,y-25-n,2*w-3,1,n<3?'#36877b':'#84c768')
  }
  r(x-2,y-34,5,4,edge);r(x-1,y-35,3,3,gold);
  if(lit)moth(c,x+Math.round(Math.sin(t/650)*10),y-29+Math.round(Math.sin(t/270)*3),t)
 }
 function chimes(c,x,y,t){
  const r=pencil(c);
  for(const i of [-17,14]){r(x+i,y-33,5,34,'#382143');r(x+i+1,y-32,2,32,'#bf6c51')}
  r(x-21,y-37,44,6,'#281b33');r(x-20,y-36,42,3,'#ed9653');
  for(let j=0;j<3;j++){
   const u=x+(j-1)*10+Math.round(Math.sin(t/340+j)*1.5),h=[16,21,13][j];
   r(u,y-31,1,6,'#ffdf89');r(u-3,y-27,7,h,'#37234d');
   r(u-2,y-26,5,h-3,['#5ee3ed','#9ae652','#ffcc5b'][j]);r(u-1,y-25,1,h-6,cream);r(u-1,y-27+h,3,3,gold)
  }
 }
 function paint(c,t){
  if(scene==='wood')drawHollowLand(c,t);else drawBoughLand(c,t);
  const s=state(),p=post(),r=pencil(c);
  lantern(c,px(p.x),py(p.y),t,s.posts.includes(scene));
  for(const o of nearby()){
   const x=px(o.x),y=py(o.y);
   if(!has(o)){
    amber(c,x,y,t);
    if(s.chimes)moth(c,x,y-26+Math.round(Math.sin(t/300)*2),t)
   }else{
    r(x-6,y-1,13,3,'#11233588');r(x-1,y-5,3,6,'#618e47');r(x-4,y-5,4,3,'#bfed5a')
   }
  }
  if(scene==='canopy')chimes(c,px(bells.x),py(bells.y),t);
  if(scene!=='wood')return;
  if(!safe()&&s.trace<2)paintCutTag(c,px(tag.x),py(tag.y),t);
  const age=modal?.type==='hollowClear'&&!reduced?now-modal.started:Infinity;
  if(safe()&&age>2900)return;
  for(let j=0;j<17;j++){
   const x=px(72)+Math.round(Math.cos(j*3)*40),y=py(31)+Math.round(Math.sin(j*3)*15)+4;
   const a=t/215+j*3.7;
   if(!safe()||age<90*j){
    const h=(water()?8:14)+Math.round(5*Math.cos(a));
    for(let z=0;z<h;z++){
     const w=1+Math.floor(5*(1-z/h)),u=x+Math.round(3*Math.sin(a+z*.28));
     r(u-w,y-z,2*w+1,1,z<h*.35?'#fff67f':z<h*.70?'#ff9526':'#ed4435')
    }
    r(x+Math.round(3*Math.sin(a)),y-h-6,2,3,'#ffc54a')
   }else if(age<j*90+1340){
    const f=(age-j*90)/1340;
    r(x-7,y-3,14,3,'#74ecf0');r(x,y-Math.round(21*Math.sin(f*3)),3,4,'#d8fff6')
   }
  }
 }
 function label(o,at,active){
  if(o.n!=null&&!state().chimes)return false;
  const wolf=o.kind==='escapee',stop=posts.includes(o);
  const h=wolf?60:o===bells||stop?47:o.type==='person'?34:o===spring?55:29;
  const y=at.y-h*Z,x=clamp(at.x,62,W-62);
  const label=stop?'Moth post':o.name+(o.id&&state().rivals.includes(o.id)?' ✓':'');
  if(y>95&&y<H-86){
   sign(x,y,label,active);
   hit(x-56,y-17,112,34,label,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  const reach=(wolf?32:16)*Z;
  hit(at.x-reach,y+10,reach*2,h*Z,label,()=>walkTo(o,o));return true
 }
 function card(d){
  const {x,y,w,h,b,cx}=centered(438,495),small=h<398,S=w-32,l=x+16;
  const top=y+(small?62:80),base=b-(small?112:145),height=base-top,mid=(top+base)/2;
  const s=state(),t=reduced?0:now;
  function head(tag,title){
   closeButton(x+w-28,y+25);
   text(tag,l,y+21,12,gold,'left',850,S-38);
   text(title,cx,y+(small?44:53),small?19:24,cream,'center',900,S)
  }
  function foot(line,hint,label,fn,later=false){
   text(line,cx,base+(small?15:24),15,aqua,'center',800,S);
   text(hint,cx,base+(small?38:50),14,cream,'center',700,S);
   const gap=later?S*.29:0,by=b-(small?55:63),bh=small?40:46;
   if(later)button(l,by,gap-8,bh,'Later',closePanel,'subtle');
   button(l+gap,by,S-gap,bh,label,fn)
  }
  if(d.rival){
   const a=d.rival,plan=chartHost.plan('hollow:'+a.id),won=d.page==='win';
   head('FOREST RIVALS   /   '+s.rivals.length+' OF 6',a.name+(won?' defeated':''));
   const u=(S+6)/3;
   plan.names.forEach((name,i)=>{
    const left=l+i*u;
    box(left,top,u-6,height,10,ink,won?aqua:border);
    drawImageFit(name,left+3,top+7,u-12,height-39);
    text(name,left+(u-6)/2,base-16,13,cream,'center',850,u-11)
   });
   if(won)foot(s.rivals.length===6?'Moth flights unlocked at all finds.':'“You’ve earned a clue.”',a.hint,'Continue exploring',closePanel);
   else foot('“'+a.line+'”','Optional match  ·  Three opponents',(s.rivals.includes(a.id)?'Rematch ':'Challenge ')+a.name.split(' ').at(-1),challenge,true);
   return
  }
  const boss=d.page==='boss',puzzle=d.page==='sluice',wind=d.page==='chimes',sack=d.page==='sack';
  const blue=puzzle||sack||d.page==='flood'||d.page==='spring';
  box(l,top,S,height,13,'#152336',blue?'#67caca':'#95be74',2);
  g.save();g.beginPath();g.roundRect(l,top,S,height,13);g.clip();
  const glow=g.createRadialGradient(cx,mid+height*.35,2,cx,mid+height*.35,Math.max(S*.63,height));
  glow.addColorStop(0,blue?'#44bdc3':'#a6ca55');
  glow.addColorStop(.45,blue?'#156485':'#23674d');glow.addColorStop(1,'#101c37');
  g.fillStyle=glow;g.fillRect(l,top,S,height);
  for(let j=0;j<46;j++){
   const x=l+7+j*53%(S-14),y=base-((t/47+j*17)%height);
   g.fillStyle=j%3?'#c5ed9555':'#fff293b0';g.fillRect(x,y,2+j%3,2)
  }
  const sprite=(fn,h,offset,max=5)=>{
   const k=Math.min(max,(height-16)/h,S/55);
   g.save();g.translate(cx,mid+k*offset);g.scale(k,k);g.imageSmoothingEnabled=false;fn(g,0,0,t);g.restore()
  };
  const glyphs=['dew','fern','sun'],col=(S+7)/3;
  if(boss)drawImageFit('Oaklord',l+9,top+5,S-18,height-9);
  else if(puzzle||sack){
   for(let j=0;j<3;j++){
    const x=l+col*(j+.5)-3.5,w=Math.min(76,col-18),level=sack?flow[j]:d.beds[j],matched=level===flow[j];
    const cap=height*.52,h=cap/3,low=base-height*.16;
    woodMark(glyphs[j],x,top+height*.16,Math.min(23,height*.106));
    box(x-w/2,low-cap,w,cap,6,'#0f283d',matched?aqua:cream,2);
    for(let m=0;m<level;m++)box(x-w/2+4,low-(m+1)*h+3,w-8,h-5,3,matched?'#32dac5':'#47a9eb');
    const target=low-h*flow[j];
    g.fillStyle=gold;g.fillRect(x-w/2-5,target-1,w+10,3);
    text(level+' / '+flow[j],x,base-height*.075,Math.min(height*.1,16),cream,'center',850)
   }
  }else if(wind&&!s.chimes){
   const size=Math.min(S/13,height*.115,25),hint=reduced||d.retry;
   text('E C H O',cx,top+height*.14,12,gold,'center',800);
   for(let j=0;j<echo.length;j++){
    const x=cx+(j-2)*size*2.42,v=top+height*.4,focus=j===d.steps;
    disk(x,v,size*1.07,j<d.steps?'#148570':'#12293f',focus?gold:border,focus?3:1);
    woodMark(glyphs[echo[j]],x,v,size*.78)
   }
   for(let i=0;i<3;i++){
    const x=l+col*(i+.5)-3.5,v=top+height*.78;
    const bright=hint&&echo[d.steps]===i;
    disk(x,v,size*1.36,'#132d43',bright?gold:aqua,bright?3:1);
    woodMark(glyphs[i],x,v,size);
    hit(x-col*.41,v-height*.16,col*.82,height*.32,'Chime '+(i+1),()=>tap(i))
   }
  }else if(d.o)sprite(amber,21,8,8);
  else if(d.page==='post')sprite((...a)=>lantern(...a,true),40,17);
  else if(wind)sprite(chimes,44,18);
  else{
   for(let j=0;j<4;j++){
    const w=Math.min(S*.44,height*.74)*(1-.13*j);
    g.beginPath();g.ellipse(cx,mid+height*.14,w,w*.33,0,0,Math.PI*2);
    g.fillStyle=['#152e41','#89c960','#155c7c','#4be4d3'][j];g.fill()
   }
   woodMark('bloom',cx,mid+Math.sin(t/390)*3,Math.min(45,height*.225))
  }
  g.restore();
  if(boss){
   const again=progress.wood.sigil;
   head(again?'VERDANT SIGIL   /   REMATCH':'ROOTHEART   /   GUARDIAN','Oaklord');
   foot('Guard Root Bind to draw strength from the roots.','Piercing attacks cut the bind. Expect faster strikes below half HP.',again?'Rematch':'Battle Oaklord',()=>lineup('oak'),true)
  }else if(sack){
   head('NURSERY   /   TORN BARCODE','A watering chart');
   foot('A tuft of red fur. Blazetail came from this sack!','Two units for Dew, one for Fern, three for Sun.','Go to the sluice',()=>go(sluice.kind))
  }else if(puzzle||wind&&!s.chimes){
   head(puzzle?'SILENT FALLS   /   SLUICE':'HIGHBOUGH   /   WIND CHIMES',puzzle?'Water the seed beds':'Answer the forest');
   text(puzzle?'Fill each channel to the gold line.':d.retry?'Try again from the first symbol.':'Play the symbols from left to right.',cx,base+(small?15:24),15,aqua,'center',800,S);
   text(puzzle?'Tap to add one unit. A full channel resets.':'The chimes will reveal hidden amber.',cx,base+(small?38:50),14,cream,'center',650,S);
   for(let j=0;j<3;j++)button(l+col*j,b-(small?55:63),col-7,small?40:46,['Dew','Fern','Sun'][j],()=>tap(j),puzzle&&d.beds[j]===flow[j]?'sea':'gold')
  }else if(d.page==='flood'){
   head('NURSERY   /   SLUICE OPEN','The stream turns east');
   foot('The water will keep the flames from spreading.','Lure Blazetail away while Linn saves the seedlings.','Find Blazetail',()=>go('escapee'))
  }else if(wind){
   head('HIGHBOUGH   /   WIND CHIMES','Amber sight');
   foot('Moths gather above buried amber.','Choose any find on this floor to walk there.','See finds',()=>openPanel('map',{tab:2}))
  }else if(d.page==='spring'){
   head('LOTUS MARSH   /   SPRING','Water lilies');
   foot('Rest by the lilies to restore your team.','No field kit needed.',previewMode?'Back':'Rest for free',previewMode?closePanel:()=>heal(true))
  }else if(d.page==='post'){
   head('MOTH POST   /   '+s.posts.length+' OF 3',post().name);
   foot(s.posts.length===1?'This lantern is lit. Light a second to travel.':'The moths can take you to any lit lantern.','One post on each floor. Find them on the Forest map.','See posts',()=>openPanel('map',{tab:3}))
  }else if(d.o){
   head('AMBER   /   '+s.found.length+' OF 12',d.o.name);
   foot(s.found.length===12?'All twelve pieces of amber!  +1 field kit':'+1 amber and a field kit',s.rivals.length===6?'You can fly back to this find from the map.':'Use field kits on the Forest map to heal your team.','Keep exploring',closePanel)
  }
 }
 function map(d){
  const s=state(),tab=d.tab||0,q=objective(),wide=H<545&&W>495;
  const {x,y,w,h,b}=centered(wide?820:436,wide?490:736),l=x+14,S=w-28;
  const title=scene==='root'?'Rootheart':scene==='canopy'?'Highbough':'Verdant Hollow';
  text(title,l,y+26,22,cream,'left',900,w-174);
  button(x+w-150,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,maxH=wide?h-78:Math.max(67,h-385);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+52+(h-68-mh)/2:y+55;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+54:my+mh+12,dy=Math.min(65,(b-top-8)/6),tw=(width-18)/4,half=(width-7)/2;
  box(mx-2,my-2,mw+4,mh+4,11,'#183b41','#86c46d',1.6);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
  g.drawImage(world.cv,mx,my,mw,mh);
  hit(mx,my,mw,mh,'Walk here',(a,z)=>{
   closePanel();walkTo(loc(Math.floor((a-mx)*world.W/mw),Math.floor((z-my)*world.H/mh)))
  });
  function pin(o,mark,done=false,fn=()=>go(o.kind)){
   if(!o)return;
   const [u,v]=point(o),focus=o.kind===q.target,r=Math.min(focus?12:10,mw/24);
   disk(u,v,r,focus?gold:done?aqua:cream,ink,2);
   text(done?'✓':mark,u,v,r*1.23,ink,'center',900);
   hit(u-12,v-12,24,24,o.name||o.kind,fn)
  }
  const route=scene==='wood'?[['terra','Terra'],['climb','Highbough'],['seal','Root seal'],['grove','Rootheart'],['trail','Fernway'],[safe()?'dewPool':goal().target,safe()?'Lotus spring':'Nursery rescue']]:
   scene==='canopy'?[['ivy','Ivy'],['lookout','Lookout'],['seedKeeper','Seed keeper'],['rivenTree','Spar with Riven'],['windChimes','Wind chimes'],['lower','Forest floor']]:
   [['oak','Oaklord'],['rootExit','Forest floor']];
  const here=rivals.filter(a=>a.area===scene),finds=nearby();
  const lit=p=>s.posts.includes(p.area);
  if(tab===1)here.forEach(a=>pin(a,a.name.split(' ').at(-1)[0],s.rivals.includes(a.id)));
  else if(tab===2){for(const o of finds)if(s.chimes||has(o))pin(o,'?',has(o),()=>visit(o))}
  else if(tab===3)pin(post(),'M',lit(post()));
  else{
   for(const [key,title] of route)if(key!==q.target)pin(objectFor(key),title[0]);
   if(scene==='wood')runes.forEach(k=>{if(q.target!==k)pin(objectFor(k),glyphs[k][0],progress.wood.runes.includes(k))});
   pin(objectFor(q.target),'!')
  }
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Trail','Rivals','Finds','Posts'].forEach((a,j)=>button(left+j*(tw+6),top,tw,Math.min(44,dy-8),a,()=>{d.tab=j},j===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-8,label,fn,style)
  }
  const line=(n,a,col=aqua)=>text(a,mid,start+n*dy,14,col,'center',750,width-5);
  if(tab===1){
   line(.2,s.rivals.length+' / 6 forest rivals defeated');
   line(.61,s.rivals.length===6?'Moth flights unlocked at every find.':'Beat all six to fly to discovered amber.',cream);
   here.forEach((a,i)=>pair(i+2,a.name,()=>go(a.kind),s.rivals.includes(a.id)?'sea':'subtle'));
   if(scene!=='wood')pair(5,'Forest floor',()=>go(scene==='root'?'rootExit':'lower'));
   line(3.4,'Hollow  ×3    Highbough  ×2    Rootheart  ×1',dim)
  }else if(tab===2){
   line(.2,s.found.length+' / 12 amber   ·   '+finds.filter(has).length+' / '+finds.length+' here');
   line(.61,s.chimes?'Amber sight  ·  Tap a find to visit.':'Look for gold glints. Try the Highbough chimes.',cream);
   for(const [i,o] of finds.entries())pair(i+2,(has(o)||s.chimes?'':'?  ')+o.name,()=>visit(o),has(o)?'sea':s.chimes?'subtle':'off');
   if(scene==='canopy')button(left,start+3*dy,width,dy-8,'Wind chimes',()=>go(bells.kind),'sea')
  }else if(tab===3){
   line(.2,s.posts.length+' / 3 moth posts lit');
   line(.61,'Tap a lit post to travel between floors.',cream);
   posts.forEach((p,j)=>pair(j+2,p.name,()=>travel(p),lit(p)?'sea':'off'));
   pair(5,lit(post())?'Visit post':'Light this post',()=>go(post().kind),'gold');
   button(left,start+3*dy,width,dy-8,'Heal · Kit ×'+kits(),()=>heal(),kits()&&!previewMode?'sea':'off')
  }else{
   line(.21,s.rivals.length+' / 6 rivals   ·   '+s.found.length+' / 12 amber   ·   '+kits()+' kits');
   line(.61,scene==='wood'&&!safe()?'Blazetail is loose near the nursery!':'Heal or travel from the Posts tab.',gold);
   for(const [i,[key,label]] of route.entries()){
    pair(i+2,label,()=>go(key),!objectFor(key)||key==='grove'&&!progress.wood.open?'off':q.target===key?'sea':'subtle')
   }
  }
  button(left,b-8-dy,width,dy-8,q.title,()=>go(q.target))
 }
 return {init,portraits,people,items,safe,water,emergency,goal,warn,meet,tap,rescued,challenge,guardian,heal,paint,label,card,map,finish,clearScene}
})();
