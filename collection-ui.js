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
  function profile(element,p){
    const {monster,closeButton,title,art,identity,details,stats,progress,xp,prestige,gene,emblem,kit,
      traits,statPanel,trainingLink,quickActions,battleLink,pinProfile,gearLink,ability,mastery,quests,
      journal,bond,barcode,nickname,saveName,comparison,reserveControls}=p;
    const key=monster.barcode;
    const start=p.focusClaimableQuest?"training":(!p.freshProfile&&currentCode===key?currentTab:"stats");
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
    const keys=["stats","moves","equipment","training"],labels=["Stats","Moves","Equipment","Training"];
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
      if(k==="training"&&p.questReady){button.dataset.questCount=String(p.questReady);button.setAttribute("aria-label","Training");button.setAttribute("aria-description",p.questReady+" monster quest rewards ready");}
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
        cell.setAttribute("aria-label",original);
      }
    }
    // The overview remains compact: 6 stats first; optional traits, lore and management below.
    const nameRow=create("div","collection-nickname-row");
    nameRow.append(nickname,saveName);
    if(!monster.reserved)trainingLink.remove();
    const management=section("Manage Scanborn",nameRow,reserveControls);
    panels.stats.append(section("Combat stats",statPanel),management,prestige);
    if(comparison)panels.stats.append(comparison);
    panels.stats.append(foldout("Traits & abilities",gene,traits,ability,bond),foldout("Discovery details",journal,barcode));
    panels.equipment.append(gearLink);
    panels.training.append(section("Training",!monster.reserved?trainingLink:null,quickActions),section("Progression",mastery),quests);
    function setTab(tab){
      currentTab=tab;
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
  window.ScanbornCollectionUI=Object.freeze({roster,restoreCardFocus,kit,profile,questBadge});
})();
