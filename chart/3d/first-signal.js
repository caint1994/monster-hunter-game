// Chapter 1 is a presentation layer over The Lost Chart. Only the original
// scanner, arena and quest handlers commit a reward or advance the journey.
(function(W){
 'use strict';
 const titles=['The second bowl','The wrong hand','The invitation','A fair fight','A wet sleeve'];
 const locations=['Genesis City · Years ago','Genesis Lab · Tide','First Hunt','Training Arena · Riven','Sunwake Quay'];
 // Inclusive screenplay references. A scene can span more than one visit to
 // the field, and the same panels can be read without any story callbacks.
 const spans={
  opening:[[0,0,11,'Explore Genesis City']],
  lab:[[0,12,12,'Meet Dr Lyra'],[1,0,14,'First Hunt'],[2,0,6,'Scan the card']],
  claimed:[[0,12,12,'Meet Dr Lyra'],[1,0,14,'First Hunt'],[2,0,6,'Meet your partner']],
  answer:[[2,7,15,'Choose your team']],
  duel:[[3,0,8,'Battle Riven']],
  tuned:[[3,9,14,'Find the relays']],
  call:[[4,0,1,'Cross to the quay']],
  fire:[[4,2,8,'Battle Cindercub']],
  rescue:[[4,9,13,'Return to the quay']]
 };
 let current=null,pending=null,reader=null,sound=true,auto=false;
 function available(){
  return chartHost.storyFirst&&chartHost.world3D&&!chartHost.beta&&!previewMode&&!!document.body;
 }
 function unlocked(i){
  if(!available())return false;
  if(i===0)return true;
  if(i===1||i===2)return progress.stage>=1;
  if(i===3)return progress.stage>=2;
  return i===4&&progress.field?.cleared.includes(0);
 }
 function rows(){
  return titles.flatMap((title,i)=>unlocked(i)?[['scene'+i,'0'+(i+1)+'  ·  '+title,locations[i]]]:[])
 }
 function same(ticket){
  return progress===ticket.save&&scene===ticket.place&&progress.stage===ticket.stage&&!previewMode;
 }
 function complete(ticket){
  if(current!==ticket)return;
  current=null;
  clearTimeout(ticket.timer);
  ticket.dispose?.();
  ticket.curtain.remove();
  document.getElementById('frame').inert=ticket.inert;
  lastTime=0;
  if(!same(ticket)||chartHost.paused)return;
  screenEl.focus({preventScroll:true});
  // The game has already settled before a post-battle panel starts.
  // Leaving the comic can only resume the intended action once.
  ticket.done();
  draw()
 }
 function start(ticket){
  if(!same(ticket)||current||chartHost.paused)return false;
  const root=document.getElementById('frame'),curtain=document.createElement('div');
  current=ticket;ticket.inert=root.inert;ticket.curtain=curtain;
  pause();fieldUI.hide();W.FieldCues?.hide();W.Sfx7?.sleep?.();
  root.inert=true;
  curtain.setAttribute('role','status');
  curtain.style.cssText='position:fixed;inset:0;display:grid;place-content:center;z-index:2147483598;background:#07182d;color:#ffce54;text-transform:uppercase;letter-spacing:.07em;font:bold italic 1.45rem system-ui';
  curtain.textContent='The First Signal';
  document.body.append(curtain);
  function fail(){
   if(current!==ticket)return;
   complete(ticket)
  }
  function panel(){
   if(current!==ticket)return;
   if(!ticket.queue.length)return complete(ticket);
   const [sceneId,from,to,action]=ticket.queue.shift();
   const info=chartHost.details()||{};
   const canSound=W.Sfx7?.enabled!==false;
   try{
    ticket.dispose=reader.playScene({
      scene:sceneId,from,to,action,first:info.starterName,form:info.starterRadiant?1:0,
      canSound,sound,auto,reduced,
      onSettings:settings=>{auto=settings.auto;if(canSound)sound=settings.sound},
      onDone:panel
    });
    const host=document.getElementById('scanborn-comic');
    if(!reduced)host?.animate?.([{opacity:.3,transform:'translateX(2%)'},{opacity:1,transform:'translateX(0)'}],{duration:180,easing:'ease-out'})
   }catch{fail()}
  }
  // Ignore a late download if a slow or offline connection has already
  // returned the player to the action. Assets have their own text fallback.
  ticket.timer=setTimeout(fail,8000);
  import('../comic/reader.js').then(module=>{
   if(current!==ticket)return;
   clearTimeout(ticket.timer);reader=module;
   panel()
  },fail);
  return true
 }
 function show(queue,done){
  if(!available()||!queue?.length)return false;
  if(current||pending)return true;
  const ticket={queue:queue.slice(),save:progress,place:scene,stage:progress.stage,done};
  if(chartHost.paused){pending=ticket;return true}
  return start(ticket)
 }
 function play(key,done){
  return show(spans[key],done)
 }
 function resume(){
  const ticket=pending;pending=null;
  if(ticket&&same(ticket))start(ticket)
 }
 function replay(i,done){
  if(!unlocked(i))return false;
  // A legacy save can predate the First Hunt receipt. Never invent a species.
  const known=chartHost.details()?.starterName;
  const list=i===2&&!known?[[2,0,6,'Continue'],[2,10,15,'Journal']]:[[i,0,Infinity,'Journal']];
  return show(list,done)
 }
 function begin(){
  if(!available()||progress.stage!==0||scene!=='city'||modal||chartHost.sessionOnly)return;
  try{if(chartHost.read())return}catch{return}
  play('opening',()=>{
   // A stage-zero bookmark suppresses replays on refresh without changing
   // First Hunt ownership or creating a second save key.
   if(!chartHost.sessionOnly&&!chartHost.read()&&!progress.stage)remember(true);
   stageFade=now;toast('Years later · Genesis City',2200)
  })
 }
 W.FirstSignal=Object.freeze({play,begin,resume,replay,rows,get active(){return !!current}})
})(window);
