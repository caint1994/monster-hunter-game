'use strict';
// Keep the original escape, power and lens flags authoritative. Only
// restore discoveries on floors accessible to this journey.
function arrayRecord(data,grid=false,peak=false){
 const keep=(list,keys)=>Array.isArray(list)?keys.filter(k=>list.includes(k)):[];
 const floors=['spire','grid','summit'].slice(0,peak?3:grid?2:1);
 const trace=[1,2].includes(data?.trace)?data.trace:0;
 const breakers=trace===2?keep(data.breakers,[0,1]):[];
 const found=keep(data?.found,Array.from({length:peak?15:grid?11:6},(_,i)=>i));
 return {trace,breakers,isolated:breakers.length===2,lit:keep(data?.lit,floors),posts:keep(data?.posts,floors),
  rivals:keep(data?.rivals,['nia','otto','lux','din','tesla','ren','asha'].slice(0,peak?7:grid?5:3)),
  found,used:Number.isInteger(data?.used)?Math.min(found.length,Math.max(0,data.used)):0}
}
const spire=(()=>{
 const state=()=>progress.storm.array;
 const safe=()=>previewMode||!progress.field||progress.field.cleared.includes(5);
 const isolated=()=>safe()||state().isolated;
 const kits=()=>state().found.length-state().used;
 const lit=()=>state().lit.includes(scene);
 const sound=id=>chartHost.coveSound?.(id);
 const titles={spire:'Stormspire',grid:'Power Station',summit:'High Array'};
 const rivals=[
  ['nia','Gardener Nia','pippa','spire',15,49,'Rain makes my team faster. How about yours?','Follow the water to the south end of the gardens.'],
  ['otto','Tram Guard Otto','flint','spire',49,55,'Three stops. No getting off early!','I saw a flash behind the depot.'],
  ['lux','Beacon Keeper Lux','nova','spire',73,16,'You can see my beacon from Frostlock.','Try the far east end of Aurora Walk.'],
  ['din','Mechanic Din','rowan','grid',46,16,'Listen to the dynamo. Hear the third beat?','The old loft is just north of here.'],
  ['tesla','Welder Tesla','anvil','grid',26,42,'Visors down. This could get bright.','Check the pipes at the bottom of the pump room.'],
  ['ren','Stargazer Ren','eira','summit',27,13,'Last one to see a shooting star goes first.','Have a look behind the telescope.'],
  ['asha','Pilot Asha','sora','summit',37,32,'Up here the wind can turn in a heartbeat.','Listen for a bell on the lowest platform.']
 ].map(([id,name,skin,area,x,y,line,hint])=>({kind:'spire_'+id,name,id,skin,area,x,y,line,hint,spire:true}));
 const chief={kind:'lineChief',name:'Repair Chief Rae',skin:'mira',x:52,y:29,area:'spire',spire:true};
 const portraits=Object.fromEntries([...rivals,chief].map(o=>[o.kind,o.skin]));
 const folk={spire:[...skyFolk,chief,...rivals.slice(0,3)],grid:rivals.slice(3,5),summit:rivals.slice(5)};
 const people=()=>folk[scene];
 const item=(kind,name,area,x,y,action)=>({kind,name,area,x,y,action,spire:true,type:'treasure'});
 const tag=item('coilBox','Torn barcode','spire',57,34,'Inspect');
 const breakers=[item('northCut','North breaker','spire',64,24,'Trip'),item('southCut','South breaker','spire',64,41,'Trip')];
 const coil=item('healCoil','Recovery coil','grid',48,44,'Rest');
 const posts=Object.keys(titles).map((area,i)=>item('skyPad',titles[area],area,...[[47,41],[40,33],[24,24]][i],'Travel'));
 const aerials=Object.keys(titles).map((area,i)=>item('aerial','Aerial',area,...[[57,14],[59,26],[42,12]][i],'Tune'));
 const post=()=>posts.find(p=>p.area===scene);
 const aerial=()=>aerials.find(p=>p.area===scene);
 const caches=[
  ['Rain Gardens',6,58],['Night Market',30,60],['Tram Depot',44,48],['Beacon Point',55,8],['Aurora Walk',79,24],['Cloud Docks',78,56],
  ['Cooling Pond',8,43],['Fuse Loft',39,8],['Dynamo Hall',60,11],['Coal Lift',62,44],['Pump Room',34,48],
  ['Moon Platform',8,34],['Telescope',32,7],['Aurora Arch',46,22],['Sky Bell',24,37]
 ].map(([name,x,y],n)=>({...item('shard'+n,name,n<6?'spire':n<11?'grid':'summit',x,y,'Search'),n}));
 const nearby=()=>caches.filter(o=>o.area===scene);
 const has=o=>state().found.includes(o.n);
 function init(){
  progress.storm.array??=arrayRecord();
  for(const o of [...rivals,chief])names[o.kind]=o.name
 }
 function items(){
  const list=[post(),aerial(),...nearby().filter(o=>!has(o))];
  if(scene==='grid')list.push(coil);
  if(scene==='spire'&&!safe()){
   if(state().trace<2)list.push(tag);
   list.push(...breakers.filter((o,i)=>!state().breakers.includes(i)))
  }
  return list
 }
 function emergency(){
  const s=progress.storm;
  return !safe()&&(s.rods.length===1||s.reply&&!progress.roads.won.includes(5))
 }
 function goal(){
  if(!state().trace)return {target:chief.kind,title:'Sparks at the depot'};
  if(state().trace===1)return {target:tag.kind,title:'Inspect the torn label'};
  if(!isolated()){
   const o=breakers.find((_,i)=>!state().breakers.includes(i));
   return {target:o.kind,title:'Trip the '+o.name.toLowerCase()}
  }
  return {target:'escapee',title:'Rescue Gearmantis'}
 }
 function warn(){
  const q=goal();
  talk(chief.kind,[isolated()?'The coils are cold. Draw Gearmantis out before it cuts another cable!':'Stay back! The depot coils are live. Charging another rod could pull Gearmantis right into the magnets.'],q.title,()=>go(q.target))
 }
 const signals={spire:[2,3,1],grid:[3,1,2],summit:[3,2,3]};
 function meet(o){
  if(!onMountain()||!o.spire||scene!==o.area)return;
  const s=state();
  if(o.kind===chief.kind){
   if(safe())return talk(chief.kind,['Gearmantis flew straight over the docks. It left pieces of storm glass all over the ridge. Tune the aerials to pick up their signals.'],'Find the aerial',()=>go('aerial'));
   if(!s.trace){s.trace=1;remember(true)}
   if(s.trace===1)return talk(chief.kind,['I scanned a crate of spare parts. A pair of metal claws sliced right through the barcode!','Gearmantis is caught between two live coils. Check what’s left of the label. It should tell us which lines to cut.'],'Inspect barcode',()=>go(tag.kind));
   return warn()
  }
  if(o===tag){
   if(safe()||s.trace===2)return;
   if(!s.trace)return go(chief.kind);
   s.trace=2;remember(true);sound('small');
   return openPanel('spireCard',{page:'tag'})
  }
  if(breakers.includes(o)){
   const i=breakers.indexOf(o);
   if(safe()||s.breakers.includes(i))return;
   if(s.trace!==2)return go(goal().target);
   // Either breaker can be reached first. The final cut isolates both coils.
   const trip=()=>{
    s.breakers.push(i);s.isolated=s.breakers.length===2;sound(s.isolated?'glass':'small');
    openPanel('spireCard',{page:'breaker',o})
   };
   if(s.breakers.length===1)return voltageChallenge(4,trip);
   trip();remember(true);return
  }
  if(o===aerial())return openPanel('spireCard',{page:'aerial',dial:[1,1,1]});
  if(o===coil)return openPanel('spireCard',{page:'coil'});
  if(o===post()){
   if(!s.posts.includes(scene)){s.posts.push(scene);remember(true);sound('small')}
   return openPanel('spireCard',{page:'post'})
  }
  const rival=rivals.find(a=>a.kind===o.kind&&a.area===scene);
  if(rival)return openPanel('spireCard',{page:'rival',rival});
  if(!caches.includes(o)||has(o))return;
  s.found.push(o.n);remember(true);sound('glass');
  openPanel('spireCard',{page:'shard',o});sayLive('Storm shard at '+o.name+'. A field kit added to the Storm map.')
 }
 function tap(i){
  const d=modal;
  if(d?.type!=='spireCard'||d.page!=='aerial'||!Number.isInteger(i)||i<0||i>2||lit())return;
  d.dial[i]=d.dial[i]%3+1;sound('small');
  if(signals[scene].every((n,j)=>d.dial[j]===n)){
   state().lit.push(scene);remember(true);sound('glass');
   sayLive('Signal locked. Shards revealed on the Storm map.')
  }
 }
 function challenge(){
  const a=modal?.rival;
  if(modal?.type!=='spireCard'||modal.page!=='rival'||!rivals.includes(a)||scene!==a.area)return;
  storyEncounter('spire:'+a.id,won=>{
   closePanel();
   if(!won)return toast(a.name+' is ready for a rematch.');
   const s=state();
   if(!s.rivals.includes(a.id)){s.rivals.push(a.id);remember(true)}
   openPanel('spireCard',{page:'win',rival:a})
  })
 }
 function guardian(){
  if(scene==='summit'&&progress.storm.power)openPanel('spireCard',{page:'boss',started:now})
 }
 function rescued(){
  sound('glass');openPanel('spireClear',{started:now})
 }
 function finish(){
  if(modal?.type!=='spireClear')return;
  closePanel();toast('Depot safe  ·  Gearmantis has flown free.')
 }
 function clearScene(d){
  const age=now-d.started,w=Math.min(368,W-24),y=H-90;
  box((W-w)/2,y,w,68,15,'#101e39ee',aqua,2);
  text(reduced||age>1500?'Gearmantis takes flight!':'The claws let go…',W/2,y+22,18,gold,'center',850,w-22);
  text('Rae waves from the depot. The line is clear.',W/2,y+46,15,cream,'center',700,w-22);
  button(W-90,14,74,36,'Skip',finish,'subtle');
  if(age>(reduced?1600:3650))finish()
 }
 function heal(free=false){
  if(previewMode||!onMountain()||(!free&&!kits()))return;
  if(free&&(scene!=='grid'||modal?.page!=='coil'||distance(player,coil)>1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'The coil restored your team.':'Restored  ·  '+kits()+(kits()===1?' kit left':' kits left'))
 }
 function travel(p){
  if(!onMountain()||!posts.includes(p)||p.area==='summit'&&!progress.storm.power||p.area==='grid'&&progress.storm.rods.length!==2||!state().posts.includes(p.area))return;
  enterRegion(p.area,p.x,p.y,'down');remember(true);sound('small');toast('Sky pad  ·  '+p.name)
 }
 function visit(o){
  if(!caches.includes(o)||o.area!==scene)return;
  if(!has(o)){if(lit())go(o.kind);return}
  closePanel();
  if(state().lit.length===3&&walkable(o.x,o.y)){
   place(scene,o.x,o.y,'down');remember(true);sound('small');toast('Glide  ·  '+o.name)
  }else walkTo(loc(o.x,o.y))
 }
 // Field details use the same 16px grid as the rest of the ridge.
 function shard(c,x,y,t){
  const r=pencil(c),u=y-11+Math.round(Math.sin(t/330+x)*1.5);
  r(x-6,y-1,13,3,'#18255380');
  for(let i=-9;i<=9;i++){
   const w=Math.min(6,Math.floor((9-Math.abs(i))*.85));
   r(x-w,u+i,2*w+1,1,'#22144f');
   if(w>0)r(x-w+1,u+i,2*w-1,1,i<-2?'#bcacff':i>3?'#6939a1':'#9363fb');
   if(w>2)r(x-w+1,u+i,1,1,'#88ffff')
  }
  r(x,u-6,3,3,gold);r(x-2,u-3,4,3,gold);r(x-3,u,7,2,'#fffba3');
  r(x,u+2,2,2,gold);r(x-1,u+4,2,2,gold);
  const f=Math.round(Math.sin(t/230+x)+2);
  r(x+6-f,u-6,2*f+1,1,'#ffffbf');r(x+6,u-6-f,1,2*f+1,'#ffffbf')
 }
 function mast(c,x,y,t,tuned=false){
  const r=pencil(c),light=tuned?aqua:gold;
  r(x-14,y-2,29,5,'#13193677');r(x-10,y-6,21,7,ink);r(x-8,y-5,17,2,'#9faccc');
  r(x-3,y-20,7,16,ink);r(x-1,y-20,3,16,'#869db7');
  for(let i=-11;i<=11;i++){
   const dy=y-15-Math.floor(i*i/13)+Math.floor(i/2);
   r(x+i,dy,1,5,ink);r(x+i,dy,1,3,i>2?'#6899c0':'#cfedff');r(x+i,dy-1,1,1,light)
  }
  for(let i=0;i<11;i++)r(x+Math.floor(i/2),y-15-i,2,2,ink);
  r(x+3,y-28,6,5,ink);r(x+4,y-27,4,3,light);
  for(let j=0;j<2;j++)for(let i=0;i<9;i++){
   const a=-1.85+.157*i,d=6+j*4+Math.floor(t/320)%3;
   r(x+6+Math.round(Math.cos(a)*d),y-26+Math.round(Math.sin(a)*d),2,2,light)
  }
 }
 function pad(c,x,y,t,active=false){
  const r=pencil(c),col=active?aqua:gold;
  for(let j=-6;j<=6;j++){
   const w=16-Math.max(0,Math.abs(j)-2)*2;
   r(x-w,y+j,2*w,5,ink);r(x-w+2,y+j-1,2*w-4,1,Math.abs(j)>4?col:'#41547c')
  }
  for(const a of [-1,1]){
   r(x+a*13-2,y-15,5,15,ink);r(x+a*13-1,y-14,3,10,col);r(x+a*13-2,y-17,5,3,'#eefaff');
   for(let i=0;i<7;i++)for(let j=0;j<2;j++)r(x+i*a-1,y+Math.floor(i*.7)-5-j*7-Math.floor(t/105)%7,3,3,col)
  }
 }
 function device(c,x,y,t,off=false,heal=false){
  const r=pencil(c),accent=heal?aqua:off?'#91bbc8':'#ff7259';
  r(x-12,y-1,25,3,'#1b1a3b88');r(x-10,y-23,21,24,ink);
  r(x-8,y-21,17,21,'#45638b');r(x-8,y-21,17,3,accent);
  r(x-6,y-16,13,13,ink);
  if(heal){
   r(x-1,y-15,3,11,accent);r(x-5,y-11,11,3,accent);
   for(let j=0;j<8;j++)r(x-10+j*3,y-25-((t/91+j*3)%11|0),2,2,'#adfffe')
  }else{
   r(x-2,y-15,5,11,'#849db9');r(x-5,y-(off?8:15),11,4,accent);
   r(x-4,y-(off?8:15),9,1,'#fff5bf')
  }
 }
 function beast(c,a,t){
  c.save();c.translate(a.x,a.y);c.scale(1.75,1.75);
  drawGearmantis(c,0,0,'left',0,t);c.restore()
 }
 function paint(c,t){
  if(scene==='spire')drawSpireLand(c,t);else drawArrayLand(c,t);
  const s=state(),p=post(),a=aerial(),r=pencil(c);
  pad(c,px(p.x),py(p.y),t,s.posts.includes(scene));
  mast(c,px(a.x),py(a.y),t,lit());
  for(const o of nearby()){
   const x=px(o.x),y=py(o.y);
   if(has(o)){r(x-4,y-2,9,3,ink);r(x-2,y-3,5,2,aqua)}
   else if(lit()||distance(player,o)<5)shard(c,x,y,t);
   else{
    const n=1+Math.round(Math.sin(t/222+x)+1);
    r(x-n,y-5,2*n+1,1,gold);r(x,y-5-n,1,2*n+1,'#fffbbb')
   }
  }
  if(scene==='grid')device(c,px(coil.x),py(coil.y),t,false,true);
  if(scene!=='spire')return;
  breakers.forEach((o,i)=>device(c,px(o.x),py(o.y),t,safe()||s.breakers.includes(i)));
  if(!safe()&&s.trace<2)paintCutTag(c,px(tag.x),py(tag.y),t);
  const x=px(72),y=py(32);
  if(safe()){
   if(modal?.type==='spireClear'&&!reduced){
    const f=Math.min(1,(now-modal.started)/2700);
    beast(c,{x:x+Math.round(144*f*f),y:y-Math.round(200*f*f)},t);
    for(let i=0;i<22;i++)r(x+Math.round(53*Math.sin(i*7)*f),y-4-Math.round((45+i*5)*f),2,3,aqua)
   }
   return
  }
  for(const side of [-1,1]){
   const u=x+side*34;
   r(u-3,y-28,7,28,ink);
   for(let j=0;j<4;j++)r(u-5,y-26+j*5,11,3,isolated()?'#809dc7':gold);
   if(isolated())continue;
   for(let i=0;i<33;i++){
    const dy=Math.round(4*Math.sin(i*.75+t/94)+3*Math.cos(i*1.6)-Math.sin(i*.1)*25);
    r(u-i*side,y-28+dy,2,5,'#68b7ff');r(u-i*side,y-27+dy,1,3,'#fbf8b7')
   }
   for(let i=0;i<12;i++)r(u-2*side*i,y+3,2,3,i%4<2?ink:gold)
  }
 }
 function label(o,at,active){
  if(o.n!=null&&!lit())return false;
  const escape=o.kind==='escapee',stop=posts.includes(o);
  const h=escape?63:o===aerial()?46:stop?32:o.type==='person'?34:31;
  const y=at.y-h*Z,x=clamp(at.x,62,W-62);
  const label=stop?'Sky pad':o.name+(o.id&&state().rivals.includes(o.id)?' ✓':'');
  if(y>95&&y<H-86){
   sign(x,y,label,active);hit(x-56,y-17,112,34,label,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  const reach=(escape?32:16)*Z;
  hit(at.x-reach,y+10,reach*2,h*Z,label,()=>walkTo(o,o));return true
 }
 function card(d){
  if(d.page==='boss'&&City3.active()){
   const w=Math.min(W-24,414),cx=W/2,l=cx-w/2,h=H<420?102:117;
   box(cx-128,12,256,52,16,'#121d40ed','#90eaff',1.5);
   text(progress.storm.reply?'STORM LENS   /   REMATCH':'HIGH ARRAY   /   GUARDIAN',cx,28,11,gold,'center',850,235);
   text('Thundoraptor',cx,47,21,cream,'center',900,235);
   box(l,H-h-11,w,h,16,'#121b3eed','#ffcd48',1.5);
   text('Guard Sky Dive for +25 Signal. Strike next turn!',cx,H-h+7,14,aqua,'center',820,w-16);
   text('Below half HP it dives more often.',cx,H-h+26,14,cream,'center',680,w-16);
   button(l+9,H-h+36,w*.26,h-55,'Later',closePanel,'subtle');
   button(l+16+w*.26,H-h+36,w*.74-25,h-55,progress.storm.reply?'Rematch':'Battle Thundoraptor',()=>lineup('raptor'));
   return
  }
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
   const a=d.rival,plan=chartHost.plan('spire:'+a.id),won=d.page==='win';
   head('STORM RIVALS   /   '+s.rivals.length+' OF 7',a.name+(won?' defeated':''));
   const u=(S+6)/3;
   plan.names.forEach((name,i)=>{
    const left=l+i*u;
    box(left,top,u-6,height,10,ink,won?aqua:border);
    const cx=left+(u-6)/2,space=height>162?47:7;
    if(height>162){
     disk(cx,top+27,14,won?aqua:gold,ink,2);
     text(won?'✓':String(i+1),cx,top+27,15,ink,'center',900)
    }
    const imgH=Math.min(u-11,height-32-space);
    drawImageFit(name,left+3,top+space+(height-32-space-imgH)/2,u-12,imgH);
    text(name,left+(u-6)/2,base-16,13,cream,'center',850,u-11)
   });
   if(won)foot(s.rivals.length===7?'You beat all seven storm rivals!':'“You’ve earned a clue.”',a.hint,'Continue exploring',closePanel);
   else foot('“'+a.line+'”','Optional match  ·  Three opponents',(s.rivals.includes(a.id)?'Rematch ':'Challenge ')+a.name.split(' ').at(-1),challenge,true);
   return
  }
  const boss=d.page==='boss',tuning=d.page==='aerial'&&!lit();
  box(l,top,S,height,13,'#0d1733',aqua,2);
  g.save();g.beginPath();g.roundRect(l,top,S,height,13);g.clip();
  const glow=g.createRadialGradient(cx,mid+height*.35,2,cx,mid+height*.35,Math.max(S*.63,height));
  glow.addColorStop(0,boss?'#bd7648':'#2284af');glow.addColorStop(.55,'#333882');glow.addColorStop(1,'#0b1832');
  g.fillStyle=glow;g.fillRect(l,top,S,height);
  for(let j=0;j<37;j++){
   const x=l+7+j*53%(S-14),y=base-((t/47+j*17)%height);
   g.fillStyle=j%3?'#c5edff55':'#fff293b0';g.fillRect(x,y,2+j%3,2)
  }
  const sprite=(fn,h,offset,max=5)=>{
   const k=Math.min(max,(height-16)/h,S/55);
   g.save();g.translate(cx,mid+k*offset);g.scale(k,k);g.imageSmoothingEnabled=false;fn(g,0,0,t);g.restore()
  };
  const col=(S+7)/3;
  if(boss){
   for(let i=0;i<10;i++){
    const a=i*Math.PI/5+t/4300;
    skyBolt(cx+Math.cos(a)*S*.4,mid+Math.sin(a)*height*.39,height*.055,i%2?gold:aqua)
   }
   drawImageFit('Thundoraptor',l+9,top+5,S-18,height-9)
  }else if(tuning){
   const target=signals[scene];
   g.fillStyle='#091c37cc';g.fillRect(l,top,S,height);
   for(let j=1;j<12;j++){g.fillStyle='#9adfff28';g.fillRect(l+j*S/12,top,1,height);g.fillRect(l,top+j*height/12,S,1)}
   function wave([cycles,gain,shift],color){
    g.beginPath();
    for(let i=0;i<=S;i++){
     const a=Math.PI*2*(i*cycles/S+(shift-1)/3),v=mid+height*(.09*gain*Math.sin(a)-.065);
     g.lineTo(l+i,v)
    }
    g.strokeStyle=color;g.lineWidth=3;g.stroke()
   }
   wave(d.dial,aqua);g.setLineDash([7,5]);wave(target,gold);
   for(let j=0;j<3;j++)text(d.dial[j]+' / '+target[j],l+col*(j+.5)-3.5,base-height*.12,17,d.dial[j]===target[j]?aqua:gold,'center',850)
  }else if(d.page==='shard')sprite(shard,25,10,8);
  else if(d.page==='post')sprite((...a)=>pad(...a,true),29,10);
  else if(d.page==='aerial')sprite((...a)=>mast(...a,true),46,18);
  else if(d.page==='coil')sprite((...a)=>device(...a,false,true),40,17);
  else if(d.page==='tag')sprite(paintCutTag,31,12);
  else{
   for(let i=0;i<2;i++){
    const u=cx+(i-.5)*S*.44,k=Math.min(4,S/70,height/46);
    g.save();g.translate(u,mid+6*k);g.scale(k,k);device(g,0,0,t,s.breakers.includes(i));g.restore();
    text(i?'SOUTH':'NORTH',u,base-height*.12,13,s.breakers.includes(i)?aqua:gold,'center',850)
   }
  }
  g.restore();
  if(boss){
   const again=progress.storm.reply;
   head(again?'STORM LENS   /   REMATCH':'HIGH ARRAY   /   GUARDIAN','Thundoraptor');
   foot('Guard Sky Dive for +25 Signal. Strike next turn!','Below half HP it dives more often.',again?'Rematch':'Battle Thundoraptor',()=>lineup('raptor'),true)
  }else if(d.page==='tag'){
   head('DEPOT   /   TORN BARCODE','Two live coils');
   foot('The claws cut through a shipping label.','Trip both breakers to release the magnets.','Find north breaker',()=>go(breakers[0].kind))
  }else if(d.page==='breaker'){
   head('DEPOT   /   '+s.breakers.length+' OF 2',d.o.name+' off');
   foot(isolated()?'The magnets fall silent.':'One coil is still pulling at its wings.',isolated()?'Battle Gearmantis to draw it out.':'The other switch is across the yard.',goal().title,()=>go(goal().target))
  }else if(tuning){
   head('AERIAL   /   '+titles[scene].toUpperCase(),'Tune the signal');
   text('Match the blue wave to the gold dashes.',cx,base+(small?15:24),15,aqua,'center',800,S);
   text('Tap each dial to reach its target. 3 wraps to 1.',cx,base+(small?38:50),14,cream,'center',650,S);
   for(let j=0;j<3;j++)button(l+col*j,b-(small?55:63),col-7,small?40:46,['Cycles','Gain','Phase'][j],()=>tap(j),d.dial[j]===signals[scene][j]?'sea':'gold')
  }else if(d.page==='aerial'){
   head('AERIAL   /   '+s.lit.length+' OF 3','Signal locked');
   foot('Local storm shards now appear on your map.',s.lit.length===3?'Glide to any collected shard on this floor.':'Tune all three to glide to collected shards.','See shards',()=>openPanel('map',{tab:2}))
  }else if(d.page==='coil'){
   head('POWER STATION   /   RECOVERY','Recovery coil');
   foot('The spare coil can restore your team.','No field kit needed.',previewMode?'Back':'Rest for free',previewMode?closePanel:()=>heal(true))
  }else if(d.page==='post'){
   head('SKY PAD   /   '+s.posts.length+' OF 3',post().name);
   foot(s.posts.length===1?'Activate another pad to travel.':'Travel to any active pad from your map.','There’s one pad on each floor.','See pads',()=>openPanel('map',{tab:3}))
  }else if(d.page==='shard'){
   head('STORM SHARDS   /   '+s.found.length+' OF 15',d.o.name);
   foot(s.found.length===15?'All fifteen shards!  +1 field kit':'+1 storm shard and a field kit','Heal your team under Travel on the Storm map.','Keep exploring',closePanel)
  }
 }
 function map(d){
  const s=state(),tab=d.tab||0,q=objective(),wide=H<545&&W>495;
  const {x,y,w,h,b}=centered(wide?820:436,wide?490:736),l=x+14,S=w-28;
  const title=titles[scene];
  text(title,l,y+26,22,cream,'left',900,w-174);
  button(x+w-150,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,maxH=wide?h-78:Math.max(67,h-385);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+52+(h-68-mh)/2:y+55;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+54:my+mh+12,dy=Math.min(65,(b-top-8)/6),tw=(width-18)/4,half=(width-7)/2;
  box(mx-2,my-2,mw+4,mh+4,11,'#183b41','#79c9ff',1.6);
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
  const route=scene==='spire'?[['juno','Juno'],['station','Station'],['westRod','West rod'],['eastRod','East rod'],['train','Skyrail'],[safe()?'finch':goal().target,safe()?'Finch':'Depot rescue']]:
   scene==='grid'?[['westCell','West turbine'],['eastCell','East turbine'],['panel','Switchboard'],['recorder','Recorder'],['elevator','Summit lift'],['leaveGrid','City']]:
   [['raptor','Thundoraptor'],['descend','Station'],['tram','Aurora Spine'],['aerial','Aerial'],['skyPad','Sky pad'],['spire_asha','Pilot Asha']];
  const here=rivals.filter(a=>a.area===scene),finds=nearby();
  const active=p=>s.posts.includes(p.area);
  if(tab===1)here.forEach(a=>pin(a,a.name.split(' ').at(-1)[0],s.rivals.includes(a.id)));
  else if(tab===2){for(const o of finds)if(lit()||has(o))pin(o,'?',has(o),()=>visit(o));pin(aerial(),'A',lit())}
  else if(tab===3){
   pin(post(),'P',active(post()));
   spireTracks.filter(a=>a.area===scene).forEach(a=>pin(a,'W'))
  }
  else{
   for(const [key,title] of route)if(key!==q.target)pin(objectFor(key),title[0]);
   if(scene==='spire')for(const key of ['rivenSky',...(safe()?[]:['finch']),...sparks])if(q.target!==key)pin(objectFor(key),key[0].toUpperCase());
   pin(objectFor(q.target),'!')
  }
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Route','Rivals','Shards','Travel'].forEach((a,j)=>button(left+j*(tw+6),top,tw,Math.min(44,dy-8),a,()=>{d.tab=j},j===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-8,label,fn,style)
  }
  const line=(n,a,col=aqua)=>text(a,mid,start+n*dy,14,col,'center',750,width-5);
  if(tab===1){
   line(.2,s.rivals.length+' / 7 storm rivals defeated');
   line(.61,'Win a match to hear a local shard clue.',cream);
   here.forEach((a,i)=>pair(i+2,a.name,()=>go(a.kind),s.rivals.includes(a.id)?'sea':'subtle'));
   if(scene==='spire')pair(5,'Riven',()=>go('rivenSky'),progress.storm.race?'sea':'subtle');
   line(3.4,'City  ×3    Station  ×2    High Array  ×2',dim)
  }else if(tab===2){
   text(s.found.length+' / 15 shards',left+half/2,start+dy*.25,15,aqua,'center',800,half-4);
   text(finds.filter(has).length+' / '+finds.length+' here',left+half/2,start+dy*.64,13,cream,'center',700,half-4);
   pair(1,lit()?'Aerial tuned':'Tune aerial',()=>go('aerial'),lit()?'sea':'gold');
   for(const [i,o] of finds.entries())pair(i+2,(has(o)||lit()?'':'?  ')+o.name,()=>visit(o),has(o)?'sea':lit()?'subtle':'off')
  }else if(tab===3){
   line(.2,s.posts.length+' / 3 sky pads active');
   line(.61,'Tap an active pad to travel between floors.',cream);
   posts.forEach((p,j)=>pair(j+2,p.name,()=>travel(p),active(p)?'sea':'off'));
   pair(5,active(post())?'Visit pad':'Activate pad',()=>go('skyPad'),'gold');
   if(scene==='grid')pair(7,'Recovery coil',()=>go(coil.kind));
   else pair(7,'Wild tracks',()=>go(spireTracks.filter(a=>a.area===scene).sort((a,b)=>distance(player,a)-distance(player,b))[0].kind),'sea');
   pair(6,'Heal · Kit ×'+kits(),()=>heal(),kits()&&!previewMode?'sea':'off')
  }else{
   line(.21,s.rivals.length+' / 7 rivals   ·   '+s.found.length+' / 15 shards   ·   '+kits()+(kits()===1?' kit':' kits'));
   line(.61,scene==='spire'&&!safe()?'Gearmantis is trapped at the depot!':'Heal or use a sky pad under Travel.',gold);
   for(const [i,[key,label]] of route.entries()){
    pair(i+2,label,()=>go(key),!objectFor(key)||key==='elevator'&&!progress.storm.power?'off':q.target===key?'sea':'subtle')
   }
  }
  button(left,b-8-dy,width,dy-8,q.title,()=>go(q.target))
 }
 return {init,portraits,people,items,safe,isolated,emergency,goal,warn,meet,tap,rescued,challenge,guardian,heal,paint,beast,label,card,map,finish,clearScene}
})();
