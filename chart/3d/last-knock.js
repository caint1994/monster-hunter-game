'use strict';
// The Fourth Knock. The chart records the journey, never the ownership of a stone.
const citadelTracks=Object.entries({"awakening":[[16,37],[57,39],[8,59],[10,86],[37,63],[41,83],[59,63],[75,69],[78,92],[97,79],[108,69],[127,43],[94,36],[102,20]],"skyvault":[[33,16],[47,19],[70,25],[77,17],[71,43],[47,45],[15,43],[20,47]]}).flatMap(([area,points])=>points.map(([x,y])=>({area,x,y}))).map((o,n)=>({
 ...o,kind:'citadelWild'+n,type:'person',wildPier:true,name:'Wild tracks',action:'Search'
}));
const lastKnock=(()=>{
 const state=()=>progress.finale;
 const inner=()=>scene==='skyvault';
 const area=n=>n?'skyvault':'awakening';
 const here=o=>o.area===scene;
 const sounds=id=>chartHost.coveSound?.(id);
 const sites=[
  ['Ferry Bell',40,76,'Ring the ferry bell'],
  ['Water Clock',69,66,'Set the water clock'],
  ['Star Chart',102,74,'Read the star chart'],
  ['Tide Lens',67,18,'Focus the tide lens'],
  ['Broken Chain',43,46,'Test the last link']
 ].map(([name,x,y,title],n)=>({kind:'knockSite'+n,n,name,x,y,title,area:area(n>=3),w:92,h:100,type:'site',action:'Listen',vaultSite:true}));
 // Each trainer watches a pair of keepsakes. They can also be found by exploring.
 const crew=[
  ['Roper Nell','mira',13,59,6,55,15,63,'A blue knot means “wait for me”.'],
  ['Bellmaker Pip','anvil',19,83,12,79,16,87,'The little bell rings under water.'],
  ['Courier Ari','sora',35,77,44,82,32,62,'It took years to deliver this ticket.'],
  ['Diver Nia','juno',64,63,59,68,73,60,'I can hear the clock through my boots.'],
  ['Keeper Bram','rowan',76,88,68,90,83,86,'Look at the salt line on the tower.'],
  ['Pilot Sera','nova',101,78,97,70,108,80,'Even the clouds have tides up here.'],
  ['Watcher Hugo','flint',118,46,113,44,126,49,'That light is a kitchen window.'],
  ['Scribe Iris','pippa',85,36,91,40,103,17,'The ink came back when it rained.'],
  ['Warden Kai','sailor',42,18,35,20,47,13,'The chains sing just before they pull.'],
  ['Lensmaker May','mira',71,19,62,16,74,22,'Stay still. See the eye looking back?'],
  ['Guard Len','anvil',73,47,78,43,48,49,'Guard on the fourth beat, Seeker.'],
  ['Captain Etta','sora',16,46,20,40,9,47,'There’s one last name on my list.']
 ];
 const rivals=crew.map(([name,skin,x,y,,,,,line],n)=>({
  name,skin,x,y,line,area:area(n>=8),n,kind:'vaultRival'+n,vaultSite:true,action:'Battle'
 }));
 const tokens=[
  'Blue Knot','Brass Thimble','Copper Clapper','Silver Reed','Wet Ticket','Paper Sail','Glass Minute','Tide Pin',
  'Salt Rose','Chalk Mark','Star Needle','Wing Nut','Lamp Wick','Little Spoon','Ink Shell','Roof Tile',
  'Chain Tag','Sea Pearl','Lens Cap','Pocket Mirror','Broken Buckle','Gold Thread','Small Glove','Last Name'
 ].map((name,n)=>{
  const i=n>>1,guide=rivals[i],j=4+(n%2)*2;
  return {name,n,guide,x:crew[i][j],y:crew[i][j+1],area:guide.area,kind:'keepsake'+n,type:'treasure',vaultSite:true,action:'Take'}
 });
 const won=o=>state().rivals.includes(o.n),found=o=>state().tokens.includes(o.n);
 const known=o=>won(o.guide)||found(o);
 const kits=()=>state().tokens.length+state().lights.length-state().used;
 const lit=o=>state().echoes>o.n;
 const current=o=>state().met&&o.n===state().echoes&&(o.n<3||state().open);
 const book=(tab=0,data={})=>openPanel('map',{tab,...data});
 const show=(page,data={})=>openPanel('knockCard',{page,started:now,...data});
 const follow=()=>go(objective().target);
 const peopleByArea=[rivals.slice(0,8),rivals.slice(8)];
 function people(){
  const group=peopleByArea[+inner()];
  if(!names[group[0].kind])for(const a of group)names[a.kind]=a.name;
  return group
 }
 function items(){return [...sites.filter(here),...tokens.filter(o=>here(o)&&!found(o))]}
 function restore(s,v){
  const valid=(list,n)=>Array.isArray(list)&&list.includes(n);
  s.rivals=rivals.filter(o=>(o.n<8||s.open)&&valid(v.rivals,o.n)).map(o=>o.n);
  s.tokens=tokens.filter(o=>(o.n<16||s.open)&&valid(v.tokens,o.n)).map(o=>o.n);
  if(s.open)s.lights=lightJobs.map(q=>q.token).filter(n=>s.tokens.includes(n)&&valid(v.lights,n));
  if(Number.isInteger(v.used))s.used=Math.min(s.tokens.length+s.lights.length,Math.max(0,v.used))
 }
 const goal=()=>{const o=sites[state().echoes];return {target:o.kind,title:o.title}};
 function puzzle(o,replay=false){
  if(!here(o)||!(replay?lit(o):current(o)))return;
  if(o.n===0)return show('puzzle',{o,replay,notes:[],miss:false});
  return dawnChallenge(o.n+2,replay,()=>{
   if(!here(o)||!current(o))return;
   state().echoes++;memory(o,false)
  })
 }
 function meet(obj){
  if(!inFinale()||!here(obj))return;
  const a=rivals[obj.n];
  if(a&&a.kind===obj.kind&&here(a))return show('duel',{a});
  if(sites.includes(obj)){
   if(lit(obj))return show('memory',{o:obj,replay:true});
   if(!current(obj))return finaleGuide(sentHome()?'lyra':'riven','The line is silent here. Let’s pick up the signal at the last place we heard it.');
   remember(true);return puzzle(obj)
  }
  if(tokens[obj.n]!==obj||found(obj))return;
  state().tokens.push(obj.n);remember(true);sounds('glass');show('find',{o:obj});
  sayLive(obj.name+' and a field kit collected.')
 }
 function engage(){
  const d=modal,a=d?.a;
  if(d?.type!=='knockCard'||d.page!=='duel'||!a||rivals[a.n]!==a||!here(a))return;
  storyEncounter('vault:'+a.n,win=>{
   closePanel();
   if(!win)return regroup();
   if(!won(a)){state().rivals.push(a.n);remember(true)}
   show('win',{a})
  })
 }
 function regroup(){show('regroup')}
 function heal(free=false){
  if(!inFinale()||previewMode||!free&&kits()<1)return;
  if(free&&!inner()&&!sites.some(o=>here(o)&&lit(o)&&distance(player,o)<=1))return;
  const team=chartHost.party();closePanel();
  if(!team)return toast('Team unavailable.');
  if(!team.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max))return toast('Team already at full health.');
  if(!chartHost.party('centre'))return toast('Could not heal. Try again.');
  if(!free){state().used++;remember(true)}
  towns.refreshAfterBattle();toast(free?'Team restored':'Team restored  ·  Kits left '+kits())
 }
 function travel(o,rest=false){
  if(!here(o))return;
  if(!lit(o)||!walkable(o.x,o.y))return go(o.kind);
  if(City3.active()&&!reduced&&distance(player,o)>4)return openPanel('citadelGlide',{target:o,rest,x:player.x,z:player.y,started:now});
  land(o,rest)
 }
 function land(o,rest){
  if(!sites.includes(o)||!here(o)||!lit(o)||!walkable(o.x,o.y))return;
  closePanel();place(scene,o.x,o.y,'up');City3.citadelLanding?.();remember(true);sounds('glass');
  if(rest)heal(true);else show('memory',{o,replay:true})
 }
 const sequence=()=>[1,1,1,sentHome()?0:2];
 function memory(o,replay){
  sounds('glass');show('memory',{o,replay});sayLive(o.name+' restored.')
 }
 function tap(i){
  const d=modal;
  if(d?.type!=='knockCard'||d.page!=='puzzle'||!Number.isInteger(i)||i<0||i>2)return;
  const {o,replay}=d;
  if(o!==sites[0]||!here(o)||!(replay?lit(o):current(o)))return;
  d.miss=false;d.moved=now;sounds('small');
  const seq=sequence();
  if(i!==seq[d.notes.length]){d.notes=[];d.miss=true;return}
  d.notes.push(i);if(d.notes.length<seq.length)return;
  if(!replay){state().echoes++;remember(true)}
  memory(o,replay)
 }
 function paint(c,time){
  const t=reduced?0:time,r=pencil(c);
  for(const o of tokens){
   if(!here(o)||found(o))continue;
   const x=px(o.x),y=py(o.y)-6+Math.round(1.5*Math.sin(t/380+o.n));
   if(x<cameraX-20||x>cameraX+surface.width+20||y<cameraY-25||y>cameraY+surface.height+24)continue;
   const near=known(o)||distance(o,player)<=4;
   if(near){
    for(let j=-6;j<=6;j++){
     const w=6-Math.abs(j);r(x-w-1,y+j,2*w+3,1,ink);r(x-w,y+j,2*w+1,1,gold);
     if(w>1)r(x-w+2,y+j,2*w-3,1,j<0?'#e3ffff':'#379bbf')
    }
   }
   const b=near?y-9:y,m=Math.round(2+Math.sin(t/260+o.n));
   r(x-m,b,2*m+1,1,aqua);r(x,b-m,1,2*m+1,cream)
  }
 }
 function label(o,at,active){
  if(o.type==='site')return false;
  if(o.type==='treasure'&&!known(o)&&distance(player,o)>4)return true;
  const done=o.type==='person'&&won(o),yy=at.y-(o.type==='person'?30:20)*Z;
  if(yy>100&&yy<H-88&&at.x>4&&at.x<W-4){
   const x=clamp(at.x,67,W-67);
   sign(x,yy,o.name+(done?' ✓':''),active);
   hit(x-56,yy-16,112,32,o.name,()=>walkTo(o,o))
  }
  if(o.type==='treasure')hit(at.x-22,at.y-33,44,44,o.name,()=>walkTo(o,o));
  return true
 }
 function reward(){if(state().won)show('stone')}
 function rewardLines(){
  if(previewMode)return ['Practice only  ·  No reward','Beat Krakenor in your saved story','to earn one Radiant Stone.','One per account, even after use.'];
  switch(chartHost.stoneStatus?.()){
   case 'issued':case 'available':return ['1 Radiant Stone available','Choose a Scanborn in your collection.','Open Radiant Stones to transform it.','Mythicals can use it too.'];
   case 'spent':return ['Stone already used','Your Scanborn keeps its Radiant form.','This reward is yours once per account.','You can still replay the ending.'];
   case 'guest':return ['Victory saved on this device','Sign in here. Pick a Scanborn and open','Radiant Stones in your collection.','Choose “Claim guest Krakenor reward”.'];
   case 'unsaved':return ['Unable to save this win','Check Save & Recovery before leaving.','A saved victory is needed to claim','the stone on your account.'];
   case 'retry':return ['Victory saved  ·  Claim pending','Reconnect and sync your collection.','Open Radiant Stones on a Scanborn','to retry your reward.'];
   default:return ['Checking your victory…','One Radiant Stone per account.','Check Radiant Stones in your collection','to confirm the reward.']
  }
 }
 // The brass bell, the clock and the broken link share a four-beat dial.
 function picture(d,x,y,w,h,t){
  if(h<8)return;
  const n=d.o?.n,memory=d.page==='memory',stone=d.page==='stone',find=d.page==='find';
  g.save();g.beginPath();g.roundRect(x,y,w,h,10);g.clip();g.translate(x,y);
  if(d.page==='secret'){homewardScene(w,h,t+2900,true);g.restore();return}
  dawnBay(w,h,t,n===1||n===2||n===3);
  const scale=Math.min(w/286,h/174);
  g.translate(w/2,h*.49);g.scale(scale,scale);
  const ring=(r,c,size=1)=>disk(0,0,r,'#0000',c,size);
  const path=(points,fill,edge=ink,s=2)=>shape(points,fill,edge,s);
  const hand=(r,a,c,s)=>skyLine(g,0,0,r*Math.sin(a),-r*Math.cos(a),c,s);
  starHalo(g,0,0,96,stone?'#ffd273b8':'#51edea94');
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2;
   for(const sign of [-1,1]){
    const r=74+Math.sin(t/550)*3;
    starBurst(g,Math.sin(a+.77)*r,Math.cos(a+.77)*r,sign===1?6:3,sign===1?gold:cream)
   }
  }
  disk(0,0,63,'#0e1534e0','#61334a',6);ring(64,gold,3);ring(57,'#599ec0');
  for(let j=0;j<48;j++){
   g.save();g.rotate(Math.PI*j/24);
   box(-1,-61,2,j%4?2:6,1,j%4?'#eee4a7':gold);g.restore()
  }
  if(stone||find){
   g.translate(0,Math.sin(t/420)*4);g.rotate(Math.sin(t/800)*.095);
   const p=stone?['#ab91ff','#71eeff','#ffbfdf','#ffe082']:['#50b3c2','#7affed','#9cd9ed','#ffcd77'];
   for(let j=0;j<12;j++){
    g.save();g.rotate(j*Math.PI/6+t*.00014);
    path([[0,-32],[-3,-48],[0,-76],[3,-48]],p[j%4]+'a2','#fff4c6',.7);g.restore()
   }
   path([[0,-46],[31,-18],[26,18],[0,46],[-26,18],[-31,-18]],p[0],gold,4);
   path([[0,-46],[31,-18],[0,-8],[-31,-18]],'#fff9f6',p[3],1);
   path([[-31,-18],[0,-8],[0,46],[-26,18]],p[1],p[3],1);
   path([[31,-18],[0,-8],[0,46],[26,18]],p[2],p[3],1);
   path([[0,-30],[16,-6],[0,29],[-16,-6]],p[0],'#fff',1.7);
   starBurst(g,0,-4,12+Math.sin(t/310)*3,cream);
  }else if(n===0){
   g.rotate(.16*Math.sin(t/240));disk(0,-39,9,ink,gold,5);
   disk(0,30,12,'#f49048',gold,3);
   path([[-37,27],[-37,20],[-27,8],[-22,-16],[-14,-30],[0,-35],[14,-30],[22,-16],[27,8],[37,20],[37,27]],'#c87539',gold,3);
   path([[-25,10],[-20,-14],[-12,-27],[0,-30],[-8,-12],[-11,10]],'#fff4b8',gold,1);
   box(-34,16,68,7,2,gold);starBurst(g,5,-3,9,cream)
  }else if(n===1){
   for(let i=0;i<12;i++){const a=Math.PI*i/6;disk(46*Math.sin(a),46*Math.cos(a),2.5,i?gold:aqua)}
   const minute=memory?59:d.value;
   hand(29,(11+minute/60)*Math.PI/6,gold,6);hand(41,minute*Math.PI/30,aqua,3);
   disk(0,0,5,cream,gold,2);starDisc(g,0,24,29,9,'#125e86',aqua,1.5);
   text('11:'+minute,0,24,12,cream,'center',850)
  }else if(n===2){
   ring(43,'#6ba5b399');ring(23,'#6ba5b399');
   const anchors=[[-41,12],[0,-31],[41,12]];
   for(let i=0;i<3;i++){
    const [a,b]=anchors[i],[u,v]=anchors[(i+1)%3];
    skyLine(g,a,b,u,v,'#fcf6d4',1.7);
    g.save();g.translate(a,b);vaultArtwork.mark(g,0,0,anchorIds[i],.69,memory||d.notes.includes(i));g.restore()
   }
   starBurst(g,0,29,10,gold)
  }else if(n===3){
   const k=sentHome()?2:-2,v=memory?k:d.value;
   disk(0,0,40,'#1976a8',aqua,2);
   for(let i=-3;i<=3;i++)disk(11*i,32,2,i===k?gold:cream);
   starDisc(g,k*11,-4,14,26,ink,gold,2);
   starDisc(g,v*11,-4,12,24,'#46ebd795',cream,2);starBurst(g,v*11,-6,7,cream)
  }else{
   for(const side of [-1,1]){
    g.save();g.rotate(-.46);g.scale(side,side);
    for(let i=0;i<4;i++){
     const x=i*27+16+(memory?18:0);
     starDisc(g,x,0,19,i%2?6:13,null,ink,9);starDisc(g,x,0,19,i%2?6:13,null,gold,5)
    }
    g.restore()
   }
   starBurst(g,0,0,memory?23:9,cream)
  }
  if(d.notes?.length||memory)for(let j=0;j<(n===2?3:4);j++)disk((j-(n===2?1:1.5))*19,73,5,memory||d.notes?.length>j?gold:ink,cream,1);
  g.restore()
 }
 function card(d){
  const view=City3.active()&&['puzzle','memory'].includes(d.page)&&!d.replay,vw=Math.min(468,W-18);
  const {x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(456,493),left=x+14,width=w-28,short=h<420;
  const top=y+(short?54:70),by=b-(short?51:64),bh=short?39:47;
  const lineHeight=short?18:23,base=by-lineHeight*4-9,high=base-top-6;
  const t=reduced?0:now-d.started,s=state(),o=d.o,n=o?.n,home=sentHome();
  function head(title,tag){
   text(tag,left,y+18,12,gold,'left',850,width-37);closeButton(x+w-25,y+23);
   text(title,cx,y+(short?39:48),short?18:23,cream,'center',900,width-15)
  }
  function lines(...copy){
   copy.forEach((line,i)=>text(line,cx,base+lineHeight*(i+.5),i?14:15,i===0?aqua:i===3?gold:cream,'center',i?650:850,width))
  }
  function action(title,fn,back='Explore',other=closePanel){
   const split=back?width*.32:0;
   if(back)button(left,by,split-6,bh,back,other,'subtle');
   button(left+split,by,width-split,bh,title,fn)
  }
  if(d.a){
   const a=d.a,win=d.page==='win',plan=chartHost.plan('vault:'+a.n);
   head(a.name+(win?' defeated':''),'CITADEL RIVALS   /   '+s.rivals.length+' OF 12');
   plan.names.forEach((name,i)=>{
    const span=(width-12)/3,u=left+i*(span+6);
    box(u,top,span,high,9,ink,win?aqua:border);
    drawImageFit(name,u+3,top+3,span-6,Math.max(1,high-32));
    text(name,u+span/2,base-20,13,cream,'center',800,span-9)
   });
   lines(a.line,won(a)?'Two keepsakes marked on your map.':'Win to mark two hidden keepsakes.',
    win?'Each one comes with a field kit.':'Your squad keeps its remaining HP.',
    previewMode?'Practice only  ·  No EXP':win?areaNames[scene]:'Optional battle  ·  Squad EXP');
   if(win)action('Show keepsakes',()=>book(2,{group:a.n}));
   else action(won(a)?'Rematch':'Challenge '+a.name,engage,'Later');
   return
  }
  if(view){
   box(x,y,w,top-y,15,'#171936f4','#ffbf7b',1.5);
   box(x,base-3,w,b-base+3,15,'#171936f5','#ffbf7b',1.5)
  }else picture(d,left,top,width,high,t);
  if(d.page==='puzzle'||d.page==='memory')head(o.name,(d.replay?'MEMORY':'THE FOURTH KNOCK')+'   /   '+(n+1)+' OF 5');
  if(d.page==='puzzle'){
   const keys=['Home','Ring','Below'];
   lines('The bell remembers Pearl Trench.',home?'Ring three times, then call home.':'Ring three times, then call below.',
    d.miss?'Try again. Listen for the reply.':'Beat  '+(d.notes.length+1)+' of '+sequence().length,'Tap in order. Take your time.');
   const span=(width-12)/3;
   keys.forEach((key,i)=>button(left+i*(span+6),by,span,bh,key,()=>tap(i),i===1?'gold':'sea'))
  }else if(d.page==='memory'){
   lines(...[
    ['A child answers the bell.','“Veyr, you forgot someone!”','His sister points under the seat.','A little claw is caught in the rope.'],
    ['The minute hand begins to move.','A list of rescued passengers unrolls.','Riven finds his grandad’s writing.','“One more. No ticket. Two claws.”'],
    ['Three beams meet on the chart.',home?'Lyra turns it over.':'Riven turns it over.','A fourth line comes up from the sea.','It runs all the way to the Sky Vault.'],
    ['A huge eye opens beneath the ferry.','The water is level with the deck.','Krakenor is lifting the boat so the','last passenger can step aboard.'],
    ['Tideclaw presses the broken link.','Three knocks travel down the chain.','An arm rises to meet the fourth.','Guard with it. Take the weight.']
   ][n]);
   if(d.replay)action('Play again',()=>puzzle(o,true),'Map',()=>book(3));
   else action(objective().title,follow)
  }else if(d.page==='find'){
   head(o.name,'KEEPSAKE   /   '+s.tokens.length+' OF 24');
   lines('+1 field kit','Heal your team from either local map.','Rivals mark more keepsakes for you.',s.tokens.length===24?'The passenger list is complete.':'Find all 24 to read the last name.');
   if(s.tokens.length===24)action('Read the last name',()=>show('secret'));
   else action('Keep exploring',closePanel,'')
  }else if(d.page==='secret'){
   head('The last name','PASSENGER LIST   /   ALL 24 KEEPSAKES');
   lines('A new line appears under yours.','“Krakenor. Eight seats, please.”','Below it, in a much smaller hand,','“One will do. We can share.”');
   action('Back to Finds',()=>book(2),'')
  }else if(d.page==='stone'){
   head('Radiant Stone','KRAKENOR   /   FIRST VICTORY');lines(...rewardLines());
   if(!s.choice)action('Choose a way home',()=>openPanel('finaleChoice'),'');
   else action('Back to the map',()=>book(4),'')
  }else if(d.page==='regroup'){
   head('Catch your breath','SQUAD   /   REGROUP');
   lines('Your progress is safe.',inner()?'Rest here before your next battle.':'Rest at a restored signal or the clinic.',
    'Your map can guide you back.','Field kits  ·  '+kits());
   action(previewMode?'Try again':inner()?'Rest for free':'Find a rest stop',previewMode?closePanel:inner()?()=>heal(true):()=>book(4))
  }
 }
 function map(d){
  const s=state(),q=objective(),wide=W>=510&&H<550;
  const {x,y,w,h,b}=centered(wide?864:466,wide?512:744),l=x+13,S=w-26;
  const tab=d.tab||0,crew=people(),stops=sites.filter(here);
  const members=objects().filter(o=>o.kind!=='lightKeeper'&&!o.vaultSite&&!o.wildPier&&o.type!=='wild');
  const page=(d.list||0)%Math.max(1,Math.ceil(members.length/8)),shown=members.slice(page*8,page*8+8);
  const a=crew.find(a=>a.n===d.group)||crew.find(a=>!won(a))||crew[0],index=crew.indexOf(a);
  const pairTokens=tokens.slice(a.n*2,a.n*2+2);
  const pins=[shown,crew,[a,...pairTokens.filter(known)],stops,stops.filter(lit)][tab];
  const width=wide?S*.44:S,height=wide?h-70:Math.max(0,h-396);
  const left=wide?l+width+12:l,span=l+S-left,mid=left+span/2;
  const top=y+50+(wide?0:height),dy=Math.min(65,(b-top-6)/6),half=(span-7)/2,tw=(span-16)/5;
  const pair=(i,title,fn,style='subtle')=>button(left+i%2*(half+7),top+(1+Math.floor(i/2))*dy,half,dy-7,title,fn,style);
  const line=(n,str,col=aqua)=>text(str,mid,top+(1+n)*dy,14,col,'center',750,span);
  const visit=o=>{
   if(o.guide&&found(o)){closePanel();walkTo(o);return}
   if(sites.includes(o)&&lit(o))return travel(o);
   go(o.kind)
  };
  text(areaNames[scene],l,y+24,20,cream,'left',900,w-165);
  button(x+w-145,y+9,91,32,'World map',openAtlas,'subtle');closeButton(x+w-27,y+24);
  if(height>40){
   const scale=Math.min(width/world.W,(height-10)/world.H);
   const mw=world.W*scale,mh=world.H*scale,mx=l+(width-mw)/2,my=y+50+(height-10-mh)/2;
   const point=o=>[mx+(o.x+.5)*scale,my+(o.y+.5)*scale];
   box(mx-2,my-2,mw+4,mh+4,11,ink,gold,1.5);
   g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;
   g.drawImage(world.cv,mx,my,mw,mh);
   hit(mx,my,mw,mh,'Walk here',(a,z)=>{closePanel();walkTo(loc(Math.floor((a-mx)/scale),Math.floor((z-my)/scale)))});
   if(s.open){
    const [u,v]=point(inner()?{x:5,y:16}:{x:36,y:21}),[a,b]=point(inner()?{x:0,y:16}:{x:36,y:3});
    g.strokeStyle=gold;g.lineWidth=Math.max(2,scale*1.6);g.beginPath();g.moveTo(u,v);g.lineTo(a,b);g.stroke();
    if(!inner()&&!previewMode){
     const [px,py]=point(lightKeeper);
     g.beginPath();g.moveTo(u,py);g.lineTo(px,py);g.stroke();
     disk(px,py,6,'#c63d4a',cream,1.5);text('+',px,py,12,cream,'center',900);
     hit(px-10,py-10,20,20,'Last Light',()=>towns.lastLight())
    }
   }
   if(tab===0)for(const o of citadelTracks.filter(here)){
    const [u,v]=point(o),r=Math.min(7,scale*2.7);
    disk(u,v,r,'#152441','#7dffe3',1.3);disk(u,v+r*.25,r*.32,'#7dffe3');
    for(let j=-1;j<=1;j++)disk(u+j*r*.45,v-r*(j?.22:.36),r*.14,'#7dffe3');
    hit(u-8,v-8,16,16,'Wild tracks',()=>go(o.kind))
   }
   pins.forEach((o,i)=>{
    const [u,v]=point(o),r=Math.min(11,scale*4),done=o.guide?found(o):crew.includes(o)?won(o):sites.includes(o)&&lit(o);
    disk(u,v,r,q.target===o.kind?gold:done?aqua:cream,ink,1.6);
    text(done?'✓':o.guide?'?':i+1,u,v,r*1.3,ink,'center',900);
    hit(u-10,v-10,20,20,o.name||names[o.kind],()=>visit(o))
   });
   const [u,v]=point(player);disk(u,v,5,'#e83861','#fff',2);g.restore()
  }
  ['Places','Rivals','Finds','Signals','Rest'].forEach((name,i)=>button(left+i*(tw+4),top,tw,dy-7,name,()=>{d.tab=i},i===tab?'sea':'subtle'));
  if(tab===0){
   shown.forEach((o,i)=>pair(i,(i+1)+'  '+(o.name||names[o.kind]),()=>visit(o),q.target===o.kind?'sea':'subtle'));
   if(members.length>8)pair(8,'Places '+(page+1)+'/'+Math.ceil(members.length/8)+'  ›',()=>{d.list=page+1},'gold');
   else if(!inner())pair(8,'Signals  '+s.echoes+'/5',()=>book(3),'sea');
   if(shown.length<8)pair(inner()?8:7,'Wild tracks',()=>go(citadelTracks.filter(here).sort((a,b)=>distance(a,player)-distance(b,player))[0].kind),'sea');
   if(inner()){
    line(1.35,s.won?'The sea is still.':'Guard on the fourth beat.',gold);
    line(1.85,s.won?'Krakenor is free.':'Break both chains to free Krakenor.',cream);
    line(2.4,s.rivals.length+'/12 rivals  ·  '+s.tokens.length+'/24 keepsakes');
    pair(6,'Rest for free',()=>heal(true),previewMode?'off':'sea');
    pair(7,'Radiant Stone',reward,s.won?'gold':'off')
   }
  }else if(tab===1){
   crew.forEach((o,i)=>pair(i,(won(o)?'✓  ':(i+1)+'  ')+o.name,()=>visit(o),won(o)?'subtle':'sea'));
   if(inner()){
    line(2.24,s.rivals.length+'/12 rivals  ·  '+s.tokens.length+'/24 keepsakes');
    line(2.8,'Each rival can mark two keepsakes.',cream)
   }
   pair(8,'Finds  '+s.tokens.length+'/24',()=>book(2),'sea')
  }else if(tab===2){
   line(.2,s.tokens.length+' / 24 keepsakes   ·   '+s.rivals.length+' / 12 rivals');
   line(.63,won(a)?'Marked by '+a.name:'Beat '+a.name+' to mark this pair.',cream);
   pair(2,'‹  Previous',()=>{d.group=crew[(index+crew.length-1)%crew.length].n});
   pair(3,'Pair '+(index+1)+' / '+crew.length+'  ›',()=>{d.group=crew[(index+1)%crew.length].n});
   pairTokens.forEach((o,i)=>pair(4+i,known(o)?(found(o)?'✓  ':'')+o.name:'Hidden '+(o.n+1),()=>visit(o),!known(o)?'off':found(o)?'sea':'subtle'));
   pair(6,a.name,()=>visit(a),'sea');
   pair(7,'Last name',()=>show('secret'),s.tokens.length===24?'gold':'off');
   pair(8,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off')
  }else if(tab===3){
   line(.21,'The Fourth Knock   ·   '+s.echoes+' / 5',gold);
   line(.63,'Return to a lit signal or follow the next clue.',cream);
   stops.forEach((o,i)=>pair(2+i,(lit(o)?'✓  ':(i+1)+'  ')+o.name,()=>visit(o),lit(o)?'sea':current(o)?'gold':'off'));
   line(3.1,inner()?'Signals 4–5  ·  Sky Vault':'Signals 1–3  ·  The Citadel',aqua);
   line(3.56,'Restored signals unlock fast travel.',cream);
   pair(8,'Journal',()=>openPanel('menu'),'subtle')
  }else{
   line(.21,'Rest stops   ·   '+kits()+' field kits');
   line(.63,'Rest for free or use a kit wherever you are.',cream);
   stops.forEach((o,i)=>pair(2+i,o.name,()=>travel(o,true),lit(o)&&!previewMode?'sea':'off'));
   if(inner())pair(4,'Rest in vault',()=>heal(true),previewMode?'off':'sea');
   else if((!s.open||previewMode)&&members.some(o=>o.kind==='clinic'))pair(5,'Visit clinic',()=>go('clinic'),'sea');
   pair(6,'Heal · Kit ×'+kits(),()=>heal(),!previewMode&&kits()?'sea':'off');
   pair(7,'Radiant Stone',reward,s.won?'gold':'off');
   pair(8,'Signals  '+s.echoes+'/5',()=>book(3))
  }
  if(s.open&&!previewMode){
   if(tab===3)pair(5,'Last Light',()=>towns.lastLight(),'sea');
   if(tab===4)pair(5,'Last Light',()=>towns.lastLight(),'sea')
  }
  pair(9,q.title,follow,'gold')
 }
 return {people,items,sites,tokens,known,land,restore,goal,meet,engage,tap,paint,label,regroup,card,map,reward}
})();
