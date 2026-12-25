'use strict';
// Brinebell's main milestones stay in the original chart. Partial repairs and
// optional discoveries live beside the other district records in this save.
const brine=(()=>{
 const crew={
  inn:['host','Innkeeper Dawn','neighbour'],forge:['smith','Bellmaker Bram','anvil'],
  brineMedic:['medicFlo','Medic Flo','eira'],brineMart:['vendorHal','Trader Hal','merchant'],
  lanternHouse:['brineLux','Lantern maker Liv','pippa'],brineArchive:['brineAda','Archivist Ida','juno'],
  boatYard:['brineKit','Shipwright Ree','sora']
 };
 const portraits={warden:'guide',fisher:'sailor'};
 for(const b of coveDoors){
  const [who,name,skin]=crew[b.kind];
  people[b.kind]=who;areaNames[b.kind]=b.name;names[who]=name;portraits[who]=skin
 }
 const hostSkin=kind=>crew[kind]?.[2];
 const walkers=[
  ['brineOrla','Courier Orla','sora',10,24,9],
  ['brineJoss','Apprentice Teo','nova',21,20,7],
  ['brineRoz','Glassblower Roz','terra',17,34,7],
  ['brineWren','Choir leader Bea','mira',33,29,9],
  ['brineLeo','Tinker Leo','anvil',46,22,9],
  ['brineNel','Navigator Isla','rowan',54,28,7],
  ['coveNix','Nix','pippa',38,36,7]
 ].map(([kind,name,skin,x,y,dx],i)=>{
  names[kind]=name;portraits[kind]=skin;
  return {kind,skin,x,y,dx,dy:0,start:{x,y},walker:true,dir:'down',delta:1,delay:i*83,duration:333+i%4*36,walk:0}
 });
 const spots=(list,key,action)=>list.map(([x,y,name,hint,color],n)=>({x,y,n,name,hint,color,action,type:'treasure',kind:key+n}));
 const posts=spots([[18,10,'Sun chime'],[29,37,'Wave chime'],[64,12,'Star chime']],'echo','Tune');
 const lamps=spots([[10,35,'Quayside lamp'],[43,12,'Bridge lamp'],[68,31,'Clifftop lamp']],'lamp','Light');
 const floats=spots([
  [8,16,'Sea mint','By the trees west of Tide Inn','#67eac4'],
  [32,10,'Blue mist','Beside the west waterfall','#7acfff'],
  [21,40,'Honey light','On the point south of the market','#ffba54'],
  [55,10,'Amethyst','On the high path behind the forge','#c098ff'],
  [62,39,'Coral blush','On the eastern fishing jetty','#ff8f9d']
 ],'brineFind','Search');
 const state=()=>progress.field?.brine||brineRecords(progress);
 const kits=p=>Number(p.lantern===2)+Number(p.keel===3)+Number(p.found.length===5)-p.used;
 const remaining=p=>posts.find(o=>!p.lit.includes(o.n));
 const nextLamp=p=>lamps.find(o=>!p.lights.includes(o.n))?.kind||'lanternHouse';
 const chime=type=>chartHost.coveSound?.(type);
 function goal(){
  const p=state(),post=remaining(p);
  if(!progress.forged&&!p.welcomed)return {target:'warden',title:'Meet Warden Nell'};
  if(coastalBonds()<3)return {target:'west',title:'Coast marks  '+coastalBonds()+'/3'};
  if(!progress.forged)return {target:'forge',title:'Visit Bellmaker Bram'};
  if(!progress.rang&&post)return {target:post.kind,title:post.name+'  '+p.lit.length+'/3'};
  if(!progress.rang)return {target:'bell',title:'Ring the Great Bell'};
  if(!progress.shell)return {target:'fisher',title:'Meet Angler Sol'};
  if(!progress.fire.crown&&!(chartBeta&&progress.message))return {target:'fisher',title:'Sail to the reef'};
  return {target:'west',title:'Explore Tidal Coast'}
 }
 function service(kind){
  if(scene===kind)return go(kind);
  if(brineRooms.includes(scene))changeRoom('cove');
  if(scene!=='cove')return;
  const door=objectFor(kind);
  if(door)walkTo(door,door,()=>go(kind))
 }
 function items(){
  const p=state(),list=[...posts];
  if(!previewMode){
   list.push(...floats.filter(o=>!p.found.includes(o.n)));
   if(p.lantern===1)list.push(...lamps.filter(o=>!p.lights.includes(o.n)))
  }
  return list
 }
 function reward(key,value){
  const p=state();
  if(previewMode||p[key]!==value-1)return;
  p[key]=value;remember(true);chime('glass');toast('Field kit earned  ·  Cove map → Jobs',2900)
 }
 function heal(){
  const p=state();
  if(previewMode||kits(p)<1)return;
  const team=chartHost.party();
  if(!team?.roster.some(m=>team.order.includes(m.code)&&m.hp<m.max)){modal.note='Your team is already at full health.';return}
  if(!chartHost.party('centre')){modal.note='Could not heal. Your kit is safe.';return}
  p.used++;remember(true);closePanel();towns.refreshAfterBattle();toast('Field kit used  ·  Team restored')
 }
 function send(who,line,label,dest){
  talk(who,[line],label,()=>go(dest))
 }
 function guide(who){
  const p=state(),post=remaining(p);
  if(progress.rang)return progress.shell?talk(who,['Three knocks to call them in, one back to say they’re safe. That last knock still sends a shiver up my spine.']):
   send(who,'Sol is tying up at the fishing pier. He’s got something in his nets that you need to see.','Find Sol','fisher');
  if(!progress.forged&&!p.welcomed){
   const ready=coastalBonds()===3;
   return talk(who,['Sol’s boat vanished in the fog. We always ring three times to guide him home, but the striker snapped. '+(ready?'You have the three marks Bram needs to cast a new one!':'Bram needs marks from Gustrel, Coralith and Razorfinn on Tidal Coast.')],
    ready?'Find Bellmaker Bram':'Back to the coast',()=>{p.welcomed=true;remember(true);go(ready?'forge':'west')})
  }
  if(coastalBonds()<3)return send(who,'You have '+coastalBonds()+' of the three marks. Find the others on Tidal Coast. Its map shows where the wild Scanborn roam.','Find the marks','west');
  if(!progress.forged)return send(who,'Take those three marks across the east bridge. Bram is waiting under the red roof.','Bell Workshop','forge');
  if(post)return send(who,'The Great Bell needs all three chimes in tune. Follow the path to the '+post.name+' and line up its rings.','Find '+post.name,post.kind);
  send(who,'All three voices are clear! Set the seals on the striker, then send three knocks out to sea.','Great Bell','bell')
 }
 function chat(o){
  const a=walkers.find(w=>w.kind===o.kind),p=state();
  a.to=null;a.dir=facing(a,player);a.delay=1650;
  const say=(line,label,dest)=>send(a.kind,line,label,dest);
  switch(a.kind){
   case 'brineOrla':return say(progress.rang?'The mail boat made it! Half this bag is letters for the inn.':'Nell’s counting boats on the steps by the Great Bell. One of the berths is still empty.','Find Nell','warden');
   case 'brineJoss':return say('Liv lets me paint the lanterns. Look closely tonight and you’ll see my little blue fish.','Lantern Loft','lanternHouse');
   case 'brineRoz':return say('I used to blow glass floats for these nets. Find all five colours and you’ll earn a field kit. Try the point south of the market.','Quay Market','brineMart');
   case 'brineWren':return progress.rang?talk(a.kind,['I stopped the choir after three knocks. Every last one of us heard the fourth.']):guide(a.kind);
   case 'brineLeo':return say('Bram can tell a bell’s age from the way it rings. I still have to turn it over and check the date.','Bell Workshop','forge');
   case 'brineNel':return say('We chart the tides by the sound of the bells. Ida has a record of every crossing, even the night the sea rang back.','Tide Archive','brineArchive');
   case 'coveNix':
    if(previewMode||p.keel===3)return talk(a.kind,['There she goes! A tiny boat with a red sail. I named her Minnow.']);
    if(p.keel===2)return talk(a.kind,['Minnow floats! I’ll let her sail beside the big boats. Here, take my field kit for your next crossing.'],'Launch Minnow',()=>reward('keel',3));
    if(p.keel===1)return say('Ree has all three pieces in the Boathouse. The red sail goes on top.','Find Ree','boatYard');
    return talk(a.kind,['I dropped my model boat from the bridge. Ree fished out the pieces. Will you help put her back together?'],'Visit the Boathouse',()=>{p.keel=1;remember(true);go('boatYard')})
  }
 }
 function counter(kind){
  const who=people[kind],p=state(),say=(line,label,dest)=>send(who,line,label,dest);
  switch(kind){
   case 'brineMedic':return previewMode?toast('Return to your own journey for treatment.'):towns.clinic();
   case 'brineMart':return previewMode?toast('Return to your own journey to shop.'):towns.shop();
   case 'inn':return say(progress.rang?'Sol came in for his usual bowl of kelp stew. I was beginning to think I’d have to eat it myself.':'I’ve kept Sol’s stew warm all night. Nell’s on watch at the bell. Ask her what happened.','Visit the square','warden');
   case 'forge':
    if(coastalBonds()<3)return guide(who);
    if(progress.forged)return guide(who);
    return talk(who,['Wind for the mould, coral for strength, a fin to cut the bronze. There’s your striker! Tune the three harbour chimes so it can call Sol home.'],'Take the striker',()=>{
     p.welcomed=true;progress.forged=true;remember(true);chime('forge');go(goal().target)
    });
   case 'lanternHouse':
    if(previewMode||p.lantern===2)return talk(who,['I can see all three lanterns from here. Our window lights used to be the only way to find the harbour.']);
    if(p.lights.length===3)return talk(who,['From the west quay to the far cliff, the whole path is glowing again. Take this field kit for your team.'],'Take field kit',()=>reward('lantern',2));
    if(p.lantern===1)return say('I can see '+p.lights.length+' of the three. Follow the path to the next lamp.','Next lantern',nextLamp(p));
    return talk(who,['The rain snuffed out three harbour lanterns. Could you carry this little flame to each one? There’s a field kit in it for you.'],'Light the lanterns',()=>{p.lantern=1;remember(true);go(nextLamp(p))});
   case 'brineArchive':return say(progress.rang?'Listen to this entry from a hundred years ago. “Three knocks from the tower. One from deep below.” You heard it too, didn’t you?':'The last time this fog came, a keeper wrote down five seals. Star, Sun, Wave, Star, Wave. It’s the way to set the striker.','Great Bell','bell');
   case 'boatYard':
    if(!previewMode&&p.keel===1)return openPanel('brineHull',{turns:[3,2,1]});
    if(p.keel===3)return talk(who,['Nix’s boat is out there keeping pace with the fleet. We’ll have to give that little skipper a job.']);
    return say(p.keel===2?'That red sail looks good as new. Take her back to Nix.':'A little red sail washed up on my slipway. Ask Nix down on the waterfront if it belongs to a model boat.','Find Nix','coveNix')
  }
 }
 function meet(o){
  const p=state();
  if(o.walker)return chat(o);
  if(o.kind==='warden')return guide(o.kind);
  if(o.kind==='fisher'){
   if(!progress.rang)return send('fisher','There’s a note tied to the empty mooring. “Save me a bowl of stew. Back before the last bell. — Sol”','Ask Nell','warden');
   return talk('fisher',['Three knocks led me in. Then a fourth came from underneath my boat. This pearl shell was caught in the net, still humming.'],'Take the pearl shell',()=>{
    progress.shell=true;remember(true);chime('glass');
    talk('fisher',['The shell pulls towards Moonwake Reef. I can take you across the Coral Steps when you’re ready.'],'Sail to Moonwake Reef',()=>sail('reef'))
   })
  }
  if(o.kind==='bell'){
   if(progress.rang)return playBellScene();
   if(!progress.forged||p.lit.length<3)return guide('warden');
   return puzzle('bell')
  }
  if(distance(player,o)>1||!items().some(k=>k.kind===o.kind))return;
  if(o.kind.startsWith('echo')){
   if(!progress.forged)return guide('warden');
   if(p.lit.includes(o.n)){chime('small');return guide('warden')}
   return openPanel('brineTune',{n:o.n,turns:[[5],[5,4],[4,5,3]][o.n]})
  }
  if(o.kind.startsWith('lamp')){
   p.lights.push(o.n);remember(true);chime('glass');
   const full=p.lights.length===3;
   return send('brineLux',full?'Three flames are shining across the harbour. Liv waves from the loft.':'The flame catches. '+p.lights.length+' of 3 lanterns are alight.',full?'Return to Liv':'Next lantern',nextLamp(p))
  }
  p.found.push(o.n);remember(true);chime('glass');
  openPanel('brineFind',{n:o.n});sayLive(o.name+' found. Fast travel unlocked.')
 }

 // The bell always sounds three times. The fourth impact comes from below the fleet.
 const smooth=x=>{const u=clamp(x,0,1);return u*u*(3-2*u)};
 const elapsed=()=>modal?.type==='brineFilm'?now-modal.started:-1;
 function ring(){
  if(scene!=='cove'||!progress.forged||progress.rang||state().lit.length!==3)return;
  progress.rang=true;remember(true);playBellScene()
 }
 function playBellScene(){
  openPanel('brineFilm',{started:now,knocks:0});sayLive('The Great Bell rings. The fog lifts over the harbour.')
 }
 function camera(p){
  if(reduced)return cameraFollow(p.x,p.y-9);
  const ms=elapsed(),s=smooth((ms-3180)/2250);
  cameraFollow(p.x+(665-p.x)*s,p.y-9-50*smooth(ms/940)+(688-p.y+59)*s)
 }
 function finishFilm(){
  if(modal?.type==='brineFilm')openPanel('complete')
 }
 function film(d){
  const ms=elapsed(),times=reduced?[0,360,720,1480]:[485,1785,3085,6610];
  if(d.knocks<4&&ms>=times[d.knocks]){
   chime(d.knocks===3?'echo':'tower');d.knocks++
  }
  const fourth=d.knocks===4;
  const caption=fourth?'A fourth knock. From below.':ms>4300?'Sol’s boat breaks through the fog.':'Three knocks for home';
  const w=Math.min(342,W-30),y=H-78;
  box((W-w)/2,y,w,59,14,'#11263cf2',fourth?aqua:gold,1.8);
  for(let n=0;n<4;n++)disk(W/2-27+n*18,y+15,4,n<d.knocks?(n===3?aqua:gold):border);
  text(caption,W/2,y+38,16,cream,'center',800,w-18);
  button(W-90,15,75,36,'Skip',finishFilm,'subtle');
  if(ms>(reduced?2300:9080))finishFilm()
 }
 function mooring(c,a){
  const r=pencil(c),{x,y}=a;
  r(x-4,y-21,9,21,'#482e48');r(x-2,y-20,4,18,'#df9057');
  r(x-7,y-20,15,13,'#643554');r(x-6,y-19,13,11,'#fff3b8');r(x-1,y-19,3,3,'#df5557');
  for(let j=0;j<3;j++)r(x-4,y-15+j*2,8-j,1,'#895343')
 }
 function glow(c,x,y,size,color){
  const haze=c.createRadialGradient(x,y,0,x,y,size);
  haze.addColorStop(0,color);haze.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=haze;c.fillRect(x-size,y-size,size*2,size*2)
 }
 function paint(c,t){
  const p=state(),age=elapsed(),r=pencil(c);
  const arriving=progress.rang?(age<0||reduced?1:smooth((age-3520)/3050)):0;
  paintBrineHarbour(c,t,arriving);paintGreatBell(c,t,p.lit,progress.rang,age);
  for(const o of posts)paintEchoPost(c,t,px(o.x),py(o.y),o.n,p.lit.includes(o.n));
  for(const o of lamps){
   const x=px(o.x),y=py(o.y),on=p.lights.includes(o.n);
   r(x-4,y-4,9,5,'#392e4a');r(x-2,y-23,5,22,'#522d43');r(x-1,y-17,2,15,'#b77545');
   r(x-6,y-28,13,14,'#382645');r(x-5,y-27,11,11,on?'#fa7f31':'#576082');
   for(const j of [-3,0,3])r(x+j-1,y-26,2,9,on?'#fff757':'#8996ba');
   r(x-7,y-29,15,3,'#282542');r(x-4,y-31,9,2,'#216681');r(x-1,y-34,3,4,'#ffcf48');
   if(on)glow(c,x,y-22,21+2*Math.sin(t/226),'#ffcd43dc')
  }
  if(!previewMode)for(const o of floats){
   if(p.found.includes(o.n))continue;
   const x=px(o.x),y=py(o.y)-5,k=Math.round(Math.sin(t/270+o.n*2)*2)+5;
   r(x-6,y+4,12,2,'#371d4c55');r(x-4,y-3,9,8,'#40345a');r(x-3,y-4,7,10,'#40345a');
   r(x-3,y-2,7,6,o.color);r(x-2,y-3,5,8,o.color);r(x-1,y-6,3,3,'#c78145');
   r(x+3-k,y-3,2*k+1,1,'#fff394');r(x+3,y-3-k,1,2*k+1,'#fff394');r(x+2,y-4,3,3,'#ffffff')
  }
  if(p.keel===3){
   const x=px(38)+Math.round(Math.sin(t/2360)*20),y=py(41)+Math.round(2*Math.sin(t/390));
   r(x-10,y,21,1,'#9df8fc');r(x-7,y-3,15,3,'#54273b');r(x-6,y-2,13,1,'#fdc355');r(x,y-15,1,12,'#273859');
   for(let j=0;j<10;j++){r(x+1,y-14+j,1+Math.floor(j*.7),1,'#ff5846');r(x-j*.5,y-14+j,Math.floor(j*.5),1,'#fffad7')}
  }
 }
 function weather(c,t){
  const ms=elapsed(),fog=progress.rang?(ms>=0&&!reduced?1-smooth((ms-2440)/3020):0):1;
  if(fog){
   c.save();c.globalAlpha=fog;
   const haze=c.createLinearGradient(0,230,0,764);
   haze.addColorStop(0,'#958df500');haze.addColorStop(.5,'#869dda32');haze.addColorStop(.78,'#a3bce85c');haze.addColorStop(1,'#d6edffda');
   c.fillStyle=haze;c.fillRect(0,230,world.cv.width,world.cv.height-230);
   for(let i=0;i<47;i++){
    const x=(i*337+t/(40+i%17))%(world.cv.width+144)-144,y=391+i*197%450;
    if(x>cameraX+surface.width||x+145<cameraX)continue;
    const r=pencil(c);
    r(x,y,73+i%6*11,2,'#fff9ff53');r(x+14,y-4,54,5,'#effbff2a');r(x+11,y+3,110,3,'#f2f6ff34')
   }
   c.restore()
  }
  if(ms>=6610&&!reduced){
   c.save();
   for(let i=0;i<3;i++){
    const f=(ms-6610-270*i)/1850;if(f<0||f>1)continue;
    c.globalAlpha=1-f;c.strokeStyle=i===0?'#c6fff8':'#51f4f6';c.lineWidth=2;
    c.beginPath();c.ellipse(674,759,8+f*118,3+f*46,0,0,Math.PI*2);c.stroke()
   }
   c.restore()
  }
 }
 function label(o,at,active){
  const {x,y}=at,p=state();
  if(o.kind==='bell'){
   const top=y-151*Z;
   if(top>75)sign(x,top,'Great Bell',active);
   if(active)drawPointer(x,y-22*Z);
   hit(x-56*Z,top-13,112*Z,y-top+20,'Great Bell',()=>walkTo(o,o));return true
  }
  if(o.kind==='fisher'&&!progress.rang){
   sign(x,y-37*Z,'Sol’s pier');
   hit(x-38,y-40*Z-15,76,40*Z+18,'Read note',()=>walkTo(o,o));return true
  }
  if(o.type==='treasure'){
   if(o.kind.startsWith('brineFind'))return false;
   const post=o.kind.startsWith('echo'),ty=y-(post?49:43)*Z;
   if(ty>68&&post)sign(x,ty,o.name,active);
   if(active||!post)drawPointer(x,ty-(post?23:0));
   hit(x-36,ty-16,72,y-ty+22,o.name,()=>walkTo(o,o));return true
  }
  if(o.kind==='coveNix'&&p.keel!==3&&!previewMode){
   const cy=y-34*Z;
   disk(x,cy,11,gold,ink,1.6);text(p.keel===2?'?':'!',x,cy+1,16,ink,'center',900);
   hit(x-19,cy-19,38,38,'Talk to Nix',()=>walkTo(o,o));return true
  }
  if(o.kind==='lanternHouse'&&p.lantern!==2&&!previewMode){
   const y0=y-18*Z;
   disk(x,y0,10,gold,ink,1.6);text(p.lights.length===3?'?':'!',x,y0,14,ink,'center',900)
  }
  return false
 }

 function turn(i){
  const d=modal,p=state(),boat=d.type==='brineHull';
  if(!d.turns[i])return;
  d.turns[i]=(d.turns[i]+1)%(boat?4:6);
  if(d.turns.some(Boolean)){if(!d.turns[i])chime('glass');return}
  if(boat){
   if(p.keel!==1||scene!=='boatYard')return closePanel();
   p.keel=2;remember(true);chime('forge');
   return send('brineKit','That’s a good tight fit. I’ve stitched up the sail. Nix is waiting on the waterfront.','Return Minnow','coveNix')
  }
  if(!progress.forged||scene!=='cove'||p.lit.includes(d.n))return closePanel();
  p.lit.push(d.n);remember(true);chime('small');
  const next=remaining(p);
  const line=next?['A clear note drifts down from the falls. One light wakes on the Great Bell.','A second voice carries across the harbour. Even the gulls go quiet.'][p.lit.length-1]:
   'Three chimes, perfectly in tune. The mist is thinning. Quick, set the seals and call the fleet home!';
  send('smith',line,next?'Find '+next.name:'Ring the Great Bell',next?.kind||'bell')
 }
 function key(k){
  const d=modal;
  if(!d?.turns)return;
  if(['enter',' ','e'].includes(k))turn(d.turns.findIndex(Boolean));
  else if(/^[1-3]$/.test(k))turn(Number(k)-1)
 }
 function tunePanel(d){
  const {x,y,w,h,b,cx}=centered(412,466),small=h<370,n=d.turns.length;
  closeButton(x+w-29,y+26);
  text(posts[d.n].name,x+19,y+28,21,cream);
  text('Line up the marks at the top.',cx,y+65,16,aqua,'center',800,w-26);
  const foot=small?70:96,r=Math.min((h-foot-100)/2,w*.33),cy=y+90+r;
  disk(cx,cy,r+4,'#96613a','#ffe59a',2);disk(cx,cy,r,'#0c2943',ink,2);
  const inc=r/(n+1),cols=[gold,aqua,'#e1a2ff'];
  for(let i=0;i<n;i++){
   const a=d.turns[i]*Math.PI/3,R=r-(i+.53)*inc;
   disk(cx,cy,R,'#0c2943',d.turns[i]?'#486482':'#61b7ad',Math.max(2,inc*.14));
   for(let j=0;j<6;j++)disk(cx+R*Math.sin(j*Math.PI/3),cy-R*Math.cos(j*Math.PI/3),2.6,border);
   const u=cx+R*Math.sin(a),v=cy-R*Math.cos(a),rad=Math.min(inc*.45,18);
   disk(u,v,rad,d.turns[i]?navy:'#15504d',cols[i],1.7);coastMarks(i,u,v,rad*.72);
   if(d.turns[i])hit(u-18,v-18,36,36,marks[i]+' ring',()=>turn(i))
  }
  disk(cx,cy,Math.min(12,inc*.6),gold,'#af7437',2);
  shape([[cx-7,cy-r-8],[cx+7,cy-r-8],[cx,cy-r+5]],gold,ink,1.5);
  if(!small)text('Tap a mark to turn its ring. Aligned rings lock.',cx,b-88,13,dim,'center',650,w-24);
  const bw=(w-30-7*(n-1))/n;
  d.turns.forEach((v,i)=>{
   button(x+15+i*(bw+7),b-61,bw,45,v?'Turn '+marks[i]:'✓ '+marks[i],()=>turn(i),v?'sea':'off')
  })
 }
 function model(c,x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  const r=pencil(c);
  r(0,0,108,36,'#4aa8cc');r(0,23,108,13,'#116c94');
  for(let j=0;j<4;j++)for(let u=0;u<8;u++)r(u*14+j%2*5,j*3+23,7,1,'#94eddd');
  r(53,2,2,24,'#412e44');r(55,1,9,3,'#ffec6b');
  for(let j=0;j<17;j++){
   r(52-j*1.52,5+j,1+Math.floor(j*1.52),1,'#fff1c6');r(55,5+j,2+Math.floor(j*1.94),1,j>11?'#be3633':'#ff5947')
  }
  for(let j=0;j<8;j++){
   r(12+2*j,22+j,84-j*4,1,'#372540');
   if(j>0&&j<7)r(14+2*j,22+j,80-j*4,1,j<3?'#efb554':'#993e35')
  }
  for(let j=25;j<85;j+=9)r(j,25,3,2,'#fff497');
  r(16,16,13,6,'#813349');r(14,15,17,2,'#ffe092');r(19,18,7,3,'#fff5c4');
  c.restore()
 }
 function hullPanel(d){
  const {x,y,w,h,cx,b}=centered(422,378);
  closeButton(x+w-29,y+26);text('Mend Minnow',x+18,y+27,21,cream);
  text('Join the hull and turn the sails upright.',cx,y+66,15,aqua,'center',750,w-34);
  const s=Math.min((w-44)/3,h-186),top=y+78+(h-165-s)/2;
  d.turns.forEach((v,i)=>{
   const u=cx+(i-1)*(s+6),cy=top+s/2;
   box(u-s/2-2,top-2,s+4,s+4,7,v?gold:aqua);
   g.save();g.translate(u,cy);g.rotate(v*Math.PI/2);
   g.beginPath();g.roundRect(-s/2,-s/2,s,s,5);g.clip();
   model(g,-s*(i+.5),-s/2,s/36);g.restore();
   hit(u-s/2,top,s,s,'Piece '+(i+1),()=>turn(i));
   button(u-s/2,b-60,s,44,v?'Turn '+(i+1):'Fitted',()=>turn(i),v?'sea':'off')
  })
 }
 function pattern(d){
  const {x,y,w,h,cx,b}=centered(423,479),compact=h<386;
  closeButton(x+w-28,y+26);text('The Great Bell',x+18,y+28,21,cream);
  text('Set the five seals from left to right.',cx,y+64,16,aqua,'center',750,w-26);
  const size=Math.min((w-42)/5,62),sy=compact?y+95:b-220;
  if(!compact){
   const s=(sy-y-90)/133;
   g.save();g.translate(cx,y+74);g.scale(s,s);g.translate(-px(37),133-24*T);
   paintGreatBell(g,0,[0,1,2],false,-1);g.restore()
  }
  d.seq.forEach((n,i)=>{
   const u=cx+(i-2)*(size+3),hot=i===d.index;
   box(u-size/2,sy,size,54,9,i<d.index?'#226159':ink,hot?gold:border,hot?2.5:1);
   coastMarks(n,u,sy+19,12);text(i<d.index?'✓':marks[n],u,sy+41,12,hot?gold:cream,'center',800)
  });
  const ty=b-(compact?76:102);
  text(d.issue?'Try the gold seal again.':d.index+' / 5 seals set',cx,ty-21,14,d.issue?gold:dim,'center');
  const s=(w-42)/3;
  for(let i=0;i<3;i++){
   const u=x+14+i*(s+7),h=b-ty-16;
   box(u,ty,s,h,12,'#294960','#55748a',1.6);
   coastMarks(i,u+s/2,ty+h*.36,compact?12:17);text(marks[i],u+s/2,ty+h*.77,15,cream,'center',800);
   hit(u,ty,s,h,marks[i],()=>markChoice(i))
  }
 }
 function complete(){
  const {x,y,w,h,cx,b}=centered(422,438);
  text('CHAPTER COMPLETE',cx,y+28,13,aqua,'center',850);
  text('The Bell of Brinebell',cx,y+59,24,cream,'center',900,w-30);
  const left=x+16,top=y+85,height=h-222,scale=Math.min(height/151,(w-32)/173);
  g.save();g.beginPath();g.roundRect(left,top,w-32,height,12);g.clip();
  g.translate(cx,top+height*.5);g.scale(scale,scale);g.translate(-px(37),-319);
  g.drawImage(maps.cove.cv,0,0);paintGreatBell(g,reduced?0:now,[0,1,2],true,-1);g.restore();
  text('Three calls brought the fleet home.',cx,b-110,16,gold,'center',800,w-30);
  text('Who answered from beneath the waves?',cx,b-86,14,cream,'center',650,w-30);
  button(x+16,b-61,w-32,44,progress.shell?'Explore the cove':'Find Angler Sol',progress.shell?closePanel:()=>go('fisher'))
 }
 function glass(x,y,s,col){
  g.save();g.translate(x,y);g.scale(s,s);
  box(-9,-52,18,15,3,'#bf7547',ink,2);box(-13,-45,26,10,3,col,ink,2);
  disk(0,0,40,'#12344a',cream,1.5);disk(0,-1,37,col,ink,2);
  shape([[-35,8],[-17,17],[7,17],[25,7],[35,-5],[30,17],[15,30],[-5,36],[-24,27]],'#153b575e');
  g.save();g.beginPath();g.arc(0,0,38,0,Math.PI*2);g.clip();
  for(let d=-2;d<=2;d++)for(const k of [-1,1]){
   g.beginPath();g.moveTo(d*29-48*k,-48);g.lineTo(d*29+48*k,48);g.strokeStyle='#664042';g.lineWidth=3.7;g.stroke();g.strokeStyle='#ffdda2';g.lineWidth=1.7;g.stroke()
  }
  g.restore();disk(-13,-17,8,'#fffdddcb');disk(-5,-26,3,'white');g.restore()
 }
 function panel(d){
  if(d.type==='brineTune')return tunePanel(d);
  if(d.type==='brineHull')return hullPanel(d);
  const p=state(),f=floats[d.n],{x,y,w,h,b,cx}=centered(362,377);
  text('GLASS FLOAT    '+p.found.length+' / 5',cx,y+30,14,gold,'center',850);
  const s=(h-184)/134,cy=y+50+(h-184)*.51;
  disk(cx,cy,s*59,'#103853','#427689',1.5);glass(cx,cy+4,s,f.color);
  text(f.name,cx,b-133,24,cream,'center',900);
  text('Fast travel unlocked',cx,b-104,16,aqua,'center');
  text(p.found.length===5?'All five found! One extra field kit earned.':'Visit this spot again from Cove map → Finds.',cx,b-81,14,dim,'center',650,w-28);
  button(x+16,b-60,w-32,43,'Keep exploring',closePanel)
 }

 function map(d){
  const p=state(),side=H<535&&W>535,tab=d.tab||0;
  const {x,y,w,h,b}=centered(side?810:432,side?488:695);
  const l=x+14,r=x+w-14;
  text('Brinebell Cove',l+3,y+27,20,cream,'left',900,w-172);
  button(r-135,y+10,94,34,'World map',openAtlas,'subtle');closeButton(r-14,y+27);
  const cv=maps.cove.cv,ratio=cv.width/cv.height;
  const mw=Math.min(side?w*.46:w-28,(side?h-76:Math.max(80,h-368))*ratio);
  const mh=mw/ratio,mx=side?l:x+(w-mw)/2,my=side?y+50+(h-62-mh)/2:y+52;
  const L=side?mx+mw+12:l,width=r-L,top=side?y+54:my+mh+11;
  const left=mx,scale=mw/cv.width;
  box(mx-2,my-2,mw+4,mh+4,11,ink,'#74baae');
  g.save();g.beginPath();g.roundRect(mx,my,mw,mh,10);g.clip();g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.translate(left,my);g.scale(scale,scale);g.drawImage(cv,0,0);paintGreatBell(g,0,p.lit,progress.rang,-1);
  g.restore();
  function pin(o,tag,color,fn){
   const tx=mx+px(o.x)*scale,ty=my+py(o.y)*scale,k=Math.min(10,mw/29);
   disk(tx,ty,k,color,ink,1.7);text(String(tag),tx,ty+.5,k*1.25,ink,'center',850);
   const reach=Math.min(14,mw/12);
   if(fn)hit(tx-reach,ty-reach,2*reach,2*reach,String(tag),fn)
  }
  function warp(o){
   if(previewMode||!p.found.includes(o.n))return;
   enterRegion('cove',o.x,o.y,'down');remember(true);toast(o.name+'  ·  Brinebell Cove')
  }
  if(tab===0)coveDoors.forEach((o,i)=>pin(o,i+1,cream,()=>go(o.kind)));
  if(tab<2){
   pin({x:37,y:23},progress.rang?'✓':'!',gold,()=>go('bell'));
   pin(coveNPC[1],'S',aqua,()=>go('fisher'));
   if(tab===1)posts.forEach(o=>pin(o,o.n+1,p.lit.includes(o.n)?aqua:cream,()=>go(o.kind)))
  }
  if(tab===2){
   pin(coveDoors[4],'L',gold,()=>go('lanternHouse'));pin(walkers[6],'N',aqua,()=>go('coveNix'));
   if(p.keel===1)pin(coveDoors[6],'B',gold,()=>go('boatYard'));
   if(p.lantern===1)for(const o of lamps)if(!p.lights.includes(o.n))pin(o,'!',gold,()=>go(o.kind))
  }
  if(tab===3)for(const o of floats)if(p.found.includes(o.n))pin(o,o.n+1,o.color,()=>warp(o));
  const pos=coveDoors.find(o=>o.kind===scene)||player;
  disk(mx+px(pos.x)*scale,my+py(pos.y)*scale,5,'#ff465d','#fff9de',2);
  const bh=Math.min(41,(b-top-12)/6.7),tw=(width-18)/4;
  ['Places','Bell','Jobs','Finds'].forEach((name,i)=>{
   button(L+i*(tw+6),top,tw,bh,name,()=>{d.tab=i},tab===i?'sea':previewMode&&i>1?'off':'subtle')
  });
  const ty=top+bh+10,row=(b-10-ty)/5,rh=row-7,main=goal();
  function pair(i,label,kind){
   button(L+i%2*(width+7)/2,ty+Math.floor(i/2)*row,(width-7)/2,rh,label,()=>go(kind),'subtle')
  }
  const primary=()=>button(L,ty+4*row,width,rh,main.title+'   ›',()=>go(main.target));
  if(tab===0){
   coveDoors.forEach((o,i)=>pair(i,(i+1)+'  '+o.name,o.kind));
   pair(7,'Tidal Coast','west');primary()
  }else if(tab===1){
   pair(0,'Warden Nell','warden');pair(1,'Workshop','forge');
   text('Wild marks  '+coastalBonds()+'/3    ·    '+(progress.forged?'Striker ready':'Striker missing'),L+width/2,ty+1.44*row,14,aqua,'center',700,width);
   const bw=(width-14)/3;
   posts.forEach(o=>button(L+o.n*(bw+7),ty+2*row,bw,rh,(p.lit.includes(o.n)?'✓ ':'')+marks[o.n],()=>go(o.kind),p.lit.includes(o.n)?'sea':'subtle'));
   pair(6,progress.rang?'Replay the bell':'Great Bell','bell');pair(7,progress.rang?'Angler Sol':'Sol’s pier','fisher');primary()
  }else if(tab===2){
   function job(i,title,label,target){
    const yy=ty+i*row;
    box(L,yy,width,rh,10,ink,border);
    text(title,L+10,yy+rh/2,14,cream,'left',800,width*.53-15);
    if(target)button(L+width*.53,yy,width*.47,rh,label,()=>go(target),'sea');
    else text('Complete',r-11,yy+rh/2,14,aqua,'right')
   }
   job(0,'Harbour lights',!p.lantern?'Meet Liv':p.lights.length===3?'Report back':'Light '+p.lights.length+'/3',p.lantern===2?null:p.lantern?nextLamp(p):'lanternHouse');
   job(1,'Mend Minnow',['Find Nix','Boathouse','Return boat'][p.keel],p.keel===3?null:p.keel===1?'boatYard':'coveNix');
   text('Glass floats   '+p.found.length+' / 5',L+width/2,ty+2.49*row,16,gold,'center',800);
   text(d.note||'Earn a kit per job and one for all five floats.',L+width/2,ty+3.35*row,14,dim,'center',650,width);
   button(L,ty+4*row,width,rh,kits(p)?'Use field kit  × '+kits(p)+'   ·   Heal team':'No field kits available',heal,kits(p)?'gold':'off')
  }else for(const o of floats){
   const yy=ty+row*o.n,found=p.found.includes(o.n);
   box(L,yy,width,rh,10,ink,border);
   glass(L+22,yy+rh/2,Math.min(.37,rh/100),found?o.color:'#748498');
   text(found?o.name:o.hint,L+45,yy+rh/2,14,found?cream:dim,'left',700,width-(found?142:53));
   if(found)button(r-90,yy,90,rh,'Travel',()=>warp(o),'sea')
  }
 }
 return {portraits,hostSkin,walkers,goal,service,items,meet,counter,ring,finishFilm,film,camera,mooring,paint,weather,label,key,panel,pattern,complete,map}
})();
