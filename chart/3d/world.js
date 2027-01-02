
// ── game.js ──
'use strict';
// This world owns the device checkpoint. The parent game owns combat and rewards.
const screenEl=document.getElementById('world'),g=screenEl.getContext('2d',{alpha:true});
const images={};
for(let key of ['Terravex','Luminala','lyra','marina','riven','Tideclaw','Emberfang','Prismwing','Riptalon','Voltrix','Stormvex','Abyssalord','Lavabastion','Solmystra','Krakenor','cinder','Infernodrake','Blazetail','Gravolith','Cragclaw','Cindercub','Bouldrake','terra','Oaklord','Thundermaw','Thundoraptor','Frosttitan','Zephyris','Tempestalon','Steelarchon','Scorpionyx',
 'Smokewraith','Monolithorn','Cindergeist','Reefrazor','Mourveil','Elderbloom','Psionyx','Nebuloom','Tremormaw','Aquavelle','Astralume','Pearlora','Tidalume','Volcanox',...toxicKinds,...metalKinds,...frostKinds,...leafKinds,...species]){
 // Most regions are not visited in a single sitting. Decode artwork on first use.
 let cached;
 Object.defineProperty(images,key,{enumerable:true,get(){
  if(!cached){
   cached=new Image();
   const path=/^[a-z]/.test(key)?'../assets/story/':'../artwork/roster-v2/';
   cached.src=path+key+'.webp'
  }
  return cached
 },set(image){cached=image}});
}
const areaNames={skyLodge:'Skylark Lodge',wickHouse:'Lantern House',beachCafe:'Brinebell Beach Café',icefall:'Icefall Basin',moonClinic:'Healing Centre',moonMart:'Reef Shop',moonHome:'Netmaker’s Cottage',moonLab:'Reef Research Lab',moonCave:'Crystal Caverns',awakening:'The Citadel',skyvault:'Sky Vault',wellspring:'The Wellspring',sourcehall:'Source Hall',emberdeep:'Emberdeep',crucible:'The Crucible',undersea:'The Undersea',oldtown:'Old Genesis · 11:59',archive:'Signal Archive',starfall:'Starfall Isles',starGallery:'Star Gallery',orrery:'Observatory',dusk:'Duskport',clockworks:'Lighthouse works',nightferry:'Midnight ferry',beacon:'Lantern room',fen:'Glassfen',ruins:'Sunken Ruins',sanctum:'Glass Sanctum',iron:'Ironveil',tunnels:'Abandoned railway',foundry:'Old Foundry',reach:'Skyreach',aerie:'Windway',eye:'Eye of the Storm',pass:'Frostlock Pass',glacier:'Crystal Caves',icevault:'Aurora Vault',spire:'Stormspire',grid:'Power Station',summit:'High Array',wood:'Verdant Hollow',canopy:'Highbough',root:'Rootheart',ember:'Emberfall',mine:'Lava Caves',heart:'Crater Heart',lodge:'Ash Inn',smithy:'Ember Forge',reef:'Moonwake Reef',shrine:'Anchor Shrine',coast:'Tidal Coast',cove:'Brinebell Cove',inn:'Tide Inn',forge:'Bell Workshop',city:'Genesis City',lighthouse:'Beacon Point',clinic:'Healing Centre',cafe:'Sunrise Café',postoffice:'Post Office',museum:'Tide Museum',lab:'Genesis Lab',arena:'Training Arena',shop:'Harbour Market',home:'Garden Cottage'};
const people={clinic:'nurse',lighthouse:'lightkeeper',cafe:'baker',postoffice:'postmaster',museum:'curator',lodge:'lodgeHost',smithy:'anvil',inn:'host',forge:'smith',lab:'lyra',arena:'riven',shop:'merchant',home:'neighbour'};
const names={nurse:'Medic Iris',lightkeeper:'Keeper Sol',postmaster:'Postmaster Nell',baker:'Chef Poppy',curator:'Curator Ash',quayKit:'Dockhand Rue',quayAda:'Courier Ada',quayTom:'Fisher Tom',quayBo:'Gardener Bo',quayMia:'Apprentice Mia',quayLin:'Scout Lin',quayFin:'Trader Fin',quayEve:'Sailor Eve',skyLyra:'Dr. Lyra',skyRiven:'Riven',springLyra:'Dr. Lyra',springRiven:'Riven',kilnRiven:'Riven',kilnCinder:'Warden Cinder',deepRiven:'Riven',deepMarina:'Keeper Marina',memoryLyra:'Dr. Lyra',starRiven:'Riven',starIona:'Pilot Iona',portMarina:'Keeper Marina',portIona:'Pilot Iona',fenTerra:'Guardian Terra',fenRiven:'Riven',fenIona:'Pilot Iona',iona:'Pilot Iona',railSora:'Captain Sora',railFlint:'Smith Flint',ironRiven:'Riven',sora:'Captain Sora',airPip:'Pip',windRiven:'Riven',eira:'Guide Eira',pippa:'Pippa',snowRiven:'Riven',juno:'Engineer Juno',finch:'Courier Finch',rivenSky:'Riven',rivenTree:'Riven',ivy:'Archivist Ivy',seedKeeper:'Seed keeper Wren',lodgeHost:'Innkeeper Rue',anvil:'Smith Flint',terra:'Guardian Terra',rivenReef:'Riven',nella:'Nella',skipper:'Angler Sol',keeper:'Keeper Marina',cinder:'Warden Cinder',host:'Innkeeper Dawn',smith:'Bellmaker Bram',warden:'Warden Nell',fisher:'Angler Sol',captain:'Captain Finn',lyra:'Dr. Lyra',riven:'Riven',marina:'Keeper Marina',merchant:'Pip',neighbour:'Fern',sailor:'Dockhand Kit',guide:'Seeker guide'};
const outside=[
 {x:39,y:18,kind:'marina'},{x:31,y:19,kind:'sailor'},{x:11,y:17,kind:'guide'}
];
const town=buildTown(),maps={city:town};
const dirs={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]};
const clamp=(a,b,c)=>Math.max(b,Math.min(a,c));
const loc=(x,y)=>({x,y});
const same=(a,b)=>a.x===b.x&&a.y===b.y;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const keyFor=o=>o.x+','+o.y;
let canSave=true;
let progress=readProgress();
let scene='city',world=town,player={x:22,y:18,dir:'down'},follower={x:22,y:19,dir:'up'};
let step=null,walkCycle=0,route=[],arrive=null,routeTarget=null,pressed=[],padDir='',holding=null;
let modal=null,notice='',until=0,stageFade=0,lastTime=0,now=0;
let W=0,H=0,dpr=1,Z=1,cameraX=0,cameraY=0,surface=tileCanvas(1,1),mainLayer;
let reduced=!!chartHost.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches,buttons=[],hasMoved=false;
const sayLive=text=>{document.getElementById('live').textContent=text};
function toast(message,duration=2050){notice=message;until=now+duration;sayLive(message)}
let walkTarget=null,questWalk=null,questMemo=null;
function clearRoute(){questWalk=null;lightWalk=null;springWalk=null;walkTarget=null;route=[];routeTarget=null;arrive=null}
function release(){pressed=[];holding=null;padDir=''}
function pause(){release();clearRoute()}
function openPanel(type,info={}){if(type==='map'&&atLodge())return towns.lodge();if(type==='map'&&atWick())return towns.lantern('directory');if(type==='map'&&onBeachCafe())return cafeDirectory();if(type==='title'&&previewMode)leavePreview();if(routeInterception(type,info))return;pause();modal={type,...info};until=0}
function closePanel(){window.Cinema7?.endTalk();modal=null;pause()}
// Resolve names when a conversation starts, after any scan or team change.
function playerPartner(battle=false){
 return typeof towns!=='undefined'&&towns.partnerLabel?towns.partnerLabel(battle):'your partner'
}
function talk(who,lines,action='Done',fn=closePanel){
 // A guide page is narration, never spoken by the NPC. The original
 // speaker stays in the panel so the camera and quest action stay put.
 const guidePage=lines.findIndex(line=>line?.guide);
 const tideSignal=lines[guidePage]?.guide===1;
 if(guidePage>=0){
  lines=lines.slice();
  lines[guidePage]=lines[guidePage].text;
  if(typeof Image!=='undefined')lyraPortrait();
 }
 openPanel('dialogue',{who,lines,action,fn,i:0,guidePage,tideSignal});
 sayLive((guidePage===0?'Tide':names[who])+'. '+lines[0])
}
function advance(){
 const d=modal;
 if(d.i+1<d.lines.length){
  d.i++;
  if(d.tideSignal&&d.i===d.guidePage)globalThis.window?.TideCompanion?.tap();
  sayLive((d.i===d.guidePage?'Tide. ':'')+d.lines[d.i])
 }else{closePanel();d.fn()}
}
function resize(){
 if(chartHost.paused)return;
 const box=screenEl.getBoundingClientRect();
 if(chartHost.storyFirst&&(!box.width||!box.height))return;
 W=Math.round(box.width)||innerWidth;H=Math.round(box.height)||innerHeight;
 dpr=Math.min(devicePixelRatio||1,2);
 screenEl.width=Math.round(W*dpr);screenEl.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);
 Z=outsideMap()?Math.min(Math.max(W/264,H/(world.H*16-2)),H/196,Math.max(W/490,H/426,Math.min(W/257,H/270))):Math.max(.65,Math.min((W-12)/240,(H-(H<480?76:148))/208));
 if(scene==='root'||scene==='summit'||scene==='icevault'||scene==='eye'||scene==='foundry'||scene==='beacon'||scene==='sanctum')Z=Math.min(Math.max(H/352,W/368),H/196);
 if(scene==='orrery'||scene==='archive'||scene==='crucible')Z=Math.min(Math.max(H/460,W/430),H/238);
 if(scene==='sourcehall'||scene==='skyvault')Z=Math.min(Math.max(H/460,W/430),H/270);
 if(scene==='beacon')Z=Math.min(Math.max(H/440,W/398),H/235);
 if(scene==='shrine')Z=Math.min(Math.max(H/336,W/304),H/195);
 if(inFinale()||scene==='wellspring'||inKiln()||inDeep()||scene==='starfall'||scene==='starGallery'||inDusk()&&scene!=='beacon'||inFen()||inIron()||inWind()||['pass','icefall','glacier'].includes(scene)||onMountain()||inWood()||flameMap(scene)||scene==='coast'||scene==='cove'||scene==='reef'||scene==='moonCave'||onRoad()&&[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14].includes(progress.roads.active))Z=Math.min(Math.max(W/222,H/435),H/188,2.6);
 surface.width=Math.ceil(W/Z);surface.height=Math.ceil(H/Z);mainLayer=surface.getContext('2d');mainLayer.imageSmoothingEnabled=false;
 if(modal?.type==='fieldMenu')draw();
}
function beings(){
 if(atLodge())return lodgeCrew.slice(1);
 if(atWick())return lampCast.slice(1);
 if(onBeachCafe())return cafeObjects().filter(o=>o.type==='person');
 if(onRoad())return [...roadRivals(),...(progress.roads.active===0?pier.people():progress.roads.active===1?steps.people():progress.roads.active===2?cut.people():progress.roads.active===3?fern.people():progress.roads.active===4?copper.people():progress.roads.active===5?aurora.people():progress.roads.active===6?cloudwalk.people():progress.roads.active===7?foundryRun.people():progress.roads.active===8?lanternMarsh.people():progress.roads.active===9?beaconStrait.people():progress.roads.active===10?mirrorShoals.people():progress.roads.active===11?pearlTrench.people():progress.roads.active===12?cinderfallRift.people():progress.roads.active===13?moonpetalWay.people():progress.roads.active===14?dawnAscent.people():[])];
 if(inFinale())return finaleBeings();
 if(inOrigin())return originBeings();
 if(inKiln())return kilnBeings();
 if(inDeep())return deepBeings();
 if(inStar())return skyBelow.people();
 if(inDusk())return lastFerry.people();
 if(inFen())return fenHeart.people();
 if(inIron())return ironRail.people();
 if(inWind())return skyreach.people();
 if(inSnow())return frostlock.people();
 if(onMountain())return spire.people();
 if(inWood())return hollow.people();
 if(flameMap(scene))return fall.people();
 if(reefRooms.includes(scene))return moonRooms.people(scene);
 if(thirdMap())return scene==='reef'?moon.people():shrinePeople;
 if(scene==='lab'&&!progress.stage)return [{kind:'lyra',x:7,y:5},{kind:'labGuide',x:8,y:4}];
 if(scene==='lab'&&tideResting()){
  // Keep both research desks and Lyra accessible, including on old bookmarks.
  return [{kind:'lyra',x:7,y:5},{kind:'labGuide',name:'Tide',x:tideMat,y:6}]
 }
 if(!outsideMap())return [{kind:people[scene],x:7,y:5,skin:brine.hostSkin(scene)||tidal.hostSkin(scene)||quay.hostSkin(scene)||(scene==='lodge'?'neighbour':scene==='smithy'?'merchant':undefined)}];
 return scene==='city'?[...outside,...quay.walkers]:scene==='coast'?[...beachNPC,...tidal.walkers]:[...coveNPC,...brine.walkers]
}
function localPeople(){return typeof towns==='undefined'?[]:towns.positions()}
function objects(){
 return [...baseObjects().filter(o=>o.type!=='wild'||o.flock||!progress.field?.wild.includes(o.kind)),...localPeople(),...(typeof towns==='undefined'?[]:towns.counters())]
}
function baseObjects(){
 if(atLodge())return lodgeObjects();
 if(atWick())return lampTown();
 if(onBeachCafe())return [...cafeObjects(),shorePost('cafeWest','Brinebell Cove',1,10),shorePost('cafeEast','Coral Steps',22,10)];
 if(onRoad())return roadObjects();
 if(reefRooms.includes(scene))return moon.roomObjects();
 if(!outsideMap()){
  const [host,tide]=beings(),room=[{x:7,y:11,type:'exit',action:'Leave'},{...host,type:'person',action:'Talk'}];
  if(scene==='lab'&&tide?.kind==='labGuide'&&tideResting())room.push({...tide,type:'person',action:'Visit Tide'});
  return room
 }
 const list=[
  ...doors().map(b=>({...b,type:'building',action:'Enter'})),
  ...beings().map(p=>({...p,type:'person',action:p.vaultSite||p.letterSite||p.bellSite||p.quietSite||p.skySite?'Battle':'Talk'}))
 ];
 if(inKiln())return [...list,...kilnSites(),...firstBell.items(),...kilnTracks.filter(o=>o.area===scene)];
 if(inDeep())return [...list,...deepSites(),...quietMinute.items(),...deepTracks.filter(o=>o.area===scene)];
 if(inFen())return [...list,...fenSites(),...fenHeart.items(),...fenTracks.filter(o=>o.area===scene)];
 if(inIron())return [...list,...ironSites(),...ironRail.items(),...ironTracks.filter(o=>o.area===scene)];
 if(inWind())return [...list,...windSites(),...skyreach.items(),...skyTracks.filter(o=>o.area===scene)];
 if(inSnow())return [...list,...snowSites(),...frostlock.items(),...frostTracks.filter(o=>o.area===scene)];
 if(onMountain())return [...list,...stormSites(),...spire.items(),...spireTracks.filter(a=>a.area===scene)];
 if(inWood())return [...list,...woodSites(),...hollow.items(),...hollowTracks.filter(a=>a.area===scene)];
 if(flameMap(scene))return [...list,...fireSites(),...fall.items(),...fallTracks.filter(a=>a.area===scene)];
 if(scene==='reef')return [...list,shorePost('reefWalk','Coral Steps',5,43),...thirdSites(),...moon.items(),...visibleTracks()];
 if(scene==='coast')return [...list,...trails(),...tidal.items()];
 if(scene==='cove')return [...list,...trails(),shorePost('toCafe','Beach Café',64,40)];
 if(scene!=='city')return [...list,...trails()];
 return [...list,shorePost('sunwalk','Sunwake Pier',68,18),...quay.treasures(),...towers.map((t,i)=>({...t,type:'beacon',i,action:'Scan'})),{x:22,y:16,type:'fountain',action:'Check'}]
}
function findObj(type,k){return objects().find(o=>o.type===type&&(k==null||o.kind===k||o.i===k))}
function objective(){
 if(atLodge())return {target:'lodgeEast',title:'Walk to Dawn Ascent'};
 if(atWick())return lampGoal();
 if(onBeachCafe())return cafeObjective();
 if(onRoad())return roadGoal();
 if(reefRooms.includes(scene))return moon.roomGoal();
 if(scene==='spire'&&spire.emergency())return spire.goal();
 if(scene==='wood'&&hollow.emergency())return hollow.goal();
 if(scene==='ember'&&fall.emergency())return fall.rescueGoal();
 if(scene==='reef'&&moon.loose()&&progress.message&&!progress.roads.won.includes(2))return moon.trail();
 if(!outsideMap()&&region()==='city'&&progress.stage===3&&quay.burning())return {target:'escapee',title:'Fire on Sunwake Quay'};
 if(!previewMode&&progress.field&&progress.stage>=2&&!progress.field.cleared.includes(districtIndex())&&
    scene===districts[districtIndex()].areas[0]&&
    (scene==='city'&&progress.stage===3||districtDone(districtIndex())&&!progress.roads.won.includes(districtIndex())&&districtIndex()<crossings.length||
     scene==='awakening'&&progress.finale.seals.length===3&&!progress.finale.open))return {target:'escapee',title:scene==='city'?'Fire on Sunwake Quay':scene==='coast'?'Stop Stormvex':'Stop the barcode escape'};
 if(inFinale())return finaleGoal();
 if(inOrigin())return originGoal();
 if(inKiln())return kilnGoal();
 if(inDeep())return deepGoal();
 if(inStar())return starGoal();
 if(inDusk())return duskGoal();
 if(inFen())return fenGoal();
 if(inIron())return ironGoal();
 if(inWind())return windGoal();
 if(inSnow())return snowGoal();
 if(onMountain())return skyGoal();
 if(inWood())return treeGoal();
 if(flameMap())return craterGoal();
 if(thirdMap())return nextReef();
 if(progress.finale?.done&&region()==='city')return {target:'lab',title:'Visit Dr. Lyra'};
 if(progress.stage===0)return {target:'lab',title:'Meet Dr. Lyra'};
 if(progress.stage===1)return {target:'arena',title:'Train with Riven'};
 if(progress.stage===2){
  const origin=scene==="city"?player:cityBuildings.find(b=>b.kind===scene);
  const next=towers.map((s,i)=>({...s,i})).filter(b=>!progress.lit.includes(b.i)).sort((a,b)=>distance(a,origin)-distance(b,origin))[0];
  if(next)return {target:next.i,title:next.name+'  '+progress.lit.length+'/3'};
 }
 if(progress.stage<4)return {target:'marina',title:'Meet Keeper Marina'};
 return coastGoal()
}
function objectFor(dest){
 if(reefRooms.includes(scene))return objects().find(o=>o.kind===dest)||findObj('exit');
 if(!outsideMap())return findObj(scene===dest?'person':'exit');
 return typeof dest==='number'?findObj('beacon',dest):objects().find(o=>o.kind===dest)
}
function walkable(x,y,occupied=null){
 if(lightTile(x,y))return lightWalkable(x,y);
 if(onSpringDeck(x,y))return deckClear(x,y);
 if(onRoad()&&x>=nextGate())return false;
 const walkway=shoreDeck(x,y);
 if(walkway)return !shoreLock(walkway);
 if(scene==='wellspring'&&x>=63&&x<=64&&y>=31&&y<=33&&progress.origin.done)return true;
 if(climbing()&&x===2&&Math.abs(y-76)<=1)return true;
 if(lampBend(x,y))return !lampLock();
 if(y>=56&&y<=58&&x>=0&&x<=2&&onRoad()&&progress.roads.active===13&&!world.departing)return true;
 if(onRoad()&&progress.roads.active===5&&x===90&&y===62&&!aurora.open())return false;
 if(!(x>=0&&x<world.W&&y>=0&&y<world.H)||world.blocked.has(x+','+y))return false;
 if(occupied)return !occupied.has(x+','+y);
 return !beings().some(b=>b.x===x&&b.y===y)&&!localPeople().some(b=>b.x===x&&b.y===y)&&!visibleHerd().some(b=>b.x===x&&b.y===y)
}
function nearObject(){
 let v=dirs[player.dir],front=loc(player.x+v[0],player.y+v[1]);
 const list=objects().filter(o=>distance(o,player)<=1&&(o.type!=='exit'||same(o,front)||same(o,player)));
 return list.find(o=>same(o,front))||list.find(o=>same(o,player))||list[0];
}
function facing(a,b){
 if(a.x!==b.x)return a.x<b.x?'right':'left';
 if(a.y!==b.y)return a.y<b.y?'down':'up';
 return a.dir||'down'
}
// Shortest paths search only passable tiles. Interaction targets are approached from a clear side.
function pathTo(start,positions){
 // A search is synchronous. Snapshot moving occupants once instead of rebuilding
 // NPC and herd lists for every candidate tile. Actual steps still recheck live tiles.
 const occupied=new Set([...beings(),...localPeople(),...visibleHerd()].map(keyFor));
 const goals=new Set(positions.map(keyFor)),seen=new Map([[keyFor(start),null]]),queue=[start];
 for(let i=0;i<queue.length;i++){
  let a=queue[i];
  if(goals.has(keyFor(a))){
   let path=[];while(seen.get(keyFor(a))){path.push(a);a=seen.get(keyFor(a))}return path.reverse()
  }
  for(const [dx,dy] of Object.values(dirs)){
   const b=loc(a.x+dx,a.y+dy);if(seen.has(keyFor(b))||!walkable(b.x,b.y,occupied))continue;
   seen.set(keyFor(b),a);queue.push(b)
  }
 }
 return null
}
// The guide and the walk command must finish on precisely the same tiles.
function approachTiles(spot,object){
 let ends=object&&!['exit','building','gate','bell','site'].includes(object.type)?Object.values(dirs).map(([x,y])=>loc(spot.x+x,spot.y+y)):[spot];
 // Leave room for the escaped Scanborn's larger field sprite.
 const beside=(scene==='spire'||scene==='wood')&&object?.kind==='escapee'||object?.kind==='cutBeast'||object?.kind==='fernBeast'||object?.kind==='copperBeast';
 const large=beside||object?.kind==='pierVolt'||object?.kind==='stepsBeast'||(scene==='coast'||scene==='reef'||scene==='ember')&&object?.kind==='escapee';
 if(large)ends.push(...Object.values(dirs).map(([x,y])=>loc(spot.x+2*x,spot.y+2*y)));
 if(beside)ends=[loc(spot.x-3,spot.y)];
 // Stand below the masked Seeker, clear of the overhead marker.
 if(object?.kind==='lightKeeper')ends=[loc(31,10)];
 if(object?.kind==='postBox')ends=[loc(36,11),loc(35,10),loc(37,10)];
 if(object?.kind==='lodgeBoard'||object?.kind==='lampBoard'||object?.kind==='cafeBoard')ends=[loc(spot.x,spot.y+1)];
 if(object?.kind==='ghostMask')ends=[loc(spot.x,spot.y+1)];
 return {ends,range:beside?3:large?2:1}
}
// These passages walk through the sign to a scene boundary, including tiles
// outside the ordinary map. Keep the sign as the interaction target.
function questEnds(o){
 if(lightGate(o.kind))return [scene==='awakening'?loc(36,4):loc(2,16)];
 if(springPassageHere(o.kind))return [scene==='wellspring'?loc(34,9):loc(13,32)];
 const link=shorePath(o.kind);
 if(link)return shoreLock(link)?[]:[loc(link.edge,link.y)];
 return approachTiles(o,o).ends
}
function questRoute(q=objective()){
 if(modal||!q||q.target==null)return null;
 const active=!!questWalk&&questWalk.path===route&&!!(route.length||step||arrive);
 const key=active?questWalk.goal:q.target;
 const target=objectFor(key);
 if(!target)return null;
 // On a scene seam, the engine finishes a short landing walk on the new
 // map. Keep Stop available and join that walk to the next objective.
 const landing=active&&questWalk.landing&&routeTarget;
 const start=landing||(step?step.to:player);
 let tiles;
 if(active&&!landing)tiles=route;
 else{
  const memo=questMemo;
  // A tile change, moving objective, changed gate or new map invalidates the
  // route. Reuse the suffix when manually following the same trail.
  const ends=questEnds(target),stamp=ends.map(keyFor).join(';');
  const samePlan=memo&&memo.world===world&&memo.scene===scene&&memo.goal===key&&memo.stamp===stamp;
  if(samePlan&&memo.path&&same(memo.start,start))tiles=memo.path;
  else if(samePlan&&memo.path?.length&&same(memo.path[0],start))tiles=memo.path.slice(1);
  else if(samePlan&&memo.path===null&&same(memo.start,start)&&now<memo.retry)tiles=null;
  if(tiles&&(!same(memo.start,start)||now>=memo.check)){
   if(tiles.slice(0,4).some(t=>!walkable(t.x,t.y)))tiles=undefined;
   else memo.check=now+360
  }
  if(tiles===undefined)tiles=ends.length?pathTo(start,ends):null;
  if(!samePlan||tiles!==memo.path||!same(memo.start,start)||tiles===null&&now>=memo.retry){
   questMemo={world,scene,goal:key,stamp,start:loc(start.x,start.y),path:tiles,check:now+360,retry:now+750}
  }
 }
 if(landing)tiles=route.concat(tiles||[]);
 const path=!tiles?[]:step?[step.to,...tiles]:tiles;
 // Once the player reaches a continuous passage, keep the pin in front.
 // The sign's real coordinates remain untouched for interaction and picking.
 const to=path.at(-1),seam=shorePath(target.kind)||springPassageHere(target.kind)||lightGate(target.kind);
 const marker=to&&seam&&distance(start,to)<=distance(target,to)?to:target;
 return {target,marker,path,active,near:!!tiles&&!path.length,blocked:!tiles,distance:tiles?path.length:null}
}
// The HUD and Q share the existing command, including scene handoffs, lock
// messages, dialogue, puzzle triggers and encounter validation.
function followQuest(q=objective()){
 if(modal||!q||q.target==null)return;
 if(questWalk?.path===route&&(route.length||step||arrive)){pause();return}
 go(q.target,true)
}
function walkTo(spot,object=null,after=null){
 if(modal)return;
 if(object&&lightGate(object.kind))return crossLight();
 if(object&&springPassageHere(object.kind))return guideSpring();
 if(object&&shoreWalk(object.kind))return;
 pause();hasMoved=true;
 if(onRoad()&&progress.roads.active===5&&object&&aurora.redirect(object))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===10&&object?.kind?.startsWith('roadRival')&&mirrorShoals.locked(object.n))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===11&&object?.kind?.startsWith('roadRival')&&pearlTrench.locked(object.n))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===12&&object?.kind?.startsWith('roadRival')&&cinderfallRift.locked(object.n))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===13&&object?.kind?.startsWith('roadRival')&&moonpetalWay.locked(object.n))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===14&&object?.kind?.startsWith('roadRival')&&dawnAscent.locked(object.n))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===9&&object?.kind?.startsWith('roadRival')&&beaconStrait.locked(object.n))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===8&&object&&object.kind?.startsWith('roadRival')&&lanternMarsh.locked(object.n))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===7&&object&&foundryRun.redirect(object))return go(roadGoal().target);
 if(onRoad()&&progress.roads.active===6&&object&&cloudwalk.redirect(object))return go(roadGoal().target);
 if(onRoad()&&spot.x>=nextGate()){go(roadGoal().target);return}
 if(scene==='spire'&&object?.kind==='escapee'&&!spire.isolated())return go(spire.goal().target);
 if(scene==='wood'&&object?.kind==='escapee'&&!hollow.water())return go(hollow.goal().target);
 if(scene==='ember'&&object?.kind==='escapee'&&fall.loose()&&!progress.fire.fall.brake)return go(fall.rescueGoal().target);
 if(object?.kind==='glassGate'&&!springOpen(2)){toast('Light all three springs first.');return}
 if(object?.kind==='forgeGate'&&!lineClear(2)){toast('Open the Midnight line first.');return}
 if(object?.kind==='eyeGate'&&!courseDone(2)){toast('Finish the high course first.');return}
 if(object?.kind==='northGate'&&!progress.ice.bridge){toast('Break the ice seal to raise the bridge.');return}
 if(object?.kind==='elevator'&&!progress.storm.power){toast('Restore power at the switchboard.');return}
 if(object?.kind==='grove'&&!progress.wood.open){toast('Open the root seal by the river first.');return}
 if(object?.kind==='sanctum'&&!progress.fire.bridge){toast('Cool the crossing first.');return}
 if(scene==='reef'&&['vault','moonCave'].includes(object?.kind)&&!progress.low)return moon.submerged();
 const start=step?step.to:player;
 const {ends,range}=approachTiles(spot,object);
 let path=pathTo(start,ends);
 if(!path&&!object){for(let i=1;i<=2&&!path;i++){
  let group=[];for(let a=-i;a<=i;a++)for(let b=-i;b<=i;b++)if(Math.abs(a)+Math.abs(b)===i)group.push(loc(spot.x+a,spot.y+b));
  path=pathTo(start,group)
 }}
 if(!path){toast('Try a clear path nearby.');return}
 walkTarget=object?.walker?object.kind:null;route=path;routeTarget=path.at(-1)||null;
 arrive=object?()=>{if(distance(player,object)<=range)interact(object,after)}:null;
}
function go(dest,guided=false){
 if(modal)closePanel();
 const o=objectFor(dest);if(!o)return;
 const leaving=reefRooms.includes(scene)?o.type==='exit'&&dest!==o.kind:!outsideMap()&&scene!==dest;
 walkTo(o,o,leaving?()=>go(dest,guided):null);
 if(guided&&(route.length||arrive))questWalk={path:route,goal:dest}
}
function changeRoom(id,after){
 const door=doors().find(b=>b.kind===scene);
 if(outsideMap(id))place(id,door.x,door.y,'down');else place(id,7,10,'up');
 if(after)after()
}
function moveFrame(dt){
 if(modal)return;
 if(step){
  step.f+=dt/(window.FieldCues?.sprint?92:142);
  if(step.f<1)return;
  if(!reduced)window.Sfx7?.play('step');
  if(guideTile)guideTile=step.guideTo;
  follower={x:player.x,y:player.y,dir:facing(follower,player)};player={...step.to,dir:player.dir};step=null;
  const crossing=questWalk?.path===route?scene:null;
  if(lightActive()&&lightTile(player.x,player.y)&&(scene==='awakening'?player.y===4:player.x===2))transferLight();
  if((scene==='wellspring'&&player.y===9||scene==='sourcehall'&&player.y===32)&&onSpringDeck(player.x,player.y)&&postActive())springTransfer();
  const deck=shoreDeck(player.x,player.y);
  if(deck&&player.x===deck.edge&&shoreOpen(deck))shoreTransfer(deck,!!routeTarget);
  if(crossing&&crossing!==scene&&!modal&&route.length)questWalk={path:route,goal:objective().target,landing:true};
  if(onRoad()&&player.x===nextGate()-4&&player.dir==='right'&&
     (progress.roads.active!==0||!pier.outage()&&Math.abs(player.y-27)<=1&&!arrive)&&
     (progress.roads.active!==10||!mirrorShoals.tracing()&&Math.abs(player.y-roadY(10,player.x))<=1&&!arrive)&&
     (progress.roads.active!==11||!pearlTrench.tracing()&&Math.abs(player.y-roadY(11,player.x))<=1&&!arrive)&&
     (progress.roads.active!==12||!cinderfallRift.tracing()&&Math.abs(player.y-roadY(12,player.x))<=1&&!arrive)&&
     (progress.roads.active!==13||!moonpetalWay.tracing()&&Math.abs(player.y-roadY(13,player.x))<=1&&!arrive)&&
     (progress.roads.active!==14||!dawnAscent.tracing()&&Math.abs(player.y-roadY(14,player.x))<=1&&!arrive)&&
     (progress.roads.active!==9||!beaconStrait.tracing()&&Math.abs(player.y-roadY(9,player.x))<=1&&!arrive)&&
     (progress.roads.active!==8||!lanternMarsh.tracing()&&Math.abs(player.y-roadY(8,player.x))<=1&&!arrive)&&
     (progress.roads.active!==7||!foundryRun.tracing()&&Math.abs(player.y-roadY(7,player.x))<=1&&!arrive)&&
     (progress.roads.active!==6||!cloudwalk.tracing()&&Math.abs(player.y-roadY(6,player.x))<=1&&!arrive)&&
     (progress.roads.active!==5||!aurora.investigating()&&Math.abs(player.y-roadY(5,player.x))<=1&&!arrive)&&
     (progress.roads.active!==4||!copper.fault()&&Math.abs(player.y-roadY(4,player.x))<=1&&!arrive)&&
     (progress.roads.active!==3||!fern.tangled()&&Math.abs(player.y-roadY(3,player.x))<=1&&!arrive)&&
     (progress.roads.active!==2||!cut.fire()&&Math.abs(player.y-roadY(2,player.x))<=1&&!arrive)&&
     (progress.roads.active!==1||!steps.surge()&&Math.abs(player.y-stepsY(player.x))<=1&&!arrive)){
   player.dir='right';meetRoad(roadRivals()[roadWins(progress.roads.active)]);return
  }
  if(!route.length&&!arrive&&reefRooms.includes(scene)&&same(player,findObj('exit'))){moon.leave();return}
  if(!route.length&&!arrive&&!outsideMap()&&!reefRooms.includes(scene)&&player.x===7&&player.y===11){changeRoom(region());return}
 }
 if(!route.length&&arrive){
  let fn=arrive;arrive=null;routeTarget=null;fn();return;
 }
 const dir=City3.direction(padDir||pressed.at(-1));
 let goal;
 if(dir){
  clearRoute();player.dir=dir;
  const [dx,dy]=dirs[dir];goal=loc(player.x+dx,player.y+dy);
  if(!walkable(goal.x,goal.y)){
   if(scene==='awakening'&&lightTile(goal.x,goal.y)&&!lightActive()){
    if(now>=until)toast('Sky Vault locked  ·  '+finaleGoal().title,2400);
    return
   }
   if(scene==='wellspring'&&onSpringDeck(goal.x,goal.y)&&!postActive()){
    if(now>=until)toast('Link the three shrines and wake the moonbridge',2900);
    return
   }
   if(lampBend(goal.x,goal.y)&&lampLock())return toast(lampLock(),3000);
   const deck=shoreDeck(goal.x,goal.y);if(deck&&!shoreOpen(deck))return;
   if(onRoad()&&[0,2,3,4,5,6].includes(progress.roads.active)&&dir==='right'&&goal.x===nextGate()){
    go(roadGoal().target);return
   }
   if(outsideMap()&&dir==='up'){
    const d=doors().find(b=>same(b,player));if(d)interact({...d,type:'building'})
   }
   return
  }
 }else if(route.length){goal=route.shift();player.dir=facing(player,goal)}
 else{routeTarget=null;return}
 if(!walkable(goal.x,goal.y)){clearRoute();return}
 step={f:0,to:goal};
 // On a U-turn the Seeker and partner swap tiles. The guide waits clear.
 if(guideTile)step.guideTo=same(goal,follower)?guideTile:{...follower,dir:facing(guideTile,follower)};
 hasMoved=true;walkCycle=1-walkCycle
}
function useAction(){
 if(modal||step)return;
 const o=nearObject();if(o)interact(o);else if(!outsideMap()&&player.y===10&&player.dir==='up')go(scene);else go(objective().target)
}
function interact(o,after=null){
 window.FieldCues?.interact(o);
 if(shoreWalk(o.kind)||onBeachCafe()&&meetCafe(o))return;
 if(lightActive()&&o.kind==='lightKeeper')return towns.lastLight();
 if(postActive()&&(postCrew.includes(o)||[...postCrew,postBox,...postDrops].some(v=>v.kind===o.kind)))return towns.post(o.kind);
 if(atLodge()&&lodgeCrew.some(v=>v.kind===o.kind))return towns.lodge(o.kind);
 if(atWick()&&lampCast.some(v=>v.kind===o.kind))return towns.lantern(o.kind);
 pause();if(o.type!=='building')player.dir=facing(player,o);
 if(o.kind==='labGuide'){
  if(scene==='lab'&&tideResting())window.TideCompanion.open('lab');
  return
 }
 if(o.type==='counter')return towns.useCounter(o);
 if(reefRooms.includes(scene))return moon.inside(o,after);
 if((scene==='reef'||flameMap(scene)||inWood()||onMountain()||inSnow()||inWind()||inIron()||inFen()||inDusk()||inStar()||inDeep()||inKiln()||inOrigin()||inFinale())&&o.wildPier)return towns.train();
 if(scene==='reef'&&moon.meet(o))return;
 if(o.vaultSite)return lastKnock.meet(o);
 if(o.letterSite)return springLetters.meet(o);
 if(o.bellSite)return firstBell.meet(o);
 if(o.quietSite)return quietMinute.meet(o);
 if(o.skySite)return skyBelow.meet(o);
 if(o.port)return lastFerry.meet(o);
 if(o.fenHeart)return fenHeart.meet(o);
 if(o.ironRail)return ironRail.meet(o);
 if(o.skyreach)return skyreach.meet(o);
 if(o.frost)return frostlock.meet(o);
 if(o.spire)return spire.meet(o);
 if(o.hollow)return hollow.meet(o);
 if(o.fall)return fall.meet(o);
 if(o.local)return towns.meet(o);
 if(scene==='cove'&&(o.type==='treasure'||o.type==='bell'||o.walker||o.kind==='warden'||o.kind==='fisher'&&!progress.shell))return brine.meet(o);
 if(brineRooms.includes(scene)&&o.type==='person')return brine.counter(scene);
 if(scene==='coast'&&o.type==='treasure')return tidal.collect(o);
 if(scene==='coast'&&o.walker)return tidal.chat(o);
 if(tidalRooms.includes(scene)&&o.type==='person')return tidal.counter(scene);
 if((o.pier||o.steps||o.cut||o.fern||o.copper||o.aurora||o.cloud||o.foundry||o.marsh||o.strait||o.shoal||o.trench||o.rift||o.petalWay||o.dawnWay)&&onRoad())return meetRoad(o);
 if(o.type==='treasure')return quay.collect(o);
 if(o.walker)return quay.chat(o);
 if(!outsideMap()&&o.type==='person'&&quay.hostSkin(scene))return quay.counter(scene);
 if(o.kind==='skyDoor'&&progress.finale.seals.length===3&&!progress.finale.open&&towns.blockDeparture(15))return;
 if(inFinale())return meetFinale(o);
 if(inOrigin())return meetOrigin(o);
 if(inKiln())return meetKiln(o);
 if(inDeep())return meetDeep(o);
 if(inStar())return meetStar(o);
 if(inDusk())return meetDusk(o);
 if(onRoad()){meetRoad(o);return}
 if(o.type==='exit'){changeRoom(region(),after);return}
 if(o.type==='building'){
  if(o.kind==='museum'&&quay.burning())return quay.closed();
  if(o.kind==='lighthouse'&&progress.letter===1){
   progress.letter=2;remember();
   talk('neighbour',['A sea-green envelope is caught beneath the lighthouse door. The name on it reads “Fern”.'],'Take it to Fern',()=>go('home'));return
  }
  changeRoom(o.kind,after);return
 }
 if(fenMeet(o)||ironMeet(o)||windMeet(o)||snowMeet(o)||stormMeet(o)||woodMeet(o)||fireMeet(o)||reefMeet(o)||meet(o))return;
 if(o.type==='fountain'){toast('The crystal hums with a faint signal.');return}
 if(o.type==='beacon'){
  if(progress.stage<2){toast('A silent relay. Train with Riven to tune your scanner.');return}
  if(progress.lit.includes(o.i)){toast(o.name+' · Signal restored');return}
  scanPanel(o.i);return
 }
 switch(o.kind){
  case 'lyra':
   if(progress.finale?.done)return talk('lyra',[progress.finale.choice==='sea'?'I saved your place on the ferry. Every morning the captain leaves a little space by the rail for Tide.':'I saw two shadows on the roof this morning. The big one had eight arms. The little one was showing it where to land.', 'I gave Tide a biscuit when he showed me how he put out that spark. Now he acts out the whole eruption every breakfast.'],'See the ending',()=>openPanel('finaleEnd'));
   if(progress.stage===0){
    const info=chartHost.details();
    if(window.FirstSignal?.play(info?.starterClaimed?'claimed':'lab',acceptStarter))return;
    talk('lyra',['So that’s where my lunch went! Meet Tide, a wild Tideclaw. I cut him free from a fishing net and gave him that gold scarf.',
     lyraMoment(1),
     info?.starterClaimed?'He’s taken a shine to you! He comes and goes as he pleases. You can pick your own walking companion in My Scanborn.':'He’s taken a shine to you! Scan my First Hunt barcode to meet your own partner. Any scannable species could answer, even a Radiant!'],
     info?.starterClaimed?'Continue':'Scan Lyra’s barcode',acceptStarter);
   }
   else talk('lyra',[progress.stage===1?'Take '+playerPartner()+' across the plaza to Riven’s arena.':progress.stage<4?'Riven’s scanner can hear the three old relays. Bring their signals to Keeper Marina at the pier.':'The harbour lights are back! There’s a whole coastline waiting for you.'],'Got it');
   break;
  case 'riven':
   if(progress.stage===0)talk('riven',['You need a partner first. Dr. Lyra is waiting in the glass-domed lab across the square.'],'Go to the lab',()=>go('lab'));
   else if(progress.stage===1&&window.FirstSignal?.play('duel',practiceWithRiven))return;
   else talk('riven',[
    progress.stage===1?'Is that Tide hiding behind you? Let’s see what you and '+playerPartner(true)+' can do. Beat me and I’ll tune your scanner to the city relays.':'Another practice round? I’m ready.',
    useHostArena()&&!previewMode?'Guard softens a hit and builds Signal. Check the cost on each move. Win to earn EXP for your partner.':'Fin Snap builds Signal. Guard softens a hit and builds more. Spend 35 Signal on Bubble Jet!'
   ],'Start sparring',practiceWithRiven);
   break;
  case 'marina':
   if(progress.stage===3&&towns.blockDeparture(0))return;
   if(progress.stage===3)talk('marina',['All three relays are singing together. I can hear a fourth signal coming from the far side of the bay!','Scout Rowan is waiting on Sunwake Pier. The ferry lights keep flickering. Check the generator on your way to Tidal Coast.'],'Finish chapter',()=>{progress.stage=4;remember();openPanel('end')});
   else talk('marina',[progress.stage===2?'We need three relay signals to guide the ferry home. Follow the gold markers around town.':'The bay is covered in static. Lyra and Riven might know what happened.']);break;
  case 'sailor':talk('sailor',[progress.stage===4?'The beacon’s shining again. Thanks, Seeker!':'The boat’s been circling for hours. Someone needs to fix those relays!']);break;
  case 'merchant':if(!previewMode)return towns.shop();talk('merchant',['No coins needed today. Here’s a tip from the harbour market.','Look for orange crystals by the lily pond, the north lookout and the south beach. Each turns blue when you scan it.']);break;
  case 'neighbour':
   if(progress.letter===0)talk('neighbour',['I’m Fern. A gust blew my letter out towards the lighthouse. Will you check by the door for me?'],'I’ll look',()=>{progress.letter=1;remember();go('lighthouse')});
   else if(progress.letter===1)talk('neighbour',['It’s a green envelope. Try the red and white lighthouse near the pier.'],'Go there',()=>go('lighthouse'));
   else if(progress.letter===2)talk('neighbour',['You found it! My sister wrote to tell me she made it home safely. Thank you, Seeker.'],'Return letter',()=>{progress.letter=3;remember();toast('Side quest complete · A letter for Fern')});
   else talk('neighbour',['You’re always welcome here, Seeker.']);break;
  default:talk('guide',['Tap any path to walk. Tap a door or person to walk over and interact.','Tap your goal at the top to follow it. Open the folded map to see the whole world. Choose Local map to walk to a landmark or the Building guide to find a service.']);
 }
}
let waitingForLyraStarter=false;
function completeLyraStarter(){
 if(previewMode||scene!=='lab'||progress.stage!==0||progress.lead!==null)return false;
 const info=chartHost.details();
 if(!info?.starterClaimed)return false;
 // This legacy checkpoint records Tide joining the journey. The host owns the
 // actual First Hunt receipt, travelling companion and battle squad.
 progress.stage=1;progress.lead='Tideclaw';remember();
 resetFollowers();
 const name=info.starterName||'',radiant=info.starterRadiant===true;
 function found(){
  openPanel('found',{owned:!!name,name,radiant});
  sayLive(name?(name==='Tideclaw'?'Tide waves to your own Tideclaw. ':'Tide sneaks out after you. ')+'Your first partner is '+(radiant?'Radiant ':'')+name+'. Press 1 to scan another barcode or Enter to continue to Riven.':'Tide sneaks out after you. Your team is ready. Your existing collection is unchanged.');
 }
 if(!name||!globalThis.window?.FirstSignal?.play('answer',found))found();
 return true
}
function scanAfterStarter(){
 if(previewMode||scene!=='lab'||progress.stage!==1||modal?.type!=='found'||!modal.owned||chartHost.paused)return;
 // Leave the card in place while the regular scanner is open. An item,
 // a monster and a cancelled scan all return to the same story checkpoint.
 const card=modal,info=chartHost.details();
 card.scanUnavailable=!info?.starterClaimed||info.firstHunt||!chartHost.visit('scanner');
 if(card.scanUnavailable)sayLive('Scanner unavailable. Try again or continue to Riven.')
}
function acceptStarter(){
 if(previewMode||scene!=='lab'||progress.stage!==0||progress.lead!==null)return;
 if(completeLyraStarter())return;
 if(!chartHost.details()?.firstHunt){toast('Your starter cannot be saved yet. Check Save & Recovery.');return}
 waitingForLyraStarter=true;
 if(!chartHost.visit('starter')){waitingForLyraStarter=false;toast('Could not open First Hunt. Speak to Dr. Lyra to try again.')}
}
function resumeLyraStarter(){
 if(!waitingForLyraStarter)return;
 waitingForLyraStarter=false;
 if(!completeLyraStarter())toast('Speak to Dr. Lyra when you’re ready to scan your starter.')
}
function scanPanel(index){if(Number.isInteger(index)&&towers[index])openPanel('scan',{index,started:null})}
function scanNow(){
 if(modal.started==null){modal.started=now;window.FieldCues?.action('scan',towers[modal.index])}
}
function settleScan(i){
 closePanel();
 if(!Number.isInteger(i)||!towers[i]||progress.stage!==2||progress.lit.includes(i))return;
 // The player can visit the three relays in any order, including on an old save.
 const puzzle=progress.lit.length===0?0:progress.lit.length===2?1:null;
 if(!previewMode&&puzzle!==null&&!harbourPuzzles.done(puzzle))return harbourPuzzles.open(puzzle,()=>restoreRelay(i));
 restoreRelay(i)
}
function restoreRelay(i){
 if(progress.stage!==2||progress.lit.includes(i))return;
 progress.lit.push(i);
 window.FieldCues?.pulse(towers[i].x,towers[i].y);
 if(progress.lit.length===3)progress.stage=3;
 remember();
 if(progress.stage===3&&quay.burning()&&globalThis.window?.FirstSignal?.play('call',()=>go('escapee',true)))return;
 if(progress.stage===3&&quay.burning())return talk('marina',['The last relay picked up a distress call! Cindercub is loose on Sunwake Quay. The ropes are on fire and the museum is cut off.'],'Cross to the quay',()=>{closePanel();walkTo(loc(56,21))});
 toast(progress.stage===3?(progress.field?.cleared.includes(0)?'All three signals found! Visit Keeper Marina.':'Stop the escape before the ferry leaves.'):'Relay restored · '+progress.lit.length+' of 3')
}
// Previews only request isolated practice. Never fall through to a rewarded
// battle if a previous version of the host does not provide practice.
function useHostArena(){return typeof (previewMode?chartHost.practice:chartHost.battle)==='function'}
let arenaReturnAt=null;
function storyEncounter(id,finish){
 if(!previewMode&&typeof towns!=='undefined'&&!towns.beforeBattle())return;
 const from=modal,journey=progress,preview=previewMode;
 let done=false;
 const settle=(won,tideCalled=false)=>{
  if(done||modal!==from||progress!==journey||previewMode!==preview)return;
  done=true;
  // Save the story outcome now, even if the user closes the victory screen.
  // The parent can keep the frame parked while showing its reward breakdown.
  if(chartHost.paused)arenaReturnAt=now;
  // Record the guest before the original victory handler saves the chapter.
  if(!preview&&won===true&&tideCalled===true){
   try{globalThis.window?.TideCompanion?.record(journey,id)}catch{/* Keep the victory even if its flavour text is unavailable. */}
  }
  finish(won===true);
  if(!preview&&progress===journey&&typeof won==='boolean')window.FieldCues?.respond(won?'win':'loss')
 };
 try{if((preview?chartHost.practice(id,settle):chartHost.battle(id,settle))||done)return}
 catch(error){console.warn('Could not open the story battle',error)}
 done=true;
 closePanel();
 toast(preview?'Close any open battle and retry.':chartHost.sessionOnly?'Check Save & Recovery before battling.':chartHost.details?.()?.firstHunt?'Collect your First Hunt starter first.':'Check your squad and finish any pending encounter.',4200)
}
function resumeArenaScene(){
 globalThis.window?.FirstSignal?.resume();
 if(arenaReturnAt===null)return;
 // Do not spend a cutscene's running time while reading the result.
 now=performance.now();
 const elapsed=now-arenaReturnAt;
 arenaReturnAt=null;
 if(modal?.started!=null)modal.started+=elapsed;
 if(until)until+=elapsed;
 if(stageFade)stageFade+=elapsed
}
function practiceWithRiven(){
 if(modal||scene!=='arena'||!progress.stage||progress.lead!=='Tideclaw')return;
 if(progress.stage===1&&!previewMode&&!chartHost.details()?.starterClaimed){
  if(!chartHost.details()?.firstHunt){toast('Your starter cannot be saved yet. Check Save & Recovery.');return}
  if(!chartHost.visit('starter'))toast('Could not open First Hunt. Speak to Riven to try again.');
  return
 }
 openPanel('trainingBattle');
 beginTrainingBattle()
}
// Only the settled battle result can advance the checkpoint.
function checkpointRivenVictory(){
 if(modal?.type!=='trainingBattle'||scene!=='arena'||progress.stage!==1)return false;
 progress.stage=2;modal.rivenFirstWin=true;remember();return true
}
function endTrainingBattle(won){
 if(modal?.type!=='trainingBattle'||scene!=='arena')return;
 if(won===true)checkpointRivenVictory();
 const first=modal.rivenFirstWin===true;
 closePanel();stageFade=now;
 if(won===true){
  if(progress.stage===2){
   if(first&&globalThis.window?.FirstSignal?.play('tuned',()=>go(objective().target,true)))return;
   const line=first?'You did it! Your scanner is tuned. Restore the three orange relays around Genesis City.':'Nice work! Follow the gold marker to the next relay.';
   talk('riven',first?[line,'Your team keeps the damage it takes. Visit the Healing Centre in town or open My Scanborn → My team to use a potion.']: [line],'Find the next relay',()=>go(objective().target))
  }else talk('riven',['Good round! I’ll be here whenever you want to train.'],'Finish practice')
 }else toast('Talk to Riven when you’re ready to try again.')
 draw()
}
function startBattle(wild){
 if(!progress.stage||!wanderers().some(o=>o.kind===wild))return;
 if(useHostArena())return storyEncounter('wild:'+wild,won=>{
  if(won)recordSighting(wild,true);
  else {closePanel();toast('Return to '+wild+' to retry or match its signal.')}
 });
 const maxHp=toxicKinds.includes(wild)?84:metalKinds.includes(wild)?84:wild==='Zephyris'?80:frostKinds.includes(wild)?78:sparks.includes(wild)?74:leafKinds.includes(wild)?72:fireSpecies.includes(wild)?66:[56,74,68][species.indexOf(wild)];
 openPanel('battle',{newRecord:!progress.sightings.includes(wild),wild,hero:'Tideclaw',opponent:wild,maxHp,hp:64,enemy:maxHp,signal:20,turn:1,log:wild==='Razorfinn'?'Razorfinn charges! Guard now.':'Start with Strike to build Signal.',until:0,impact:'',result:''});
}
function act(move){
 const b=modal;
 if(!b||b.type!=='battle'||now<b.until||b.result||b.pending)return;
 if(move===2&&b.signal<40)return;
 const charge=bigHit(b),dmg=[12,0,30][move],gain=[20,30,-40][move];
 b.signal=Math.min(100,b.signal+gain);b.enemy=Math.max(0,b.enemy-dmg);
 b.log=[b.hero+' strikes for 12 HP.',b.hero+' braces for the next hit.',book[b.hero].special+' hits for 30 HP!'][move];
 b.until=now+(reduced?140:550);b.impact=move===1?'guard':'enemy';b.pending={charge,guard:move===1};
}
function battleTick(b){
 if(!b.pending||now<b.until)return;
 let {charge,guard}=b.pending;b.pending=null;
 if(b.enemy===0){
  b.result='win';b.impact='';
  b.log=b.newRecord?b.wild+' recorded in the field guide.':'A friendly rematch well fought.';
  if(!progress.sightings.includes(b.wild)){progress.sightings.push(b.wild);remember()}
  return
 }
 const damage=guard?3:charge?28:b.wild==='Coralith'?8:11;b.hp=Math.max(0,b.hp-damage);b.impact='hero';b.turn++;
 b.until=now+(reduced?110:430);
 b.log=b.opponent+' hits for '+damage+'. '+(bigHit(b)?'Big hit coming. Guard!':b.signal>=40?'Try '+book[b.hero].special+'!':'Strike to build Signal.');
 if(!b.hp){b.result='loss';b.log='Guard before a big attack. Try again!'}
}

function bigHit(b){return b.opponent==='Razorfinn'?b.turn%3===1:b.turn%3===2}
;
