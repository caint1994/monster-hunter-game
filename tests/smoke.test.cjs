"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

const script = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
const barcode = "5901234123457";
const monster = {
  barcode, familyId: "fire", level: 9, xp: 4,
  attack: 26, defence: 18, rarity: "Common"
};

function createGame(saved = JSON.stringify([monster]), search = "", random = null) {
  const storage = new Map();
  if (saved !== null) storage.set("monsterCollection", saved);
  const writes = [];
  const messages = [];
  const scanners = [];
  const shares = [];
  const elements = new Map();

  class Element {
    constructor(id = "") {
      this.id = id;
      this.style = {};
      this.children = [];
      this.listeners = {};
      this.textContent = "";
      this.hidden = true;
      this.disabled = false;
      this.value = "";
      this.files = [];
      this.classList = { add() {}, remove() {} };
    }
    addEventListener(type, callback) {
      (this.listeners[type] ||= []).push(callback);
    }
    async click() {
      for (const callback of this.listeners.click || []) {
        await callback();
      }
    }
    append(...children) { this.children.push(...children); }
    prepend(...children) { this.children.unshift(...children); }
    appendChild(child) { this.children.push(child); return child; }
    replaceChildren(...children) { this.children = children; }
    remove() {}
    replaceWith() {}
    scrollIntoView() {}
  }

  const el = id => {
    if (!elements.has(id)) elements.set(id, new Element(id));
    return elements.get(id);
  };
  const doc = {
    hidden: false,
    listeners: {},
    body: new Element("body"),
    getElementById: el,
    createElement: tag => new Element(tag),
    querySelector: selector => el(selector),
    querySelectorAll: () => [],
    addEventListener(type, callback) {
      (this.listeners[type] ||= []).push(callback);
    }
  };
  const browserWindow = {
    location: { search },
    listeners: {},
    addEventListener(type, callback) {
      (this.listeners[type] ||= []).push(callback);
    }
  };
  const localStorage = {
    failWrites: false,
    getItem(key) { return storage.has(key) ? storage.get(key) : null; },
    setItem(key, value) {
      if (this.failWrites) throw new Error("Storage unavailable");
      storage.set(key, String(value));
      writes.push(key);
    }
  };
  class BackupFile {
    constructor(parts, name, options) {
      this.data = parts.join("");
      this.name = name;
      this.size = this.data.length;
      this.type = options.type;
    }
  }
  class Scanner {
    constructor() { scanners.push(this); }
    async start(_camera, _options, callback) {
      this.callback = callback;
      this.started = true;
    }
    async stop() { this.stopped = true; }
    async clear() { this.cleared = true; }
  }
  const mock = {
    document: doc,
    window: browserWindow,
    localStorage,
    Math: Object.assign(Object.create(Math), {
      random: typeof random === "function" ? random : Math.random
    }),
    navigator: {
      canShare: () => true,
      async share(value) { shares.push(value); }
    },
    File: BackupFile,
    URL: { createObjectURL: () => "/blob", revokeObjectURL() {} },
    Html5Qrcode: Scanner,
    Html5QrcodeSupportedFormats: { EAN_13: 1 },
    alert: message => messages.push(String(message)),
    confirm: () => true,
    console: { error() {}, warn() {}, log() {} },
    setTimeout() {}
  };

  vm.runInNewContext(script, mock, { filename: "script.js" });
  for (const callback of doc.listeners.DOMContentLoaded || []) callback();
  const restore = async data => {
    el("restoreCollectionInput").files = [{
      size: JSON.stringify(data).length,
      text: async () => JSON.stringify(data)
    }];
    for (const callback of el("restoreCollectionInput").listeners.change || []) {
      await callback();
    }
  };
  return {
    el, doc, browserWindow, localStorage, storage, writes,
    messages, scanners, shares, restore
  };
}

test("loads existing monsters without rewriting storage", () => {
  const app = createGame();
  assert.equal(app.el("collectionCount").textContent, 1);
  assert.equal(app.writes.length, 0);
  assert.equal(app.storage.get("monsterCollection"), JSON.stringify([monster]));
});

test("backup uses the share feature and includes saved monsters", async () => {
  const app = createGame();
  await app.el("backupCollectionButton").click();
  assert.equal(app.shares.length, 1);
  const file = app.shares[0].files[0];
  assert.equal(file.name, "monster-hunter-backup.json");
  assert.equal(JSON.parse(file.data)[0].barcode, barcode);
});

test("unreadable saved data is preserved rather than erased", async () => {
  const app = createGame("{broken");
  assert.equal(app.el("collectionCount").textContent, 0);
  assert.equal(app.el("storageWarning").hidden, false);
  assert.equal(app.storage.get("monsterCollection"), "{broken");
  assert.equal(app.writes.length, 0);
  await app.el("backupCollectionButton").click();
  assert.match(app.messages.at(-1), /cannot be read/i);
  await app.el("startButton").click();
  assert.equal(app.scanners.length, 0);
});

test("valid restore preserves previous raw data even if it is damaged", async () => {
  const app = createGame("{broken");
  const restored = { ...monster, level: 12, xp: 19 };
  await app.restore([restored]);
  assert.equal(app.storage.get("monsterCollectionPrevious"), "{broken");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 19);
  assert.equal(app.el("storageWarning").hidden, true);
  assert.equal(app.el("collectionCount").textContent, 1);
  assert.match(app.messages.at(-1), /restored successfully/i);
});

test("duplicate and invalid barcodes are rejected before restoration", async () => {
  const app = createGame();
  const before = app.storage.get("monsterCollection");
  await app.restore([{ ...monster }, { ...monster }]);
  assert.equal(app.storage.get("monsterCollection"), before);
  assert.match(app.messages.at(-1), /Invalid backup/i);
  await app.restore([{ ...monster, barcode: "INVALID" }]);
  assert.equal(app.storage.get("monsterCollection"), before);
});

test("restoration storage failure does not discard existing collection", async () => {
  const app = createGame();
  const before = app.storage.get("monsterCollection");
  app.localStorage.failWrites = true;
  await app.restore([{ ...monster, level: 15 }]);
  assert.equal(app.storage.get("monsterCollection"), before);
  assert.match(app.messages.at(-1), /Could not save/i);
});

test("view details works from the collection tab", async () => {
  const app = createGame();
  app.browserWindow.showSection("collectionSection");
  assert.equal(app.el("monsterPanel").style.display, "none");
  const card = app.el("collectionList").children[0];
  const button = card.children.find(item => item.textContent === "VIEW DETAILS");
  await button.click();
  assert.equal(app.el("monsterPanel").style.display, "block");
  const close = app.el("monsterPanel").children.find(item => item.textContent === "CLOSE DETAILS");
  await close.click();
  assert.equal(app.el("monsterPanel").style.display, "none");
});

test("a barcode scan awards duplicate XP only once", async () => {
  const app = createGame();
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  const scanner = app.scanners[0];
  await scanner.callback(barcode);
  await scanner.callback(barcode);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 14);
  assert.equal(scanner.stopped, true);
  assert.equal(scanner.cleared, true);
});

test("navigating away stops camera and ignores a late barcode", async () => {
  const app = createGame();
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  const scanner = app.scanners[0];
  app.browserWindow.showSection("collectionSection");
  await scanner.callback(barcode);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 4);
  assert.equal(scanner.stopped, true);
});

test("victory awards XP once and new battles reset health colours", async () => {
  const fighter = { ...monster, attack: 200, defence: 60 };
  const app = createGame(JSON.stringify([fighter]));
  app.browserWindow.showSection("battleSection");
  let select = app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER");
  await select.click();
  await app.el("startBattleButton").click();
  await app.el("attackButton").click();
  await app.el("attackButton").click();
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 54);
  app.browserWindow.showSection("battleSection");
  select = app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER");
  await select.click();
  await app.el("startBattleButton").click();
  assert.equal(app.el("playerHealthBar").style.background, "#22c55e");
  assert.equal(app.el("enemyHealthBar").style.background, "#22c55e");
});

test("victory shows result panel, disables controls and allows another battle", async () => {
  const fighter = { ...monster, attack: 200, defence: 60 };
  const app = createGame(JSON.stringify([fighter]));
  app.browserWindow.showSection("battleSection");
  const select = app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER");
  await select.click();
  await app.el("startBattleButton").click();
  await app.el("attackButton").click();

  assert.equal(app.el("battleResult").style.display, "block");
  assert.match(app.el("battleResultTitle").textContent, /VICTORY/);
  assert.match(app.el("battleResultMessage").textContent, /\+50 XP/);
  assert.equal(app.el("battleControls").style.display, "none");
  assert.equal(app.el("attackButton").disabled, true);
  assert.equal(app.el("defendButton").disabled, true);

  await app.el("battleAgainButton").click();
  assert.equal(app.el("battleSetup").style.display, "block");
  assert.equal(app.el("battleArena").style.display, "none");
  assert.equal(app.el("startBattleButton").disabled, true);
});

test("defeat shows result and does not award XP", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  const select = app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER");
  await select.click();
  await app.el("startBattleButton").click();
  for (let i = 0; i < 200; i++) await app.el("defendButton").click();

  assert.equal(app.el("battleResult").style.display, "block");
  assert.equal(app.el("battleResultTitle").textContent, "BATTLE LOST");
  assert.equal(app.el("battleControls").style.display, "none");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 4);
});

test("battle log displays player attack and opponent counterattack", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  const select = app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER");
  await select.click();
  await app.el("startBattleButton").click();
  await app.el("attackButton").click();
  assert.equal((app.el("battleLog").textContent.match(/attacks for/g) || []).length, 2);
});

test("maximum-level monster can win without receiving extra XP", async () => {
  const fighter = { ...monster, level: 100, xp: 0, attack: 200, defence: 60 };
  const app = createGame(JSON.stringify([fighter]));
  app.browserWindow.showSection("battleSection");
  const select = app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER");
  await select.click();
  await app.el("startBattleButton").click();
  for (let i = 0; i < 5 && app.el("battleResult").style.display !== "block"; i++) {
    await app.el("attackButton").click();
  }
  assert.match(app.el("battleResultMessage").textContent, /MAX LEVEL/);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 0);
});

test("max battle HP scales with level and rarity", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  const select = app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER");
  await select.click();
  await app.el("startBattleButton").click();
  assert.equal(app.el("playerHealthText").textContent, "116 / 116 HP");
  assert.equal(app.el("playerHealthBar").style.width, "100%");

  const high = { ...monster, level: 100, rarity: "Legendary" };
  const second = createGame(JSON.stringify([high]));
  second.browserWindow.showSection("battleSection");
  const selectSecond = second.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER");
  await selectSecond.click();
  await second.el("startBattleButton").click();
  assert.equal(second.el("playerHealthText").textContent, "328 / 328 HP");
});

test("duplicate scan at max level does not claim an XP reward", async () => {
  const high = { ...monster, level: 100, xp: 0 };
  const app = createGame(JSON.stringify([high]));
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  await app.scanners[0].callback(barcode);
  assert.match(app.el("status").textContent, /MAX LEVEL/);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 0);
});

test("an uncollected barcode produces the same monster rarity on repeat scans", async () => {
  const app = createGame("[]");
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  await app.scanners[0].callback(barcode);
  const firstDetails = app.el("monsterPanel").children
    .find(item => typeof item.textContent === "string" && item.textContent.includes("Level 1"))
    .textContent;
  await app.el("startButton").click();
  await app.scanners[1].callback(barcode);
  const secondDetails = app.el("monsterPanel").children
    .find(item => typeof item.textContent === "string" && item.textContent.includes("Level 1"))
    .textContent;
  assert.equal(firstDetails, secondDetails);
});

test("artwork mapping follows existing evolution names", () => {
  const baby = createGame(JSON.stringify([{ ...monster, level: 1 }]));
  const babyArt = baby.el("collectionList").children[0].children[0].children[0];
  assert.equal(babyArt.src, "emberfang.png");

  const teen = createGame(JSON.stringify([{ ...monster, level: 12 }]));
  const teenArt = teen.el("collectionList").children[0].children[0].children[0];
  assert.equal(teenArt.src, "Blazetail.png.png");

  const adult = createGame(JSON.stringify([{ ...monster, level: 25 }]));
  const adultCrop = adult.el("collectionList").children[0].children[0].children[0];
  assert.equal(adultCrop.className, "monster-sprite-crop");
  const adultArt = adultCrop.children[0];
  assert.equal(adultArt.src, "artwork/monster-sprite.avif");
  assert.equal(adultArt.style.left, "0%");
  assert.equal(adultArt.style.top, "0%");
});

test("Shadow and Ice baby forms use their new artwork sheet", () => {
  for (const [familyId, name, offset] of [
    ["shadow", "Shadowmote", 0], ["ice", "Frosthorn", 3]
  ]) {
    const app = createGame(JSON.stringify([{ ...monster, familyId }]));
    const crop = app.el("collectionList").children[0].children[0].children[0];
    assert.equal(crop.className, "monster-sprite-crop");
    assert.equal(crop.children[0].src, "artwork/shadow-ice-sprite.avif");
    assert.equal(crop.children[0].alt, name);
    assert.equal(crop.children[0].style.width, "300%");
    assert.equal(crop.children[0].style.top, (-100 * Math.floor(offset / 3)) + "%");
  }
});

test("navigation markup includes all three labelled tabs", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const section of ["scannerSection", "collectionSection", "battleSection"]) {
    assert.match(html, new RegExp('data-section="' + section + '"'));
  }
});

test("special ability unlocks at level 50, never before", async () => {
  const low = createGame(JSON.stringify([{ ...monster, level: 49 }]));
  low.browserWindow.showSection("battleSection");
  await low.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await low.el("startBattleButton").click();
  assert.equal(low.el("specialButton").hidden, true);

  const high = createGame(JSON.stringify([{ ...monster, level: 50 }]));
  high.browserWindow.showSection("battleSection");
  await high.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await high.el("startBattleButton").click();
  assert.equal(high.el("specialButton").hidden, false);
  assert.equal(high.el("specialButton").disabled, false);
  assert.match(high.el("specialButton").textContent, /INFERNO BURST/);
});

test("fire special attack can win and awards XP exactly once", async () => {
  const high = { ...monster, level: 50, attack: 200, defence: 60 };
  const app = createGame(JSON.stringify([high]));
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();
  await app.el("specialButton").click();

  assert.match(app.el("battleLog").textContent, /Inferno Burst/);
  assert.equal(app.el("battleResult").style.display, "block");
  assert.equal(app.el("specialButton").disabled, true);
  await app.el("specialButton").click();
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 54);
});

test("water special cannot be wasted at full health", async () => {
  const water = { ...monster, familyId: "water", level: 50, attack: 35, defence: 20 };
  const app = createGame(JSON.stringify([water]));
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();
  await app.el("specialButton").click();
  assert.match(app.el("battleLog").textContent, /already at full health/);
  assert.equal(app.el("specialButton").disabled, false);

  await app.el("defendButton").click();
  await app.el("specialButton").click();
  assert.equal(app.el("specialButton").disabled, true);
  assert.match(app.el("battleLog").textContent, /Healing Wave/);
});

test("ice ability skips the enemy counterattack once", async () => {
  const ice = { ...monster, familyId: "ice", level: 50, attack: 42, defence: 30 };
  const app = createGame(JSON.stringify([ice]));
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();
  const beforeHP = app.el("playerHealthText").textContent;
  await app.el("specialButton").click();
  assert.equal(app.el("playerHealthText").textContent, beforeHP);
  assert.match(app.el("battleLog").textContent, /frozen and misses a turn/);
  assert.equal(app.el("specialButton").disabled, true);
});

test("remaining elemental abilities all activate only once", async () => {
  const abilities = [
    ["electric", /Lightning Surge/],
    ["nature", /Nature's Guard/],
    ["shadow", /Soul Drain/]
  ];
  for (const [familyId, phrase] of abilities) {
    const fighter = { ...monster, familyId, level: 50, attack: 45, defence: 28 };
    const app = createGame(JSON.stringify([fighter]));
    app.browserWindow.showSection("battleSection");
    await app.el("battleMonsterSelect").children[0].children
      .find(item => item.textContent === "SELECT MONSTER").click();
    await app.el("startBattleButton").click();
    await app.el("specialButton").click();
    assert.match(app.el("battleLog").textContent, phrase);
    assert.equal(app.el("specialButton").disabled, true);
    const sameLog = app.el("battleLog").textContent;
    await app.el("specialButton").click();
    assert.equal(app.el("battleLog").textContent, sameLog);
  }
});

test("special moves reset after selecting another monster for battle", async () => {
  const fighter = { ...monster, level: 50, attack: 80, defence: 30 };
  const app = createGame(JSON.stringify([fighter]));
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();
  await app.el("specialButton").click();
  assert.equal(app.el("specialButton").disabled, true);
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();
  assert.equal(app.el("specialButton").disabled, false);
});

test("previous collection recovery is unavailable until a restore", async () => {
  const app = createGame();
  assert.equal(app.el("recoverPreviousButton").disabled, true);
  await app.restore([{ ...monster, level: 12, xp: 19 }]);
  assert.equal(app.el("recoverPreviousButton").disabled, false);
});

test("recover previous collection after importing a new collection", async () => {
  const app = createGame();
  const original = app.storage.get("monsterCollection");
  const later = { ...monster, level: 15, xp: 28 };

  await app.restore([later]);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].level, 15);

  await app.el("recoverPreviousButton").click();
  const recovered = JSON.parse(app.storage.get("monsterCollection"));
  assert.equal(recovered[0].level, 9);
  assert.equal(recovered[0].xp, 4);
  assert.equal(app.storage.get("monsterCollectionPrevious"), original);
  assert.equal(JSON.parse(app.storage.get("monsterCollectionBeforeRecovery"))[0].xp, 28);
  assert.match(app.messages.at(-1), /Previous collection recovered successfully/);
});

test("recover previous rejects corrupted data without replacing the active collection", async () => {
  const app = createGame();
  const before = app.storage.get("monsterCollection");
  app.storage.set("monsterCollectionPrevious", "{invalid");
  await app.el("recoverPreviousButton").click();
  assert.equal(app.storage.get("monsterCollection"), before);
  assert.match(app.messages.at(-1), /could not be read safely/);
});

test("recover previous cannot overwrite progress if storage is unavailable", async () => {
  const app = createGame();
  await app.restore([{ ...monster, level: 17, xp: 21 }]);
  const before = app.storage.get("monsterCollection");
  app.localStorage.failWrites = true;
  await app.el("recoverPreviousButton").click();
  assert.equal(app.storage.get("monsterCollection"), before);
  assert.match(app.messages.at(-1), /Recovery could not be saved/);
});

test("recovery control is present in collection markup", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="recoverPreviousButton"/);
});

test("artwork animations respect reduced-motion preferences", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");
  assert.match(css, /@keyframes creature-idle/);
  assert.match(css, /@keyframes victory-appear/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(css, /\.battle-monster \.monster-art-frame/);
});

test("every JavaScript DOM ID has a matching HTML element", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const js = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
  const ids = [...js.matchAll(/document\.getElementById\(\s*"([^"]+)"\s*\)/g)]
    .map(match => match[1]);
  assert.ok(ids.length >= 25, "Expected to inspect all DOM control IDs");
  for (const id of ids) {
    assert.ok(html.includes('id="' + id + '"'), "Missing HTML id: " + id);
  }
});

test("all configured monster artwork filenames exist with exact case", () => {
  const js = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
  const config = js.match(/const artworkFiles = \{([\s\S]*?)\};/);
  assert.ok(config, "Artwork file map was not found");
  const filenames = [...config[1].matchAll(/^\s*\w+:\s*"([^"]+)"/gm)]
    .map(match => match[1]);
  assert.equal(filenames.length, 2, "Original Emberfang and Blazetail art should be retained");
  for (const filename of filenames) {
    assert.ok(fs.existsSync(path.join(__dirname, "..", filename)),
      "Configured artwork file is missing: " + filename);
  }
  assert.ok(
    fs.existsSync(path.join(__dirname, "..", "artwork", "monster-sprite.avif")),
    "Upload artwork/monster-sprite.avif to the development branch before release"
  );
});


test("collection search matches name, element and barcode without changing saved data", () => {
  const other = {
    ...monster, barcode: "4006381333931", familyId: "water",
    rarity: "Rare", level: 28
  };
  const app = createGame(JSON.stringify([monster, other]));
  const before = app.storage.get("monsterCollection");

  assert.equal(app.el("collectionList").children.length, 2);
  const search = app.el("collectionSearch");
  search.value = "abyss";
  for (const fn of search.listeners.input) fn();
  assert.equal(app.el("collectionList").children.length, 1);
  assert.equal(app.el("collectionList").children[0].children[1].textContent, "Abyssalord");
  assert.equal(app.el("collectionMatchCount").textContent, "Showing 1 of 2 monsters");

  search.value = "water";
  for (const fn of search.listeners.input) fn();
  assert.equal(app.el("collectionList").children.length, 1);

  search.value = "4006381333931";
  for (const fn of search.listeners.input) fn();
  assert.equal(app.el("collectionList").children.length, 1);

  search.value = "";
  for (const fn of search.listeners.input) fn();
  assert.equal(app.el("collectionList").children.length, 2);
  assert.equal(app.storage.get("monsterCollection"), before);
  assert.equal(app.writes.length, 0);
});

test("collection rarity filter and sorting do not change the saved monster order", () => {
  const rare = { ...monster, barcode: "4006381333931", familyId: "water", rarity: "Rare", level: 25 };
  const legendary = { ...monster, barcode: "5012345678900", familyId: "electric", rarity: "Legendary", level: 3 };
  const app = createGame(JSON.stringify([monster, rare, legendary]));
  const before = app.storage.get("monsterCollection");

  const filter = app.el("collectionRarityFilter");
  filter.value = "Legendary";
  for (const fn of filter.listeners.change) fn();
  assert.equal(app.el("collectionList").children.length, 1);
  assert.equal(app.el("collectionList").children[0].children[1].textContent, "Voltbit");
  assert.equal(app.el("collectionCount").textContent, 3);

  filter.value = "all";
  for (const fn of filter.listeners.change) fn();
  const sort = app.el("collectionSort");
  sort.value = "level";
  for (const fn of sort.listeners.change) fn();
  assert.equal(app.el("collectionList").children[0].children[1].textContent, "Abyssalord");
  sort.value = "rarity";
  for (const fn of sort.listeners.change) fn();
  assert.equal(app.el("collectionList").children[0].children[1].textContent, "Voltbit");
  sort.value = "recent";
  for (const fn of sort.listeners.change) fn();
  assert.equal(app.el("collectionList").children[0].children[1].textContent, "Voltbit");
  assert.equal(app.storage.get("monsterCollection"), before);
  assert.equal(app.writes.length, 0);
});

test("search empty state keeps the saved collection intact", () => {
  const app = createGame();
  const search = app.el("collectionSearch");
  search.value = "nothing-will-match";
  for (const fn of search.listeners.input) fn();
  assert.equal(app.el("collectionList").children.length, 1);
  assert.equal(app.el("collectionList").children[0].className, "collection-empty-state");
  assert.match(app.el("collectionList").children[0].textContent, /No monsters match/);
  assert.equal(app.el("collectionCount").textContent, 1);
  assert.equal(app.writes.length, 0);
});

test("new collection search controls exist in HTML", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const id of ["collectionSearch", "collectionRarityFilter", "collectionSort", "collectionMatchCount"]) {
    assert.ok(html.includes('id="' + id + '"'), "Missing collection control: " + id);
  }
});


test("scanner buttons show correct idle, running and stopped states", async () => {
  const app = createGame();
  assert.equal(app.el("startButton").disabled, false);
  assert.equal(app.el("stopButton").disabled, true);

  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  assert.equal(app.el("startButton").disabled, true);
  assert.equal(app.el("stopButton").disabled, false);

  await app.el("stopButton").click();
  assert.equal(app.el("startButton").disabled, false);
  assert.equal(app.el("stopButton").disabled, true);
  assert.equal(app.scanners[0].cleared, true);
});

test("scanner ignores barcodes with invalid EAN-13 checksums", async () => {
  const app = createGame();
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  const scanner = app.scanners[0];

  await scanner.callback("5901234123458");
  assert.equal(app.writes.length, 0);
  assert.equal(scanner.stopped, undefined);
  assert.equal(app.el("startButton").disabled, true);

  await scanner.callback(barcode);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 14);
  assert.equal(scanner.stopped, true);
});

test("restoring an unreadable save enables scanning again", async () => {
  const app = createGame("{corrupted");
  assert.equal(app.el("startButton").disabled, true);
  await app.restore([monster]);
  assert.equal(app.el("startButton").disabled, false);
  assert.equal(app.el("stopButton").disabled, true);
});

test("scanner markup explains camera access and announces status", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="status" role="status" aria-live="polite"/);
  assert.match(html, /id="stopButton" class="secondary" disabled/);
  assert.match(html, /Hold it steady and allow camera access/);
});


test("training announces level-up and evolution on the collection screen", async () => {
  const nearEvolution = { ...monster, level: 9, xp: 170 };
  const app = createGame(JSON.stringify([nearEvolution]));
  app.browserWindow.showSection("collectionSection");
  const train = app.el("collectionList").children[0].children
    .find(el => el.textContent === "TRAIN (+20 XP)");
  await train.click();

  assert.match(app.el("collectionNotice").textContent, /\+20 XP/);
  assert.match(app.el("collectionNotice").textContent, /LEVEL UP! Now Level 10/);
  assert.match(app.el("collectionNotice").textContent, /Emberfang evolved into Blazetail/);
  assert.equal(app.el("collectionNotice").hidden, false);
  const updated = JSON.parse(app.storage.get("monsterCollection"))[0];
  assert.equal(updated.level, 10);
  assert.equal(updated.xp, 10);
});

test("regular training announces XP without incorrectly claiming evolution", async () => {
  const app = createGame();
  app.browserWindow.showSection("collectionSection");
  const train = app.el("collectionList").children[0].children
    .find(el => el.textContent === "TRAIN (+20 XP)");
  await train.click();
  assert.match(app.el("collectionNotice").textContent, /\+20 XP/);
  assert.doesNotMatch(app.el("collectionNotice").textContent, /evolved/);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 24);
});

test("battle victory reports level-up and evolution after gaining XP", async () => {
  const fighter = { ...monster, level: 9, xp: 170, attack: 200, defence: 60 };
  const app = createGame(JSON.stringify([fighter]));
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(el => el.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();
  await app.el("attackButton").click();

  assert.match(app.el("battleResultMessage").textContent, /LEVEL UP! Now Level 10/);
  assert.match(app.el("battleResultMessage").textContent, /Emberfang evolved into Blazetail/);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].level, 10);
});

test("training warns visibly when local storage is unavailable", async () => {
  const app = createGame();
  app.browserWindow.showSection("collectionSection");
  app.localStorage.failWrites = true;
  await app.el("collectionList").children[0].children
    .find(el => el.textContent === "TRAIN (+20 XP)").click();
  assert.match(app.el("collectionNotice").textContent, /could not be saved/);
  assert.equal(app.el("collectionNotice").hidden, false);
  assert.equal(app.el("storageWarning").hidden, false);
});

test("collection progress announcement is accessible", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(html, /id="collectionNotice" class="collection-notice" role="status" aria-live="polite" hidden/);
});

test("ten new monster forms use the correct sheet cell and descriptive alt text", () => {
  const forms = [
    ["fire", 25, "Infernodrake", 0],
    ["water", 1, "Tideclaw", 1],
    ["water", 10, "Riptalon", 2],
    ["water", 25, "Abyssalord", 3],
    ["electric", 1, "Voltbit", 4],
    ["electric", 10, "Sparkstrike", 5],
    ["electric", 25, "Thundermaw", 6],
    ["nature", 1, "Mossback", 7],
    ["nature", 10, "Thornhorn", 8],
    ["nature", 25, "Elderbloom", 9]
  ];

  for (const [familyId, level, expectedName, position] of forms) {
    const app = createGame(JSON.stringify([{ ...monster, familyId, level }]));
    const crop = app.el("collectionList").children[0].children[0].children[0];
    assert.equal(crop.className, "monster-sprite-crop", expectedName);
    const img = crop.children[0];
    assert.equal(img.src, "artwork/monster-sprite.avif", expectedName);
    assert.equal(img.alt, expectedName);
    assert.equal(img.style.left, -(position % 5) * 100 + "%", expectedName);
    assert.equal(img.style.top, -Math.floor(position / 5) * 100 + "%", expectedName);
  }
});

test("all six Shadow and Ice evolutions use the right artwork crop", () => {
  const forms = [
    ["shadow", 1, "Shadowmote", 0],
    ["shadow", 10, "Duskstalker", 1],
    ["shadow", 25, "Nightreaper", 2],
    ["ice", 1, "Frosthorn", 3],
    ["ice", 10, "Glacierfang", 4],
    ["ice", 25, "Frosttitan", 5]
  ];

  for (const [familyId, level, name, spriteIndex] of forms) {
    const app = createGame(JSON.stringify([{ ...monster, familyId, level }]));
    const crop = app.el("collectionList").children[0].children[0].children[0];
    assert.equal(crop.className, "monster-sprite-crop", name);
    const img = crop.children[0];
    assert.equal(img.src, "artwork/shadow-ice-sprite.avif", name);
    assert.equal(img.alt, name);
    assert.equal(img.style.width, "300%");
    assert.equal(img.style.left, (-100 * (spriteIndex % 3)) + "%", name);
    assert.equal(img.style.top, (-100 * Math.floor(spriteIndex / 3)) + "%", name);
  }
});
test("all 18 artwork sources are configured and exist", () => {
  const js = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
  const sprite = path.join(__dirname, "..", "artwork", "shadow-ice-sprite.avif");
  assert.ok(fs.existsSync(sprite), "New Shadow/Ice artwork sheet must be present");
  assert.match(js, /Frosttitan: 5/);
  assert.match(js, /Nightreaper: 2/);
});


test("optional in-game artwork gallery shows 18 real forms without touching saved progress", () => {
  const original = JSON.stringify([monster]);
  const app = createGame(original, "?artworkPreview=1");
  const section = app.el("collectionSection");
  const gallery = section.children.find(item => item.id === "artworkPreviewGallery");
  assert.ok(gallery, "Gallery should appear in the collection tab");
  assert.equal(section.style.display, "block");
  const grid = gallery.children.find(item => item.className === "artwork-preview-grid");
  assert.equal(grid.children.length, 18, "Exactly 18 forms must be shown");
  const names = grid.children.map(card => card.children[1].textContent);
  assert.ok(names.includes("Emberfang"));
  assert.ok(names.includes("Infernodrake"));
  assert.ok(names.includes("Shadowmote"));
  assert.ok(names.includes("Nightreaper"));
  assert.ok(names.includes("Frosttitan"));
  const findArt = name => grid.children
    .find(card => card.children[1].textContent === name).children[0].children[0];
  assert.equal(findArt("Emberfang").src, "emberfang.png");
  assert.equal(findArt("Duskstalker").children[0].src, "artwork/shadow-ice-sprite.avif");
  assert.equal(findArt("Frosttitan").children[0].src, "artwork/shadow-ice-sprite.avif");
  assert.equal(app.storage.get("monsterCollection"), original);
  assert.equal(app.writes.length, 0);
});


test("Signal Arena starts with readable resource gauges and locked expensive attacks", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();

  assert.equal(app.el("playerSignalText").textContent, "20 / 100");
  assert.equal(app.el("enemySignalText").textContent, "0 / 100");
  assert.equal(app.el("playerSignalBar").style.width, "20%");
  assert.equal(app.el("battleTurnText").textContent, "TURN 1");
  assert.equal(app.el("attackButton").disabled, false);
  assert.equal(app.el("elementalButton").disabled, true);
  assert.equal(app.el("breakerButton").disabled, true);
});

test("Quick Strike grants 20 Signal and unlocks the elemental move", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();

  await app.el("attackButton").click();
  assert.equal(app.el("playerSignalText").textContent, "40 / 100");
  assert.equal(app.el("elementalButton").disabled, false);
  assert.equal(app.el("breakerButton").disabled, true);
  assert.equal(app.el("battleTurnText").textContent, "TURN 2");
  assert.match(app.el("battleLog").textContent, /attacks for/);
  assert.match(app.el("elementalButton").textContent, /CINDER LASH/);
});

test("elemental move spends 35 Signal and advances turn", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();

  await app.el("attackButton").click();
  await app.el("elementalButton").click();
  assert.equal(app.el("playerSignalText").textContent, "5 / 100");
  assert.equal(app.el("elementalButton").disabled, true);
  assert.equal(app.el("breakerButton").disabled, true);
  assert.equal(app.el("battleTurnText").textContent, "TURN 3");
  assert.match(app.el("battleLog").textContent, /CINDER LASH/);
});

test("guard builds 30 Signal and halves the enemy counterattack", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();

  await app.el("defendButton").click();
  assert.equal(app.el("playerSignalText").textContent, "50 / 100");
  assert.match(app.el("battleLog").textContent, /Guard reduced the impact/);
  assert.equal(app.el("elementalButton").disabled, false);
  assert.equal(app.el("breakerButton").disabled, true);
});

test("Rift Breaker costs Signal and does not affect stored monsters", async () => {
  const original = JSON.stringify([monster]);
  const app = createGame(original, "", () => 0.6);
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();

  await app.el("attackButton").click();
  await app.el("attackButton").click();
  assert.equal(app.el("playerSignalText").textContent, "60 / 100");
  assert.equal(app.el("breakerButton").disabled, false);
  await app.el("breakerButton").click();

  assert.equal(app.el("playerSignalText").textContent, "5 / 100");
  assert.match(app.el("battleLog").textContent, /RIFT BREAKER/);
  assert.equal(app.storage.get("monsterCollection"), original);
  assert.equal(app.writes.length, 0);
});

test("elemental ring gives Fire an advantage over Ice but not Water", async () => {
  // Enemy family is generated by indexing into the six families.
  const ice = createGame(undefined, "", () => 0.91);
  ice.browserWindow.showSection("battleSection");
  await ice.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await ice.el("startBattleButton").click();
  assert.match(ice.el("battleMatchup").textContent, /Fire has the elemental advantage over Ice/);

  const water = createGame(undefined, "", () => 0.18);
  water.browserWindow.showSection("battleSection");
  await water.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await water.el("startBattleButton").click();
  assert.match(water.el("battleMatchup").textContent, /Water has the elemental advantage over Fire/);
});

test("battle move controls are present on the page", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const name of [
    "elementalButton", "breakerButton", "battleTurnText",
    "battleMatchup", "playerSignalText", "enemySignalText",
    "playerSignalBar", "enemySignalBar", "moveHint"
  ]) {
    assert.ok(html.includes('id="' + name + '"'), "Missing battle control " + name);
  }
  assert.match(html, /SIGNAL CHARGE/);
});


test("expensive moves cannot be used before the Signal cost is met", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();

  await app.el("elementalButton").click();
  await app.el("breakerButton").click();
  assert.equal(app.el("battleTurnText").textContent, "TURN 1");
  assert.equal(app.el("playerSignalText").textContent, "20 / 100");
  assert.equal(app.el("enemyHealthText").textContent.split(" / ")[0],
    app.el("enemyHealthText").textContent.split(" / ")[1].split(" ")[0]);
});

test("enemy builds Signal and spends it on elemental attacks", async () => {
  const app = createGame(undefined, "", () => 0.6);
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();

  await app.el("attackButton").click();
  await app.el("attackButton").click();
  assert.equal(app.el("enemySignalText").textContent, "40 / 100");
  await app.el("attackButton").click();
  assert.equal(app.el("enemySignalText").textContent, "5 / 100");
  assert.match(app.el("battleLog").textContent, /uses ROOT STRIKE/);
});

test("Rift Breaker can pierce an enemy defensive stance", async () => {
  const fighter = { ...monster, attack: 100, defence: 60 };
  const app = createGame(JSON.stringify([fighter]), "", () => 0);
  app.browserWindow.showSection("battleSection");
  await app.el("battleMonsterSelect").children[0].children
    .find(item => item.textContent === "SELECT MONSTER").click();
  await app.el("startBattleButton").click();

  await app.el("attackButton").click();
  await app.el("defendButton").click();
  assert.match(app.el("battleLog").textContent, /defensive stance/);
  assert.equal(app.el("playerSignalText").textContent, "70 / 100");
  await app.el("breakerButton").click();
  assert.match(app.el("battleLog").textContent, /shattered most of the enemy's guard/);
});
