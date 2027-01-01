// The chart clock is parked during this short shot. Rendering, skipping and
// releasing its temporary objects are local. Only the game can start combat.
(function(W){
'use strict';
W.playChartEntrance=function({spec,done,director,renderer,look,lead,canvas,clear,resize}){
 let duration=0,stopped=false,frame=null,elapsed=0,last=null,root,button,title,caption,progress;
 let away=false;
 function pause(){
  if(frame!==null)cancelAnimationFrame(frame);
  frame=last=null;
 }
 function visibility(){
  if(stopped)return;
  if(away||document.hidden)return pause();
  if(frame===null)frame=requestAnimationFrame(paint)
 }
 function leave(){away=true;pause()}
 function restore(){away=false;visibility()}
 function stop(){
  if(stopped)return;
  stopped=true;
  pause();
  document.removeEventListener?.('visibilitychange',visibility);
  W.removeEventListener('pagehide',leave);
  W.removeEventListener('pageshow',restore);
  W.removeEventListener('keydown',key,true);
  canvas.removeEventListener('webglcontextlost',finish);
  root?.remove();
  try{director.dispose()}catch(error){console.warn('Closing story scene',error)}
 }
 function finish(){
  if(stopped)return;
  stop();done()
 }
 function key(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopPropagation();
  if(e.repeat)return;if(e.key==='Escape'&&spec.loop){e.preventDefault();stop();done(false);return}
  if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();finish()}
 }
 function paint(ms){
  if(stopped)return;
  if(away||document.hidden)return pause();
  try{
   // A restored tab starts at the same shot instead of charging an entire
   // screen lock or app switch to the gap between animation frames.
   if(last!==null)elapsed+=Math.max(0,ms-last);
   last=ms;
   const t=elapsed*.001;
   const {width,height}=resize();
   if(!width||!height||t>=duration)return finish();
   const info=director.render(renderer,t,width,height);
   if(title.textContent!==info.title)title.textContent=info.title;
   if(caption.textContent!==info.caption)caption.textContent=info.caption;
   progress.style.transform='scaleX('+info.progress+')';
   frame=null;
   visibility()
  }catch(error){console.warn('Story entrance skipped',error);finish()}
 }
 try{
  duration=director.begin(spec,look,lead);
  if(!(duration>0)){stop();return false}
  root=document.createElement('div');root.id='chartEntrance';
  root.innerHTML='<button type="button" aria-label="Skip entrance and start battle">Skip ›</button><div><small></small><strong></strong><span></span></div><i></i>';
  root.querySelector('small').textContent=spec.subtitle||({riven:'TRAINING ARENA',wild:'WILD ENCOUNTER',trainer:'SEEKER CHALLENGE',guardian:'GUARDIAN CHALLENGE'})[spec.kind]||'BATTLE';
  title=root.querySelector('strong');caption=root.querySelector('span');progress=root.querySelector('i');
  button=root.querySelector('button');
  button.textContent=spec.replay?(spec.loop?'Next':'Done'):'Skip';button.setAttribute?.('aria-label',button.textContent);
  if(spec.loop){
   const out=document.createElement('button');out.className='endReel';out.textContent='Exit';
   out.addEventListener('click',()=>{if(!stopped){stop();done(false)}});root.append(out)
  }
  button.addEventListener('click',finish);
  document.getElementById('frame').append(root);
  clear();
  button.focus({preventScroll:true});
  W.addEventListener('keydown',key,true);
  canvas.addEventListener('webglcontextlost',finish);
  document.addEventListener?.('visibilitychange',visibility);
  W.addEventListener('pagehide',leave);
  W.addEventListener('pageshow',restore);
  visibility();return stop
 }catch(error){stop();console.warn('Story entrance unavailable',error);return false}
};
// The host owns the lock and the battle outcome. This wrapper always
// hands back control, even if the renderer cannot open another stage.
W.playEnding7=function(id,callback,{replay=false,loop=false,lead}={}){
 const i=W.GuardianEndings?.findIndex(s=>s.id===id)??-1;
 let called=false;
 const finish=(next=true)=>{
  if(called)return;
  called=true;
  try{W.Sfx7?.stopVoice()}finally{callback?.(next)}
 };
 if(i<0){finish();return false}
 const story=W.GuardianEndings[i];
 const spec={...story,kind:'guardian',ending:true,replay,loop,
  partner:lead?.name,radiant:lead?.radiant,
  subtitle:'VICTORY   '+String(i+1).padStart(2,'0')+' / 14    ·    '+story.place.toUpperCase()};
 let cancel;
 try{cancel=City3.encounterIntro(spec,finish)}
 catch(error){if(called)throw error;console.warn('Guardian ending unavailable',error)}
 if(!cancel){finish();return false}
 if(!called)W.Sfx7?.play('ending',id);
 return ()=>{if(!called){try{cancel()}finally{finish(false)}}}
};
})(window);
