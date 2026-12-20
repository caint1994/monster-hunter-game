// Render exclusively from server snapshots. Never call the offline combat engine.
export function renderWildBattlePanel({root, client, view=client.view(), execute, moveLabel, artwork, speciesType, onReload, presentation}) {
  root.replaceChildren();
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
    add("h3",receipt.outcome==="won"?"Victory!":"Defeated");
    add("p",receipt.coins+" Honour Coins • "+receipt.seekerXP+" Seeker XP");
    for(const award of receipt.monsterXP||[])add("p","Monster XP: +"+award.xp+" • Levels gained: "+award.levels);
    button("Load settled account progress",()=>onReload(receipt));
    return;
  }
  if(!state){
    presentation?.restore();
    add("p",uncertain?"Battle start may have reached the server. Refresh before retrying.":"Choose your squad before starting.");
    button("Refresh encounter",()=>client.refresh());
    return;
  }
  const turn=add("p","Turn "+battle.turn_number+(busy?" • Resolving action…":""));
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
    const overload=disclosure(utility,"⚡ Signal Overload","secure-overload");
    const charge=state.overload?.charge||0;
    add("span",state.overload?.used?"Used":charge+" / 100",overload.summary);
    const meter=add("progress","",overload.summary);meter.max=100;meter.value=charge;meter.setAttribute("aria-label","Squad Overload");
    const unavailable=locked||charge!==100||!!state.overload?.used;
    button("Species Surge",()=>client.action("surge"),unavailable,overload.options,{kind:"surge"});
    for(const key of ["heal","reboot","amplify","firewall","disrupt"])button(key[0].toUpperCase()+key.slice(1),()=>client.action("support",key),unavailable,overload.options,{kind:"support",key});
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
    add("p","Battle complete. Secure reward settlement is pending.");
    button("Retry settlement",()=>client.settle(),uncertain);
    button("Refresh battle",()=>client.refresh());return;
  }
  if(uncertain)add("p","Connection interrupted. Refresh before taking another action.");
  const actions=add("div","");actions.className="secure-wild-actions";actions.setAttribute("role","group");actions.setAttribute("aria-label","Battle moves");
  const costs={energy:35,breaker:55,cleave:15,dash:20,breach:25,rush:40,burst:55,crash:65};
  for(const key of state.playerCombat.moves||[]){
    const cost=costs[key]||0,need=Math.max(0,cost-state.playerSignal);
    button(moveLabel(state.playerCombat,key)+(cost?" • "+cost+" Signal"+(need?" · Need "+need:""):""),()=>client.action("core",key),locked||need>0,actions,{kind:"core",key});
  }
  button("Guard • +30 Signal",()=>client.action("core","guard"),locked,actions,{kind:"core",key:"guard"});
  const roles={attacker:"Power Strike",tank:"Fortify",support:"Team Heal",disruptor:"Signal Jam"};
  if(roles[state.playerCombat.role])button(roles[state.playerCombat.role]+" • 40 Signal",()=>client.action("role"),locked||state.playerSignal<40,actions,{kind:"role"});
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
    button(label+" × "+qty,()=>client.action("item",key),locked||!qty||(key==="potion"&&state.playerHP===state.playerMaxHP)||(key==="battery"&&state.playerSignal===100),itemMenu.options,{kind:"item",key});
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
