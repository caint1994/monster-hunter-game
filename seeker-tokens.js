// The server prices and fulfils every exchange. Wallet and order state only live
// in memory for the verified account, never in a local or cloud save.
(() => {
  "use strict";
  const offers = {
    sovereign_feather: {name:"Sovereign Feather",price:2500,bundle:true},
    energy: {name:"Scanner refill", price:1},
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
  // Packs shared between shop tabs use the same price, description and exchange.
  const originalPacks = new Set(["shard10","shard30","shard60","stone"]);
  const stats = {
    hp:"HP", attack:"Attack", defence:"Defence",
    specialAttack:"Special Attack", specialDefence:"Special Defence", speed:"Speed"
  };
  const relics = [
    ["Fire","Power Fang"], ["Water","Guardian Armour"],
    ["Earth","Healing Amulet"], ["Electric","Disruption Orb"]
  ];
  const defaults = {rare:"rare45", stat:"stat10", xp:"xp10000", shard:"shard75", relic:"relic20", stone:"stone3"};
  const number = n => n.toLocaleString("en-GB");
  function pack(family, size, price, name, detail, label = String(size)) {
    const item = family === "stone" && size === 1 ? "stone" : family + size;
    offers[item] = {family,size,price,name,detail,label,bundle:!originalPacks.has(item)};
    if (family === "shard") offers[item].shards = size;
  }
  for (const [n,price,detail] of [
    [3,25,"Upgrade one Common item to Uncommon."],
    [6,50,"Upgrade one Uncommon item to Rare."],
    [12,90,"Upgrade one Rare item to Epic."],
    [24,170,"Upgrade one Epic item to Legendary."],
    [45,300,"Take one piece of equipment from Common to Legendary in four upgrades."],
    [75,450,"Cover all four habitat upgrades from Lv. 1 to 5. Each level still needs matching Scanborn."]
  ]) pack("rare",n,price,n+" Rare Crystals",detail);
  for (const [n,price,detail] of [
    [3,50,"Pick any mix of the six stats. Each crystal adds one training point."],
    [10,150,"Fully train one stat or split the crystals across several. Level limits apply."],
    [30,400,"Cover a full training allowance by Lv. 90. Each Scanborn can use up to 10 per stat."]
  ]) pack("stat",n,price,n+" Stat Crystals",detail);
  for (const [count,tier,xp,price] of [
    [4,"Superior",750,25], [5,"Primal",2000,75], [5,"Genesis",5000,160], [10,"Genesis",5000,300]
  ]) {
    const total = number(count*xp);
    pack("xp",count*xp,price,count+" × "+tier+" Essence",
      total+" base XP in total. Use each "+number(xp)+" XP item separately or share the pack across your squad.",total+" XP");
  }
  for (const [n,price,detail] of [
    [10,100,"Common to Uncommon at Lv. 20 with 10 wins."],
    [25,225,"Uncommon to Rare at Lv. 40 with 25 wins."],
    [30,250,"Top up your shard balance for your next upgrade."],
    [60,450,"Build towards Epic or Legendary."],
    [75,550,"Rare to Epic at Lv. 70 with 75 wins."],
    [150,1000,"Epic to Legendary. Requires Lv. 100, 150 wins, full training, Inseparable bond and a trial win."],
    [260,1650,"All four rarity upgrades from Common to Legendary. Each step still needs its gameplay requirements."]
  ]) pack("shard",n,price,n+" Ascension Shards",detail);
  for (const [n,price] of [[5,100],[10,180],[20,400]]) {
    pack("relic",n,price,n+" Relic Fragments"+(n === 20 ? " + 1 key" : ""),
      n === 20 ? "Choose an element for a full crafting set. Assemble your relic in Inventory."
        : "Choose an element. A relic needs 20 fragments and a matching key.",
      n === 20 ? "20 + key" : n+" fragments");
  }
  for (const [n,price] of [[1,1000],[3,2700],[6,5000]]) {
    pack("stone",n,price,n === 1 ? "Radiant Stone" : n+" Radiant Stones",
      n === 1 ? "Turn one eligible Scanborn Radiant and keep its progress."
        : "Turn up to "+n+" eligible Scanborn Radiant. Each keeps its level, training and equipment.");
  }
  const categories = {
    scanner:"Scanner designs", border:"Animated card borders",
    arena:"Battle arenas", banner:"Seeker Club banners"
  };
  const tokens = n => number(n) + " ST";
  const date = new Intl.DateTimeFormat("en-GB", {day:"numeric", month:"short", year:"numeric"});
  const ready = reward => !reward.claimed && reward.progress >= reward.goal;
  function node(tag, text, style) {
    const e = document.createElement(tag);
    if (text) e.textContent = text;
    if (style) e.className = style;
    return e;
  }
  function button(text, action) {
    const control = node("button",text);
    control.type = "button";
    control.onclick = action;
    return control;
  }
  function relicContents(size, element) {
    const [type] = relics[element];
    return size+" "+type+" fragments"+(size === 20 ? " + 1 "+type+" key" : "");
  }

  function mount() {
    const el = suffix => document.getElementById("st" + suffix);
    const toggle = el("Switch");
    if (!toggle) return;
    const supplies = document.getElementById("marketSupplies");
    const purchases = el("Purchases");
    const packs = el("Packs");
    const purchaseModule = () => import("./seeker-purchases.mjs?v=20261230-buyers1");
    let receipts = null, opening = 0, loading = false;
    let saleCheck = 0, checked = false, restorePreview = null;
    let pendingOrders = new Map();
    function previewOnly(recheck=true) {
      saleCheck++;
      checked = !recheck;
      restorePreview?.();
      restorePreview = null;
    }
    function inShop() {
      return showing() && packs.open && location.origin==="https://scanbornmonsters.com" &&
        window.self===window.top && typeof window.crypto?.randomUUID==="function" &&
        typeof account?.purchases?.purchase==="function";
    }
    async function checkPacks() {
      if (!inShop() || locked() || checked) return;
      checked = true;
      const current = ++saleCheck;
      try {
        const result = await account.purchases.purchase({action:"availability"});
        if (current !== saleCheck || !inShop() || result?.enabled!==true) return;
        const {offerPacks} = await purchaseModule();
        if (current !== saleCheck || !inShop()) return;
        restorePreview = offerPacks(packs,openReceipts);
        controls();
      } catch {
        // The static price preview remains available when sales cannot be verified.
      }
    }
    packs.ontoggle = () => {
      previewOnly();
      if (packs.open) void checkPacks();
    };
    function closeReceipts() {
      opening++;
      loading = false;
      receipts?.close();
      receipts = null;
    }
    async function openReceipts(pack=null,trigger=purchases) {
      if (!account?.purchases || !showing() || locked() || dialog.open || loading ||
          el("PurchasesDialog") || (pack && (!restorePreview || !inShop()))) return;
      const token = ++opening;
      loading = true;
      controls();
      try {
        const {openPurchases} = await purchaseModule();
        if (token !== opening || !showing() || locked() || dialog.open) return;
        if (pack && (!restorePreview || !inShop())) return;
        receipts = openPurchases(el("Panel"),account.purchases,refresh,{
          pack, pendingOrders, enabled:!!restorePreview, disable:()=>previewOnly(false),
          // Loading disables the opener before showModal can remember it.
          returnFocus() {
            if (token !== opening || !showing() || document.hidden) return;
            (trigger?.isConnected ? trigger : purchases)?.focus();
          },
          async recheck() {
            previewOnly();
            await checkPacks();
            return !!restorePreview;
          }
        });
      } catch {
        if (token === opening) {
          previewOnly(false);
          report("Couldn’t open purchases. Reload the game and try again.",true);
        }
      } finally {
        if (token === opening) loading = false;
        controls();
      }
    }
    if (purchases) {
      purchases.setAttribute("aria-haspopup","dialog");
      purchases.onclick = () => openReceipts();
    }
    const dialog = el("Confirm");
    let account = null, wallet = null, draft = null, order = null;
    let active = false, busy = false, needsReload = false, generation = 0, reviewId = 0;
    let boostEnd = 0, boostWall = 0, boostTimer;
    const boostRemaining = () => Math.min(boostEnd - performance.now(), boostWall - Date.now());
    const tabs = ["Items","Bundles","Shards","Styles","Earn"];
    const styleButtons = new Map(), rewardButtons = new Map();
    const showing = () => active && !el("Panel").hidden;
    const locked = () => !account || busy || needsReload || !wallet || !!order || navigator.onLine === false;

    function selectTab(tab) {
      for (const name of tabs) {
        el(name).hidden = name !== tab;
        el("Show" + name).setAttribute("aria-pressed", String(name === tab));
      }
    }
    for (const tab of tabs) el("Show" + tab).onclick = () => selectTab(tab);

    const bundleIcons = {
      xp:el("Items").querySelector(".st-boost-offer svg"),
      shard:el("Shards").querySelector("svg"),
      stone:el("BuyStone").closest(".st-offer").querySelector("svg")
    };
    const bundleButtons = [];
    for (const card of el("Bundles").querySelectorAll("[data-st-family]")) {
      const family = card.dataset.stFamily;
      const heading = card.querySelector(".st-bundle-title");
      if (bundleIcons[family]) heading.prepend(bundleIcons[family].cloneNode(true));
      const choices = node("div","","st-sizes"), info = node("div","","st-pack-info");
      choices.setAttribute("role","group");
      choices.setAttribute("aria-label",card.querySelector("h4").textContent+" pack sizes");
      info.setAttribute("aria-live","polite");
      const title = node("strong"), detail = node("p"), shortfall = node("p","","st-shortfall");
      info.append(title,detail,shortfall);
      const action = family === "stat" ? "Choose stats" : family === "relic" ? "Choose element" : "Review pack";
      const buy = button(action,() => review(buy.dataset.stBundle));
      const price = node("span");
      buy.append(price);
      const update = () => {
        const cost = offers[buy.dataset.stBundle].price;
        const missing = wallet ? cost - wallet.balance : 0;
        buy.disabled = locked() || missing > 0;
        shortfall.hidden = missing <= 0;
        shortfall.textContent = missing > 0 ? "You need "+tokens(missing)+" more." : "";
      };
      const select = item => {
        const offer = offers[item];
        for (const choice of choices.children)
          choice.setAttribute("aria-pressed",String(choice.dataset.stSize === item));
        title.textContent = offer.name;
        detail.textContent = offer.detail;
        price.textContent = tokens(offer.price);
        buy.dataset.stBundle = item;
        buy.setAttribute("aria-label",action+" · "+offer.name+" for "+tokens(offer.price));
        update();
      };
      for (const [item,offer] of Object.entries(offers)) {
        if (offer.family !== family) continue;
        const choice = button(offer.label,() => select(item));
        choice.dataset.stSize = item;
        choice.setAttribute("aria-label",offer.name+" for "+tokens(offer.price));
        choices.append(choice);
      }
      card.append(choices,info,buy);
      select(defaults[family]);
      bundleButtons.push(update);
    }

    function configureBundle({family,size},options) {
      const panel = el("Options");
      if (family === "relic") {
        const label = node("label","Element and crafting result"), select = node("select"), recipe = node("p");
        label.htmlFor = select.id = "stElement";
        relics.forEach(([type,equipment],i) => select.add(new Option(type+" · "+equipment,String(i))));
        recipe.setAttribute("role","status");
        select.onchange = () => {
          options.element = Number(select.value);
          recipe.textContent = relicContents(size,options.element)+" · Legendary "+relics[options.element][1];
        };
        select.onchange();
        panel.append(label,select,recipe);
      } else if (family === "stat") {
        const keys = Object.keys(stats), rows = [];
        const tools = node("div","","st-allocation"), remaining = node("strong");
        remaining.setAttribute("role","status");
        function update() {
          const left = size - keys.reduce((total,key) => total + options[key],0);
          remaining.textContent = left ? left+" left" : "All chosen";
          el("Accept").disabled = left !== 0;
          for (const {key,remove,add,count} of rows) {
            remove.disabled = !options[key];
            add.disabled = !left;
            count.textContent = String(options[key]);
          }
        }
        const split = button("Split evenly",() => {
          keys.forEach((key,i) => options[key] = Math.floor(size / keys.length) + (i < size % keys.length ? 1 : 0));
          update();
        });
        const clear = button("Clear",() => {
          keys.forEach(key => options[key] = 0);
          update();
        });
        split.id = "stSplit";
        clear.id = "stClear";
        tools.append(remaining,split,clear);
        panel.append(tools);
        for (const key of keys) {
          options[key] = 0;
          const row = node("div","","st-stat"), count = node("output");
          const remove = button("−",() => { options[key]--; update(); });
          const add = button("+",() => { options[key]++; update(); });
          remove.dataset.stRemove = add.dataset.stAdd = key;
          remove.setAttribute("aria-label","Remove 1 "+stats[key]);
          add.setAttribute("aria-label","Add 1 "+stats[key]);
          count.setAttribute("aria-label",stats[key]+" crystals");
          row.append(node("span",stats[key]),remove,count,add);
          panel.append(row);
          rows.push({key,remove,add,count});
        }
        update();
      }
      panel.hidden = !panel.childElementCount;
    }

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
      if (purchases) {
        purchases.hidden = !account?.purchases;
        purchases.disabled = unavailable || loading;
      }
      if (restorePreview) {
        for (const button of packs.querySelectorAll("button")) button.disabled = unavailable || loading;
      } else if (!unavailable && packs.open) void checkPacks();
      el("Refresh").hidden = !account;
      el("Refresh").disabled = busy || needsReload || navigator.onLine === false;
      el("Reload").hidden = !needsReload;
      el("Retry").hidden = !order || busy;
      el("Retry").disabled = navigator.onLine === false;
      for (const update of bundleButtons) update();
      for (const [id,button] of shardButtons) button.disabled = unavailable || wallet.balance < offers[id].price;
      el("BuyEnergy").disabled = unavailable || wallet.balance < offers.energy.price;
      el("BuyStone").disabled = unavailable || wallet.balance < offers.stone.price;
      const awakened = !!wallet && !!account?.hasAureign?.();
      const held = wallet?.feathers || 0;
      el("BuyFeather").disabled = unavailable || awakened || held>0 || wallet.balance < offers.sovereign_feather.price;
      el("FeatherState").textContent = awakened ? "Aureign awakened" :
        held ? "Owned · Use in Inventory → Mythical Awakening" : "";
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
      closeReceipts();
      reviewId++;
      draft = null;
      if (dialog.open) dialog.close();
      el("Preview").hidden = true;
      delete el("Preview").dataset.stSample;
      el("Explanation").textContent = "";
      el("Options").replaceChildren();
      el("Options").hidden = true;
      el("Accept").disabled = false;
      el("Remaining").textContent = "";
    }
    function showTokens(on) {
      if (!on) {
        previewOnly();
        dismiss();
      }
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
      pendingOrders = new Map();
      previewOnly();
      needsReload = false;
      busy = false;
      dismiss();
      selectTab("Items");
      el("History").open = el("Packs").open = false;
      display(null);
      report("Sign in to view your account wallet.");
    }
    function summary() {
      if (needsReload) return "Your save changed during this exchange. Reload the game before continuing.";
      if (order?.action === "bundle") return "Bundle unconfirmed. Retry the same exchange to check it without paying twice.";
      if (order) return "Update unconfirmed. Retry or refresh your wallet to check.";
      if (!wallet) return "Balance unavailable. Refresh to try again.";
      if (wallet.rewards?.some(ready)) return "You have rewards to collect in Earn ST.";
      if (wallet.balance < offers.energy.price) return "Visit Earn ST to see how to collect free tokens.";
      return "Choose an item to review the cost before spending.";
    }
    async function refresh() {
      if (!account || busy || needsReload || dialog.open) return;
      if (navigator.onLine === false) return report("Reconnect to check your balance.");
      const current = ++generation;
      busy = true;
      report("Checking your balance…");
      try {
        const value = await account.read();
        if (current !== generation) return;
        // A newer balance cannot tell us whether bundle items have synced into this save.
        if (order && order.action !== "bundle" && value.version > order.version) {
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
      if (offers[item].family) detail = offers[item].detail;
      if (offers[item].family === "stat")
        detail = "Share crystals across your team. Each Scanborn can use up to 10 per stat and 30 total as it levels up.";
      if (offers[item].shards)
        detail += " You’ll have "+number(wallet.shards+offers[item].shards)+" shards. Training and battle requirements still apply.";
      if (item === "sovereign_feather") {
        if (wallet.feathers || account.hasAureign?.()) return;
        detail = "Adds one Sovereign Feather to Inventory → Mythical Awakening. Use it there to summon Standard Aureign. You can awaken Aureign once and use a Radiant Stone later.";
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
      if (offers[item].bundle) {
        draft.action = "bundle";
        draft.options = {};
        configureBundle(offers[item],draft.options);
      }
      el("Prompt").textContent = name;
      el("Preview").hidden = !slot;
      if (slot) el("Preview").dataset.stSample = item;
      el("Explanation").textContent = detail;
      el("Remaining").textContent = tokens(wallet.balance) + " → " + tokens(wallet.balance - price);
      el("Accept").textContent = "Spend " + tokens(price);
      dialog.showModal();
      if (!el("Options").hidden) el("Options").querySelector("button,select").focus({preventScroll:true});
      dialog.scrollTop = 0;
    }
    function submit(request) {
      if (!showing() || locked() || dialog.open) return;
      if (!window.crypto?.randomUUID) return report("A secure connection is needed. No tokens spent.", true);
      order = {...request, id:window.crypto.randomUUID()};
      void exchange();
    }
    function receipt({action,item,amount,options}, status) {
      const message = {
        insufficient:"You need more Seeker Tokens. No tokens spent.",
        already_owned:"You already have a Sovereign Feather or have awakened Aureign. No tokens spent.",
        busy:"Your save is busy. Finish your current activity and try again.",
        save_conflict:"Your save changed. Reload the game and review the pack again.",
        storage_full:"There’s no room for this pack. Free up space and try again.",
        changed:item === "energy" ? "Your energy or balance changed. Check the price again. No tokens spent." : "Your balance or club changed. Review it before trying again.",
        full:"Your scanner is already full. No tokens spent.",
        unavailable:"This option is no longer available. Refresh to check your progress.",
        owned:"Already unlocked. No tokens spent.",
        active:"An EXP Booster is already active. No tokens spent."
      }[status];
      if (message) return message;
      if (item === "sovereign_feather") return status==="replayed"
        ? "Original Sovereign Feather purchase confirmed. No extra tokens spent."
        : "Sovereign Feather added. Open Inventory → Mythical Awakening to summon Aureign.";
      if (action === "bundle") {
        const {family,size,price,name} = offers[item];
        let contents = name;
        if (family === "relic") contents = relicContents(size,options.element);
        if (family === "stat") contents += " ("+Object.keys(stats).filter(key => options[key])
          .map(key => options[key]+" "+stats[key]).join(", ")+")";
        return contents+" added · "+tokens(price)+(status === "replayed" ? ". Original purchase confirmed." : ".");
      }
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
          : action === "bundle" ? await account.bundle(item,request.options,id,version)
          : await account[action](item,id,version,clubId,request.maxPrice);
        if (current !== generation) return;
        order = null;
        needsReload = !!result.needsReload;
        display(result);
        if (needsReload) return report(summary(),true);
        if (item === "energy" && (result.status === "spent" || result.status === "replayed")) void account.refreshEnergy();
        report(receipt(request,result.status), !!offers[item]?.family || !["spent","equipped","claimed","replayed"].includes(result.status));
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
    el("Refresh").onclick = () => { previewOnly(); void refresh(); };
    el("Reload").onclick = () => location.reload();
    el("BuyFeather").onclick = () => review("sovereign_feather");
    el("BuyStone").onclick = () => review("stone");
    el("BuyEnergy").onclick = () => review("energy");
    el("Cancel").onclick = dismiss;
    dialog.oncancel = dismiss;
    el("Accept").onclick = () => {
      if (!draft || !dialog.open || el("Accept").disabled) return;
      const request = draft;
      dismiss();
      submit(request);
    };
    // Only a confirmed order is retried. Keep its original ID and wallet version.
    el("Retry").onclick = exchange;
    window.addEventListener("offline", () => {
      previewOnly();
      if (!account || needsReload) return;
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
      open(tab) {
        active = true;
        selectTab(tab === "bundles" ? "Bundles" : tab === "shards" ? "Shards" : "Items");
        showTokens(["tokens","shards","bundles"].includes(tab));
      },
      leave() { if (active) { active = false; previewOnly(); dismiss(); clearTimeout(boostTimer); } }
    };
  }
  window.ScanbornTokens = Object.freeze({mount});
})();
