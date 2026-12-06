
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

  let scanner = null;
  let discoveredMonster = null;
  let collection = [];

  try {
    collection = JSON.parse(localStorage.getItem("monsterCollection")) || [];
  } catch {
    collection = [];
  }

  function getFamily(monster) {
    return families.find(family =>
      family.id === monster.familyId
    ) || families[0];
  }

  function getForm(monster) {
    const family = getFamily(monster);
    const stage = monster.level >= 25 ? 2 : monster.level >= 10 ? 1 : 0;
    return family.forms[stage];
  }

  function upgradeOldMonster(monster) {
    const family = families.find(f =>
      f.forms.some(form => form.name === monster.name)
    ) || families.find(f =>
      f.element.toLowerCase() === String(monster.element).toLowerCase()
    ) || families[0];

    const oldName = monster.name;
    const oldFormFamily = families.find(f =>
      f.forms.some(form => form.name === oldName)
    );

    return {
      ...monster,
      familyId: monster.familyId || family.id,
      level: monster.level || 1,
      xp: monster.xp || 0,
      attack: monster.attack || 10 + (monster.power || 10),
      defence: monster.defence || 10 + Math.floor((monster.power || 10) / 2),
      abilityUnlocked: monster.level >= 50 || false,
      rarity: monster.rarity || "Common",
      barcode: monster.barcode || "Unknown",
      emoji: oldFormFamily ? oldFormFamily.forms[0].emoji : monster.emoji || "👾"
    };
  }

  collection = collection.map(upgradeOldMonster);
  localStorage.setItem("monsterCollection", JSON.stringify(collection));

  function saveCollection() {
    localStorage.setItem("monsterCollection", JSON.stringify(collection));
  }

  function updateMonsterForm(monster) {
    const form = getForm(monster);
    monster.name = form.name;
    monster.emoji = form.emoji;
    monster.element = getFamily(monster).element;
    monster.power = monster.attack + monster.defence;
    monster.abilityUnlocked = monster.level >= 50;
  }

  function renderCollection() {
    collectionCount.textContent = collection.length;
    collectionList.replaceChildren();

    collection.forEach(monster => {
      updateMonsterForm(monster);

      const card = document.createElement("div");
      card.className = "monster-card";

      const art = document.createElement("div");
      art.textContent = monster.emoji;
      art.style.fontSize = "38px";

      const name = document.createElement("strong");
      name.textContent = monster.name;

      const details = document.createElement("p");
      details.textContent =
        `Level ${monster.level} | ${monster.rarity}`;

      const stats = document.createElement("p");
      stats.textContent =
        `ATK ${monster.attack} | DEF ${monster.defence}`;

      card.append(art, name, details, stats);
      collectionList.appendChild(card);
    });

    saveCollection();
  }

  function discoverMonster(barcode) {
    const digits = barcode.split("").map(Number);
    const total = digits.reduce((sum, digit) => sum + digit, 0);
    const family = families[total % families.length];

    const rarity = ["Common", "Uncommon", "Rare", "Epic", "Legendary"][
      digits[0] % 5
    ];

    const monster = {
      barcode,
      familyId: family.id,
      level: 1,
      xp: 0,
      attack: 10 + (total % 15),
      defence: 10 + (digits[1] % 15),
      rarity,
      abilityUnlocked: false
    };

    updateMonsterForm(monster);
    discoveredMonster = monster;

    barcodeNumber.textContent = barcode;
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
      `${monster.element} | ${rarity} | Level 1`;

    const stats = document.createElement("p");
    stats.textContent =
      `Attack ${monster.attack} | Defence ${monster.defence}`;

    const collectButton = document.createElement("button");
    collectButton.textContent = "COLLECT MONSTER";

    if (collection.some(item => item.barcode === barcode)) {
      collectButton.textContent = "ALREADY COLLECTED";
      collectButton.disabled = true;
    }

    collectButton.addEventListener("click", () => {
      if (collection.some(item => item.barcode === barcode)) return;

      collection.push(discoveredMonster);
      saveCollection();
      renderCollection();

      collectButton.textContent = "MONSTER COLLECTED!";
      collectButton.disabled = true;
    });

    monsterPanel.append(
      eyebrow, art, heading, details, stats, collectButton
    );

    statusText.textContent = "Monster successfully discovered!";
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
