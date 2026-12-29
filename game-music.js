/* Independent local soundtrack player. Never writes gameplay/save keys. */
(function(root){
 "use strict";
 const loops=new Set(["home","town","coast","grove","forge","sky","deep","vault","scanner","wild","arena","rival","online","boss"]);
 const cues=new Set(["discovery","victory","defeat"]);
 const paths=Object.freeze(Object.fromEntries([...loops,...cues].map(id=>[id,"score-"+id+".mp3"])));
 const version="20261228-score1";
 const keys={enabled:"scanbornMusicEnabled",volume:"scanbornMusicVolume"};
 const level=n=>Number.isFinite(n)?Math.max(0,Math.min(100,Math.round(n))):35;
 function createMusic({win,doc,storage,fetcher=win.fetch?.bind(win)}){
  let enabled=true,volume=35,scene="home",cue=null,serial=0,ctx=null,master=null,active=null,request=null;
  let unlocked=false,closed=false,failed=false,loading=false,returnLoop=null;
  let focus=null,quietUntil=0;
  const heard=new Set(),retired=new Set();
  try{enabled=storage.getItem(keys.enabled)!=="off";const saved=storage.getItem(keys.volume);if(saved!==null)volume=level(Number(saved));}catch{}
  const button=doc.getElementById("musicToggle"),slider=doc.getElementById("musicVolume"),status=doc.getElementById("musicStatus"),volText=doc.getElementById("musicVolumeValue");
  const supported=Boolean((win.AudioContext||win.webkitAudioContext)&&fetcher);
  function render(){
   if(button){button.textContent=enabled?"♫ MUSIC ON":"♫ MUSIC OFF";button.setAttribute("aria-pressed",String(enabled));button.disabled=!supported;}
   if(slider){slider.value=String(volume);slider.disabled=!supported;}
   if(volText)volText.textContent=volume+"%";
   if(status)status.textContent=!supported?"Music is unavailable in this browser.":failed&&enabled?(active?"New music couldn't load. Tap a game control to retry.":"Music couldn't play. Tap a game control to retry."):enabled&&!unlocked?"Music starts when you first tap the game.":"";
  }
  function persist(){
   try{storage.setItem(keys.enabled,enabled?"on":"off");storage.setItem(keys.volume,String(volume));}catch{}
  }
  function volumeNow(){
   if(!ctx||!master)return;
   try{const t=ctx.currentTime;master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(enabled?volume/100:0,t,.025);}catch{}
  }
  // A separate gain keeps effects audible without touching the saved music level.
  // Overlapping entrance calls share one release, even across a scene change.
  function duck(seconds){
   if(!enabled||!focus||ctx?.state!=="running"||doc.hidden||!Number.isFinite(seconds)||seconds<=0)return;
   try{
    const t=ctx.currentTime,end=t+Math.min(seconds,3.5),p=focus.gain;
    if(end<=quietUntil)return;
    quietUntil=end;
    p.cancelScheduledValues(t);
    p.setTargetAtTime(.54,t,.019);
    p.setTargetAtTime(1,end,.12);
   }catch{}
  }
  function clean(record){
   if(!record)return;
   retired.delete(record);
   try{record.source.disconnect();record.gain.disconnect();}catch{}
  }
  function halt(record,immediate=false,fade=.42){
   if(!record)return;
   record.source.onended=()=>clean(record);
   try{
    if(!immediate&&ctx?.state==="running"){
     retired.add(record);const now=ctx.currentTime,param=record.gain.gain;
     if(typeof param.cancelAndHoldAtTime==="function")param.cancelAndHoldAtTime(now);
     else{const value=param.value;param.cancelScheduledValues(now);param.setValueAtTime(value,now);}
     param.linearRampToValueAtTime(0,now+fade);
     record.source.stop(now+fade+.02);return;
    }
    record.source.stop();
   }catch{}
   clean(record);
  }
  function stop(immediate=false){const record=active;active=null;halt(record,immediate);}
  function cancelFetch(){serial++;request?.abort();request=null;loading=false;}
  function cancel(immediate=false){
   cancelFetch();stop(immediate);returnLoop=null;
   if(immediate)for(const record of [...retired])halt(record,true);
  }
  function desired(){return cue?.track||scene;}
  function matches(record){return record?.track===desired()&&record?.cue===cue;}
  function begin(track,buffer,requestedCue,offset=0){
   const previous=active,source=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime;
   const fade=requestedCue||previous?.cue?.track ? .22:.42;
   source.buffer=buffer;source.loop=loops.has(track);
   gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+(requestedCue?.track ? .035 : previous?fade:.18));
   source.connect(gain);gain.connect(focus);
   const position=loops.has(track)&&Number.isFinite(buffer.duration)&&buffer.duration>0?offset%buffer.duration:0;
   const record={track,source,gain,buffer,cue:requestedCue,startedAt:now,offset:position};
   source.onended=()=>{
    clean(record);if(active!==record)return;active=null;
    if(cue===record.cue&&record.cue)cue=null;
    reconcile();
   };
   try{source.start(now,position);}catch(error){clean(record);throw error;}
   // At most one outgoing voice, even after rapidly changing areas.
   for(const stale of [...retired])halt(stale,true);
   active=record;
   // Keep only the loop needed to return immediately after a short discovery cue.
   if(requestedCue&&previous&&!previous.cue&&previous.track===scene)returnLoop={track:previous.track,buffer:previous.buffer,offset:previous.offset+Math.max(0,now-previous.startedAt)};
   else if(!requestedCue||returnLoop?.track!==scene)returnLoop=null;
   halt(previous,false,fade);
  }
  function reconcile(){
   if(closed||!enabled||!supported||!unlocked||doc.hidden||ctx?.state!=="running")return;
   const track=desired(),requestedCue=cue;
   if(matches(active)){if(request&&!matches(request))cancelFetch();failed=false;render();return;}
   if(matches(request))return;
   cancelFetch();
   failed=false;
   if(!requestedCue&&returnLoop?.track===track){
    try{begin(track,returnLoop.buffer,requestedCue,returnLoop.offset);render();return;}catch{ returnLoop=null; }
   }
   const token=serial,controller=new AbortController();controller.track=track;controller.cue=requestedCue;request=controller;loading=true;render();
   // Continue the old track during network/decode; crossfade only when the new source is ready.
   (async()=>{
    try{
     const response=await fetcher("assets/music/"+paths[track]+"?v="+version,{signal:controller.signal});
     if(!response.ok)throw Error("music download failed");
     const bytes=await response.arrayBuffer();
     if(token!==serial||closed||!enabled||doc.hidden)return;
     const owner=ctx;
     const buffer=await owner.decodeAudioData(bytes);
     if(token!==serial||closed||!enabled||doc.hidden||owner!==ctx||ctx.state!=="running")return;
     begin(track,buffer,requestedCue);
    }catch(e){
     if(token===serial&&!controller.signal.aborted){
      // A delayed result jingle should never play on the next gesture.
      if(requestedCue){cue=null;reconcile();}
      else{failed=true;render();}
     }
    }
    finally{if(token===serial){request=null;loading=false;render();}}
   })();
  }
  function unlock(){
   if(closed||!enabled||!supported||doc.hidden)return;
   try{
    if(!ctx||ctx.state==="closed"){
     const Audio=win.AudioContext||win.webkitAudioContext;
     ctx=new Audio();master=ctx.createGain();master.gain.value=volume/100;master.connect(ctx.destination);
     focus=ctx.createGain();focus.connect(master);quietUntil=0;
     ctx.onstatechange=()=>{if(ctx?.state==="running")reconcile();};
    }
    unlocked=true;volumeNow();
    if(ctx.state==="running")reconcile();
    else Promise.resolve(ctx.resume()).then(()=>{if(enabled&&!doc.hidden)reconcile();}).catch(()=>{if(enabled){failed=true;render();}});
   }catch{failed=true;render();}
  }
  function setEnabled(value){
   enabled=Boolean(value)&&supported;persist();failed=false;render();
   if(enabled){unlock();return;}
   cue=null;unlocked=false;cancel(true);volumeNow();
   const old=ctx;ctx=null;master=null;focus=null;quietUntil=0;
   try{old?.close()?.catch(()=>{});}catch{}
  }
  function setVolume(value){volume=level(Number(value));persist();volumeNow();render();}
  function setScene(track,interrupt=false){
   if(!loops.has(track))return;
   if(scene===track&&(!interrupt||!cue))return;
   scene=track;cue=null;
   if(returnLoop?.track!==track)returnLoop=null;
   if(request&&!matches(request))cancelFetch();
   reconcile();
  }
  function playCue(track,id,after=scene){
   if(!cues.has(track)||!loops.has(after))return;
   const key=id==null?null:track+":"+String(id);
   if(key&&heard.has(key))return;
   if(key){heard.add(key);if(heard.size>128)heard.delete(heard.values().next().value);}
   scene=after;
   if(!enabled||!unlocked||doc.hidden){cue=null;return;}
   cue={track};if(request&&!matches(request))cancelFetch();reconcile();
  }
  function background(){
   cue=null;cancel(true);quietUntil=0;
   if(focus){focus.gain.cancelScheduledValues(ctx.currentTime);focus.gain.setValueAtTime(1,ctx.currentTime);}
   try{ctx?.suspend()?.catch(()=>{});}catch{}
  }
  function visibility(){if(doc.hidden)background();else if(unlocked)unlock();}
  function pageHide(){background();}
  function pageShow(){if(unlocked&&!doc.hidden)unlock();}
  button?.addEventListener("click",()=>setEnabled(!enabled));
  slider?.addEventListener("input",()=>setVolume(slider.value));
  // Do not attempt autoplay until a trusted user gesture. AudioContext.resume()
  // is initiated synchronously by pointer/keyboard/touch/click or the music button.
  doc.addEventListener("pointerdown",unlock,{passive:true});
  doc.addEventListener("touchend",unlock,{passive:true});
  doc.addEventListener("keydown",unlock);
  doc.addEventListener("click",unlock);
  doc.addEventListener("visibilitychange",visibility);
  win.addEventListener("pagehide",pageHide);win.addEventListener("pageshow",pageShow);
  render();
  return {scene:setScene,cue:playCue,setEnabled,setVolume,unlock,duck,status:()=>({enabled,volume,scene,playing:active?.track||null,loading,failed}),destroy(){
   closed=true;cancel(true);try{ctx?.close()?.catch(()=>{});}catch{}
   doc.removeEventListener("pointerdown",unlock);doc.removeEventListener("touchend",unlock);doc.removeEventListener("keydown",unlock);doc.removeEventListener("click",unlock);
   doc.removeEventListener("visibilitychange",visibility);win.removeEventListener("pagehide",pageHide);win.removeEventListener("pageshow",pageShow);
  }};
 }
 // Separate pure routing, used by the offline battle and its regression checks.
 function battleTrack(b){
  if(!b)return "home";
  if(b.online)return "online";
  const encounter=b.arenaEncounter;
  if(b.secretCode||b.championship||encounter?.boss||encounter?.legendaryTrial||
     b.rivalSquad?.[b.activeRivalIndex??0]?.boss)return "boss";
  if(encounter){
   if(encounter.drill)return "arena";
   if(encounter.trainer||encounter.id==="riven"||encounter.id?.startsWith("duel:"))return "rival";
   return "wild";
  }
  if(b.wildEncounter)return "wild";
  if(b.towerFloor||b.rivalLadder||b.rivalNumber>0||b.regionIndex!=null||b.storyTrial!=null||b.rivalName)return "rival";
  return "arena";
 }
 if(typeof module==="object"&&module.exports)module.exports={createMusic,battleTrack,paths,keys};
 if(root){let player;root.ScanbornMusic={init(storage){if(!player)player=createMusic({win:root,doc:root.document,storage});return player;},scene:(...a)=>player?.scene(...a),cue:(...a)=>player?.cue(...a),battleTrack,unlock:()=>player?.unlock(),duck:seconds=>player?.duck(seconds),status:()=>player?.status()};}
})(typeof window!=="undefined"?window:null);
