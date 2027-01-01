// Presentation only: existing game handlers and save transactions remain authoritative.
(() => {
  "use strict";
  const byId=id=>document.getElementById(id);
  const root=byId("collectionSection");
  if(!root)return;
  const pager=byId("collectionPager"), prev=byId("collectionPrevPage"), next=byId("collectionNextPage");
  const wide=window.matchMedia("(min-width:700px)");
  let list=null, page=0, onPage=null, currentCode=null, currentTab="stats";
  const create=(tag,cls,text)=>{
    const node=document.createElement(tag);
    if(cls)node.className=cls;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  function renderPage(requested,changed=false){
    if(!list)return;
    const cards=Array.from(list.children).filter(el=>el.classList.contains("monster-card"));
    const size=wide.matches?12:8, pages=Math.max(1,Math.ceil(cards.length/size));
    page=Math.max(0,Math.min(pages-1,Number.isInteger(requested)?requested:0));
    cards.forEach((card,index)=>{card.hidden=index<page*size||index>=(page+1)*size;});
    pager.hidden=pages===1;
    prev.disabled=page===0;next.disabled=page===pages-1;
    byId("collectionPageLabel").textContent="Page "+(page+1)+" of "+pages;
    if(changed){
      const status=byId("collectionFilterStatus");
      status.setAttribute("tabindex","-1");
      status.focus({preventScroll:true});
      status.scrollIntoView({block:"start",behavior:"auto"});
    }
    onPage?.(page,changed);
  }
  function roster(nextList,requested,callback){
    list=nextList;onPage=callback;renderPage(requested);
  }
  prev.addEventListener("click",()=>{if(!prev.disabled)renderPage(page-1,true);});
  next.addEventListener("click",()=>{if(!next.disabled)renderPage(page+1,true);});
  wide.addEventListener?.("change",()=>renderPage(page));
  function restoreCardFocus(code){
    if(!list)return;
    const card=Array.from(list.children).find(el=>el.dataset.collectionCode===code&&!el.hidden);
    (card?.querySelector(".collection-view-details-button")||byId("collectionHeading"))?.focus({preventScroll:true});
  }
  function kit(box,refs){
    // Keep the exact same loadout editor instance and draft when moving between tabs.
    box.open=true;
    box.classList.add("collection-tabbed-kit");
    const {gear,gearNote,tacticalNote,intro,actions,reset,save,feedback,comparisonBox}=refs;
    const shared=new Set([tacticalNote,actions,feedback,comparisonBox]);
    const equipment=new Set([gear,gearNote]);
    for(const child of Array.from(box.children)){
      if(child.tagName==="SUMMARY")continue;
      child.classList.add(shared.has(child)?"kit-shared":equipment.has(child)?"kit-equipment":"kit-moves");
    }
    const label=create("label","kit-equipment","Held item");
    box.insertBefore(label,gear);
    label.append(gear);
    reset.classList.add("kit-moves");
    save.textContent="Save changes";
    actions.classList.add("collection-kit-actions");
    const note=create("p","kit-equipment",intro.textContent.startsWith("Finish")?intro.textContent:"Choose a held item for this Scanborn. Changes are applied only when you save. Any move changes you previewed are saved at the same time.");
    box.insertBefore(note,label);
  }
  function questBadge(code,count){
    if(currentCode!==code)return;
    const button=byId("collectionDetailTab-training");
    if(!button)return;
    if(count){button.dataset.questCount=String(count);button.setAttribute("aria-description",count+" monster quest rewards ready");}
    else{delete button.dataset.questCount;button.removeAttribute("aria-description");}
  }
  // The panel only explains progress. Ascension still verifies the live balance,
  // eligibility and any Legendary victory before spending shards.
  let applyBalance;
  function updateShards(code,count){
    if(currentCode===code)applyBalance?.(count);
  }
  function growthCard(p){
    const {monster:m,points,wins,step,busy,bondValue,bondName,readShards}=p;
    const trial=step?.to==="Legendary";
    const level=step?.level??100, victories=step?.wins??150;
    const allowance=Math.min(30,Math.floor(m.level/3));
    const completed=!step&&m.level===100&&points===30&&wins>=150;
    const box=create("section","growth-card");
    const caption=create("div","growth-caption",step?"Next objective":"Maximum rarity · "+m.rarity);
    const title=create("h3","",step?"Ascend to "+step.to:completed?"Perfected":"Complete Prestige");
    const hint=create("p","growth-hint");
    hint.setAttribute("role","status");
    const list=create("dl","growth-goals");
    const add=(name,value,done=false)=>{
      const row=create("div",done?"achieved":"");
      const label=create("dt","",name);
      const display=create("dd","",(done?"✓ ":"")+value);
      row.append(label,display);
      list.append(row);
    };
    const missing=victories-wins;
    function render(shards){
      const known=Number.isSafeInteger(shards)&&shards>=0;
      const enough=step&&known&&shards>=step.shards;
      const prepared=trial&&points===30&&m.level===level&&missing<=0&&bondValue>=500&&!m.reserved&&!busy;
      const progress=(value,goal)=>value>goal?value+" (met)":value+" / "+goal;
      list.replaceChildren();
      add("Level",progress(m.level,level),m.level>=level);
      if(trial||!step)add("Stat training",points+" / 30",points===30);
      add(step&&!trial?"Ascension wins":"Mastery wins",progress(wins,victories),missing<=0);
      if(trial||!step)add("Bond",bondName,bondValue>=500);
      if(step){
        add("Ascension Shards",known?shards+" / "+step.shards:step.shards+" needed",enough);
        if(trial)add("Legendary Trial",!prepared?"Locked":enough?"Ready":!readShards?"Sign in":known?"Locked":"Check shards");
      }
      if(completed)hint.textContent="All six Prestige stars earned. Every stat gets +6%.";
      else if(busy)hint.textContent="Finish the current battle or expedition to continue.";
      else if(m.reserved&&(!step||trial||m.level<level||missing>0))hint.textContent="Return this Scanborn to your active roster to continue training and battling.";
      else if(m.level<level)hint.textContent="Reach level "+level+" through battles or EXP items."+(points<allowance?" You can also train "+(allowance-points)+" more "+(allowance-points===1?"point.":"points."):"");
      else if(missing>0)hint.textContent="Win "+missing+" more "+(missing===1?"battle":"battles")+" with this Scanborn participating."+(trial&&points===30&&enough?" Then take the solo trial.":"");
      else if((trial||!step)&&points<30)hint.textContent="Spend the remaining "+(30-points)+" training "+(points===29?"point":"points")+" in the Training Centre.";
      else if(!readShards)hint.textContent="Sign in to check your shards and continue Ascension.";
      else if(!known)hint.textContent=shards===undefined?"Checking your shards…":"Open Ascension to refresh your shard balance.";
      else if(!enough)hint.textContent="Earn "+(step.shards-shards)+" more shards from goals in Ascension.";
      else hint.textContent=trial?"Ready for the solo Legendary Trial. Retries are free.":"Ready to ascend. Review the upgrade before spending shards.";
    }
    box.append(caption,title,hint,list);
    if(step){
      const open=create("button","growth-review","Review Ascension");
      open.type="button";
      open.setAttribute("aria-haspopup","dialog");
      open.onclick=()=>byId("ascensionOpen")?.click();
      box.append(open);
      if(!trial)box.append(create("small","","Wins carry over. Earn shards from goals in Ascension."));
    }
    let revision=0,requested=false;
    applyBalance=count=>{revision++;render(count);};
    render();
    // Opening Stats or switching between tabs never syncs a save or claims a reward.
    async function load(){
      if(requested||!step||!readShards)return;
      requested=true;
      const id=++revision;
      const count=await readShards().catch(()=>null);
      if(id===revision&&box.isConnected)render(count);
    }
    return {box,load};
  }
  function profile(element,p){
    const {monster,closeButton,title,art,identity,details,stats,progress,xp,prestige,gene,emblem,kit,
      traits,statPanel,trainingLink,quickActions,battleLink,pinProfile,gearLink,ability,mastery,quests,
      journal,bond,barcode,nickname,saveName,comparison,reserveControls}=p;
    const key=monster.barcode;
    const start=p.focusClaimableQuest?"training":p.requestedTab||(!p.freshProfile&&currentCode===key?currentTab:"stats");
    element.dataset.partner=key;
    currentCode=key;
    element.classList.add("collection-detail-view");
    element.setAttribute("aria-labelledby","collectionMonsterName");
    closeButton.classList.add("collection-back");
    closeButton.textContent="‹ Back to collection";
    const header=create("header","collection-detail-header");
    const top=create("div","collection-detail-top");
    pinProfile.classList.add("collection-profile-pin");
    pinProfile.setAttribute("aria-label",pinProfile.textContent);
    top.append(closeButton);
    if(battleLink){battleLink.classList.add("collection-detail-battle");top.classList.add("has-battle");top.append(battleLink);}
    top.append(pinProfile);
    title.id="collectionMonsterName";
    title.textContent=monster.nickname||monster.name;
    title.tabIndex=-1;
    const hero=create("div","collection-detail-hero");
    hero.append(art,title);
    if(monster.nickname&&monster.nickname!==monster.name)hero.append(create("p","collection-detail-species",monster.name));
    const meta=create("div","collection-detail-meta");
    details.textContent=(monster.radiant===true?"Radiant · ":"")+monster.rarity;
    meta.append(stats,details);
    if(monster.reserved)meta.append(create("span","collection-detail-reserve","Sanctuary"));
    progress.classList.add("collection-detail-xp-bar");
    hero.append(meta,identity,progress,xp);
    if(emblem)hero.append(emblem);
    header.append(top,hero);
    const nav=create("div","collection-detail-tabs");
    nav.setAttribute("role","tablist");nav.setAttribute("aria-label","Monster details");
    const keys=["stats","moves","equipment","training"],labels=["Stats","Moves","Equipment","Progression"];
    const buttons={},panels={};
    for(let i=0;i<keys.length;i++){
      const k=keys[i];
      const button=create("button","collection-detail-tab",labels[i]);
      button.type="button";button.id="collectionDetailTab-"+k;
      button.setAttribute("role","tab");button.setAttribute("aria-controls","collectionDetailPanel-"+k);
      const panel=create("section","collection-detail-pane");
      panel.id="collectionDetailPanel-"+k;panel.setAttribute("role","tabpanel");
      panel.setAttribute("aria-labelledby",button.id);panel.tabIndex=0;
      buttons[k]=button;panels[k]=panel;
      if(k==="training"&&p.questReady){button.dataset.questCount=String(p.questReady);button.setAttribute("aria-label","Progression");button.setAttribute("aria-description",p.questReady+" monster quest rewards ready");}
      nav.append(button);
      button.addEventListener("click",()=>{const stuck=nav.getBoundingClientRect().top<=5;setTab(k);if(stuck)window.scrollTo(0,element.getBoundingClientRect().top+window.scrollY+header.offsetHeight);});
      button.addEventListener("keydown",event=>{
        const index=keys.indexOf(k);
        const i=event.key==="ArrowRight"?(index+1)%keys.length:event.key==="ArrowLeft"?(index+keys.length-1)%keys.length:event.key==="Home"?0:event.key==="End"?keys.length-1:-1;
        if(i<0)return;
        event.preventDefault();setTab(keys[i]);buttons[keys[i]].focus();
      });
    }
    function section(label,...nodes){
      const sec=create("section","collection-detail-group");
      if(label)sec.append(create("h3","",label));
      sec.append(...nodes.filter(Boolean));return sec;
    }
    function foldout(label,...nodes){
      const fold=create("details","collection-detail-foldout");
      fold.append(create("summary","",label),...nodes.filter(Boolean));return fold;
    }
    // Format the six existing authoritative values, without calculating different stats.
    for(const cell of Array.from(statPanel.children).slice(0,6)){
      const match=cell.textContent.match(/^(.+) (\d+) \(Potential \+(\d+)%\)$/);
      if(match){
        const original=cell.textContent;
        cell.replaceChildren(create("span","collection-stat-label",match[1]),create("strong","collection-stat-value",match[2]),create("small","collection-stat-potential","Potential +"+match[3]+"%"));
        const hint=cell.dataset.potentialHint;
        if(hint)cell.append(create("small","collection-stat-next",hint));
        cell.setAttribute("aria-label",original+(hint?" · "+hint:""));
      }
    }
    // The overview remains compact: 6 stats first; optional traits, lore and management below.
    const nameRow=create("div","collection-nickname-row");
    nameRow.append(nickname,saveName);
    if(!monster.reserved)trainingLink.remove();
    const management=section("Manage Scanborn",nameRow,reserveControls);
    panels.stats.append(section("Combat stats",statPanel),management);
    if(comparison)panels.stats.append(comparison);
    panels.stats.append(foldout("Traits & abilities",gene,traits,ability),foldout("Discovery details",journal,barcode));
    panels.equipment.append(gearLink);
    const growth=growthCard(p);
    const tools=section(null,!monster.reserved?trainingLink:null,quickActions);
    tools.classList.add("growth-actions");
    if(!monster.reserved)trainingLink.textContent="Open Training Centre";
    if(!monster.radiant&&!quickActions.querySelector(".radiant-stone-panel")){
      tools.append(foldout("Radiant Stones",create("p","","Beat Krakenor in the Sky Vault to earn one stone per account. Sign in to claim and use stones. A Radiant conversion is permanent and keeps your progress.")));
    }
    if(p.step&&p.step.to!=="Legendary"&&!monster.reserved){
      const note=create("small","","Training · "+p.points+"/30 points");
      tools.prepend(note);
    }
    const journey=section("Mastery & Bond",mastery,bond);
    journey.classList.add("growth-journey");
    journey.append(create("small","","Each participating win adds 5 Bond. Each level gained adds 2. Inseparable starts at 500. Training battles give EXP only."));
    const rewards=foldout("Scanborn quests",quests);
    rewards.classList.add("growth-quests");
    rewards.open=!!p.questReady||!!p.focusClaimableQuest;
    quests.querySelector("h3")?.remove();
    // Preserve each claim button and its existing idempotent reward handler.
    const claims=Array.from(quests.querySelectorAll(".monster-quest-claim"));
    for(const button of claims){
      const goal=button.previousElementSibling;
      const row=create("div","growth-quest");
      goal.before(row);
      row.append(goal,button);
    }
    const updateQuestCount=()=>{
      const count=claims.filter(button=>button.dataset.claimed==="true").length;
      rewards.querySelector("summary").textContent="Scanborn quests · "+count+"/"+p.questTotal+" claimed";
    };
    quests.addEventListener("click",updateQuestCount);
    updateQuestCount();
    const main=create("div","growth-main"),side=create("div","growth-side");
    main.append(growth.box,tools);
    side.append(journey,prestige,rewards);
    panels.training.append(main,side);
    function setTab(tab){
      currentTab=tab;
      element.dataset.tab=tab;
      if(tab==="training")void growth.load();
      for(const k of keys){
        buttons[k].setAttribute("aria-selected",String(k===tab));
        buttons[k].tabIndex=k===tab?0:-1;
        panels[k].hidden=k!==tab;
      }
      if(tab==="moves"||tab==="equipment"){
        kit.dataset.kitView=tab;
        panels[tab].prepend(kit);
      }
    }
    element.replaceChildren(header,nav,...keys.map(k=>panels[k]));
    setTab(start);questBadge(key,p.questReady);
  }
  window.ScanbornCollectionUI=Object.freeze({roster,restoreCardFocus,kit,profile,questBadge,updateShards});
})();
