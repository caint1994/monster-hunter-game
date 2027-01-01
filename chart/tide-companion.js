// One companion for both views. His scarf and memories belong to this story
// slot only. No reward, roster entry or battle strength depends on them.
(function(W){
 'use strict';
 const calls=lyraStory.filter(m=>m.guest).map(m=>m.guest);
 const scarves=[
  ['gold','Gold','Lyra’s original scarf',()=>true],
  ['coral','Coral','Find Veyr’s recording in the Citadel',p=>p.finale.found===true],
  ['lagoon','Lagoon','Collect 5 chart scraps',p=>p.roads.notes.length>=5],
  ['violet','Violet','Collect all 15 chart scraps',p=>p.roads.notes.length===15]
 ];
 function restore(value,finale,roads){
  const done=finale.done===true;
  return {
   calls:calls.filter(id=>Array.isArray(value?.calls)&&value.calls.includes(id)),
   resting:done&&value?.resting===true,
   scarf:done&&scarves.some(([id,,,ok])=>id===value?.scarf&&ok({finale,roads}))?value.scarf:'gold'
  };
 }
 function record(slot,id){
  if(!calls.includes(id))return;
  const state=slot.tide=restore(slot.tide,slot.finale,slot.roads);
  if(!state.calls.includes(id))state.calls.push(id)
 }

 const media='../assets/lyra/';
 let panel,clip,playing,serial=0,done,lab=false,backToCard=false;
 function output(){
  try{
   const bus=W.parent?.ScanbornSound;
   if(document.hidden||chartHost.paused||W.Sfx7?.enabled===false||!bus?.status().enabled)return;
   bus.unlock?.();
   const ctx=bus.context(),out=ctx&&bus.output(ctx);
   if(out&&ctx.state!=='closed')return {ctx,out}
  }catch{}
 }
 function warm(){
  if(!clip&&output())clip=fetch(media+'call.mp3').then(r=>{
   if(!r.ok)throw Error();
   return r.arrayBuffer()
  }).then(b=>output()?.ctx.decodeAudioData(b)).then(b=>{if(!b)clip=null;return b}).catch(()=>{clip=null});
  return clip
 }
 function silence(){
  ++serial;
  if(playing){try{playing.stop()}catch{}playing=null}
 }
 // The two short, hollow scanner taps are different from the ferry signal.
 function tap(delay=0){
  try{
   const m=output();if(!m)return;
   const {ctx,out}=m;
   for(const dt of [0,.28])for(const f of [510,1480]){
    const t=ctx.currentTime+delay+dt,osc=ctx.createOscillator(),amp=ctx.createGain();
    osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(f*.62,t+.058);
    amp.gain.setValueAtTime(.0001,t);amp.gain.exponentialRampToValueAtTime(f===510?.17:.055,t+.002);
    amp.gain.exponentialRampToValueAtTime(.0001,t+.082);
    osc.connect(amp);amp.connect(out);osc.start(t);osc.stop(t+.09);
    osc.onended=()=>{osc.disconnect();amp.disconnect()}
   }
  }catch{}
 }
 async function cry(delay=0){
  silence();const ticket=serial;
  try{
   const buffer=await warm(),m=output();
   if(!buffer||!m||ticket!==serial||!panel?.open)return;
   const node=m.ctx.createBufferSource(),amp=m.ctx.createGain();
   node.buffer=buffer;amp.gain.value=.79;node.connect(amp);amp.connect(m.out);playing=node;
   node.onended=()=>{node.disconnect();amp.disconnect();if(playing===node)playing=null};
   node.start(m.ctx.currentTime+delay)
  }catch{}
 }
 function add(parent,tag,cls,label){
  const e=document.createElement(tag);e.className=cls;
  if(label)e.textContent=label;
  parent.append(e);return e
 }
 function button(owner,label,act,cls=''){
  const el=add(owner,'button',cls,label);
  el.type='button';el.addEventListener('click',act);return el
 }
 function close(){
  if(!panel?.open)return;
  silence();
  const callback=done;done=null;panel.close();panel.remove();panel=null;
  closePanel();lastTime=0;
  callback?.();
  screenEl.focus({preventScroll:true});draw()
 }
 function leave(){
  if(backToCard){showCard('replay');return}
  close()
 }
 function start(callback){
  if(panel||chartHost.paused||typeof document.body?.append!=='function')return false;
  const el=document.createElement('dialog');
  if(!el.showModal)return false;
  document.body.append(el);
  el.id='tideCompanion';el.setAttribute('aria-labelledby','tideHeading');
  el.addEventListener('cancel',e=>{e.preventDefault();leave()});
  el.addEventListener('keydown',e=>e.stopPropagation());
  try{el.showModal()}catch{el.remove();return false}
  panel=el;done=callback;backToCard=false;
  openPanel('tideCompanion');
  if(modal?.type!=='tideCompanion'){el.close();el.remove();panel=null;done=null;return false}
  warm();
  return true
 }
 const ending=[
  [0,'Genesis Lab','The last stitch','You answer with a fourth knock. Lyra draws a gold thread through the tiny burn from Emberfall. “There. Good as new.” Tide checks the knot twice.'],
  [1,'Sunwake Pier','One set of footsteps','Tide settles beside Lyra. You leave the door open for him. Halfway down the pier, you realise you can only hear your own boots.'],
  [-1,'','Tap. Tap.','The harbour relay flashes. Two little knocks come through your scanner.'],
  [2,'Sunwake Pier','Tide!','You turn. A flash of gold comes hurtling down the pier. You put out your hand, just as you did at the glass.'],
  [3,'Dr. Lyra','“I suppose he found his home after all.”','You catch him. A damp nose buries itself in your sleeve. He ties the end of his scarf around your wrist. One tug from him. One tug back.']
 ];
 function page(i){
  const [cell,where,title,line]=ending[i],dark=cell<0;
  panel.replaceChildren();panel.scrollTop=0;panel.className='tideFilm'+(dark?' tideDark':'')+(reduced?' tideStill':'');
  const frame=add(panel,'div','tideScene');
  if(!dark){
   const picture=add(frame,'div','tidePicture');
   picture.style.backgroundImage='url("'+(media+'homecoming.webp')+'")';
   picture.style.backgroundPosition=(cell%2?'right':'left')+' '+(cell<2?'top':'bottom');
   picture.setAttribute('role','img');
   picture.setAttribute('aria-label',['Lyra mends the gold scarf','A quiet goodbye at the lab door','Tide races down the pier','Tide curls up in your arms'][cell])
  }
  const box=add(frame,'section','tideWords');
  const lineBox=add(box,'div','tideText');
  lineBox.setAttribute('aria-live','polite');
  if(where)add(lineBox,'small','',where);
  const h=add(lineBox,'h2','',dark?'':title);h.id='tideHeading';
  if(dark){
   for(let j=0;j<2;j++)add(h,'span','','Tap.'+(j?'':' '));
   tap(reduced?0:.28)
  }
  if(cell===2)cry();
  add(lineBox,'p','',line);
  const nav=add(box,'div','tideNav');
  if(i<4)button(nav,backToCard?'Back':'Skip scene',leave,'quiet');
  const next=button(nav,['Walk to the pier','Keep walking','Turn around','Catch him',backToCard?'Back to Tide':'See credits'][i],
    i===4?leave:()=>page(i+1),'primary');
  next.focus({preventScroll:true})
 }
 function epilogue(callback){
  if(!progress.finale?.done||modal?.type!=='lastWindow'||!start(callback))return false;
  page(0);return true
 }
 function save(){
  remember(true);
  if(chartHost.sessionOnly||!canSave)return 'For this session only. ';
  return ''
 }
 function open(from){
  if(!progress.finale?.done||previewMode||modal||!start(null))return false;
  lab=from==='lab';
  showCard('talk');
  return true
 }
 function showCard(focus,message){
  silence();backToCard=false;panel.replaceChildren();panel.className='tideCard';
  const header=add(panel,'header','');
  const face=add(header,'img','');face.src=media+'portrait.webp';face.alt='';
  const intro=add(header,'div','');
  add(intro,'small','','Wild Tideclaw');
  add(intro,'h2','','Tide').id='tideHeading';
  const t=progress.tide;
  add(intro,'span','',t.resting?'Resting at Genesis Lab':'Walking with you');
  const dismiss=button(header,'×',close,'tideClose');dismiss.setAttribute('aria-label','Close');
  const note=add(panel,'p','tideReply',message||(t.resting?
    lab?'Tide slides a bread roll across the bench. Half for you.':'Tide is keeping Lyra company. Visit him by the lab window in Genesis City.':
    'A tug at your sleeve. Tide holds out his paw and waits.'));
  note.setAttribute('role','status');
  const row=add(panel,'div','tideNav');
  const talk=button(row,lab||!t.resting?'Offer a paw':'Send two taps',()=>{
   note.textContent=(output()?'':'Sound off. ')+(t.resting&&!lab?'Two taps come back from the lab.':'Tide presses his paw to your palm and chirps.');
   if(t.resting&&!lab){tap();cry(.55)}else cry()
  },'primary');
  const change=button(row,t.resting?'Walk together':'Rest at the lab',()=>{
   t.resting=!t.resting;resetFollowers();
   if(step&&guideTile)step.guideTo={...follower};
   showCard('change',save()+(t.resting?'Tide settles by the window in Genesis Lab. You can visit him there.':'Tide knots his scarf and trots over to your side.'))
  });
  add(panel,'h3','','Walking scarf');
  const palette=add(panel,'div','tidePalette');
  const targets={talk,change};
  for(const [id,name,condition,unlocked] of scarves){
   const ok=unlocked(progress);
   const pick=button(palette,'',()=>{
    if(!unlocked(progress)){note.textContent=condition+'.';return}
    if(t.scarf===id){note.textContent=name+' is already selected.';return}
    t.scarf=id;showCard(id,save()+name+' selected for your walks together.')
   },id);
   add(pick,'i','');add(pick,'span','',name);
   pick.setAttribute('aria-pressed',String(t.scarf===id));
   if(!ok){pick.setAttribute('aria-disabled','true');pick.setAttribute('aria-label',name+' locked. '+condition);add(pick,'span','locked','Locked')}
   targets[id]=pick
  }
  const locked=scarves.filter(([, , ,ok])=>!ok(progress));
  add(panel,'p','tideHint',locked.length?locked.map(([,name,req])=>name+' · '+req).join('\n'):'All four scarf colours unlocked.');
  targets.replay=button(panel,'Replay the homecoming',()=>{backToCard=true;page(0)},'replay');
  targets[focus]?.focus({preventScroll:true})
 }
 W.addEventListener?.('pagehide',silence);
 document.addEventListener?.('visibilitychange',()=>{if(document.hidden)silence()});
 W.TideCompanion=Object.freeze({restore,record,open,epilogue,tap,get active(){return !!panel}})
})(window);
