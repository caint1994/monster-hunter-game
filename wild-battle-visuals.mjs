// Presentation adapter only. It reuses the canonical arena/rig nodes and
// delegates every game-state change to the secure wild battle client.
const sides=["player","enemy"];
const namedMoves={guard:"Guard",power_strike:"Power Strike",fortify:"Fortify",team_heal:"Team Heal",signal_jam:"Signal Jam",heal:"Reconstruct",reboot:"Reboot",amplify:"Amplify",firewall:"Phase Shield",disrupt:"Disrupt",potion:"Healing Potion",battery:"Signal Battery",shield:"Shield Capsule"};
const defensive=new Set(["guard","fortify","team_heal","heal","reboot","amplify","firewall","disrupt","potion","battery","shield"]);
const coreMoves=new Set(["jab","physical","energy","breaker","slam","spark","wave","cleave","dash","breach","rush","burst","crash"]);
const safeNumber=value=>Number.isFinite(Number(value))?Math.max(0,Number(value)):0;
const other=side=>side==="player"?"enemy":"player";
const combatKey=(state,side)=>side==="player"?String(state?.activeSquadIndex??0)+":"+state?.playerSpecies:String(state?.enemySpecies);
const hasOwn=(object,key)=>Object.prototype.hasOwnProperty.call(object||{},key);

// Preserve the actual server action order and skip actions the server skipped.
// Older responses with no action metadata may show a generic confirmed hit,
// but never infer an unconfirmed named enemy move or modify a snapshot.
export function wildVisualEvents(before,after,result,requested) {
  if(!before||!after||!result?.allowed||!requested)return [];
  const events=[];
  const push=(side,data,key,opts={})=>{
    if(!data||data.allowed===false||data.skipped===true)return;
    const move=data.move||key;
    if(typeof move!=="string"||!move)return;
    const damage=safeNumber(data.damage);
    const healed=safeNumber(data.healed);
    events.push({side,key:move,damage,healed,critical:data.critical===true,blocked:data.blocked===true,
      self:defensive.has(move)||opts.self===true,miss:damage===0&&healed===0&&coreMoves.has(move)&&!data.blocked,
      ...opts});
  };
  const a=result.action;
  if(a&&typeof a==="object"){
    if(requested.kind==="core"||requested.kind==="tactic"&&requested.key==="jab"){
      const player=()=>push("player",a.playerAction,requested.key);
      const enemy=()=>push("enemy",a.enemyAction);
      if(a.enemyFirst){enemy();player();}else{player();enemy();}
    }else if(requested.kind==="role"){
      push("player",a,a.move||({attacker:"power_strike",tank:"fortify",support:"team_heal",disruptor:"signal_jam"})[before.playerCombat?.role]);
      push("enemy",a.enemyAction);
    }else if(requested.kind==="item"){
      if(a.consumed!==false)push("player",a,a.item||requested.key,{self:true});
      push("enemy",a.enemyAction);
    }else if(requested.kind==="switch"){
      push("enemy",a.enemyAction);
    }else if(requested.kind==="support"){
      push("player",a,requested.key,{self:requested.key!=="disrupt"});
    }else if(["field","tactic","special"].includes(requested.kind)){
      push("player",a,a.move||requested.key,{self:requested.kind!=="special"||!a.damage});
      push("enemy",a.enemyAction);
    }else if(requested.kind==="surge"){
      const damage=hasOwn(a,"damage")?safeNumber(a.damage):Math.max(0,safeNumber(before.enemyHP)-safeNumber(after.enemyHP));
      push("player",{...a,move:"signature",damage},"signature",{signature:true});
      push("enemy",result.surgeCounterattack);
    }
  }else{
    if(requested.kind==="core"||requested.kind==="tactic"&&requested.key==="jab"){
      const damage=Math.max(0,safeNumber(before.enemyHP)-safeNumber(after.enemyHP));
      push("player",{damage},requested.key);
    }
    const damage=Math.max(0,safeNumber(before.playerHP)-safeNumber(after.playerHP));
    if(damage)push("enemy",{damage},"attack");
  }
  // A forced replacement is held for presentation on the pre-action snapshot.
  // Do not invent a post-knockout action for the defeated combatant.
  if(combatKey(before,"player")!==combatKey(after,"player")&&requested.kind!=="switch"){
    const defeated=(after.squad||after.playerSquad||[])[before.activeSquadIndex];
    if(defeated?.hp!==0)return [];
    const lastEnemy=events.findIndex(event=>event.side==="enemy");
    if(lastEnemy>=0)events.splice(lastEnemy+1);
  }
  return events;
}

export function createWildBattleVisuals({document:doc,win=globalThis.window,command,prepareSeekerCommand,seekerEnding,honourEffect,artwork,identity,moveLabel,moveAnimationTitle,signatureLabel,types,loadMotion,mountMotion,finishMotion,sound,surge,resolvedEffects}) {
  const stage=doc.getElementById("playerBattleMonster")?.closest(".battle-stage-3d");
  if(!stage)return null;
  const home=stage.parentNode,anchor=stage.nextSibling;
  const hosts=Object.fromEntries(sides.map(side=>[side,doc.getElementById(side+"BattleMonster")]));
  const health=Object.fromEntries(sides.map(side=>[side,doc.getElementById(side+"HealthBar")]));
  const controls=["battleControls","rivalTrainerName","rivalRoster"].map(id=>doc.getElementById(id)).filter(Boolean);
  const original=controls.map(node=>[node,node.hidden,node.style.display,node.inert]);
  const current={};
  let actionHost=null;
  function removeActions(){actionHost?.remove();actionHost=null;}
  function mountActions(actions){
    removeActions();
    if(!attached)return;
    actionHost=actions;
    stage.append(actions);
  }
  let encounterId=null,finished=null,attached=false,ending=null;
  const actionWindow=1800;
  let timers=[],completeSequence=null;
  const cosmetic=(fn)=>{try{return fn();}catch{return undefined;}};
  const clear=()=>{if(attached)stage.querySelector?.(".seeker-command")?.remove();for(const timer of timers)win.clearTimeout(timer);timers=[];const done=completeSequence;completeSequence=null;done?.();};
  const reduced=()=>doc.hidden||doc.documentElement?.classList?.contains("scanborn-reduced-motion")||win.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  function endPresentation(){
    if(!ending)return;
    const current=ending;
    ending=null;
    win.clearTimeout(current.timer);
    doc.removeEventListener("visibilitychange",current.visibility);
    if(current.playing)cosmetic(()=>seekerEnding?.cancel());
    delete stage.dataset.wildFinalMotion;
    removeActions();
  }
  function restore(){
    clear();
    endPresentation();
    removeActions();
    if(!attached)return;
    for(const [node,hidden,display,inert] of original){node.hidden=hidden;node.style.display=display;node.inert=inert;}
    stage.classList.remove("secure-wild-stage");
    home.insertBefore(stage,anchor?.parentNode===home?anchor:null);
    for(const side of sides){hosts[side].replaceChildren();delete current[side];}
    cosmetic(()=>win.ScanbornBattleFX?.reset());
    cosmetic(()=>win.ScanbornCries?.stop?.("battle"));
    attached=false;encounterId=finished=null;
  }
  function render(root,view){
    const state=view.battle?.state;
    if(!state||!state.playerCombat||!state.enemyCombat){restore();return false;}
    const changed=encounterId!==view.encounter?.id;
    const entering=changed||!attached, previousPlayer=current.player?.key;
    if(changed){clear();endPresentation();encounterId=view.encounter?.id;finished=null;cosmetic(()=>win.ScanbornTransitions?.message("Wild encounter"));for(const side of sides)delete current[side];}
    const historicalOutcome=view.receipt?.outcome||view.battle.status;
    const historicalResult=(changed||!attached)&&["won","lost"].includes(historicalOutcome);
    // Opening a completed encounter for settlement should not replay effects or
    // load two motion engines. A victory reached in this session still animates.
    if(historicalResult)finished=historicalOutcome;
    const terminal=[ "won","lost" ].includes(historicalOutcome);
    if(!terminal||!attached)removeActions();
    else if(actionHost){
      actionHost.inert=true;
      for(const button of actionHost.querySelectorAll("button"))button.disabled=true;
    }
    attached=true;stage.classList.add("secure-wild-stage");
    stage.dataset.polishFast="false";
    for(const node of controls){node.hidden=true;node.style.display="none";node.inert=true;}
    if(stage.parentNode!==root)root.append(stage);
    for(const side of sides){
      const host=hosts[side],combat=state[side+"Combat"],species=state[side+"Species"]||combat.species;
      const monster={...combat,species,name:species==="Luminox"?"Luminala":species};
      const key=String(encounterId)+":"+combatKey(state,side)+(monster.radiant===true?":radiant":"");
      if(current[side]?.key!==key||!host.querySelector(".battle-artwork")){
        const art=artwork(monster,side);
        const label=doc.createElement("p");label.textContent=(monster.radiant===true?"Radiant ":"")+monster.name+" • Level "+monster.level;
        const condition=doc.createElement("p");condition.className="secure-wild-condition";
        condition.hidden=true;
        const nodes=[art,label];const type=identity?.(monster);if(type)nodes.push(type);nodes.push(condition);
        host.dataset.element=types(monster)[0];
        host.replaceChildren(...nodes);
        if(side==="player"&&!historicalResult)cosmetic(()=>prepareSeekerCommand?.());
        current[side]={key,monster,art,condition};
        if(!historicalResult){
          cosmetic(()=>win.ScanbornPolishFX?.creature(art,monster,types(monster)));
          if(side==="enemy")cosmetic(()=>win.ScanbornPolishFX?.arena(stage,host.dataset.element));
          cosmetic(()=>{void Promise.resolve(loadMotion?.(monster.name,monster.radiant===true)).catch(()=>{});});
          cosmetic(()=>mountMotion?.(host,monster,art));
        }
      }
      const hp=safeNumber(state[side+"HP"]),max=Math.max(1,safeNumber(state[side+"MaxHP"]));
      const pct=Math.min(100,hp/max*100),signal=Math.min(100,safeNumber(state[side+"Signal"]));
      // The server's current snapshot is always the value displayed.
      cosmetic(()=>win.scanbornReactions?.health(health[side],current[side].key,pct));
      health[side].style.width=pct+"%";
      health[side].style.background=pct<=25?"#ef4444":pct<=50?"#fbbf24":"#22c55e";
      doc.getElementById(side+"HealthText").textContent=hp+" / "+max+" HP";
      doc.getElementById(side+"SignalText").textContent=signal+" / 100";
      doc.getElementById(side+"SignalBar").style.width=signal+"%";
      const cond=state[side+"Condition"],line=current[side].condition;
      line.hidden=!(cond?.remaining>0);
      line.textContent=line.hidden?"":cond.kind+" · "+cond.remaining+" action"+(cond.remaining===1?"":"s")+" remaining";
      cosmetic(()=>win.ScanbornPolishFX?.hp(host,encounterId,current[side].key,hp,false));
    }
    // Server redraws, repeated action frames and the later slide-in animation
    // reuse these keys. Sound the arriving fighter only on its confirmed frame.
    if(!terminal){
      if(entering||previousPlayer!==current.player.key)
        cosmetic(()=>honourEffect?.(hosts.player,"summon",(state.squad||state.playerSquad)?.[state.activeSquadIndex??0]?.barcode));
      if(entering)cosmetic(()=>win.ScanbornCries?.entrance?.(current.player.monster,current.enemy.monster,{wildFirst:true}));
      else if(previousPlayer!==current.player.key)cosmetic(()=>win.ScanbornCries?.switchIn?.(current.player.monster,"player"));
    }
    if(!["won","lost"].includes(view.battle.status)){
      cosmetic(()=>win.ScanbornBattleFX?.sync(encounterId,sides.map(side=>({identity:current[side].key,kind:state[side+"Condition"]?.kind,alive:state[side+"HP"]>0}))));
      cosmetic(()=>win.ScanbornBattleFX?.fieldSync?.(encounterId,{hazards:state.hazards,amplify:state.overload?.amplify,firewall:state.overload?.firewall,disrupt:state.overload?.disrupt}));
    }
    cosmetic(()=>win.ScanbornPolishFX?.section());
    return true;
  }
  function finish(view){
    if(!attached||!stage.isConnected)return;
    const outcome=view.receipt?.outcome||view.battle?.status;
    if(!["won","lost"].includes(outcome)||finished===outcome)return;
    finished=outcome;
    cosmetic(()=>win.ScanbornCries?.stop?.("battle"));
    cosmetic(()=>win.ScanbornBattleFX?.finish());
    const winner=outcome==="won"?"player":"enemy";
    if(winner==="player"){
      const state=view.battle?.state;
      cosmetic(()=>honourEffect?.(hosts.player,"victory",(state.squad||state.playerSquad)?.[state.activeSquadIndex??0]?.barcode));
    }
    cosmetic(()=>sound?.({kind:"ko",side:other(winner),delay:reduced()?0:620}));
    if(!reduced()){
      stage.dataset.wildFinalMotion="true";
      // Settlement can redraw this encounter while its last poses play.
      // Hold the result through both sequences without delaying settlement.
      const sequence=ending={visibility:()=>{if(doc.hidden)endPresentation();}};
      const valid=()=>ending===sequence&&attached&&stage.isConnected&&!reduced();
      doc.addEventListener("visibilitychange",sequence.visibility);
      cosmetic(()=>seekerEnding?.prepare(outcome==="won"));
      sequence.timer=win.setTimeout(async()=>{
        try{
          if(valid()&&seekerEnding){
            sequence.playing=true;
            await seekerEnding.play(outcome==="won",valid);
          }
        }catch{/* Always release the confirmed result if the artwork fails. */}
        finally{
          sequence.playing=false;
          if(ending===sequence)endPresentation();
        }
      },3600);
      const winnerArt=current[winner]?.art,loserArt=current[other(winner)]?.art;
      // Individual rig scripts wrap the shared reactions API.
      const custom=!win.EmberfangRig?.active(winnerArt)&&!win.EmberfangRig?.active(loserArt)&&cosmetic(()=>win.ScanbornMotion?.finish(winnerArt,loserArt))===true;
      if(!custom&&cosmetic(()=>finishMotion?.(winnerArt,loserArt))!==true)
        cosmetic(()=>win.scanbornReactions?.finish(winnerArt,loserArt));
    }else removeActions();
  }
  function draw(event,requested,before){
    if(!attached||!stage.isConnected||doc.hidden)return;
    const side=event.side,targetSide=event.self?side:other(side),source=hosts[side],target=hosts[targetSide];
    const actor=current[side]?.monster;
    if(!actor||!target)return;
    const move=event.signature?signatureLabel?.(actor)||"Signature Surge":namedMoves[event.key]||(coreMoves.has(event.key)?moveLabel(actor,event.key):event.key==="attack"?"Attack":event.key.replaceAll("_"," "));
    cosmetic(()=>win.ScanbornTransitions?.message(actor.name+" · "+move));
    const log=doc.getElementById("battleLog");if(log)log.textContent=actor.name+" · "+move+(event.damage?" · "+event.damage+" damage":event.healed?" · "+event.healed+" HP restored":"");
    const signature=event.signature&&!reduced()&&cosmetic(()=>surge?.(actor.name,move,source,target,()=>{},Math.min(25,safeNumber(before.enemySignal),100-safeNumber(before.playerSignal))));
    const animation=moveAnimationTitle?.(actor,event.key,move)??move;
    const active=!signature&&!reduced()&&cosmetic(()=>win.scanbornMoves?.play(target,source,animation,source.dataset.element));
    const delay=signature?2700:active?340:0;
    // The server returns display titles for field actions and tactics. Recover
    // their stable keys only for the confirmed player action, never its counter.
    const category=side==="player"?requested.kind:null;
    const key=category==="special"?"special":
      ["field","tactic","item","support"].includes(category)?requested.key:event.key;
    const tactic=category==="tactic"&&key!=="jab";
    // Miss, reboot, disruption and the surge cinematic own their own audio.
    if(!event.miss&&!signature&&key!=="reboot"&&key!=="disrupt"){
      const kind=event.signature?"surge":event.blocked?"guard":event.damage?"hit":
        category==="field"?"field":tactic?"tactic":key==="battery"?"item":
        event.healed||["heal","potion","team_heal"].includes(key)?"heal":
        ["guard","shield","fortify","firewall"].includes(key)?"guard":
        key==="amplify"?"amplify":key==="special"?"special":"move";
      const destination=tactic&&["slow","expose"].includes(key)?other(side):targetSide;
      const cueKey=kind==="special"?actor.familyId:category==="role"||["signal_jam","power_strike"].includes(key)?"role":key;
      cosmetic(()=>sound?.({kind,key:cueKey,side:destination,monster:actor.name,
        move,type:source.dataset.element,critical:event.critical,delay:event.signature?340:delay,
        compact:!!event.signature},actor,key));
    }
    if(event.damage>0||event.healed>0||event.self||event.miss||event.blocked){
      const number=doc.createElement("span");
      const kind=event.damage>0?"damage":event.healed>0?"heal":"guard";
      number.className="battle-floating-number "+kind;
      number.textContent=event.damage>0?"-"+event.damage:event.healed>0?"+"+event.healed:event.blocked?"BLOCKED":event.miss?"MISS":move.toUpperCase();
      number.setAttribute("aria-hidden","true");
      if(active||signature){number.style.animationDelay=delay+"ms";number.style.animationFillMode="both";}
      (doc.getElementById(targetSide+"BattleFeedback")||target).append(number);win.setTimeout(()=>number.remove(),delay+980);
      if(event.damage>0){
        cosmetic(()=>win.scanbornReactions?.hit(target,health[targetSide],targetSide,delay,event.critical,false,number));
        cosmetic(()=>win.ScanbornPolishFX?.impact(target,{type:source.dataset.element,move:animation,critical:event.critical,strong:false,delay}));
      }else if(event.miss)cosmetic(()=>win.ScanbornBattleFX?.event(targetSide,"miss"));
    }
    const special={heal:"reconstruct",reboot:"reboot",disrupt:"disrupt-pulse",firewall:"firewall-block"}[key];
    if(special)cosmetic(()=>win.ScanbornBattleFX?.event(targetSide,special));
  }
  // A wild turn can contain two actions. Use intermediate snapshots when
  // available so that stat changes and one-turn conditions aren't lost.
  function resolveFrame(before,after,result,event){
    if(!before||!after||!attached||!stage.isConnected||doc.hidden)return;
    for(const side of sides){
      const changed=combatKey(before,side)!==combatKey(after,side);
      const hazard=before.hazards?.[side];
      if(hazard&&!after.hazards?.[side])
        win.ScanbornBattleFX?.event(side,changed?"hazard-trigger":"hazard-clear",hazard);
      if(changed)continue;
      const action=side==="player"?result.action?.playerAction||result.action:result.action?.enemyAction||result.surgeCounterattack;
      const record=s=>({hp:s[side+"HP"],condition:s[side+"Condition"],stages:s[side+"Stages"]});
      resolvedEffects?.(side,current[side]?.monster,record(before),record(after),event?.side===side?event.key:null,action?.skipped===true);
    }
    if(sides.every(side=>combatKey(before,side)===combatKey(after,side)))
      win.ScanbornBattleFX?.sync(encounterId,sides.map(side=>({identity:current[side]?.key,kind:after[side+"Condition"]?.kind,alive:after[side+"HP"]>0})));
  }
  function play(before,after,result,requested){
    clear();
    const events=wildVisualEvents(before,after,result,requested);
    const oldIndex=before?.activeSquadIndex;
    const oldMember=(after?.squad||after?.playerSquad||[])[oldIndex];
    const forced=Boolean(before&&after&&requested?.kind!=="switch"&&
      combatKey(before,"player")!==combatKey(after,"player")&&oldMember?.hp===0);
    if(!result?.allowed||!attached||!stage.isConnected)return Promise.resolve(false);
    if(!events.length)cosmetic(()=>resolveFrame(before,after,result));
    if(!events.length&&!forced)return Promise.resolve(false);
    // Only confirmed actions are animated while the previous server snapshot
    // is on screen. A forced replacement preserves the original defeated rig.
    return new Promise(resolve=>{
      completeSequence=()=>resolve(forced);
      // Give each action its full window even when a busy frame delays a timer.
      let index=0,prior=before;
      function advance(){
        if(index<events.length){
          const event=events[index++];
          const perform=()=>{
            if(attached&&stage.isConnected&&!doc.hidden){
              cosmetic(()=>draw(event,requested,before));
              const action=result.action;
              const intermediate=event.side==="player"?action?.playerAction||action:action?.enemyAction;
              const frame=index===events.length?after:intermediate?.state;
              if(frame?.playerCombat&&frame.enemyCombat){
                cosmetic(()=>resolveFrame(prior,frame,result,event));
                prior=frame;
              }
            }
            timers.push(win.setTimeout(advance,event.signature&&!reduced()?3800:actionWindow));
          };
          const announce=event.side==="player"&&(event.signature||requested.kind==="support");
          const duration=announce&&!reduced()&&cosmetic(()=>command?.(event.signature?"surge":requested.key,current.player?.monster,hosts.player));
          if(duration)timers.push(win.setTimeout(perform,duration));
          else perform();
          return;
        }
        if(!forced){clear();return;}
        if(attached&&stage.isConnected&&!doc.hidden)cosmetic(()=>{
          const art=current.player?.art, name=current.player?.monster?.name;
          cosmetic(()=>win.ScanbornTransitions?.message(name+" was defeated!"));
          cosmetic(()=>sound?.({kind:"ko",side:"player",delay:620}));
          const bar=health.player,pct=0;
          cosmetic(()=>win.scanbornReactions?.health(bar,current.player?.key,pct));
          bar.style.width="0%";bar.style.background="#ef4444";
          doc.getElementById("playerHealthText").textContent="0 / "+before.playerMaxHP+" HP";
          if(!reduced())cosmetic(()=>win.scanbornReactions?.finish(null,art));
        });
        timers.push(win.setTimeout(clear,3600));
      }
      advance();
    });
  }
  function enter(side){
    if(!attached||!stage.isConnected)return Promise.resolve();
    cosmetic(()=>win.ScanbornTransitions?.enter(side,current[side]?.monster?.name));
    return new Promise(resolve=>{
      completeSequence=resolve;
      timers.push(win.setTimeout(clear,850));
    });
  }
  function prepare(root,view){
    const terminal=[ "won","lost" ].includes(view?.receipt?.outcome||view?.battle?.status);
    const retain=terminal&&attached&&encounterId===view?.encounter?.id&&stage.parentNode===root;
    if(!retain)removeActions();
    if(stage.parentNode!==root){root.replaceChildren();return;}
    // The last committed server state may be rendered multiple times during
    // settlement. Keep its previous utility height and original stage/rigs.
    for(const child of Array.from(root.children)){
      if(child===stage)continue;
      if(retain&&child.classList.contains("secure-battle-utility")){
        child.inert=true;
        for(const details of child.querySelectorAll("details"))details.open=false;
        for(const button of child.querySelectorAll("button"))button.disabled=true;
      }else child.remove();
    }
  }
  return {render,play,finish,restore,cancel:clear,enter,mountActions,prepare};
}

