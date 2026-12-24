/* Scanborn World FX — visual-only, derived from approved world previews. */
(()=>{
"use strict";
const w=globalThis.window,d=globalThis.document,TAU=Math.PI*2;
if(!w||!d)return;
let g;
const clamp=(x)=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3,smooth=x=>{x=clamp(x);return x*x*(3-2*x)},rand=i=>{let z=Math.sin(i*127.1+311.7)*43758.5453;return z-Math.floor(z)};
function rgba(hex,a){return hex+Math.floor(clamp(a)*255).toString(16).padStart(2,'0')}
function text(t,x,y,size=14,col='#eef5fd',weight='normal',align='left'){g.font=weight+' '+size+'px "DejaVu Sans"';g.fillStyle=col;g.textAlign=align;g.fillText(t,x,y);g.textAlign='left'}
function rr(x,y,w,h,r,fill,stroke=null,sw=1){g.beginPath();g.roundRect(x,y,w,h,r);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=sw;g.stroke()}}
function pathline(p,col,w=1,a=1){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.restore()}
function poly(p,fill,stroke=null,w=1){g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}}
function ellipse(x,y,rx,ry,col,w=1,a=1,rotation=0){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.ellipse(x,y,rx,ry,rotation,0,TAU);g.stroke();g.restore()}
function arc(x,y,r,start,end,col,w=1,a=1){g.save();g.globalAlpha*=a;g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(x,y,r,start,end);g.stroke();g.restore()}
function dot(x,y,r,col,a=1){g.save();g.globalAlpha*=a;g.fillStyle=col;g.beginPath();g.arc(x,y,Math.max(.1,r),0,TAU);g.fill();g.restore()}
function glow(x,y,r,col,a=.6){g.save();g.globalAlpha*=a;let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,rgba(col.slice(0,7),0));g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
function spark(x,y,r,c,a=1){g.save();g.globalAlpha*=a;poly([[x-r,y],[x-r*.18,y-r*.18],[x,y-r],[x+r*.18,y-r*.18],[x+r,y],[x+r*.18,y+r*.18],[x,y+r],[x-r*.18,y+r*.18]],c);g.restore()}
function gradient(x,y,x2,y2,stops){let gr=g.createLinearGradient(x,y,x2,y2);for(const [n,v] of stops)gr.addColorStop(n,v);return gr}
function bolt(x,y,x2,y2,col,seed,a=1){let p=[[x,y]];for(let i=1;i<8;i++){let u=i/8;p.push([x+(x2-x)*u+(rand(seed+i)-.5)*26,y+(y2-y)*u+(rand(seed+i+12)-.5)*20])}p.push([x2,y2]);pathline(p,col,10,a*.10);pathline(p,col,3,a*.6);pathline(p,'#f6ffff',.9,a);let z=p[3];pathline([z,[z[0]+13,z[1]-12],[z[0]+23,z[1]-8]],col,1,a*.85)}
function fillRect(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
function line(pts,col,w=1,a=1){pathline(pts,col,w,a)}
function fillEllipse(x,y,rx,ry,col,a=1){g.save();g.globalAlpha*=a;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fillStyle=col;g.fill();g.restore()}
function stars(t,col,n=30,w=334,h=360){for(let i=0;i<n;i++){let q=(t*.12+rand(i*3))%1,x=rand(i+120)*w+Math.sin(q*TAU+i)*7,y=h*(1-q);dot(x,y,1+rand(i+210)*1.8,col,Math.sin(q*Math.PI)*.48)}}
function terrain(points,col){poly(points,col)}
function mountain(t,layer,col,baseY,amp,seed){let pts=[[0,365]];for(let x=-20;x<=360;x+=20){let y=baseY-amp*(.48+.39*Math.sin(x*.041+seed)+.14*Math.cos(x*.13+seed*2));pts.push([x,y])}pts.push([334,365]);terrain(pts,col)}
function wave(y,t,amp,col,thick=1.8,seed=0){let pts=[];for(let x=-7;x<=341;x+=6)pts.push([x,y+amp*Math.sin(x*.042+t*2+seed)+amp*.34*Math.sin(x*.11-t*2)]);line(pts,col,thick)}
function tree(x,y,s,t,seed){g.save();g.translate(x,y);g.scale(s,s);let bend=4*Math.sin(t*2+seed);line([[0,0],[1,-22],[bend,-57]],'#294a42',5);line([[1,-23],[-15,-40],[-14+bend,-50]],'#294a42',2.5);for(let i=0;i<7;i++){let a=rand(seed+i*7),b=rand(seed+i*7+2),px=(a-.5)*48+bend,py=-44-b*32;fillEllipse(px,py,13+a*10,10+b*9,i%2?'#315b49':'#40715a',.86)}g.restore()}
function land(k,t){
 if(k==='water'){
  fillRect(0,0,334,365,gradient(0,0,0,365,[[0,'#142f48'],[.35,'#326578'],[.6,'#146375'],[1,'#0b3346']]));
  glow(245,70,120,'#a1e8e9',.26);fillEllipse(245,70,20,20,'#cce7d8',.7);
  mountain(t,0,'#254e62',143,36,5);mountain(t,1,'#1a4656',162,34,9);
  fillRect(0,165,334,200,gradient(0,160,0,365,[[0,'#287887'],[1,'#143c4f']]));
  for(let i=0;i<14;i++){let y=174+i*13;wave(y,t,2+i*.20,rgba('#9ce5e5',.10+i*.025),1+i*.055,i*.9)}
  terrain([[0,300],[62,281],[102,290],[151,315],[221,326],[334,311],[334,365],[0,365]],'#41605e');
  wave(305,t,5,'#b6eaf0',2);wave(312,t-.6,4,'#75b3b7',1.3);
  for(let i=0;i<16;i++){let x=rand(i+4)*334,y=336+rand(i+47)*26;fillEllipse(x,y,3+i%6,2+i%2,'#78918a',.55)}
  stars(t,'#c5fbff',16,334,225);
 }else if(k==='fire'){
  fillRect(0,0,334,365,gradient(0,0,0,365,[[0,'#2a1d2d'],[.4,'#703c30'],[.7,'#371f29'],[1,'#171b28']]));
  glow(178,166,168,'#fc6e36',.4);
  mountain(t,0,'#483442',126,65,3);terrain([[0,225],[57,179],[126,131],[158,83],[183,79],[201,126],[260,183],[334,231],[334,365],[0,365]],'#342a35');
  terrain([[122,134],[158,83],[183,79],[201,126],[187,117],[174,95],[159,112],[155,121]],'#753e32');
  for(let i=0;i<4;i++){let q=(t*.2+i*.25)%1;fillEllipse(167+q*30,87-q*66,18+q*34,9+q*17,'#926052',(1-q)*.27)}
  terrain([[0,272],[80,241],[120,256],[160,228],[219,248],[334,270],[334,365],[0,365]],'#231f2a');
  let pts=[[168,89],[167,128],[188,153],[179,191],[211,224],[183,259],[210,285],[173,312],[195,365]];
  line(pts,'#733e36',25);line(pts,'#ff7c35',14);line(pts,'#ffc269',5);
  for(let i=0;i<22;i++){let q=(t*.4+rand(i))%1,y=365-q*270,x=167+Math.sin(i*2.3+t)*66+(rand(i+11)-.5)*145;glow(x,y,7,'#ff9450',.20);dot(x,y,1+rand(i+30)*2,'#ffba68',(1-q)*.78)}
  for(let i=0;i<10;i++){let q=(t*.65+i*.1)%1;dot(180+Math.sin(q*10)*18,89+q*275,2.3,'#ffe2a0',.72)}
 }else if(k==='forest'){
  fillRect(0,0,334,365,gradient(0,0,0,365,[[0,'#132d39'],[.46,'#4e7768'],[1,'#152e30']]));
  glow(205,35,173,'#d5e9a4',.32);
  mountain(t,0,'#345b50',165,60,6);mountain(t,1,'#24463e',203,56,3);
  for(let i=0;i<14;i++){let x=rand(i+32)*334,y=178+rand(i+62)*75;tree(x,y,.8+rand(i+9)*.8,t,i*15)}
  terrain([[0,276],[66,245],[126,262],[188,240],[252,271],[334,252],[334,365],[0,365]],'#25453b');
  terrain([[98,365],[137,307],[184,277],[198,288],[166,318],[218,365]],'#637963');
  for(let i=0;i<15;i++){let x=rand(i+44)*334,y=276+rand(i+91)*80;tree(x,y,.22+rand(i+12)*.3,t,i*12)}
  for(let i=0;i<17;i++){let q=(t*.19+rand(i+77))%1,x=rand(i+12)*334+Math.sin(q*TAU+i)*35,y=q*340;g.save();g.translate(x,y);g.rotate(q*TAU+i);fillEllipse(0,0,5,2.4,i%2?'#a9cf73':'#dbd79b',.66);g.restore()}
  for(let i=0;i<5;i++){let x=68+i*48;poly([[x,0],[x+15,0],[x-40,232],[x-72,232]],'#d2edaa0c')}
 }else{
  fillRect(0,0,334,365,gradient(0,0,0,365,[[0,'#1c2b46'],[.5,'#344d65'],[1,'#182c41']]));
  for(let i=0;i<13;i++){let x=((rand(i+3)*420+t*(7+i%2*4))%420)-43,y=28+rand(i+45)*66;fillEllipse(x,y,40+rand(i+8)*40,14+rand(i+10)*17,'#7f91b2',.14)}
  mountain(t,0,'#35475e',186,65,3);terrain([[0,286],[55,217],[103,203],[139,145],[167,50],[183,140],[227,221],[269,209],[334,279],[334,365],[0,365]],'#27384e');
  terrain([[125,180],[167,50],[183,140],[200,172],[173,147],[154,118]],'#667887');
  terrain([[0,300],[60,278],[90,252],[156,277],[212,244],[334,288],[334,365],[0,365]],'#202f43');
  let q=t%3.1;if(q>.65&&q<.92){let a=Math.sin((q-.65)/.27*Math.PI);glow(160,112,90,'#b4e0ff',.24*a);bolt(220,4,166,113,'#d7e8ff',12,a);bolt(166,113,190,178,'#c6dcff',19,a*.6)}
  for(let i=0;i<44;i++){let q=(t*.9+rand(i+1))%1,x=((rand(i+87)*390-q*40)+390)%390,y=q*365;line([[x,y],[x-4,y+12]],'#afcef7',.8,.25)}
 }
}
const regions=[{name:"Tidal Coast",col:"#65deee",kind:"water",x:83,y:88},{name:"Ember Crater",col:"#ff9d60",kind:"fire",x:186,y:82},{name:"Verdant Hollow",col:"#9beb98",kind:"forest",x:120,y:220},{name:"Storm Spire",col:"#f2dc75",kind:"storm",x:246,y:252}];
const types={water:"water",fire:"fire",earth:"forest",stone:"forest",electric:"storm",wind:"storm",leaf:"forest",frost:"water",shadow:"forest",light:"water",metal:"storm",toxic:"forest",psychic:"storm",undead:"forest"};
const colors={water:"#65deee",fire:"#ff9d60",earth:"#9beb98",stone:"#d2b78c",electric:"#f2dc75",wind:"#8fe6dc",leaf:"#9beb98",frost:"#c8efff",shadow:"#b79bff",light:"#ffe8aa",metal:"#c3d4e8",toxic:"#b8e96b",psychic:"#e8aaff",undead:"#bca7db"};
const get=id=>d.getElementById(id), media=w.matchMedia?.("(prefers-reduced-motion: reduce)"), reduced=()=>d.hidden||!!media?.matches||!!d.documentElement?.classList.contains("scanborn-reduced-motion");
const records=new Map(), visibleAvatars=new Set(), activeAnimations=new Map(), encounterKeys=new WeakMap(), victorySeen=new WeakSet();let tick=0,last=0,lastBlink=0,clubKey="",bossKey="",wildKey="",sectionId="",pendingClub=null,pendingBoss=null;
const visible=n=>{if(!n?.isConnected||n.closest?.("[hidden]"))return false;const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<w.innerHeight&&r.right>0&&r.left<w.innerWidth};
function paint(rec,t){try{g=rec.canvas.getContext("2d");if(!g)return;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,rec.canvas.width,rec.canvas.height);g.save();g.scale(rec.canvas.width/334,rec.canvas.height/rec.logicalHeight);rec.draw(t);g.restore();}catch{ /* Artwork and controls remain independent. */ }}
function stop(){if(tick)w.cancelAnimationFrame(tick);tick=0;}
function loop(now){tick=0;if(reduced())return;let any=false;if(now-last>=83){last=now;for(const [n,rec] of records){if(!n.isConnected){if(rec.connected)records.delete(n);continue;}rec.connected=true;if(visible(n)){paint(rec,now/1000);any=true;}}}else any=[...records.keys()].some(visible);
 for(const n of visibleAvatars){if(!n.isConnected){visibleAvatars.delete(n);continue;}if(visible(n)){any=true;if(now-lastBlink>3800)w.ScanbornSeekerAvatar?.blinkAvatar?.(n);}}
 if(now-lastBlink>3800)lastBlink=now;
 if(any)tick=w.requestAnimationFrame(loop);
}
function wake(){if(pendingClub&&visible(get("hunterClubProgress"))&&!reduced())club(pendingClub);if(pendingBoss&&visible(get("clubBossArtwork"))&&!reduced())clubBoss(pendingBoss);for(const [n,rec] of records)if(!n.isConnected&&rec.connected)records.delete(n);else if(n.isConnected)rec.connected=true;for(const n of visibleAvatars)if(!n.isConnected)visibleAvatars.delete(n);if(!tick&&!reduced()&&([...records.keys()].some(visible)||[...visibleAvatars].some(visible)))tick=w.requestAnimationFrame(loop);}
function attach(host,draw,height=365){if(!host)return null;for(const [n,rec] of records)if(!n.isConnected&&rec.connected)records.delete(n);const canvas=d.createElement("canvas");canvas.width=334;canvas.height=height;canvas.className="world-fx-canvas";canvas.setAttribute("aria-hidden","true");host.prepend(canvas);const rec={canvas,draw,logicalHeight:height,connected:canvas.isConnected};records.set(canvas,rec);paint(rec,0);wake();return canvas;}
function scene(host,kind,style=""){if(!host)return;host.classList.add("world-fx-scene");if(style)host.classList.add(style);return attach(host,t=>land(kind,t));}
function anim(n,frames,duration,key=n){if(!n?.animate||reduced()||!visible(n))return;activeAnimations.get(key)?.cancel();try{let a=n.animate(frames,{duration,easing:"ease-out",fill:"none"});activeAnimations.set(key,a);a.onfinish=a.oncancel=()=>{if(activeAnimations.get(key)===a)activeAnimations.delete(key);};}catch{}}
function region(host,id){if(!host||host.querySelector(".world-fx-canvas"))return;scene(host,types[id]||"forest","world-region-scene");host.classList.add("world-region-live");}
function mapBackground(t){fillRect(0,0,334,384,gradient(0,0,334,384,[[0,"#153e55"],[1,"#0a283b"]]));for(let i=0;i<21;i++)wave(18+i*19,t*.25,1.4,"#77c5d01c",.8,i);
 const outline=[[32,90],[71,39],[132,25],[197,44],[236,99],[292,131],[277,185],[300,209],[258,270],[233,315],[160,347],[111,319],[77,264],[44,230],[57,178],[24,141]];
 poly(outline,"#416b63","#a4b9a3",1.8);poly([[32,90],[71,39],[132,25],[148,98],[105,152],[57,178],[24,141]],"#5c9891");poly([[132,25],[197,44],[236,99],[214,170],[170,143],[148,98]],"#b07a64");poly([[57,178],[105,152],[170,143],[214,170],[199,247],[111,319],[77,264],[44,230]],"#507c57");poly([[236,99],[292,131],[277,185],[300,209],[258,270],[233,315],[160,347],[111,319],[199,247],[214,170]],"#687e9d");
 for(let j=0;j<3;j++){let {x,y}=regions[j],{x:X,y:Y}=regions[j+1],p=[];for(let i=0;i<30;i++){let q=i/29;p.push([x+(X-x)*q+Math.sin(q*Math.PI)*12,y+(Y-y)*q]);}line(p,"#d3edf0",2,.55);for(let i=0;i<7;i++){let q=(t*.16+i/7)%1;dot(x+(X-x)*q+Math.sin(q*Math.PI)*12,y+(Y-y)*q,1.4,"#baf9ff",.9);}}
}
function map(list,cleared,writable){if(!list?.parentNode)return;let old=list.parentNode.querySelector(".world-region-map");old?.remove();const map=d.createElement("div");map.className="world-region-map";map.setAttribute("aria-label","Signal regions map");list.before(map);attach(map,mapBackground,384);
 regions.forEach((r,i)=>{let b=d.createElement("button");let unlocked=writable&&i<=cleared,done=writable&&i<cleared;b.type="button";b.className="world-map-pin";b.dataset.state=!writable?"unknown":done?"cleared":unlocked?"available":"locked";b.style.setProperty("--pin",r.col);b.style.left=(r.x/334*100)+"%";b.style.top=(r.y/384*100)+"%";b.disabled=!unlocked;let marker=d.createElement("span");marker.className="world-map-marker";marker.textContent=done?"✓":unlocked?"◆":"🔒";marker.setAttribute("aria-hidden","true");let label=d.createElement("span");label.textContent=r.name;b.setAttribute("aria-label",r.name+" — "+(done?"cleared":unlocked?"available":writable?"locked":"unavailable"));b.append(marker,label);b.onclick=()=>{let card=list.children[i];if(!card)return;card.scrollIntoView?.({block:"center",behavior:reduced()?"instant":"smooth"});card.querySelector("button")?.focus({preventScroll:true});};map.append(b);});
}
const gait={Reefrazor:"reef-walk",Thundoraptor:"thunder-flight",Krakenor:"kraken-swim"};
function expedition(host,monster,type,route,returning,reward,art){if(!host||!monster||reduced())return false;host.querySelector(".world-expedition")?.remove();const strip=d.createElement("div");strip.className="world-expedition";strip.dataset.returning=returning?"yes":"no";strip.setAttribute("aria-hidden","true");strip.style.setProperty("--world-color",colors[type]||"#7ed7ed");host.prepend(strip);scene(strip,types[type]||"forest");
 const runner=d.createElement("div");runner.className="world-expedition-runner";let artwork=null;try{artwork=art?.()}catch{}if(artwork)runner.append(artwork);const key=gait[monster.name];if(key){let im=d.createElement("img");im.className="world-gait";im.alt="";im.decoding="async";im.src="assets/battle-transitions/"+key+".webp";im.onload=()=>{if(im.isConnected)runner.classList.add("world-gait-ready")};im.onerror=()=>im.remove();runner.append(im);}
 runner.dataset.motion=monster.name==="Thundoraptor"?"flight":monster.name==="Krakenor"?"swim":"walk";if(returning&&reward){let badge=d.createElement("span");badge.className="world-expedition-loot";badge.textContent=reward;runner.append(badge);}strip.append(runner);w.ScanbornPolishFX?.expedition(runner,type);
 const caption=d.createElement("span");caption.className="world-expedition-caption";caption.textContent=monster.name+" · "+(returning?"Returned":"Departed")+" · "+route;strip.append(caption);
 // Playback does not block buttons or change the expedition clock.
 w.setTimeout(()=>{strip.remove();wake()},returning?2700:2000);wake();return true;
}
function encounter(host,enemy,key,hidden,art){if(!host||!enemy)return;const old=host.querySelector(".world-encounter");if(old&&encounterKeys.get(old)===key)return;old?.remove();if(!key)return;
 const strip=d.createElement("div");strip.className="world-encounter";encounterKeys.set(strip,key);strip.style.setProperty("--world-color",colors[enemy.type]||"#b79bff");strip.setAttribute("aria-hidden","true");
 const ring=d.createElement("div");ring.className="world-rift-ring";strip.append(ring);let node;try{node=art?.()}catch{}if(node){node.classList.add("world-encounter-art");strip.append(node);}const label=d.createElement("span");label.className="world-encounter-label";label.textContent=hidden?"HIDDEN BOSS SIGNAL":"WILD ENCOUNTER";strip.append(label);
 // A repeated server snapshot never starts the reveal again.
 if(wildKey!==key&&!reduced()){strip.classList.add("world-rift-enter");wildKey=key;}host.prepend(strip);
}
function endEncounter(host,reset=true){host?.querySelector(".world-encounter")?.remove();if(reset)wildKey="";}
function boss(host,type){if(!host||reduced())return;host.querySelector(".world-boss-fx")?.remove();let layer=d.createElement("div");layer.className="world-boss-fx";layer.dataset.element=type;layer.setAttribute("aria-hidden","true");layer.style.setProperty("--world-color",colors[type]||"#b79bff");for(let i=0;i<12;i++){let p=d.createElement("i");p.style.setProperty("--angle",i*30+"deg");p.style.setProperty("--delay",i*21+"ms");layer.append(p);}host.append(layer);w.setTimeout(()=>layer.remove(),1200);}
function club(club){if(!club){clubKey="";pendingClub=null;return;}if(!(Number.isFinite(club.count)&&Number.isFinite(club.goal)&&club.goal>0))return;const host=get("hunterClubProgress");if(!host)return;const key=String(club.id||club.inviteCode||"club")+":"+String(club.endsAt||"");if(club.count<club.goal){pendingClub=null;if(clubKey===key)clubKey="";return;}if(clubKey===key){pendingClub=null;return;}if(!visible(host)||reduced()){pendingClub=club;return;}pendingClub=null;clubKey=key;anim(host,[{filter:"drop-shadow(0 0 0 transparent)"},{filter:"drop-shadow(0 0 10px #8debb1)"},{filter:"drop-shadow(0 0 0 transparent)"}],1100,"clubgoal");const target=get("hunterClubGoalText");if(target){target.classList.add("world-club-complete");w.setTimeout(()=>target.classList.remove("world-club-complete"),1300);}}
function clubBoss(state){if(!state){bossKey="";pendingBoss=null;return;}const key=String(state.endsAt||"hunt");if(!(state.bossHealth>0)||bossKey===key){pendingBoss=null;return;}const host=get("clubBossArtwork");if(!visible(host)||reduced()){pendingBoss=state;return;}pendingBoss=null;bossKey=key;boss(host,"water");}
function avatar(node,mood){if(!node)return;visibleAvatars.add(node);node.classList.add("world-seeker-idle");if(mood==="victory"&&!victorySeen.has(node)){victorySeen.add(node);let holder=node.parentNode;if(holder&&!holder.querySelector(".world-victory-sparks")){let layer=d.createElement("span");layer.className="world-victory-sparks";layer.setAttribute("aria-hidden","true");for(let i=0;i<12;i++){let p=d.createElement("i");p.textContent="✦";p.style.setProperty("--i",i);layer.append(p)}holder.append(layer);w.setTimeout(()=>layer.remove(),1600);}anim(node,[{scale:"1"},{scale:"1.025"},{scale:"1"}],530,"avatar-victory");}wake();}
// The section changes synchronously. Animate only the incoming surface and
// cancel stale motion on rapid taps. Fixed toolbars must stay viewport-relative.
function setup(node){
 activeAnimations.get("section")?.cancel();
 anim(node,[{opacity:.52},{opacity:1}],180,"section");
}
function section(node,previous,current,camera,back=false){
 sectionId=current;
 activeAnimations.get("section")?.cancel();
 if(current==="homeSection")get("homeScanner")?.classList.add("world-home-ambient");
 if(previous&&previous!==current&&node&&!reduced()&&!camera){
   if(current==="scannerSection"){
     if(!node.classList.contains("scanner-fullscreen"))anim(node.querySelector(".scanner-standby-label")||node.querySelector("h2"),[{opacity:.5},{opacity:1}],180,"section");
   }else if(current==="battleSection"||current==="collectionSection"||current==="inventorySection"){
     setup(node);
   }else{
     const offset=back?"translateX(-8px)":node.classList.contains("secondary-page")?"translateX(8px)":"translateY(5px)";
     anim(node,[{opacity:.55,transform:offset},{opacity:1,transform:"none"}],190,"section");
   }
 }
 if(previous!==current){for(const el of d.querySelectorAll(".world-expedition,.world-boss-fx"))if(!visible(el))el.remove();}wake();
}
function resetMotion(){stop();for(const n of d.querySelectorAll(".world-expedition,.world-boss-fx,.world-victory-sparks"))n.remove();for(const a of activeAnimations.values())a.cancel();activeAnimations.clear();for(const rec of records.values())if(rec.canvas.isConnected)paint(rec,0);}
d.addEventListener("visibilitychange",()=>{if(d.hidden)stop();else wake()});media?.addEventListener?.("change",()=>{if(reduced())resetMotion();else wake()});let wasReduced=reduced();new MutationObserver(()=>{const next=reduced();if(next===wasReduced)return;wasReduced=next;if(next)resetMotion();else wake()}).observe(d.documentElement,{attributes:true,attributeFilter:["class"]});w.addEventListener("scroll",wake,{passive:true});w.addEventListener("resize",wake,{passive:true});w.addEventListener("pagehide",resetMotion);
const safe=fn=>(...args)=>{try{return fn(...args)}catch{ /* Presentation failure must never interrupt game logic. */ }};
w.ScanbornWorldFX=Object.freeze(Object.fromEntries(Object.entries({region,map,expedition,encounter,endEncounter,boss,club,clubBoss,avatar,section,setup,wake}).map(([k,fn])=>[k,safe(fn)])));
})();
