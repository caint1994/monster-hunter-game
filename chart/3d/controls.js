
// ── ui.js ──
'use strict';
const ink='#14253d',navy='#1c324d',border='#405c75',gold='#ffcf64',cream='#fff3ce',aqua='#83edda',dim='#b6ccd9';
function box(x,y,w,h,r,col,edge=null,lw=1){
 g.beginPath();g.roundRect(x,y,w,h,Math.min(r,w/2,h/2));g.fillStyle=col;g.fill();
 if(edge){g.lineWidth=lw;g.strokeStyle=edge;g.stroke()}
}
function disk(x,y,rad,col,line=null,lw=1){
 g.beginPath();g.arc(x,y,rad,0,Math.PI*2);g.fillStyle=col;g.fill();if(line){g.lineWidth=lw;g.strokeStyle=line;g.stroke()}
}
function shape(coords,col,stroke=null,lw=1){
 g.beginPath();coords.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill();
 if(stroke){g.strokeStyle=stroke;g.lineWidth=lw;g.stroke()}
}
function text(str,x,y,size=15,color='#fff',align='left',weight=700,max=9999){
 g.font=weight+' '+size+'px -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,"DejaVu Sans",sans-serif';g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.fillText(str,Math.round(x),Math.round(y),max)
}
function dialogueLines(str,w,size){
 g.font='600 '+size+'px -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,"DejaVu Sans",sans-serif';
 let current='';const rows=[];
 for(let word of str.split(' ')){
  const next=current?current+' '+word:word;
  if(current&&g.measureText(next).width>w){rows.push(current);current=word}else current=next
 }
 rows.push(current);return rows
}
function para(str,x,y,w,size=16,color=cream,leading=size*1.38){
 for(const row of dialogueLines(str,w,size)){text(row,x,y,size,color,'left',600,w);y+=leading}
 return y
}
function drawImageFit(id,x,y,w,h,flip=false){
 const pic=typeof id==='string'?images[id]:id;if(!pic||!pic.width)return;
 const s=Math.min(w/pic.width,h/pic.height),a=pic.width*s,b=pic.height*s;
 g.save();g.translate(x+w/2,y+h);if(flip)g.scale(-1,1);g.imageSmoothingEnabled=true;g.drawImage(pic,-a/2,-b,a,b);g.restore()
}
function hit(x,y,w,h,label,fn){buttons.push({x,y,w,h,label,fn})}
function button(x,y,w,h,label,fn,style='gold',indent=0){
 const bg=style==='gold'?gold:style==='sea'?aqua:style==='off'?'#26394e':'#314b65';
 box(x,y+3,w,h,11,'#0b192b');box(x,y,w,h,11,bg,style==='gold'?'#ffe9a0':style==='sea'?'#b7fff0':'#526d82',1.5);
 text(label,x+(w+indent)/2,y+h/2,15,style==='gold'||style==='sea'?ink:style==='off'?'#9aabbb':'white','center',800,w-14-indent);
 if(fn&&style!=='off')hit(x,y,w,h,label,fn)
}
function panel(x,y,w,h){
 box(x,y+5,w,h,19,'#05132d88');box(x,y,w,h,19,ink,'#071526',3);box(x+3,y+3,w-6,h-6,16,navy,border,1.4)
}
function sign(x,y,str,k=0){
 const width=clamp(str.length*7+17,58,132);
 box(x-width/2,y-12,width,24,7,'#132944eb',k?gold:'#e2ebe8b0',1.5);
 text(str,x,y,12,k?gold:'#fff','center',800,width-9);
}
function drawPointer(x,y,top=false){
 const t=reduced?0:Math.sin(now/200)*2;
 y+=t;
 g.save();g.translate(x,y);if(top)g.rotate(Math.PI);
 shape([[-11,-9],[0,-4],[11,-9],[11,-3],[0,6],[-11,-3]],gold,'#603c32',2);
 shape([[-8,-7],[0,-4],[8,-7],[0,-1]],'#fff6bd');g.restore()
}
function worldPoint(x,y){return {x:(x-cameraX)*W/surface.width,y:(y-cameraY)*H/surface.height}}
function cameraFollow(a,b){
 const sw=surface.width,sh=surface.height;
 const axis=(n,c,v)=>Math.round(c>v?clamp(n-v/2,0,c-v):(c-v)/2);
 cameraX=axis(a,world.cv.width,sw);// Leave room above the Seeker for the wings on short screens.
 const lookAhead=(scene==='summit'||scene==='icevault'||scene==='eye'||scene==='foundry'||scene==='sanctum'||scene==='beacon'||scene==='orrery'||scene==='archive'||scene==='crucible')&&sh<300?Math.min(sh*.30,(300-sh)*.85)*clamp((285-b)/68,0,1):0;
 // Frame the whole halo at the pool without putting the Seeker below the controls.
 const hallLook=clamp(249-sh/2,0,sh*.39);
 cameraY=axis(b-((scene==='sourcehall'||scene==='skyvault')?hallLook:lookAhead),world.cv.height,sh);
 if(!outsideMap())cameraY-=Math.round((H<480?22:5)/Z)
}
function drawWorld(){if(City3.draw())return;
 if(world?.departing){petalCrossing(W,H,reduced?4600:Math.max(0,now-(modal?.started??now)));return}
 let k=step?Math.min(1,step.f):0;
 const pos=(a,b)=>({x:px(a.x+(b.x-a.x)*k),y:py(a.y+(b.y-a.y)*k)});
 const p=pos(player,step?.to||player),f=pos(follower,player);
 // Keep the Seeker in view to the left of the open menu.
 const menuOffset=modal?.type==='fieldMenu'?Math.min(surface.width*((H<=570&&W>=470) ? .305 : .215),214/Z):0;
 if(modal?.type==='cutClear')cut.camera(p);
 else if(modal?.type==='fernClear')fern.camera(p);
 else if(modal?.type==='copperClear')copper.camera(p);
 else if(modal?.type==='stepsClear')steps.camera(p);
 else if(modal?.type==='brineFilm')brine.camera(p);
 else cameraFollow(modal?.type==='tideClear'?tidal.rescuePan(p.x):p.x+menuOffset,p.y-9);
 const c=mainLayer,time=reduced?0:now;
 c.fillStyle='#10253c';c.fillRect(0,0,surface.width,surface.height);
 if(!outsideMap()&&region()==='city')quay.backdrop(c);
 if(brineRooms.includes(scene))quay.backdrop(c,coveDoors,maps.cove);
 if(tidalRooms.includes(scene))quay.backdrop(c,tidalDoors,maps.coast);
 if(reefRooms.includes(scene)&&scene!=='moonCave')quay.backdrop(c,moon.doors,chart('reef'));
 c.save();c.translate(-cameraX,-cameraY);c.drawImage(world.cv,0,0);
 const r=pencil(c);
 if(outsideMap()){
  if(scene==='pass'&&progress.ice.decoded)landingPost(c,time);
  if(scene==='reach'&&progress.wind.read)drawShaftSign(c,time);
  if(onRoad())roadDetails(c,time);
  else if(scene==='awakening')drawAwakening(c,time,progress.finale);
  else if(scene==='skyvault')drawSkyVault(c,time);
  else if(scene==='wellspring'){drawWellspring(c,reduced?0:time,progress.origin);springLetters.paint(c,time)}
  else if(scene==='sourcehall')drawSourceHall(c,time);
  else if(inKiln())firstBell.paint(c,time);
  else if(inDeep())quietMinute.paint(c,time);
  else if(scene==='starfall'){drawStarIsles(c,time,progress.star);skyBelow.paint(c,time)}
  else if(scene==='starGallery'){drawSkyGallery(c,time);skyBelow.paint(c,time)}
  else if(scene==='orrery')drawOrrery(c,time);
  else if(scene==='dusk'){drawPortLand(c,time,progress.dusk);lastFerry.paint(c,time)}
  else if(scene==='clockworks'||scene==='nightferry'){drawPortRoom(c,time,progress.dusk);lastFerry.paint(c,time)}
  else if(scene==='beacon')drawBeaconRoom(c,time);
  else if(inFen()){fenDetails(c,time);fenHeart.paint(c,time)}
  else if(inIron()){ironDetails(c,time);ironRail.paint(c,time)}
  else if(inWind()){windDetails(c,time);skyreach.paint(c,time)}
  else if(inSnow())frostlock.paint(c,time);
  else if(onMountain()){stormDetails(c,time);spire.paint(c,time)}
  else if(inWood()){woodDetails(c,time);hollow.paint(c,time)}
  else if(flameMap(scene))fireDetails(c,time);
  else for(let [x,y,phase] of world.surf){
   let a=Math.sin(time/560+phase);
   if(a>.12){r(x+a*2,y,4+Math.round(a*2),1,'#c6ffff');r(x+5+a*2,y-1,2,1,'#88e9ef')}
  }
  if(inFinale()){
   if(lightActive()){
    // If the device loses its WebGL context, keep the crossing visible
    // on the flat map until the 3D renderer resumes.
    const outer=scene==='awakening';
    c.save();
    if(!outer){c.translate(8*16,-20*16);c.rotate(Math.PI/2)}
    for(let y=2;y<21;y++){
     const stop=y>=8&&y<=12;
     for(let x=stop?29:35;x<=37;x++){
      r(x*16,y*16,16,16,'#192542');
      r(x*16+1,y*16+1,15,15,x<35?'#a75957':y<11?'#286082':'#555583');
      if(x===36)r(x*16+6,y*16+6,5,5,y<11?'#7effec':'#ffe7a1');
      if(x===(stop?29:35)||x===37)r(x*16+(x===37?14:0),y*16,2,16,'#f8bd5d')
     }
    }
    if(outer){
     for(let x=29;x<=33;x++)r(x*16,128,16,12,x%2?'#d84858':'#ffedc9');
     r(499,129,10,4,'#fff');r(502,126,4,10,'#fff')
    }
    c.restore()
   }
   lastKnock.paint(c,time)
  }
  if(thirdMap())reefDetails(c,time);else if(scene==='city')drawFerry(c,time);else if(!flameMap(scene)&&!inWood()&&!onMountain()&&!inSnow()&&!inWind()&&!inFinale()&&!inOrigin()&&!inKiln()&&!inDeep()&&!inStar()&&!inDusk()&&!inFen()&&!onRoad()&&!inIron())coastDetail(c,time);
 }
 if(routeTarget){
  let i=0;for(const v of route){let x=px(v.x),y=py(v.y)-2;
   if(i++%2===0){r(x-2,y-2,5,5,'#764530aa');r(x-1,y-1,3,3,'#fff7bf')}
  }
  const x=px(routeTarget.x),y=py(routeTarget.y)-1;
  for(let s of [-1,1])for(let u of [-1,1]){
   r(x+s*6-1,y+u*5-1,3,3,'#cf6d3a');r(x+s*5-2,y+u*5,5,1,'#fffaca');r(x+s*7,y+u*4-2,1,5,'#fffaca')
  }
 }
 if(reefRooms.includes(scene))moonRooms.paint(c,time);
 if(scene==='city')quay.paintLive(c,time);
 if(brineRooms.includes(scene))paintBrineRoom(c,time,scene,progress.rang);
 if(tidalRooms.includes(scene))paintTidalRoom(c,time,scene,!tidal.storm());
 if(scene==='iron'&&progress.iron.home)drawFenStop(c,time);
 if(scene==='fen'&&progress.fen.plant)straitSign(c,time);
 if(progress.fen.plant===scene)drawFenPlant(c,time);
 let actors=beings().map(v=>v.walker?quay.pose(v):({...v,x:px(v.x),y:py(v.y),dir:'down',kind:v.kind==='guide'?'neighbour':v.kind}));
 actors.push(...visibleHerd().map(wildPoint));
 for(const o of localPeople())actors.push({...o,x:px(o.x),y:py(o.y)});
 const lead=progress.stage&&towns.lead();
 if(guideTile&&!previewMode&&progress.stage){
  const target=step?.guideTo||guideTile;
  const guide=lead?pos(guideTile,target):f;
  if(!same(guide,p)&&(!lead||!same(guide,f)))actors.push({...guide,kind:'labGuide',
   dir:lead?target.dir:step?facing(follower,player):follower.dir,
   walk:step&&(!lead||!same(guideTile,target))?1+walkCycle:0})
 }
 if(lead&&!(p.x===f.x&&p.y===f.y))actors.push({...f,partner:true,kind:lead,dir:step?facing(follower,player):follower.dir,walk:step?1+walkCycle:0});
 actors.push({...p,kind:'hero',dir:player.dir,walk:step?1+walkCycle:0});
 for(let d of world.decor)actors.push({...d,x:px(d.x),y:py(d.y),i:towers.findIndex(b=>same(b,d))});
 actors.sort((a,b)=>a.y-b.y);
 for(const a of actors){
  if(a.type==='fountain'){clockFountain(c,a.x,a.y-4,time);continue}
  if(a.type==='beacon'){drawBeacon(c,a.x,a.y,time,progress.lit.includes(a.i));continue}
  if(scene==='cove'&&a.kind==='fisher'&&!progress.rang)brine.mooring(c,a);
  else if(a.kind==='cutBeast')paintCutBeast(c,a.x,a.y,time);
  else if(a.kind==='fernBeast')paintFernBeast(c,a.x,a.y,time);
  else if(a.kind==='copperBeast')paintCopperBeast(c,a.x,a.y,time);
  else if(a.kind==='ghostMask')paintGhostMask(c,a.x,a.y,time);
  else if(a.kind==='stepsBeast')paintStepsBeast(c,a.x,a.y,time);
  else if(a.kind==='pierVolt')pier.voltrix(c,a,time);
  else if(a.local)towns.drawLocal(c,a,time);
  else if(a.partner)towns.creature(c,a,time);
  else actorStamp(c,a,time)
 }
 if(scene==='cove')brine.weather(c,time);
 if(onRoad()&&progress.roads.active===5)drawGhostSnow(c,time,aurora.weather());
 if(scene==='coast')tidal.weather(c,time);
 if(scene==='city'&&!reduced)for(let i=0;i<15;i++){
  const x=(i*167+time/46)%world.cv.width,y=(i*113+time/90+Math.sin(i+time/660)*5)%world.cv.height;
  r(x,y,3,2,'#f9e888');r(x+2,y-1,2,1,'#fff7c6')
 }
 c.restore();g.imageSmoothingEnabled=false;g.drawImage(surface,0,0,W,H);
 if(!modal){
  drawLabels();
  if(!outsideMap()&&region()==='city')quay.roomButtons();
  if(brineRooms.includes(scene))quay.roomButtons('BRINEBELL COVE');
  if(tidalRooms.includes(scene))quay.roomButtons('TIDAL COAST');
  if(reefRooms.includes(scene)&&scene!=='moonCave')moonScenes.interior()
 }
}
function drawLabels(){
 const target=objectFor(objective().target);
 for(let o of objects()){
  let active=target&&same(o,target);
  const pos=o.walker?quay.pose(o):o.type==='wild'?wildPoint(o):{x:px(o.x),y:py(o.y)};
  const at=worldPoint(pos.x,pos.y);
  if(at.x<-20||at.x>W+20||at.y<0||at.y>H+140)continue;
  if(scene==='cove'&&brine.label(o,at,active))continue;
  if(scene==='coast'&&tidal.label(o,at))continue;
  if((scene==='reef'||reefRooms.includes(scene))&&moonScenes.label(o,at,active))continue;
  if(o.vaultSite&&lastKnock.label(o,at,active))continue;
  if(o.letterSite&&springLetters.label(o,at,active))continue;
  if(o.bellSite&&firstBell.label(o,at,active))continue;
  if(o.quietSite&&quietMinute.label(o,at,active))continue;
  if(o.skySite&&skyBelow.label(o,at,active))continue;
  if(o.port&&lastFerry.label(o,at,active))continue;
  if(o.fenHeart&&fenHeart.label(o,at,active))continue;
  if(o.ironRail&&ironRail.label(o,at,active))continue;
  if(o.skyreach&&skyreach.label(o,at,active))continue;
  if(o.frost&&frostlock.label(o,at,active))continue;
  if(o.spire&&spire.label(o,at,active))continue;
  if(o.hollow&&hollow.label(o,at,active))continue;
  if(o.fall&&fall.label(o,at,active))continue;
  if(o.cut&&cut.label(o,at,active))continue;
  if(o.fern&&fern.label(o,at,active))continue;
  if(o.shoal&&mirrorShoals.label(o,at,active))continue;
  if(o.trench&&pearlTrench.label(o,at,active))continue;
  if(o.rift&&cinderfallRift.label(o,at,active))continue;
  if(o.petalWay&&moonpetalWay.label(o,at,active))continue;
  if(o.dawnWay&&dawnAscent.label(o,at,active))continue;
  if(o.strait&&beaconStrait.label(o,at,active))continue;
  if(o.marsh&&lanternMarsh.label(o,at,active))continue;
  if(o.foundry&&foundryRun.label(o,at,active))continue;
  if(o.cloud&&cloudwalk.label(o,at,active))continue;
  if(o.aurora&&aurora.label(o,at,active))continue;
  if(o.copper&&copper.label(o,at,active))continue;
  if(o.steps&&steps.label(o,at,active))continue;
  if(o.pier&&pier.label(o,at,active))continue;
  if(o.type==='treasure'){hit(at.x-22,at.y-28,44,44,'Inspect',()=>walkTo(o,o));continue}
  if(o.local){towns.label(o,at,active);continue}
  if(['site','guardian'].includes(o.type))reefLabel(o,at,active);else if(['wild','gate','bell'].includes(o.type)){paintExtraLabels(o,at,active)}else if(o.type==='building'){
   let y=worldPoint(px(o.x),o.y*T-o.h-7).y;
   if(y>75&&y<H-15&&at.x>34&&at.x<W-34){
    sign(at.x,y,o.name,active);
    hit(at.x-43,y-18,86,36,o.name,()=>walkTo(o,o))
   }
   if(active){const door=worldPoint(px(o.x),o.y*T-3);drawPointer(door.x,door.y-8)}
  }else if(o.type==='person'||o.type==='beacon'){
    let labelY=at.y-(o.type==='person'?29:33)*Z;
    if(active){
     drawPointer(at.x,labelY-2);
     if(labelY>106)sign(at.x,labelY-29,o.type==='person'?names[o.kind]:o.name,1);
     hit(at.x-44,labelY-44,88,60,'Approach',()=>walkTo(o,o))
    }else if(o.kind==='labGuide'&&labelY>58){
     const x=at.x+(o.x>7?12:-12);
     sign(x,labelY-5,o.name);
     hit(x-29,labelY-24,58,40,o.name,()=>walkTo(o,o))
    }else if(o.type==='person'&&labelY>58){
     box(at.x-11,labelY-11,22,15,6,'#fffbe3',ink,1.4);
     for(let j=-1;j<=1;j++)disk(at.x+j*4,labelY-4,1.35,ink);
     hit(at.x-16,labelY-16,32,30,'Talk',()=>walkTo(o,o))
    }
  }else if(o.type==='exit'){
    if(active)drawPointer(at.x,at.y-6);else text('▼',at.x,at.y-5,14,cream,'center')
  }
 }
}
function icon(x,y,kind){
 box(x-22,y-20,44,44,13,'#0b1936a6');box(x-22,y-22,44,44,13,ink,border,2);
 if(kind==='map'){
  for(let i=0;i<3;i++){
   let u=x-12+8*i,s=i%2?-1:1;
   shape([[u,y-9-2*s],[u+8,y-9+2*s],[u+8,y+9+2*s],[u,y+9-2*s]],i===1?'#7abeb1':'#b0f2ce')
  }
  disk(x+4,y-4,5,'#db6040');disk(x+4,y-4,2,cream)
 } else{
  for(let i=-1;i<=1;i++)box(x-10,y+5*i-7,20,2.6,1,cream);
  text('MENU',x,y+10,9.5,aqua,'center',900,34)
 }
 hit(x-23,y-23,46,46,kind,()=>kind==='map'?openAtlas():openSeekerMenu())
}
function openSeekerMenu(){
 if(chartHost.storyFirst)fieldMenu.open();else openPanel('menu')
}
function controls(){if(City3.hud())return;
 const sx=W<355?9:14,sy=H<480?8:14,wide=W>=650;
 const obj=objective(),ww=Math.min(W-121,wide?244:215);
 box(sx,sy+3,ww,57,14,'#07183080');box(sx,sy,ww,57,14,'#12243bf5','#546e80',1.6);
 let lx=sx+14,ly=sy+17;
 text(scene==='city'&&player.x>=46?'Sunwake Quay':areaNames[scene],lx,ly,wide?18:16,cream,'left',800,ww-30);
 let ax=lx+4,ay=sy+39;
 shape([[ax-5,ay],[ax,ay-6],[ax+5,ay],[ax,ay+6]],gold);disk(ax,ay,2,'#ad633e');
 text(obj.title,lx+17,ay,wide?14:13,aqua,'left',700,ww-54);
 text('›',sx+ww-13,ay-1,19,gold,'center');
 hit(sx,sy,ww,57,'Quest',()=>go(obj.target));
 icon(W-sx-75,sy+22,'map');icon(W-sx-22,sy+22,'menu');
 const atPier=onRoad()&&progress.roads.active===0,atSteps=onRoad()&&progress.roads.active===1,atCut=onRoad()&&progress.roads.active===2,atFern=onRoad()&&progress.roads.active===3,atCopper=onRoad()&&progress.roads.active===4,atAurora=onRoad()&&progress.roads.active===5,atCloud=onRoad()&&progress.roads.active===6,atRun=onRoad()&&progress.roads.active===7,atMarsh=onRoad()&&progress.roads.active===8,atStrait=onRoad()&&progress.roads.active===9,atShoals=onRoad()&&progress.roads.active===10,atTrench=onRoad()&&progress.roads.active===11,atRift=onRoad()&&progress.roads.active===12,atPetal=onRoad()&&progress.roads.active===13,atDawn=onRoad()&&progress.roads.active===14;
 if(inFinale()||inOrigin()||inKiln()||inDeep()||inStar()||inDusk()||inFen()||inIron()||inWind()||inSnow()||onMountain()||inWood()||flameMap(scene)||region()==='reef'||scene==='coast'||scene==='cove'||atPier||atSteps||atCut||atFern||atCopper||atAurora||atCloud||atRun||atMarsh||atStrait||atShoals||atTrench||atRift||atPetal||atDawn||scene==='city'&&H>=585&&!previewMode){
  const x=W-sx-105,label=inFinale()?(scene==='awakening'?'Citadel map':'Vault map'):inOrigin()?'Spring map':inKiln()?'Bell map':inDeep()?'Dive map':inStar()?'Isles map':inDusk()?'Port map':inFen()?'Fen map':inIron()?'Rail map':inWind()?'Flight map':inSnow()?'Frost map':onMountain()?'Storm map':inWood()?'Forest map':flameMap(scene)?'Crater map':region()==='reef'?'Reef map':scene==='cove'?'Cove map':scene==='coast'?'Coast map':atPier?'Pier map':atSteps?'Steps map':atCut?'Cut map':atFern?'Fern map':atCopper?'Rail map':atAurora?'Spine map':atCloud?'Sky map':atRun?'Run map':atMarsh?'Marsh map':atStrait?'Strait map':atShoals?'Shoals map':atTrench?'Trench map':atRift?'Rift map':atPetal?'Petal map':atDawn?'Dawn map':'City map';
  box(x,sy+55,105,34,9,ink,'#72b4bb',1.5);
  text(label,x+43,sy+72,13,cream,'center',800);
  text('›',x+90,sy+71,19,gold,'center');
  hit(x,sy+50,105,44,label,()=>openPanel('map'))
 }
 const pad=padInfo(),{x,y,r}=pad;
 disk(x,y,r+2,'#101d3480','#ffffffbb',1.2);disk(x,y,r-4,'#13243e90','#11274188');
 for(const [dir,[dx,dy]] of Object.entries(dirs)){
  g.save();g.translate(x,y);g.rotate(Math.atan2(dy,dx));let n=r*.62;
  shape([[n-5,-8],[n+5,0],[n-5,8]],dir===padDir||pressed.at(-1)===dir?gold:'#fffbe9');g.restore()
 }
 disk(x,y,r*.30,'#17334dd1','#aad1ccaa',1.5);
 const a=actionInfo();
 disk(a.x,a.y+3,a.r+3,'#14253eca');disk(a.x,a.y,a.r+2,'#f5f7dd','#10243c',2);disk(a.x,a.y,a.r,nearObject()?gold:aqua,'#2b5562',2);
 text('A',a.x,a.y,Math.round(a.r*.83),ink,'center',900);
 const desc=nearObject()?.action||(!outsideMap()&&player.y===10&&player.dir==='up'?'Talk':'Guide');
 sign(a.x,a.y+a.r+14,desc);
 let msg=now<until?notice:!hasMoved&&scene==='city'?(wide?'Tap to walk   ·   WASD   ·   E to interact':'Tap a path to walk'):route.length>0?'Walking…':'';
 if(!msg)towns.hud();
 if(msg){
  const width=Math.min(W-22,msg.length*7+34),center=width>W-4*r-58;
  const foot=worldPoint(px(player.x),py(player.y)).y;
  const by=center?H-2*r-56:H-40;
  const banner=(inFinale()||inOrigin()||inKiln()||inDeep())&&Math.abs(foot-by)<35+Z*22?Math.max(96,by-92):by;
  box(W/2-width/2,banner-16,width,32,11,'#10263ced','#9ab8bb',1);
  text(msg,W/2,banner,13.5,cream,'center',700,width-16);
 }
}
function padInfo(){let r=H<450?41:W<360?46:54;return {r,x:r+20,y:H-r-22}}
function actionInfo(){let r=H<450?27:W<360?30:34;return {r,x:W-r-28,y:H-r-47}}
function selectAt(x,y){if(City3.active())return City3.select(x,y);
 let u=x*surface.width/W+cameraX,v=y*surface.height/H+cameraY;
 let picked=objects().find(o=>o.type==='person'&&(o.walker?quay.tapped(o,u,v):Math.abs(px(o.x)-u)<13&&v>=py(o.y)-30&&v<=py(o.y)+4));
 if(!picked)picked=objects().find(o=>{
  if(o.type==='treasure')return false;
  if(o.type==='wild'){
   const a=wildPoint(o);return Math.abs(a.x-u)<=16&&v>=a.y-31&&v<=a.y+4
  }
  if(o.type==='site'||o.type==='guardian')return Math.abs(px(o.x)-u)<o.w/2&&v>=py(o.y)-o.h-10&&v<py(o.y)+6;
  if(o.type==='bell')return Math.abs(px(o.x)-u)<=32&&v>=o.y*T-104&&v<o.y*T+12;
  if(o.type==='building')return Math.abs(px(o.x)-u)<=o.w/2&&v>=o.y*T-o.h&&v<o.y*T+12;
  const d=o.type==='fountain'?23:11;
  return Math.abs(px(o.x)-u)<d&&v>=py(o.y)-(o.type==='exit'?15:37)&&v<=py(o.y)+5;
 });
 if(picked)walkTo(picked,picked);
 else walkTo(loc(Math.floor(u/16),Math.floor(v/16)));
}


function closeButton(x,y,fn=closePanel){
 disk(x,y,17,'#2c445d','#55758a',1);text('×',x,y,24,cream,'center',500);hit(x-22,y-22,44,44,'Close',fn)
}
// Reserve space below the last line, even at the breakpoint between phone and tablet.
function dialogueLayout(line,width,height){
 let size=width<370?15:17;
 for(;;size--){
  const rows=dialogueLines(line,width-38,size),leading=size+4;
  const h=Math.max(width<420?229:208,143+(rows.length-1)*leading);
  if(h<=height-17||size<=13)return {rows,size,leading,h}
 }
}
function dialogue(d){
 const width=Math.min(570,W-22),x=(W-width)/2,small=H<440;
 const {rows,size,leading,h}=dialogueLayout(d.lines[d.i],width,H);
 const guide=d.guidePage===d.i;
 const y=H-h-(small?9:24),portrait=guide?lyraPortrait():images[portraitKey(d.who)];
 // Tide appears on his own illustrated page, even in a framed conversation.
 if(guide)window.Cinema7?.endTalk();
 const framed=!guide&&window.Cinema7?.talk(d.who,d.lines[d.i],y);
 if(!framed&&window.Cinema7&&City3.active())drawWorld();
 if(!framed&&portrait)drawImageFit(portrait,x+6,Math.max(2,y-202),Math.min(width*.5,179),Math.min(208,y+4));
 panel(x,y,width,h);
 const head=guide?'Tide':names[d.who]||'Seeker';
 const coastalSkin=cafeCast.find(o=>o.kind===d.who)?.skin||typeof aurora!=='undefined'&&aurora.portraits[d.who]||typeof spire!=='undefined'&&spire.portraits[d.who]||typeof copper!=='undefined'&&copper.portraits[d.who]||typeof hollow!=='undefined'&&hollow.portraits[d.who]||typeof fern!=='undefined'&&fern.portraits[d.who]||typeof fall!=='undefined'&&fall.portraits[d.who]||typeof cut!=='undefined'&&cut.portraits[d.who]||typeof moon!=='undefined'&&moon.portraits[d.who]||typeof steps!=='undefined'&&steps.portraits[d.who]||typeof brine!=='undefined'&&brine.portraits[d.who]||typeof tidal!=='undefined'&&tidal.portraits[d.who];
 const badge=coastalSkin||['iona','anvil','sora','merchant','eira','pippa','juno','finch'].includes(d.who);
 if(guide){
  disk(x+36,y+28,20,'#14273f',gold,1.7);
  drawImageFit(portrait,x+21,y+12,30,32)
 }else if(badge){
  disk(x+36,y+28,20,'#14273f',gold,1.7);
  g.save();g.beginPath();g.arc(x+36,y+28,19,0,2*Math.PI);g.clip();
  g.translate(x+36,y+28);g.scale(2,2);drawActor(g,coastalSkin||(d.who==='finch'?'sailor':d.who),0,17,'down',0,reduced?0:now);g.restore()
 }
 text(head,x+(guide||badge?65:19),y+28,19,gold,'left',800,width-(guide||badge?165:118));text((d.i+1)+' / '+d.lines.length,x+width-64,y+28,13,dim,'right');
 closeButton(x+width-30,y+27);
 rows.forEach((row,i)=>text(row,x+19,y+62+i*leading,size,'#f6f7eb','left',600,width-38));
 button(x+14,y+h-61,width-28,45,d.i+1<d.lines.length?'Next  ›':d.action,advance);
}
function centered(w,h){
 let width=Math.min(w,W-20),height=Math.min(h,H-18),x=(W-width)/2,y=(H-height)/2;
 panel(x,y,width,height);
 return {x,y,w:width,h:height,cx:W/2,b:y+height}
}
function scanScreen(d){
 let {x,y,w,h,cx,b}=centered(398,364),started=d.started!==null;
 text('RIFT SCANNER',x+20,y+26,12,aqua);
 if(!started)closeButton(x+w-28,y+26);
 text(towers[d.index].name,cx,y+58,23,cream,'center',800);
 let cy=y+.45*h,rw=Math.min(w-54,265),rh=Math.min(h*.34,120);
 box(cx-rw/2-6,cy-rh/2-6,rw+12,rh+12,12,'#0d2036',aqua,2);
 box(cx-rw/2,cy-rh/2,rw,rh,7,'#f7f4df');
 g.fillStyle=ink;let seed=prng(d.index+78);
 for(let i=13;i<rw-16;){let k=1+Math.floor(seed()*4);g.fillRect(cx-rw/2+i,cy-rh/2+10,k,rh-34);i+=k+Math.floor(seed()*4)+1}
 text('CITY RELAY  ·  0'+(d.index+1),cx,cy+rh/2-13,12,ink,'center',800);
 if(started){
  let f=clamp((now-d.started)/820,0,1),v=cy-rh/2+rh*f;
  if(!reduced){box(cx-rw/2,v-8,rw,16,5,'#3fe9d26e');box(cx-rw/2,v-1,rw,3,1,'#138a81')}
 }
 text('Signal found · Tap below to reconnect',cx,b-88,14,dim,'center',600,w-26);
 button(x+16,b-64,w-32,46,started?'Reading signal…':'Restore signal',scanNow,started?'off':'gold')
}
function celebrate(found){
 const short=H<440;
 const starter=found&&modal.owned,choice=starter&&!previewMode;
 const landscape=choice&&short&&W>=520;
 let {x,y,w,h,cx,b}=centered(landscape?680:430,choice?532:found?476:412);
 // On a short phone keep the portrait beside the choices at full size.
 const artX=x,artW=landscape?Math.floor(w*.42):w,artCenter=x+artW/2;
 if(landscape){
  x+=artW;w-=artW;cx=x+w/2;
  const inset=Math.max(0,(h-268)/2);
  y+=inset;b-=inset
 }
 text(starter?'YOUR FIRST HUNT':found?'GENESIS LAB':'CHAPTER COMPLETE',cx,y+28,13,aqua,'center',800);
 text(starter?(modal.radiant?'Radiant ':'')+modal.name:found?'Team ready':'The First Signal',cx,y+59,short?22:28,starter&&modal.radiant?gold:cream,'center',900,w-24);
 const ah=landscape?Math.min(h-50,artW-42):h-(choice?(short?238:266):short?187:211);
 const ay=landscape?(H-ah)/2:y+78;
 if(ah>10){
  const rad=Math.min((artW-25)/2,ah*.54);
  disk(artCenter,ay+ah*.5,rad,'#27465f');disk(artCenter,ay+ah*.5,rad*.85,'#326174');
  if(found)drawImageFit(starter?towns.portrait(modal.name,modal.radiant):'lyra',artX+14,ay,artW-28,ah);
  else drawImageFit('marina',x+18,ay,w-36,ah);
  for(let i=0;i<9;i++){
   let a=i*.698+now*(reduced?0:.00013),m=rad*(1.06+i%3*.07);
   let u=artCenter+Math.cos(a)*m,v=ay+ah*.5+Math.sin(a)*m;
   if(v<ay||v>ay+ah)continue;
   box(u-4,v-1,8,2,0,gold);box(u-1,v-4,2,8,0,gold)
  }
 }
 if(choice){
  if(!short||landscape&&h>=268)text('Your first partner',cx,b-156,16,aqua,'center',800,w-24);
  text(modal.scanUnavailable?'Scanner unavailable. Try again later.':modal.name==='Tideclaw'?'Tide waves to your own Tideclaw.':'A gold scarf slips out after you.',cx,b-135,14,cream,'center',600,w-26);
  button(x+14,b-116,w-28,46,'Scan another barcode',scanAfterStarter,'sea');
  button(x+14,b-61,w-28,46,'Continue to Riven',()=>go('arena'));
  return
 }
 text(starter?'Your first partner':found?'Choose a lead in My Scanborn':'3 / 3 relays restored',cx,b-99,16,aqua,'center',800,w-22);
 text(starter?'Scan real barcodes to meet more Scanborn.':found?'Your existing collection is unchanged.':'Sunwake Pier awaits on Route 01.',cx,b-78,14,cream,'center',600,w-22);
 if(found)button(x+13,b-60,w-26,43,'Walk to Riven’s arena',()=>go('arena'));
 else{
  button(x+13,b-60,(w-34)*.53,43,'Sunwake Pier',()=>takeRoad(0));
  button(x+21+(w-34)*.53,b-60,(w-34)*.47,43,'Keep exploring',closePanel,'subtle');
 }
}
function battlePanel(bat){
 const short=H<500;let {x,y,w,h,cx,b}=centered(660,short?H-14:clamp(W*.59+280,455,600));
 const L=x+14,R=x+w-14,S=w-28;
 const toxic=inFen(),metal=inIron(),wind=inWind(),cold=frostKinds.includes(bat.wild),sky=sparks.includes(bat.wild),pyro=fireSpecies.includes(bat.wild),green=leafKinds.includes(bat.wild);
 text(toxic?'Glassfen encounter':metal?'Ironveil encounter':wind?'Skyreach encounter':cold?'Frostlock encounter':sky?'Stormspire encounter':green?'Forest encounter':pyro?'Emberfall encounter':'Coastal encounter',L,y+24,short?16:20,cream);
 if(w>=375)text('TURN '+bat.turn,R-50,y+24,12,dim,'right');
 closeButton(R-13,y+24);
 const top=y+48,height=h-(short?148:202),bottom=top+height;
 g.save();g.beginPath();g.roundRect(L,top,S,height,12);g.clip();
 const bg=g.createLinearGradient(0,top,0,bottom);
 bg.addColorStop(0,'#75c6cc');bg.addColorStop(.55,'#b4e4d7');bg.addColorStop(.56,'#61ac7c');bg.addColorStop(1,'#bdd880');g.fillStyle=bg;g.fillRect(L,top,S,height);
 const base=top+height*.55,rand=prng(88);
 // A coast skyline through the open roof, stepped on a 3px grid.
 function rect(u,v,r,hue,c){g.fillStyle=c;g.fillRect(Math.round(u),Math.round(v),r,hue)}
 if(height>212){
  const sx=cx+.23*S,sy=top+54+(height*.54-54)*.42;
  disk(sx,sy,20,'#fffac975');disk(sx,sy,15,'#fff7c8');
  for(let i=0;i<4;i++){
   let l=L+S*(.04+i*.267),v=top+58+(height*.54-55)*(.17+(i%2)*.21);
   for(let j=0;j<6;j++){
    let hh=3+3*Math.floor(rand()*3);
    rect(l+j*7,v-hh,9,hh,'#f4fff4');rect(l+j*7,v,9,3,'#d0f2ec');
   }
  }
 }
 for(let z=0;z<2;z++)for(let i=0;i<=S;i+=4){
  const ht=4+Math.max(0,Math.floor((Math.sin(i/38+z*4)+Math.sin(i/17+z)+2)*(1-z*.37)*(height-115)/70))*3;
  rect(L+i,base-ht,4,ht+2,z?'#6eb3a4':'#90c8ba')
 }
 for(let i=-1;i<=30;i++){
  const bx=L+i*S/29,h1=5+Math.round(rand()*3)*3;
  rect(bx-6,base-h1,S/29+9,h1+4,'#387369');
  rect(bx-3,base-h1-3,S/29+3,6,'#528962');
  rect(bx-2,base-h1-3,S/29,3,'#91c972')
 }
 rect(L,base+2,S,4,'#9cc875');rect(L,base+6,S,2,'#e0e99d');
 for(let i=0;i<110;i++)box(L+rand()*S,base+12+height*.39*rand(),2+rand()*6,2,0,i%5?'#477b675e':'#f8f5b799');
 g.beginPath();g.ellipse(cx,bottom-height*.074,S*.24,height*.086,0,0,Math.PI*2);g.strokeStyle='#fff5ba96';g.lineWidth=3;g.stroke();
 if(toxic)drawFenArena(g,L,top,S,height,reduced?0:now);
 else if(metal)drawIronArena(g,L,top,S,height,reduced?0:now);
 else if(wind)drawWindArena(g,L,top,S,height,reduced?0:now);
 else if(cold)drawPolar(g,L,top,S,height,reduced?0:now);
 else if(sky)drawSky(g,L,top,S,height,reduced?0:now);
 else if(green)drawGrove(g,L,top,S,height,reduced?0:now);
 else if(pyro)drawLavaArena(g,L,top,S,height,reduced?0:now);
 else{
  rect(L,base,S,height*.47,'#ebc77e');rect(L,base,S,height*.17,'#319ec6');rect(L,base+height*.13,S,height*.066,'#73dbd5');rect(L,base+height*.195,S,3,'#fff8d7');
  for(let i=0;i<120;i++)rect(L+rand()*S,base+rand()*height*.42,rand()*6+1,1,i%2?'#ffebbb80':'#fff6ce');
 }
 for(const side of [0,1]){
  const u=L+S*(side?.756:.244),v=bottom-10;
  g.fillStyle=metal?'#201931a4':wind?'#1e32548f':cold?'#15407498':sky?'#10142caa':green?'#18383d':pyro?'#341e37':'#b58660';g.beginPath();g.ellipse(u,v-2,S*.205,Math.min(height*.046,11),0,0,Math.PI*2);g.fill();
  let hurt=bat.impact===(side?'enemy':'hero')&&now<bat.until;
  const phase=clamp((bat.until-now)/(side?430:550),0,1);
  const moveIn=bat.impact===(side?'hero':'enemy')&&now<bat.until;
  const offset=reduced?0:hurt?Math.sin(now/28)*3:moveIn?Math.sin(phase*Math.PI)*S*(side?-.034:.034):0;
  if((side?bat.enemy:bat.hp)!==0 || now<bat.until)drawImageFit(side?bat.opponent:bat.hero,u-S*.24+offset,top+52,S*.48,height-59,!side);
  else text('KO',u,top+height*.63,26,ink,'center',900);
  if(side===0 && bat.impact==='guard' && now<bat.until){
   const xx=u+S*.14,yy=v-Math.min(S*.18,(height-50)*.48),rr=Math.min(S*.066,26);
   shape([[xx-rr,yy-rr],[xx,yy-1.34*rr],[xx+rr,yy-rr],[xx+.9*rr,yy+.42*rr],[xx,yy+rr*1.25],[xx-.9*rr,yy+.42*rr]],'#40bdbbd9','#e7fff6',2);
   shape([[xx-rr*.53,yy-.26*rr],[xx,yy-rr*.83],[xx+rr*.53,yy-.26*rr],[xx,yy+rr*.62]],'#f4ffdc');
  }
  const bx=L+side*S/2+5,bw=S/2-10,hp=side?bat.enemy:bat.hp;
  box(bx,top+6,bw,45,8,'#13273bec');
  text(side?bat.opponent:bat.hero,bx+8,top+20,14,cream,'left',800,bw-48);
  text(hp,bx+bw-8,top+20,13,'white','right');
  box(bx+8,top+33,bw-16,7,3,ink);if(hp)box(bx+8,top+33,(bw-16)*hp/(side?bat.maxHp:64),7,3,hp<16?'#ff846a':aqua);
 }
 g.restore();
 if(bat.result){
  text(bat.result==='win'?'Victory!':'Try again',cx,b-(short?75:115),short?19:25,gold,'center',900);
  text(bat.log,cx,b-(short?55:85),14,cream,'center',600,S);
  button(L,b-(short?43:65),S,short?34:48,bat.result==='loss'?'Retry battle':'View sighting',()=>bat.result==='loss'?startBattle(bat.wild):openPanel('bond',{kind:bat.wild,added:bat.newRecord}));
  return
 }
 const ty=bottom+(short?14:21),lock=Boolean(bat.pending)||now<bat.until;
 text('Signal '+bat.signal+'/100',L,ty,14,aqua);
 text(bigHit(bat)?'Big hit incoming!':'Wild battle',R,ty,13,bigHit(bat)?gold:dim,'right');
 text(bat.log,cx,ty+(short?19:28),14,cream,'center',600,S);
 const recommended=bigHit(bat)?1:bat.signal>=40?2:0;
 const tw=(S-12)/3;
 ['Strike','Guard',book[bat.hero].special].forEach((s,i)=>{
  const disabled=lock||(i===2&&bat.signal<40),hint=i===recommended&&!disabled;
  const bx=L+(tw+6)*i,by=b-(short?51:78),bh=short?41:62;
  box(bx,by,tw,bh,10,hint?gold:disabled?'#273c50':'#365573',hint?'#ffe59a':border,1.5);
  text(s,bx+tw/2,by+bh*.33,14,hint?ink:disabled?dim:cream,'center',800,tw-9);
  text(['+20','+30','−40'][i]+' Signal',bx+tw/2,by+bh*.72,12,hint?ink:disabled?dim:aqua,'center',600,tw-7);
  hit(bx,by,tw,bh,s,disabled?()=>{}:()=>act(i))
 })
}
function dockStrait(){
 if(modal?.type!=='straitSail')return;
 if(modal.east)return takeRoad(9,false,true);
 arrivePort(false);remember(true);toast('Glassfen  ·  Strait landing')
}
function straitVoyage(d){
 const k=reduced?1:clamp((now-d.started)/6500,0,1);
 if(!City3.straitRide?.(k,d.east))drawStraitCard(g,0,0,W,H,reduced?0:now-d.started,'arrival',d);
 fenTravelBand(d.east?'Beacon Strait':'Glassfen','ROUTE 10   /   FERRY',k,'Arrive',dockStrait)
}
function nextShoals(){
 if(!inDusk()||!progress.dusk.done)return;
 if(scene==='nightferry')enterRegion('dusk',84,18,'down');
 if(scene==='dusk')takeRoad(10)
}
function dockShoals(){
 if(modal?.type!=='shoalsSail')return;
 if(modal.east)return takeRoad(10,false,true);
 starDeparture(false);remember(true)
}
function shoalsVoyage(d){
 const k=reduced?1:clamp((now-d.started)/6400,0,1);
 if(!City3.shoalsRide?.(k,d.east))drawShoalCard(g,0,0,W,H,reduced?0:now-d.started,'chart',d);
 fenTravelBand(d.east?'Mirror Shoals':'Duskport','ROUTE 11   /   MIDNIGHT FERRY',k,'Arrive',dockShoals)
}
function beginAscent(){
 if(!roadOpen(14))return;
 if(scene==='sourcehall')return guideSpring(beginAscent);
 if(atLodge())return shoreWalk('lodgeEast');
 if(scene==='wellspring'&&progress.field.cleared.includes(14))return go('ascentGate');
 takeRoad(14)
}
function beginPetal(){
 if(!roadOpen(13))return;
 if(inKiln()&&scene!=='emberdeep')enterRegion('emberdeep',80,17,'down');
 if(scene==='emberdeep'&&progress.field.cleared.includes(13))return go('petalGate');
 takeRoad(13)
}
function beginRift(){
 if(!roadOpen(12))return;
 if(inDeep()&&scene!=='undersea')enterRegion('undersea',60,18,'down');
 if(scene==='undersea'&&progress.field.cleared.includes(12))return go('riftLine');
 takeRoad(12)
}
function beginTrench(){
 if(!roadOpen(11))return;
 if(inStar()&&scene!=='starfall')enterRegion('starfall',67,17,'down');
 if(scene==='starfall'&&progress.field.cleared.includes(11))return go('trenchPier');
 takeRoad(11)
}
function finishDive(){
 if(modal?.type!=='trenchDive')return;
 if(modal.down)return takeRoad(11,false,true);
 enterRegion('starfall',88,47,'down');toast('Starfall Isles  ·  East pier')
}
function trenchDescent(d){
 const k=reduced?1:clamp((now-d.started)/6400,0,1),bell=progress.star.reply==='map';
 if(!City3.trenchDive?.(k,d.down,bell))drawTrenchCard(g,0,0,W,H,reduced?0:now-d.started,'arrival',{bell});
 fenTravelBand(d.down?'Pearl Trench':'Starfall Isles',bell?'ROUTE 12   /   DIVING BELL':'ROUTE 12   /   SERVICE POD',k,d.down?'Dive':'Surface',finishDive)
}
function endDawn(){
 if(modal?.type!=='dawnArrival')return;
 closePanel();City3.isleLanding?.();toast('Chapter 12  ·  The Sky Below')
}
function overlay(d){
 g.fillStyle=(['ebb','bridge','sprout','panorama','reboot','rod','skyEnd'].includes(d.type)||['fallCard','hollowCard','spireCard'].includes(d.type)&&d.page==='boss'||['fernCard','copperCard'].includes(d.type)&&d.page==='alert'||d.type==='ghostCard'||d.type==='flightCard'||['ironCard','lineWon','wheel','brassKey'].includes(d.type)||['heartCard','lilyRide','springWon','capSong','seed'].includes(d.type)||['dawnArrival','starGlide','islesCard'].includes(d.type)||d.type==='portCard'||d.type==='portHop'||['quietCard','deepArrival','timeJump','clockArrival','glassRide','resonance'].includes(d.type)||d.type==='quench'&&d.solved||['bellCard','kilnArrival','bellRide14','kilnIntro','bellWake','kilnEcho'].includes(d.type)||['originIntro','moonWay','moonBridge','threeKnocks','awakenGate','springRide'].includes(d.type)||d.type==='letterCard'&&!d.replay&&['puzzle','rest','entry'].includes(d.page)||['citadelArrival','openingFilm','dawnFilm','citadelGlide'].includes(d.type)||d.type==='starLock'&&d.solved||d.type==='knockCard'&&!d.replay&&['memory','puzzle'].includes(d.page)||d.type==='dawnCard'&&!d.replay&&!d.rival&&!['regroup','find'].includes(d.page)||d.type==='ascentGlide'||d.type==='petalCard'&&!d.replay&&!d.rival&&!['regroup','find'].includes(d.page)||d.type==='petalRide'||d.type==='riftCard'||d.type==='railRide13'||d.type==='trenchCard'||d.type==='tubeRide'||d.type==='shoalCard'||d.type==='starPath'||d.type==='runCard'||d.type==='straitCard'||d.type==='lifeRide'||d.type==='marshCard'||d.type==='marshSkiff'||d.type==='runCart'||['skyCard','rotor','horizon','glider'].includes(d.type)||['frostCard','chime','cleared','aurora','capsule'].includes(d.type))&&City3.active()?'#07152f15':d.type==='dialogue'?'#07152f0a':'#07152fa8';g.fillRect(0,0,W,H);
 buttons=[];
 switch(d.type){
  case 'brineFind':case 'brineTune':brine.panel(d);break;
  case 'tideFind':tidal.card(d);break;
  case 'stamp':quay.stampCard(d);break;
  case 'mirrors':mirrorScreen(d);break;
  case 'postcard':postcardPanel();break;
  case 'finaleIntro':case 'finaleChoice':case 'finaleEnd':case 'finaleNote':finalePanel(d);break;
  case 'starLock':lockPanel(d);break;
  case 'moonWay':case 'moonBridge':case 'threeKnocks':case 'awakenGate':case 'springRide':springBand(d);break;
  case 'originIntro':case 'originEnd':case 'originFlower':originPanel(d);break;
  case 'mirrorWalk':reflectionPanel(d);break;
  case 'kilnIntro':case 'kilnEnd':case 'kilnCall':case 'kilnToken':kilnPanel(d);break;
  case 'quench':towerPanel(d);break;
  case 'deepIntro':case 'pump':case 'pumped':case 'deepEnd':deepPanel(d);break;
  case 'starIntro':case 'starDial':case 'starLit':case 'starChoice':case 'starEnd':starScreen(d);break;
  case 'duskIntro':case 'duskEnd':case 'buoys':case 'mooring':duskScreen(d);break;
  case 'capSong':case 'seed':case 'garden':case 'springWon':case 'fenEnd':fenRewardScreen(d);break;
  case 'wheel':case 'lineWon':case 'brassKey':case 'forgeEnd':ironRewardScreen(d);break;
  case 'points':pointScreen(d);break;
  case 'rotor':case 'horizon':case 'plume':windRewardScreen(d);break;
  case 'glider':flightScreen(d);break;
  case 'skate':skateScreen(d);break;
  case 'chime':case 'cleared':case 'aurora':snowRewardScreen(d);break;
  case 'capsule':case 'prism':relicScreen(d);break;
  case 'platform':platformScreen();break;
  case 'rod':rodScreen(d);break;
  case 'reboot':case 'skyEnd':powerScene(d);break;
  case 'lens':lensScreen(d);break;
  case 'radio':radioScreen();break;
  case 'panorama':lookoutScreen();break;
  case 'imprint':imprintScreen(d);break;
  case 'sprout':sproutScreen(d);break;
  case 'sigil':sigilScreen(d);break;
  case 'roots':rootsScreen(d);break;
  case 'coolant':coolantScreen(d);break;
  case 'bridge':bridgeScreen(d);break;
  case 'crown':crownScreen();break;
  case 'sluice':sluiceScreen(d);break;
  case 'medal':crestScreen();break;
  case 'ebb':moonScenes.ebb(d);break;
  case 'moonCard':moonScenes.card(d);break;
  case 'lineup':lineupScreen(d);break;
  case 'duel':duelScreen(d);break;
  case 'dialogue':dialogue(d);break;
  case 'scan':scanScreen(d);break;
  case 'found':celebrate(true);break;
  case 'battle':battlePanel(d);break;
  case 'map':regionMap();break;
  case 'fallCard':fall.card(d);break;
  case 'hollowCard':hollow.card(d);break;
  case 'spireCard':spire.card(d);break;
  case 'cutCard':case 'cutSignal':cut.card(d);break;
  case 'fernCard':case 'fernAltar':fern.card(d);break;
  case 'copperCard':case 'copperRelay':copper.card(d);break;
  case 'ghostCard':aurora.card(d);break;
  case 'shoalCard':mirrorShoals.card(d);break;
  case 'starPath':fenTravelBand(d.target.name,'STAR PATH',clamp((now-d.started)/2500,0,1),'Arrive',()=>mirrorShoals.land(d.target));break
  case 'trenchCard':pearlTrench.card(d);break;
  case 'tubeRide':fenTravelBand(d.target.name,d.way==='tube'?'PRESSURE TUBE':d.way==='current'?'RETURN CURRENT':'WRECK PASSAGE',clamp((now-d.started)/2300,0,1),'Arrive',()=>pearlTrench.land(d.target,d.way));break;
  case 'riftCard':cinderfallRift.card(d);break;
  case 'railRide13':fenTravelBand(d.target.name,'CINDER LINE   /   ROUTE 13',clamp((now-d.started)/2700,0,1),'Arrive',()=>cinderfallRift.land(d.target));break;
  case 'petalCard':moonpetalWay.card(d);break;
  case 'petalRide':fenTravelBand(d.target.name,'MOONPETAL WAY   /   ROUTE 14',clamp((now-d.started)/2700,0,1),'Arrive',()=>moonpetalWay.land(d.target));break;
  case 'dawnCard':dawnAscent.card(d);break;
  case 'ascentGlide':fenTravelBand(d.target.name,'DAWN ASCENT   /   ROUTE 15',clamp((now-d.started)/2700,0,1),'Arrive',()=>dawnAscent.land(d.target));break;
  case 'straitCard':beaconStrait.card(d);break;
  case 'lifeRide':fenTravelBand(d.target.name,'LIFEBOAT',clamp((now-d.started)/2400,0,1),'Arrive',()=>beaconStrait.land(d.target));break
  case 'marshCard':lanternMarsh.card(d);break;
  case 'marshSkiff':{
   const w=Math.min(330,W-20);
   box((W-w)/2,12,w,54,15,'#131c3df5','#ffc573',1.5);
   text('Reed skiff   ·   '+d.target.name,W/2,39,17,cream,'center',850,w-20);
   button(W/2-81,H-60,162,45,'Arrive',()=>lanternMarsh.land(d.target),'subtle');break
  }
  case 'runCard':foundryRun.card(d);break;
  case 'runCart':{
   const w=Math.min(330,W-20);
   box((W-w)/2,12,w,54,15,'#152039f5','#ffc573',1.5);
   text('Rail trolley   ·   '+d.target.name,W/2,39,17,cream,'center',850,w-20);
   button(W/2-81,H-60,162,45,'Arrive',()=>foundryRun.land(d.target),'subtle');break
  }
  case 'flightCard':cloudwalk.card(d);break;
  case 'citadelArrival':citadelArrivalCard(d);break;
  case 'citadelGlide':case 'dawnFilm':case 'openingFilm':citadelBand(d);break;
  case 'knockCard':lastKnock.card(d);break;
  case 'letterCard':springLetters.card(d);break;
  case 'bellCard':firstBell.card(d);break;
  case 'kilnArrival':fenTravelBand('Emberdeep','CHAPTER 14   /   THE FIRST BELL',clamp((now-d.started)/4550,0,1),'Step off the lift',finishKilnView);break;
  case 'bellRide14':fenTravelBand(d.target.name,'BELL TRAIL',clamp((now-d.started)/1950,0,1),'Arrive',finishKilnView);break;
  case 'bellWake':{
   const age=now-d.started;
   fenTravelBand(age<2870?'Tide taps three times.':'The bell answers on its own.','EMBERDEEP   /   BELL COURT',clamp(age/3960,0,1),age<3960?'Skip scene':'Follow the sound',wakeKiln);break
  }
  case 'kilnEcho':{
   const age=now-d.started;
   fenTravelBand(progress.kiln.call==='home'?'A line of light reaches Genesis.':'Light slips under the floor.','THE CRUCIBLE   /   FIRST CAST',clamp(age/3050,0,1),age<3050?'Skip scene':'Listen',hearKiln);break
  }
  case 'quietCard':quietMinute.card(d);break;
  case 'deepArrival':fenTravelBand('The Undersea',deepMapPath()?'CHAPTER 13   /   MARINA’S BELL':'CHAPTER 13   /   RIVEN’S POD',clamp((now-d.started)/5100,0,1),'Enter the city',finishDeepView);break;
  case 'glassRide':fenTravelBand(d.target.name,'GLASS TRAIL',clamp((now-d.started)/2150,0,1),'Arrive',finishDeepView);break;
  case 'timeJump':case 'clockArrival':{
   const travel=d.type==='timeJump',k=clamp((now-d.started)/(travel?1820:1770),0,1);
   const u=travel?k:1-k;
   g.save();g.globalAlpha=.94*u**4;g.fillStyle=d.back?'#b6fff7':'#fff1c7';g.fillRect(0,0,W,H);g.restore();
   fenTravelBand(d.back?'The Undersea':'Old Genesis',d.back?'CLOCK FOUNTAIN   /   TODAY':'CLOCK TOWER   /   11:59 PM',travel?.5*k:.5+.5*k,travel?'Step through':'Explore',finishDeepView);break
  }
  case 'resonance':{
   const u=clamp((now-d.started)/4050,0,1),k=Math.min(4,1+Math.floor(4*u));
   fenTravelBand(k===4?'The Heartstone':'Knock  '+k+' / 4','SIGNAL ARCHIVE   /   THE FOURTH KNOCK',u,'Listen',hearPulse);break
  }
  case 'islesCard':skyBelow.card(d);break;
  case 'portCard':lastFerry.card(d);break;
  case 'heartCard':fenHeart.card(d);break;
  case 'portHop':fenTravelBand(d.target.name,'HARBOUR HOP',clamp((now-d.started)/2100,0,1),'Arrive',()=>lastFerry.land(d.target));break;
  case 'lilyRide':{
   fenTravelBand(d.target.name,'LILY RIDE',clamp((now-d.started)/2250,0,1),'Arrive',()=>fenHeart.land(d.target));break
  }
  case 'ironCard':ironRail.card(d);break;
  case 'skyCard':skyreach.card(d);break;
  case 'frostCard':frostlock.card(d);break;
  case 'stepsAlert':case 'stepsDuel':case 'stepsWin':case 'stepsFind':case 'stepsBell':steps.card(d);break;
  case 'dawnArrival':fenTravelBand('Starfall Isles','CHAPTER 12   /   THE SKY BELOW',clamp((now-d.started)/5400,0,1),'Step ashore',endDawn);break;
  case 'starGlide':fenTravelBand(d.target.name,'STAR PATH',clamp((now-d.started)/2300,0,1),'Arrive',()=>skyBelow.land(d.target));break;
  case 'pierAlert':case 'pierFind':case 'pierDuel':case 'pierWin':pier.card(d);break;
  case 'rivalIntro':case 'routeClear':case 'chartNote':roadPanel(d);break;
  case 'complete':lastScreen();break;
  case 'guide':fieldGuide();break;
  case 'pattern':patternScreen(d);break;
  case 'wild':case 'bond':beastCard(d);break;
  case 'end':celebrate(false);break;
  case 'menu':if(onRoad())roadJournal();else journal();break;
  case 'reset':{
   const {x,y,w,b,cx}=centered(393,252);
   text('Restart this journey?',cx,y+33,21,cream,'center');
   para('Restart this world from Genesis City? All route victories, sightings and story progress in this offline journey will be lost.',x+22,y+76,w-40,15);
   button(x+16,b-65,w/2-20,46,'Cancel',closePanel,'subtle');
   button(cx+5,b-65,w/2-20,46,'Restart',()=>loadSlot(slot,true));
   break;
  }
 }
}


// The animated rival arena owns its own canvas and controls during these fights.
function inRivalBattle(){return modal?.type==='roadBattle'||modal?.type==='trainingBattle'}
function cinematic(){return !!window.FirstSignal?.active||!!window.Cinema7?.active||modal?.type==='guardianRush'}
function draw(){
 if(modal?.type!=='dialogue')window.Cinema7?.endTalk();
 if(modal||chartHost.paused||cinematic()||!City3.active())window.FieldCues?.hide();
 if(cinematic()){fieldUI.hide();return}
 if(modal||chartHost.paused||!City3.active())fieldUI.hide();
 if(W&&H)g.clearRect(0,0,W,H);
 // Dialogue and menu actions may park this frame during the same input event.
 // Never draw into its hidden canvas; the host redraws it on resume.
 if(chartHost.paused)return;
 buttons=[];
 if(inRivalBattle())return;
 if(modal?.type==='title'){startScreen();return}
 if(modal?.type==='atlas'){atlasScreen(modal);return}
 if(['ascentFilm','openingFilm','dawnFilm','lastWindow','finalCredits'].includes(modal?.type)&&
    !(City3.active()&&inFinale()&&['openingFilm','dawnFilm'].includes(modal.type))){finaleFilm(modal);return}
 if(['moonWay','moonBridge','threeKnocks','awakenGate'].includes(modal?.type)&&
   !(City3.active()&&(modal.type==='moonWay'?onRoad():modal.type==='moonBridge'?scene==='wellspring':scene==='sourcehall'))){originFilm(modal);return}
 if(['riftLift','bellWake','kilnEcho'].includes(modal?.type)&&
   !(City3.active()&&!reduced&&(modal.type==='bellWake'||modal.type==='kilnEcho'&&scene==='crucible'))){kilnFilm(modal);return}
 if(['dive','timeJump','resonance'].includes(modal?.type)&&
   !(City3.active()&&!reduced&&['resonance','timeJump'].includes(modal.type))){deepFilm(modal);return}
 if(modal?.type==='starSail'||modal?.type==='echo'){starFilm(modal);return}
 if(modal?.type==='homecoming'){homecomingScreen(modal);return}
 if(modal?.type==='trenchDive'){trenchDescent(modal);return}
 if(modal?.type==='shoalsSail'){shoalsVoyage(modal);return}
 if(modal?.type==='straitSail'){straitVoyage(modal);return}
 if(modal?.type==='fenTrain'){fenTrainScreen(modal);return}
 if(modal?.type==='skiffRide'){skiffScreen(modal);return}
 if(modal?.type==='grow'){growScreen(modal);return}
 if(modal?.type==='shaftRide'){shaftScreen(modal);return}
 if(modal?.type==='cartRide'){cartScreen(modal);return}
 if(modal?.type==='coach'){coachScreen(modal);return}

 if(modal?.type==='ship'){airshipScreen(modal);return}
 if(modal?.type==='flightCard'&&modal.page==='glide'&&City3.active()){cloudwalk.card(modal);return}
 if(modal?.type==='windRide'){windRideScreen(modal);return}
 if(modal?.type==='glider'&&modal.stage==='flying'&&City3.active()){flightScreen(modal);return}
 if(modal?.type==='cable'){cableScreen(modal);return}
 if(modal?.type==='rail'){railScreen(modal);return}
 if(modal?.type==='pass'){passScreen(modal);return}
 if(modal?.type==='lift'){drawLift(modal);return}
 if(modal?.type==='ferry'){sailing(modal);return}
 if(modal?.type!=='dialogue'||!window.Cinema7||!City3.active())drawWorld();
 if(modal?.type==='brineFilm')return brine.film(modal);
 if(modal?.type==='tideClear')return tidal.clearScene(modal);
 if(modal?.type==='spireClear')return spire.clearScene(modal);
 if(modal?.type==='hollowClear')return hollow.clearScene(modal);
 if(modal?.type==='cutClear')return cut.clearScene(modal);
 if(modal?.type==='fernClear')return fern.clearScene(modal);
 if(modal?.type==='copperClear')return copper.clearScene(modal);
 if(modal?.type==='stepsClear')return steps.clearScene(modal);
 if(modal?.type==='moonFilm')return moonScenes.film(modal);
 if(modal?.type==='pierClear')return pier.clearScene(modal);
 if(modal?.type==='fieldMenu'||modal?.type==='town'||modal?.type==='quayClear'||modal?.type==='tideCompanion')return;
 if(modal)overlay(modal);
 else controls();
 if(stageFade&&!reduced&&now-stageFade<245){g.fillStyle='rgba(15,32,58,'+(.84*(1-(now-stageFade)/245))+')';g.fillRect(0,0,W,H)}
}
function frame(ms){
 if(!document.hidden&&!chartHost.paused)window.FirstSignal?.tick();
 if(!lastTime||modal)City3.resetTiming?.();
 const elapsed=lastTime?Math.max(0,ms-lastTime):16;
 const dt=Math.min(elapsed,56);lastTime=ms;now=ms;
 if(!document.hidden&&!chartHost.paused&&!cinematic()&&!inRivalBattle()&&modal?.type!=='fieldMenu'&&modal?.type!=='tideCompanion'&&modal?.type!=='harbour'){
  const wasModal=!!modal;
  if(modal?.type==='battle')battleTick(modal);
  if(modal?.type==='flightCard'&&modal.page==='board')cloudwalk.tick(modal);
  if(modal?.type==='scan'&&modal.started!==null&&now-modal.started>(reduced?180:850))settleScan(modal.index);
  if(modal?.type==='points'&&modal.run&&now-modal.run.started>=modal.run.route.length*223)finishLine(modal);
  if(modal?.type==='fenTrain'&&now-modal.started>(reduced?200:4000))stopFenTrain();
  if(modal?.type==='skiffRide'&&now-modal.started>(reduced?200:4300))exitSkiff();
  if(modal?.type==='grow'&&now-modal.started>(reduced?200:4000))fenSignal();
  if(modal?.type==='mirrors'&&modal.bloom!==null&&now-modal.bloom>1050)finishSpring(modal);
  if(modal?.type==='runCart'&&now-modal.started>=2400)foundryRun.land(modal.target);
  if(modal?.type==='portHop'&&now-modal.started>=2100)lastFerry.land(modal.target);
  if(modal?.type==='lilyRide'&&now-modal.started>=2250)fenHeart.land(modal.target);
  if(modal?.type==='timeJump'&&City3.active()&&!reduced&&now-modal.started>=1820)finishJump();
  if(modal?.type==='clockArrival'&&now-modal.started>=1770)finishDeepView();
  if(modal?.type==='deepArrival'&&now-modal.started>=5100)finishDeepView();
  if(modal?.type==='glassRide'&&now-modal.started>=2150)finishDeepView();
  if(modal?.type==='trenchDive'&&now-modal.started>=(reduced?200:6400))finishDive();
  if(modal?.type==='kilnArrival'&&now-modal.started>=4550)finishKilnView();
  if(modal?.type==='bellRide14'&&now-modal.started>=1950)finishKilnView();
  if(modal?.type==='springRide'&&now-modal.started>=2410)finishSpringRide();
  if(modal?.type==='citadelGlide'&&now-modal.started>=2450)finishSignalFlight();
  if(modal?.type==='ascentGlide'&&now-modal.started>=2700)dawnAscent.land(modal.target);
  if(modal?.type==='petalRide'&&now-modal.started>=2700)moonpetalWay.land(modal.target);
  if(modal?.type==='railRide13'&&now-modal.started>=2700)cinderfallRift.land(modal.target);
  if(modal?.type==='tubeRide'&&now-modal.started>=2300)pearlTrench.land(modal.target,modal.way);
  if(modal?.type==='dawnArrival'&&now-modal.started>=5400)endDawn();
  if(modal?.type==='starGlide'&&now-modal.started>=2300)skyBelow.land(modal.target);
  if(modal?.type==='starPath'&&now-modal.started>=2500)mirrorShoals.land(modal.target);
  if(modal?.type==='shoalsSail'&&now-modal.started>=(reduced?200:6400))dockShoals();
  if(modal?.type==='lifeRide'&&now-modal.started>=2400)beaconStrait.land(modal.target);
  if(modal?.type==='straitSail'&&now-modal.started>=(reduced?200:6500))dockStrait();
  if(modal?.type==='marshSkiff'&&now-modal.started>=2400)lanternMarsh.land(modal.target);
  if(modal?.type==='shaftRide'&&now-modal.started>(reduced?180:3950))leaveShaft();
  if(modal?.type==='cartRide'&&now-modal.started>(reduced?180:4300))exitCart();
  if(modal?.type==='coach'&&now-modal.started>(reduced?220:4550))reunion();
  if(modal?.type==='glider')flightTick(modal);
  if(modal?.type==='ship'&&now-modal.started>(reduced?180:4300))dockShip();
  if(modal?.type==='windRide'&&now-modal.started>(reduced?180:2750))exitWindLift();
  if(modal?.type==='skate')landSlide(modal);
  if(modal?.type==='cable'&&now-modal.started>(reduced?180:3800))disembark();
  if(modal?.type==='rail'&&now-modal.started>(reduced?180:3600))stepOff();
  if(modal?.type==='pass'&&now-modal.started>(reduced?180:2900))passEnd();
  if(modal?.type==='lift'&&now-modal.started>(reduced?170:2700))alight();
  if(modal?.type==='ferry'&&now-modal.started>(reduced?160:3400))land();
  if(modal?.type==='duel')duelTick(modal);
  moveWildlife();
  if(scene==='city')quay.tick(dt);
  if(scene==='cove')quay.tick(dt,brine.walkers);
  if(scene==='reef')quay.tick(dt,moon.walkers);
  if(scene==='coast')quay.tick(dt,tidal.walkers);
  City3.tick(dt);
  // Resolve every tile in order, carrying leftover time into the next step.
  // Discard suspension gaps and never replay a pause as movement.
  if(!modal&&!wasModal){
   const approachingReef=scene==='trail'&&!progress.visited;
   let remaining=elapsed>=1200?16:Math.min(elapsed,284);
   if(!step)moveFrame(0);
   for(let i=0;i<4&&remaining>0&&step&&!modal&&!chartHost.paused;i++){
    const left=(window.FieldCues?.sprint?92:142)*(1-step.f);
    if(remaining<left-1e-6){moveFrame(remaining);break}
    // Round the tile completion up without charging the next tile for it.
    moveFrame(left+1e-6);
    remaining-=left
   }
   // A continuous walk from Coral Steps skips the usual location screen.
   // Only cue the first saved arrival. The director waits for travel to stop.
   if(approachingReef&&scene==='reef'&&progress.visited)window.FieldCues?.transition('trail','reef')
  }
  window.FieldCues?.tick();draw()
 }else lastTime=0;
 if(!window.FirstSignal?.active)window.Sfx7?.tick();
 const delay=City3.trenchFrameDelay?.();
 if(delay)setTimeout(()=>requestAnimationFrame(frame),delay);
 else requestAnimationFrame(frame)
}
function point(ev){
 const rect=screenEl.getBoundingClientRect();
 return {x:(ev.clientX-rect.left)*W/rect.width,y:(ev.clientY-rect.top)*H/rect.height}
}
function padTo(a,b){
 const {x,y}=padInfo(),dx=a-x,dy=b-y;
 padDir=Math.hypot(dx,dy)<9?'':Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down';
}
function clickAt(x,y,id){if(chartHost.paused||cinematic())return;if(!modal&&City3.active())return City3.click(x,y,id);
 if(holding!==null||modal?.type==='harbour')return;
 if(!modal){
  const p=padInfo(),a=actionInfo();
  if(Math.hypot(x-p.x,y-p.y)<p.r+9){
   holding=id;clearRoute();padTo(x,y);if(padDir&&!step)moveFrame(1);return
  }
  if(Math.hypot(x-a.x,y-a.y)<a.r+16||Math.abs(x-a.x)<36&&y>a.y){useAction();draw();return}
 }
 const hitBtn=buttons.slice().reverse().find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);
 if(hitBtn){hitBtn.fn(x,y);draw();return}
 if(modal)return;
 selectAt(x,y)
}
screenEl.addEventListener('pointerdown',e=>{
 if(chartHost.paused||cinematic()||inRivalBattle()||modal?.type==='harbour')return;
 e.preventDefault();screenEl.focus({preventScroll:true});
 if(e.button!==0)return;
 try{screenEl.setPointerCapture(e.pointerId)}catch{}
 const p=point(e);if(startAtlasDrag(e,p))return;if(!startGlideTouch(p,e.pointerId))clickAt(p.x,p.y,e.pointerId)
});
// A canvas tap can open the menu or park the frame for a battle on pointerdown.
// Stop its synthetic click from activating a newly exposed button in either view.
screenEl.addEventListener('touchend',e=>{
 if(e.cancelable&&(modal?.type==='fieldMenu'||modal?.type==='harbour'||chartHost.paused))e.preventDefault()
},{passive:false});
screenEl.addEventListener('pointermove',e=>{
 const p=point(e);
 if(City3.motion(p,e.pointerId))return;
 if(moveAtlasDrag(e,p))return;
 if(e.pointerId===holding)padTo(p.x,p.y);
 if(e.pointerType==='mouse')screenEl.style.cursor='pointer'
});
for(let name of ['pointerup','pointercancel','lostpointercapture'])screenEl.addEventListener(name,e=>{City3.up(e);finishAtlasDrag(e);endGlideTouch(e);if(holding===e.pointerId){holding=null;padDir=''}});
screenEl.addEventListener('contextmenu',e=>e.preventDefault());
const arrowKeys={arrowup:'up',w:'up',arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowdown:'down',s:'down'};
function keyHandle(e){if(globalThis.window?.TideCompanion?.active)return;if(chartHost.paused||cinematic())return;if(City3.key(e))return;
 if(e.metaKey||e.ctrlKey||e.altKey||inRivalBattle()||chartHost.paused)return;
 if(modal?.type==='harbour'||modal?.type==='town'||modal?.type==='quayClear'||modal?.type==='pierClear'||modal?.type==='tideClear')return;
 if(modal?.type==='moonFilm'){if(['Enter','Escape',' '].includes(e.key))moonScenes.finish(modal);return}
 if(modal?.type==='spireClear'){if(['Enter','Escape',' '].includes(e.key))spire.finish();return}
 if(modal?.type==='hollowClear'){if(['Enter','Escape',' '].includes(e.key))hollow.finish();return}
 if(modal?.type==='cutClear'){if(['Enter','Escape',' '].includes(e.key))cut.finish();return}
 if(modal?.type==='fernClear'){if(['Enter','Escape',' '].includes(e.key))fern.finish();return}
 if(modal?.type==='copperClear'){if(['Enter','Escape',' '].includes(e.key))copper.finish();return}
 if(modal?.type==='stepsClear'){if(['Enter','Escape',' '].includes(e.key))steps.finish();return}
 if(modal?.type==='brineFilm'){if(['Enter','Escape',' '].includes(e.key))brine.finishFilm();return}
 if(modal?.type==='fieldMenu'){fieldMenu.keys(e);return}
 if(!modal&&chartHost.storyFirst&&['r','j'].includes(e.key.toLowerCase())){
  e.preventDefault();
  if(!e.repeat){
   if(e.key.toLowerCase()==='j')fieldMenu.open('journal');
   else fieldMenu.scan()
  }
  return
 }
 const k=e.key.toLowerCase(),dir=arrowKeys[k];
 if(!dir&&!['f','m','+','escape','e','enter',' ','q','1','2','3','4','5','6','7','8','9','0','h','r','-','=','t','p',',','.','[',']', '\\'].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 if(modal?.type==='title'){
  if(['1','enter',' '].includes(k))loadSlot();
  if(k==='m')openAtlas();
  if(chartBeta){draw();return}
  if(k==='6')previewFinale();
  if(k==='5')previewOrigin();
  if(k==='4')previewKiln();
  if(k==='p')previewDeep();
  if(k==='3')previewStar();
  if(k==='2')previewDusk();
  draw();return
 }
 if(modal?.type==='found'&&modal.owned&&!previewMode&&['1','2'].includes(k)){
  if(k==='1')scanAfterStarter();else go('arena');
  draw();return
 }
 if(modal?.type==='atlas'){atlasKey(k);draw();return}
 if(modal?.type==='knockCard'&&/^[1-3]$/.test(k)){lastKnock.tap(Number(k)-1);draw();return}
 if(modal?.type==='citadelGlide'){if(['escape','enter',' ','e'].includes(k)){finishSignalFlight();draw()}return}
 if(modal?.type==='citadelArrival'){
  if(k==='escape')closePanel();else if(k==='1')switchCitadelSignal();
  else if(['enter',' ','e'].includes(k))go(finaleGoal().target);draw();return
 }
 if(modal?.type==='dawnCard'&&modal.page==='gate'&&['enter',' ','e'].includes(k)){enterCitadel();draw();return}
 if(finaleKeys(k,dir)){draw();return}
 if(modal?.type==='letterCard'&&/^[1-3]$/.test(k)){springLetters.choose(Number(k)-1);draw();return}
 if(originKeys(k,dir)){draw();return}
 if(kilnKeys(k,dir)){draw();return}
 if(deepKeys(k,dir)){draw();return}
 if(starKeys(k,dir)){draw();return}
 if(duskKeys(k,dir)){draw();return}
 if(mirrorKey(k)){draw();return}
 if(modal?.type==='forgeEnd'&&k==='0'){enterRegion('iron',23,24,'up');remember(true);draw();return}
 if(['fenTrain','skiffRide','grow'].includes(modal?.type)){
  if(['escape','enter',' ','e'].includes(k)){
   if(modal.type==='fenTrain')stopFenTrain();else if(modal.type==='skiffRide')exitSkiff();else fenSignal();
   draw()
  }
  return
 }
 if(modal?.type==='garden'&&k!=='escape'){
  if(k==='1'||k==='2')pickGarden(k==='1'?'fen':'wood');
  if(['enter',' ','e'].includes(k))plantSeed();
  draw();return
 }
 if(pointKey(k)){draw();return}
 if(modal?.type==='runCart'){if(['escape','enter',' ','e'].includes(k)){foundryRun.land(modal.target);draw()}return}
 if(modal?.type==='portHop'){if(['escape','enter',' ','e'].includes(k)){lastFerry.land(modal.target);draw()}return}
 if(modal?.type==='lilyRide'){if(['escape','enter',' ','e'].includes(k)){fenHeart.land(modal.target);draw()}return}
 if(modal?.type==='straitSail'){if(['escape','enter',' ','e'].includes(k)){dockStrait();draw()}return}
 if(modal?.type==='shoalsSail'){if(['escape','enter',' ','e'].includes(k)){dockShoals();draw()}return}
 if(modal?.type==='trenchDive'){if(['escape','enter',' ','e'].includes(k)){finishDive();draw()}return}
 if(modal?.type==='ascentGlide'){if(['escape','enter',' ','e'].includes(k)){dawnAscent.land(modal.target);draw()}return}
 if(modal?.type==='petalRide'){if(['escape','enter',' ','e'].includes(k)){moonpetalWay.land(modal.target);draw()}return}
 if(modal?.type==='railRide13'){if(['escape','enter',' ','e'].includes(k)){cinderfallRift.land(modal.target);draw()}return}
 if(modal?.type==='tubeRide'){if(['escape','enter',' ','e'].includes(k)){pearlTrench.land(modal.target,modal.way);draw()}return}
 if(modal?.type==='dawnArrival'){if(['escape','enter',' ','e'].includes(k)){endDawn();draw()}return}
 if(modal?.type==='starGlide'){if(['escape','enter',' ','e'].includes(k)){skyBelow.land(modal.target);draw()}return}
 if(modal?.type==='starPath'){if(['escape','enter',' ','e'].includes(k)){mirrorShoals.land(modal.target);draw()}return}
 if(modal?.type==='lifeRide'){if(['escape','enter',' ','e'].includes(k)){beaconStrait.land(modal.target);draw()}return}
 if(modal?.type==='marshSkiff'){if(['escape','enter',' ','e'].includes(k)){lanternMarsh.land(modal.target);draw()}return}
 if(modal?.type==='shaftRide'){if(['escape','enter',' ','e'].includes(k)){leaveShaft();draw()}return}
 if(modal?.type==='cartRide'){if(['escape','enter',' ','e'].includes(k)){exitCart();draw()}return}
 if(modal?.type==='coach'){if(['escape','enter',' ','e'].includes(k)){reunion();draw()}return}
 if(modal?.type==='horizon'&&k==='9'){go('toAerie');draw();return}
 if(flyKey(k,dir)){draw();return}
 if(modal?.type==='ship'){if(['escape','enter',' ','e'].includes(k)){dockShip();draw()}return}
 if(modal?.type==='windRide'){if(['escape','enter',' ','e'].includes(k)){exitWindLift();draw()}return}
 if(modal?.type==='aurora'&&k==='8'){boardShip('reach');draw();return}
 if(modal?.type==='cable'){if(['escape','enter',' ','e'].includes(k)){disembark();draw()}return}
 if(modal?.type==='skyEnd'&&k==='7'){rideCable('pass');draw();return}
 if(modal?.type==='skate'&&k!=='escape'){
  if(dir)skateMove(dir);
  else if(k==='r')skateMove('reset');
  else if(k==='0')skateMove('undo');
  else if(k==='h')skateMove('hint');
  else if(['enter',' ','e'].includes(k))skateMove(modal.hint||'hint');
  draw();return
 }
 if(modal?.type==='rail'){if(['escape','enter',' ','e'].includes(k)){stepOff();draw()}return}
 if(modal?.type==='bellCard'&&/^[1-3]$/.test(k)){firstBell.choose(Number(k)-1);draw();return}
 if(modal?.type==='quietCard'&&/^[1-3]$/.test(k)){quietMinute.choose(Number(k)-1);draw();return}
 if(modal?.type==='islesCard'&&/^[1-3]$/.test(k)){skyBelow.choose(Number(k)-1);draw();return}
 if(modal?.type==='portCard'&&/^[1-3]$/.test(k)){lastFerry.choose(Number(k)-1);draw();return}
 if(modal?.type==='heartCard'&&/^[1-3]$/.test(k)){fenHeart.choose(Number(k)-1);draw();return}
 if(modal?.type==='skyCard'&&/^[1-3]$/.test(k)){skyreach.choose(Number(k)-1);draw();return}
 if(modal?.type==='shoalCard'&&mirrorShoals.key(k)){draw();return}
 if(modal?.type==='trenchCard'&&pearlTrench.key(k)){draw();return}
 if(modal?.type==='riftCard'&&cinderfallRift.key(k)){draw();return}
 if(modal?.type==='petalCard'&&moonpetalWay.key(k)){draw();return}
 if(modal?.type==='dawnCard'&&dawnAscent.key(k)){draw();return}
 if(modal?.type==='straitCard'&&beaconStrait.key(k)){draw();return}
 if(modal?.type==='marshCard'&&lanternMarsh.key(k)){draw();return}
 if(modal?.type==='runCard'&&foundryRun.key(k)){draw();return}
 if(modal?.type==='flightCard'&&cloudwalk.key(k)){draw();return}
 if(modal?.type==='ghostCard'&&/^[1-3]$/.test(k)){aurora.choose(Number(k)-1);draw();return}
 if(modal?.type==='spireCard'&&/^[1-3]$/.test(k)){spire.tap(Number(k)-1);draw();return}
 if(modal?.type==='cutSignal'&&/^[1-3]$/.test(k)){cut.flip(Number(k)-1);draw();return}
 if(modal?.type==='stepsBell'&&/^[1-4]$/.test(k)){steps.turn(Number(k)-1);draw();return}
 if(modal?.type==='brineTune'&&k!=='escape'){brine.key(k);draw();return}
 if(modal?.type==='radio'&&k!=='escape'){
  if(k==='1'||k==='2')radioReply(k==='1'?'lyra':'terra');
  draw();return
 }
 if(modal?.type==='pass'){if(['escape','enter',' ','e'].includes(k)){passEnd();draw()}return}
 if(modal?.type==='lift'){if(['escape','enter',' ','e'].includes(k)){alight();draw()}return}
 if(modal?.type==='coolant'&&k!=='escape'){
  if(/^[1-7]$/.test(k))coolant(Number(k)-1);
  else if(k==='h')coolant(7);
  else if(['enter',' ','e'].includes(k))coolant(modal.hint<0?7:modal.hint);
  draw();return
 }
 if(modal?.type==='ferry'){if(['escape','enter',' ','e'].includes(k)){land();draw()}return}
 if(k==='f'&&progress.stage&&(!modal||modal.type==='guide')){if(modal)closePanel();else openPanel('guide');draw();return}
 if(k==='t'&&modal?.type==='menu'){remember(true);openPanel('title');draw();return}
 if(modal?.type==='moonCard'&&['enter',' ','e'].includes(k)){
   buttons.at(-1)?.fn();draw();return
  }
 if(reefKeys(k)){draw();return}
 if(k==='escape'&&modal?.type==='skate'&&modal.solved){modal.until=now;landSlide(modal);draw();return}
 if(k==='escape'){if(modal)closePanel();else openSeekerMenu();draw();return}
 if(k==='m'&&(!modal||modal.type==='map')){if(modal)closePanel();else openPanel('map');draw();return}
 if(modal){
  if(modal.type==='pattern'){if(['1','2','3'].includes(k)){markChoice(Number(k)-1);draw()}return}
  if(modal.type==='wild'||modal.type==='bond'){
   if(['1','2','e','enter',' '].includes(k)){buttons.at(k==='2'?-1:-2)?.fn();draw()}return
  }
  if(modal.type==='battle'&&['1','2','3'].includes(k)){act(Number(k)-1);draw();return}
  if([' ','e','enter'].includes(k)){
   if(modal.type==='dialogue')advance();
   else if(modal.type==='battle'&&!modal.result)act(bigHit(modal)?1:modal.signal>=40?2:0);
   else if(modal.type==='scan')scanNow();
   else if(['map','menu','reset','guide'].includes(modal.type))closePanel();
   else buttons.at(-1)?.fn();
   draw()
  }
  return
 }
 if(dir){
  if(!pressed.includes(dir))pressed.push(dir);
  clearRoute();if(!step)moveFrame(1)
 }else if(k==='q'&&!e.repeat){if(City3.active())City3.followObjective();else go(objective().target)}
 else if(['e','enter',' '].includes(k)){useAction();draw()}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&modal?.type==='glider'&&modal.stage==='flying')pauseRun()});
window.addEventListener('keydown',keyHandle);
window.addEventListener('keyup',e=>{const dir=arrowKeys[e.key.toLowerCase()];pressed=pressed.filter(d=>d!==dir)});
window.addEventListener('blur',release);
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(document.hidden)release();lastTime=0});
if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(screenEl);
if(chartHost.storyFirst)loadSlot();else openPanel('title');
resize();City3.init();draw();
if(City3.active())window.FirstSignal?.begin();
requestAnimationFrame(frame);
