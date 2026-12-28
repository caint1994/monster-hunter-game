// The server prices and fulfils every exchange. Wallet and order state only live
// in memory for the verified account, never in a local or cloud save.
(() => {
  "use strict";
  const offers = {
    shard10: {name:"10 Ascension Shards", price:100, shards:10},
    shard30: {name:"30 Ascension Shards", price:250, shards:30},
    shard60: {name:"60 Ascension Shards", price:450, shards:60},
    energy: {name:"Scanner refill", price:1},
    stone: {name:"Radiant Stone", price:1000},
    boost30m: {name:"EXP Booster · 30 minutes", duration:"30 minutes", price:60},
    boost: {name:"EXP Booster · 1 hour", duration:"1 hour", price:100},
    boost3h: {name:"EXP Booster · 3 hours", duration:"3 hours", price:250},
    boost24h: {name:"EXP Booster · 24 hours", duration:"24 hours", price:500},
    scanner_aurora: {name:"Aurora Lens", slot:"scanner", price:200},
    scanner_solar: {name:"Solar Lens", slot:"scanner", price:200},
    border_tide: {name:"Tidal Crest", slot:"border", price:250},
    border_ember: {name:"Ember Crest", slot:"border", price:250},
    arena_sky: {name:"Sky Citadel", slot:"arena", price:400},
    arena_reef: {name:"Coral Cathedral", slot:"arena", price:400},
    banner_dawn: {name:"Dawn Patrol", slot:"banner", price:300},
    banner_night: {name:"Midnight Watch", slot:"banner", price:300}
  };
  const categories = {
    scanner:"Scanner designs", border:"Animated card borders",
    arena:"Battle arenas", banner:"Seeker Club banners"
  };
  const tokens = n => n.toLocaleString("en-GB") + " ST";
  const date = new Intl.DateTimeFormat("en-GB", {day:"numeric", month:"short", year:"numeric"});
  const ready = reward => !reward.claimed && reward.progress >= reward.goal;
  function node(tag, text, style) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (style) e.className = style;
    return e;
  }

  function mount() {
    const el = suffix => document.getElementById("st" + suffix);
    const toggle = el("Switch");
    if (!toggle) return;
    const supplies = document.getElementById("marketSupplies");
    const dialog = el("Confirm");
    let account = null, wallet = null, draft = null, order = null;
    let active = false, busy = false, generation = 0, reviewId = 0;
    let boostEnd = 0, boostWall = 0, boostTimer;
    const boostRemaining = () => Math.min(boostEnd - performance.now(), boostWall - Date.now());
    const tabs = ["Items","Shards","Styles","Earn"];
    const styleButtons = new Map(), rewardButtons = new Map();
    const showing = () => active && !el("Panel").hidden;
    const locked = () => !account || busy || !wallet || !!order || navigator.onLine === false;

    function selectTab(tab) {
      for (const name of tabs) {
        el(name).hidden = name !== tab;
        el("Show" + name).setAttribute("aria-pressed", String(name === tab));
      }
    }
    for (const tab of tabs) el("Show" + tab).onclick = () => selectTab(tab);

    const boostButtons = new Map();
    for (const [item,{duration,price,name}] of Object.entries(offers)) {
      if (!duration) continue;
      const buy = node("button",duration);
      buy.type = "button";
      if (item === "boost") buy.id = "stBuyBooster";
      buy.dataset.stBoost = item;
      buy.setAttribute("aria-label",name+" for "+tokens(price));
      buy.append(node("span",tokens(price)));
      buy.onclick = () => review(item);
      boostButtons.set(item,buy);
      el("BoostOffers").append(buy);
    }
    const shardButtons = new Map();
    for (const [item,{shards,price,name}] of Object.entries(offers)) {
      if (!shards) continue;
      const pack = node("div","","st-offer"), description = node("div");
      description.append(node("h4",shards+" shards"));
      if (shards > 10) description.append(node("p","Save "+tokens(shards*10-price)+" vs 10-packs"));
      const buy = node("button",tokens(price));
      buy.type = "button";
      buy.dataset.stPack = item;
      buy.setAttribute("aria-label",name+" for "+tokens(price));
      buy.onclick = () => review(item);
      shardButtons.set(item,buy);
      pack.append(description,buy);
      el("ShardOffers").append(pack);
    }

    // The catalogue is fixed. Ownership and selections always come from the wallet.
    for (const [slot,title] of Object.entries(categories)) {
      const group = node("div", "", "st-style-group");
      group.append(node("h3", title));
      if (slot === "arena") {
        group.append(node("p", "Changes only your battle backdrop. Weather and story scenes take priority."));
      }
      if (slot === "banner") {
        const note = node("p");
        note.id = "stClubNote";
        group.append(note);
      }
      const grid = node("div", "", "st-pair");
      for (const [item,offer] of Object.entries(offers)) {
        if (offer.slot !== slot) continue;
        const card = node("div", "", "st-style");
        const sample = node("div"), label = node("small"), button = node("button");
        sample.dataset.stSample = item;
        sample.setAttribute("aria-hidden", "true");
        button.type = "button";
        button.dataset.stItem = item;
        button.onclick = () => chooseStyle(item);
        card.append(sample, node("h4",offer.name), label, button);
        grid.append(card);
        styleButtons.set(item,{card,button,label});
      }
      group.append(grid);
      el("Styles").append(group);
    }

    function styleState(item) {
      const {slot} = offers[item];
      const shared = slot === "banner";
      const source = shared ? wallet?.club : wallet;
      return {
        owned: !!source?.owned?.includes(item),
        equipped: (shared ? source?.banner : source?.equipped?.[slot]) === item,
        canEquip: !shared || !!source?.leader,
        clubId: shared ? source?.id : null
      };
    }
    function renderRewards() {
      const rewards = wallet?.rewards || [];
      const count = rewards.filter(ready).length;
      el("Ready").hidden = !count;
      el("Ready").textContent = String(count);
      el("ShowEarn").setAttribute("aria-label",count ? "Earn ST, " + count + " ready to claim" : "Earn ST");
      el("EarnInfo").textContent = !account
        ? "Sign in to earn tokens from daily visits, barcode scans, Seeker Club battles and Community Hunts."
        : rewards.length ? "Claim rewards before each goal resets. Streak rewards stay available."
        : "Refresh your wallet to check your goals.";
      el("Rewards").replaceChildren();
      rewardButtons.clear();
      el("ShardGoals").replaceChildren();
      el("ShardBalance").textContent = wallet ? wallet.shards.toLocaleString("en-GB")+" owned" : "— owned";
      el("ShardHint").textContent = !account ? "Sign in to see your objectives." :
        wallet ? "Claim rewards before they reset. Refresh to check your progress." : "Refresh to check your goals.";
      for (const reward of [...rewards,...(wallet?.shardRewards || [])]) {
        const {title,description,progress,goal,amount,id,claimed} = reward;
        const row = node("div", "", "st-reward");
        const shards = id.startsWith("shard_");
        const value = shards ? amount+" shards" : tokens(amount);
        const points = node("strong","+" + value);
        const bar = node("progress");
        bar.max = goal;
        bar.value = Math.min(progress,goal);
        bar.setAttribute("aria-label",title);
        const meter = node("div");
        meter.append(bar,node("span",Math.min(progress,goal) + " / " + goal));
        const button = node("button",claimed ? "Claimed" : ready(reward) ? "Claim" : "In progress");
        button.type = "button";
        button.dataset.stReward = id;
        button.setAttribute("aria-label",button.textContent + " · " + title + " · " + value);
        button.onclick = () => {
          if (ready(reward) && (shards ? wallet?.shardRewards : wallet?.rewards)?.includes(reward))
            submit({action:"claim",item:id,version:wallet.version,amount});
        };
        rewardButtons.set(button,ready(reward));
        row.append(node("h4",title),points,node("p",description),meter,button);
        el(shards ? "ShardGoals" : "Rewards").append(row);
      }
    }
    function controls() {
      const unavailable = locked();
      el("Refresh").hidden = !account;
      el("Refresh").disabled = busy || navigator.onLine === false;
      el("Retry").hidden = !order || busy;
      el("Retry").disabled = navigator.onLine === false;
      for (const [id,button] of shardButtons) button.disabled = unavailable || wallet.balance < offers[id].price;
      el("BuyEnergy").disabled = unavailable || wallet.balance < offers.energy.price;
      el("BuyStone").disabled = unavailable || wallet.balance < offers.stone.price;
      const boosted = boostRemaining() > 0;
      for (const [id,button] of boostButtons) button.disabled = unavailable || boosted || wallet.balance < offers[id].price;
      el("SignIn").hidden = !!account;
      el("ClubNote").textContent = wallet?.club
        ? "The club owns each banner, even if you leave. Any member can buy one. Only the leader can equip it."
        : "Join a Seeker Club to unlock banners for the whole club.";
      for (const [item,{button,label,card}] of styleButtons) {
        const {name,price,slot} = offers[item];
        const {owned,equipped,canEquip,clubId} = styleState(item);
        card.classList.toggle("st-equipped",equipped);
        label.textContent = equipped ? "Equipped" : owned ? (clubId ? "Club owns" : "Owned") : "";
        label.hidden = !owned;
        button.textContent = !owned ? tokens(price) : !canEquip ? "Leader only" : equipped ? "Reset" : "Equip";
        button.disabled = unavailable || (slot === "banner" && !clubId) ||
          (owned ? !canEquip : wallet.balance < price);
        button.setAttribute("aria-label", name + " · " + button.textContent);
      }
      for (const [button,claimable] of rewardButtons) button.disabled = unavailable || !claimable;
    }
    function report(message, alert = false) {
      el("Message").textContent = message;
      controls();
      // Club purchases and later goals can sit a screen or more below this message.
      if (alert && showing()) el("Message").parentElement.scrollIntoView({block:"nearest"});
    }
    function tickBoost() {
      clearTimeout(boostTimer);
      const seconds = Math.max(0, Math.ceil(boostRemaining()/1000));
      el("Boost").hidden = !seconds;
      if (!seconds) {
        el("BoostLeft").textContent = "";
        return;
      }
      const pad = n => String(n).padStart(2,"0");
      el("BoostLeft").textContent = [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(pad).join(":");
      if (showing()) boostTimer = setTimeout(() => {
        tickBoost();
        if (boostRemaining() <= 0) controls();
      },1000);
    }
    function display(value) {
      wallet = value;
      // Match battle rewards across device sleep and wall-clock changes.
      const duration = Date.parse(value?.boostUntil) - Date.parse(value?.serverTime);
      boostEnd = duration > 0 ? performance.now() + duration : 0;
      boostWall = duration > 0 ? Date.now() + duration : 0;
      tickBoost();
      el("Balance").textContent = value ? tokens(value.balance) : "— ST";
      el("History").hidden = !value;
      el("Empty").hidden = !!value?.history.length;
      const rows = el("Rows");
      rows.replaceChildren();
      for (const {kind,amount,at} of value?.history || []) {
        const row = node("li"), label = node("span");
        const time = node("time"), delta = node("b");
        label.textContent = kind === "credit" ? "Tokens added" : kind === "reward" ? "Earned tokens" : offers[kind]?.name;
        time.dateTime = at;
        time.textContent = date.format(new Date(at));
        label.append(time);
        delta.textContent = (amount > 0 ? "+" : "") + tokens(amount);
        if (amount > 0) delta.className = "st-credit";
        row.append(label,delta);
        rows.append(row);
      }
      renderRewards();
      controls();
      if (value) account.apply?.(value);
    }
    function dismiss() {
      reviewId++;
      draft = null;
      if (dialog.open) dialog.close();
      el("Preview").hidden = true;
      delete el("Preview").dataset.stSample;
      el("Explanation").textContent = "";
      el("Remaining").textContent = "";
    }
    function showTokens(on) {
      if (!on) dismiss();
      supplies.hidden = on;
      el("Panel").hidden = !on;
      el("ShowTokens").setAttribute("aria-pressed", String(on));
      el("ShowSupplies").setAttribute("aria-pressed", String(!on));
      tickBoost();
      if (on && account && !order) void refresh();
    }
    function disconnect() {
      generation++;
      account = wallet = order = null;
      busy = false;
      dismiss();
      selectTab("Items");
      el("History").open = el("Packs").open = false;
      display(null);
      report("Sign in to view your account wallet.");
    }
    function summary() {
      if (order) return "Update unconfirmed. Retry or refresh your wallet to check.";
      if (!wallet) return "Balance unavailable. Refresh to try again.";
      if (wallet.rewards?.some(ready)) return "You have rewards to collect in Earn ST.";
      if (wallet.balance < offers.energy.price) return "Visit Earn ST to see how to collect free tokens.";
      return "Choose an item to review the cost before spending.";
    }
    async function refresh() {
      if (!account || busy || dialog.open) return;
      if (navigator.onLine === false) return report("Reconnect to check your balance.");
      const current = ++generation;
      busy = true;
      report("Checking your balance…");
      try {
        const value = await account.read();
        if (current !== generation) return;
        // A completed or superseded order can no longer debit this version.
        if (order && value.version > order.version) {
          if (order.item === "energy") void account.refreshEnergy();
          order = null;
        }
        display(value);
      } catch {
        if (current === generation) display(null);
      } finally {
        if (current === generation) {
          busy = false;
          report(summary());
        }
      }
    }
    function chooseStyle(item) {
      const {owned,equipped,canEquip,clubId} = styleState(item);
      if (!owned) return review(item);
      if (canEquip) submit({action:"equip",item:equipped ? "default_" + offers[item].slot : item,
                            version:wallet.version,clubId});
    }
    async function review(item) {
      const {name,slot} = offers[item];
      let price = offers[item].price;
      if (!showing() || locked() || wallet.balance < price || dialog.open) return;
      if (offers[item].duration && boostRemaining() > 0) return;
      const {owned,clubId} = styleState(item);
      if (owned || (slot === "banner" && !clubId)) return;
      let detail = "Permanently unlock this style. Equip it here, or restore the original at any time.";
      if (slot === "banner") detail = "Give this banner to your current Seeker Club. It stays with the club if you leave. The leader can equip it for everyone.";
      if (offers[item].duration) detail = "Double monster EXP for " + offers[item].duration + " starting now. Win in Story Mode, wild training or the Arena before the timer ends. The timer runs offline. Scanner encounters, online battles and items are excluded.";
      if (offers[item].shards) {
        detail = "You’ll have " + (wallet.shards + offers[item].shards).toLocaleString("en-GB") +
          " shards. Shop shards can cover the full cost of any upgrade. Training and battle requirements still apply.";
      }
      if (item === "stone") detail = "Add one stone to your account. Choose which monster to transform later in your collection.";
      if (item === "energy") {
        const current = ++generation;
        const review = ++reviewId;
        busy = true;
        report("Checking scanner energy…");
        try {
          const state = await account.energy();
          if (current !== generation) return;
          busy = false;
          if (navigator.onLine === false) return report("Reconnect to check your balance.");
          if (review !== reviewId || el("Panel").hidden || !active) return report(summary());
          if (state.capacity !== 50 || !Number.isInteger(state.energy) || state.energy < 0 || state.energy > 50)
            throw Error("Invalid energy");
          if (state.developer || state.energy === state.capacity)
            return report("Your scanner is already full. No tokens spent.", true);
          price = state.capacity - state.energy;
          if (wallet.balance < price)
            return report("Refilling from " + state.energy + "/50 costs " + tokens(price) + ". You need " + tokens(price-wallet.balance) + " more. A free charge returns every 20 minutes.", true);
          detail = "Refill from " + state.energy + " to 50 at 1 ST per charge. Free charges return every 20 minutes. We’ll deduct any that return before you confirm.";
        } catch {
          if (current === generation) {
            busy = false;
            report("Couldn’t check scanner energy. No tokens spent.", true);
          }
          return;
        }
        report(summary());
      }
      draft = {action:"spend",item,version:wallet.version,clubId,maxPrice:item === "energy" ? price : null};
      el("Prompt").textContent = name;
      el("Preview").hidden = !slot;
      if (slot) el("Preview").dataset.stSample = item;
      el("Explanation").textContent = detail;
      el("Remaining").textContent = tokens(wallet.balance) + " → " + tokens(wallet.balance - price);
      el("Accept").textContent = "Spend " + tokens(price);
      dialog.showModal();
    }
    function submit(request) {
      if (!showing() || locked() || dialog.open) return;
      if (!window.crypto?.randomUUID) return report("A secure connection is needed. No tokens spent.", true);
      order = {...request, id:window.crypto.randomUUID()};
      void exchange();
    }
    function receipt({action,item,amount}, status) {
      const message = {
        insufficient:"You need more Seeker Tokens. No tokens spent.",
        changed:item === "energy" ? "Your energy or balance changed. Check the price again. No tokens spent." : "Your balance or club changed. Review it before trying again.",
        full:"Your scanner is already full. No tokens spent.",
        unavailable:"This option is no longer available. Refresh to check your progress.",
        owned:"Already unlocked. No tokens spent.",
        active:"An EXP Booster is already active. No tokens spent."
      }[status];
      if (message) return message;
      if (action === "claim") return "Reward collected · +" + (item.startsWith("shard_") ? amount + " shards" : tokens(amount));
      if (offers[item]?.shards) return offers[item].name + " added to your balance.";
      if (action === "equip") return item.startsWith("default_") ? "Original style restored." : offers[item].name + " equipped.";
      if (item === "energy") return status === "spent" && wallet.history[0]?.kind === "energy"
        ? "Scanner refilled for " + tokens(-wallet.history[0].amount) + "." : "Scanner refilled.";
      if (item === "stone") return "Radiant Stone added. Choose a monster in your collection to use it.";
      if (offers[item].duration) return status === "replayed" ? "EXP Booster purchase confirmed." : "EXP Booster activated for " + offers[item].duration + ".";
      if (offers[item].slot === "banner") return offers[item].name + " unlocked for your club.";
      return offers[item].name + " unlocked. Select Equip to use it.";
    }
    async function exchange() {
      if (!account || !order || busy || navigator.onLine === false) return;
      const current = ++generation;
      const request = order;
      const {action,item,id,version,clubId} = request;
      busy = true;
      report(action === "claim" ? "Collecting reward…" : action === "equip" ? "Updating style…" : "Confirming exchange…");
      try {
        const result = action === "claim" ? await account.claim(item,id,version)
          : await account[action](item,id,version,clubId,request.maxPrice);
        if (current !== generation) return;
        order = null;
        display(result);
        if (item === "energy" && (result.status === "spent" || result.status === "replayed")) void account.refreshEnergy();
        report(receipt(request,result.status), !["spent","equipped","claimed","replayed"].includes(result.status));
      } catch {
        if (current === generation) {
          display(null);
          report(summary(), true);
        }
      } finally {
        if (current === generation) {
          busy = false;
          controls();
        }
      }
    }
    el("ShowSupplies").onclick = () => showTokens(false);
    el("ShowTokens").onclick = () => showTokens(true);
    el("Refresh").onclick = refresh;
    el("BuyStone").onclick = () => review("stone");
    el("BuyEnergy").onclick = () => review("energy");
    el("Cancel").onclick = dismiss;
    dialog.oncancel = dismiss;
    el("Accept").onclick = () => {
      if (!draft || !dialog.open) return;
      const request = draft;
      dismiss();
      submit(request);
    };
    // Only a confirmed order is retried. Keep its original ID and wallet version.
    el("Retry").onclick = exchange;
    window.addEventListener("offline", () => {
      if (!account) return;
      dismiss();
      report("Reconnect to check your balance.");
    });
    window.addEventListener("online", () => {
      controls();
      if (account) void refresh();
    });
    toggle.hidden = false;
    disconnect();
    return {
      connect(api) { disconnect(); account = api; void refresh(); },
      disconnect,
      refresh,
      open(tab) { active = true; selectTab(tab === "shards" ? "Shards" : "Items"); showTokens(tab === "tokens" || tab === "shards"); },
      leave() { if (active) { active = false; dismiss(); clearTimeout(boostTimer); } }
    };
  }
  window.ScanbornTokens = Object.freeze({mount});
})();
