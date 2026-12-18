// Render exclusively from server snapshots. Never call the offline combat engine.
export function renderWildBattlePanel({root, client, execute, moveLabel, artwork, onReload, presentation}) {
  root.replaceChildren();
  const view=client.view();
  const {encounter,battle,receipt,busy,uncertain}=view;
  const doc=root.ownerDocument;
  const add=(tag,text,parent=root)=>{const node=doc.createElement(tag);node.textContent=text;parent.append(node);return node;};
  const button=(label,fn,disabled=false,parent=root,visual=null)=>{
    const node=add("button",label,parent);node.type="button";node.disabled=busy||disabled;
    node.addEventListener("click",()=>{void execute(fn,visual);});return node;
  };
  add("h2","Wild encounter • secure battle");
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
  add("p","Turn "+battle.turn_number+(busy?" • Resolving action…":""));
  if(!presentation?.render(root,view)){
  const cards=add("div","");cards.style.display="grid";cards.style.gridTemplateColumns="repeat(2,minmax(0,1fr))";cards.style.gap="8px";
  for(const side of ["player","enemy"]){
    const card=add("div","",cards);const combat=state[side+"Combat"];
    add("h3",state[side+"Species"]+" · Lv "+combat.level,card);
    if(artwork){const art=artwork(combat,side);if(art)card.append(art);}
    add("p","HP "+state[side+"HP"]+" / "+state[side+"MaxHP"],card);
    const hp=add("progress","",card);hp.max=state[side+"MaxHP"];hp.value=state[side+"HP"];hp.style.width="100%";
    add("p","Signal "+state[side+"Signal"]+" / 100",card);
    const condition=state[side+"Condition"];if(condition?.remaining>0)add("p",condition.kind+" · "+condition.remaining+" action"+(condition.remaining===1?"":"s")+" remaining",card);
  }
  }
  if(["won","lost"].includes(battle.status)){
    add("p","Battle complete. Secure reward settlement is pending.");
    button("Retry settlement",()=>client.settle(),uncertain);
    button("Refresh battle",()=>client.refresh());return;
  }
  const locked=uncertain||state.phase!=="player_action";
  if(uncertain)add("p","Connection interrupted. Refresh before taking another action.");
  const actions=add("div","");actions.style.display="grid";actions.style.gridTemplateColumns="repeat(2,minmax(0,1fr))";actions.style.gap="8px";
  const costs={energy:35,breaker:55,cleave:15,dash:20,breach:25,rush:40,burst:55,crash:65};
  for(const key of state.playerCombat.moves||[]){
    const cost=costs[key]||0,need=Math.max(0,cost-state.playerSignal);
    button(moveLabel(state.playerCombat,key)+(cost?" • "+cost+" Signal"+(need?" · Need "+need:""):""),()=>client.action("core",key),locked||need>0,actions,{kind:"core",key});
  }
  button("Guard • +30 Signal",()=>client.action("core","guard"),locked,actions,{kind:"core",key:"guard"});
  const roles={attacker:"Power Strike",tank:"Fortify",support:"Team Heal",disruptor:"Signal Jam"};
  if(roles[state.playerCombat.role])button(roles[state.playerCombat.role]+" • 40 Signal",()=>client.action("role"),locked||state.playerSignal<40,actions,{kind:"role"});
  add("h3","Squad");
  for(const [i,m] of (state.squad||state.playerSquad||[]).entries()){
    const active=i===state.activeSquadIndex;
    const hp=active?state.playerHP:m.hp;
    button((active?"Active: ":"Switch: ")+m.species+" • "+hp+"/"+m.maxHP+" HP",()=>client.action("switch",undefined,i),locked||active||hp<=0||state.playerCondition?.kind==="rooted"&&state.playerCondition.remaining>0,root,{kind:"switch",target:i});
  }
  add("h3","Battle items");
  for(const [key,label] of [["potion","Healing Potion"],["battery","Signal Battery"],["shield","Shield Capsule"]]){
    const qty=state.battleItemStock?.[key]||0;
    button(label+" × "+qty,()=>client.action("item",key),locked||!qty||(key==="potion"&&state.playerHP===state.playerMaxHP)||(key==="battery"&&state.playerSignal===100),root,{kind:"item",key});
  }
  add("h3","Overload • "+(state.overload?.charge||0)+" / 100");
  const unavailable=locked||state.overload?.charge!==100||!!state.overload?.used;
  button("Species Surge",()=>client.action("surge"),unavailable,root,{kind:"surge"});
  for(const key of ["heal","reboot","amplify","firewall","disrupt"])button(key[0].toUpperCase()+key.slice(1),()=>client.action("support",key),unavailable,root,{kind:"support",key});
  button("Refresh battle",()=>client.refresh());
}
