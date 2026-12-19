// Squad selection presentation; the game remains the only source of squad eligibility, order and battle state.
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const root = byId("battleSquadPicker");
  if (!root) return;
  const roster = byId("battleMonsterSelect"), slots = byId("squadSlotPreview");
  const search = byId("squadSearch"), element = byId("squadElementFilter"),
    rarity = byId("squadRarityFilter"), level = byId("squadLevelFilter"),
    pinned = byId("squadPinnedFilter"), sort = byId("squadSort");
  const filterToggle = byId("squadFilterToggle"), filters = byId("squadFilters");
  const prev = byId("squadPrevPage"), next = byId("squadNextPage");
  const large = window.matchMedia("(min-width: 700px)");
  const tools = [
    [byId("squadQuickToggle"), byId("squadQuickPanel")],
    [byId("squadSavedToggle"), byId("squadPresets")],
    [byId("squadOrderToggle"), byId("squadOrderTools")]
  ];
  let cards = [], data = null, page = 0, selectedSignature = null, openedTool = null;
  const normalize = value => String(value || "").trim().toLocaleLowerCase();
  const label = monster => monster.nickname || monster.name;
  function showTool(requested) {
    openedTool = requested && !requested.disabled ? requested : null;
    for (const [button, panel] of tools) {
      panel.hidden = button !== openedTool;
      button.setAttribute("aria-expanded", String(button === openedTool));
    }
  }
  for (const [button] of tools) button.addEventListener("click", () => showTool(openedTool === button ? null : button));

  function focusRoster() {
    byId("squadRosterHeading").focus({preventScroll:true});
    byId("squadRosterHeading").scrollIntoView({block:"start",behavior:"auto"});
  }
  function node(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }
  function renderSelection(team, remove, artwork) {
    byId("squadSlotCount").textContent = team.length + " / 3";
    const reorder = byId("squadOrderToggle");
    reorder.disabled = team.length === 0;
    if (reorder.disabled && openedTool === reorder) showTool(null);
    const signature = JSON.stringify(team.map(m => [m.barcode,m.name,m.nickname,m.level,m.rarity,m.familyId]));
    if (signature === selectedSignature) return;
    selectedSignature = signature;
    slots.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const monster = team[i];
      const button = node("button", "squad-slot" + (monster ? " squad-slot-filled" : " squad-slot-empty"));
      button.type = "button";
      const position = ["Lead","Second","Third"][i];
      button.append(node("span","squad-slot-role",position));
      if (monster) {
        button.setAttribute("aria-label","Remove "+label(monster)+" from squad, "+position);
        const art = artwork(monster);
        art.setAttribute("aria-hidden","true");
        button.append(art,node("strong","squad-slot-name",label(monster)),node("span","squad-slot-level","Lv. "+monster.level),node("span","squad-slot-remove","Remove"));
        button.addEventListener("click", () => {
          remove(monster.barcode);
          // The old node is replaced on removal. Keep keyboard and screen-reader navigation in the slot row.
          slots.children[Math.min(i,2)]?.focus({preventScroll:true});
        });
      } else {
        button.setAttribute("aria-label","Choose a monster for "+position.toLowerCase()+" slot");
        button.append(node("span","squad-slot-plus","+"),node("strong","squad-slot-name","Empty slot"),node("span","squad-slot-level","Choose"));
        button.addEventListener("click",focusRoster);
      }
      slots.append(button);
    }
  }
  function pageSize() { return large.matches ? 8 : 4; }
  function renderRoster({resetPage=false,scroll=false}={}) {
    if (!data) return;
    if (resetPage) page = 0;
    const q = normalize(search.value), type = element.value, rare = rarity.value;
    const range = level.value ? level.value.split("-").map(Number) : null;
    // The authoritative original roster remains intact. Filters cannot add a creature or modify a squad.
    const entries = cards.map(card => {
      const monster = card.__squadMonster;
      return {card,monster,index:card.__squadIndex||0,score:0};
    });
    if (sort.value === "strength" || sort.value === "speed") for (const entry of entries) {
      const stats = data.stats(entry.monster);
      entry.score = sort.value === "speed" ? stats.speed : Object.values(stats).reduce((sum,value)=>sum+(Number.isFinite(value)?value:0),0);
    }
    entries.sort((a,b)=>{
      const ma=a.monster,mb=b.monster;
      return (sort.value==="level"?mb.level-ma.level:
        sort.value==="strength"||sort.value==="speed"?b.score-a.score:
        sort.value==="name"?label(ma).localeCompare(label(mb)):0) || a.index-b.index;
    });
    const matches = entries.filter(({monster:m}) =>
      (!q||normalize(m.name).includes(q)||normalize(m.nickname).includes(q)) &&
      (!type||data.elements(m).includes(type)) && (!rare||m.rarity===rare) &&
      (!range||m.level>=range[0]&&m.level<=range[1]) &&
      (!pinned.checked||data.pins.has(m.barcode)));
    const pages = Math.max(1,Math.ceil(matches.length/pageSize()));
    page = Math.min(Math.max(page,0),pages-1);
    const visible = new Set(matches.slice(page*pageSize(),(page+1)*pageSize()).map(entry=>entry.card));
    // Keep the actual DOM order aligned with the visual/keyboard order, while reusing original card nodes.
    const desired = entries.map(entry=>entry.card);
    if (desired.some((card,index)=>roster.children[index]!==card)) {
      for (const card of desired) roster.append(card);
    }
    for (const {card,monster} of entries) {
      card.hidden = !visible.has(card);
      card.dataset.squadPinned = String(data.pins.has(monster.barcode));
    }
    byId("squadRosterCount").textContent = matches.length===cards.length ? cards.length+" owned" : matches.length+" of "+cards.length;
    byId("squadNoMatches").hidden = cards.length===0 || matches.length!==0;
    byId("squadRosterPager").hidden = pages===1;
    byId("squadPageLabel").textContent = "Page "+(page+1)+" of "+pages;
    prev.disabled = page===0;
    next.disabled = page===pages-1;
    if (scroll) focusRoster();
  }
  function setRoster(nextCards, helpers) {
    cards = nextCards;
    data = helpers;
    // Use the production type vocabulary, including dual-element monsters.
    if (element.options.length === 1) {
      for (const [value,name] of Object.entries(helpers.typeNames)) element.add(new Option(name,value));
    }
    renderRoster();
  }
  function resetFilters() {
    search.value = element.value = rarity.value = level.value = "";
    pinned.checked = false;
    renderRoster({resetPage:true});
  }
  search.addEventListener("input",()=>renderRoster({resetPage:true}));
  for (const control of [element,rarity,level,pinned,sort]) control.addEventListener("change",()=>renderRoster({resetPage:true}));
  for (const id of ["squadClearFilters","squadResetSearch"]) byId(id).addEventListener("click",resetFilters);
  filterToggle.addEventListener("click",()=>{
    filters.hidden = !filters.hidden;
    filterToggle.setAttribute("aria-expanded",String(!filters.hidden));
  });
  prev.addEventListener("click",()=>{if(!prev.disabled){page--;renderRoster({scroll:true});}});
  next.addEventListener("click",()=>{if(!next.disabled){page++;renderRoster({scroll:true});}});
  if (large.addEventListener) large.addEventListener("change",()=>renderRoster({resetPage:true}));
  // Measure the real navigation/footer heights to respect iPhone safe areas and large-text settings.
  const nav = byId("mainGameNav"), footer = byId("squadBattleActions");
  function measure() {
    const navHeight = nav?.getBoundingClientRect().height;
    const footerHeight = footer.getBoundingClientRect().height;
    if (navHeight) root.style.setProperty("--squad-nav-height",Math.ceil(navHeight)+"px");
    if (footerHeight) root.style.setProperty("--squad-footer-height",Math.ceil(footerHeight)+"px");
  }
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(measure);
    if (nav) observer.observe(nav);
    observer.observe(footer);
  }
  window.addEventListener("resize",measure);
  measure();
  window.ScanbornSquadUI = Object.freeze({selection:renderSelection,roster:setRoster});
})();
