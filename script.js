
document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.getElementById("startButton");
  const stopButton = document.getElementById("stopButton");
  const barcodeNumber = document.getElementById("barcodeNumber");
  const statusText = document.getElementById("status");
  const monsterPanel = document.getElementById("monsterPanel");
  const collectionCount = document.getElementById("collectionCount");
  const collectionList = document.getElementById("collectionList");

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

  const rarityXP = {
    Common: 100,
    Uncommon: 125,
    Rare: 150,
    Epic: 175,
    Legendary: 200
  };

  let scanner = null;
  let discoveredMonster = null;
  let collection = [];

  try {
    collection = JSON.parse(
      localStorage.getItem("monsterCollection")
    ) || [];
  } catch {
    collection = [];
  }

  function getFamily(monster) {
    return families.find(f => f.id === monster.familyId) || families[0];
  }

  function getStage(level) {
    if (level >= 25) return 2;
    if (level >= 10) return 1;
    return 0;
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
      String(monster.element).toLowerCase()
    ) || families[0];

    const upgraded = {
      ...monster,
      familyId: family.id,
      level: Math.min(100, Math.max(1, monster.level || 1)),
      xp: Math.max(0, monster.xp || 0),
      attack: monster.attack || 10 + (monster.power || 10),
      defence: monster.defence || 10 + Math.floor((monster.power || 10) / 2),
      rarity: rarityXP[monster.rarity] ? monster.rarity : "Common",
      barcode: monster.barcode || "Unknown"
    };

    updateMonsterForm(upgraded);
    return upgraded;
  }

  collection = collection.map(upgradeOldMonster);

  function saveCollection() {
    localStorage.setItem(
      "monsterCollection",
      JSON.stringify(collection)
    );
  }

  function addXP(monster, amount) {
    if (monster.level >= 100) return;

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
    saveCollection();
    renderCollection();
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
    collection.forEach(monster => {
      updateMonsterForm(monster);

      const card = document.createElement("div");
      card.className = "monster-card";
card.classList.add("rarity-" + monster.rarity.toLowerCase());
      const art = document.createElement("div");
      art.textContent = monster.emoji;
      art.style.fontSize = "38px";

      const name = document.createElement("strong");
      name.textContent = monster.name;

      const rarity = document.createElement("p");
      rarity.textContent = monster.rarity;

      const level = document.createElement("p");
      level.textContent = `Level ${monster.level} / 100`;
const stage = document.createElement("p");
stage.textContent = monster.level >= 25 ? "ADULT" : monster.level >= 10 ? "TEEN" : "BABY";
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
viewButton.addEventListener("click", () => showMonsterDetails(monster));
      const trainButton = document.createElement("button");
      trainButton.textContent = monster.level >= 100
        ? "MAX LEVEL"
        : "TRAIN (+20 XP)";
      trainButton.disabled = monster.level >= 100;

      trainButton.addEventListener("click", () => {
        addXP(monster, 20);
        statusText.textContent =
          `${monster.name} received 20 XP!`;
      });

      card.append(
       art, name, rarity, level, stage,
progress, xpText, stats, viewButton, trainButton      );

      if (monster.abilityUnlocked) {
        const ability = document.createElement("p");
        ability.textContent = "⭐ SPECIAL ABILITY UNLOCKED";
        card.appendChild(ability);
      }

      collectionList.appendChild(card);
    });

    saveCollection();
  }

  function showDiscovery(monster) {

    function showMonsterDetails(monster) {
  updateMonsterForm(monster);

  monsterPanel.replaceChildren();

  const title = document.createElement("h2");
  title.textContent = monster.name;

  const details = document.createElement("p");
  details.textContent =
    `${monster.element} | ${monster.rarity} | ${getStage(monster.level) === 0 ? "BABY" : getStage(monster.level) === 1 ? "TEEN" : "ADULT"}`;

  const stats = document.createElement("p");
  stats.textContent =
    `Level ${monster.level} | ATK ${monster.attack} | DEF ${monster.defence}`;

  const barcode = document.createElement("p");
  barcode.textContent = `Barcode: ${monster.barcode}`;

  const xp = document.createElement("p");
  xp.textContent = monster.level >= 100
    ? "MAX LEVEL"
    : `${monster.xp} / ${getXPRequired(monster)} XP`;

  const ability = document.createElement("p");
  ability.textContent = monster.abilityUnlocked
    ? "⭐ SPECIAL ABILITY UNLOCKED"
    : "Special ability unlocks at Level 50";

  const art = document.createElement("div");
  art.textContent = monster.emoji;
  art.style.fontSize = "70px";

  monsterPanel.append(title, art, details, stats, barcode, xp, ability);
}
    discoveredMonster = monster;
    barcodeNumber.textContent = monster.barcode;
    monsterPanel.replaceChildren();

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "MONSTER DISCOVERED";

    const art = document.createElement("div");
    art.textContent = monster.emoji;
    art.style.fontSize = "70px";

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
      if (collection.some(item => item.barcode === monster.barcode)) return;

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
    const existing = collection.find(
      monster => monster.barcode === barcode
    );

    if (existing) {
      addXP(existing, 10);

      const heading = document.createElement("h2");
      heading.textContent = existing.name;

      const message = document.createElement("p");
      message.textContent = "Already collected! Your monster received 10 XP.";

      const art = document.createElement("div");
      art.textContent = existing.emoji;
      art.style.fontSize = "70px";

      monsterPanel.replaceChildren(heading, art, message);
      barcodeNumber.textContent = barcode;
      statusText.textContent = `${existing.name} received 10 XP!`;
      return;
    }

    const digits = barcode.split("").map(Number);
    const total = digits.reduce((sum, digit) => sum + digit, 0);
    const family = families[total % families.length];

    const rarity = [
      "Common", "Uncommon", "Rare", "Epic", "Legendary"
    ][digits[0] % 5];

    const monster = {
      barcode,
      familyId: family.id,
      level: 1,
      xp: 0,
      attack: 10 + (total % 15),
      defence: 10 + (digits[1] % 15),
      rarity
    };

    updateMonsterForm(monster);
    showDiscovery(monster);
    statusText.textContent = "New monster discovered!";
  }

  async function startScanner() {
    try {
      if (scanner) return;

      if (typeof Html5Qrcode === "undefined") {
        statusText.textContent = "Scanner library failed to load.";
        return;
      }

      scanner = new Html5Qrcode("reader", {
        formatsToSupport: [Html5QrcodeSupportedFormats.EAN_13]
      });

      statusText.textContent = "Starting camera...";

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 280, height: 140 } },
        async decodedText => {
          if (/^\d{13}$/.test(decodedText)) {
            await stopScanner(true);
            discoverMonster(decodedText);
          }
        },
        () => {}
      );

      statusText.textContent = "Camera ready! Scan a barcode.";
    } catch (error) {
      statusText.textContent = "Camera error: " + error.message;
      scanner = null;
    }
  }

  async function stopScanner(silent = false) {
    if (!scanner) return;

    const activeScanner = scanner;
    scanner = null;

    try {
      await activeScanner.stop();
      await activeScanner.clear();
    } catch (error) {
      console.log(error);
    }

    if (!silent) {
      statusText.textContent = "Scanner stopped.";
    }
  }

  startButton.addEventListener("click", startScanner);
  stopButton.addEventListener("click", () => stopScanner());

  renderCollection();
});
