// The panel previews eligibility. Only the account service can grant shards or change rarity.
(() => {
  "use strict";
  const tiers = ["Common", "Uncommon", "Rare", "Epic", "Legendary"];
  const steps = [
    {level:20, wins:10, shards:10},
    {level:40, wins:25, shards:25},
    {level:70, wins:75, shards:75},
    {level:100, wins:150, shards:150}
  ];
  const number = value => value.toLocaleString("en-GB");
  const label = monster => monster.nickname || monster.name;
  const lineage = monster => monster.originalRarity || monster.rarity;
  const legendary = monster => lineage(monster) === "Legendary" ? "Natural Legendary" : "Ascended Legendary";
  function nextStep(monster) {
    const index = tiers.indexOf(monster.rarity);
    return steps[index] ? {...steps[index],to:tiers[index+1]} : null;
  }
  const displayDate = value => value && Number.isFinite(Date.parse(value)) ?
    new Date(value).toLocaleDateString("en-GB", {dateStyle:"medium"}) : "";
  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    if (className) element.className = "asc-" + className;
    return element;
  }
  function button(id, text, click, className) {
    const control = node("button", text, className);
    control.type = "button";
    if (id) control.id = "ascension" + id;
    control.addEventListener("click",click);
    return control;
  }
  function gem() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 44 48");
    svg.setAttribute("aria-hidden","true");
    svg.classList.add("asc-gem");
    for (const [fill,d] of [
      ["#b8faff","M6 28 17 7 30 2 37 17 25 40 12 46Z"],
      ["#27afe7","M8 28 18 9 21 18 13 42Z"],
      ["#4781f6","M13 42 21 18 35 17 24 39Z"],
      ["#7853cc","M13 42 35 17 24 39Z"],
      ["#74e8ff","M21 18 29 5 35 17Z"],
      ["#efffff","M18 9 29 5 21 18Z"],
      ["#fff2b6","M7 5 8.6 10 14 12 8.6 14 7 19 5 14 0 12 5 10ZM36 29 38 35 44 37 38 39 36 45 34 39 28 37 34 35Z"]
    ]) {
      const path = document.createElementNS(svg.namespaceURI,"path");
      path.setAttribute("fill",fill);
      path.setAttribute("d",d);
      svg.append(path);
    }
    return svg;
  }
  function rarity(name) {
    const tag = node("span",name,"rarity");
    tag.dataset.rarity = name;
    return tag;
  }
  function path(from,to) {
    const row = node("div",null,"path");
    row.append(rarity(from));
    if (to) row.append(node("span","→"),rarity(to));
    return row;
  }
  function artwork(monster,api) {
    const frame = node("div",null,"portrait");
    if (api?.art) frame.append(api.art());
    else {
      const portrait = window.ScanbornArtwork?.portrait(monster.name,true,false,monster.radiant === true);
      if (portrait) {
        const img = node("img");
        img.alt = monster.name;
        img.src = portrait.src;
        frame.append(img);
      }
    }
    return frame;
  }
  function hero(monster,api,to) {
    const banner = node("div",null,"hero");
    const name = node("div",null,"identity");
    const caption = [monster.radiant ? "Radiant" : "",monster.nickname ? monster.name : "","Lv. " + monster.level].filter(Boolean);
    name.append(node("span",caption.join(" · "),"caption"),node("h3",label(monster)),path(monster.rarity,to));
    banner.append(name,artwork(monster,api));
    return banner;
  }
  function track(title,value,goal) {
    const bar = node("progress");
    bar.max = goal;
    bar.value = Math.min(value,goal);
    bar.setAttribute("aria-label",title);
    return bar;
  }
  function task(title,value,goal,detail,customText) {
    const row = node("details",null,"requirement");
    const line = node("summary");
    const met = value >= goal;
    const mark = node("span",met ? "✓" : "","mark");
    mark.setAttribute("aria-hidden","true");
    line.append(mark,node("span",title),node("strong",customText || (value == null ? "—" : number(value)) + " / " + goal));
    if (goal > 1) line.append(track(title,value || 0,goal));
    row.dataset.complete = String(met);
    row.append(line,node("p",detail));
    return row;
  }
  function history(monster) {
    const body = node("div",null,"history");
    const start = tiers.indexOf(lineage(monster));
    const now = tiers.indexOf(monster.rarity);
    const discovery = displayDate(monster.discoveredAt);
    const ascended = displayDate(monster.ascendedAt);
    const record = node("div",null,"record");
    record.append(node("h3",monster.rarity === "Legendary" ? legendary(monster) : "Card history"));
    record.append(node("p","Original rarity · " + lineage(monster)));
    if (discovery) record.append(node("p","Discovered " + discovery));
    if (ascended) record.append(node("p","Last ascended " + ascended));
    body.append(record);
    if (!nextStep(monster)) return body;
    body.append(node("h3","Path to Legendary"));
    const list = node("ol",null,"ladder");
    steps.forEach(({level,wins,shards},i)=>{
      const item = node("li");
      const destination = i + 1;
      const state = destination < start ? "—" : destination === now ? "Current" : destination === start ? "Origin" :
        destination < now ? "Earned" : destination === now + 1 ? "Next" : "";
      item.append(rarity(tiers[destination]),node("strong",state));
      item.append(node("p","Level " + level + " · " + wins + " wins · " + shards + " shards"));
      list.append(item);
    });
    body.append(list,node("p","For Legendary, finish all 30 stat upgrades, reach Inseparable bond and win the solo Legendary Trial. The four Guardians and Aureign awaken separately."));
    return body;
  }

  let current;
  function close() {
    const previous = current;
    if (previous) {
      current = null;
      previous.close();
      previous.remove();
    }
  }
  function shell(title) {
    close();
    const dialog = node("dialog");
    dialog.id = "ascensionDialog";
    dialog.setAttribute("aria-labelledby","ascensionTitle");
    const header = node("header");
    const heading = node("h2",title);
    heading.id = "ascensionTitle";
    const exit = button("Close","×",()=>dialog.close());
    exit.setAttribute("aria-label","Close Ascension");
    header.append(heading,exit);
    const body = node("div",null,"body");
    const status = node("p",null,"status");
    status.id = "ascensionStatus";
    status.setAttribute("role","status");
    const actions = node("footer");
    dialog.append(header,body,status,actions);
    dialog.addEventListener("close",()=>{
      if (current === dialog) current = null;
      dialog.remove();
    },{once:true});
    document.body.append(dialog);
    current = dialog;
    return {dialog,header,body,status,actions,exit,heading};
  }
  function mount(host,monster,api) {
    if (monster.donated) return;
    const openButton = button("Open",null,()=>open(monster,api));
    openButton.setAttribute("aria-haspopup","dialog");
    const next = nextStep(monster);
    openButton.append(gem(),node("strong",next ? "Ascension" : "Max rarity"));
    openButton.append(node("span",next ? "→ " + next.to : monster.rarity === "Legendary" ? legendary(monster) : monster.rarity));
    host.append(openButton);
  }
  function open(monster,api={}) {
    const from = monster.rarity;
    const step = nextStep(monster);
    const to = step?.to;
    const trial = to === "Legendary";
    const portrait = hero(monster,api,to);
    const {dialog,header,body,status,actions,exit,heading} = shell(step ? "Ascension" : "Max rarity");
    dialog.dataset.tier = to || from;
    if (!step) {
      const origin = from === "Legendary" ? "Natural and ascended Legendaries share the same rarity benefits." :
        monster.familyId === "mythaureign" ? "Aureign awakens from a Sovereign Feather." :
        "This Mythical awakens through Guardian Essence.";
      body.append(portrait,history(monster),node("p",origin + " No further Ascension is needed."));
      if (!monster.radiant) body.append(node("p","A Radiant Stone can still change this Scanborn’s form without resetting progress."));
      exit.setAttribute("aria-label","Close rarity details");
      dialog.showModal();
      return;
    }
    let wallet = null, view = "Progress", busy = false;
    const balance = node("span","—");
    balance.id = "ascensionBalance";
    const amount = node("div",null,"balance");
    amount.title = "Ascension Shards";
    amount.append(gem(),balance);
    header.insertBefore(amount,exit);
    const tabs = node("div",null,"tabs");
    tabs.setAttribute("role","group");
    tabs.setAttribute("aria-label","Ascension views");
    const destinations = [["Progress","Progress"],["Earn","Earn shards"],["Journey","Journey"]];
    for (const [key,text] of destinations) {
      const control = button(key,text,()=>select(key));
      control.dataset.view = key;
      tabs.append(control);
    }
    header.after(tabs);
    const alive = () => current === dialog && dialog.open;
    const eligible = () => step && monster.rarity === from && monster.level >= step.level &&
      (monster.masteryWins || 0) >= step.wins && wallet?.shards >= step.shards &&
      (!trial || (api.training >= 30 && api.bond === "Inseparable")) && (!api.canUse || api.canUse());
    const shop = () => { if (!busy) {dialog.close(); api.shop();} };
    const signIn = () => { dialog.close(); api.signIn(); };
    function report(message="",error=false) {
      status.textContent = message;
      status.dataset.error = String(error);
    }
    function progress() {
      body.append(portrait);
      const group = node("div",null,"requirements");
      group.append(
        task("Level",monster.level,step.level,"Earn EXP in battle or use Essence. Ascending keeps your original rarity’s EXP requirements."),
        task(trial ? "Master rank" : "Battle wins",monster.masteryWins || 0,step.wins,
          "Win battles with this Scanborn participating. Wins carry over after each upgrade."),
        task("Ascension Shards",wallet?.shards,step.shards,
          "Claim completed goals in Earn shards or exchange Seeker Tokens in Market → Upgrades.")
      );
      if (trial) {
        group.append(
          task("Stat training",api.training || 0,30,"Apply all 30 stat upgrades to this Scanborn in the Training Centre."),
          task("Bond",api.bond === "Inseparable" ? 1 : 0,1,
            "Levels and participating victories build Bond. Master rank guarantees Inseparable.",api.bond || "—"),
          task("Legendary Trial",0,1,"Defeat a Legendary " + monster.name + " alone. Victory forges the Crest from 150 shards. Retries are free.",eligible() ? "Ready" : "Locked")
        );
      }
      body.append(group);
      if (api.canUse && !api.canUse()) body.append(node("p","Finish any battles or expeditions first. The Legendary Trial also requires an active Scanborn."));
      if (api.read) {
        const review = button("Review",trial ? "Review trial" : "Ascend to " + to,()=>{if (!busy && eligible()) select("Review");},"primary");
        review.disabled = busy || !eligible();
        actions.append(review);
      }
    }
    function earn() {
      const heading = node("div",null,"earn-head");
      heading.append(node("h3","Earn free shards"));
      if (api.read) {
        const refresh = button("Refresh","Refresh",()=>sync());
        refresh.disabled = busy;
        heading.append(refresh);
      }
      body.append(heading);
      if (!wallet) {
        body.append(node("p","Check your account goals for scans, verified victories and group activities. Offline Mastery wins do not count towards verified victory goals."));
        return;
      }
      for (const reward of wallet.shardRewards) {
        const {id,title,description,goal,progress,amount,claimed} = reward;
        const card = node("div",null,"earning");
        const ready = progress >= goal && !claimed;
        const state = claimed ? "Claimed" : ready ? "Claim" : "In progress";
        const claim = button(null,state,()=>sync(reward));
        claim.dataset.ascClaim = id;
        claim.disabled = busy || !ready;
        claim.setAttribute("aria-label",state + " · " + title + " · " + amount + " shards");
        const counter = node("div");
        counter.append(track(title,progress,goal),node("small",Math.min(progress,goal) + " / " + goal));
        card.append(node("strong",title),node("b","+" + amount),node("p",description),counter,claim);
        body.append(card);
      }
    }
    function review() {
      body.append(portrait);
      const caption = node("h3",trial ? "A one-on-one battle" : "Confirm ascension");
      const explanation = trial ?
        "Defeat a Legendary " + monster.name + " in a solo battle. Only a saved victory forges the Legendary Crest from 150 shards and permanently promotes your Scanborn. If you lose, keep every shard and retry for free." :
        "Spend " + step.shards + " shards to make " + label(monster) + " " + to + "? Your Scanborn keeps its level, training, potential, personality, equipment, bond, wins and form. This upgrade is permanent.";
      body.append(caption,node("p",explanation),node("p",(trial ? "Balance on victory" : "Shard balance") +
        " · " + number(wallet.shards) + " → " + number(wallet.shards-step.shards),"quote"));
      actions.append(button("Cancel","Back",()=>select("Progress")),
        button("Confirm",trial ? "Begin trial" : "Spend " + step.shards + " shards",submit,"primary"));
    }
    function render() {
      const offset = body.scrollTop;
      const focused = document.activeElement;
      balance.textContent = wallet ? number(wallet.shards) : "—";
      amount.setAttribute("aria-label",wallet ? balance.textContent + " Ascension Shards" : "Shard balance unavailable");
      tabs.hidden = view === "Review";
      heading.textContent = view === "Review" && trial ? "Legendary Trial" : "Ascension";
      const rewardsReady = wallet?.shardRewards.some(goal=>!goal.claimed && goal.progress >= goal.goal);
      const earnTab = tabs.querySelector("#ascensionEarn");
      earnTab.dataset.ready = String(!!rewardsReady);
      if (rewardsReady) earnTab.setAttribute("aria-description","You have shards to claim.");
      else earnTab.removeAttribute("aria-description");
      for (const tab of tabs.children) tab.setAttribute("aria-pressed",String(tab.dataset.view === view));
      body.replaceChildren();
      actions.replaceChildren();
      if (view === "Review") review();
      else {
        if (view === "Progress") progress();
        if (view === "Earn") earn();
        if (view === "Journey") body.append(history(monster));
        if (!api.read) {
          if (api.signIn) actions.append(button("SignIn","Sign in",signIn,"primary"));
          report("Sign in to earn shards and ascend your Scanborn.");
        } else if (view !== "Journey" && api.shop) {
          const link = button("Shop","Market → Upgrades",shop);
          link.disabled = busy;
          actions.append(link);
        }
      }
      body.scrollTop = offset;
      if (view === "Review" || focused === dialog || !focused?.isConnected) {
        const target = view === "Review" ? dialog.querySelector("#ascensionCancel") : tabs.querySelector('[aria-pressed="true"]');
        target?.focus({preventScroll:true});
      }
    }
    function select(key) {
      if (busy && view === "Review") return;
      view = key;
      body.scrollTop = 0;
      if (!busy && wallet) report();
      render();
    }
    async function sync(reward) {
      if (!alive() || busy || !api.read) return;
      if (reward && (!wallet?.shardRewards.includes(reward) || reward.claimed || reward.progress < reward.goal)) return;
      busy = true;
      report(reward ? "Collecting shards…" : "Checking your shards…");
      render();
      try {
        const result = reward ? await api.claim(reward.id) : await api.read();
        if (!alive()) return;
        if (!Number.isSafeInteger(result?.shards) || result.shards < 0 || !Array.isArray(result.shardRewards)) throw Error();
        wallet = result;
        api.onShards?.(wallet.shards);
        report(reward ? "+" + reward.amount + " shards collected." : "");
      } catch {
        wallet = null;
        report(reward ? "Claim unconfirmed. Refresh Earn shards before retrying." : "Balance unavailable. Refresh in Earn shards to try again.",true);
      } finally {
        busy = false;
        if (alive()) render();
      }
    }
    async function submit() {
      if (!alive() || busy || view !== "Review") return;
      if (!eligible()) {
        select("Progress");
        report("Eligibility changed. Check your collection and refresh before trying again.",true);
        return;
      }
      busy = true;
      exit.disabled = true;
      for (const control of actions.children) control.disabled = true;
      report(trial ? "Preparing your trial…" : "Saving your new rarity…");
      try {
        const done = trial ? await api.trial() : await api.promote(from,to);
        if (!alive()) return;
        if (done) dialog.close();
        else throw Error("The upgrade could not be confirmed. Sync your account before trying again.");
      } catch (error) {
        if (!alive()) return;
        busy = false;
        exit.disabled = false;
        wallet = null;
        select("Progress");
        report(error?.message || "Check your account and try again.",true);
      }
    }
    dialog.addEventListener("cancel",event=>{if (busy && view === "Review") event.preventDefault();});
    render();
    dialog.showModal();
    if (api.read) void sync();
  }

  function celebrate(monster,from,done) {
    const {dialog,body,actions,exit} = shell("Ascension complete");
    dialog.classList.add("asc-ceremony");
    dialog.dataset.tier = monster.rarity;
    const stage = node("div",null,"stage");
    const sparks = node("div",null,"sparks");
    sparks.setAttribute("aria-hidden","true");
    for (let i=0;i<24;i++) {
      const point = node("i");
      point.style.setProperty("--a",i*15+"deg");
      point.style.setProperty("--d",i%5*90+"ms");
      sparks.append(point);
    }
    const crown = node("div",null,"crest");
    crown.append(gem());
    stage.append(sparks,artwork(monster),crown);
    const reward = node("div",null,"reveal");
    reward.append(node("h3",label(monster)),path(from,monster.rarity));
    const discovery = displayDate(monster.discoveredAt);
    const first = lineage(monster);
    reward.append(node("p",(monster.radiant ? "Radiant · " : "") + "Originally " + first + (discovery ? " · " + discovery : "")));
    body.append(stage,reward);
    actions.append(button("Continue","Continue",()=>dialog.close(),"primary"));
    exit.hidden = true;
    dialog.addEventListener("close",()=>done?.(),{once:true});
    dialog.showModal();
  }

  window.ScanbornAscension = Object.freeze({mount,open,close,celebrate,nextStep});
})();
