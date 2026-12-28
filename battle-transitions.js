/* Scanborn battle presentation. Visual-only: no combat timers, state or rewards. */
(() => {
  "use strict";
  const w=window,d=document;
  const get=id=>d.getElementById(id);
  const reduced=()=>d.hidden||d.documentElement.classList.contains("scanborn-reduced-motion")||!!w.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let active=null, signals={}, turnKey="", resultBattle=null, lastLog="";
  const effects=new Map(), transient=new Set(), gaitCache=new Map(), gaitHidden=new Set();
  const gaitFiles={Reefrazor:["reef-walk"],Thundoraptor:["thunder-run","thunder-flight"]};
  function warm(b){for(const m of [b.player,b.enemy,...(b.squad||[]).map(x=>x.monster),...(b.rivalSquad||[]).map(x=>x.monster)])for(const key of gaitFiles[m?.name]||[]){if(gaitCache.has(key))continue;const im=new Image();im.decoding="async";im.src="assets/battle-transitions/"+key+".webp";gaitCache.set(key,im);}}
  function gait(m,forced){const files=gaitFiles[m?.name];const im=gaitCache.get(files?.[forced?0:files.length-1]);return im?.complete&&im.naturalWidth?im.src:null;}
  const color={fire:"#ff9b62",water:"#64caff",electric:"#ffe16c",earth:"#d5ad83",ice:"#a5e7ff",frost:"#a5e7ff",grass:"#87e7a0",leaf:"#87e7a0",shadow:"#b28cf4",light:"#ffe4a1",wind:"#8fe6dc",toxic:"#a3e65f",metal:"#c3d4e8",psychic:"#f5a7f0",undead:"#bca7db",insect:'#c1ef62',warrior:'#ff866c'};
  function allowed(b){return !reduced()&&!b?.autoEnabled&&!(b?.easySpeed>1);}
  function animate(node,frames,duration,key,delay=0){
    if(!node?.animate||reduced())return;
    effects.get(key)?.cancel();
    try{const clip=node.animate(frames,{duration,delay,easing:"ease-out",fill:"none"});effects.set(key,clip);clip.onfinish=clip.oncancel=()=>{if(effects.get(key)===clip)effects.delete(key);};}catch{}
  }
  function remove(node){transient.delete(node);node?.remove();}
  function clear(){for(const a of effects.values())a.cancel();effects.clear();for(const node of transient)node.remove();transient.clear();for(const art of gaitHidden)art.classList.remove("scanborn-gait-hidden");gaitHidden.clear();}
  function reset(){clear();message("Ready to battle");active=null;signals={};turnKey="";resultBattle=null;lastLog="";const label=get("battleTurnStatus");if(label)delete label.dataset.transitionTurn;}
  function sideHost(side){return get(side+"BattleMonster");}
  function stage(){return get("battleArena")?.querySelector(".battle-stage-3d");}
  function hue(side){return color[sideHost(side)?.dataset.element]||"#82caff";}
  function message(text){
    const line=get("battleAnnouncement");
    if(line){line.textContent=String(text||"");line.title=line.textContent;}
  }
  function banner(title,detail){
    message([title,detail].filter(Boolean).join(" · "));
  }
  function defeat(side,name){
    message(name+" was defeated!");
    w.ScanbornBattleAudio?.play({kind:"ko",side,delay:reduced()?0:620});
    const host=sideHost(side),art=host?.querySelector(".creature-artwork");
    if(!art||reduced())return;
    // Rig scripts hook finish and recognise a null winner as a loser-only result.
    w.scanbornReactions?.finish(null,art);
  }
  function enter(side,name){
    message("Replacement · "+name);
    slide(side,650);
  }
  function slide(side,duration=650){
    const host=sideHost(side);const sign=side==="player"?-1:1;
    // Move the host as a whole; its internal artwork/rig facing is untouched.
    animate(host,[{transform:"translateX("+sign*38+"px)",opacity:.22},{transform:"translateX(0)",opacity:1}],duration,"slide-"+side);
  }
  function begin(b,portrait){
    reset();active=b;signals={player:b.playerSignal,enemy:b.enemySignal};
    if(!allowed(b))return;
    warm(b);
    const title=b.online?"LIVE SEEKER ARENA":b.secretCode?"HIDDEN BOSS":b.championship?"GRAND CHAMPIONSHIP":b.rivalSquad?"RIVAL CHALLENGE":b.wildEncounter?"WILD ENCOUNTER":"STANDARD ARENA";
    banner(title,b.rivalName||b.player.name+"  VS  "+b.enemy.name,b.championship?"#ffd77a":b.secretCode?"#d1a7ff":"#7fdfff",portrait,b.rivalSquad);
    slide("player");slide("enemy",780);
  }
  function capture(b,side,forced){
    if(b!==active||!allowed(b))return null;
    if(forced)return {forced,side}; // The real rig has already finished its defeat.
    const host=sideHost(side), art=host?.querySelector(".creature-artwork"), image=art?.querySelector("img");
    if(!host||!art||!image)return {forced,side};
    const root=stage(), rect=art.getBoundingClientRect(), bounds=root?.getBoundingClientRect();
    if(!bounds||!rect.width||!rect.height)return {forced,side};
    const ghost=d.createElement("img");ghost.src=(!forced&&gait(b[side],true))||image.currentSrc||image.src;ghost.alt="";ghost.className="scanborn-transition-ghost";ghost.setAttribute("aria-hidden","true");
    const sign=side==="player"?-1:1;
    Object.assign(ghost.style,{left:(rect.left-bounds.left)+"px",top:(rect.top-bounds.top)+"px",width:rect.width+"px",height:rect.height+"px",transform:side==="player"?"scaleX(-1)":"none"});
    root.append(ghost);transient.add(ghost);
    const base=(forced?side==="player":side==="enemy")?"scaleX(-1)":"scaleX(1)";
    animate(ghost,[{transform:base,opacity:.92},{transform:"translateX("+sign*(forced?12:48)+"px) "+base+" translateY("+(forced?16:0)+"px)",opacity:0}],forced?300:400,"ghost-"+side);
    w.setTimeout(()=>remove(ghost),420);
    return {forced,side};
  }
  function incomingGait(b,side,forced){
    const src=gait(b[side],forced),host=sideHost(side),art=host?.querySelector(".creature-artwork"),root=stage();
    if(!src||!art||!root)return false;
    const rect=art.getBoundingClientRect(),bounds=root.getBoundingClientRect();if(!rect.width||!rect.height)return false;
    const ghost=d.createElement("img");ghost.src=src;ghost.alt="";ghost.setAttribute("aria-hidden","true");ghost.className="scanborn-transition-ghost";
    Object.assign(ghost.style,{left:(rect.left-bounds.left)+"px",top:(rect.top-bounds.top)+"px",width:rect.width+"px",height:rect.height+"px"});
    const sign=side==="player"?-1:1,base=side==="player"?"scaleX(-1)":"scaleX(1)";
    root.append(ghost);transient.add(ghost);art.classList.add("scanborn-gait-hidden");gaitHidden.add(art);
    animate(ghost,[{transform:"translateX("+sign*36+"px) "+base,opacity:.35},{transform:base,opacity:1}],480,"gait-"+side);
    w.setTimeout(()=>{art.classList.remove("scanborn-gait-hidden");gaitHidden.delete(art);remove(ghost);},490);return true;
  }
  function switched(b,side,token){
    signals[side]=b[side+"Signal"];
    if(b!==active||!allowed(b)||!token)return;
    const boss=side==="enemy"&&b.rivalSquad?.[b.activeRivalIndex]?.boss;
    if(boss){banner("BOSS ENTRANCE",b.rivalSquad[b.activeRivalIndex].bossTitle||b.enemy.name,"#ffd77a");if(!incomingGait(b,side,token.forced))slide(side,800);}
    else {banner(token.forced?"FORCED REPLACEMENT":"MONSTER SWITCH",b[side].name,hue(side));if(!incomingGait(b,side,token.forced))slide(side,600);}
  }
  function sync(b,max,phase){
    if(b!==active)return;
    for(const side of ["player","enemy"]){
      const now=b[side+"Signal"], previous=signals[side];signals[side]=now;
      if(!allowed(b)||!(now>previous))continue;
      const full=now>=max&&previous<max, bar=get(side+"SignalBar"), track=bar?.parentElement;
      animate(track,[{boxShadow:"0 0 0 0 transparent"},{boxShadow:"0 0 12px 3px "+hue(side)},{boxShadow:"0 0 0 0 transparent"}],full?800:420,"signal-"+side);
      if(full){banner("SIGNAL FULL",b[side].name,hue(side));const text=get(side+"SignalText");animate(text,[{color:"#ffffff"},{color:hue(side),textShadow:"0 0 9px "+hue(side)},{color:"#ffffff"}],750,"full-"+side);}
    }
    turn(b,phase);
  }
  function turn(b,phase){
    if(b!==active)return;
    const key=b.turn+":"+phase;
    if(key===turnKey)return;turnKey=key;
    if(!allowed(b))return;
    const label=get("battleTurnStatus");
    if(label){label.dataset.transitionTurn=phase;if(phase==="enemy")label.textContent="Opponent’s turn — resolving action";}
    animate(label,[{opacity:.55,transform:"translateY(3px)"},{opacity:1,transform:"translateY(0)"}],300,"turn");
  }
  function result(b,won,chain){
    if(resultBattle===b)return;resultBattle=b;clear();
    if(chain||!allowed(b))return;
    const root=get("battleResult");if(!root)return;
    root.dataset.transitionResult=won?"victory":"defeat";
    animate(root,[{opacity:.4,transform:"translateY(12px)"},{opacity:1,transform:"translateY(0)"}],430,"result");
    const art=get("battleResultArtwork");animate(art,[{opacity:.6,transform:"translateY(5px)"},{opacity:1,transform:"translateY(0)"}],600,"result-art");
    [...(get("battleResultOverview")?.children||[])].forEach((node,i)=>animate(node,[{opacity:.35,transform:"translateY(7px)"},{opacity:1,transform:"translateY(0)"}],350,"metric-"+i,i*95));
  }
  function dialogue(scene,portrait,line){
    if(reduced())return;
    // Keep complete real dialogue available to screen readers and skip controls.
    animate(portrait,[{opacity:.3,transform:"translateX(-8px)"},{opacity:1,transform:"translateX(0)"}],350,portrait);
    animate(line,[{opacity:.7,clipPath:"inset(0 100% 0 0)"},{opacity:1,clipPath:"inset(0 0 0 0)"}],Math.min(900,Math.max(300,(line.textContent||"").length*9)),line);
  }
  const log=get("battleLog");
  if(log&&typeof MutationObserver==="function")new MutationObserver(()=>{if(active){const full=log.textContent.trim(), prior=lastLog.replace(/ — .* acts next\.$/,"");lastLog=full;const latest=prior&&full.startsWith(prior)&&full.length>prior.length?full.slice(prior.length).trim():full;const defeated=latest.match(/([\w-]+ was defeated!)/);const replacement=latest.match(/(?:sends out |steps in to continue)[^!]*!/);message(replacement&&latest.includes(" was defeated!")?latest.slice(latest.lastIndexOf(" was defeated!")+15).trim():replacement?latest:defeated?defeated[1]:latest);const line=get("battleAnnouncement");if(line)line.title=full;}}).observe(log,{childList:true,subtree:true,characterData:true});
  d.addEventListener("visibilitychange",()=>{if(d.hidden)clear()});
  w.matchMedia?.("(prefers-reduced-motion: reduce)").addEventListener?.("change",e=>{if(e.matches)clear();});
  w.ScanbornTransitions=Object.freeze({begin,capture,switched,sync,turn,result,dialogue,reset,message,defeat,enter});
})();
