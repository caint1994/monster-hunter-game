
document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.getElementById("startButton");
  const stopButton = document.getElementById("stopButton");
  const barcodeNumber = document.getElementById("barcodeNumber");
  const statusText = document.getElementById("status");
  const monsterPanel = document.getElementById("monsterPanel");
  const collectionCount = document.getElementById("collectionCount");
  const collectionList = document.getElementById("collectionList");

  const monsters = [
    { name: "Emberfang", element: "Fire", emoji: "🔥" },
    { name: "Tideclaw", element: "Water", emoji: "🌊" },
    { name: "Voltbit", element: "Electric", emoji: "⚡" },
    { name: "Mossback", element: "Nature", emoji: "🌿" },
    { name: "Shadowmote", element: "Shadow", emoji: "🌑" },
    { name: "Frosthorn", element: "Ice", emoji: "❄️" }
  ];

  let scanner = null;
  let discoveredMonster = null;
  let collection = [];

  try {
    collection = JSON.parse(localStorage.getItem("monsterCollection")) || [];
  } catch {
    collection = [];
  }

  function saveCollection() {
    localStorage.setItem("monsterCollection", JSON.stringify(collection));
  }

  function renderCollection() {
    collectionCount.textContent = collection.length;
    collectionList.replaceChildren();

    collection.forEach((monster) => {
      const card = document.createElement("div");
      card.className = "monster-card";

      const art = document.createElement("div");
      art.className = "monster-art";
      art.textContent = monster.emoji;
      art.style.fontSize = "36px";

      const name = document.createElement("strong");
      name.textContent = monster.name;

      const details = document.createElement("p");
      details.textContent = `${monster.element} | ${monster.rarity} | Power ${monster.power}`;

      card.append(art, name, details);
      collectionList.appendChild(card);
    });
  }

  function discoverMonster(barcode) {
    const digits = barcode.split("").map(Number);
    const total = digits.reduce((sum, digit) => sum + digit, 0);

    const monster = monsters[total % monsters.length];
    const rarity = ["Common", "Uncommon", "Rare", "Epic", "Legendary"][
      digits[0] % 5
    ];
    const power = 10 + (total % 91);

    discoveredMonster = {
      barcode,
      name: monster.name,
      element: monster.element,
      emoji: monster.emoji,
      rarity,
      power
    };

    barcodeNumber.textContent = barcode;
    monsterPanel.replaceChildren();

    const eyebrow = document.createElement("p");
    eyebrow.className = "eyebrow";
    eyebrow.textContent = "MONSTER DISCOVERED";

    const art = document.createElement("div");
    art.className = "monster-art";
    art.textContent = monster.emoji;
    art.style.fontSize = "70px";

    const heading = document.createElement("h2");
    heading.textContent = monster.name;

    const details = document.createElement("p");
    details.textContent =
      `${monster.element} | ${rarity} | Power ${power}`;

    const collectButton = document.createElement("button");
    collectButton.className = "collect-button";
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

    monsterPanel.append(eyebrow, art, heading, details, collectButton);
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
        async (decodedText) => {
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
