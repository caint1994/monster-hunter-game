'use strict';
// Route 02. The three road wins belong to the main crossing. The two local
// challengers, tidal bells and discoveries never advance the road counter.
const steps=(()=>{
 const person=(kind,name,x,y,skin,action='Talk')=>({kind,name,x,y,skin,action,type:'person',steps:true});
 const locals=[
  person('stepsRae','Shell keeper Rae',11,28,'pippa'),
  person('stepsDiver','Diver Oona',29,13,'eira','Battle'),
  person('stepsIvo','Cartographer Ivo',44,36,'merchant'),
  person('stepsLen','Salvager Len',55,25,'anvil'),
  person('stepsSurfer','Surfer Finnan',74,44,'rowan','Battle'),
  person('stepsTess','Pilot Tess',86,27,'sora')
 ];
 const beast=person('stepsBeast','Coralith',62,29,'Coralith','Battle');
 const whirlpool={...beast,action:'Dive'};
 const portraits=Object.fromEntries(locals.map(o=>[o.kind,o.skin]));
 const bells=[[57,13,'Sun Shrine'],[61,42,'Moon Shrine']].map(([x,y,name],n)=>({
  x,y,name,n,type:'treasure',steps:true,kind:'stepsBell'+n,action:'Tune'
 }));
 const pearls=[
  [8,43,'Rose pearl','Shell Garden','#ff889e'],
  [25,44,'Amber pearl','Wreck Beach','#ffba57'],
  [40,12,'Mist pearl','Waterfall Cliff','#8ae7ff'],
  [56,40,'Dusk pearl','Moon Shrine','#bc96fa'],
  [73,12,'Jade pearl','Starspring','#6df0b9'],
  [87,43,'Dawn pearl','Gull Point','#ffed98']
 ].map(([x,y,name,place,color],n)=>({x,y,name,n,place,color,steps:true,type:'treasure',kind:'stepsChest'+n,action:'Search'}));
 const here=()=>onRoad()&&progress.roads.active===1;
 const state=()=>progress.roads.steps;
 const surge=()=>roadWins(1)===2&&!state()?.clear;
 const diving=()=>!previewMode&&!reefPuzzles.done(2);
 const kits=()=>state().found.length-state().used;
 const sound=kind=>chartHost.coveSound?.(kind);
 const linked=()=>state().bells.length===2;
 const side={stepsDiver:'diver',stepsSurfer:'surfer'};
 function setNames(){for(const o of [...locals,beast])names[o.kind]=o.name}
 // Route training uses the original level curve, wild pool and rare roll.
 const patches=[[11,32],[28,25],[59,32],[76,28]].map(([x,y],n)=>({
  kind:'stepsWild'+n,type:'person',steps:true,wildPier:true,name:'Wild tracks',x,y,action:'Search'
 }));
 function people(){return (surge()?[...locals,diving()?whirlpool:beast]:locals).concat(patches)}
 function objects(){
  return [...people(),...bells,...pearls.filter(o=>!state().found.includes(o.n))]
 }
 function meet(o){
  if(!here()||o.x>=nextGate())return;
  const p=state(),direct=(line,label,kind)=>talk(o.kind,[line],label,()=>go(kind));
  switch(o.kind){
   case 'stepsWild0':case 'stepsWild1':case 'stepsWild2':case 'stepsWild3':return towns.train();
   case 'stepsRae':
    if(p.found.includes(0))return direct('You found a rose pearl! Have a look at the stone tablets north of us. Someone left a piece of a chart there.','Visit Twin Spires','roadNote');
    return direct('My shells wash up in the garden to the south. Look for a sparkle between the fans. Every pearl comes with a field kit.','Find Shell Garden','stepsChest0');
   case 'stepsIvo':
    if(linked())return talk(o.kind,['Two bells, six pearls. The current remembers every place you’ve found. Tap a pearl in the Steps map to ride it back.']);
    if(roadWins(1)<2)return direct('The bells at the Sun and Moon shrines used to carry divers up and down this coast. Flint guards the path to them.','Meet Flint','roadRival1');
    return direct(previewMode?'Guide water through both shrines to wake the bells.':'Feed the pipes at the Sun Shrine and light the lanterns at the Moon Shrine. Once both bells ring, you can ride the current to any pearl you’ve found.','Find the next bell','stepsBell'+(p.bells.includes(0)?1:0));
   case 'stepsLen':
    if(p.clear)return talk(o.kind,['I’ve hauled up broken beacons and half a ship. That’s the last time I scan a salvage tag while it’s still dripping.']);
    return direct('I scanned the barcode on a crate from the wreck. A Coralith burst through it! Its whirlpool has driven a wall of coral right across the steps.','Find Coralith','stepsBeast');
   case 'stepsTess':return direct('Sol’s shell is humming again. I heard the same low note below Moonwake Reef. Keep it close on the way over.','Cross to Moonwake Reef','eastRoad');
   case 'stepsBeast':
    if(!surge())return;
    if(diving())return reefPuzzles.open(2,()=>openPanel('stepsAlert'));
    return openPanel('stepsAlert');
   case 'stepsDiver':case 'stepsSurfer':return openPanel('stepsDuel',{key:side[o.kind]})
  }
  if(bells[o.n]===o){
   const n=o.n;
   // A completed shrine in an older save keeps its bell and travel link.
   if(p.bells.includes(n))return openPanel('stepsBell',{n,tuned:true});
   if(previewMode)return openPanel('stepsBell',{n,tuned:false,turns:n?[1,3,2,1]:[1,3,1]});
   if(!reefPuzzles.done(n))return reefPuzzles.open(n,()=>ringBell(n));
   ringBell(n);remember(true);return
  }
  if(pearls[o.n]!==o||p.found.includes(o.n))return;
  p.found.push(o.n);remember(true);sound('glass');
  openPanel('stepsFind',{n:o.n});sayLive(o.name+' found. One field kit earned.')
 }
 function ringBell(n){
  if(!state().bells.includes(n)){state().bells.push(n);sound('small')}
  openPanel('stepsBell',{n,tuned:true})
 }
 function engage(){
  if(!here())return;
  const incident=modal?.type==='stepsAlert',key=incident?'coralith':modal?.key;
  if(incident?!surge()||diving():modal?.type!=='stepsDuel'||!(key==='diver'?roadWins(1)>=1:key==='surfer'&&state().clear))return;
  storyEncounter('steps:'+key,won=>{
   closePanel();
   if(!won)return toast(incident?'Coralith still blocks the crossing. Heal and retry.':'Your rival is ready for a rematch.');
   const p=state(),again=!incident&&p[key];
   if(!again){
    if(incident)p.clear=true;else p[key]=true;
    remember(true)
   }
   openPanel(incident?'stepsClear':'stepsWin',{key,started:now,again})
  })
 }
 function useKit(){
  if(!here()||previewMode||kits()<1)return;
  const team=chartHost.party();
  if(!team)return toast('Team unavailable. Your kit is safe.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max)){
   closePanel();return toast('Team at full health. Field kit saved.')
  }
  if(!chartHost.party('centre')){closePanel();return toast('Could not heal. Field kit saved.')}
  state().used++;remember(true);closePanel();towns.refreshAfterBattle();toast('Team restored  ·  '+kits()+' kits left')
 }
 function jump(o){
  if(!here()||!linked()||!state().found.includes(o.n)||!walkable(o.x,o.y))return;
  closePanel();place('trail',o.x,o.y,'up');remember(true);sound('glass');toast('Tide current  ·  '+o.place)
 }

 // A living clam sits beside each hidden pearl. Empty shells stay in the scenery.
 function shell(c,o,t){
  const x=px(o.x),y=py(o.y),r=pencil(c),taken=state().found.includes(o.n);
  r(x-10,y-1,21,5,'#11244377');r(x-8,y+2,17,3,'#312245');
  for(let j=-3;j<=3;j++){
   const v=y-14+Math.round(j*j*.7);
   r(x+j*3-2,v-1,5,y-v+3,'#492a54');r(x+j*3-1,v,3,y-v+1,'#b74579');
   r(x+j*3-1,v,3,4,'#ffafa5');r(x+j*3,v,1,2,'#fff0b6')
  }
  r(x-9,y-4,19,6,'#512b62');r(x-8,y,17,3,'#ff8e8b');r(x-6,y+2,13,1,'#ffe1a4');
  if(taken)return;
  const v=y-8+Math.round(Math.sin(t/366)*1.5);
  r(x-3,v-5,7,10,'#5e3055');r(x-5,v-3,11,6,'#5e3055');
  r(x-2,v-4,5,8,o.color);r(x-4,v-2,9,5,o.color);r(x-2,v-3,3,3,'#ffffff');
  for(let j=0;j<3;j++){
   const u=x+(j-1)*7,f=(t/890+j/3)%1,h=y-13-f*16,s=Math.round(Math.sin(f*Math.PI)*3);
   r(u-s,h,2*s+1,1,'#fff7c3');r(u,h-s,1,s*2+1,'#fff7c3')
  }
 }
 function paint(c,t){
  paintCoralSteps(c,t);
  for(const o of pearls)shell(c,o,t);
  for(const o of bells)paintStepsBell(c,px(o.x),py(o.y),t,state().bells.includes(o.n));
  if(surge())paintStepsSurge(c,t,-1);
  else if(modal?.type==='stepsClear'&&!reduced)paintStepsSurge(c,t,now-modal.started)
 }
 function label(o,at,active){
  if(o.kind.startsWith('stepsChest'))return false;
  const trainer=side[o.kind],bell=o.kind.startsWith('stepsBell'),boss=o.kind==='stepsBeast';
  if(!trainer&&!bell&&!boss)return false;
  const done=trainer?state()[trainer]:bell&&state().bells.includes(o.n);
  const h=boss?61:bell?45:33,y=at.y-h*Z;
  if(y>91&&y<H-104&&at.x>16&&at.x<W-16){
   const x=clamp(at.x,64,W-64);
   sign(x,y,o.name+(done?'  ✓':''),!done);
   hit(x-57,y-18,114,36,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-19)
  }
  hit(at.x-(boss?31:16)*Z,y+12,(boss?62:32)*Z,h*Z-6,o.name,()=>walkTo(o,o));
  return true
 }
 function camera(p){
  if(reduced)return cameraFollow(p.x,p.y-9);
  const k=clamp((now-modal.started)/950,0,1),f=k*k*(3-2*k);
  cameraFollow(p.x+(px(64)-p.x)*f,p.y-9+(py(30)-p.y)*f)
 }
 function finish(){
  if(modal?.type!=='stepsClear')return;
  closePanel();toast('East crossing open  ·  One more rival',2600)
 }
 function clearScene(d){
  const age=now-d.started;
  if(!reduced&&age>820&&!d.struck){sound('forge');d.struck=true}
  const w=Math.min(341,W-26),h=H-88;
  box((W-w)/2,h,w,66,14,'#10243af2',aqua,2);
  text(age<1680&&!reduced?'The whirlpool breaks!':'Coralith has vanished',W/2,h+21,18,cream,'center',900,w-18);
  text('The path to Moonwake Reef is clear.',W/2,h+45,14,aqua,'center',700,w-18);
  button(W-90,14,74,36,'Skip',finish,'subtle');
  if(age>(reduced?1550:4300))finish()
 }
 function jewel(o,x,y,size){
  g.save();g.translate(x,y);g.scale(size/120,size/120);
  disk(0,0,59,'#0c253f',o.color,2);
  disk(0,0,51,'#124661','#286682',1);
  for(let j=0;j<10;j++){
   g.rotate(Math.PI/5);
   shape([[0,-53],[3,-43],[0,-37],[-3,-43]],j%2?o.color:cream)
  }
  const fill=g.createRadialGradient(-13,-16,1,0,0,37);
  fill.addColorStop(0,'white');fill.addColorStop(.38,o.color);fill.addColorStop(.82,o.color);fill.addColorStop(1,'#5d4a85');
  disk(0,0,34,fill,cream,2);
  disk(-13,-11,7,'#ffffffc9');disk(-4,-20,3,'white');
  shape([[22,-41],[25,-29],[36,-26],[25,-23],[22,-11],[19,-23],[8,-26],[19,-29]],'white');
  g.restore()
 }
 function card(d){
  if(d.type==='stepsBell')return shrine(d);
  const alert=d.type==='stepsAlert',found=d.type==='stepsFind',win=d.type==='stepsWin',o=pearls[d.n];
  const {x,y,w,h,cx,b}=centered(430,alert?482:423),S=w-32,l=x+16,small=h<372;
  const top=y+(small?68:87),end=b-(small?118:147),height=end-top;
  const rival=locals.find(a=>side[a.kind]===d.key&&d.key),won=state()[d.key];
  const tag=alert?'BARCODE ESCAPE   ·   ROUTE 02':found?'PEARL   ·   '+o.place.toUpperCase():'OPTIONAL RIVAL   ·   '+(d.key==='diver'?'PEARL COURT':'DUEL DECK');
  text(tag,l,y+24,12,alert?gold:aqua,'left',850,S-39);closeButton(x+w-28,y+25);
  text(alert?'Coralith’s whirlpool':found?o.name:rival.name+(win?' defeated':''),cx,y+(small?49:58),small?19:24,cream,'center',900,S);
  if(alert){
   box(l,top,S,height,14,'#123251','#5cced6',2);
   g.save();g.beginPath();g.roundRect(l,top,S,height,14);g.clip();
   const v=top+height*.54;
   for(let i=0;i<17;i++){
    const a=i*.83+(reduced?0:now/2080),r=height*(i+3)/20;
    g.beginPath();g.ellipse(cx,v,r*1.46,r*.72,0,a,a+3.2);g.lineWidth=r*.14;g.strokeStyle=i%3?'#19789577':'#47d8dc62';g.stroke()
   }
   for(const dir of [-1,1])for(let i=0;i<16;i++){
    const u=cx+dir*(S*.45-i%7*4),v=end-i*4;
    box(u,v,5,i%3*5+4,2,i%2?'#fe908d':'#d95778')
   }
   drawImageFit('Coralith',l+8,top+4,S-16,height-8);g.restore()
  }else if(found)jewel(o,cx,top+height/2,Math.min(151,height-7));
  else{
   const plan=chartHost.plan('steps:'+d.key);
   plan.names.forEach((name,j)=>{
    const w=(S-12)/3,x=l+j*(w+6);
    box(x,top,w,height,10,ink,win?aqua:border);
    drawImageFit(name,x+3,top+4,w-6,height-29);
    text(name,x+w/2,end-14,13,cream,'center',800,w-8)
   })
  }
  const lines=alert?[previewMode?'A salvage barcode split open at the wreck.':'The pearls are safe. Coralith is still here!','Defeat Coralith to break the coral wall.']:
   found?['+1 field kit    ·    '+state().found.length+' / 6 pearls',state().found.length===6?'Every pearl recovered!':linked()?'Fast travel unlocked here.':'Heal your team from the Steps map.']:
   win?[d.key==='diver'?'“I owe you a secret. Follow the falls.”':'“You caught that last wave perfectly.”',d.key==='diver'?'There’s a blue pearl high above Pearl Court.':'Search Gull Point beyond the last bridge.']:
   [d.key==='diver'?'“I train where the tide turns. Join me?”':'“Three waves, three partners. Ready?”','This challenge is off the main path.'];
  text(lines[0],cx,end+(small?15:23),15,aqua,'center',800,S);
  text(lines[1],cx,end+(small?37:49),14,cream,'center',650,S);
  const by=b-(small?55:64),bh=small?40:46;
  if(win||found)button(l,by,S,bh,'Keep exploring',closePanel);
  else{
   button(l,by,S*.3-4,bh,'Later',closePanel,'subtle');
   button(l+S*.3+4,by,S*.7-4,bh,alert?'Battle Coralith':(won?'Rematch ':'Challenge ')+rival.name.split(' ')[1],engage)
  }
 }

 // Only the unsaved chapter preview uses the old fixed pipes.
 function turn(i){
  const d=modal;
  if(!previewMode||d?.type!=='stepsBell'||d.tuned||!here()||i<0||i>=d.turns.length)return;
  d.turns[i]=(d.turns[i]+1)%4;
  if(d.turns.some(Boolean))return;
  ringBell(d.n)
 }
 function shrine(d){
  const {x,y,w,h,b,cx}=centered(422,408),l=x+15,S=w-30,small=h<375;
  const o=bells[d.n],both=linked(),top=y+71,base=b-(small?111:132),mid=(top+base)/2;
  text('TIDE BELLS   ·   '+state().bells.length+' / 2',l,y+22,12,aqua);
  text(o.name,l,y+49,22,cream);closeButton(x+w-28,y+26);
  if(d.tuned){
   const s=Math.min(3.5,(base-top)/47);
   disk(cx,mid,20*s,'#134e60',gold,2);
   g.save();g.translate(cx,mid+17*s);g.scale(s,s);paintStepsBell(g,0,0,reduced?0:now,true);g.restore();
   text(both?'The two bells are in harmony!':'The first bell is ringing.',cx,base+15,16,aqua,'center',800,S);
   text(both?'Fast travel to any pearl you’ve collected.':'Tune the other bell to unlock fast travel.',cx,base+37,14,cream,'center',700,S);
   button(l,b-58,S,43,both?'View pearls':'Find the other bell',()=>both?openPanel('map',{tab:2}):go(bells[1-d.n].kind))
  }else{
   const n=d.turns.length,s=Math.min((S-24)/n,(base-top)*.64,84),lft=cx-(n-1)*s/2;
   // A pair of elbows per column turns the stream up or down. The port
   // colours show exactly how far the water currently reaches.
   let flows=true;
   for(let i=0;i<n;i++){
    const u=lft+i*s,v=mid,a=i%2?0:.23,b=i%2?.23:0,k=d.turns[i];
    const live=flows&&k===0;
    box(u-s*.47,v-s*.47,s*.94,s*.94,8,ink,live?aqua:flows?gold:border,2);
    g.save();g.translate(u,v);g.scale(s,s);g.rotate(k*Math.PI/2);
    for(const [thick,col] of [[.23,'#60748d'],[.12,live?aqua:'#223451']]){
     g.beginPath();g.moveTo(-.48,a);g.lineTo(-.07,a);g.lineTo(-.07,b);g.lineTo(.48,b);
     g.lineWidth=thick;g.lineJoin='round';g.strokeStyle=col;g.stroke()
    }
    g.restore();
    hit(u-s*.5,v-s*.5,s,s,'Pipe '+(i+1),()=>turn(i));flows=live
   }
   for(const [i,dir] of [[0,-1],[n-1,1]]){
    const u=lft+i*s+dir*(s/2+4),v=mid+(i===0||n%2===0?.23:0)*s;
    disk(u,v,6,dir<0?aqua:gold,ink,1.4)
   }
   text('Connect the aqua inlet to the gold outlet.',cx,base+14,15,aqua,'center',800,S);
   text('Tap a pipe to turn it clockwise.',cx,base+36,14,cream,'center',600,S);
   const bw=(S-6*(n-1))/n;
   d.turns.forEach((_,i)=>button(l+i*(bw+6),b-58,bw,42,'Turn '+(i+1),()=>turn(i),'sea'))
  }
 }
 function map(d){
  const p=state(),wins=roadWins(1),tab=d.tab||0,q=roadGoal(),wide=H<540&&W>505;
  const {x,y,w,h,b}=centered(wide?828:440,wide?468:682),l=x+14,S=w-28;
  text('Coral Steps',l+1,y+26,22,cream,'left',900,w-171);
  button(x+w-149,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,mw=Math.min(maxW,(wide?h-77:Math.max(82,h-386))*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+51+(h-67-mh)/2:y+53;
  const left=wide?l+maxW+14:l,wideS=l+S-left,top=wide?y+51:my+mh+12;
  box(mx-2,my-2,mw+4,mh+4,12,'#123c63','#5bafbe',1.8);
  const point=o=>[mx+(o.x+.5)*mw/world.W,my+(o.y+.5)*mh/world.H];
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(world.cv,mx,my,mw,mh);
  if(Number.isFinite(nextGate())){
   const u=mx+mw*nextGate()/world.W;
   g.fillStyle='#06173580';g.fillRect(u,my,mx+mw-u,mh)
  }
  hit(mx,my,mw,mh,'Walk here',(a,v)=>{
   closePanel();walkTo(loc(Math.floor((a-mx)*world.W/mw),Math.floor((v-my)*world.H/mh)))
  });
  function pin(kind,str,done=false,action=()=>go(kind)){
   const o=objectFor(kind),[u,v]=point(o),focus=q.target===kind,locked=o.x>=nextGate(),r=Math.min(focus?12:10,mw/26);
   disk(u,v,r,focus?gold:done?aqua:locked?navy:cream,ink,1.5);
   text(done?'✓':str,u,v,r*1.23,locked?'white':ink,'center',900);
   const t=Math.min(15,mw/18);hit(u-t,v-t,t*2,t*2,o.name,action)
  }
  if(tab===0||tab===1){
   roadRivals().forEach(a=>pin(a.kind,a.n+1,wins>a.n));
   if(tab===0){
    pin('westRoad','‹');pin('eastRoad','›');pin('roadNote','?',progress.roads.notes.includes(1));
    for(const o of patches)if(o.x<nextGate()){
     const [u,v]=point(o);
     disk(u,v,7,ink,aqua,1.6);disk(u,v+2,2.7,aqua);
     for(let j=-1;j<=1;j++)disk(u+j*2.9,v-2.5+Math.abs(j),1.27,aqua);
     hit(u-10,v-9,20,19,o.name,()=>go(o.kind))
    }
   }
   if(tab===1){pin('stepsDiver','D',p.diver);pin('stepsSurfer','S',p.surfer)}
   if(surge())pin('stepsBeast','!')
  }else if(tab===2){
   for(const o of pearls)if(p.found.includes(o.n)){
    const [u,v]=point(o);disk(u,v,8,o.color,ink,2);hit(u-14,v-14,28,28,o.name,()=>visit(o))
   }
  }else{
   bells.forEach(o=>pin(o.kind,o.n?'M':'S',p.bells.includes(o.n)));pin('stepsIvo','?')
  }
  const [u,v]=point(player);disk(u,v,5,'#ff395d','#ffffff',2);g.restore();
  const area=b-top-14,row=Math.min(63,(area-12)/6.05),rh=row-7,tw=(wideS-18)/4,th=Math.min(42,rh);
  ['Route','Rivals','Pearls','Bells'].forEach((name,j)=>button(left+j*(tw+6),top,tw,th,name,()=>{d.tab=j},j===tab?'sea':'subtle'));
  const start=top+th+9,base=b-15-rh,mid=left+wideS/2,half=(wideS-7)/2,dy=(base-start)/4;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-7,label,fn,style)
  }
  function visit(o){
   if(linked())jump(o);
   else{closePanel();walkTo(loc(o.x,o.y))}
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,wideS-8);
  if(tab===0){
   line(.26,wins+' / 3 rivals   ·   '+p.found.length+' / 6 pearls   ·   '+p.bells.length+' / 2 bells');
   line(.67,surge()?'Coralith blocks the east bridge':p.clear?'The east bridge is open':'Paw prints mark wild encounters',surge()?gold:dim);
   pair(2,'Beach Café',()=>go('westRoad'));pair(3,'Chart scrap'+(progress.roads.notes.includes(1)?' ✓':''),()=>go('roadNote'));
   pair(4,'Shell Garden',()=>{closePanel();walkTo(loc(8,43))});
   pair(5,'Mirror Lagoon',()=>go('stepsIvo'),wins?'subtle':'off');
   button(left,start+3*dy,wideS,dy-7,'Heal · Kit ×'+kits(),useKit,kits()&&!previewMode?'sea':'off')
  }else if(tab===1){
   roadRivals().forEach(a=>{
    const who=routeTrainer(1,a.n).name,locked=a.x>=nextGate();
    button(left,start+dy*a.n,wideS,dy-7,(wins>a.n?'✓  ':a.n+1+'   ')+who+(locked?'  ·  Locked':''),()=>go(a.kind),locked?'off':wins===a.n?'sea':'subtle')
   });
   pair(6,'Diver Oona'+(p.diver?' ✓':''),()=>go('stepsDiver'),wins?'subtle':'off');
   pair(7,'Surfer Finnan'+(p.surfer?' ✓':''),()=>go('stepsSurfer'),p.clear?'subtle':'off')
  }else if(tab===2){
   for(const o of pearls){
    const found=p.found.includes(o.n),a=left+o.n%2*(half+7),v=start+Math.floor(o.n/2)*dy;
    box(a,v,half,dy-7,10,found?'#1c4e60':ink,found?aqua:border,1.3);
    const size=Math.min(31,dy-15),cy=v+(dy-7)/2;
    if(found){jewel(o,a+21,cy,size);hit(a,v,half,dy-7,o.name,()=>visit(o))}
    else text('?',a+21,cy,16,dim,'center',800);
    text(found?o.name:o.place,a+39,cy,13,found?cream:dim,'left',750,half-44)
   }
   line(3.43,!p.found.length?'Search each area for a glint.':linked()?'Tap a pearl to fast travel.':'Tap a pearl to walk back to it.')
  }else{
   line(.28,'Shrine bells   '+p.bells.length+' / 2');
   line(.73,linked()?'Use the Pearls tab to fast travel.':'Tune both to travel between your pearls.',cream);
   bells.forEach(o=>pair(2+o.n,o.name+(p.bells.includes(o.n)?' ✓':''),()=>go(o.kind),wins>=2?'subtle':'off'));
   line(2.43,wins<2?'Beat two rivals to reach the shrines.':linked()?'The tidal currents are flowing.':previewMode?'Guide the water through the pipes.':'Sun pipes and Moon lanterns',gold);
   button(left,start+3*dy,wideS,dy-7,'Find Cartographer Ivo',()=>go('stepsIvo'),wins?'subtle':'off')
  }
  button(left,base,wideS,rh,q.title,()=>go(q.target))
 }
 return {setNames,portraits,people,objects,meet,engage,useKit,surge,turn,paint,label,card,camera,finish,clearScene,map,patches}
})();
