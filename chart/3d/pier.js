'use strict';
// Sunwake Pier. Permanent finds and the incident belong to the route save.
// HP, squad membership and battle EXP always belong to the parent game.
const pier=(()=>{
 const relics=[
  [7,37,'Sun Shell','Tide pools','#ff936a'],
  [24,12,'Wind Rose','Mill garden','#ffcf61'],
  [43,14,'Prism Lens','East lookout','#66edda'],
  [41,40,'Moon Pearl','Pearl Cove','#cfb2ff']
 ];
 const person=(kind,name,x,y,skin,action='Talk')=>({type:'person',pier:true,kind,name,x,y,skin,action});
 const locals=[
  person('pierFlo','Fisher Flo',10,26,'sailor'),
  person('pierJoss','Engineer Joss',23,25,'pippa'),
  person('pierRen','Lookout Ren',45,29,'merchant'),
  person('pierAngler','Angler Nori',25,41,'nova','Battle')
 ];
 const volt=person('pierVolt','Voltrix',30,27,'Voltrix','Battle');
 const items=relics.map(([x,y,name],n)=>({x,y,name,n,type:'treasure',kind:'pierChest'+n,pier:true,action:'Open'}));
 const state=()=>progress.roads.pier;
 const outage=()=>roadWins(0)===1&&!state()?.power;
 const hidden=()=>outage()&&!previewMode&&!harbourPuzzles.done(2);
 const jammed=()=>roadWins(0)===1&&state()?.power&&!previewMode&&!harbourPuzzles.done(3);
 const kits=()=>state().found.length-state().used;
 const here=()=>onRoad()&&progress.roads.active===0;
 // These patches use the same level, rare roll, HP and EXP as wild training.
 // The species stays unknown until the host starts a new encounter.
 const patches=[[9,29],[26,25],[41,29]].map(([x,y],n)=>({
   kind:'pierWild'+n,type:'person',pier:true,wildPier:true,name:'Wild tracks',x,y,action:'Search'
 }));
 const crew=locals.concat(volt),cargo=locals.concat({...volt,name:'Sparking crates',action:'Search'});
 function setNames(){for(const o of crew)names[o.kind]=o.name}
 function people(){return (outage()?(hidden()?cargo:crew):locals).concat(patches)}
 function objects(){return [...people(),...items.filter(o=>!state().found.includes(o.n))]}
 function meet(o){
  if(!here()||o.x>=nextGate())return;
  const p=state();
  switch(o.kind){
   case 'pierWild0':case 'pierWild1':case 'pierWild2':return towns.train();
   case 'pierVolt':
    if(!outage())return;
    if(hidden())return harbourPuzzles.open(2,()=>openPanel('pierAlert'));
    return openPanel('pierAlert');
   case 'pierAngler':openPanel('pierDuel');return;
   case 'pierFlo':
    if(p.found.length===4)return talk(o.kind,['All four treasures! That shell was my first find, too. Hold it to your ear. Hear the ferry coming home?']);
    return talk(o.kind,[p.found.includes(0)?'A chart scrap washed up by the lighthouse. I pinned it to the board up north.':'I saw a glint between the beach umbrellas. Take the south loop past the tide pools. Each chest holds a Field Kit for your team.'],
     p.found.includes(0)?'Visit the lighthouse':'Walk to the pools',()=>p.found.includes(0)?go('roadNote'):walkTo(loc(8,35)));
   case 'pierJoss':
    return p.power?talk(o.kind,['Hear that hum? The turbine’s turning again. If you fancy a challenge, Nori’s down on the fishing deck.'],'Visit Nori',()=>go('pierAngler')):
     talk(o.kind,['Voltrix escaped from a barcode and dived into the cargo by the turbine. Sparks are jumping between the crates!'],'Find Voltrix',()=>go('pierVolt'));
   case 'pierRen':
    return talk(o.kind,['The old cliff path loops up to the lookout. Follow the steps north, or take the sandy path down to Pearl Cove.']);
  }
  if(items[o.n]!==o||p.found.includes(o.n))return;
  p.found.push(o.n);remember(true);openPanel('pierFind',{n:o.n})
 }
 function engage(){
  const incident=modal?.type==='pierAlert';
  if(!here()||!roadWins(0)||(incident?!outage()||hidden():modal?.type!=='pierDuel'))return;
  storyEncounter(incident?'pier:voltrix':'pier:angler',won=>{
   closePanel();
   if(!won)return toast(incident?'Voltrix is still here. Heal before trying again.':'Nori will wait for a rematch.');
   if(incident)state().power=true;else state().angler=true;
   remember(true);
   openPanel(incident?'pierClear':'pierWin',{started:now})
  })
 }
 function useKit(){
  if(!here()||previewMode||kits()<1)return;
  const team=chartHost.party();
  const failed=()=>{closePanel();toast('Kit saved. Check Save & Recovery before healing.')};
  if(!team)return failed();
  const hurt=team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max);
  if(hurt&&!chartHost.party('centre'))return failed();
  if(hurt){state().used++;remember(true);towns.refreshAfterBattle()}
  closePanel();toast(hurt?'Team fully healed  ·  '+kits()+' kits left':'Full HP already. Kit saved.')
 }

 function chest(r,x,y,open,t){
  const edge='#452841';
  r(x-10,y-1,20,4,'#29254066');
  r(x-9,y-8,18,10,edge);r(x-8,y-7,16,7,'#9d4934');r(x-7,y-4,14,1,'#e07833');
  r(x-9,y-14,18,8,edge);r(x-7,y-16,14,2,edge);
  r(x-8,y-12,16,5,open?'#592f38':'#f08a29');r(x-7,y-14,14,3,open?'#83433b':'#ffd055');
  for(const d of [-7,5]){r(x+d,y-14,3,14,open?'#b3794b':'#ffbf30');r(x+d,y-13,1,9,'#ffed98')}
  r(x-8,y-8,16,2,open?'#492d30':'#ffe882');
  if(open){r(x-7,y-8,14,4,'#3e273e');return}
  r(x-3,y-9,6,6,edge);r(x-2,y-8,4,4,'#fff6a1');r(x,y-7,1,2,edge);
  for(let j=0;j<3;j++){
   const u=x+8*Math.sin(j*15+t/580),v=y-18-((j*6+t/105)%15),s=j===0?4:2;
   r(u-s,v,s*2+1,1,'#fff894');r(u,v-s,1,s*2+1,'#fffbdc')
  }
 }
 function spark(r,x,y,span,t){
  for(let i=0;i<span;i++){
   const k=(i+Math.floor(t/95))%13,u=x+(k<6?k-2:8-k);
   r(u-3,y+i,7,1,'#ed81ff80');r(u-1,y+i,3,1,'#fffacb')
  }
 }
 function paint(c,t){
  const p=state(),r=pencil(c);
  paintPier(c,t,p.power);
  for(const o of items)chest(r,px(o.x),py(o.y),p.found.includes(o.n),t);
  const x=px(34),y=py(27)-6;
  for(const dir of [-1,1]){
   const v=y+dir*28;
   r(x-6,v-6,12,12,'#192646');r(x-4,v-4,8,8,p.power?'#29e4b4':'#ff725a');
   r(x-3,v-2,6,3,'#fff5ae')
  }
  if(outage()){
   spark(r,x,y-24,48,t);spark(r,x+1,y-24,48,-t);
   for(const s of [-1,1])spark(r,px(30)+s*19,y-39,26,t+s*241)
  }
 }
 function voltrix(c,a,t){
  if(hidden()){
   const r=pencil(c);
   r(a.x-20,a.y-3,40,5,'#29254066');
   for(const [dx,dy] of [[-9,-17],[9,-17],[0,-34]]){
    const x=a.x+dx-9,y=a.y+dy;
    r(x,y,18,18,'#40243e');r(x+1,y+1,16,16,'#eda450');
    r(x+1,y+1,16,2,'#ffe17a');r(x+3,y+4,12,11,'#a55237');
    for(let j=0;j<10;j++){
     r(x+3+j,y+4+j,2,2,'#fecc64');r(x+12-j,y+4+j,2,2,'#fecc64')
    }
    r(x+5,y+6,8,6,'#fffcd1');
    for(const k of [6,8,9,11])r(x+k,y+7,1,4,'#39213e')
   }
   return
  }
  // Enlarge the same animated sprite the field guide uses.
  c.save();c.translate(a.x,a.y-3);c.scale(2,2);
  drawThunder(c,'Voltrix',0,0,'left',0,t);c.restore()
 }
 function label(o,at,active){
  if(o.kind!=='pierVolt'&&o.kind!=='pierAngler')return false;
  const y=at.y-(active?62:32)*Z;
  if(y>88&&y<H-135&&at.x>29&&at.x<W-29){
   sign(at.x,y,active?'!  '+o.name:state().angler?'Nori  ✓':'Angler Nori',1);
   hit(at.x-45,y-15,90,34,o.name,()=>walkTo(o,o))
  }
  if(active)hit(at.x-22*Z,at.y-46*Z,44*Z,48*Z,o.name,()=>walkTo(o,o));
  return true
 }
 function clearScene(d){
  const age=now-d.started,v=City3.active()?City3.projectPier(30,27):worldPoint(px(30),py(27)-17);
  if(!reduced){
   for(let j=0;j<26;j++){
    const f=Math.min(1,age/(650+j*40)),r=f*105+9;
    disk(v.x+Math.sin(j*2.4)*r,v.y+Math.cos(j*2.4)*r-f*70,(1-f)*6,j%3?aqua:gold)
   }
  }
  const u=W/2,by=H*.69;
  box(u-130,by,260,56,12,ink,aqua,2);
  text('Power restored',u,by+18,19,aqua,'center',900);
  text(jammed()?'Next, lower the ferry ramp':'The east bridge is clear',u,by+39,14,cream,'center');
  if(age>(reduced?1150:2600))closePanel()
 }

 // One walking map for both orientations. Hidden chests have no map pins.
 function map(){
  const low=H<525&&W>=450;
  const {x,y,w,h,b}=centered(low?788:454,low?416:709),s=state(),q=roadGoal(),n=roadWins(0);
  const l=x+15,width=w-30;
  text('Sunwake Pier',l,y+27,21,cream,'left',900,width-130);
  text('ROUTE 01',x+w-56,y+27,12,aqua,'right',800);
  closeButton(x+w-28,y+26);
  const right=low?Math.round(width*.5):width,r=l+width-right;
  const maxW=low?width-right-12:width,top=y+53;
  const mh=Math.min(maxW*world.H/world.W,h-(low?70:286)),mw=mh*world.W/world.H,left=l+(maxW-mw)/2;
  box(l,top,maxW,mh,11,'#146491','#659fbb',2);
  g.save();g.beginPath();g.roundRect(l,top,maxW,mh,11);g.clip();
  g.imageSmoothingEnabled=true;g.drawImage(world.cv,left,top,mw,mh);
  // Tapping an unmarked path also sets a walking destination.
  hit(left,top,mw,mh,'Walk here',(x,y)=>{closePanel();walkTo(loc(Math.floor((x-left)*world.W/mw),Math.floor((y-top)*world.H/mh)))});
  const pin=(kind,str,done=false)=>{
   const o=objectFor(kind),u=left+(o.x+.5)*mw/world.W,v=top+(o.y+.5)*mh/world.H;
   const locked=o.x>=nextGate(),focus=q.target===kind;
   disk(u,v,focus?13:11,focus?gold:done?aqua:locked?navy:cream,ink,2);
   text(done?'✓':str,u,v,13,locked?'white':ink,'center',900);
   hit(u-16,v-17,32,34,o.name,()=>go(kind))
  };
  pin('roadRival','1',n>0);pin('roadRival1','2',n===2);
  pin('roadNote','?',progress.roads.notes.includes(0));pin('pierAngler','N',s.angler);
  pin('westRoad','‹');pin('eastRoad','›');
  for(const patch of patches){
   if(patch.x>=nextGate())continue;
   const x=left+(patch.x+.5)*mw/world.W,y=top+(patch.y+.5)*mh/world.H;
   disk(x,y,7.5,'#092e43','#77ffd8',1.5);
   disk(x,y+2,2.7,'#77ffd8');
   for(const j of [-1,0,1])disk(x+j*3,y-2.6+Math.abs(j),1.22,'#77ffd8');
   hit(x-11,y-10,22,21,'Wild tracks',()=>go(patch.kind));
  }
  if(outage())pin('pierVolt','!');
  const u=left+(player.x+.5)*mw/world.W,v=top+(player.y+.5)*mh/world.H;
  disk(u,v,6,'#ff5564','white',2);g.restore();
  const bh=Math.min(46,Math.floor((h-(low?137:mh+131))/3)),row=bh+9,by=b-16-bh-2*row;
  const strip=low?top:top+mh,gap=by-65-strip;
  if(gap>=55){
   const cy=strip+gap*.5,art=Math.min(54,gap-22);
   relics.forEach((data,i)=>{
    const u=r+right*(i+.5)/4,found=s.found.includes(i);
    if(found)relic(i,u,cy-9,art);
    else{
     disk(u,cy-9,art*.41,ink,border,2);
     text('?',u,cy-9,art*.46,dim,'center',900)
    }
    text(found?data[2]:data[3],u,cy+art*.5+4,12,found?data[4]:dim,'center',800,right/4-4)
   })
  }
  text(n+' / 2 rivals    ·    '+s.found.length+' / 4 treasures',r+right/2,by-44,15,cream,'center',800,right);
  text(outage()?'Power out  ·  '+q.title:jammed()?'Power restored  ·  Ramp jammed':s.power?'Power restored  ·  East bridge open':'Tap a paw print for a wild battle',r+right/2,by-22,13,aqua,'center',700,right);
  const half=(right-9)/2;
  button(r,by,half,bh,'Lighthouse',()=>go('roadNote'),'subtle');
  button(r+half+9,by,half,bh,'Angler Nori'+(s.angler?' ✓':''),()=>go('pierAngler'),n?'subtle':'off');
  button(r,by+row,half,bh,'Genesis City',()=>go('westRoad'),'subtle');
  button(r+half+9,by+row,half,bh,'Heal · Kit ×'+kits(),useKit,kits()&&!previewMode?'sea':'off');
  button(r,by+2*row,right,bh,q.title,()=>go(q.target))
 }

 function relic(n,x,y,size){
  // Small enamel badges for the four finds.
  const shade=relics[n][4];
  g.save();g.translate(x,y);g.scale(size/100,size/100);
  disk(0,0,47,'#0c243b',shade,2);disk(0,0,39,'#214761','#47718b',2);
  if(n===0){
   for(let j=-3;j<=3;j++){
    g.save();g.translate(0,20);g.rotate(j*.32);
    box(-7,-49+Math.abs(j)*4,14,50-Math.abs(j)*4,7,j%2?shade:'#ffce89','#9e483c');g.restore()
   }
   box(-11,19,22,6,2,cream)
  }else if(n===1){
   for(let j=0;j<8;j++){
    shape([[-6,-5],[0,j%2?-24:-35],[7,-5]],j%2?cream:shade);g.rotate(Math.PI/4)
   }
   disk(0,0,7,'#f26754',cream,3)
  }else if(n===2){
   shape([[-26,-6],[-12,-23],[14,-23],[27,-6],[0,29]],shade,cream,2);
   shape([[-24,-5],[0,28],[-9,-5]],'#26a6bb');shape([[26,-5],[0,28],[8,-5]],'#468ad6');
   shape([[-10,-6],[0,-22],[10,-6]],cream)
  }else{
   disk(0,0,25,'#977acc',cream,2);disk(-3,-4,21,shade);disk(-9,-11,8,'#fffbee')
  }
  g.restore()
 }
 function card(d){
  const find=d.type==='pierFind',alert=d.type==='pierAlert',win=d.type==='pierWin';
  const {x,y,w,h,cx,b}=centered(430,find?415:alert?468:389),l=x+16,S=w-32,small=h<370;
  const a=y+(small?71:92),end=b-(small?122:149),height=end-a;
  const tag=find?'TREASURE   ·   '+relics[d.n][3].toUpperCase():alert?'BARCODE ESCAPE   ·   ROUTE 01':'OPTIONAL RIVAL   ·   FISHING DECK';
  const title=find?relics[d.n][2]:alert?'Blackout at the pier':win?'Nori defeated':'Angler Nori';
  text(tag,l,y+25,12,alert?gold:aqua,'left',900,S-36);closeButton(x+w-28,y+25);
  text(title,cx,y+(small?51:61),small?20:25,cream,'center',900,S);
  if(find){
   relic(d.n,cx,a+height*.5,Math.min(146,height))
  }else if(alert){
   box(l,a,S,height,14,'#12223e','#a875b3',2);
   g.save();g.beginPath();g.roundRect(l,a,S,height,14);g.clip();
   for(let j=0;j<24;j++){
    const q=j*Math.PI/12+(reduced?0:now*.00008),u=cx,v=a+height/2;
    shape([[u,v],[u+260*Math.cos(q),v+260*Math.sin(q)],[u+235*Math.cos(q+.12),v+235*Math.sin(q+.12)]],j%2?'#322e58':'#222b4e')
   }
   drawImageFit('Voltrix',l+8,a+5,S-16,height-9);g.restore()
  }else{
   const roster=chartHost.plan('pier:angler').names;
   roster.forEach((name,j)=>{
    const w=(S-12)/3,x=l+j*(w+6);
    box(x,a,w,height,10,ink,win?aqua:border);
    drawImageFit(name,x+3,a+4,w-6,height-29);
    text(name,x+w/2,end-14,13,cream,'center',800,w-8)
   })
  }
  const lines=find?['+1 Field Kit    ·    '+state().found.length+' / 4 treasures','Heal your whole team from the Pier map.']:
   alert?['Voltrix escaped from a cargo barcode.','Defeat it to restore power to the bridge.']:
   win?['“You’ve earned your sea legs, Seeker!”','Come back for a rematch any time.']:
   ['“Let’s see how you handle a full crew!”','Your team keeps any damage after battle.'];
  text(lines[0],cx,end+(small?16:24),15,aqua,'center',800,S);
  text(lines[1],cx,end+(small?39:50),14,cream,'center',600,S);
  const by=b-(small?57:65),bh=small?41:47;
  if(find||win)button(l,by,S,bh,'Keep exploring',closePanel);
  else{
   button(l,by,S*.3-4,bh,'Later',closePanel,'subtle');
   button(l+S*.3+4,by,S*.7-4,bh,alert?'Battle Voltrix':state().angler?'Rematch Nori':'Challenge Nori',engage)
  }
 }
 return {setNames,people,objects,meet,engage,outage,hidden,jammed,useKit,paint,label,voltrix,clearScene,map,card,patches}
})();
