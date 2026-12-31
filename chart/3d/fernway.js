'use strict';
// Route 04. The four trail duels open the crossings. Exploring the forest
// and waking its trees are optional, even after the road to the Hollow opens.
const fernTracks=[[11,43],[23,29],[34,44],[44,17],[49,46],[67,31],[77,24],[92,26]].map(([x,y],n)=>({
 kind:'fernWild'+n,type:'person',wildPier:true,name:'Wild tracks',x,y,action:'Search',fern:true
}));
const fern=(()=>{
 const here=()=>onRoad()&&progress.roads.active===3;
 const state=()=>progress.roads.fern;
 const tangled=()=>roadWins(3)===3&&!state()?.clear;
 const kits=()=>state().found.length-state().used;
 const connected=()=>state().lit.length===3;
 const sound=id=>chartHost.coveSound?.(id);
 const person=(kind,name,x,y,skin,key)=>({kind,name,x,y,skin,key,fern:true,type:'person',action:key?'Battle':'Talk'});
 const locals=[
  person('fernWren','Botanist Wren',9,37,'sora'),
  person('fernDell','Miller Dell',49,39,'merchant'),
  person('fernGuide','Forester Orla',65,38,'juno')
 ];
 const rivals=[
  person('fernLyle','Forager Lyle',28,16,'pippa','lyle'),
  person('fernHazel','Ranger Hazel',46,58,'eira','hazel'),
  person('fernSyl','Keeper Syl',67,21,'mira','syl'),
  person('fernArlo','Watcher Arlo',78,51,'rowan','arlo')
 ];
 const cast=[...locals,...rivals],beast=person('fernBeast','Briarhorn',69,37,'Briarhorn','briarhorn');
 const portraits=Object.fromEntries(cast.map(o=>[o.kind,o.skin]));
 const item=(kind,name,x,y,action)=>({kind,name,x,y,action,type:'treasure',fern:true});
 const spring=item('fernSpring','Dewspring',54,52,'Rest');
 const tag=item('fernTag','Torn barcode',67,44,'Inspect');
 const altars=[
  item('fernAltar0','Willow altar',32,59,'Tune'),
  item('fernAltar1','Birch altar',48,19,'Tune'),
  item('fernAltar2','Cedar altar',68,55,'Tune')
 ];
 const seeds=[
  ['Ash Ridge',7,56],['Amber Falls',34,9],['Mill Pond',23,52],
  ['Mushroom Ring',55,10],['Heron Marsh',53,66],['Moss Tower',68,11],
  ['Root Cellar',65,64],['Firefly Grove',78,16],['Fern Basin',79,61],['Hollow Watch',91,47]
 ].map(([name,x,y],n)=>({...item('fernSeed'+n,name,x,y,'Search'),n}));
 function setNames(){for(const a of [...cast,beast])names[a.kind]=a.name}
 function people(){return tangled()&&state().trace===2?[...cast,beast]:cast}
 function objects(){
  return [...people(),...fernTracks,spring,...altars,...(tangled()?[tag]:[]),...seeds.filter(o=>!state().found.includes(o.n))]
 }
 function goal(){
  return [{target:'fernGuide',title:'Find the forester'},{target:'fernTag',title:'Check the torn tag'},
          {target:'fernBeast',title:'Calm Briarhorn'}][state().trace]
 }
 function meet(o){
  if(!here()||o.x>=nextGate())return;
  if(o.wildPier)return towns.train();
  const p=state(),direct=(line,label,target)=>talk(o.kind,[line],label,()=>go(target));
  if(o===locals[0]){
   if(!p.found.includes(0))return talk(o.kind,['See that trail of ash winding south? Look for a golden glint at the end. I left a field kit beside every seed I planted.']);
   return talk(o.kind,[p.found.length===10?'All ten seeds are blooming! I can see them from here, all the way to Hollow Watch.':'These seeds are linked underground. Wake the willow, birch and cedar and you can ride the roots between flowers.'])
  }
  if(o===locals[1])return direct(p.clear?'Hear the wheel? The river’s running the right way again. Have a drink at the spring on me.':'The mill stopped at dawn. The water’s running uphill, right into the trees! There’s still a good pool south of here.','Visit Dewspring',spring.kind);
  if(o===locals[2]){
   if(!tangled())return direct('Briarhorn just tapped the trunk with its antlers. I heard two knocks back. Tell Terra when you reach the Hollow.','To Verdant Hollow','eastRoad');
   if(!p.trace){p.trace=1;remember(true)}
   if(p.trace===2)return direct('Every time it struggles, more thorns grow. Get its attention while I free its antlers.','Follow the tracks',beast.kind);
   return direct('I scanned a sack of seeds. A Scanborn burst out and bolted for the bridge! The tag tore off by the roots south of here.','Check the torn tag',tag.kind)
  }
  if(o===tag){
   if(!tangled())return;
   if(!p.trace)return go('fernGuide');
   if(p.trace===2)return openPanel('fernCard',{page:'tag'});
   return forestChallenge(3,()=>{
    p.trace=2;sound('small');
    openPanel('fernCard',{page:'tag'})
   })
  }
  if(o===beast){
   if(!tangled()||p.trace!==2)return;
   return openPanel('fernCard',{page:'alert',started:now})
  }
  if(rivals.includes(o))return openPanel('fernCard',{page:'duel',rival:o});
  if(o===spring)return openPanel('fernCard',{page:'spring'});
  const n=altars.indexOf(o);
  if(n>=0){
   if(p.lit.includes(n))return openPanel('fernAltar',{n});
   return forestChallenge(n,()=>{
    p.lit.push(n);sound('glass');
    openPanel('fernAltar',{n});sayLive(o.name+' is awake.')
   })
  }
  if(seeds[o.n]!==o||p.found.includes(o.n))return;
  p.found.push(o.n);remember(true);sound('glass');
  openPanel('fernCard',{page:'seed',seed:o});sayLive('Seed found at '+o.name+'. One field kit earned.')
 }
 function engage(){
  if(!here()||modal?.type!=='fernCard')return;
  const incident=modal.page==='alert',r=modal.rival;
  if(incident?!tangled()||state().trace!==2:modal.page!=='duel'||!rivals.includes(r)||r.x>=nextGate())return;
  storyEncounter('fern:'+(incident?beast:r).key,won=>{
   closePanel();
   if(!won)return toast(incident?'The thorns are still growing. Heal and retry.':'Your rival will wait for you.');
   const p=state();
   if(incident){
    p.clear=true;remember(true);openPanel('fernClear',{started:now})
   }else{
    if(!p.rivals.includes(r.key)){p.rivals.push(r.key);remember(true)}
    openPanel('fernCard',{page:'win',rival:r})
   }
  })
 }
 function heal(free=false){
  if(!here()||previewMode||(!free&&kits()<1))return;
  if(free&&(modal?.page!=='spring'||distance(player,spring)>1))return;
  const party=chartHost.party();
  closePanel();
  if(!party)return toast('Team unavailable.');
  if(!party.roster.some(m=>party.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Dewspring restored your team.':'Team restored  ·  '+kits()+' kits left')
 }
 function visit(o){
  if(!here()||!seeds.includes(o)||!state().found.includes(o.n)||!walkable(o.x,o.y))return;
  closePanel();
  if(!connected())return walkTo(loc(o.x,o.y));
  place('trail',o.x,o.y,'up');remember(true);sound('small');toast('Root ride  ·  '+o.name)
 }
 function paint(c,t){
  paintFernway(c,t);
  const p=state();
  for(const o of seeds)paintFernSeed(c,px(o.x),py(o.y),t,o.n,p.found.includes(o.n));
  altars.forEach((o,i)=>paintFernAltar(c,px(o.x),py(o.y),t,i,p.lit.includes(i)));
  if(tangled()){
   paintFernTag(c,px(tag.x),py(tag.y),t);
   paintFernWall(c,t,-1);
   if(p.trace===2){
    const r=pencil(c);
    for(let i=0;i<6;i++){
     const x=px(tag.x)+i*4+(i%2)*6,y=py(tag.y)-24-i*12;
     for(const u of [x,x+4]){r(u,y,3,5,'#382634');r(u,y+1,2,3,'#fcd57e')}
    }
   }
  }else if(!reduced&&modal?.type==='fernClear')paintFernWall(c,t,now-modal.started)
 }
 function label(o,at,active){
  if(seeds.includes(o)||locals.includes(o)&&!active)return false;
  const done=o.key?state().rivals.includes(o.key):state().lit.includes(altars.indexOf(o));
  const height=(o===beast?55:o.type==='person'?33:altars.includes(o)?45:28)*Z,y=at.y-height;
  if(y>98&&y<H-102&&at.x>12&&at.x<W-12){
   const x=clamp(at.x,63,W-63);
   sign(x,y,o.name+(done?'  ✓':''),active);
   hit(x-56,y-17,112,34,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  const width=o===beast?64:36;
  hit(at.x-width*Z/2,y+12,width*Z,height,o.name,()=>walkTo(o,o));return true
 }
 function camera(p){
  if(reduced)return cameraFollow(p.x,p.y-9);
  const k=clamp((now-modal.started)/900,0,1),f=k*k*(3-2*k);
  cameraFollow(p.x+(px(72)-p.x)*f,p.y-9+(py(35)-p.y)*f)
 }
 function finish(){
  if(modal?.type!=='fernClear')return;
  closePanel();toast('Bridge clear  ·  One rival left')
 }
 function clearScene(d){
  const age=now-d.started;
  if(!reduced&&age>790&&!d.chime){sound('glass');d.chime=true}
  const w=Math.min(356,W-24),y=H-88;
  box((W-w)/2,y,w,68,15,'#102f32ee','#83eebb',2);
  text(reduced||age>1900?'Briarhorn is free!':'The thorns are falling away…',W/2,y+22,18,gold,'center',850,w-22);
  text('Orla leads it safely into the trees.',W/2,y+46,15,cream,'center',700,w-22);
  button(W-90,14,74,36,'Skip',finish,'subtle');
  if(age>(reduced?1600:3900))finish()
 }
 function altar(d){
  const {x,y,w,b,cx}=centered(414,395),left=x+16,S=w-32;
  text('ROOTS   /   '+state().lit.length+' OF 3',left,y+24,12,gold);
  text(altars[d.n].name,cx,y+56,22,cream,'center',900,S);
  closeButton(x+w-28,y+25);
  const top=y+78,base=b-131,v=(top+base)/2;
  const line=(i,s)=>text(s,cx,base+18+i*24,i?14:15,i?cream:aqua,'center',750,S);
  const scale=Math.min(3.5,(base-top)/48);
  g.save();g.translate(cx,v+19*scale);g.scale(scale,scale);
  paintFernAltar(g,0,0,reduced?0:now,d.n,true);g.restore();
  line(0,connected()?'The roots are connected!':'The altar awakens.');
  line(1,connected()?'Ride to any flower in the Seeds tab.':'Wake all three trees to ride the roots.');
  button(left,b-61,S,44,connected()?'View flowers':'View altars',()=>openPanel('map',{tab:connected()?2:3}));
 }
 function card(d){
  if(d.type==='fernAltar')return altar(d);
  if(d.page==='alert'&&City3.active()){
   const w=Math.min(W-24,416),l=(W-w)/2,h=H<420?98:116;
   box(W/2-134,12,268,54,16,'#0b2530ed','#f7c761',1.5);
   text('BARCODE ESCAPE   /   ROUTE 04',W/2,28,11,gold,'center',850,243);
   text('Briarhorn in the thorns',W/2,48,20,cream,'center',900,244);
   box(l,H-h-13,w,h,16,'#122c33f3','#82dfaf',1.5);
   text('Briarhorn’s antlers are caught!',W/2,H-h+7,15,aqua,'center',850,w-20);
   text('Distract it while Orla cuts the vines.',W/2,H-h+27,14,cream,'center',680,w-20);
   button(l+9,H-h+40,w*.26,h-48,'Later',closePanel,'subtle');
   button(l+16+w*.26,H-h+40,w*.74-25,h-48,'Battle Briarhorn',engage);
   return
  }
  const {x,y,w,h,cx,b}=centered(434,456),l=x+15,S=w-30,small=h<386;
  const top=y+(small?66:79),end=b-(small?116:141),height=end-top,v=(top+end)/2;
  const p=state(),a=d.rival,o=d.seed;
  function heading(tag,title){
   text(tag,l,y+23,12,gold,'left',850,S-39);closeButton(x+w-28,y+25);
   text(title,cx,y+(small?47:54),small?19:23,cream,'center',900,S)
  }
  function footer(line,hint,label,fn,later=false){
   text(line,cx,end+(small?16:24),15,aqua,'center',800,S);
   text(hint,cx,end+(small?39:50),14,cream,'center',650,S);
   const by=b-(small?55:63),bh=small?40:46,gap=later?S*.29:0;
   if(later)button(l,by,gap-8,bh,'Later',closePanel,'subtle');
   button(l+gap,by,S-gap,bh,label,fn)
  }
  function sprite(fn,size,offset){
   const scale=Math.min(5,(height-12)/size);
   g.save();g.translate(cx,v+scale*offset);g.scale(scale,scale);g.imageSmoothingEnabled=false;
   fn(g,0,0,reduced?0:now);g.restore()
  }
  if(a){
   const win=d.page==='win',plan=chartHost.plan('fern:'+a.key);
   heading('OPTIONAL RIVAL   /   ROUTE 04',a.name+(win?' defeated':''));
   plan.names.forEach((name,j)=>{
    const width=(S-12)/3,u=l+j*(width+6);
    box(u,top,width,height,10,ink,win?aqua:border);
    drawImageFit(name,u+3,top+5,width-6,height-34);
    text(name,u+width/2,end-15,13,cream,'center',800,width-9)
   });
   const [invite,tip]={
    lyle:['“My team’s been foraging since dawn.”','There’s a glint at the head of Amber Falls.'],
    hazel:['“Try to keep your footing in the marsh.”','Search beyond the reeds in Heron Marsh.'],
    syl:['“These wings can stir up a gale.”','Climb north, past the mossy stonework.'],
    arlo:['“One last spar before the Hollow?”','Look for fireflies north of the last bridge.']
   }[a.key];
   if(win)footer('“Well fought. Here’s a tip.”',tip,'Keep exploring',closePanel);
   else footer(invite,'This battle is off the main path.',(p.rivals.includes(a.key)?'Rematch ':'Challenge ')+a.name.split(' ')[1],engage,true);
   return
  }
  box(l,top,S,height,13,'#143843','#349778',1.5);
  if(d.page==='alert'){
   heading('BARCODE ESCAPE   /   ROUTE 04','Briarhorn in the thorns');
   g.save();g.beginPath();g.roundRect(l,top,S,height,13);g.clip();
   const glow=g.createRadialGradient(cx,end,5,cx,end,S*.76);
   glow.addColorStop(0,'#f6eb77');glow.addColorStop(.42,'#259a61');glow.addColorStop(1,'#102435');
   g.fillStyle=glow;g.fillRect(l,top,S,height);
   for(let i=0;i<44;i++){
    const t=reduced?0:now,u=l+(i*81%347)*S/347;
    g.fillStyle=i%3?'#acf78b':'#ffe8ac';g.fillRect(u,end-((i*47+t/22)%height),2,2+i%4)
   }
   drawImageFit('Briarhorn',l+8,top+4,S-16,height-8);g.restore();
   footer('Briarhorn’s antlers are caught!','Battle to distract it while Orla cuts the vines.','Battle Briarhorn',engage,true)
  }else if(d.page==='tag'){
   heading('FERNWAY   /   INCIDENT 04','The torn seed tag');
   sprite(paintFernTag,34,9);
   footer('The damaged barcode reads Briarhorn.','Fresh hoofprints lead back to the bridge.','Follow the tracks',()=>go('fernBeast'))
  }else if(d.page==='spring'){
   heading('DEWSPRING   /   REST STOP','A pool under the ferns');
   for(let i=0;i<4;i++){
    const radius=Math.min(height*.38,76)*(1-i*.17);
    g.beginPath();g.ellipse(cx,v+height*.13,radius*1.6,radius*.46,0,0,Math.PI*2);
    g.fillStyle=['#245339','#92d36e','#197e99','#50dcd3'][i];g.fill()
   }
   for(let i=0;i<3;i++)for(let j=0;j<12;j++){
    const z=(j+(reduced?0:now/180))%12;
    g.fillStyle='rgba(214,255,246,'+(.8-z/16)+')';
    g.fillRect(cx+(i-1)*height*.21+Math.sin(z*.6+i)*5,v+height*(.10-z*.038),6,3)
   }
   footer('The cool water restores your whole team.','No field kit needed.',previewMode?'Back to the trail':'Rest for free',previewMode?closePanel:()=>heal(true))
  }else if(o){
   heading('HIDDEN SEED   /   '+o.name.toUpperCase(),p.found.length===10?'All ten flowers in bloom!':'A seed takes root');
   const scale=Math.min(6,(height-20)/28),t=reduced?0:now;
   g.save();g.beginPath();g.roundRect(l,top,S,height,13);g.clip();
   g.translate(cx,v+scale*6);g.scale(scale,scale);g.imageSmoothingEnabled=false;
   paintFernSeed(g,0,0,t,o.n,false);g.restore();
   // A flower on the strip for each spot the Seeker has found.
   const dx=Math.min(30,S/11),z=Math.min(2,height/85);
   for(let j=0;j<seeds.length;j++){
    const u=cx+(j-4.5)*dx;
    if(!p.found.includes(j)){disk(u,end-13,3,'#477780');continue}
    g.save();g.translate(u,end-9);g.scale(z,z);paintFernSeed(g,0,0,t,j,true);g.restore()
   }
   footer('+1 field kit   ·   '+p.found.length+' / 10 seeds',connected()?'Ride the roots here from the Seeds tab.':'Use a kit on the Fern map to heal your team.','Keep exploring',closePanel)
  }
 }

 function map(d){
  const p=state(),wins=roadWins(3),tab=d.tab||0,q=roadGoal(),wide=H<545&&W>495;
  const {x,y,w,h,b}=centered(wide?820:436,wide?490:720),l=x+14,S=w-28;
  text('Fernway',l,y+26,22,cream,'left',900,w-175);
  button(x+w-150,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,maxH=wide?h-74:Math.max(64,h-363);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+52+(h-68-mh)/2:y+55;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+54:my+mh+12,dy=Math.min(65,(b-top-8)/(tab===2?7:6));
  const tw=(width-18)/4,half=(width-7)/2;
  box(mx-2,my-2,mw+4,mh+4,11,'#173f3a','#8ada94',1.6);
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
  if(tab===0){
   pin(objectFor('westRoad'),'‹');pin(objectFor('eastRoad'),'›');
   pin(objectFor('roadNote'),'?',progress.roads.notes.includes(3));
   pin(spring,'+');
   for(const o of fernTracks)if(o.x<gate){
    const [u,v]=point(o),k=Math.min(7,mw/41);
    disk(u,v,k,'#093b42',aqua,1.4);disk(u,v+k*.3,k*.34,aqua);
    for(let j=-1;j<2;j++)disk(u+j*k*.43,v-k*(j?.26:.4),k*.155,aqua);
    hit(u-10,v-10,20,20,o.name,()=>go(o.kind))
   }
   if(tangled())pin(objectFor(q.target),'!');
  }else if(tab===1){
   for(const o of rivals)pin(o,o.name.split(' ')[1][0],p.rivals.includes(o.key))
  }else if(tab===2){
   for(const o of seeds)if(p.found.includes(o.n))pin(o,'',true,()=>visit(o))
  }else{
   altars.forEach((o,i)=>pin(o,i+1,p.lit.includes(i)))
  }
  if(tab<2)for(const a of roadRivals())pin(a,a.n+1,wins>a.n);
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Trail','Rivals','Seeds','Altars'].forEach((s,j)=>button(left+j*(tw+6),top,tw,Math.min(44,dy-8),s,()=>{d.tab=j},j===tab?'sea':'subtle'));
  const headers=tab===1&&dy>=56;
  if(headers){
   text('Main trail',left+half/2,top+dy+5,13,cream,'center',800,half);
   text('Optional',left+half*1.5+7,top+dy+5,13,cream,'center',800,half)
  }
  const start=top+dy+(headers?18:0),row=dy-(headers?4.5:0);
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*row,half,row-8,label,fn,style)
  }
  function entry(i,o,label,done){
   pair(i,(done?'✓  ':'')+label,()=>go(o.kind),o.x>=gate?'off':done||q.target===o.kind?'sea':'subtle')
  }
  const line=(n,s,col=aqua)=>text(s,mid,start+n*dy,14,col,'center',750,width-5);
  if(tab===0){
   line(.22,wins+' / 4 rivals   ·   '+p.found.length+' / 10 seeds   ·   '+p.lit.length+' / 3 altars');
   line(.61,tangled()?'Thorns block the east bridge.':p.clear?'Briarhorn is safe.':'Tap a path to walk there.',tangled()?gold:dim);
   pair(2,'Emberfall',()=>go('westRoad'));
   pair(3,'Chart scrap'+(progress.roads.notes.includes(3)?' ✓':''),()=>go('roadNote'));
   entry(4,spring,'Dewspring');entry(5,locals[2],'Forester Orla');
   pair(6,'Heal · Kit ×'+kits(),()=>heal(),kits()&&!previewMode?'sea':'off');
   pair(7,'Wild tracks',()=>{
    const dist=o=>Math.hypot(o.x-player.x,o.y-player.y);
    go(fernTracks.filter(o=>o.x<gate).sort((a,b)=>dist(a)-dist(b))[0].kind)
   },'sea')
  }else if(tab===1){
   roadRivals().forEach((a,i)=>{
    entry(2*i,a,routeTrainer(3,i).name,i<wins);
    entry(2*i+1,rivals[i],rivals[i].name,p.rivals.includes(rivals[i].key))
   })
  }else if(tab===2){
   for(const o of seeds){
    const found=p.found.includes(o.n);
    pair(o.n,found?o.name:'?  '+o.name,()=>visit(o),found?(connected()?'sea':'subtle'):'off')
   }
  }else{
   line(.22,'Root travel   ·   '+p.lit.length+' / 3 altars');
   line(.62,connected()?'Pick a flower to ride the roots.':'Solve each altar to wake its tree.',cream);
   altars.forEach((o,i)=>entry(2+i,o,o.name,p.lit.includes(i)));
   pair(5,'View seeds',()=>{d.tab=2},'sea');
   line(3.42,'Each hidden seed grows into a travel stop.',dim)
  }
  button(left,b-8-dy,width,dy-8,q.title,()=>go(q.target))
 }
 return {here,people,objects,setNames,portraits,tangled,goal,meet,engage,heal,kits,paint,label,card,map,camera,finish,clearScene}
})();
