// Render exclusively from server snapshots. Never call the offline combat engine.
export function renderWildBattlePanel({root, client, view=client.view(), execute, ultimateLabel, moveLabel, movePreview, specialLabel, rolePreview, artwork, speciesType, onReload, presentation, renderMetrics}) {
  if(view.battle?.state&&presentation?.prepare)presentation.prepare(root,view);else root.replaceChildren();
  const {encounter,battle,receipt,busy,uncertain}=view;
  const doc=root.ownerDocument;
  const add=(tag,text,parent=root)=>{const node=doc.createElement(tag);node.textContent=text;parent.append(node);return node;};
  const button=(label,fn,disabled=false,parent=root,visual=null)=>{
    const node=add("button",label,parent);node.type="button";node.disabled=busy||disabled;
    node.addEventListener("click",()=>{void execute(fn,visual);});return node;
  };
  if(!battle?.state)add("h2","Wild encounter • secure battle");
  if(!encounter){presentation?.restore();add("p","No server encounter found.");button("Check encounter",()=>client.refresh());return;}
  const state=battle?.state;
  if(receipt){
    if(state)presentation?.render(root,view);else presentation?.restore();
    // A reload can restore a settled receipt without the original battle.
    // Never simulate awards or run the local progression code on this path.
    const won=receipt.outcome==="won";
    const result=add("div","");result.className="secure-wild-result battle-result "+(won?"victory":"defeat");
    add("h2",won?"Victory!":"BATTLE LOST",result);
    add("p","Wild encounter",result);
    const awards=Array.isArray(receipt.monsterXP)?receipt.monsterXP:null;
    const total=key=>awards?.every(row=>Number.isSafeInteger(row?.[key]))?awards.reduce((sum,row)=>sum+row[key],0):null;
    const amount=(n,suffix="")=>Number.isSafeInteger(n)?"+"+n+suffix:"—";
    const overview=add("div","",result);overview.className="battle-result-overview";
    const xp=total("xp"),levels=total("levels");
    renderMetrics?.(overview,amount(xp),amount(receipt.coins," HC"),amount(receipt.seekerXP),String(levels??"—"));
    add("p",(receipt.coins??"—")+" Honour Coins • "+(receipt.seekerXP??"—")+" Seeker XP",result);
    if(xp!==null)add("p","Monster XP: "+amount(xp)+" • Levels gained: "+(levels??"—"),result);
    if(awards?.length||receipt.masteryCount){
      const details=add("details","",result);details.className="inventory-card battle-info-guide";
      add("summary","Detailed EXP and reward breakdown",details);
      for(const award of awards||[]){
        const member=award?.barcode&&(state?.squad||state?.playerSquad)?.find(m=>m.barcode===award.barcode);
        const name=award?.species||award?.name||member?.species||"Scanborn";
        add("p",name+" · "+amount(award?.xp)+" EXP · Levels gained "+(award?.levels??"—"),details);
      }
      if(receipt.masteryCount)add("p","Mastery victory for "+receipt.masteryCount+" participating Scanborn.",details);
    }
    button("Load settled account progress",()=>onReload(receipt),false,result);
    return;
  }
  if(!state){
    presentation?.restore();
    add("p",uncertain?"Battle start may have reached the server. Refresh before retrying.":"Choose your squad before starting.");
    button("Refresh encounter",()=>client.refresh());
    return;
  }
  const turn=add("p","Turn "+battle.turn_number+(busy?" • Resolving action…":""));
  if(root.querySelector?.(".secure-wild-stage"))root.prepend(turn);
  turn.className="battle-assistive";turn.setAttribute("role","status");
  const locked=uncertain||state.phase!=="player_action";
  const finished=["won","lost"].includes(battle.status);
  function disclosure(parent,label,className="") {
    const details=add("details","",parent);details.className=className;details.name="secure-battle-utility";
    const summary=add("summary",label,details);
    const body=add("div","",details);body.className="battle-tool-body";
    const options=add("div","",body);
    return {details,summary,options};
  }
  if(!finished){
    const utility=add("div","");utility.className="secure-battle-utility";
    const stage=root.querySelector?.(".secure-wild-stage");if(stage)root.insertBefore(utility,stage);
    const overload=disclosure(utility,"⚡ Scanner Overload","secure-overload");
    const charge=state.overload?.charge||0;
    add("span",charge===100?"Ready":charge+" / 100",overload.summary);
    const meter=add("progress","",overload.summary);meter.max=100;meter.value=charge;meter.setAttribute("aria-label","Scanner Overload");
    const unavailable=locked||charge!==100;
    const hint=add("p","At 100, use a Seeker power before your move or spend your turn on your monster’s ultimate. After Surge, the next refill earns 30% per hit (rounded down, max +5).",overload.options);
    hint.className="scanner-hint";
    const powers={amplify:"Amplify · Next hit +50%",heal:"Reconstruct · Heal 40% max HP",firewall:"Phase Shield · Block next hit",reboot:"Reboot · Clear conditions and stat drops",disrupt:"Disrupt · Suppress passive for 3 turns"};
    const invalid={heal:state.playerHP>=state.playerMaxHP,reboot:!state.playerCondition&&!Object.values(state.playerStages||{}).some(n=>n<0),disrupt:state.enemyHasPassive===false,firewall:state.overload?.firewall,amplify:state.overload?.amplify};
    for(const [key,title] of Object.entries(powers)){
      button(title,()=>client.action("support",key),unavailable||!!invalid[key],overload.options,{kind:"support",key}).dataset.overload=key;
    }
    const title=ultimateLabel?.(state.playerCombat);
    button("Monster ultimate · Signature Surge"+(title?" — "+title:""),()=>client.action("surge"),unavailable,overload.options,{kind:"surge"}).dataset.overload="surge";
    if(view.capabilities?.includes("field")){
      const field=disclosure(utility,"FIELD · Weather & traps","secure-field");
      const weather={heat:["Intense Heat",["fire","warrior"]],rain:["Heavy Rain",["water"]],snow:["Blizzard",["frost","wind"]],sand:["Sandstorm",["earth","metal"]],storm:["Thunderstorm",["electric"]],growth:["Overgrowth",["leaf","toxic","insect"]],eclipse:["Eclipse",["shadow","undead"]],dawn:["Radiant Dawn",["light","psychic"]]};
      const active=state.weather?.until>=battle.turn_number;
      if(active)add("p",weather[state.weather.key]?.[0]+" · "+(state.weather.until-battle.turn_number+1)+" turns",field.options);
      for(const [key,[label,types]] of Object.entries(weather))if(types.some(t=>state.playerCombat.elements?.includes(t)))button(label+" · 20 Signal",()=>client.action("field",key),locked||state.playerSignal<20||active&&state.weather.key===key,field.options,{kind:"field",key});
      button("Clear weather & your side · 10 Signal",()=>client.action("field","clear"),locked||state.playerSignal<10||(!active&&!state.hazards?.player),field.options,{kind:"field",key:"clear"});
      button("Set trap · 15 Signal",()=>{},true,field.options);
      add("p","Traps require an opponent with a living reserve.",field.options);
    }
    if(view.capabilities?.includes("tactic")){
      const tactics=disclosure(utility,"TACTICS · Priority & stats","secure-tactics");
      for(const [key,label,side,stat,delta] of [["jab","Quick Jab · first / 60% damage"],["focus","Focus · Both attacks +1","player","attack",1],["brace","Brace · Both defences +1","player","defence",1],["haste","Accelerate · Speed +1","player","speed",1],["expose","Expose · Enemy defences −1","enemy","defence",-1],["slow","Slow · Enemy speed −1","enemy","speed",-1]]){
        button(label,()=>client.action("tactic",key),locked||!!side&&(state.playerSignal<15||state[side+"Stages"]?.[stat]===3*delta),tactics.options,{kind:"tactic",key});
      }
      add("p","Jab earns 5 Signal. Stat moves cost 15 Signal and take a turn.",tactics.options);
    }
  }
  if(!presentation?.render(root,view)){
  const cards=add("div","");cards.style.display="grid";cards.style.gridTemplateColumns="repeat(2,minmax(0,1fr))";cards.style.gap="8px";
  for(const side of ["player","enemy"]){
    const card=add("div","",cards);const combat=state[side+"Combat"];
    add("h3",state[side+"Species"]+" · Lv "+combat.level,card);
    if(artwork){const art=artwork(combat,side);if(art)card.append(art);}
    add("p","HP "+state[side+"HP"]+" / "+state[side+"MaxHP"],card);
    const hp=add("progress","",card);hp.max=state[side+"MaxHP"];hp.value=state[side+"HP"];hp.style.width="100%";hp.style.accentColor=hp.value<=hp.max*.25?"#ef4444":hp.value<=hp.max*.5?"#fbbf24":"#22c55e";
    add("p","Signal "+state[side+"Signal"]+" / 100",card);
    const condition=state[side+"Condition"];if(condition?.remaining>0)add("p",condition.kind+" · "+condition.remaining+" action"+(condition.remaining===1?"":"s")+" remaining",card);
  }
  }
  if(["won","lost"].includes(battle.status)){
    const result=add("div","");result.className="secure-wild-result";
    add("p","Battle complete. Secure reward settlement is pending.",result);
    button("Retry settlement",()=>client.settle(),uncertain,result);
    button("Refresh battle",()=>client.refresh(),false,result);return;
  }
  if(uncertain)add("p","Connection interrupted. Refresh before taking another action.");
  const actions=add("div","");actions.className="secure-wild-actions";actions.setAttribute("role","group");actions.setAttribute("aria-label","Battle moves");
  const costs={energy:35,breaker:55,cleave:15,dash:20,breach:25,rush:40,burst:55,crash:65};
  for(const [slot,key] of (state.playerCombat.moves||[]).entries()){
    const preview=movePreview?.(state,key,battle.turn_number);
    const cost=preview?.cost??costs[key]??0,need=Math.max(0,cost-state.playerSignal);
    const label=moveLabel(state.playerCombat,key);
    const move=button(preview?.label??(label+(cost?" • "+cost+" Signal"+(need?" · Need "+need:""):"")),()=>client.action("core",key),locked||need>0,actions,{kind:"core",key});
    move.dataset.battleControl=["attack","surge","elemental","breaker"][slot];move.className="core-move";
    move.setAttribute("aria-label",label.toUpperCase());
    if(preview?.compact)move.dataset.compactLabel=preview.compact;
  }

  const roles={attacker:"Power Strike",tank:"Fortify",support:"Team Heal",disruptor:"Signal Jam"};
  if(roles[state.playerCombat.role]){
    const role=state.playerCombat.role;
    const full=state.playerHP===state.playerMaxHP&&(state.squad||state.playerSquad||[]).every((m,i)=>i===state.activeSquadIndex||m.hp===0||m.hp===m.maxHP);
    button(rolePreview?.(state)??roles[role]+" • 40 Signal",()=>client.action("role"),locked||state.playerSignal<40||(role==="support"&&full),actions,{kind:"role"}).dataset.battleControl="role";
  }
  button("Guard • +30 Signal",()=>client.action("core","guard"),locked,actions,{kind:"core",key:"guard"}).dataset.battleControl="guard";
  const extras=add("div","");extras.className="secure-battle-options";
  const squadMenu=disclosure(extras,"Switch Scanborn");
  for(const [i,m] of (state.squad||state.playerSquad||[]).entries()){
    const active=i===state.activeSquadIndex;
    const hp=active?state.playerHP:m.hp;
    const title=(active?"Active: ":"Switch: ")+m.species;
    const choice=button(title+" • "+hp+"/"+m.maxHP+" HP",()=>client.action("switch",undefined,i),locked||active||hp<=0||state.playerCondition?.kind==="rooted"&&state.playerCondition.remaining>0,squadMenu.options,{kind:"switch",target:i});
    doc.defaultView?.scanbornReactions?.switchCard?.(choice,{title,species:m.species,type:speciesType?.(m.species),summary:hp+"/"+m.maxHP+" HP"+(hp<=0?" · Fainted":""),hp,maxHP:m.maxHP});
  }
  const itemMenu=disclosure(extras,"Battle items");
  for(const [key,label] of [["potion","Healing Potion"],["battery","Signal Battery"],["shield","Shield Capsule"]]){
    const qty=state.battleItemStock?.[key]||0;
    button(label+" × "+qty,()=>client.action("item",key),locked||!qty||(key==="potion"&&state.playerHP===state.playerMaxHP)||(key==="battery"&&state.playerSignal===100)||(key==="shield"&&state.playerShield===true),itemMenu.options,{kind:"item",key});
  }
  extras.hidden=true;
  const menuControls=new Map();
  function closeMenus(){
    for(const [menu,control] of menuControls){menu.details.open=false;control.setAttribute("aria-expanded","false");}
    extras.hidden=true;
  }
  for(const [title,menu,kind] of [["🎒 USE ITEM",itemMenu,"item"],["🔄 SWITCH SCANBORN",squadMenu,"switch"]]){
    const control=add("button",title,actions);control.type="button";control.dataset.battleControl=kind;control.disabled=busy||locked;
    control.setAttribute("aria-expanded","false");
    menuControls.set(menu,control);
    const close=add("button",kind==="switch"?"Close switch menu":"Close item menu",menu.options);
    close.type="button";close.className="secure-menu-close";
    menu.options.prepend(close);
    close.addEventListener("click",()=>{closeMenus();control.focus({preventScroll:true});});
    control.addEventListener("click",()=>{
      const wasOpen=menu.details.open;closeMenus();
      if(!wasOpen){extras.hidden=false;menu.details.open=true;control.setAttribute("aria-expanded","true");close.focus({preventScroll:true});}
    });
  }
  if(view.capabilities?.includes("special")&&state.playerCombat.level>=50&&specialLabel){
    const special=button("SPECIAL: "+specialLabel(state.playerCombat).toUpperCase(),()=>client.action("special"),locked||state.specialUsed||(state.playerCombat.familyId==="water"&&state.playerHP===state.playerMaxHP)||state.playerCondition?.kind==="signal jam"&&state.playerCondition.remaining>0,actions,{kind:"special"});
    special.dataset.battleControl="special";
  }
  // Draw actions in the same stage grid as the standard battle controls.
  // The generated buttons are exclusively bound to the server client.
  presentation?.mountActions?.(actions);
  if(uncertain)button("Refresh battle",()=>client.refresh());
  else{
    const refresh=disclosure(root,"Connection & recovery","secure-wild-recovery");
    button("Refresh battle",()=>client.refresh(),false,refresh.options);
  }
}

