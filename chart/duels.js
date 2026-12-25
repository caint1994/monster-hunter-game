
// ── online-battle-view.js ──
// The Lost Chart • local practice adapter to Scanborn online-battle-view.js
// (a07964cb47de9ab015e29595de430e8d6a022cea). Local matches use the same
// action IDs, snapshot shape, action locks, queue, pose order and result gate.
// Riven has no network timer. The story bridge manages exits and rematches.
(function(w,d){
'use strict';
const byId=id=>d.getElementById(id);
const coreIds=['attackButton','surgeButton','elementalButton','breakerButton'];
const fixed={roleMoveButton:'Role',defendButton:'Guard',specialButton:'Signature'};
const wait=ms=>new Promise(resolve=>w.setTimeout(resolve,w.matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(ms,45):ms));
const modeName=m=>m==='casual'?'Casual':'Competitive';
function create(native,submit){
 let active=false,match=null,shownSeq=0,shownFrame=null,playing=false,busy=false,interrupted=false,failedAction=false,token=0;
 const root=byId('battleArena');
 function frameFrom(m){
  const own=m.team?.[m.active],enemy=m.enemyTeam?.[m.enemyActive];
  if(!own?.familyId||!enemy?.familyId)return null;
  return m.seat==='a'?{a:own,b:enemy,ia:m.active,ib:m.enemyActive,field:m.field,oa:m.overload,ob:m.enemyOverload,turn:m.turn}:
    {a:enemy,b:own,ia:m.enemyActive,ib:m.active,field:m.field,oa:m.enemyOverload,ob:m.overload,turn:m.turn};
 }
 function option(id){return match?.actions?.find(a=>a.id===id);}
 function blocked(){return !active||busy||interrupted||playing||match?.locked||match?.phase!=='active';}
 function action(id){if(!blocked()&&option(id)?.available)submit(option(id)?.replacement?'replace':id.startsWith('Overload:')?'boost':'move',id);}
 function label(a){return (a.name||a.id).toUpperCase()+(a.cost?' · −'+a.cost+' SIGNAL':a.gain?' · +'+a.gain+' SIGNAL':'');}
 function assign(btn,a,format=false){
  btn.dataset.pvpAction=a?.id||'';btn.disabled=blocked()||!a?.available;
  if(!a){if(format&&!btn.dataset.lastPvpLabel)btn.textContent='Unavailable';return;}
  if(format){
    const need=Math.max(0,(a.cost||0)-(match.signal||0));
    let affinity='';
    if(a.pierce)affinity='Guard pierce';
    else if(a.accuracy!=null&&a.factor!=null)affinity=(a.factor>1?'Advantage':a.factor<1?'Resisted':'Neutral')+' ×'+a.factor;
    btn.textContent=(a.name||a.id).toUpperCase()+'\n'+(a.cost?'−'+a.cost+' Signal':a.gain?'+'+a.gain+' Signal':'')+(need?' · Need '+need:'')+
      (a.accuracy!=null?'\n'+a.accuracy+'% hit · '+a.crit+'% crit':'')+(affinity?'\n'+affinity:'');
    btn.dataset.lastPvpLabel=btn.textContent;btn.dataset.compactLabel=btn.textContent;btn.classList.add('core-move');
  }
 }
 function populate(select,opts){
  const value=select.value;
  if(Array.from(select.options).map(o=>o.value).join('|')!==opts.map(a=>a.id).join('|')){
    select.replaceChildren(...opts.map(a=>new Option(a.name,a.id)));
    if(opts.some(a=>a.id===value))select.value=value;
  }
  select.disabled=blocked()||!opts.length;
 }
 function refreshField(){
  const a=option(byId('weatherChoice').value),h=option(byId('hazardChoice').value);
  assign(root.querySelector('[data-field="weather"]'),a);
  assign(root.querySelector('[data-field="trap"]'),h);
  assign(root.querySelector('[data-field="clear"]'),option('Field:clear'));
  byId('weatherHint').textContent=a?.name?a.name+' · +25% boosted elements · −25% weakened elements':'Current monster has no eligible weather.';
  byId('hazardHint').textContent=h?.id?({shards:'Lose 12% max HP on entry.',mist:'Poison on entry.',gravity:'Speed falls one stage on entry.',mine:'Lose up to 25 Signal on entry.'})[h.id.split(':').at(-1)]:'No eligible hazard.';
 }
 function drawControls(){
  if(!active||!match)return;
  if(match.phase==='done'){
    const header=byId('pvpBattleHeader');
    // Preserve the status header's occupied height when the timer/concede
    // labels become result labels; their text can wrap differently on iPhone.
    if(!header.style.height){
      header.style.height=header.getBoundingClientRect().height+'px';
      header.style.boxSizing='border-box';
    }
    for(const menu of byId('battleUtility').querySelectorAll('details'))menu.open=false;
    for(const button of root.querySelectorAll('#battleControls button,#battleUtility button,#battleItemsPanel button,#squadSwitchPanel button'))button.disabled=true;
    byId('battleItemsPanel').hidden=true;byId('squadSwitchPanel').hidden=true;
    byId('battleUtility').inert=true;
    byId('battleTurnStatus').textContent=playing?'Resolving turn — watch the battle':match.result;
    byId('pvpActionStatus').textContent=playing?'Resolving turn':match.result;
    byId('pvpExitBattle').disabled=busy||playing||interrupted;
    byId('pvpExitBattle').textContent='Return to Arena';
    root.setAttribute('aria-busy',String(playing||busy||interrupted));
    tick();return;
  }
  const actions=match.actions||[],moves=actions.filter(a=>a.group==='moves'&&!['Guard','Role','Signature'].includes(a.id));
  coreIds.forEach((id,i)=>assign(byId(id),moves[i],true));
  for(const [id,key] of Object.entries(fixed)){
    const btn=byId(id),a=option(key);assign(btn,a);if(a)btn.textContent=(key==='Signature'?'SPECIAL: ':'')+label(a);
    btn.hidden=key==='Signature'&&!a;
  }
  const item=byId('battleItemsButton'),sw=byId('squadSwitchButton');
  item.hidden=match.mode==='casual';item.disabled=blocked()||!actions.some(a=>a.group==='items'&&a.available);
  sw.disabled=blocked()||!actions.some(a=>a.group==='switch'&&a.available);
  if(playing||interrupted||match.locked||match.phase!=='active'){byId('battleItemsPanel').hidden=true;byId('squadSwitchPanel').hidden=true;}
  // A periodic server read must also disable the open panel buttons, otherwise
  // a tap during that brief request appears enabled but is silently dropped.
  for(const panelId of ['battleItemsPanel','squadSwitchPanel'])for(const b of byId(panelId).querySelectorAll('[data-pvp-action]'))b.disabled=blocked()||!option(b.dataset.pvpAction)?.available;
  for(const b of root.querySelectorAll('[data-plan]'))assign(b,option(b.dataset.plan==='jab'?'jab':'Plan:'+b.dataset.plan));
  for(const b of root.querySelectorAll('[data-overload]'))assign(b,option(b.dataset.overload==='surge'?'Surge':'Overload:'+b.dataset.overload));
  const meter=match.overload||{};byId('practiceBar').value=meter.charge||0;
  byId('practiceCharge').textContent=meter.charge===100?'Ready':(meter.charge||0)+' / 100';
  byId('overloadPanel').classList.toggle('ready',meter.charge===100);
  byId('surgeName').textContent=option('Surge')?.name||'';
  byId('surgeDescription').textContent='Signature Surge uses your turn. Scanner powers leave your move available.';
  const weather=actions.filter(a=>a.id.startsWith('Field:weather:')),traps=actions.filter(a=>a.id.startsWith('Field:trap:'));
  populate(byId('weatherChoice'),weather);populate(byId('hazardChoice'),traps);refreshField();
  const field=match.field||{},statuses=[];
  if(field.weather?.until>=match.turn)statuses.push('Weather: '+({heat:'Intense Heat',rain:'Heavy Rain',snow:'Blizzard',sand:'Sandstorm',storm:'Thunderstorm',growth:'Overgrowth',eclipse:'Eclipse',dawn:'Radiant Dawn'})[field.weather.key]+' · '+(field.weather.until-match.turn+1)+' turns');
  for(const [seat,key] of Object.entries(field.hazards||{}))statuses.push((seat===match.seat?'Your':'Opponent')+' side: '+({shards:'Shard Field',mist:'Toxic Mist',gravity:'Gravity Trap',mine:'Signal Mine'})[key]);
  byId('fieldStatus').hidden=!statuses.length;byId('fieldStatus').textContent=statuses.join(' · ');
  byId('moveStatsInfo').textContent=moves.map(a=>a.name+' · '+a.accuracy+'% hit · '+a.crit+'% crit').join('\n');
  byId('passiveInfo').textContent='Use a tactic in place of a move. Stat changes last for this battle.';
  byId('moveHint').textContent=match.channel==='practice'?'Solo practice · no items or switches.':match.mode==='casual'?'Level 50 · no equipment or battle items.':'Competitive · your saved build and match-local items.';
  root.setAttribute('aria-busy',String(playing||busy||interrupted||match.locked));
  byId('battleTurnStatus').textContent=playing?'Resolving turn — watch the battle':interrupted?'Reconnecting — turn timer continues':match.phase==='done'?match.result:match.locked?'Action locked — waiting for opponent':match.replacement?'Choose your replacement':match.enemyReplacement?'Opponent is choosing a replacement':busy?'Connecting…':'Your turn — choose a move';
  const visibleStatus=byId('pvpActionStatus');
  if(visibleStatus)visibleStatus.textContent=interrupted?'Reconnecting — please wait':playing?'Resolving turn':match.phase==='done'?match.result:match.locked?'Move locked — waiting for opponent':match.replacement?'Choose a replacement':match.enemyReplacement?'Opponent choosing replacement':busy?'Connecting…':failedAction?'Action not received — choose again':'Your turn — choose a move';
  byId('pvpLiveInfo').textContent=modeName(match.mode)+(match.mode==='competitive'&&!match.ranked?' · Unranked':'')+' · '+(match.channel==='friend'?'Friend':'Online')+' · '+(match.opponent||'Opponent');
  byId('pvpExitBattle').disabled=busy||playing||interrupted;
  byId('pvpExitBattle').textContent=match.phase==='done'?'Return to Arena':'Concede';
  if(match.replacement&&!blocked()&&byId('squadSwitchPanel').hidden)panel('switch');
  tick();
 }
 function tick(){
  if(!active||!match)return;
  if(match.channel==='practice'){native.controls(match,blocked(),playing);return;}
  const remaining=match.phase==='active'?Math.max(0,Math.ceil((Date.parse(match.deadline)-Date.now())/1000)||0):0;
  const status=byId('pvpArtStatus');
  if(status){
    const images=root.querySelectorAll('#playerBattleMonster img,#enemyBattleMonster img');
    if(match.phase==='active')status.hidden=!Array.from(images).some(img=>!img.complete);
  }
  byId('pvpTimer').textContent=match.phase==='active'?'Turn '+match.turn+' · '+remaining+'s':
    playing?'Turn '+match.turn:match.result||'Complete';
 }
 function panel(group){
  const id=group==='items'?'battleItemsPanel':'squadSwitchPanel',box=byId(id),other=byId(group==='items'?'squadSwitchPanel':'battleItemsPanel');
  if(!box.hidden){box.hidden=true;return;}
  other.hidden=true;for(const menu of ['overloadPanel','fieldMenu','turnTactics'])byId(menu).open=false;
  box.replaceChildren();const h=d.createElement('p');h.textContent=group==='items'?'Battle item stock (this match only)':match.replacement?'Your Scanborn was defeated. Choose a replacement.':'Choose a healthy reserve. Switching costs a turn.';box.append(h);
  for(const a of match.actions.filter(a=>a.group===group)){
    const btn=d.createElement('button');btn.type='button';btn.dataset.pvpAction=a.id;btn.disabled=!a.available;
    btn.textContent=a.name+(a.count!=null?' × '+a.count:'');
    if(group==='switch'){const member=match.team[Number(a.id.split(':')[1])];if(member)btn.textContent+=' · '+member.hp+'/'+member.maxHp+' HP · '+member.signal+' Signal';}
    box.append(btn);
  }
  const close=d.createElement('button');close.type='button';close.dataset.pvpClose=id;close.textContent='Close';box.append(close);box.hidden=false;
 }
 function exit(){
  if(!active||busy||playing||interrupted)return;
  if(match.phase==='done')submit('dismiss');
  else if(w.confirm(match.ranked?'Concede this ranked battle? This counts as a defeat.':'Concede this battle?'))submit('exit');
 }
 function capture(e){
  if(!active)return;
  const btn=e.target.closest?.('button');if(!btn||!root.contains(btn))return;
  // Even unexpected native buttons cannot change local progression during PvP.
  e.preventDefault();e.stopImmediatePropagation();
  if(match.channel==='practice'){
    if(['routeContinue','routeRetry','practiceLeave','pvpExitBattle'].includes(btn.id)){
      // The local arena validates its settled outcome independently of the
      // visual controller's flags, which may lag after result presentation.
      if(btn.id!=='pvpExitBattle'||!busy&&!playing&&!interrupted)native.leave(btn.id);
      return;
    }
  }else if(btn.id==='pvpExitBattle'||btn.id==='battleAgainButton'){exit();return;}
  if(btn.dataset.pvpClose){byId(btn.dataset.pvpClose).hidden=true;return;}
  if(blocked())return;
  if(btn.id==='battleItemsButton'){panel('items');return;}
  if(btn.id==='squadSwitchButton'){panel('switch');return;}
  if(btn.dataset.pvpAction){
    for(const menu of ['overloadPanel','fieldMenu','turnTactics'])byId(menu).open=false;
    action(btn.dataset.pvpAction);
  }
 }
 root.addEventListener('click',capture,true);
 root.addEventListener('change',e=>{if(active&&(e.target.id==='weatherChoice'||e.target.id==='hazardChoice')){e.stopImmediatePropagation();refreshField();}},true);
 // Keep the HUD in playback mode through the native result poses. Repeated
 // snapshots and clock ticks must not disclose the outcome during this wait.
 function finishMatch(){
  const generation=token;
  playing=true;
  const complete=()=>{
    if(!active||generation!==token)return;
    playing=false;
    drawControls();
  };
  try{
    const presentation=native.result(match);
    if(presentation?.then)presentation.then(complete,complete);
    else playing=false;
  }catch{playing=false;}
 }
 async function playEvents(generation){
  if(playing||!active)return;
  playing=true;drawControls();
  try{
    while(active&&generation===token){
      const next=(match.events||[]).find(e=>e.seq===shownSeq+1);
      if(!next)break;
      const previous=shownFrame;
      try{await native.animate(next,previous,match);}catch{/* visual failure never changes results */}
      if(!active||generation!==token)return;
      shownSeq=next.seq;shownFrame=next.frame;
      try{native.frame(shownFrame,match);}catch{}
      const defeated=['a','b'].filter(s=>previous?.[s]?.hp>0&&shownFrame?.[s]?.hp===0);
      if(defeated.length){
        await wait(150);
        if(!active||generation!==token)return;
        for(const seat of defeated)native.defeat?.(seat===match.seat?'player':'enemy',shownFrame[seat].name);
      }
      await wait(defeated.length?3450:next.move==='Replacement'||next.switched?650:550);
    }
  }finally{
    if(active&&generation===token){
      playing=false;
      // Reconcile from the authoritative snapshot if bounded history was missed.
      shownSeq=match.eventSeq||shownSeq;shownFrame=frameFrom(match);
      if(shownFrame)native.frame(shownFrame,match);
      if(match.phase==='done')finishMatch();
      drawControls();
    }
  }
 }
 function present(m){
  if(!m||!['active','done'].includes(m.phase)||!frameFrom(m)){if(active)stop();return false;}
  if(!active){
    // The opponent is first known from the server snapshot. Warm both leads
    // immediately, but always mount and enable controls independently of art.
    for(const name of [m.team?.[m.active]?.name,m.enemyTeam?.[m.enemyActive]?.name]){
      try{w.ScanbornArtwork?.warmBattle(name);}catch{}
    }
    if(!native.mount(m))return false;
    active=true;token++;match=m;shownSeq=m.eventSeq||0;shownFrame=frameFrom(m);
    byId('pvpBattleHeader').hidden=false;native.frame(shownFrame,m);
    byId('battleLog').textContent=m.phase==='done'?'Battle complete.':m.note||'Choose your move.';
    if(m.phase==='done')finishMatch();
    drawControls();return true;
  }
  if(match.id!==m.id){stop();return present(m);}
  match=m;
  if(!playing){
    if((m.eventSeq||0)>shownSeq&&(m.events||[]).some(e=>e.seq===shownSeq+1))void playEvents(token);
    else{shownSeq=m.eventSeq||shownSeq;shownFrame=frameFrom(m);native.frame(shownFrame,m);if(m.phase==='done')finishMatch();}
  }
  drawControls();return true;
 }
 function stop(){
  if(!active)return;
  active=false;token++;playing=false;match=null;shownSeq=0;shownFrame=null;
  try{
  byId('pvpBattleHeader').hidden=true;
  byId('pvpBattleHeader').style.removeProperty('height');
  byId('pvpBattleHeader').style.removeProperty('box-sizing');
  if(byId('pvpArtStatus'))byId('pvpArtStatus').hidden=true;
  for(const btn of root.querySelectorAll('[data-pvp-action]')){delete btn.dataset.pvpAction;delete btn.dataset.lastPvpLabel;}
  // A local duel replaces the move grid with its outcome before Continue.
  // The item button no longer exists at that point; still unmount the arena.
  byId('weatherChoice')?.replaceChildren();byId('hazardChoice')?.replaceChildren();
  const items=byId('battleItemsButton');if(items)items.hidden=false;
  }finally{native.unmount()}
 }
 return {present,stop,tick,isActive:()=>active,setBusy:(b,i,f=false)=>{busy=b;interrupted=i;failedAction=f;drawControls();}};
}
w.ScanbornOnlineBattleView={create};
})(window,document);
;

// ── training-match.js ──
// A self-contained, replayable practice match. Snapshots follow the online
// battle view contract. Neither side is a collection or save-game object.
const createTrainingMatch=(()=>{
 let serial=0;
 const moves={
  physical:{accuracy:100,crit:5,gain:20,power:1},
  slam:{name:'Surge Slam',accuracy:80,crit:12,gain:10,power:1.5,priority:-1},
  energy:{accuracy:95,crit:5,cost:35,power:1,energy:true},
  breaker:{name:'Rift Breaker',accuracy:90,crit:5,cost:55,power:1.55,pierce:true},
  jab:{name:'Quick Jab',accuracy:100,crit:5,gain:5,power:.6,priority:1},
  Guard:{gain:30,priority:2},
  Role:{name:'Fortify',cost:40,priority:2},
  Signature:{name:'Healing Wave',priority:1},
  Surge:{name:'Tidal Vice',power:1.9,accuracy:100,crit:0,energy:true}
 };
 const names={
  a:{physical:'Fin Snap',energy:'Bubble Jet',Guard:'Crossed Guard'},
  b:{physical:'Ember Bite',energy:'Fire Spark',Guard:'Guard'}
 };
 const plans={
  focus:['Focus','attack',1],brace:['Brace','defence',1],haste:['Accelerate','speed',1],
  expose:['Expose','defence',-1],slow:['Slow','speed',-1]
 };
 const boosts={amplify:'Amplify',heal:'Reconstruct',firewall:'Phase Shield',reboot:'Reboot',disrupt:'Disrupt'};
 function freeze(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
   for(const key of Object.keys(value))freeze(value[key]);
   Object.freeze(value);
  }
  return value;
 }
 function fighter(name,familyId,role,hp,speed,passive){
  return {name,familyId,role,hp,maxHp:hp,level:50,rarity:'Common',speed,passive,signal:20,
   guard:false,shield:false,specialUsed:false,disruptedUntil:0,condition:null,stages:{attack:0,defence:0,speed:0}};
 }
 const meter=()=>({charge:0,used:false,amplify:false,firewall:false});
 const scale=n=>n<0?2/(2-n):1+n/2;
 function charge(m,n){
  m.charge=Math.min(100,m.charge+(m.used==='surge'?Math.min(5,Math.floor(.3*n)):n));
 }
 return function createTrainingMatch(dusk=false,star=false,deep=false,kiln=false,origin=false,finale=false){
  const id=(finale?'skyvault-duel-':origin?'origin-duel-':kiln?'crucible-duel-':deep?'archive-duel-':star?'orrery-duel-':dusk?'beacon-duel-':'riven-practice-')+(++serial);
  const opponent=finale?'Krakenor':origin?'Solmystra':kiln?'Lavabastion':deep?'Abyssalord':star?'Prismwing':dusk?'Riptalon':'Riven';
  const foeMoves=finale?{physical:'Abyssal Grapple',energy:'Ocean Crush',Guard:'Guard'}:origin?{physical:'Solar Sweep',energy:'Sunbeam Nova',Guard:'Solar Guard'}:kiln?{physical:'Lava Maul',energy:'Magma Burst',Guard:'Guard'}:deep?{physical:'Abyssal Crush',energy:'Ocean Maelstrom',Guard:'Foreleg Guard'}:star?{physical:'Prism Wing',energy:'Rainbow Ray',Guard:'Wing Guard'}:dusk?{physical:'Riptide Bite',energy:'Tidal Surge',Guard:'Fin Guard'}:names.b;
  const a=fighter('Tideclaw','water','tank',finale?262:origin?198:kiln?182:deep?177:star?168:dusk?158:136,85,'tide');
  const b=finale?fighter('Krakenor','water','guardian',372,92,'undertow'):origin?fighter('Solmystra','light','guardian',288,98,'mirror'):kiln?fighter('Lavabastion','fire','guardian',340,61,'molten'):deep?fighter('Abyssalord','water','guardian',242,65,'depth'):star?fighter('Prismwing','light','guardian',204,97,'refraction'):dusk?fighter('Riptalon','water','guardian',185,76,'tide'):fighter('Emberfang','fire','attacker',162,110,'blaze');
  const oa=meter(),ob=meter(),field={weather:null,hazards:{}},events=[];
  if(finale)field.vault={since:0,anchors:0};
  let turn=1,current,seed=finale?237:origin?159:kiln?227:deep?138:star?412:127;
  // Same rolls on a retry, so the tutorial can teach a repeatable sequence.
  function roll(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed*100/4294967296}
  function frame(){
   // Only clone this frame. Earlier frames are already immutable.
   return freeze(JSON.parse(JSON.stringify({a,b,ia:0,ib:0,field,oa,ob,turn})));
  }
  // The molten shell cancels Aqua's advantage until it cools. Disrupt
  // bypasses the shell, but only rain captures the heat of Caldera Wall.
  function kilnFactor(own){
   if(!own)return field.weather?.key==='rain' ? .75 : 1;
   return field.weather?.key==='rain'?2.5:b.disruptedUntil>turn?2:1
  }
  function move(side,key){
   const m=moves[key],own=side==='a',who=own?a:b;
   // Aqua is neutral here. Rain helps both water attacks. Riptalon's
   // secondary Wind element keeps Tidal Surge independent of weather.
   // The dome refracts sunlight. Rain buffers Prismwing's beams and boosts Aqua.
   const factor=m.pierce?1:finale||origin?(own&&field.weather?1.25:1):kiln?kilnFactor(own):deep?(field.weather&&(own||!m.energy)?1.25:1):star?(field.weather?(own?1.25:m.energy ? .8 : 1):1):dusk?(field.weather&&(own||!m.energy)?1.25:1):own?(field.weather?2.5:2):(field.weather ? .375 : .5);
   return {id:key,name:(own?names.a:foeMoves)[key]||m.name,group:key==='jab'?'tactics':key==='Surge'?'overload':'moves',
    ...m,factor:m.power?factor:null,available:who.signal>=(m.cost||0)&&
     (key!=='Signature'||(!who.specialUsed&&who.hp<who.maxHp))&&
     (key!=='Surge'||(oa.charge===100))};
  }
  function actions(){
   const opts=Object.keys(moves).map(k=>move('a',k));
   for(const [key,[name,stat,amount]] of Object.entries(plans)){
    const target=amount>0?a:b;
    opts.push({id:'Plan:'+key,group:'tactics',name,cost:15,stat,amount,available:a.signal>=15&&Math.abs(target.stages[stat]+amount)<=3});
   }
   // Entry traps have no targets in a one-on-one lesson.
   opts.push({id:'Field:weather:rain',group:'field',name:'Heavy Rain',cost:20,available:a.signal>=20},
    {id:'Field:clear',group:'field',name:'Clear Field',cost:10,available:a.signal>=10&&!!field.weather});
   const can={amplify:!oa.amplify,heal:a.hp<a.maxHp,firewall:!oa.firewall,
    reboot:!!a.condition||Object.values(a.stages).some(n=>n<0),disrupt:b.disruptedUntil<=turn};
   for(const [key,name] of Object.entries(boosts)){
    opts.push({id:'Overload:'+key,group:'overload',name,available:oa.charge===100&&can[key]});
   }
   return opts;
  }
  function snapshot(){
   const f=frame(),done=!a.hp||!b.hp;
   return freeze({id,mode:'casual',seat:'a',opponent,channel:'practice',ranked:false,turn,
    phase:done?'done':'active',result:done?(a.hp?'Victory':'Defeat'):null,locked:false,
    replacement:false,enemyReplacement:false,active:0,enemyActive:0,team:[f.a],enemyTeam:[f.b],
    signal:a.signal,enemySignal:b.signal,field:f.field,overload:f.oa,enemyOverload:f.ob,
    actions:done?[]:actions(),events:events.slice(),eventSeq:events.length,
    note:events.length?events[events.length-1].note:finale?'Krakenor coils around the vault.':origin?'Solmystra stands on the mirror lake.':kiln?'Lavabastion guards the Crucible.':deep?'Abyssalord keeps watch over the archive.':star?'Prismwing unfolds its wings.':dusk?'Riptalon guards the beacon.':'Riven sends out Emberfang.'});
  }
  function attack(e,m,who,foe,ownMeter,otherMeter){
   e.targeted=true;
   // Re-read the field on impact. Tideclaw can call rain just before
   // the wall falls, or clear it, changing the outcome of this same turn.
   if(kiln&&!m.pierce)m={...m,factor:kilnFactor(who===a)};
   const quenched=m.id==='Wall'&&field.weather?.key==='rain';
   if(quenched){
    m.power*=.44;
    otherMeter.charge=100;
   }
   if(m.accuracy<100&&roll()>=m.accuracy){e.hit=false;return 'missed'}
   who.signal=Math.min(100,who.signal+(m.gain||0));
   e.critical=m.crit>0&&roll()<m.crit;
   e.typed=m.factor>1;
   e.amplified=ownMeter.amplify;ownMeter.amplify=false;
   const guard=foe.guard;foe.guard=false;
   // A shield absorbs damage. A timed guard also frees an anchor even
   // when the player uses a scanner shield on that same turn.
   const freed=m.id==='Undertow'&&guard&&field.vault.anchors>0;
   if(freed){
    field.vault.anchors--;
    otherMeter.charge=100;
   }
   e.firewallBlocked=otherMeter.firewall;otherMeter.firewall=false;
   if(e.firewallBlocked){
    if(freed)return 'Anchor broken · Overload ready';
    // A scanner shield is consumed first. Still honour a correctly timed
    // Guard when the player combines both defences on an eclipse turn.
    if(quenched||m.id==='Eclipse'&&guard){
     otherMeter.charge=100;
     return 'shielded · Overload ready'
    }
    return 'blocked by Phase Shield'
   }
   // Fixed training stats keep this introductory fight winnable. Affinity,
   // weather, attack and defence stages, guard and criticals still apply.
   const base=finale?(who===a?(m.energy?30:22):(m.energy?24:19)):origin?(who===a?(m.energy?27:20):(m.energy?23:20)):kiln?(who===a?(m.energy?20:15):(m.energy?25:21)):deep?(who===a?(m.energy?25:20):(m.energy?20:19)):star?(who===a?(m.energy?24:19):(m.energy?20:16)):dusk?(who===a?(m.energy?23:18):(m.energy?21:17)):who===a?(m.energy?17:14):(m.energy?26:22);
   const rise=who.disruptedUntil>turn?1:
    who.passive==='tide'&&m.energy&&who.hp<who.maxHp*.5?1.2:
    who.passive==='blaze'&&who.hp<who.maxHp*.3?1.3:1;
   const raw=base*m.power*m.factor*rise*scale(who.stages.attack)/scale(foe.stages.defence)*
    (m.pierce?1/.65:1)*(e.amplified?1.5:1)*(e.critical?1.5:1);
   const amount=Math.round(raw);
   e.damage=Math.min(foe.hp,Math.max(1,guard?Math.ceil(amount*(m.pierce ? .8 : .5)):amount));
   // Krakenor cannot be knocked out before the second anchor breaks.
   // The next turn starts the second pattern, regardless of speed order.
   if(finale&&who===a){
    const vault=field.vault;
    if(!vault.since&&foe.hp-e.damage<=foe.maxHp/2){
     vault.since=turn+1;vault.anchors=2;
    }
    if(vault.anchors)e.damage=Math.min(e.damage,foe.hp-1)
   }
   foe.hp-=e.damage;
   charge(ownMeter,10+(e.typed?5:0)+(foe.hp===0?15:0));
   charge(otherMeter,8+(guard?12:0));
   if(m.id==='Surge')who.hp=Math.min(who.maxHp,who.hp+Math.ceil(e.damage*.35));
   if(freed&&foe.hp)return '−'+e.damage+' HP · Anchor broken · Overload ready';
   if(finale&&who===a&&field.vault.since===turn+1)return '−'+e.damage+' HP · Two anchors rise';
   if(finale&&who===a&&field.vault.anchors&&foe.hp===1)return 'Anchor holds · Guard the Undertow';
   if(quenched&&foe.hp)return 'Cooled, −'+e.damage+' HP · Overload ready';
   if(m.id==='Eclipse'&&guard&&foe.hp){
    otherMeter.charge=100;
    return 'guarded, −'+e.damage+' HP · Overload ready';
   }
   if(m.id==='Disruption'&&!guard&&foe.hp&&foe.stages.speed>-3){
    foe.stages.speed--;return '−'+e.damage+' HP · Speed fell';
   }
   if(origin&&m.id==='jab'&&turn%7===6&&foe.hp){
    ownMeter.charge=100;
    return '−'+e.damage+' HP · Echo broken · Overload ready'
   }
   return (e.critical?'critical hit, ':'')+(guard?'guarded, ':'')+'−'+e.damage+' HP';
  }
  function resolve(side,m){
   const own=side==='a',who=own?a:b,foe=own?b:a,prior=who.hp;
   const e={seq:events.length+1,turn,side,move:m.id,name:m.name,performed:true,hit:true,switched:false,
    targeted:false,critical:false,typed:false,damage:0,amplified:false,firewallBlocked:false};
   who.signal-=m.cost||0;
   let note='';
   if(m.group==='overload'){
    oa.charge=0;oa.used=m.id==='Surge'?'surge':m.id.slice(9);
   }
   if(m.power)note=attack(e,m,who,foe,own?oa:ob,own?ob:oa);
   else if(m.id==='Guard'||m.id==='Role'){
    who.guard=true;who.signal=Math.min(100,who.signal+(m.gain||15));note='guard up';
   }else if(m.id==='Signature'){
    who.specialUsed=true;who.hp=Math.min(who.maxHp,who.hp+Math.ceil(who.maxHp*.35));
   }else if(m.stat){
    e.targeted=m.amount<0;
    const target=e.targeted?foe:who;
    target.stages[m.stat]+=m.amount;
    note=target.name+' '+m.stat+(e.targeted?' fell':' rose');
   }else if(m.group==='field'){
    field.weather=m.id==='Field:clear'?null:{key:'rain',until:turn+4};
    note=field.weather?(finale||origin?'Aqua attacks gain 25%':kiln?'Shell cooled · Aqua ×2.5':deep?'Aqua attacks gain 25%':star?'Aqua rises, light beams weaken':dusk?'Aqua attacks gain 25%':'Aqua rises, Pyro weakens'):'weather cleared';
   }else if(m.id==='Overload:amplify')oa.amplify=true;
   else if(m.id==='Overload:firewall')oa.firewall=true;
   else if(m.id==='Overload:heal')a.hp=Math.min(a.maxHp,a.hp+Math.ceil(a.maxHp*.4));
   else if(m.id==='Overload:disrupt'){e.targeted=true;b.disruptedUntil=turn+3;note=b.name+'’s passive is suppressed'}
   else if(m.id==='Overload:reboot'){
    a.condition=null;
    for(const k of Object.keys(a.stages))a.stages[k]=Math.max(0,a.stages[k]);
   }
   e.healed=who.hp-prior;
   e.note=who.name+' used '+m.name+(note?' · '+note:'')+(e.healed?' · +'+e.healed+' HP':'');
   e.frame=frame();events.push(freeze(e));
  }
  // Riptalon keeps a five-turn tide. Telegraph the guard and the dive
  // through the turn counter that drives the prompts, including on retry.
  function guardian(){
   if(turn%5===3&&!b.guard)return move('b','Guard');
   if(turn%5===0)return {id:'Cyclone',name:'Cyclone Dive',power:2.1,accuracy:100,crit:0,factor:field.weather?1.25:1};
   if(turn%5===4)return {id:'Spiral',name:'Spiral Current',gain:15,energy:true,power:.45,accuracy:100,crit:5,factor:1};
   return move('b',turn%5===2&&b.signal>=35?'energy':'physical');
  }
  // Three rays feed the orrery. The glass shields the second turn.
  // One turn before the cascade, Prism Disruption slows an unguarded foe.
  function stargazer(){
   const beam=field.weather ? .8 : 1;
   switch(turn%6){
    case 1:return move('b','physical');
    case 2:return move('b','Guard');
    case 3:return {id:'Disruption',name:'Prism Disruption',power:.68,gain:15,energy:true,accuracy:100,crit:0,factor:beam};
    case 4:return {id:'Cascade',name:'Mirage Cascade',power:2.25,energy:true,accuracy:100,crit:0,factor:beam};
    case 5:return move('b',b.signal>=35?'energy':'physical');
    default:return {id:'Flare',name:'Prismatic Flare',power:1.15,energy:true,accuracy:100,crit:0,factor:beam}
   }
  }
  // The archive has a seven-turn rhythm. Darkness on the fifth beat
  // telegraphs the eclipse. Timing a block recharges Tideclaw's scanner.
  function leviathan(){
   const tide=field.weather?1.25:1;
   switch(turn%7){
    case 1:return move('b','physical');
    case 2:return move('b','Guard');
    case 3:return move('b',b.signal>=35?'energy':'physical');
    case 4:return {id:'Pulse',name:'Pulse Rush',power:.65,gain:15,energy:true,accuracy:100,crit:0,factor:tide};
    case 5:return {id:'Eclipse',name:'Trench Eclipse',power:2.85,energy:true,accuracy:100,crit:0,factor:1};
    case 6:return {id:'Rend',name:'Trench Rend',power:.77,pierce:true,accuracy:100,crit:0,factor:1};
    default:return {id:'Armour',name:'Trench Armour',gain:15,power:.94,accuracy:100,crit:0,factor:tide}
   }
  }
  // The second beat is a safe weather window. The cooled wall feeds the
  // scanner, leaving one turn of rain to return the energy as Tidal Vice.
  function bastion(){
   switch(turn%6){
    case 1:return move('b','physical');
    case 2:return move('b','Guard');
    case 3:return move('b',b.signal>=35?'energy':'physical');
    case 4:return {id:'Rampart',name:'Lava Rampart',power:.87,gain:15,accuracy:100,crit:0};
    case 5:return {id:'Wall',name:'Caldera Wall',power:3.2,energy:true,accuracy:100,crit:0};
    default:return {id:'Hammer',name:'Molten Hammer',power:.8,pierce:true,accuracy:100,crit:0,factor:1}
   }
  }
  // On the sixth turn the mirror throws back the last hit from Tideclaw.
  // Quick Jab always lands first, even without a speed boost. Disrupt only
  // removes the reflected part, leaving the base Solar Echo intact.
  function mirror(){
   switch(turn%7){
    case 1:return move('b','physical');
    case 2:return move('b','Guard');
    case 3:return move('b',b.signal>=35?'energy':'physical');
    case 4:return {id:'Thread',name:'Solar Thread',power:2.7,energy:true,accuracy:100,crit:0,factor:1};
    case 5:return {id:'Arc',name:'Razor Arc',power:.86,gain:15,accuracy:100,crit:0,factor:1};
    case 6:{
     let echo=0;
     if(b.disruptedUntil<=turn){
      for(let n=events.length-1;n>=0;n--){
       const hit=events[n];
       if(hit.side==='a'&&hit.damage){echo=Math.min(36,hit.damage);break}
      }
     }
     return {id:'Echo',name:'Solar Echo',power:1+echo/23,energy:true,accuracy:100,crit:0,factor:1}
    }
    default:return {id:'Flash',name:'Flash Strike',priority:1,power:.72,gain:10,accuracy:100,crit:0,factor:1}
   }
  }
  // The second pattern begins on the turn after crossing half HP.
  // An anchor stays put until Guard catches an Undertow. No timer or
  // speed bonus is needed. A missed release repeats every four turns.
  function kraken(){
   const v=field.vault;
   const strike=(id,name,power,energy=false)=>({id,name,power,energy,accuracy:100,crit:0,factor:1});
   if(v.since){
    switch((turn-v.since)%4){
     case 0:return strike('Disruption','Trench Disruption',.7,true);
     case 1:return strike('Undertow','Abyssal Undertow',2.65,true);
     case 2:return {...strike('Flash','Flash Strike',.72),priority:1};
     default:return strike('Arc','Razor Arc',1.1)
    }
   }
   switch(turn%5){
    case 1:return move('b','physical');
    case 2:return move('b','Guard');
    case 3:return move('b','energy');
    case 4:return strike('Arc','Razor Arc',.85);
    default:return strike('Resonance','Abyssal Resonance',2.25,true)
   }
  }
  function riven(){
   // On longer rematches Riven can demonstrate a defence drop and Reboot.
   if(turn%7===0&&b.signal>=15&&a.stages.defence>-3)
    return {id:'Plan:expose',name:'Expose',cost:15,stat:'defence',amount:-1};
   if(turn%5===3&&!b.guard&&b.hp>b.maxHp/2)return move('b','Guard');
   if(turn%5===4)return move('b','slam');
   if(turn%5===0)return move('b','jab');
   return move('b',b.signal>=35?'energy':'physical');
  }
  function play(key){
   const choice=current.actions.find(m=>m.id===key&&m.available);
   if(!choice)return current;
   if(key.startsWith('Overload:'))resolve('a',choice);
   else{
    const counter=finale?kraken():origin?mirror():kiln?bastion():deep?leviathan():star?stargazer():dusk?guardian():riven();
    const speed=(who,m)=>(m.priority||0)*1000+who.speed*scale(who.stages.speed);
    const first=speed(a,choice)>=speed(b,counter);
    resolve(first?'a':'b',first?choice:counter);
    const interrupted=counter.id==='Echo'&&first&&choice.id==='jab';
    if(a.hp&&b.hp&&!interrupted)resolve(first?'b':'a',first?counter:choice);
    if(a.hp&&b.hp){
     turn++;
     if(field.weather&&turn>field.weather.until)field.weather=null;
    }
   }
   current=snapshot();return current;
  }
  function suggest(){
   const ready=key=>current.actions.some(m=>m.id===key&&m.available);
   if(current.phase==='done')return null;
   if(finale){
    const v=field.vault,beat=v.since?(turn-v.since)%4:turn%5;
    if(v.since?beat===1:beat===0)return 'Guard';
    if(ready('Signature')&&a.hp<=65&&!(ready('Surge')&&v.since&&beat===2&&a.hp>14))return 'Signature';
    const wall=b.guard||(!v.since&&beat===2);
    if(ready('Surge')&&!wall)return 'Surge';
    if(ready('breaker')&&wall)return 'breaker';
    if(ready('energy')&&!wall)return 'energy';
    return 'physical'
   }
   if(origin){
    const beat=turn%7;
    if(beat===6)return 'jab';
    if(beat===4&&!a.guard)return 'Guard';
    if(a.hp<=47&&ready('Signature'))return 'Signature';
    if(ready('Surge')&&!b.guard&&beat!==2)return 'Surge';
    if(ready('breaker')&&(b.guard||beat===2))return 'breaker';
    if(ready('energy')&&!b.guard&&beat!==2)return 'energy';
    return 'physical';
   }
   if(kiln){
    const beat=turn%6;
    if(!b.guard&&beat!==2&&b.hp<=Math.round(15*kilnFactor(true)*scale(a.stages.attack)/scale(b.stages.defence)))return 'physical';
    if(a.hp<=46&&ready('Signature'))return 'Signature';
    if(beat>=2&&beat<=5&&!field.weather&&ready('Field:weather:rain'))return 'Field:weather:rain';
    if(beat===5&&!a.guard)return 'Guard';
    if(ready('Surge')&&!b.guard&&beat!==2)return 'Surge';
    if(b.guard&&ready('breaker'))return 'breaker';
    if(field.weather&&!b.guard&&beat!==2&&ready('energy'))return 'energy';
    return 'physical';
   }
   if(deep){
    if(b.hp<=20&&!b.guard&&turn%7!==2)return 'physical';
    if(turn%7===5&&!a.guard)return 'Guard';
    if(a.hp<=52&&ready('Signature'))return 'Signature';
    if(ready('Surge')&&!b.guard&&turn%7!==2)return 'Surge';
    if(ready('breaker')&&(b.guard||turn%7===2))return 'breaker';
    if(ready('energy')&&!b.guard&&turn%7!==2)return 'energy';
    return 'physical';
   }
   if(star){
    if(b.hp<=11&&!b.guard&&turn%6!==2)return 'jab';
    if(turn%6===4&&!a.guard)return 'Guard';
    if(a.hp<=65&&ready('Signature'))return 'Signature';
    if(ready('Surge')&&!b.guard&&turn%6!==2)return 'Surge';
    if(ready('breaker')&&(b.guard||turn%6===2))return 'breaker';
    if(ready('energy')&&!b.guard&&turn%6!==2)return 'energy';
    return 'physical';
   }
   if(dusk){
    if(b.hp<=10&&ready('jab'))return 'jab';
    if(b.hp<=18&&a.speed*scale(a.stages.speed)>=b.speed*scale(b.stages.speed))return 'physical';
    if(turn%5===0&&!a.guard)return 'Guard';
    if(a.hp<=54&&ready('Signature'))return 'Signature';
    if(ready('Surge')&&!b.guard&&turn%5!==3)return 'Surge';
    if(ready('breaker')&&(b.guard||turn%5===3))return 'breaker';
    if(ready('energy')&&!b.guard&&turn%5!==2&&turn%5!==3)return 'energy';
    return 'physical';
   }
   if(a.hp<=32&&ready('Signature'))return 'Signature';
   if(ready('Surge'))return 'Surge';
   if(b.hp<=16)return 'jab';
   if(ready('breaker')&&(b.guard||turn%5===3))return 'breaker';
   if(ready('energy')&&!b.guard)return 'energy';
   return 'physical';
  }
  current=snapshot();
  return {snapshot:()=>current,play,suggest};
 };
})();
;

// ── training-arena.js ──
'use strict';
// An integrated journey uses the parent arena. The local practice view remains
// available for older hosts and isolated chapter fixtures.
const beginTrainingBattle=(()=>{
 let finale=false,vault=null,origin=false,kiln=false,dusk=false,star=false,deep=false,skyLoop=0;
 let game,view,surface,current,round=0,ready=false,presented=false,shownTurn=1,shownCharge=0;
 const get=id=>surface.node(id),host=side=>get(side+'BattleMonster');
 const quiet=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const wait=ms=>new Promise(done=>setTimeout(done,quiet()?Math.min(45,ms):ms));
 const tools=['overloadPanel','fieldMenu','turnTactics'];
 const moveIds=['attackButton','surgeButton','elementalButton','breakerButton','roleMoveButton','defendButton','specialButton'];
 const sceneOpen=()=>!!game&&modal?.type==='trainingBattle';
 const settledOutcome=()=>sceneOpen()&&ready&&presented&&current?.phase==='done'?(current.team[0].hp>0?'won':'lost'):null;
 function detailsClose(except){
  for(const id of tools)if(id!==except)get(id).open=false
 }
 function message(text,hint){
  get('battleAnnouncement').textContent=text;get('battleMatchup').textContent=hint
 }
 function install(){
  const area=document.createElement('div');area.id='practiceUI';area.hidden=true;
  area.innerHTML=`
   <header id="pvpBattleHeader" hidden>
    <canvas id="practiceHead" width="32" height="34" aria-hidden="true"></canvas>
    <div><small id="pvpTimer"></small><strong id="pvpLiveInfo">Riven</strong></div>
    <span id="pvpActionStatus" aria-live="polite"></span>
    <button id="pvpExitBattle" type="button">Leave</button>
   </header>
   <div id="battleUtility">
    <details id="overloadPanel" name="battle-utility">
     <summary><span>Overload</span> <span id="practiceCharge"></span><progress id="practiceBar" aria-label="Scanner Overload" max="100" value="0"></progress></summary>
     <div class="battle-tool-body"><strong>Scanner Overload</strong>
      <p>Fill the meter by attacking, taking hits and guarding. At 100, pick a power or use Tideclaw’s ultimate.</p>
      <div class="powerGrid">
       <button data-overload="amplify">Amplify<span>Next hit +50%</span></button>
       <button data-overload="heal">Reconstruct<span>Heal 40% HP</span></button>
       <button data-overload="firewall">Phase Shield<span>Block a hit</span></button>
       <button data-overload="reboot">Reboot<span>Clear penalties</span></button>
       <button data-overload="disrupt">Disrupt<span>Block passive</span></button>
       <button data-overload="surge">Signature Surge<span id="surgeName"></span></button>
      </div><p id="surgeDescription"></p>
     </div>
    </details>
    <details id="fieldMenu" name="battle-utility">
     <summary>Field</summary>
     <div class="battle-tool-body"><strong>Field</strong><p id="fieldStatus" role="status" hidden></p>
      <label>Weather <select id="weatherChoice"></select></label><p id="weatherHint"></p>
      <button data-field="weather">Call weather · 20 Signal</button>
      <label>Entry hazard <select id="hazardChoice"></select></label><p id="hazardHint"></p>
      <button data-field="trap">Set trap · 15 Signal</button>
      <button data-field="clear">Clear field · 10 Signal</button>
      <p>No reserves in a one-on-one battle. Traps only trigger when an opponent switches in.</p>
     </div>
    </details>
    <details id="turnTactics" name="battle-utility">
     <summary>Tactics</summary>
     <div class="battle-tool-body"><strong>Tactics</strong>
      <p>Quick Jab earns 5 Signal. Each stat move costs 15 Signal.</p>
      <div class="powerGrid">
       <button data-plan="jab">Quick Jab<span>Move first</span></button>
       <button data-plan="focus">Focus<span>Attacks +1</span></button>
       <button data-plan="brace">Brace<span>Defences +1</span></button>
       <button data-plan="haste">Accelerate<span>Speed +1</span></button>
       <button data-plan="expose">Expose<span>Foe defences −1</span></button>
       <button data-plan="slow">Slow<span>Foe speed −1</span></button>
      </div><p id="moveStatsInfo"></p><p id="passiveInfo"></p>
     </div>
    </details>
   </div>
   <div hidden><span id="moveHint"></span><span id="battleTurnStatus"></span>
    <div id="battleLog"></div><div id="battleItemsPanel" hidden></div><div id="squadSwitchPanel" hidden></div>
   </div>`;
  get('battleArena').append(area);
  for(const id of tools)get(id).addEventListener('toggle',()=>{if(get(id).open)detailsClose(id)});
  get('battleArena').addEventListener('pointerdown',e=>{if(sceneOpen()&&!e.target.closest('details'))detailsClose()});
  view=window.ScanbornOnlineBattleView.create({mount,frame,controls,animate,defeat,result,unmount,leave},submit);
  window.addEventListener('keydown',keys,true);
  window.addEventListener('resize',()=>{if(sceneOpen())stage()});
  if(window.ResizeObserver)new ResizeObserver(()=>{if(sceneOpen())stage()}).observe(get('routeStage'))
 }
 function mount(m){
  if(!sceneOpen())return false;
  const {root,portrait}=surface;
  document.getElementById('frame').inert=true;
  root.dataset.training='true';root.dataset.mode='moves';root.dataset.state='loading';
  root.setAttribute('aria-label',finale?'Sky Vault · Krakenor':origin?'Mirror lake duel · Solmystra':kiln?'Crucible duel · Lavabastion':deep?'Archive duel · Abyssalord':star?'Orrery duel · Prismwing':dusk?'Beacon duel · Riptalon':'Training Arena · Riven');root.hidden=false;
  get('routeHeader').hidden=true;get('routeTools').hidden=true;
  get('practiceUI').hidden=false;get('battleUtility').inert=false;
  get('routeFinish').hidden=true;get('routeFinish').replaceChildren();
  const grid=get('battleControls');grid.dataset.mode='training';
  grid.innerHTML=moveIds.concat(['battleItemsButton','squadSwitchButton']).map(id=>'<button type="button" id="'+id+'"></button>').join('');
  get('squadSwitchButton').hidden=true;
  const ctx=get('practiceHead').getContext('2d');
  ctx.clearRect(0,0,32,34);if(finale)drawSkyAnchor(ctx,16,17,12,true);else if(origin)drawOriginBadge(ctx);else if(kiln)drawCrucibleBadge(ctx);else if(deep)drawVaultBadge(ctx);else if(star)drawOrreryBadge(ctx);else if(dusk)drawBeaconBadge(ctx);else drawActor(ctx,'riven',16,34,'down',0,0);
  portrait(host('player'),m.team[0].name);portrait(host('enemy'),m.enemyTeam[0].name);
  root.focus({preventScroll:true});message('Tideclaw vs '+m.enemyTeam[0].name,'Preparing your first move…');
  return true
 }
 function frame(s){
  if(!sceneOpen())return;
  const echo=shownTurn%7===6,dark=shownTurn%7===5,wall=shownTurn%6===5;shownTurn=s.turn||shownTurn;
  shownCharge=s.oa?.charge||0;
  paintCharge();
  for(const [side,row] of [['player',s.a],['enemy',s.b]]){
   surface.vitals({[side]:{...row,familyId:row.name,maxHP:row.maxHp}},side)
  }
  const weather=s.field?.weather;
  const changed=finale&&(vault?.since!==s.field.vault.since||vault?.anchors!==s.field.vault.anchors);
  if(finale)vault=s.field.vault;
  const wet=weather?.key==='rain'&&weather.until>=s.turn;
  if(changed||surface.root.dataset.rain!==String(!!wet)||(origin&&echo!==(shownTurn%7===6))||(deep&&dark!==(shownTurn%7===5))||(kiln&&wall!==(shownTurn%6===5))){surface.root.dataset.rain=String(!!wet);stage()}
 }
 function paintCharge(){
  get('practiceCharge').textContent=shownCharge===100?'Ready':shownCharge+' / 100';
  get('practiceBar').value=shownCharge;
  get('overloadPanel').classList.toggle('ready',shownCharge===100)
 }
 function hint(m,id){
  const move=m.actions.find(a=>a.id===id);
  if(id==='Field:weather:rain')return 'Open Field and call Heavy Rain.';
  if(id==='physical')return 'Fin Snap builds 20 Signal.';
  if(id==='Guard')return 'Guard reduces damage and builds 30 Signal.';
  if(id==='energy')return finale||origin||kiln||deep||star||dusk?'Bubble Jet uses 35 Signal for a stronger hit.':'Bubble Jet spends 35 Signal. Aqua beats Pyro.';
  if(id==='breaker')return 'Rift Breaker punches through Guard.';
  if(id==='Surge')return 'Open Overload and use Tidal Vice.';
  if(id==='jab')return 'Open Tactics and use Quick Jab to go first.';
  return move?'Try '+move.name+'.':'Choose your next move.'
 }
 function controls(m,blocked,playing){
  if(!sceneOpen())return;
  const {root}=surface;
  const done=m.phase==='done'&&presented&&!playing;
  const locked=blocked||!ready;
  paintCharge();
  root.dataset.state=done?(m.team[0].hp>0?'won':'lost'):!ready?'loading':locked?'acting':'ready';
  root.dataset.turn=shownTurn;
  get('pvpLiveInfo').textContent=m.opponent;
  if(finale){
   root.dataset.vaultPhase=vault?.since?'2':'1';
   root.dataset.anchors=String(vault?.anchors||0);
  }
  get('pvpTimer').textContent=(finale?(vault?.since?'PHASE 2':'PHASE 1'):origin?'SOURCE':kiln?'KILN':deep?'VAULT':star?'ORRERY':dusk?'BEACON':'PRACTICE')+'  ·  TURN '+shownTurn;
  get('pvpActionStatus').textContent=done?m.result:!ready?'Preparing…':locked?'Resolving turn':'Your move';
  const leaveButton=get('pvpExitBattle');
  leaveButton.textContent='Leave';leaveButton.hidden=done;leaveButton.disabled=locked;
  get('battleUtility').inert=locked||done;
  const choice=locked?'':game.suggest();
  get('overloadPanel').classList.toggle('coach',choice==='Surge');
  get('turnTactics').classList.toggle('coach',choice==='jab');
  const adviseRain=choice==='Field:weather:rain';
  get('fieldMenu').classList.toggle('coach',adviseRain);
  get('fieldMenu').querySelector('[data-field="weather"]').classList.toggle('coach',adviseRain);
  if(finale)get('passiveInfo').textContent='At half health Krakenor raises two anchors. Guard each Abyssal Undertow to break one and fill Overload. Both must break before you can win.';
  if(origin)get('passiveInfo').textContent='Solar Echo repeats up to 36 damage from your last hit. Use Quick Jab on the echo turn to break it and fill Overload.';
  if(kiln)get('weatherHint').textContent='Heavy Rain cools the shell for five turns. Caldera Wall fills Overload while rain is falling.';
  get('battleUtility').querySelector('[data-overload="surge"]').classList.toggle('coach',choice==='Surge');
  get('battleUtility').querySelector('[data-plan="jab"]').classList.toggle('coach',choice==='jab');
  if(done)return;
  for(const id of moveIds){
   const btn=get(id);
   if(!btn)continue;
   btn.classList.toggle('rv-choice',!locked&&btn.dataset.pvpAction===choice);
   if(locked)btn.disabled=true;
   const a=m.actions.find(entry=>entry.id===btn.dataset.pvpAction);
   if(!a)continue;
   // Keep all online move data on the accessible label. Use a short form
   // in narrow columns and a two-line variant for short landscape screens.
   btn.setAttribute('aria-label',btn.textContent);
   btn.title=btn.textContent;
   const cost=a.cost?('−'+a.cost):('+'+a.gain);
   const need=(a.cost||0)-m.signal;
   if(btn.classList.contains('core-move')){
    const short=a.name+'\n'+(need>0?'Need '+need:cost+' Signal');
    btn.dataset.short=short;
    btn.textContent=short+'\n'+a.accuracy+'% hit · '+a.crit+'% crit\n'+(a.pierce?'Guard pierce':(a.factor>1?'Strong':a.factor<1?'Resisted':'Neutral')+' ×'+a.factor)
   }else if(a.id==='Signature')btn.textContent=a.name+'\n'+(m.team[0].specialUsed?'Used':'Special');
   else btn.textContent=a.name+'\n'+(need>0?'Need '+need+' more':cost+' Signal');
  }
  if(locked){detailsClose();return}
  const wet=m.field?.weather,rounds=wet?.until-m.turn+1;
  if(finale){
   const v=m.field.vault,beat=v.since?(m.turn-v.since)%4:m.turn%5;
   const count=v.anchors===2?'2 anchors':v.anchors?'1 anchor':'Anchors down';
   const cue=v.since?[count+' · Undertow next turn','Abyssal Undertow · '+count,count+' · Flash Strike','Razor Arc incoming'][beat]:
    ['Abyssal Resonance incoming','Abyssal Grapple incoming','Krakenor raises Guard','Ocean Crush incoming','Abyssal Resonance next turn'][beat];
   let tip=hint(m,choice);
   if(choice==='Guard')tip=v.anchors?'Use Crossed Guard to break an anchor.':'Use Crossed Guard to soften the blow.';
   if(v.anchors&&m.enemyTeam[0].hp===1&&choice==='physical')tip='Hold out until you can guard Undertow.';
   message(cue,tip);return
  }
  if(origin){
   const beat=m.turn%7;
   const cue=['Flash Strike incoming','Solar Sweep incoming','Solmystra raises Solar Guard',
    'Solar Thread next turn','Solar Thread incoming','Solar Echo next turn','Mirror lit · Solar Echo'][beat];
   const tip=beat===6?'Open Tactics and use Quick Jab to break the echo.':
    beat===4&&choice==='Guard'?'Use Crossed Guard against Solar Thread.':hint(m,choice);
   message(cue,tip);return
  }
  if(kiln){
   const beat=m.turn%6;
   const cue=['Molten Hammer pierces Guard','Lava Maul incoming','Lavabastion raises its guard',
    'Magma Burst incoming','Caldera Wall next turn',wet?'Caldera Wall · Shell cooled':'Caldera Wall · Shell molten'][beat];
   const tip=beat===5&&wet&&choice==='Guard'?'Guard as the rain charges Overload.':hint(m,choice);
   message(cue,tip);return
  }
  if(deep){
   const phase=m.turn%7;
   const cue=['Trench Armour incoming','Foreleg Guard next turn','Abyssalord raises its guard',
    'Ocean Maelstrom incoming','Trench Eclipse next turn','Vault dark · Trench Eclipse','Trench Rend pierces Guard'][phase];
   message(cue,phase===5&&choice==='Guard'?'Guard to fill Scanner Overload.':hint(m,choice));return
  }
  if(star){
   const cue=['Prismatic Flare incoming',rounds>0?'Heavy Rain · '+rounds+' turns':'Wing Guard next turn',
    'Prismwing raises Wing Guard','Mirage Cascade next turn','Mirage Cascade incoming','Rainbow Ray incoming'][m.turn%6];
   message(cue,hint(m,choice));return
  }
  if(dusk){
   const tide=m.turn%5;
   const cue=tide===0?'Cyclone Dive incoming':tide===3?'Riptalon is guarding':
    tide===2?'Fin Guard next turn':tide===4?'Cyclone Dive next turn':rounds>0?'Heavy Rain · '+rounds+' turns':'Beacon duel · Turn '+m.turn;
   message(cue,hint(m,choice));return
  }
  const prompt=m.turn===1?'Riven  ·  Try the gold move':rounds>0?'Heavy Rain  ·  '+rounds+' turns left':'Your move  ·  Turn '+m.turn;
  message(prompt,hint(m,choice));
 }
 function submit(kind,id){
  if(!sceneOpen()||surface.root.dataset.state!=='ready'||!['move','boost'].includes(kind))return;
  if(!current.actions.some(a=>a.id===id&&a.available))return;
  detailsClose();surface.root.focus({preventScroll:true});
  current=game.play(id);view.present(current)
 }
 function keys(e){
  if(!sceneOpen()||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(k==='tab'||(e.target.tagName==='SELECT'&&k!=='escape'))return;
  if((k==='enter'||k===' ')&&['BUTTON','SUMMARY'].includes(e.target.tagName))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(e.repeat)return;
  const state=settledOutcome()||surface.root.dataset.state;
  if(state==='loading'||state==='acting')return;
  if(k==='escape'){
   if(tools.some(id=>get(id).open))detailsClose();else leave('pvpExitBattle');
   return
  }
  if(k==='enter'||k===' '||k==='e'){
   if(state==='won'||state==='lost')leave(state==='won'?'routeContinue':'routeRetry');
   else if(state==='ready')submit('move',game.suggest());
   return
  }
  if(state!=='ready')return;
  if(/^[1-7]$/.test(k))get(moveIds[Number(k)-1])?.click();
  const panel={o:'overloadPanel',f:'fieldMenu',t:'turnTactics'}[k];
  if(panel){detailsClose(panel);get(panel).open=!get(panel).open}
 }
 // Use the online queue's event sequence for both sides. The health bars update
 // on impact. The finishing poses stay onscreen until the queue permits results.
 async function animate(e,previous,m){
  const cycle=round;
  const us=e.side===m.seat,src=host(us?'player':'enemy'),dst=host(us?'enemy':'player');
  const fx=window.ScanbornStills,who=previous[e.side].name,ultimate=e.move==='Surge'||e.move==='Cyclone'||e.move==='Cascade'||e.move==='Eclipse'||e.move==='Wall'||e.move==='Thread'||e.move==='Undertow';
  const hit=e.targeted&&!e.move.startsWith('Plan:')&&!e.move.startsWith('Overload:');
  if(!e.performed)return;
  const self=e.move==='Guard'?'Guard':e.move==='Role'?'Fortify':e.move==='Signature'?'Healing Wave':
   ['Plan:brace','Overload:firewall'].includes(e.move)?'Brace':'Focus';
  message(who+'  ·  '+e.name,ultimate?'Signature Surge':e.move.startsWith('Overload:')?'Scanner power':'Turn '+e.turn+'  ·  '+(us?'Tideclaw’s move':m.opponent+'’s move'));
  if(us&&(ultimate||e.move.startsWith('Overload:'))){shownCharge=0;paintCharge()}
  if(ultimate)fx.surge(who,src);
  else if(hit)fx.move(dst,src,e.name);
  else fx.move(src,src,self);
  await wait(ultimate?2050:340);
  if(!sceneOpen()||cycle!==round)return;
  if(e.damage>0)fx.hit(dst,0);
  else if(e.firewallBlocked)fx.move(dst,dst,'Guard');
  frame(e.frame);
  const effect=e.note.split(' · ').slice(1).join('  ·  ');
  message(who+'  ·  '+e.name,effect|| (e.healed?'+'+e.healed+' HP':'Move complete'));
  await wait(ultimate?1030:660)
 }
 function defeat(side){
  if(!sceneOpen())return;
  const lost=host(side),won=host(side==='player'?'enemy':'player');
  window.ScanbornStills.finish(won.firstElementChild,lost.firstElementChild);
  message((side==='enemy'?current.enemyTeam[0].name:'Tideclaw')+'  ·  0 HP','Final move')
 }
 async function result(m){
  const cycle=round;
  await wait(260);
  if(!sceneOpen()||round!==cycle)return;
  const win=m.team[0].hp>0;
  if(win&&!finale&&!origin&&!kiln&&!deep&&!star&&!dusk)checkpointRivenVictory();
  presented=true;
  get('battleControls').innerHTML='<div id="routeOutcome"><strong>'+m.result+'</strong><span>'+(win?(finale?'The anchors are gone':origin?'The lake falls still':kiln?'Lavabastion lowers its claws':deep?'Abyssalord releases the seal':star?'Prismwing opens the lens':dusk?'Riptalon yields the beacon':'Tideclaw beat Riven’s Emberfang'):'Tideclaw can try again at full health')+'</span></div>';
  const panel=get('routeFinish');
  panel.innerHTML=win?'<button id="routeContinue">Continue</button>':'<button id="routeRetry">Retry</button><button id="practiceLeave">Leave</button>';
  panel.hidden=false;
  message(win?(finale?'Krakenor releases its grip':origin?'Solmystra yields':kiln?'Crucible duel complete':deep?'Vault duel complete':star?'Orrery duel complete':dusk?'Beacon duel complete':'Practice complete'):'Try guarding before a strong hit.',
    win?(finale?'Return to the vault.':origin?'Follow the signal.':kiln?'Return to the Crucible.':deep?'Return to the archive.':star?'Return to the observatory.':dusk?'Continue to the beacon.':'Continue to speak to Riven.'):'You can try again with full HP.');
  stage()
 }
 function unmount(){
  if(skyLoop)cancelAnimationFrame(skyLoop);skyLoop=0;
  const root=surface.root;
  get('practiceUI').hidden=true;get('battleUtility').inert=false;
  get('routeHeader').hidden=false;get('routeTools').hidden=false;
  get('routeFinish').hidden=true;get('routeFinish').replaceChildren();
  get('battleControls').replaceChildren();get('battleControls').dataset.mode='';
  for(const el of [host('player'),host('enemy')])el.replaceChildren();
  root.hidden=true;delete root.dataset.training;delete root.dataset.state;delete root.dataset.rain;
  root.setAttribute('aria-label','Rival trainer battle');get('battleArena').removeAttribute('aria-busy');
  document.getElementById('frame').inert=false;
  document.getElementById('world').focus({preventScroll:true})
 }
 function leave(id){
  if(!sceneOpen()||!ready)return;
  const settled=settledOutcome();
  const state=settled||surface.root.dataset.state;
  // Only confirmed outcomes accept result controls. Active turns must
  // still finish playing before leaving; never infer victory from DOM labels.
  if(id==='routeContinue'&&settled!=='won'||['routeRetry','practiceLeave'].includes(id)&&settled!=='lost')return;
  if(!settled&&(state!=='ready'||current?.phase!=='active'))return;
  if(state==='ready'&&!window.confirm(finale?'Leave the duel? You can challenge Krakenor again.':origin?'Leave the duel? You can challenge Solmystra again.':kiln?'Leave the duel? You can challenge Lavabastion again.':deep?'Leave the duel? You can challenge Abyssalord again.':star?'Leave the duel? You can challenge Prismwing again.':dusk?'Leave the duel? You can challenge Riptalon again.':'Leave practice? You can speak to Riven to start this fight again.'))return;
  const retry=state==='lost'&&id==='routeRetry';
  round++;
  // Presentation cleanup must not strand a finished local match. Clear
  // ownership and release the map even if a browser drops a visual node.
  try{try{detailsClose()}finally{view.stop()}}
  catch(error){console.warn('Story battle visual cleanup:',error)}
  finally{
   game=null;current=null;ready=false;presented=false;
   surface.root.hidden=true;document.getElementById('frame').inert=false;
   delete surface.root.dataset.vaultPhase;delete surface.root.dataset.anchors;
  }
  if(retry)begin();else if(finale)endFinaleBattle(state==='won');else if(origin)endOriginBattle(state==='won');else if(kiln)endKilnBattle(state==='won');else if(deep)endDeepBattle(state==='won');else if(star)endStarBattle(state==='won');else if(dusk)endBeaconBattle(state==='won');else endTrainingBattle(state==='won')
 }
 async function begin(){
  if(game||modal?.type!=='trainingBattle'||progress.lead!=='Tideclaw')return;
  finale=modal.finale===true;vault=null;
  origin=!finale&&modal.origin===true;
  kiln=!finale&&!origin&&modal.kiln===true;
  deep=!finale&&!origin&&!kiln&&modal.deep===true;
  star=!finale&&!origin&&!kiln&&!deep&&modal.star===true;
  dusk=!finale&&!origin&&!kiln&&!deep&&!star&&modal.dusk===true;
  if(scene!==(finale?'skyvault':origin?'sourcehall':kiln?'crucible':deep?'archive':star?'orrery':dusk?'beacon':'arena'))return;
  if(useHostArena()){
   const [id,finish]=finale?['finale',endFinaleBattle]:origin?['origin',endOriginBattle]:
    kiln?['kiln',endKilnBattle]:deep?['deep',endDeepBattle]:star?['star',endStarBattle]:
    dusk?['dusk',endBeaconBattle]:['riven',endTrainingBattle];
   return storyEncounter(id,finish)
  }
  if(!surface){surface=trainingSurface();if(!surface)return;install()}
  const cycle=++round;
  game=createTrainingMatch(dusk,star,deep,kiln,origin,finale);current=game.snapshot();
  ready=false;presented=false;shownTurn=1;
  view.setBusy(true);view.present(current);stage();
  await window.ScanbornStills.ready();
  if(!sceneOpen()||cycle!==round)return;
  ready=true;view.setBusy(false);stage()
 }
 // A quiet practice court, with the same dark blue palette as the online arena.
 function stage(){
  const canvas=get('routeView'),box=canvas.getBoundingClientRect();
  if(!box.width||!box.height)return;
  const W=canvas.width=Math.round(box.width),H=canvas.height=Math.round(box.height),c=canvas.getContext('2d');
  const wet=surface.root.dataset.rain==='true';
  if(finale||origin||kiln||deep||star){
   if(skyLoop)cancelAnimationFrame(skyLoop);skyLoop=0;
   const paint=finale?drawVaultBattle(c,W,H,true,wet,vault):origin?drawOriginArena(c,W,H,true,wet,shownTurn%7===6&&!presented):kiln?drawCrucibleArena(c,0,0,W,H,0,true,wet,shownTurn%6===5&&!presented):deep?drawPearlTrench(c,0,0,W,H,0,true,wet,shownTurn%7===5&&!presented):drawMirrorShoals(c,0,0,W,H,0,true,wet);
   if(quiet()||presented)return;
   const cycle=round;let last=-100;
   function orbit(t){
    if(!sceneOpen()||round!==cycle||(!finale&&!origin&&!kiln&&!star&&!deep)||presented)return;
    if(!document.hidden&&t-last>=80){last=t;paint(t)}
    skyLoop=requestAnimationFrame(orbit)
   }
   skyLoop=requestAnimationFrame(orbit);return
  }
  if(dusk){drawBeaconStrait(c,0,0,W,H,0,true,wet);return}
  const sky=c.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#081628');sky.addColorStop(.46,wet?'#224361':'#22526b');sky.addColorStop(.47,'#162f46');sky.addColorStop(1,'#091626');
  c.fillStyle=sky;c.fillRect(0,0,W,H);
  c.save();c.scale(W/500,H/360);
  // Arena bays and three vertical scanner marks at the centre of the stand.
  for(let i=0;i<13;i++){
   const x=i*40-4,e=57+Math.abs(i-6)*3;
   c.fillStyle='#0a1c33';c.fillRect(x,12,28,e);
   c.fillStyle=wet?'#3f6c9d':'#387991';c.fillRect(x+2,15,23,3);
   c.fillStyle='#18425d';c.fillRect(x,137,32,12);
   c.fillStyle='#5695aa';c.fillRect(x,140,32,2)
  }
  c.fillStyle='#13293f';c.fillRect(0,110,500,25);c.fillRect(0,155,500,14);
  c.fillStyle='#80e7ef';c.fillRect(0,154,500,2);
  for(const x of [48,418]){
   c.fillStyle=x<200?'#127678':'#933852';
   c.beginPath();c.moveTo(x,0);c.lineTo(x+34,0);c.lineTo(x+34,90);c.lineTo(x+17,104);c.lineTo(x,90);c.fill();
   c.fillStyle='#ffdd91';c.fillRect(x,8,34,3);c.fillRect(x+8,40,3,19);c.fillRect(x+15,33,5,31);c.fillRect(x+24,40,2,19)
  }
  c.beginPath();c.fillStyle='#0c1d34';c.arc(250,66,42,0,2*Math.PI);c.fill();c.lineWidth=2;c.strokeStyle='#3c839e';c.stroke();
  c.fillStyle='#86d6de';c.fillRect(231,53,7,27);c.fillRect(244,44,11,45);c.fillRect(262,53,7,27);
  c.strokeStyle='#234155';c.lineWidth=1;
  c.beginPath();
  for(let j=-6;j<=6;j++){c.moveTo(250+j*21,170);c.lineTo(250+j*92,360)}
  for(const y of [181,201,233,284,355]){c.moveTo(0,y);c.lineTo(500,y)}
  c.stroke();c.restore();
  const y=H*.595+Math.min(W*.19,H*.30,133)*.84;
  for(const x of [W*.251,W*.749]){
   c.beginPath();c.ellipse(x,y,W*.205,Math.min(H*.055,W*.032),0,0,Math.PI*2);
   c.fillStyle='#091b30ce';c.fill();c.strokeStyle=x<W/2?'#458d9d':'#995466';c.lineWidth=2;c.stroke()
  }
  if(wet){
   c.strokeStyle='#93c3ef59';c.lineWidth=1;c.beginPath();
   for(let i=0;i<64;i++){let x=i*131%W,y=i*31%H;c.moveTo(x,y);c.lineTo(x-4,y+11)}c.stroke()
  }
 }
 return begin
})();

// The hot and cooled sides of the Heartstone, seen in the header and hanging
// over the forge. Outline the facets so the shape also reads at badge size.
function crucibleGem(c,x,y,r,cold=false){
 const colours=cold?['#a6fff6','#49dcdf','#258ccc','#175488']:['#fff790','#ffbb45','#f85b28','#ab2435'];
 const facet=(p,ink,edge=false)=>{
  c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
  c.fillStyle=ink;c.fill();
  if(edge){c.strokeStyle='#341c38';c.lineWidth=.17;c.stroke()}
 };
 c.save();c.translate(x,y);c.scale(r,r);
 facet([[0,-1.34],[.91,-.16],[.57,.65],[0,1.29],[-.57,.65],[-.91,-.16]],colours[3],true);
 facet([[0,-1.34],[.91,-.16],[0,0]],colours[1]);
 facet([[0,-1.34],[-.91,-.16],[0,0]],colours[0]);
 facet([[-.91,-.16],[-.57,.65],[0,1.29],[0,0]],colours[2]);
 facet([[0,-.76],[.45,-.08],[0,.82],[-.45,-.08]],colours[1]);
 facet([[0,-.58],[.25,-.05],[0,.48],[-.25,-.05]],'#fffde9');
 c.restore()
}
function drawCrucibleBadge(c){
 c.fillStyle='#28172f';c.strokeStyle='#f9bb56';c.lineWidth=2;
 c.beginPath();c.arc(16,17,14,0,Math.PI*2);c.fill();c.stroke();
 crucibleGem(c,16,17,9)
}
// Bake the furnace, vaulted stonework and stepped dais once per resize or
// field change. The live layer only adds falling water, cinders and light.
function drawCrucibleArena(out,X,Y,W,H,time,boss=false,wet=false,wall=false){
 const plate=document.createElement('canvas');plate.width=W;plate.height=H;
 const c=plate.getContext('2d'),twice=2*Math.PI,S=Math.min(W,H),cx=W/2;
 const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const line=(x,y,u,v,ink,width=1)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=ink;c.lineWidth=width;c.stroke()
 };
 const disk=(x,y,w,h,fill,stroke,width=1)=>{
  c.beginPath();c.ellipse(x,y,w,h,0,0,twice);
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
 };
 const ramp=(a,b,...cols)=>{
  const g=c.createLinearGradient(0,a,0,b);cols.forEach((co,i)=>g.addColorStop(i/(cols.length-1),co));return g
 };
 const edge=wet?'#69c6cf':'#ffac69',hot=wet?'#8cfaf0':'#ffda70';
 const copper=wet?'#56738d':'#b65b3e',stone=wet?'#222745':'#33203d';
 const hue=wet?'#3caed4':'#ff6828',deep='#110f29',ore=wet?'#084c82':'#bf2b32';
 box(0,0,W,H,ramp(0,H*.55,deep,wet?'#19406c':'#631836',wet?'#39969c':'#e35231'));
 // Basalt ridges and five distant foundry towers.
 for(let k=0;k<40;k++){
  const w=W/39,a=H*(.47-.07*Math.sin(k*37)-.14*Math.abs(k/20-1));
  box(k*w,a,w+1,H*.28,'#24173470');box(k*w,a,w+1,2,'#feb68c59')
 }
 for(let i=-2;i<3;i++){
  const u=cx+i*W*.18,w=.061*W,y=H*(i%2?.34:.30);
  box(u-w*.5,y,w,H*.26,stone);box(u-w*.59,y-.01*H,1.18*w,.019*H,copper);
  for(let k=-1;k<2;k++)box(u+k*w*.25-w*.05,y+.03*H,w*.1,H*.125,ore);
 }
 // Perspective arcades. Each opening pours into the same molten channel.
 for(const sign of [-1,1]){
  c.save();c.translate(cx,0);c.scale(sign,1);
  for(const [u,w,h] of [[.395,.071,.24],[.225,.04,.31],[.098,.021,.37]]){
   const x=W*u,b=W*w,y=H*h;
   box(x-b,0,2*b,y,deep);box(x-b,0,b*.28,y,stone);box(x+b*.12,0,b*.58,y,'#261730');
   for(const dy of [.22,.91,1]){
    box(x-b*1.24,y*dy-H*.03,2.48*b,H*.042,deep);
    box(x-b*1.16,y*dy-H*.026,2.32*b,H*.023,copper);box(x-b*1.16,y*dy-H*.026,2.32*b,H*.004,edge)
   }
   box(x-b*.5,y,b,.56*H-y,ramp(y,H*.56,hot,hue,ore));
   box(x-b*.5,y,b*.14,H*.52-y,edge);
   box(x+b*.22,y,b*.07,H*.55-y,hot);
   disk(x,H*.54,b*1.68,b*.34,hue,edge);
   const halo=c.createRadialGradient(x,y,0,x,y,b*2.3);
   halo.addColorStop(0,hue+'d6');halo.addColorStop(1,hue+'00');
   box(x-2.3*b,y-2.3*b,4.6*b,4.6*b,halo)
  }
  for(const [width,ink] of [[.082,deep],[.059,stone],[.016,copper],[.005,edge]]){
   c.beginPath();c.moveTo(W*.442,H*.56);c.lineTo(W*.442,H*.31);
   c.quadraticCurveTo(W*.43,H*.10,W*.213,-H*.027);c.lineWidth=S*width;c.strokeStyle=ink;c.stroke()
  }
  // Chains supporting the central bearing.
  for(let i=0;i<15;i++){
   const x=W*(.072+.019*i),y=H*(.204-.016*i);
   disk(x,y,S*(i%2?.016:.012),S*(i%2?.014:.007),null,deep,S*.012);
   disk(x,y,S*(i%2?.016:.012),S*(i%2?.014:.007),null,copper,S*.004)
  }
  c.restore()
 }
 const gy=H*.216,R=S*.129;
 if(boss){
  disk(cx,gy,R*1.09,R*1.09,deep,copper,R*.12);
  disk(cx,gy,R,R,stone,hot,R*.022);
  for(let j=0;j<24;j++){
   const a=j*twice/24;
   line(cx+Math.cos(a)*R*.79,gy+Math.sin(a)*R*.79,cx+Math.cos(a)*R*.96,gy+Math.sin(a)*R*.96,j%3?copper:edge,j%3?R*.05:R*.11)
  }
  disk(cx,gy,R*.76,R*.76,deep,edge,R*.04);
 }else{
  box(cx-W*.065,0,W*.13,gy*1.33,deep);
  box(cx-W*.065,gy*1.31,W*.13,2,copper);
  for(let j=-1;j<=1;j++)box(cx+W*(j*.026-.006),gy*(j?.77:.61),W*.012,gy*(j?.32:.48),edge)
 }
 // Molten stream, inlaid platform with cast ribs and side vents.
 const y=H*.54;
 box(0,y,W,H*.095,ramp(y,H*.642,ore,hue,hot,ore));
 for(let j=0;j<62;j++)box(j*71%W,y+H*(j*29%85)*.001,6+j%12,1,j%3?'#fff4954d':'#47082250');
 disk(cx,H*.914,W*.797,H*.334,ramp(y,H,stone,deep,'#251937'),copper,4);
 for(let k=-12;k<=12;k++){
  const a=k*.138;
  line(cx+Math.sin(a)*W*.77,H*(.914-Math.cos(a)*.326),cx+Math.sin(a)*W*.586,H*(.914-Math.cos(a)*.253),deep,S*.012)
 }
 disk(cx,H*.818,W*.615,H*.194,'#13132b',edge,2);
 disk(cx,H*.818,W*.595,H*.18,ramp(H*.63,H,stone,deep),copper,2);
 for(let j=-5;j<=5;j++){
  const x=.103*j;
  line(cx+x*W,H*(.64+.31*x*x),cx+x*W*1.72,H,deep,S*.008)
 }
 if(boss)for(let k=0;k<2;k++){
  const col=k?edge:'#6ae5ea',x=W*(k?.749:.251),v=H*.595+Math.min(W*.19,H*.3,133)*.84,rx=W*.207,ry=Math.min(H*.058,W*.039);
  disk(x,v+ry*.35,rx*1.03,ry*1.13,deep,copper,1.5);
  disk(x,v,rx,ry,col+'20',col+'b4',1.7);disk(x,v,rx*.84,ry*.74,deep+'7a',col+'55')
 }
 for(const s of [-1,1]){
  for(let k=0;k<8;k++){
   const x=cx+s*W*(.09+k*.057),y=H*(.995-.003*k*k);
   box(x-W*.022,y,W*.044,H*.2,deep);
   box(x-W*.022,y,W*.044,H*.014,copper);box(x-W*.018,y,W*.036,1,edge);
   box(x-W*.011,y+H*.026,W*.022,H*.1,ore);box(x-W*.003,y+H*.026,W*.006,H*.1,hot)
  }
 }
 function paint(t){
  out.save();out.translate(X,Y);out.drawImage(plate,0,0);
  const pulse=.5+.5*Math.sin(t/380);
  if(boss){
   const a=wall?1.15:.84,r=R*(.98+pulse*.35)*a;
   const glow=out.createRadialGradient(cx,gy,0,cx,gy,r);
   glow.addColorStop(0,hot);glow.addColorStop(.52,hue+(wall?'ba':'64'));glow.addColorStop(1,hue+'00');
   out.fillStyle=glow;out.fillRect(cx-r,gy-r,2*r,2*r);
   crucibleGem(out,cx,gy+R*.036*Math.sin(t/510),R*.47*a,wet)
  }
  for(let i=0;i<48;i++){
   const b=(i*17/47+t/(1450+i%8*301))%1,px=W*((i*59%137)/137)+S*.019*Math.sin(i+t/370);
   const py=H*(.565-.49*b);
   out.fillStyle=i%3?hot:hue;out.globalAlpha=Math.sin(Math.PI*b)*.69;
   out.fillRect(px,py,1+i%2,2+i%3)
  }
  if(wet){
   out.globalAlpha=.27;out.strokeStyle='#c3feff';out.lineWidth=1;
   out.beginPath();
   for(let i=0;i<60;i++){
    const d=(t/(600+i%4*60)+i*.57)%1,px=W*((i*.283+.11-d*.1)%1),py=H*d;
    out.moveTo(px,py);out.lineTo(px-2,py+H*.037)
   }
   out.stroke()
  }
  out.restore()
 }
 paint(time);
 return paint
}

// The sanctuary's suspended mirror lights up before Solar Echo. Its four
// points match the badge. A still version carries the same cue in quiet mode.
function solarMirror(c,x,y,r,lit){
 const turn=2*Math.PI;
 c.save();c.translate(x,y);c.scale(r,r);
 const circle=(radius,colour,width=.045)=>{
  c.beginPath();c.arc(0,0,radius,0,turn);c.strokeStyle=colour;c.lineWidth=width;c.stroke()
 };
 const fill=(path,colour)=>{c.fillStyle=colour;c.fill(new Path2D(path))};
 const gold=lit?'#fffdbc':'#ffd67a';
 circle(1.08,gold,.026);
 for(let j=0;j<8;j++){
  c.rotate(turn/8);
  fill('M0 -1.32 L.103 -1 L0 -.88 L-.103 -1Z',j%2?'#fffce1':gold)
 }
 const sky=c.createLinearGradient(0,-1,0,1);
 sky.addColorStop(0,lit?'#ffaa47':'#3b246d');sky.addColorStop(.54,lit?'#fff075':'#5582df');sky.addColorStop(1,lit?'#fffadd':'#35e9e4');
 c.beginPath();c.arc(0,0,.91,0,turn);c.fillStyle=sky;c.fill();
 circle(.93,'#9f5a58',.11);circle(.91,gold,.065);circle(.76,'#fff6c9',.022);
 for(let j=0;j<4;j++){
  c.rotate(turn/4);
  fill('M0 -1.14 Q.05 -.17 .42 -.42 Q.17 -.06 1.14 0 L0 .1Z',lit?'#fffdf1':'#ffde83');
  fill('M0 -1.14 L0 0 L-1.14 0 Q-.13 -.03 -.42 -.42 Q-.02 -.13 0 -1.14Z','#fff9d8')
 }
 fill('M0 -.39 L.24 0 L0 .39 L-.24 0Z',lit?'#ff7b38':'#3d6088');
 fill('M0 -.19 L.10 0 L0 .19 L-.10 0Z','#fff');c.restore()
}
function drawOriginBadge(c){solarMirror(c,16,17,11.8,false)}

// Render the distant cliffs, twin waterfalls, arches and trees once. Reuse
// their reflections as well. Only the surface light and falling petals move.
function drawOriginArena(out,W,H,boss=false,wet=false,echo=false){
 const plate=document.createElement('canvas');
 plate.width=W;plate.height=H;
 const c=plate.getContext('2d'),S=Math.min(W,H),cx=W*.5,shore=H*.48,tau=Math.PI*2;
 const R=S*.112,cy=Math.max(R*1.58,shore*.42);
 let seed=468912;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const box=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
 const line=(x,y,u,v,col,width=1)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=col;c.lineWidth=width;c.stroke()
 };
 const grad=(y,h,...inks)=>{
  const g=c.createLinearGradient(0,y,0,y+h);
  inks.forEach((ink,i)=>g.addColorStop(i/(inks.length-1),ink));return g
 };
 const oval=(x,y,w,h,col,edge,width=1,angle=0)=>{
  c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);
  if(col){c.fillStyle=col;c.fill()}
  if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
 };
 const glow=(x,y,r,col)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g)
 };
 const gold='#ffd47a',cream='#fff7c5',ink='#161e47';
 const sky=wet?['#0b1845','#414779','#648bb0','#8ed0c5']:
  boss?['#171851','#4f50a5','#f896a3','#fffac0']:['#111342','#49397d','#bb679f','#fcbbad'];
 box(0,0,W,shore,grad(0,shore,...sky));
 glow(cx,cy,R*2.75,echo?'#ffdc71fc':boss?'#ffce8580':'#aebdff99');
 for(let j=0;j<154;j++){
  const x=random()*W,y=random()*shore*.85,a=S*(.0008+.0026*random());
  c.globalAlpha=.38+random()*.60;
  oval(x,y,a,a,cream);
  if(j%14===0){
   line(x-a*3,y,x+a*3,y,'#fff');line(x,y-a*5,x,y+a*5,'#fff')
  }
 }
 c.globalAlpha=1;
 if(!boss){
  oval(cx,cy,R,R,'#ffecc5');
  oval(cx,cy,R*.934,R*.934,grad(cy-R,R*2,'#fffbee','#ffd1bc'));
  for(let j=0;j<28;j++){
   const a=random()*tau,r=random()*R*.8;
   oval(cx+r*Math.cos(a),cy+r*Math.sin(a),R*(.03+random()*.11),R*.05,'#db95a039')
  }
 }
 // Layer the rocky terraces from the horizon to the falls.
 const falls=[];
 for(const sign of [-1,1]){
  c.save();c.translate(cx,0);c.scale(sign,1);
  for(let tier=0;tier<3;tier++){
   const colours=tier===0?['#935292','#d1829d','#ea9ea3']:tier===1?['#623c78','#a05987','#eca2a9']:['#2c2a5e','#774072','#ba597b'];
   const base=W*(.02+tier*.115);
   for(let i=0;i<18;i++){
    const x=base+(W*.54-base)*i/18,w=W*(.032+random()*.032),h=shore*(.015+x/W*(.33+.40*random()));
    const y=shore-h;
    box(x,y,w,h+1,grad(y,h,colours[0],ink));box(x,y,w,.012*shore,colours[2]);
    box(x+w*.2,y+h*.04,w*.12,h*.43,colours[1]);box(x+w*.41,y+h*.18,w*.10,h*.82,colours[1]+'82');
    for(let b=0;b<3;b++){
     const f=random()*w;
     oval(x+f,y-w*.05,w*.24,w*(.09+.14*random()),colours[1]);
     oval(x+f,y-w*.16,w*.16,w*.066,colours[2])
    }
   }
  }
  for(const [x,w,h] of [[.138,.024,.12],[.285,.064,.207],[.401,.115,.267]]){
   const y=shore-H*h,d=W*w,a=W*x;
   box(a,y,d,H*h,grad(y,H*h,'#e5fff8','#4adde1','#398bc9','#afffe3'));
   for(let i=0;i<14;i++)box(a+d*random(),y,d*.042,H*h*random(),'#ebffff7a');
   box(a,y,d,H*.006,'#f8fff9');
   for(let j=0;j<30;j++){
    const u=a+d*random();
    oval(u,shore-H*.005,d*.18,H*.006*(1+random()),'#bbfffa9c')
   }
   falls.push([cx+sign*a,y,sign*d,H*h])
  }
  if(boss){
   // Gold pilasters and curved arches frame the mirror without crossing it.
   for(const [x,y,d] of [[.294,.276,.021],[.393,.186,.045]]){
    const u=x*W,v=y*H,p=d*W;
    for(const [w,col] of [[1.29,ink],[1,'#a16359'],[.72,gold],[.49,'#bf825e'],[.32,cream],[.19,'#fce5a1']]){
     c.beginPath();c.moveTo(u,shore);c.lineTo(u,v);
     c.bezierCurveTo(u,v*.26,.53*u,-v*.12,.07*u,-v*.23);
     c.lineWidth=p*w;c.strokeStyle=col;c.stroke()
    }
    for(const z of [v,shore-p*.25]){
     box(u-p*.94,z-p*.46,1.88*p,p*.58,ink);
     box(u-p*.82,z-p*.41,1.64*p,p*.42,'#a56a55');
     box(u-p*.82,z-p*.34,1.64*p,p*.14,gold);
     box(u-p*.6,z-p*.3,1.2*p,p*.08,cream)
    }
    glow(u,v,p*2.1,'#ffe97a80')
   }
   for(let j=0;j<3;j++){
    const u=W*(.156+j*.038),h=H*(.113+.038*Math.sin(j*2.7));
    line(u,0,u,h,gold,.85);
    oval(u,h,S*.006,S*.015,cream,gold,.68);
    glow(u,h,S*.032,'#fada7ba0')
   }
   // Branches and clustered five-petalled white flowers.
   c.save();c.translate(W*.475,shore);c.scale(-S,S);c.lineCap='round';
   const branch=(x,y,a,len,w,depth)=>{
    const u=x+len*Math.cos(a),v=y+len*Math.sin(a);
    line(x,y,u,v,'#3d2354',w);line(x,y-w*.25,u,v-w*.25,'#c7848a',w*.38);
    if(depth){
     branch(u,v,a+.12+random()*.56,len*.71,w*.65,depth-1);
     branch(u,v,a-.26-random()*.7,len*.72,w*.66,depth-1)
    }else{
     const r=.022+.020*random();
     oval(u,v,r*1.1,r*.8,'#b491c8');
     oval(u,v-.012,r*.81,r*.68,'#ffdcde');
     for(let j=0;j<7;j++){
      const q=random()*tau,d=r*random(),xx=u+Math.cos(q)*d,yy=v+Math.sin(q)*d-.018,s=.003+random()*.006;
      for(let p=0;p<5;p++)oval(xx+Math.cos(p*tau/5)*s,yy+Math.sin(p*tau/5)*s,s*.73,s*.67,p%3?'#fffde9':'#ffd5cf');
      oval(xx,yy,s*.54,s*.54,'#f5a451')
     }
    }
   };
   branch(0,0,-1.47,.121,.034,4);
   branch(0,-.098,-.85,.095,.016,3);
   c.restore()
  }
  c.restore()
 }
 // Mirror the skyline in still water, then pick out the surface with broken
 // strips of light. Keep the lower half dark enough for both combatants.
 box(0,shore,W,H-shore,grad(shore,H-shore,'#6fffea','#257ca1','#123661','#090f36'));
 c.save();c.globalAlpha=.27;c.translate(0,shore*2);c.scale(1,-1);
 c.drawImage(plate,0,0,W,Math.floor(shore),0,0,W,Math.floor(shore));c.restore();
 for(let i=0;i<255;i++){
  const d=random(),w=W*(.005+random()*.073);
  box(random()*W,shore+(H-shore)*d,w,.76+d*.68,i%4?'#87ece831':'#09225455')
 }
 for(let j=0;j<62;j++){
  const d=random(),w=W*(.004+random()*.089),x=cx+(random()-.5)*W*(.08+d*.16);
  box(x-w*.5,shore+(H-shore)*d,w,.82+d,echo?'#fff4cba3':'#ffe6aa7a')
 }
 if(boss){
  for(let side=0;side<2;side++){
   const x=W*(side?.749:.251),v=H*.595+Math.min(W*.19,H*.30,133)*.84,rx=W*.21,ry=Math.min(H*.058,W*.042);
   oval(x,v+ry*.24,rx*1.1,ry*1.23,ink+'b4');
   oval(x,v,rx*1.07,ry*1.08,null,'#89e3e4b3');
   oval(x,v,rx,ry,'#172350d9',side?gold:'#8dfffe',1.6);
   oval(x,v,rx*.82,ry*.80,null,'#80ceeb80');
   for(let j=0;j<24;j++){
    const a=j*tau/24;
    oval(x+rx*.91*Math.cos(a),v+ry*.9*Math.sin(a),1.2,1.2,cream)
   }
  }
 }
 for(let k=0;k<32;k++){
  const side=k%2?1:-1,x=cx+side*W*(.3+.25*random()),y=H*(.956+random()*.08),r=S*(.02+random()*.067);
  oval(x,y,r,r*.32,'#113454','#377493',1);
  if(k%3===1){
   for(let j=-2;j<=2;j++)oval(x+j*r*.15,y-r*.32,r*.13,r*.38,j%2?'#fe8fa7':'#ffe3d8',null,0,j*.50);
   oval(x,y-r*.16,r*.18,r*.08,cream)
  }
 }
 if(wet)box(0,0,W,H,'#1231584c');
 function paint(t){
  out.save();out.drawImage(plate,0,0);
  if(boss){
   const aro=R*(echo?1.34:1),v=cy+R*.048*Math.sin(t*.0022);
   if(echo){
    out.save();out.translate(cx,v);out.rotate(t*.00025);
    const glow=out.createRadialGradient(0,0,0,0,0,R*2.1);
    glow.addColorStop(0,'#fffbe1');glow.addColorStop(1,'#ffd75800');
    out.fillStyle=glow;out.fillRect(-R*2.1,-R*2.1,R*4.2,R*4.2);
    for(let j=0;j<16;j++){
     out.rotate(tau/16);out.fillStyle='#fffaba';
     out.fillRect(-.7,-R*(j%2?1.67:1.92),1.4,R*(j%2?.21:.46))
    }
    out.restore()
   }
   solarMirror(out,cx,v,aro,echo)
  }
  for(const [u,v,w,h] of falls){
   for(let j=0;j<6;j++){
    const k=(j*.23+t/(740+60*j))%1;
    out.fillStyle='#e1fffc72';
    out.fillRect(u+w*(.12+(j*17%6)*.145),v+h*k,1.1,h*Math.min(.106,1-k))
   }
  }
  for(let j=0;j<48;j++){
   const t0=(t*.00023+j*.743)%1,a=Math.sin(Math.PI*t0);
   const x=W*((j*.213+.12*t0)%1),y=shore+H*.508*((j*.863)%1);
   out.fillStyle='#cefff8';out.globalAlpha=a*.63;
   out.fillRect(x,y,W*(.003+.029*a),1.06)
  }
  out.globalAlpha=1;
  if(boss)for(let j=0;j<24;j++){
   const k=(j*.167+t/(5100+j*122))%1,q=j*3.7+t*.002;
   const x=cx+(j%2?1:-1)*W*(.39-.29*k+.07*Math.sin(q*.4)),y=H*(.12+k*.44);
   out.fillStyle=j%3?'#fffad9':'#ffc9c4';out.beginPath();
   out.ellipse(x,y,S*.0072,S*.0037,q,0,tau);out.fill()
  }
  if(wet){
   out.beginPath();out.strokeStyle='#d5f9ff5e';
   for(let i=0;i<58;i++){
    const k=(t/(648+i%6*62)+i*.56)%1,x=W*((i*.2942+.11-k*.1)%1),y=H*k;
    out.moveTo(x,y);out.lineTo(x-2,y+H*.032)
   }
   out.stroke()
  }
  out.restore()
 }
 paint(0);
 return paint
}

// Two gilded sky anchors tether Krakenor to the storm. Each disappears
// from the same frame in which its corresponding Undertow is guarded.
function drawSkyAnchor(c,x,y,r,lit){
 c.save();c.translate(x,y);c.scale(r,r);c.lineCap='round';c.lineJoin='round';
 const anchor=new Path2D('M0 -.54 L0 .88 M-.48 -.33 H.48 M-.8 .14 Q-.63 .7 0 .88 Q.63 .7 .8 .14 M-.9 .49 L-.8 .14 L-.49 .37 M.9 .49 L.8 .14 L.49 .37');
 anchor.moveTo(.22,-.75);anchor.arc(0,-.75,.22,0,Math.PI*2);
 for(const [ink,line] of [['#15153b',.32],[lit?'#ffa536':'#169ac0',.215],[lit?'#fff5b3':'#ceffff',.103]]){
  c.strokeStyle=ink;c.lineWidth=line;c.stroke(anchor)
 }
 c.fillStyle='#fff8c6';c.fill(new Path2D('M0 -.3 L.17 0 L0 .33 L-.17 0Z'));c.restore()
}
function drawVaultBattle(out,W,H,boss=false,wet=false,vault=null){
 const plate=document.createElement('canvas');plate.width=W;plate.height=H;
 const c=plate.getContext('2d'),tau=2*Math.PI,S=Math.min(W,H),x=W*.5,y=H*.231;
 const second=!!vault?.since,anchors=vault?.anchors||0,open=second&&!anchors;
 let seed=20216;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const grad=(top,h,...cols)=>{
  const g=c.createLinearGradient(0,top,0,top+h);cols.forEach((k,i)=>g.addColorStop(i/(cols.length-1),k));return g
 };
 const oval=(u,v,a,b,fill,edge,width=1)=>{
  c.beginPath();c.ellipse(u,v,a,b,0,0,tau);
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
 };
 const flare=(u,v,r,col)=>{
  const g=c.createRadialGradient(u,v,0,u,v,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(u-r,v-r,r*2,r*2)
 };
 const gem=(u,v,a,b,col)=>{
  c.fillStyle=col;c.beginPath();c.moveTo(u,v-b);c.lineTo(u+a,v);c.lineTo(u,v+b);c.lineTo(u-a,v);c.fill()
 };
 const line=(u,v,U,V,k,w)=>{
  c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.moveTo(u,v);c.lineTo(U,V);c.stroke()
 };
 const sky=!boss?['#192253','#894695','#ffc29d','#bcb5ea','#465db4','#1a1e52']:
  open?['#1c487d','#57d3e6','#fff7b7','#ffcb96','#855d9f','#1d2957']:
  second?['#180f3e','#93216b','#ff695e','#ffc15d','#631d6f','#120f30']:
  ['#0c1236','#342369','#3262c1','#93f3e8','#294bac','#130f37'];
 const glow=second?'#ffcd72':'#7bfffd',white='#fff7d2',ink='#110e32',gold='#f6bd60';
 c.fillStyle=grad(0,H,...sky);c.fillRect(0,0,W,H);
 for(let i=0;i<300;i++){
  const a=rnd()*W,b=rnd()*H*.58,r=S*(.001+rnd()*.003);
  if(i%12)oval(a,b,r,r,'#fff9eb9f');else{gem(a,b,1,r*5,white);gem(a,b,r*3,1,white)}
 }
 // A broken ring of islands rises through three banks of clouds.
 for(let j=0;j<3;j++){
  const base=H*(.39+j*.14);
  for(let i=0;i<40;i++){
   const a=W*rnd(),b=base+H*(rnd()*.09-.24*Math.abs(a/W-.5)),r=W*(.03+rnd()*.09);
   oval(a,b,r,r*.48,grad(b-r*.48,r,white+'95',sky[3]+'72',sky[4]+'19'))
  }
  for(let i=0;i<12;i++){
   const a=W*rnd(),b=base+H*rnd()*.075,r=W*(.008+rnd()*.064);
   gem(a,b,r,r*1.76,grad(b,r,sky[4],ink));
   c.fillStyle=sky[j];c.fillRect(a-r,b-r*1.8,r*2,r*1.8);
   oval(a,b-r*1.77,r,r*.18,sky[3]);gem(a,b,r*.16,r*.82,glow+'ab')
  }
 }
 for(const sign of [-1,1]){
  c.save();c.translate(x,0);c.scale(sign,1);
  for(const [q,h,w] of [[.452,.13,.078],[.366,.30,.04]]){
   const a=W*q,b=H*h,r=W*w;
   gem(a,b,r*.29,S*.073,ink);gem(a,b,r*.19,S*.063,glow);
   for(const [f,col] of [[1,ink],[.85,'#4e4377'],[.65,'#382952'],[.44,ink],[.13,glow]]){
    c.fillStyle=col;c.fillRect(a-r*f*.5,b,r*f,H*.72)
   }
   for(const k of [0,1,5,9]){
    const v=b+S*k*.031;
    c.fillStyle=ink;c.fillRect(a-r*.59,v,r*1.18,S*.022);
    c.fillStyle=gold;c.fillRect(a-r*.54,v+1,r*1.08,S*.008)
   }
   flare(a,b,S*.10,glow+'97')
  }
  c.restore()
 }
 const radius=S*.145;
 flare(x,y,radius*2,glow+'cc');
 oval(x,y,radius,radius,open||!boss?white:ink,glow,3);
 if(!open&&boss){
  oval(x,y,radius*.91,radius*.91,null,glow+'87');
  flare(x,y,radius*.86,second?'#e5316cde':'#6439d5e4');
  gem(x,y,radius*.51,radius*.76,glow);
  gem(x,y,radius*.32,radius*.66,ink);
  gem(x,y,radius*.15,radius*.44,white)
 }
 for(let j=0;j<64;j++){
  const a=j*tau/64,d=radius*(j%4?1.16:1.33);
  line(x+Math.cos(a)*radius*1.06,y+Math.sin(a)*radius*1.06,x+Math.cos(a)*d,y+Math.sin(a)*d,j%4?glow:gold,j%4?1:2)
 }
 // Elevated walkway and two carved, concentric battle platforms.
 for(let j=0;j<7;j++){
  const v=H*(.73+j*.058);
  c.fillStyle=grad(v,H*.06,'#505088','#201c49',ink);c.fillRect(0,v,W,H*.061);
  for(let k=0;k<9;k++)line(W*k/8,v,W*(k/8+(k-4)*.018),v+H*.06,ink,2)
 }
 if(boss)for(const a of [W*.251,W*.749]){
  const v=H*.595+Math.min(W*.19,H*.30,133)*.84,r=W*.212,t=Math.min(H*.061,W*.041);
  for(let j=5;j>=0;j--)oval(a,v+j*2,r,t,j?j%3?ink:'#97663f':'#272344',j?null:gold,2.4);
  oval(a,v,r*.88,t*.84,null,glow,1.1);oval(a,v,r*.69,t*.72,null,'#fcfffe77');
  for(let i=0;i<24;i++)gem(a+r*.82*Math.cos(tau*i/24),v+t*.83*Math.sin(tau*i/24),1.6,2,gold)
 }
 if(wet){c.fillStyle='#0c225451';c.fillRect(0,0,W,H)}
 function paint(t){
  out.save();out.drawImage(plate,0,0);
  out.translate(x,y);
  for(let i=0;i<3;i++){
   out.save();out.rotate(t*.00014*(i%2?1:-1)+i);
   out.strokeStyle=i===1?gold:glow;out.lineWidth=i+1;
   out.beginPath();out.arc(0,0,radius*(1.26+i*.08),0,Math.PI*1.26);out.stroke();out.restore()
  }
  for(let i=0;i<anchors;i++){
   const side=i===0?1:-1,a=side*W*.258,b=H*.008*Math.sin(t*.003+side);
   out.strokeStyle=gold;out.lineWidth=2;
   for(let j=0;j<13;j++){
    const k=j/13;
    out.beginPath();out.ellipse(a*k,b*k-S*.05+S*.065*Math.sin(k*Math.PI),S*(j%2?.019:.012),S*(j%2?.009:.014),0,0,tau);out.stroke()
   }
   drawSkyAnchor(out,a,b,S*.081,true)
  }
  out.restore();
  for(let i=0;i<74;i++){
   const k=(i*.278+t/(wet?800:3800+i*27))%1;
   out.globalAlpha=Math.sin(Math.PI*k)*.8;out.fillStyle=i%4?glow:white;
   out.fillRect(((i*.2674+.1*k)%1)*W,H*(wet?k:1-k),i%6?1:2,wet?H*.027:S*.008)
  }
  out.globalAlpha=1
 }
 paint(0);return paint
}
;
