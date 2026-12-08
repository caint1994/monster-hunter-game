
document.addEventListener("DOMContentLoaded", () => {
    window.showSection = function(sectionId) {
    const sections = [
      "scannerSection",
      "collectionSection",
      "battleSection"
    ];

    sections.forEach(id => {
      document.getElementById(id).style.display =
        id === sectionId ? "block" : "none";
    });

    document.getElementById("monsterPanel").style.display =
      sectionId === "scannerSection" ? "block" : "none";
    if (sectionId !== "scannerSection") stopScanner(true);
    if (sectionId === "battleSection") {
      renderBattleSelection();
      battleSetup.style.display = "block";
      battleArena.style.display = "none";
    }
    document.querySelector(".barcode-result").style.display =
      sectionId === "scannerSection" ? "block" : "none";
    document.querySelectorAll(".main-navigation button").forEach(button => {
      const active = button.getAttribute("data-section") === sectionId;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  };
  const startButton = document.getElementById("startButton");
  const stopButton = document.getElementById("stopButton");
  const barcodeNumber = document.getElementById("barcodeNumber");
  const statusText = document.getElementById("status");
  const monsterPanel = document.getElementById("monsterPanel");
  const collectionCount = document.getElementById("collectionCount");
  const collectionList = document.getElementById("collectionList");
  const collectionSearch = document.getElementById("collectionSearch");
  const collectionRarityFilter = document.getElementById("collectionRarityFilter");
  const collectionSort = document.getElementById("collectionSort");
  const collectionMatchCount = document.getElementById("collectionMatchCount");
  const collectionNotice = document.getElementById("collectionNotice");
  const storageWarning = document.getElementById("storageWarning");
  const battleMonsterSelect = document.getElementById("battleMonsterSelect");
  const startBattleButton = document.getElementById("startBattleButton");
  const battleSetup = document.getElementById("battleSetup");
  const battleArena = document.getElementById("battleArena");
  const playerBattleMonster = document.getElementById("playerBattleMonster");
  const enemyBattleMonster = document.getElementById("enemyBattleMonster");
  const playerHealthBar = document.getElementById("playerHealthBar");
  const enemyHealthBar = document.getElementById("enemyHealthBar");
  const playerHealthText = document.getElementById("playerHealthText");
  const enemyHealthText = document.getElementById("enemyHealthText");
  const battleLog = document.getElementById("battleLog");
  const battleTurnText = document.getElementById("battleTurnText");
  const battleMatchup = document.getElementById("battleMatchup");
  const playerSignalText = document.getElementById("playerSignalText");
  const enemySignalText = document.getElementById("enemySignalText");
  const playerSignalBar = document.getElementById("playerSignalBar");
  const enemySignalBar = document.getElementById("enemySignalBar");
  const elementalButton = document.getElementById("elementalButton");
  const breakerButton = document.getElementById("breakerButton");
  const moveHint = document.getElementById("moveHint");
  const specialButton = document.getElementById("specialButton");
  const specialHelp = document.getElementById("specialHelp");
  const battleControls = document.getElementById("battleControls");
  const battleResult = document.getElementById("battleResult");
  const battleResultTitle = document.getElementById("battleResultTitle");
  const battleResultArtwork = document.getElementById("battleResultArtwork");
  const battleResultMessage = document.getElementById("battleResultMessage");
  const battleAgainButton = document.getElementById("battleAgainButton");
  const attackButton = document.getElementById("attackButton");
  const defendButton = document.getElementById("defendButton");
  const families = [
    {
      id: "fire",
      element: "Fire",
      forms: [
        { name: "Emberfang", emoji: "🔥" },
        { name: "Blazetail", emoji: "🐉" },
        { name: "Infernodrake", emoji: "🐲" }
      ]
    },
    {
      id: "water",
      element: "Water",
      forms: [
        { name: "Tideclaw", emoji: "💧" },
        { name: "Riptalon", emoji: "🦈" },
        { name: "Abyssalord", emoji: "🐋" }
      ]
    },
    {
      id: "electric",
      element: "Electric",
      forms: [
        { name: "Voltbit", emoji: "⚡" },
        { name: "Sparkstrike", emoji: "🦊" },
        { name: "Thundermaw", emoji: "🦁" }
      ]
    },
    {
      id: "nature",
      element: "Nature",
      forms: [
        { name: "Mossback", emoji: "🌱" },
        { name: "Thornhorn", emoji: "🦌" },
        { name: "Elderbloom", emoji: "🌳" }
      ]
    },
    {
      id: "shadow",
      element: "Shadow",
      forms: [
        { name: "Shadowmote", emoji: "🌑" },
        { name: "Duskstalker", emoji: "🐈‍⬛" },
        { name: "Nightreaper", emoji: "👹" }
      ]
    },
    {
      id: "ice",
      element: "Ice",
      forms: [
        { name: "Frosthorn", emoji: "❄️" },
        { name: "Glacierfang", emoji: "🐺" },
        { name: "Frosttitan", emoji: "🐻‍❄️" }
      ]
    }
  ];

  // Original, once-per-battle elemental moves unlocked at level 50.
  const specialAbilities = {
    fire: { name: "Inferno Burst", description: "A powerful fire attack that deals extra damage." },
    water: { name: "Healing Wave", description: "Restore 35% of maximum HP, then face a counterattack." },
    electric: { name: "Lightning Surge", description: "Strike with an attack that ignores enemy defence." },
    nature: { name: "Nature's Guard", description: "Restore HP and halve the next incoming attack." },
    shadow: { name: "Soul Drain", description: "Attack and recover health from the damage dealt." },
    ice: { name: "Frozen Fang", description: "Attack and freeze the opponent for one turn." }
  };

  // Two original elemental chains, so every type has a clear strength and weakness.
  // Fire melts Ice; Ice freezes Water; Water quenches Fire.
  // Electric disrupts Shadow; Shadow smothers Nature; Nature grounds Electric.
  const elementBeats = {
    fire: "ice", ice: "water", water: "fire",
    electric: "shadow", shadow: "nature", nature: "electric"
  };

  const elementalMoves = {
    fire: "CINDER LASH",
    water: "TIDAL CRASH",
    electric: "VOLT PULSE",
    nature: "ROOT STRIKE",
    shadow: "TWILIGHT CUT",
    ice: "CRYSTAL SHARD"
  };

  const MAX_SIGNAL = 100;
  const ELEMENTAL_COST = 35;
  const BREAKER_COST = 55;

  const rarityXP = {
    Common: 100,
    Uncommon: 125,
    Rare: 150,
    Epic: 175,
    Legendary: 200
  };

  // Higher rarity increases new monster strength and maximum battle HP.
  // Previously collected monsters keep their existing attack and defence.
  const rarityStrength = {
    Common: 0, Uncommon: 4, Rare: 8, Epic: 14, Legendary: 20
  };
  const rarityHP = {
    Common: 0, Uncommon: 5, Rare: 10, Epic: 20, Legendary: 30
  };

  function rarityForRoll(roll) {
    if (roll < 50) return "Common";
    if (roll < 78) return "Uncommon";
    if (roll < 93) return "Rare";
    if (roll < 99) return "Epic";
    return "Legendary";
  }

  function rarityForBarcode(barcode) {
    // Stable hash: rescanning the same barcode always gives the same rarity.
    let hash = 2166136261;
    for (const character of barcode) {
      hash ^= character.charCodeAt(0);
      hash = Math.imul(hash, 16777619);
    }
    // Final mixing keeps similar EAN prefixes from clustering in one rarity.
    hash ^= hash >>> 16;
    hash = Math.imul(hash, 0x7feb352d);
    hash ^= hash >>> 15;
    hash = Math.imul(hash, 0x846ca68b);
    hash ^= hash >>> 16;
    return rarityForRoll((hash >>> 0) % 100);
  }

  function getMaxHP(monster) {
    return 100 + (Math.max(1, Math.min(100, monster.level)) - 1) * 2 +
      (rarityHP[monster.rarity] || 0);
  }

  let scanner = null;
  let collection = [];
  let selectedBattleMonster = null;
  let currentBattle = null;
  let playerIsDefending = false;
  let battleFinished = false;
  let scanHandled = false;
  let scannerStarting = false;
  let scannerStopping = false;
  let stopRequested = false;
  let saveBlocked = false;

  function showStorageWarning(message) {
    if (storageWarning) {
      storageWarning.textContent = message;
      storageWarning.hidden = !message;
    }
  }

  // Do not overwrite unreadable saved data with an empty collection.
  try {
    const raw = localStorage.getItem("monsterCollection");
    const saved = raw === null ? [] : JSON.parse(raw);
    if (!Array.isArray(saved) ||
        saved.some(monster => !monster || typeof monster !== "object" ||
          Array.isArray(monster))) {
      throw new Error("Saved collection has an invalid format.");
    }
    collection = saved.map(upgradeOldMonster);
  } catch (error) {
    console.error("Could not load saved collection:", error);
    collection = [];
    saveBlocked = true;
    statusText.textContent = "Saved collection could not be read.";
    showStorageWarning("Saved collection could not be read. It has NOT been overwritten. Use Restore Collection with a valid backup before scanning or training.");
  }

  function getFamily(monster) {
    return families.find(f => f.id === monster.familyId) || families[0];
  }

  function getStage(level) {
    if (level >= 25) return 2;
    if (level >= 10) return 1;
    return 0;
  }

  function getStageName(level) {
    return ["BABY", "TEEN", "ADULT"][getStage(level)];
  }

  function getXPRequired(monster) {
    const base = rarityXP[monster.rarity] || 100;
    return base + ((monster.level - 1) * 10);
  }

  function updateMonsterForm(monster) {
    const family = getFamily(monster);
    const form = family.forms[getStage(monster.level)];

    monster.name = form.name;
    monster.emoji = form.emoji;
    monster.element = family.element;
    monster.power = monster.attack + monster.defence;
    monster.abilityUnlocked = monster.level >= 50;
  }

  function upgradeOldMonster(monster) {
    const oldFamily = families.find(f =>
      f.forms.some(form => form.name === monster.name)
    );

    const family = families.find(f =>
      f.id === monster.familyId
    ) || oldFamily || families.find(f =>
      f.element.toLowerCase() ===
      String(monster.element || "").toLowerCase()
    ) || families[0];

    const upgraded = {
      ...monster,
      familyId: family.id,
      level: Math.min(100, Math.max(1, Number(monster.level) || 1)),
      xp: Math.max(0, Number(monster.xp) || 0),
      attack: Number(monster.attack) || 10 + (Number(monster.power) || 10),
      defence: Number(monster.defence) || 10 + Math.floor((Number(monster.power) || 10) / 2),
      rarity: rarityXP[monster.rarity] ? monster.rarity : "Common",
      barcode: monster.barcode || "Unknown"
    };

    updateMonsterForm(upgraded);
    return upgraded;
  }

  function saveCollection() {
    if (saveBlocked) {
      showStorageWarning("Saved collection is unreadable. Restore a valid backup before saving.");
      return false;
    }
    try {
      localStorage.setItem("monsterCollection", JSON.stringify(collection));
      showStorageWarning("");
      return true;
    } catch (error) {
      console.error("Could not save collection:", error);
      showStorageWarning("WARNING: Progress could not be saved on this device. Export a backup before closing the game.");
      statusText.textContent = "Warning: collection could not be saved.";
      return false;
    }
  }

  // Add future monster artwork here; missing files use the stage's emoji.
  // Existing original image files are kept unchanged.
  const artworkFiles = {
    Emberfang: "emberfang.png",
    Blazetail: "Blazetail.png.png"
  };

  // Each new creature occupies one square of the 5-column, 2-row artwork sheet.
  // The sheet is one lightweight image request for all ten creatures.
  const artworkSpritePositions = {
    Infernodrake: 0,
    Tideclaw: 1,
    Riptalon: 2,
    Abyssalord: 3,
    Voltbit: 4,
    Sparkstrike: 5,
    Thundermaw: 6,
    Mossback: 7,
    Thornhorn: 8,
    Elderbloom: 9
  };

  // Six distinct shapes: a floating spirit, stalking feline, spectral reaper,
  // horned snow creature, ice wolf and colossal upright frost guardian.
  const shadowIceSpritePositions = {
    Shadowmote: 0,
    Duskstalker: 1,
    Nightreaper: 2,
    Frosthorn: 3,
    Glacierfang: 4,
    Frosttitan: 5
  };

  function createArtwork(monster, large = false) {
    const wrapper = document.createElement("div");
    wrapper.className = large ? "monster-art-frame large" : "monster-art-frame";

    const fallback = document.createElement("div");
    fallback.className = "monster-emoji";
    fallback.textContent = monster.emoji || "❔";

    const file = artworkFiles[monster.name];
    if (file) {
      const image = document.createElement("img");
      image.src = file;
      image.alt = monster.name;
      image.className = "monster-image";
      image.loading = large ? "eager" : "lazy";
      image.decoding = "async";
      image.onerror = () => image.replaceWith(fallback);
      wrapper.appendChild(image);
      return wrapper;
    }

    const isShadowIce = Object.prototype.hasOwnProperty.call(
      shadowIceSpritePositions, monster.name
    );
    const spriteIndex = isShadowIce
      ? shadowIceSpritePositions[monster.name]
      : artworkSpritePositions[monster.name];
    if (spriteIndex !== undefined) {
      const crop = document.createElement("div");
      crop.className = "monster-sprite-crop";
      const image = document.createElement("img");
      image.src = isShadowIce
        ? "artwork/shadow-ice-sprite.avif"
        : "artwork/monster-sprite.avif";
      image.alt = monster.name;
      image.className = "monster-sprite-sheet";
      image.loading = large ? "eager" : "lazy";
      image.decoding = "async";
      const columns = isShadowIce ? 3 : 5;
      image.style.width = (columns * 100) + "%";
      image.style.left = -100 * (spriteIndex % columns) + "%";
      image.style.top = -100 * Math.floor(spriteIndex / columns) + "%";
      image.onerror = () => crop.replaceWith(fallback);
      crop.appendChild(image);
      wrapper.appendChild(crop);
      return wrapper;
    }

    // Retain an emoji fallback for unsupported future monster families.
    wrapper.appendChild(fallback);
    return wrapper;
  }

  function createProgressBar(monster) {
    const required = getXPRequired(monster);
    const percentage = monster.level >= 100
      ? 100
      : Math.min(100, (monster.xp / required) * 100);

    const wrapper = document.createElement("div");
    wrapper.style.background = "#334155";
    wrapper.style.height = "9px";
    wrapper.style.borderRadius = "10px";
    wrapper.style.overflow = "hidden";
    wrapper.style.margin = "10px 0";

    const bar = document.createElement("div");
    bar.style.width = percentage + "%";
    bar.style.height = "100%";
    bar.style.background = "#22d3ee";
    bar.style.transition = "width 0.3s";

    wrapper.appendChild(bar);
    return wrapper;
  }

  function showMonsterDetails(monster) {
    updateMonsterForm(monster);
    monsterPanel.replaceChildren();

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "MONSTER PROFILE";

    const title = document.createElement("h2");
    title.textContent = monster.name;

    const art = createArtwork(monster, true);

    const details = document.createElement("p");
    details.textContent =
      `${monster.element} | ${monster.rarity} | ${getStageName(monster.level)}`;

    const stats = document.createElement("p");
    stats.textContent =
      `Level ${monster.level} / 100 | ATK ${monster.attack} | DEF ${monster.defence}`;

    const barcode = document.createElement("p");
    barcode.textContent = `Barcode: ${monster.barcode}`;

    const progress = createProgressBar(monster);

    const xp = document.createElement("p");
    xp.textContent = monster.level >= 100
      ? "MAX LEVEL"
      : `${monster.xp} / ${getXPRequired(monster)} XP`;

    const ability = document.createElement("p");
    ability.textContent = monster.abilityUnlocked
      ? "⭐ " + specialAbilities[monster.familyId].name + ": " +
        specialAbilities[monster.familyId].description
      : "Special ability unlocks at Level 50";

    const closeButton = document.createElement("button");
    closeButton.textContent = "CLOSE DETAILS";
    closeButton.addEventListener("click", () => {
      monsterPanel.replaceChildren();
      const message = document.createElement("p");
      message.textContent = "Select another monster to view its details.";
      monsterPanel.appendChild(message);
      if (document.getElementById("scannerSection").style.display === "none") {
        monsterPanel.style.display = "none";
      }
    });

    monsterPanel.append(
      eyebrow, art, title, details, stats,
      barcode, progress, xp, ability, closeButton
    );
    monsterPanel.style.display = "block";
    monsterPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderBattleSelection() {
    battleMonsterSelect.replaceChildren();

    selectedBattleMonster = null;
    startBattleButton.disabled = true;
    startBattleButton.textContent = "START BATTLE";

    if (collection.length === 0) {
      const message = document.createElement("p");
      message.textContent = "You need to collect a monster before battling!";
      battleMonsterSelect.appendChild(message);
      return;
    }

    collection.forEach(monster => {
      const card = document.createElement("div");
      card.className = "battle-select-card";

      const art = createArtwork(monster);

      const name = document.createElement("h3");
      name.textContent = monster.name;

      const level = document.createElement("p");
      level.textContent = `Level ${monster.level}`;

      const rarity = document.createElement("p");
      rarity.textContent = monster.rarity;

      const element = document.createElement("p");
      element.textContent = monster.element + " ELEMENT";

      const selectButton = document.createElement("button");
      selectButton.textContent = "SELECT MONSTER";

      selectButton.addEventListener("click", () => {
        selectedBattleMonster = monster;

        document.querySelectorAll(".battle-select-card")
          .forEach(item => item.classList.remove("selected"));

        card.classList.add("selected");
        startBattleButton.disabled = false;
        startBattleButton.textContent = `BATTLE WITH ${monster.name.toUpperCase()}`;
      });

      card.append(art, name, element, level, rarity, selectButton);
      battleMonsterSelect.appendChild(card);
    });
  }

  function showCollectionNotice(message) {
    collectionNotice.textContent = message;
    collectionNotice.hidden = !message;
  }

  function progressMessage(monster, previousLevel, previousName, reward) {
    const details = [];
    if (monster.level > previousLevel) {
      details.push("LEVEL UP! Now Level " + monster.level + "!");
    }
    if (monster.name !== previousName) {
      details.push(previousName + " evolved into " + monster.name + "!");
    }
    return monster.name + " earned +" + reward + " XP. " + details.join(" ");
  }

  function renderCollection() {
    collectionCount.textContent = collection.length;
    collectionList.replaceChildren();

    document.getElementById("commonCount").textContent =
      collection.filter(m => m.rarity === "Common").length;

    document.getElementById("rareCount").textContent =
      collection.filter(m =>
        ["Rare", "Epic", "Legendary"].includes(m.rarity)
      ).length;

    document.getElementById("legendaryCount").textContent =
      collection.filter(m => m.rarity === "Legendary").length;

    // Filters only affect what is displayed, never the saved monster order.
    const search = (collectionSearch.value || "").trim().toLocaleLowerCase();
    const selectedRarity = collectionRarityFilter.value || "all";
    const sortMode = collectionSort.value || "original";
    const rarityRank = {
      Common: 0, Uncommon: 1, Rare: 2, Epic: 3, Legendary: 4
    };

    const visibleMonsters = collection.map((monster, index) => ({ monster, index }))
      .filter(({ monster }) => {
        const matchingRarity =
          selectedRarity === "all" || monster.rarity === selectedRarity;
        const matchingSearch = !search || [
          monster.name, monster.element, monster.barcode, monster.rarity
        ].some(field => String(field || "").toLocaleLowerCase().includes(search));
        return matchingRarity && matchingSearch;
      });

    visibleMonsters.sort((a, b) => {
      switch (sortMode) {
        case "recent": return b.index - a.index;
        case "level": return b.monster.level - a.monster.level || a.index - b.index;
        case "rarity": return (rarityRank[b.monster.rarity] || 0) -
          (rarityRank[a.monster.rarity] || 0) || a.index - b.index;
        case "name": return a.monster.name.localeCompare(b.monster.name) ||
          a.index - b.index;
        default: return a.index - b.index;
      }
    });

    collectionMatchCount.textContent =
      "Showing " + visibleMonsters.length + " of " + collection.length + " monsters";

    if (visibleMonsters.length === 0) {
      const empty = document.createElement("p");
      empty.className = "collection-empty-state";
      empty.textContent = collection.length === 0
        ? "No monsters collected yet. Visit the scanner to discover your first monster!"
        : "No monsters match your search. Try a different name or rarity.";
      collectionList.appendChild(empty);
    }

    visibleMonsters.forEach(({ monster }) => {
      updateMonsterForm(monster);

      const card = document.createElement("div");
      card.className = "monster-card";
      card.classList.add("rarity-" + monster.rarity.toLowerCase());

      const art = createArtwork(monster);

      const name = document.createElement("strong");
      name.textContent = monster.name;

      const rarity = document.createElement("p");
      rarity.textContent = monster.rarity;

      const level = document.createElement("p");
      level.textContent = `Level ${monster.level} / 100`;

      const stage = document.createElement("p");
      stage.textContent = getStageName(monster.level);

      const progress = createProgressBar(monster);

      const xpText = document.createElement("small");
      xpText.textContent = monster.level >= 100
        ? "MAX LEVEL"
        : `${monster.xp} / ${getXPRequired(monster)} XP`;

      const stats = document.createElement("p");
      stats.textContent =
        `ATK ${monster.attack} | DEF ${monster.defence}`;

      const viewButton = document.createElement("button");
      viewButton.textContent = "VIEW DETAILS";
      viewButton.addEventListener("click", () => {
        showMonsterDetails(monster);
      });

      const trainButton = document.createElement("button");
      trainButton.textContent = monster.level >= 100
        ? "MAX LEVEL"
        : "TRAIN (+20 XP)";
      trainButton.disabled = monster.level >= 100;

      trainButton.addEventListener("click", () => {
        const previousLevel = monster.level;
        const previousName = monster.name;
        const saved = addXP(monster, 20);
        showCollectionNotice(saved
          ? progressMessage(monster, previousLevel, previousName, 20)
          : "Progress could not be saved. Export a collection backup before leaving.");
      });

      card.append(
        art, name, rarity, level, stage,
        progress, xpText, stats, viewButton, trainButton
      );

      if (monster.abilityUnlocked) {
        const ability = document.createElement("p");
        ability.textContent = "⭐ " + specialAbilities[monster.familyId].name +
          " — " + specialAbilities[monster.familyId].description;
        card.appendChild(ability);
      }

      collectionList.appendChild(card);
    });

  }

  function addXP(monster, amount) {
    if (saveBlocked) {
      showStorageWarning("Restore your saved collection before making changes.");
      return false;
    }
    if (monster.level >= 100) return false;

    monster.xp += amount;

    while (monster.level < 100) {
      const required = getXPRequired(monster);

      if (monster.xp < required) break;

      monster.xp -= required;
      monster.level++;

      monster.attack += 2;
      monster.defence += 1;

      updateMonsterForm(monster);
    }

    if (monster.level >= 100) {
      monster.xp = 0;
    }

    updateMonsterForm(monster);
    const saved = saveCollection();
    renderCollection();
    return saved;
  }

  function showDiscovery(monster) {
    monsterPanel.replaceChildren();

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "MONSTER DISCOVERED";

    const art = createArtwork(monster, true);

    const heading = document.createElement("h2");
    heading.textContent = monster.name;

    const details = document.createElement("p");
    details.textContent =
      `${monster.element} | ${monster.rarity} | Level 1`;

    const reward = document.createElement("p");
    reward.textContent = "Collect this monster to receive 50 XP!";

    const collectButton = document.createElement("button");
    collectButton.textContent = "COLLECT MONSTER";

    collectButton.addEventListener("click", () => {
      if (saveBlocked) {
        alert("Cannot collect while saved data is unreadable. Restore your backup first.");
        return;
      }
      if (collection.some(item => item.barcode === monster.barcode)) {
        statusText.textContent = "This monster is already collected.";
        return;
      }

      collection.push(monster);
      addXP(monster, 50);

      collectButton.textContent = "MONSTER COLLECTED!";
      collectButton.disabled = true;

      statusText.textContent = `${monster.name} joined your collection!`;
    });

    monsterPanel.append(
      eyebrow, art, heading, details, reward, collectButton
    );
  }

  function discoverMonster(barcode) {
    barcodeNumber.textContent = barcode;

    const existing = collection.find(
      monster => monster.barcode === barcode
    );

    if (existing) {
      const canGainXP = existing.level < 100;
      if (canGainXP) addXP(existing, 10);

      const heading = document.createElement("h2");
      heading.textContent = existing.name;

      const art = createArtwork(existing, true);

      const message = document.createElement("p");
      message.textContent = canGainXP
        ? "Already collected! Your monster received 10 XP."
        : "Already collected! MAX LEVEL — no additional XP.";

      monsterPanel.replaceChildren(heading, art, message);
      statusText.textContent = canGainXP
        ? `${existing.name} received 10 XP!`
        : `${existing.name} is already MAX LEVEL!`;
      return;
    }

    const digits = barcode.split("").map(Number);
    const total = digits.reduce((sum, digit) => sum + digit, 0);
    const family = families[total % families.length];

    const rarity = rarityForBarcode(barcode);
    const strength = rarityStrength[rarity];

    const monster = {
      barcode,
      familyId: family.id,
      level: 1,
      xp: 0,
      attack: 10 + (total % 15) + strength,
      defence: 10 + (digits[1] % 15) + strength,
      rarity
    };

    updateMonsterForm(monster);
    showDiscovery(monster);
    statusText.textContent = "New monster discovered!";
  }

  function validEAN13(barcode) {
    if (!/^\d{13}$/.test(barcode)) return false;
    let sum = 0;
    for (let i = 0; i < 12; i++) {
      sum += Number(barcode[i]) * (i % 2 === 0 ? 1 : 3);
    }
    return (10 - (sum % 10)) % 10 === Number(barcode[12]);
  }

  function updateScannerButtons() {
    const active = Boolean(scanner);
    startButton.disabled = saveBlocked || active || scannerStarting || scannerStopping;
    stopButton.disabled = scannerStopping || stopRequested ||
      (!active && !scannerStarting);
  }

  async function startScanner() {
    if (scanner || scannerStarting || scannerStopping) return;
    if (saveBlocked) {
      statusText.textContent = "Restore your collection backup before scanning.";
      updateScannerButtons();
      return;
    }
    if (typeof Html5Qrcode === "undefined" ||
        typeof Html5QrcodeSupportedFormats === "undefined") {
      statusText.textContent = "Scanner library failed to load.";
      updateScannerButtons();
      return;
    }

    scannerStarting = true;
    stopRequested = false;
    scanHandled = false;
    updateScannerButtons();
    let nextScanner = null;
    try {
      nextScanner = new Html5Qrcode("reader", {
        formatsToSupport: [Html5QrcodeSupportedFormats.EAN_13]
      });
      scanner = nextScanner;
      updateScannerButtons();
      statusText.textContent = "Starting camera...";
      await nextScanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 280, height: 140 } },
        async decodedText => {
          if (scanHandled || stopRequested ||
              document.getElementById("scannerSection").style.display === "none" ||
              !validEAN13(decodedText)) return;
          scanHandled = true;
          await stopScanner(true);
          discoverMonster(decodedText);
        },
        () => {}
      );
      if (stopRequested) {
        await stopScanner(true);
      } else {
        statusText.textContent = "Camera ready! Scan a barcode.";
      }
    } catch (error) {
      statusText.textContent = "Camera error: " + error.message;
      if (nextScanner) {
        try { await nextScanner.clear(); }
        catch (clearError) { console.error(clearError); }
      }
      if (scanner === nextScanner) scanner = null;
    } finally {
      scannerStarting = false;
      if (stopRequested && scanner) await stopScanner(true);
      updateScannerButtons();
    }
  }

  async function stopScanner(silent = false) {
    stopRequested = true;
    updateScannerButtons();
    // Let camera startup finish before attempting to stop.
    if (scannerStarting || scannerStopping) return;
    if (!scanner) return;

    scannerStopping = true;
    const activeScanner = scanner;
    scanner = null;
    updateScannerButtons();
    try {
      try {
        await activeScanner.stop();
      } catch (error) {
        console.warn("Scanner stop:", error);
      }
      try {
        await activeScanner.clear();
      } catch (error) {
        console.warn("Scanner clear:", error);
      }
    } finally {
      scannerStopping = false;
      updateScannerButtons();
    }
    if (!silent) statusText.textContent = "Scanner stopped.";
  }

function generateBattleOpponent(playerMonster) {
  const family = families[Math.floor(Math.random() * families.length)];
  const rarity = rarityForRoll(Math.floor(Math.random() * 100));
  const level = Math.max(
    1,
    Math.min(100, playerMonster.level + Math.floor(Math.random() * 5) - 2)
  );

  const levelDifference = level - playerMonster.level;
  const rarityDifference = (rarityStrength[rarity] || 0) -
    (rarityStrength[playerMonster.rarity] || 0);
  const strengthAdjustment = Math.round(rarityDifference / 2);

  const opponent = {
    familyId: family.id,
    level,
    xp: 0,
    attack: Math.max(1, playerMonster.attack + levelDifference * 2 +
      strengthAdjustment + Math.floor(Math.random() * 7) - 3),
    defence: Math.max(1, playerMonster.defence + levelDifference +
      strengthAdjustment + Math.floor(Math.random() * 7) - 3),
    rarity,
    barcode: "BATTLE OPPONENT"
  };

  updateMonsterForm(opponent);
  return opponent;
}

function elementMultiplier(attackerType, defenderType) {
  if (elementBeats[attackerType] === defenderType) return 1.3;
  if (elementBeats[defenderType] === attackerType) return 0.75;
  return 1;
}

function getMoveDamage(attacker, defender, power = 1, typed = false, breaker = false) {
  const defenceFactor = breaker ? 0.16 : 0.45;
  const base = Math.max(1, Math.round(attacker.attack * power -
    defender.defence * defenceFactor));
  const multiplier = typed ? elementMultiplier(attacker.familyId, defender.familyId) : 1;
  return Math.max(1, Math.round(base * multiplier));
}

function gainSignal(side, amount) {
  if (!currentBattle) return;
  const key = side === "player" ? "playerSignal" : "enemySignal";
  currentBattle[key] = Math.min(MAX_SIGNAL,
    Math.max(0, currentBattle[key] + amount));
}

function updateBattleSignals() {
  if (!currentBattle) return;
  playerSignalText.textContent = currentBattle.playerSignal + " / " + MAX_SIGNAL;
  enemySignalText.textContent = currentBattle.enemySignal + " / " + MAX_SIGNAL;
  playerSignalBar.style.width = currentBattle.playerSignal + "%";
  enemySignalBar.style.width = currentBattle.enemySignal + "%";
  battleTurnText.textContent = "TURN " + currentBattle.turn;
  const multiplier = elementMultiplier(currentBattle.player.familyId,
    currentBattle.enemy.familyId);
  const typeA = currentBattle.player.element;
  const typeB = currentBattle.enemy.element;
  battleMatchup.textContent = multiplier > 1
    ? typeA + " has the elemental advantage over " + typeB
    : multiplier < 1
      ? typeB + " has the elemental advantage over " + typeA
      : typeA + " versus " + typeB + " — neutral matchup";

  const active = !battleFinished &&
    currentBattle.playerHP > 0 && currentBattle.enemyHP > 0;
  attackButton.disabled = !active;
  defendButton.disabled = !active;
  elementalButton.disabled = !active || currentBattle.playerSignal < ELEMENTAL_COST;
  breakerButton.disabled = !active || currentBattle.playerSignal < BREAKER_COST;
  specialButton.disabled = !active || currentBattle.specialUsed ||
    currentBattle.player.level < 50;
  elementalButton.textContent =
    elementalMoves[currentBattle.player.familyId] + " • " + ELEMENTAL_COST + " SIGNAL";
  breakerButton.textContent = "RIFT BREAKER • " + BREAKER_COST + " SIGNAL";
}

function updateBattleHealth() {
  const playerHP = Math.max(0, currentBattle.playerHP);
  const enemyHP = Math.max(0, currentBattle.enemyHP);
  const playerMax = currentBattle.playerMaxHP;
  const enemyMax = currentBattle.enemyMaxHP;

  playerHealthBar.style.width = Math.min(100, playerHP / playerMax * 100) + "%";
  enemyHealthBar.style.width = Math.min(100, enemyHP / enemyMax * 100) + "%";

  playerHealthText.textContent = playerHP + " / " + playerMax + " HP";
  enemyHealthText.textContent = enemyHP + " / " + enemyMax + " HP";

  playerHealthBar.style.background =
    playerHP <= playerMax * 0.25 ? "#ef4444" : "#22c55e";
  enemyHealthBar.style.background =
    enemyHP <= enemyMax * 0.25 ? "#ef4444" : "#22c55e";
}

function renderArenaMonster(container, monster) {
  const info = document.createElement("p");
  info.textContent = monster.name + " • " + monster.element + " • Level " + monster.level;
  container.replaceChildren(createArtwork(monster, true), info);
}

function finishBattle(won, message) {
  if (battleFinished) return;
  battleFinished = true;
  attackButton.disabled = true;
  defendButton.disabled = true;
  elementalButton.disabled = true;
  breakerButton.disabled = true;
  specialButton.disabled = true;
  battleControls.style.display = "none";

  battleResult.className = won ? "battle-result victory" : "battle-result defeat";
  battleResultTitle.textContent = won ? "🏆 VICTORY!" : "BATTLE LOST";
  battleResultMessage.textContent = message;
  battleResultArtwork.replaceChildren(
    createArtwork(won ? currentBattle.player : currentBattle.enemy, true)
  );
  battleResult.style.display = "block";
}

function endPlayerTurn(actionMessage, skipCounterattack = false) {
  if (!currentBattle || battleFinished) return;
  if (skipCounterattack) {
    battleLog.textContent = "TURN " + currentBattle.turn + ": " +
      actionMessage + " " + currentBattle.enemy.name +
      " is frozen and misses a turn!";
  } else {
    enemyAttack(actionMessage);
  }
  if (!battleFinished) currentBattle.turn++;
  updateBattleSignals();
}

function enemyAttack(previousAction = "") {
  if (!currentBattle || battleFinished || currentBattle.enemyHP <= 0) return;

  const enemy = currentBattle.enemy;
  const canGuard = currentBattle.turn > 1 &&
    currentBattle.enemyHP < currentBattle.enemyMaxHP * 0.4 &&
    !currentBattle.enemyGuard;
  const shouldGuard = canGuard && Math.random() < 0.20;
  const shouldUseElemental = currentBattle.turn > 1 &&
    currentBattle.enemySignal >= ELEMENTAL_COST &&
    (elementMultiplier(enemy.familyId, currentBattle.player.familyId) > 1 ||
      Math.random() < 0.65);

  if (shouldGuard) {
    currentBattle.enemyGuard = true;
    gainSignal("enemy", 30);
    battleLog.textContent = "TURN " + currentBattle.turn + ": " +
      previousAction + " " + enemy.name +
      " takes a defensive stance and builds 30 Signal!";
    updateBattleSignals();
    return;
  }

  let action;
  let damage;
  if (shouldUseElemental) {
    currentBattle.enemySignal -= ELEMENTAL_COST;
    damage = getMoveDamage(enemy, currentBattle.player, 1.3, true);
    action = enemy.name + " uses " + elementalMoves[enemy.familyId] + " for ";
  } else {
    damage = getMoveDamage(enemy, currentBattle.player);
    gainSignal("enemy", 20);
    action = enemy.name + " attacks for ";
  }

  if (playerIsDefending) {
    damage = Math.max(1, Math.ceil(damage / 2));
    playerIsDefending = false;
    action += damage + " damage (Guard reduced the impact)!";
  } else {
    action += damage + " damage!";
  }

  const actual = Math.min(currentBattle.playerHP, damage);
  currentBattle.playerHP = Math.max(0, currentBattle.playerHP - actual);
  updateBattleHealth();
  battleLog.textContent = "TURN " + currentBattle.turn + ": " +
    previousAction + " " + action;
  if (currentBattle.playerHP <= 0) {
    battleLog.textContent += " " + currentBattle.player.name + " was defeated!";
    finishBattle(false, "Your monster was defeated. Choose another monster to try again!");
  }
  updateBattleSignals();
}

startBattleButton.addEventListener("click", () => {
  if (!selectedBattleMonster) {
    battleLog.textContent = "Please select a monster first!";
    return;
  }

  battleSetup.style.display = "none";
  battleArena.style.display = "block";
  battleResult.style.display = "none";
  battleResultArtwork.replaceChildren();
  battleControls.style.display = "grid";
  battleFinished = false;
  playerIsDefending = false;

  const specialUnlocked = selectedBattleMonster.level >= 50;
  specialButton.hidden = !specialUnlocked;
  specialHelp.hidden = !specialUnlocked;
  if (specialUnlocked) {
    const ability = specialAbilities[selectedBattleMonster.familyId];
    specialButton.textContent = "SPECIAL: " + ability.name.toUpperCase();
    specialHelp.textContent = "⭐ " + ability.description + " (once per battle)";
  }

  const enemy = generateBattleOpponent(selectedBattleMonster);
  const playerMaxHP = getMaxHP(selectedBattleMonster);
  const enemyMaxHP = getMaxHP(enemy);
  currentBattle = {
    player: selectedBattleMonster,
    enemy,
    playerMaxHP,
    enemyMaxHP,
    playerHP: playerMaxHP,
    enemyHP: enemyMaxHP,
    playerSignal: 20,
    enemySignal: 0,
    enemyGuard: false,
    specialUsed: false,
    turn: 1
  };

  renderArenaMonster(playerBattleMonster, currentBattle.player);
  renderArenaMonster(enemyBattleMonster, currentBattle.enemy);
  updateBattleHealth();
  updateBattleSignals();
  moveHint.textContent = "Quick Strike builds 20 Signal. Guard builds 30 and halves the next hit.";
  battleLog.textContent = selectedBattleMonster.name + " enters the Signal Arena!";
});

function applyPlayerAttack(damage, action, skipCounterattack = false,
                           bonus = "", charge = 0, breaker = false) {
  if (!currentBattle || battleFinished ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;

  let blockedMessage = "";
  let effective = Math.max(1, Math.floor(damage));
  if (currentBattle.enemyGuard) {
    effective = Math.max(1, Math.ceil(effective * (breaker ? 0.8 : 0.5)));
    currentBattle.enemyGuard = false;
    blockedMessage = breaker
      ? " The Breaker shattered most of the enemy's guard!"
      : " Enemy Guard absorbed part of the hit!";
  }

  const actualDamage = Math.min(currentBattle.enemyHP, effective);
  currentBattle.enemyHP = Math.max(0, currentBattle.enemyHP - actualDamage);
  gainSignal("player", charge);
  updateBattleHealth();
  updateBattleSignals();

  const actionMessage = currentBattle.player.name + " " + action +
    " for " + actualDamage + " damage!" +
    (bonus ? " " + bonus : "") + blockedMessage;

  if (currentBattle.enemyHP <= 0) {
    const canEarnXP = currentBattle.player.level < 100;
    const previousLevel = currentBattle.player.level;
    const previousName = currentBattle.player.name;
    const saved = canEarnXP ? addXP(currentBattle.player, 50) : true;
    renderArenaMonster(playerBattleMonster, currentBattle.player);

    battleLog.textContent = actionMessage + " " +
      currentBattle.enemy.name + " has been defeated!";
    const reward = !canEarnXP
      ? "MAX LEVEL — no additional XP."
      : saved ? "+50 XP earned!" : "50 XP earned, but could not be saved. Export a backup!";
    let progress = "";
    if (canEarnXP && saved && currentBattle.player.level > previousLevel) {
      progress = " LEVEL UP! Now Level " + currentBattle.player.level + "!";
    }
    if (canEarnXP && saved && currentBattle.player.name !== previousName) {
      progress += " " + previousName + " evolved into " + currentBattle.player.name + "!";
    }
    finishBattle(true, currentBattle.player.name + " wins! " + reward + progress);
    return;
  }

  endPlayerTurn(actionMessage, skipCounterattack);
}

attackButton.addEventListener("click", () => {
  if (!currentBattle || battleFinished ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;
  applyPlayerAttack(
    getMoveDamage(currentBattle.player, currentBattle.enemy),
    "attacks", false, "", 20
  );
});

elementalButton.addEventListener("click", () => {
  if (!currentBattle || battleFinished || currentBattle.playerSignal < ELEMENTAL_COST ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;
  currentBattle.playerSignal -= ELEMENTAL_COST;
  const move = elementalMoves[currentBattle.player.familyId];
  const multiplier = elementMultiplier(currentBattle.player.familyId,
    currentBattle.enemy.familyId);
  const note = multiplier > 1 ? "Elemental advantage!" :
    multiplier < 1 ? "Element resisted!" : "";
  applyPlayerAttack(
    getMoveDamage(currentBattle.player, currentBattle.enemy, 1.3, true),
    "uses " + move, false, note
  );
});

breakerButton.addEventListener("click", () => {
  if (!currentBattle || battleFinished || currentBattle.playerSignal < BREAKER_COST ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;
  currentBattle.playerSignal -= BREAKER_COST;
  applyPlayerAttack(
    getMoveDamage(currentBattle.player, currentBattle.enemy, 1.55, false, true),
    "uses RIFT BREAKER", false, "Piercing attack!", 0, true
  );
});

defendButton.addEventListener("click", () => {
  if (!currentBattle || battleFinished ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;
  playerIsDefending = true;
  gainSignal("player", 30);
  endPlayerTurn(currentBattle.player.name + " guards and gains 30 Signal.");
});

specialButton.addEventListener("click", () => {
  if (!currentBattle || battleFinished || currentBattle.specialUsed ||
      currentBattle.player.level < 50 ||
      currentBattle.playerHP <= 0 || currentBattle.enemyHP <= 0) return;

  const player = currentBattle.player;
  const normalDamage = getMoveDamage(player, currentBattle.enemy);

  if (player.familyId === "water" &&
      currentBattle.playerHP >= currentBattle.playerMaxHP) {
    battleLog.textContent = "Your monster is already at full health!";
    return;
  }

  currentBattle.specialUsed = true;
  specialButton.disabled = true;

  switch (player.familyId) {
    case "fire":
      applyPlayerAttack(Math.ceil(normalDamage * 1.7), "uses Inferno Burst");
      break;

    case "water": {
      const before = currentBattle.playerHP;
      currentBattle.playerHP = Math.min(
        currentBattle.playerMaxHP,
        before + Math.ceil(currentBattle.playerMaxHP * 0.35)
      );
      updateBattleHealth();
      const message = player.name + " uses Healing Wave and restores " +
        (currentBattle.playerHP - before) + " HP!";
      enemyAttack(message);
      if (!battleFinished) currentBattle.turn++;
      updateBattleSignals();
      break;
    }

    case "electric":
      applyPlayerAttack(
        Math.ceil(player.attack * 1.2),
        "uses Lightning Surge"
      );
      break;

    case "nature": {
      const before = currentBattle.playerHP;
      currentBattle.playerHP = Math.min(
        currentBattle.playerMaxHP,
        before + Math.ceil(currentBattle.playerMaxHP * 0.2)
      );
      updateBattleHealth();
      playerIsDefending = true;
      const message = player.name + " uses Nature's Guard, restores " +
        (currentBattle.playerHP - before) + " HP and braces for impact!";
      enemyAttack(message);
      if (!battleFinished) currentBattle.turn++;
      updateBattleSignals();
      break;
    }

    case "shadow": {
      const dealt = Math.min(normalDamage, currentBattle.enemyHP);
      const before = currentBattle.playerHP;
      currentBattle.playerHP = Math.min(
        currentBattle.playerMaxHP,
        before + Math.ceil(dealt * 0.5)
      );
      updateBattleHealth();
      const healed = currentBattle.playerHP - before;
      applyPlayerAttack(normalDamage, "uses Soul Drain", false,
        "Restored " + healed + " HP.");
      break;
    }

    case "ice":
      applyPlayerAttack(
        Math.max(1, Math.ceil(normalDamage * 0.9)),
        "uses Frozen Fang", true
      );
      break;
  }
});

battleAgainButton.addEventListener("click", () => {
  currentBattle = null;
  battleFinished = false;
  playerIsDefending = false;
  specialButton.hidden = true;
  specialHelp.hidden = true;
  battleResult.style.display = "none";
  battleArena.style.display = "none";
  battleSetup.style.display = "block";
  renderBattleSelection();
});

document.getElementById("backupCollectionButton")
  .addEventListener("click", async () => {
    if (saveBlocked) {
      alert("Your saved collection cannot be read. An empty backup would be unsafe. Please restore a valid backup.");
      return;
    }
    const backupData = JSON.stringify(collection, null, 2);

    const file = new File(
      [backupData],
      "monster-hunter-backup.json",
      { type: "application/json" }
    );

    if (navigator.share && navigator.canShare &&
        navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({
          files: [file]
        });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = "monster-hunter-backup.json";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 30000);
  });
const restoreInput = document.getElementById("restoreCollectionInput");
const recoverButton = document.getElementById("recoverPreviousButton");

function updateRecoveryAvailability() {
  try {
    recoverButton.disabled =
      localStorage.getItem("monsterCollectionPrevious") === null;
  } catch (error) {
    recoverButton.disabled = true;
  }
}

function parseAndValidateBackup(text) {
  const restored = JSON.parse(text);
  if (!Array.isArray(restored) || restored.length > 10000) {
    throw new Error("Invalid backup format.");
  }
  const valid = restored.every(monster =>
    monster && typeof monster === "object" &&
    families.some(f => f.id === monster.familyId) &&
    typeof monster.barcode === "string" &&
    /^\d{13}$/.test(monster.barcode) &&
    Number.isInteger(monster.level) &&
    monster.level >= 1 && monster.level <= 100 &&
    Number.isInteger(monster.xp) && monster.xp >= 0 &&
    Number.isInteger(monster.attack) && monster.attack > 0 &&
    Number.isInteger(monster.defence) && monster.defence > 0 &&
    Object.prototype.hasOwnProperty.call(rarityXP, monster.rarity)
  );

  if (!valid ||
      new Set(restored.map(monster => monster.barcode)).size !== restored.length) {
    throw new Error("Invalid or duplicate monster data.");
  }
  return restored.map(upgradeOldMonster);
}

document.getElementById("restoreCollectionButton")
  .addEventListener("click", () => {
    restoreInput.value = "";
    restoreInput.click();
  });

restoreInput.addEventListener("change", async () => {
  const file = restoreInput.files[0];
  if (!file) return;

  let restoredCollection;
  try {
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Backup file is too large.");
    }
    restoredCollection = parseAndValidateBackup(await file.text());
  } catch (error) {
    console.error("Backup validation failed:", error);
    alert("Invalid backup file. Your collection has not changed.");
    return;
  }

  if (!confirm(
    "Restore " + restoredCollection.length +
    " monsters? This will replace your current collection."
  )) return;

  try {
    // Preserve the current saved collection before replacing it.
    const previous = localStorage.getItem("monsterCollection");
    localStorage.setItem("monsterCollectionPrevious", previous === null ? "[]" : previous);
    localStorage.setItem("monsterCollection", JSON.stringify(restoredCollection));
  } catch (error) {
    console.error("Could not save restored collection:", error);
    alert("Could not save the restored collection on this device. Your existing collection has not changed.");
    return;
  }

  collection = restoredCollection;
  saveBlocked = false;
  updateScannerButtons();
  showStorageWarning("");
  renderCollection();
  updateRecoveryAvailability();
  alert("Collection restored successfully!");
});

recoverButton.addEventListener("click", () => {
  let recovered;
  try {
    const previous = localStorage.getItem("monsterCollectionPrevious");
    if (previous === null) {
      alert("No previous collection is available to recover.");
      updateRecoveryAvailability();
      return;
    }
    recovered = parseAndValidateBackup(previous);
  } catch (error) {
    console.error("Previous collection recovery failed:", error);
    alert("The previous collection could not be read safely. Your current collection has not changed.");
    return;
  }

  if (!confirm(
    "Recover " + recovered.length +
    " monsters from before your last restore? This replaces your current collection. Back it up first if you want to keep it."
  )) return;

  try {
    // Retain the current save as an additional fallback before recovery.
    const current = localStorage.getItem("monsterCollection");
    localStorage.setItem("monsterCollectionBeforeRecovery", current === null ? "[]" : current);
    localStorage.setItem("monsterCollection", JSON.stringify(recovered));
  } catch (error) {
    console.error("Could not recover previous collection:", error);
    alert("Recovery could not be saved on this device. Your current collection has not changed.");
    return;
  }

  collection = recovered;
  saveBlocked = false;
  updateScannerButtons();
  showStorageWarning("");
  renderCollection();
  updateRecoveryAvailability();
  alert("Previous collection recovered successfully!");
});

updateRecoveryAvailability();
collectionSearch.addEventListener("input", renderCollection);
collectionRarityFilter.addEventListener("change", renderCollection);
collectionSort.addEventListener("change", renderCollection);

startButton.addEventListener("click", startScanner);
stopButton.addEventListener("click", () => stopScanner());
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopScanner(true);
});
window.addEventListener("pagehide", () => stopScanner(true));

function showArtworkPreviewIfRequested() {
  // Developer-only gallery: use ?artworkPreview=1 on the HTTPS development preview.
  // Generates no monsters, XP, or changes to localStorage.
  const query = (window.location && window.location.search) || "";
  if (!/(?:^\?|&)artworkPreview=1(?:&|$)/.test(query)) return;

  const gallery = document.createElement("section");
  gallery.id = "artworkPreviewGallery";
  gallery.className = "artwork-preview-gallery";

  const title = document.createElement("h2");
  title.textContent = "ARTWORK TEST — ALL 18 MONSTER FORMS";
  const help = document.createElement("p");
  help.textContent = "Artwork only. These are previews, not collected monsters. No progress is saved or changed.";

  const grid = document.createElement("div");
  grid.className = "artwork-preview-grid";
  const levels = [1, 10, 25];
  const stages = ["BABY", "TEEN", "ADULT"];
  families.forEach(family => {
    family.forms.forEach((form, index) => {
      const card = document.createElement("div");
      card.className = "artwork-preview-card";

      // Use the actual game renderer, not a separate image implementation.
      card.appendChild(createArtwork(form, true));

      const label = document.createElement("strong");
      label.textContent = form.name;
      const caption = document.createElement("p");
      caption.textContent = family.element + " • " + stages[index] +
        " • Level " + levels[index];

      card.append(label, caption);
      grid.appendChild(card);
    });
  });

  gallery.append(title, help, grid);
  document.getElementById("collectionSection").prepend(gallery);
  window.showSection("collectionSection");
}

updateScannerButtons();
renderCollection();
window.showSection("scannerSection");
showArtworkPreviewIfRequested();
});
