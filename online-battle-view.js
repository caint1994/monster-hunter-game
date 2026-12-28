/* Online presentation uses the native battle arena, never solo damage,
 * AI, item deduction or rewards. All actions and frames come from RPC. */
(function(w,d){
'use strict';
const byId=id=>d.getElementById(id);
const coreIds=['attackButton','surgeButton','elementalButton','breakerButton'];
const fixed={roleMoveButton:'Role',defendButton:'Guard',specialButton:'Signature'};
const wait=ms=>new Promise(resolve=>w.setTimeout(resolve,ms));
const modeName=m=>m==='casual'?'Casual':'Competitive';
const isFounders=m=>m.mode==='competitive'&&m.channel==='online'&&m.ranked===true&&m.season==='Founders';
const points=n=>Number.isInteger(n)?n.toLocaleString('en-GB'):'—';
function showOpponent(match){
 const info=byId('pvpLiveInfo'),header=byId('pvpBattleHeader');
 const founders=isFounders(match);
 info.replaceChildren();
 function badge(style,label){
   const tag=d.createElement('span');tag.className=style;tag.textContent=label;
   info.append(tag,' ');
 }
 if(founders){
   header.dataset.founders='true';
   badge('pvp-founders-badge','Ranked');
 }
 if(match.ai){
   header.dataset.ai='true';
   badge('pvp-ai-badge','AI Seeker');
 }
 if(!match.ai&&!founders){
   info.textContent=modeName(match.mode)+(match.mode==='competitive'&&!match.ranked?' · Unranked':'')+' · '+(match.channel==='friend'?'Friend':'Online')+' · '+(match.opponent||'Opponent');
   return;
 }
 const name=d.createElement('bdi');
 name.textContent=match.ai?.name||match.opponent||'Opponent';
 info.append(name);
 if(founders&&Number.isInteger(match.opponentRating))info.append(' · '+points(match.opponentRating));
 else if(match.ai)info.append(' · Skill '+match.ai.skill+'/5');
}
// Use the settled snapshot even when a completed match is reopened. The
// server may reduce or withhold a change independently of the battle outcome.
function foundersResult(doc,match,overview){
 const {rating,tier,rank,ratingDelta:delta,ratingNote}=match;
 const card=doc.createElement('div');
 card.className='pvp-founders-result';
 function metric(name,value,style){
   const cell=doc.createElement('div'),label=doc.createElement('span'),score=doc.createElement('strong');
   cell.className=style;label.textContent=name;score.textContent=value;
   cell.append(label,score);card.append(cell);
 }
 metric('Your rating',points(rating),'pvp-rating-total');
 metric('Change',Number.isInteger(delta)?(delta>0?'+':'')+points(delta):'—',
   'pvp-rating-change'+(delta>0?' gain':delta<0?' loss':''));
 metric('World rank',rank>0?'#'+points(rank):'Unplaced','pvp-world-rank');
 if(tier){
   const level=doc.createElement('strong');
   level.className='pvp-tier';level.textContent=tier;card.append(level);
 }
 overview.append(card);
 if(ratingNote){
   const reason=doc.createElement('p');reason.textContent=ratingNote;
   reason.className='pvp-rating-note';overview.append(reason);
 }
}
// The live arena reuses the offline result panel. A match has no collection
// award, so discard any previous battle's figures and Seeker pose on reveal.
function renderResult(doc,match,renderMetrics){
 const get=id=>doc.getElementById(id);
 const panel=get('battleResult'),overview=get('battleResultOverview');
 panel.className='battle-result'+(match.result==='Victory'?' victory':match.result==='Defeat'?' defeat':'');
 const identity=get('resultHunterIdentity');
 if(identity)identity.hidden=true;
 get('battleControls').style.display='none';
 overview.replaceChildren();
 const note=doc.createElement('p');
 if(match.clubCup){
   get('battleResultContext').textContent=(match.clubWar?'Club War':match.ranked?'Club Cup':'Club friendly')+' · '+match.opponent;
   get('moveHint').textContent='';
   note.textContent=match.clubWar?(match.result==='Victory'?'3 stars for your club':match.result==='Draw'?'1 star for your club':'No stars this attack'):
     match.ranked?'Your battle is recorded. Open the draw to see who advances.':'Practice complete. Your standings stay unchanged.';
   overview.append(note);
   return;
 }
 if(isFounders(match)){
   get('battleResultContext').textContent='Founders Season · '+(match.ai?'AI Seeker ':'vs ')+(match.ai?.name||match.opponent||'Opponent');
   get('moveHint').textContent='';
   foundersResult(doc,match,overview);
   note.textContent='Ranked battles give no EXP, coins or items.';
 }else if(match.ai){
   // The server has already counted this result. A reload must never add it again.
   const {name,wins,losses,draws}=match.ai;
   const record=doc.createElement('p'),title=doc.createElement('strong');
   title.textContent='Your record vs '+name;
   record.className='pvp-ai-record';
   record.append(title,' '+wins+(wins===1?' win':' wins')+' · '+losses+(losses===1?' loss':' losses')+' · '+draws+(draws===1?' draw':' draws'));
   overview.append(record);
   note.textContent='AI practice gives no rewards and does not affect your rating.';
 }else{
   renderMetrics?.(overview,'+0','+0 HC','+0','0');
   note.textContent=match.mode==='casual'?'Casual battles use Level 50. Your collection and rewards stay unchanged.':
     'Competitive battles give no collection EXP, Seeker EXP or Honour Coins.';
 }
 overview.append(note);
}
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
    btn.dataset.lastPvpLabel=btn.textContent;
    const signal=a.cost?'−'+a.cost:a.gain?'+'+a.gain:'';
    const matchup=a.pierce?'Pierce guard':a.factor!=null?'×'+Math.round(a.factor*100)/100:'';
    btn.dataset.compactLabel=[(a.name||a.id).toUpperCase(),signal&&(signal+(need?' · Need '+need:' Sig')),matchup].filter(Boolean).join('\n');
    btn.classList.add('core-move');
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
  const meter=match.overload||{};byId('overloadBar').value=meter.charge||0;
  byId('overloadValue').textContent=meter.charge===100?'Ready':(meter.charge||0)+' / 100';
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
  byId('passiveInfo').textContent='Actions, stats and conditions are enforced by the battle server.';
  byId('moveHint').textContent=isFounders(match)?'Founders Season · '+match.tier+' · Your rating '+points(match.rating):
    match.mode==='casual'?'Level 50 · no equipment or battle items.':'Competitive · your saved build and match-local items.';
  root.setAttribute('aria-busy',String(playing||busy||interrupted||match.locked));
  byId('battleTurnStatus').textContent=playing?'Resolving turn — watch the battle':interrupted?'Reconnecting — turn timer continues':match.phase==='done'?match.result:match.locked?'Action locked — waiting for opponent':match.replacement?'Choose your replacement':match.enemyReplacement?'Opponent is choosing a replacement':busy?'Connecting…':'Your turn — choose a move';
  const visibleStatus=byId('pvpActionStatus');
  if(visibleStatus)visibleStatus.textContent=interrupted?'Reconnecting — please wait':playing?'Resolving turn':match.phase==='done'?match.result:match.locked?'Move locked — waiting for opponent':match.replacement?'Choose a replacement':match.enemyReplacement?'Opponent choosing replacement':busy?'Connecting…':failedAction?'Action not received — choose again':'Your turn — choose a move';
  byId('pvpExitBattle').disabled=busy||playing||interrupted;
  byId('pvpExitBattle').textContent=match.phase==='done'?'Return to Arena':'Concede';
  if(match.replacement&&!blocked()&&byId('squadSwitchPanel').hidden)panel('switch');
  tick();
 }
 function tick(){
  if(!active||!match)return;
  if(match.clubCup){
    byId('pvpLiveInfo').textContent=(match.clubWar?'Club War':match.ranked?'Club Cup':'Friendly')+' · '+match.opponent;
    byId('pvpTimer').textContent='Turn '+match.turn+' · Offline squad';
    byId('moveHint').textContent=match.clubWar?'Club War · Level 50 · No items or equipment':'Club Cup · No items or equipment';
    byId('pvpExitBattle').textContent=match.phase==='done'?(match.clubWar?'Return to War Room':'Return to Cup'):'Pause';
    return;
  }
  const remaining=match.phase==='active'?Math.max(0,Math.ceil((Date.parse(match.deadline)-Date.now())/1000)||0):0;
  const status=byId('pvpArtStatus');
  if(status){
    const images=root.querySelectorAll('#playerBattleMonster img,#enemyBattleMonster img');
    if(match.phase==='active')status.hidden=!Array.from(images).some(img=>!img.complete);
  }
  byId('pvpTimer').textContent=match.phase==='active'?'Turn '+match.turn+' · '+remaining+'s':
    playing?'Turn '+match.turn:isFounders(match)?'Founders Season':match.result||'Complete';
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
  else if(match.clubCup)submit('pause');
  else if(w.confirm(match.ranked?'Concede this ranked battle? This counts as a defeat.':'Concede this battle?'))submit('exit');
 }
 function capture(e){
  if(!active)return;
  const btn=e.target.closest?.('button');if(!btn||!root.contains(btn))return;
  // Even unexpected native buttons cannot change local progression during PvP.
  e.preventDefault();e.stopImmediatePropagation();
  if(btn.id==='pvpExitBattle'||btn.id==='battleAgainButton'){exit();return;}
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
 function finishMatch(recovered=false){
  const generation=token;
  playing=true;
  const complete=()=>{
    if(!active||generation!==token)return;
    playing=false;
    drawControls();
  };
  try{
    const presentation=native.result(match,{recovered});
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
      // The final KO belongs to the paired result. Keep the solo defeat
      // animation for a reserve switch, where there is no result yet.
      if(defeated.length&&match.phase==='done'&&next.seq===match.eventSeq){
        await wait(180);
        continue;
      }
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
    for(const lead of [m.team?.[m.active],m.enemyTeam?.[m.enemyActive]]){
      try{w.ScanbornArtwork?.warmBattle(lead?.name,lead?.radiant===true);}catch{}
    }
    if(!native.mount(m))return false;
    active=true;token++;match=m;shownSeq=m.eventSeq||0;shownFrame=frameFrom(m);
    showOpponent(m);
    byId('pvpBattleHeader').hidden=false;native.frame(shownFrame,m);
    byId('battleLog').textContent=m.phase==='done'?'Battle complete.':m.note||'Choose your move.';
    // A result first seen on mount is a saved record, not a live finish.
    if(m.phase==='done')finishMatch(true);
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
  byId('pvpBattleHeader').hidden=true;
  delete byId('pvpBattleHeader').dataset.ai;
  delete byId('pvpBattleHeader').dataset.founders;
  byId('pvpLiveInfo').replaceChildren();
  byId('pvpBattleHeader').style.removeProperty('height');
  byId('pvpBattleHeader').style.removeProperty('box-sizing');
  if(byId('pvpArtStatus'))byId('pvpArtStatus').hidden=true;
  for(const btn of root.querySelectorAll('[data-pvp-action]')){delete btn.dataset.pvpAction;delete btn.dataset.lastPvpLabel;}
  byId('weatherChoice').replaceChildren();byId('hazardChoice').replaceChildren();
  byId('battleItemsButton').hidden=false;
  native.unmount();
 }
 return {present,stop,tick,isActive:()=>active,setBusy:(b,i,f=false)=>{busy=b;interrupted=i;failedAction=f;drawControls();}};
}
w.ScanbornOnlineBattleView={create,renderResult};
})(window,document);
