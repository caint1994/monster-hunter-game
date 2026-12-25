'use strict';
// Emberfall's rail emergency uses the town escape record. The crown still
// belongs to the original guardian quest, independent of these side trails.
const fall=(()=>{
 const state=()=>progress.fire.fall;
 const loose=()=>!previewMode&&!!progress.field&&!progress.field.cleared.includes(3);
 const kits=()=>state().found.length-state().used;
 const sound=k=>chartHost.coveSound?.(k);
 const rivals=[
  ['nix','Courier Nix','sora','ember',11,45,'Bet I can finish this before the soup goes cold.','A tree in the orchard drops more than fruit.'],
  ['orin','Prospector Orin','anvil','ember',58,15,'Think you can crack a team of solid rock?','Look east of the glassworks for a cyan glint.'],
  ['mae','Glassblower Mae','mira','ember',68,47,'Three colours of fire. Which one burns hottest?','Steam hides a cache west of the bell tower.'],
  ['holt','Driller Holt','rowan','mine',49,16,'Listen to the echoes. Three sets of footsteps.','Look above the crystals on the far ledge.'],
  ['iris','Ranger Iris','eira','mine',26,43,'The heat won’t slow my team down. Ready?','Search the old quarry past the smelter.']
 ].map(([id,name,skin,area,x,y,line,hint])=>({kind:'fall_'+id,id,name,skin,area,x,y,line,hint,fall:true}));
 const engineer={kind:'fallRook',name:'Engineer Rook',skin:'merchant',area:'ember',x:53,y:23,fall:true};
 const maker={kind:'fallLumi',name:'Lantern Market',skin:'pippa',area:'ember',x:23,y:43,fall:true};
 const keeper={kind:'fallKeeper',name:'Keeper Ashen',skin:'juno',area:'heart',x:24,y:15,fall:true};
 const cast=[...rivals,engineer,maker,keeper];
 const portraits=Object.fromEntries(cast.map(o=>[o.kind,o.skin]));
 const peopleByArea={
  ember:[...fireNPC,...cast.filter(a=>a.area==='ember')],
  mine:rivals.filter(a=>a.area==='mine'),heart:[keeper]
 };
 const people=()=>peopleByArea[scene]||[];
 const caches=[
  ['Ash Orchard',7,54],['Market Quay',33,51],['Glassworks',75,12],['Rail End',78,32],['Steam Gardens',49,46],
  ['Prismatic Ledge',61,8],['Furnace Falls',58,41],['Old Quarry',8,45],['Dawn Spire',41,8],['Echo Shrine',31,29]
 ].map(([name,x,y],n)=>({kind:'glass'+n,name,area:n<5?'ember':n<8?'mine':'heart',n,x,y,fall:true,type:'treasure',action:'Search'}));
 const brake={kind:'fallBrake',name:'Cart brake',x:60,y:31,fall:true,type:'treasure',action:'Brake'};
 const spring={kind:'fallSpring',name:'Spring of Ash',x:35,y:13,fall:true,type:'treasure',action:'Rest'};
 const nearby=()=>caches.filter(o=>o.area===scene);
 const has=o=>state().found.includes(o.n);
 function init(){
  progress.fire.fall??=fallRecord();
  for(const o of cast)names[o.kind]=o.name;
  names[maker.kind]='Lumi the glassmaker'
 }
 function items(){
  const a=nearby().filter(o=>!has(o));
  if(scene==='ember'&&loose()&&!state().brake)a.push(brake);
  if(scene==='heart')a.push(spring);
  return a
 }
 function emergency(){
  // Someone already exploring the caves before this expansion can finish
  // the puzzle or collect the crown without repeating their earlier steps.
  const f=progress.fire;
  return loose()&&f.gloves&&(!f.vents.length||f.crown&&!progress.roads.won.includes(3))
 }
 function rescueGoal(){
  const s=state();
  if(!s.warned)return {target:engineer.kind,title:'Find Engineer Rook'};
  if(!s.brake)return {target:brake.kind,title:'Stop the ore cart'};
  return {target:'escapee',title:'Free Cragclaw'}
 }
 function warn(){
  const q=rescueGoal();
  talk(engineer.kind,[state().brake?'The cart is secure. Cragclaw is still caught in the coupling!':'A runaway cart is heading for the cave lift. We have to stop it!'],q.title,()=>go(q.target));
  return true
 }
 function meet(o){
  if(!flameMap(scene)||!o.fall)return;
  const s=state(),who=o.kind;
  const send=(msg,label,target)=>talk(who,[msg],label,()=>go(target));
  if(who===engineer.kind){
   if(!loose())return send('The smith found a black star stamped on the torn label. Lumi might recognise the glass in that ink.','Visit Lantern Market',maker.kind);
   if(!s.warned){s.warned=true;remember(true)}
   if(s.brake)return warn();
   return send('A barcode split open. Cragclaw is snagged on the runaway cart! Lock the brakes from the lightest wagon to the heaviest or the train will tip.','Reach the brake',brake.kind)
  }
  if(who===brake.kind){
   if(!loose())return;
   if(!s.warned)return go(engineer.kind);
   if(s.brake)return warn();
   return openPanel('fallCard',{page:'brake',locks:0})
  }
  if(who===maker.kind){
   if(s.lens)return talk(who,[s.found.length===10?'Ten pieces, ten shades of fire. I made a lantern with your colours. Look for it on the market stall.':'The lens reads the glint of buried glass. Open Finds on the Crater map and pick a glint.'],'See finds',()=>openPanel('map',{tab:2}));
   if(s.found.length<3)return talk(who,['I can grind a lens from three shards of fireglass. Look for little blue flashes on the ground. Try the orchard and the end of the quay first.'],'See finds',()=>openPanel('map',{tab:2}));
   s.lens=true;remember(true);sound('glass');return openPanel('fallCard',{page:'lens'})
  }
  if(who===keeper.kind)return send('The crater shudders twice before Infernodrake unleashes Magma Surge. Guard when you see the warning. The spring will restore your team.','Visit the spring',spring.kind);
  if(who===spring.kind)return openPanel('fallCard',{page:'spring'});
  const rival=rivals.find(a=>a.kind===who&&scene===a.area);
  if(rival)return openPanel('fallCard',{page:'rival',rival});
  if(!caches.includes(o)||o.area!==scene||has(o))return;
  s.found.push(o.n);remember(true);sound('glass');
  openPanel('fallCard',{page:'find',o});
  sayLive(o.name+' cache. One fireglass shard and a field kit.')
 }
 function pull(n){
  const d=modal,s=state();
  if(scene!=='ember'||d?.type!=='fallCard'||d.page!=='brake'||!loose()||!s.warned||s.brake)return;
  if(n!==[1,0,2][d.locks]){d.locks=0;d.slip=true;sayLive('Brake slipped. Start with two tonnes.');return}
  d.slip=false;d.locks++;sound('forge');
  if(d.locks===3){
   s.brake=true;remember(true);openPanel('fallCard',{page:'stop'});
   sayLive('Cart stopped. Rescue Cragclaw.')
  }
 }
 function rescued(){
  sound('glass');
  talk(engineer.kind,['The brake held! Cragclaw pulled free and burrowed into the cliffs.','See this black star on the torn label? It’s the same mark we found on the crater anchor.'],craterGoal().title,()=>go(craterGoal().target))
 }
 function challenge(){
  const d=modal,a=d?.rival;
  if(d?.type!=='fallCard'||d.page!=='rival'||!rivals.includes(a)||scene!==a.area)return;
  storyEncounter('fall:'+a.id,won=>{
   closePanel();
   if(!won)return toast(a.name+' is ready for a rematch.');
   const s=state();
   if(!s.rivals.includes(a.id)){s.rivals.push(a.id);remember(true)}
   openPanel('fallCard',{page:'win',rival:a})
  })
 }
 function guardian(){
  if(scene==='heart'&&progress.fire.bridge)openPanel('fallCard',{page:'boss'})
 }
 function heal(free=false){
  if(previewMode||!flameMap(scene)||(!free&&!kits()))return;
  if(free&&(scene!=='heart'||modal?.page!=='spring'||distance(player,spring)>1))return;
  const team=chartHost.party();
  closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Healing unavailable. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'The spring restored your team.':'Restored  ·  '+kits()+' kits left')
 }
 function visit(o){
  if(!caches.includes(o)||o.area!==scene)return;
  if(!has(o)){if(state().lens)go(o.kind);return}
  closePanel();
  if(state().rivals.length===5&&walkable(o.x,o.y)){
   place(scene,o.x,o.y,'down');remember(true);sound('small');toast('Lantern ride  ·  '+o.name)
  }else walkTo(loc(o.x,o.y))
 }

 // Luminous fireglass chips are small enough to reward searching by eye.
 function glass(c,x,y,t,open=false){
  const r=pencil(c),f=Math.floor(t/340)%4;
  r(x-9,y,18,3,'#371a3288');r(x-7,y-5,14,6,'#231935');
  r(x-6,y-5,12,4,'#bb6246');r(x-4,y-6,9,3,'#ffac53');
  for(const [dx,h] of [[-4,5],[0,9],[4,4]]){
   const u=x+dx,v=y-h-3;
   r(u-2,v,5,h+2,'#372a60');r(u-1,v,3,h+1,'#149cbd');
   r(u-1,v-1,2,h,'#7ff8f7');r(u,v-1,1,3,'#fffce1')
  }
  const u=x+(f<2?5:-3),v=y-16+(f%2),size=1+f%3;
  r(u-size,v,2*size+1,1,'#ffeda5');r(u,v-size,1,2*size+1,'#fffde0');
  if(open||state().lens){r(x-3,y-23,7,2,'#ffffe4');r(x-2,y-21,5,1,'#ffdc55');r(x-1,y-20,3,1,'#ffb546')}
 }
 function paint(c,t){
  if(scene==='ember')paintGreaterEmberfall(c,t);else paintGreaterCrater(c,t);
  for(const o of nearby())if(!has(o))glass(c,px(o.x),py(o.y),t);
  if(scene!=='ember')return;
  const r=pencil(c),s=state();
  if(s.found.length===10){
   const x=px(maker.x)+22,y=py(maker.y)-21;
   r(x-7,y-18,14,21,'#2a1734');r(x-4,y-21,8,26,'#f59b37');
   for(let j=0;j<5;j++)r(x-6,y-16+j*4,12,3,['#ffaa4b','#fff89c','#ff6189','#6ceeda','#be91fc'][j]);
   r(x-2,y+4,4,6,'#cf4d42')
  }
  if(!loose())return;
  const x=px(brake.x),y=py(brake.y),on=s.brake;
  r(x-10,y-5,20,6,'#311c3b');r(x-8,y-6,16,5,'#eb8b3d');
  for(let j=0;j<10;j++){
   const a=x+(on?1:-1)*Math.floor(j*.75);
   r(a-2,y-7-j,5,1,'#1f1832');r(a-1,y-7-j,2,1,'#e4ded4')
  }
  const a=x+(on?7:-7);
  r(a-5,y-22,11,8,'#321833');r(a-4,y-21,9,6,on?'#41e0bd':'#ef433d');r(a-3,y-20,5,2,'#fff6a3')
 }
 function beast(c,a,t){
  const q=images.Cragclaw,x=a.x,y=a.y,r=pencil(c);
  r(x-20,y-4,40,6,'#38172599');r(x-15,y,28,3,'#341825');
  if(q?.naturalWidth){
   const k=49/Math.max(q.naturalWidth,q.naturalHeight),w=Math.round(k*q.naturalWidth),h=Math.round(k*q.naturalHeight);
   c.save();c.imageSmoothingEnabled=true;c.drawImage(q,x-Math.round(w/2),y-h,w,h);c.restore()
  }
  for(let j=0;j<8;j++){
   const f=(j/8+t/830)%1;
   r(x+(j%2?1:-1)*Math.round(11+14*f),y-Math.round(15*Math.sin(f*Math.PI)),2,2,j%3?'#ffba4e':'#fff4bc')
  }
 }
 function label(o,at,active){
  if(o.type==='treasure'&&o.n!=null&&!state().lens)return false;
  const y=at.y-(o===spring?55:o.type==='person'?36:29)*Z,x=clamp(at.x,66,W-66);
  if(y>98&&y<H-95){
   const won=o.id&&state().rivals.includes(o.id);
   sign(x,y,o.name+(won?' ✓':''),active);
   hit(x-56,y-18,112,36,o.name,()=>walkTo(o,o));
   if(active)drawPointer(x,y-21)
  }
  const reach=o===spring?48:26;
  hit(at.x-20,at.y-reach*Z,40,reach*Z+8,o.name,()=>walkTo(o,o));return true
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
   const a=d.rival,plan=chartHost.plan('fall:'+a.id),won=d.page==='win';
   head('CRATER RIVALS   /   '+s.rivals.length+' OF 5',a.name+(won?' defeated':''));
   const u=(S+6)/3;
   plan.names.forEach((name,i)=>{
    const left=l+i*u;
    box(left,top,u-6,height,10,ink,won?aqua:border);
    drawImageFit(name,left+3,top+7,u-12,height-39);
    text(name,left+(u-6)/2,base-16,13,cream,'center',850,u-11)
   });
   if(won)foot(s.rivals.length===5?'Lantern rides unlocked at every find.':'“You’ve earned a clue.”',a.hint,'Continue exploring',closePanel);
   else foot('“'+a.line+'”','Optional match  ·  Three opponents',(s.rivals.includes(a.id)?'Rematch ':'Challenge ')+a.name.split(' ').at(-1),challenge,true);
   return
  }
  const boss=d.page==='boss',cart=['brake','stop'].includes(d.page),springCard=d.page==='spring';
  box(l,top,S,height,13,'#251936',boss||cart?'#e57946':'#5486a3',2);
  g.save();g.beginPath();g.roundRect(l,top,S,height,13);g.clip();
  const glow=g.createRadialGradient(cx,base,1,cx,base,Math.max(S*.65,height));
  glow.addColorStop(0,boss||cart?'#ffb855':'#fbffb0');
  glow.addColorStop(.38,boss||cart?'#b9372c':'#11869f');
  glow.addColorStop(1,boss||cart?'#2d152f':'#11253c');
  g.fillStyle=glow;g.fillRect(l,top,S,height);
  for(let i=0;i<58;i++){
   const u=l+(i*83%353)*S/353,v=base-((i*47+t/(26+i%9))%height);
   g.fillStyle=i%3?(boss||cart?'#ff9f43':'#62f7e6'):'#fff8be';g.fillRect(u,v,2,2+i%3)
  }
  if(boss||d.page==='stop'){
   drawImageFit(boss?'Infernodrake':'Cragclaw',l+4,top+4,S-8,height-10)
  }else if(d.page==='brake'){
   const u=(S-14)/3;
   for(let j=0;j<3;j++){
    const a=l+7+u*(j+.5),z=[1,0,2].indexOf(j)<d.locks,h=Math.min(72,height*.41);
    box(a-u*.42,mid-h*.58,u*.84,h,8,z?'#1b7474':'#382a46',z?aqua:'#f6bc65',2);
    for(const side of [-1,1])disk(a+side*u*.24,mid+h*.48,h*.15,ink,cream,2);
    text(z?'✓':[4,2,6][j]+' t',a,mid-3,Math.min(h*.56,29),z?aqua:cream,'center',850,u*.75)
   }
  }else if(springCard){
   const scale=Math.min(S/235,height/145);
   for(let i=0;i<4;i++){
    g.beginPath();g.ellipse(cx,mid+height*.15,scale*(105-i*17),scale*(40-i*7),0,0,Math.PI*2);
    g.fillStyle=['#2c2053','#ffc873','#2ca6af','#75ffea'][i];g.fill()
   }
   for(let j=0;j<4;j++)for(let i=0;i<13;i++){
    const n=(i+t/190)%13;
    g.fillStyle='rgba(219,255,245,'+(.91-n*.065)+')';
    g.fillRect(cx+scale*((j-1.5)*28+Math.sin(n/2)*6),mid+scale*(12-n*6),6*scale,4*scale)
   }
  }else{
   const scale=Math.min(height/31,S/34,7);
   if(d.page==='lens'){
    g.translate(cx,mid);g.rotate(-.7);box(-6,9*scale,12,5*scale,4,gold,ink,2);
    disk(0,0,9*scale,'#95fbfb42',gold,5)
   }else g.translate(cx,mid);
   g.scale(scale,scale);glass(g,0,10,t,false)
  }
  g.restore();
  if(boss){
   head(progress.fire.crown?'EMBER CROWN   /   REMATCH':'CRATER HEART   /   GUARDIAN','Infernodrake');
   foot('Guard against Magma Surge to cool its armour.','Hit back hard. Below half HP it erupts faster.',progress.fire.crown?'Rematch':'Battle Infernodrake',()=>lineup('tyrant'),true)
  }else if(d.page==='brake'){
   head('RAIL YARD   /   '+d.locks+' OF 3 LOCKED','Runaway ore cart');
   text(d.slip?'Brake slipped! Start with 2 tonnes.':'Brake the lightest wagon first.',cx,base+(small?15:24),15,d.slip?gold:aqua,'center',800,S);
   text('Work up to the heaviest wagon.',cx,base+(small?38:50),14,cream,'center',650,S);
   const u=(S+7)/3;
   for(let j=0;j<3;j++){
    const done=[1,0,2].indexOf(j)<d.locks;
    button(l+j*u,b-(small?55:63),u-7,small?40:46,done?'Locked':'Brake '+(j+1),()=>pull(j),done?'off':'gold');
    if(!done)hit(l+7+j*(S-14)/3,top,(S-14)/3,height,'Wagon '+(j+1),()=>pull(j))
   }
  }else if(d.page==='stop'){
   head('EMBERFALL   /   BRAKES LOCKED','The cart has stopped!');
   foot('Cragclaw is caught in the coupling.','Battle to free it before the pins give way.','Reach Cragclaw',()=>go('escapee'))
  }else if(springCard){
   head('CROWN CLOISTER   /   REST','Spring of Ash');
   foot('The water restores your entire team.','Save your kits for the trail.',previewMode?'Continue': 'Rest for free',previewMode?closePanel:()=>heal(true))
  }else if(d.page==='lens'){
   head('LANTERN MARKET   /   GIFT','Fireglass lens');
   foot('Lumi polished the shards into a lens.','Finds now marks every cache in the area.','Open Finds',()=>openPanel('map',{tab:2}))
  }else{
   head('FIREGLASS   /   '+s.found.length+' OF 10',d.o.name);
   const lens=scene==='ember'&&!s.lens&&s.found.length>=3;
   foot('+1 shard and a field kit',s.found.length===10?'A lantern now glows in your honour at the market.':lens?'Lumi can make a lens from three shards.':'Use a field kit from the Crater map to heal.',lens?'Visit Lumi':'Keep exploring',lens?()=>go(maker.kind):closePanel)
  }
 }
 // The map follows the current floor. A lens reveals still-buried caches,
 // while all five rival victories enable rides to visited sites on this floor.
 function map(d){
  const s=state(),tab=d.tab||0,q=objective(),wide=H<545&&W>495;
  const {x,y,w,h,b}=centered(wide?820:436,wide?490:736),l=x+14,S=w-28;
  const title=scene==='heart'?'Crater Heart':scene==='mine'?'Lava Caves':'Emberfall';
  text(title,l,y+26,22,cream,'left',900,w-174);
  button(x+w-150,y+9,94,33,'World map',openAtlas,'subtle');closeButton(x+w-28,y+25);
  const maxW=wide?S*.47:S,maxH=wide?h-78:Math.max(67,h-385);
  const mw=Math.min(maxW,maxH*world.W/world.H),mh=mw*world.H/world.W;
  const mx=l+(maxW-mw)/2,my=wide?y+52+(h-68-mh)/2:y+55;
  const left=wide?l+maxW+12:l,width=l+S-left,mid=left+width/2;
  const top=wide?y+54:my+mh+12,dy=Math.min(65,(b-top-8)/6),tw=(width-18)/4,half=(width-7)/2;
  box(mx-2,my-2,mw+4,mh+4,11,'#351a2d','#d59253',1.6);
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
  const route=scene==='ember'?[['cinder','Cinder'],['smithy','Forge'],['lodge','Ash Inn'],['shaft','Lava caves'],['downLift','Reef lift'],['fallLumi','Lantern Market']]:
   scene==='mine'?[['eastVent','East valve'],['westVent','West valve'],['cooler','Cooling tank'],['sanctum','Caldera'],['outMine','Emberfall']]:
   [['tyrant','Infernodrake'],['fallSpring','Spring of Ash'],['fallKeeper','Keeper Ashen'],['outHeart','Lava caves']];
  const here=rivals.filter(a=>a.area===scene),finds=nearby();
  const stops=scene==='ember'?[['clinic','Heal'],['supplies','Shop'],['fallRook','Engineer Rook'],...(loose()?[['escapee','Cragclaw']]:[]),['Emberfang','Emberfang'],['Blazetail','Blazetail']]:
   scene==='mine'?[['outMine','Emberfall'],['sanctum','Crater Heart']]:[['fallSpring','Spring of Ash'],['outHeart','Lava caves']];
  const list=tab===3?stops:route;
  if(tab===1)here.forEach(a=>pin(a,a.name.split(' ')[1][0],s.rivals.includes(a.id)));
  else if(tab===2){for(const o of finds)if(s.lens||has(o))pin(o,'?',has(o),()=>visit(o))}
  else for(const [key,title] of list)if(key!==q.target)pin(objectFor(key),title[0],progress.fire.vents.includes(key));
  if(!tab||tab===3)pin(objectFor(q.target),'!');
  const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore();
  ['Trail','Rivals','Finds','Team'].forEach((a,j)=>button(left+j*(tw+6),top,tw,Math.min(44,dy-8),a,()=>{d.tab=j},j===tab?'sea':'subtle'));
  const start=top+dy;
  function pair(i,label,fn,style='subtle'){
   button(left+i%2*(half+7),start+Math.floor(i/2)*dy,half,dy-8,label,fn,style)
  }
  const line=(n,a,col=aqua)=>text(a,mid,start+n*dy,14,col,'center',750,width-5);
  if(tab===1){
   line(.2,s.rivals.length+' / 5 crater rivals defeated');
   line(.61,s.rivals.length===5?'Lantern rides unlocked at every find.':'Win all five for rides to discovered caches.',cream);
   here.forEach((a,i)=>pair(i+2,(s.rivals.includes(a.id)?'✓  ':'')+a.name,()=>go(a.kind)));
   if(scene==='heart')pair(2,'To cave rivals',()=>go('outHeart'));
   if(scene==='mine')pair(4,'To town rivals',()=>go('outMine'));
   if(scene==='ember')pair(5,'To cave rivals',()=>go('shaft'));
   line(3.4,'Three in Emberfall  ·  Two in the caves',dim)
  }else if(tab===2){
   line(.2,s.found.length+' / 10 shards  ·  '+finds.filter(has).length+' / '+finds.length+' here');
   line(.61,s.lens?'Lens active  ·  Tap a cache to visit.':'Look for cyan glints. Show Lumi three shards.',cream);
   for(const [i,o] of finds.entries())pair(i+2,(has(o)?'✓  ':s.lens?'':'?  ')+o.name,()=>visit(o),has(o)?'sea':s.lens?'subtle':'off');
   if(scene==='ember')pair(7,s.lens?'Lens ✓':'Visit Lumi',()=>go(maker.kind),s.lens?'subtle':'gold');
   else line(3.4,s.found.length===10?'Lantern lit at the market':'Visit Lumi at Lantern Market in Emberfall.',dim)
  }else{
   if(!tab){
    line(.21,s.rivals.length+' / 5 rivals   ·   '+s.found.length+' / 10 shards   ·   '+kits()+' kits');
    line(.61,scene==='ember'&&loose()?'Runaway cart in the rail yard!':scene==='mine'&&!progress.fire.bridge?'Valves open  ·  '+progress.fire.vents.length+' / 2':progress.fire.crown?'Ember Crown earned':'Tap a path to walk there.',gold)
   }else button(left,start,width,dy-8,'Heal · Kit ×'+kits(),()=>heal(),kits()&&!previewMode?'sea':'off');
   for(const [i,[key,label]] of list.entries()){
    const obj=objectFor(key),done=progress.fire.vents.includes(key)||key==='cooler'&&progress.fire.bridge||key==='tyrant'&&progress.fire.won;
    pair(i+2,(done?'✓  ':'')+label,()=>go(key),!obj||key==='sanctum'&&!progress.fire.bridge?'off':q.target===key?'sea':'subtle')
   }
  }
  button(left,b-8-dy,width,dy-8,q.title,()=>go(q.target))
 }
 return {init,portraits,people,items,loose,emergency,rescueGoal,warn,meet,pull,rescued,challenge,guardian,heal,paint,beast,label,card,map}
})();
