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
      this.classes = new Set();
      this.classList = {
        add: (...names) => names.forEach(n => this.classes.add(n)),
        remove: (...names) => names.forEach(n => this.classes.delete(n))
      };
    }
    addEventListener(type, callback) {
      (this.listeners[type] ||= []).push(callback);
    }
    async click() {
      for (const callback of this.listeners.click || []) {
        await callback();
      }
    }
    setAttribute(name, value) { this[name] = String(value); }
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


async function startGame(app) {
  app.browserWindow.showSection("battleSection");
  const card = app.el("battleMonsterSelect").children[0];
  const select = card.children.find(x => x.textContent === "SELECT MONSTER");
  await select.click();
  await app.el("startBattleButton").click();
}

test("existing monster data loads with familiar levels, rarity, and barcode", () => {
  const app = createGame();
  const saved = JSON.parse(app.storage.get("monsterCollection"))[0];
  assert.equal(saved.barcode, barcode);
  assert.equal(saved.level, 9);
  assert.equal(saved.xp, 4);
  assert.equal(saved.rarity, "Common");
  assert.equal(app.el("collectionCount").textContent, 1);
});

test("battle starts with Signal gauges, HP scaled by level, and move costs", async () => {
  const app = createGame();
  await startGame(app);
  assert.equal(app.el("playerSignalText").textContent, "20 / 100");
  assert.equal(app.el("enemySignalText").textContent, "20 / 100");
  assert.equal(app.el("playerHealthText").textContent, "116 / 116 HP");
  assert.equal(app.el("battleTurnText").textContent, "TURN 1");
  assert.equal(app.el("elementalButton").disabled, true);
  assert.equal(app.el("breakerButton").disabled, true);
  assert.equal(app.el("specialButton").hidden, true);
});

test("quick strike charges 20 Signal and elemental attack costs 35", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  await app.el("attackButton").click();
  assert.equal(app.el("playerSignalText").textContent, "40 / 100");
  assert.equal(app.el("elementalButton").disabled, false);
  await app.el("elementalButton").click();
  assert.equal(app.el("playerSignalText").textContent, "5 / 100");
  assert.equal(app.el("elementalButton").disabled, true);
  assert.match(app.el("battleLog").textContent, /CINDER LASH/);
  assert.equal(app.el("battleTurnText").textContent, "TURN 3");
});

test("guard adds energy and halves the next enemy attack", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  await app.el("defendButton").click();
  assert.equal(app.el("playerSignalText").textContent, "50 / 100");
  assert.match(app.el("battleLog").textContent, /Guard reduced the impact/);
});

test("Rift Breaker costs 55 Signal; cannot fire without enough energy", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  const hpBefore = app.el("enemyHealthText").textContent;
  await app.el("breakerButton").click();
  assert.equal(app.el("enemyHealthText").textContent, hpBefore);
  await app.el("attackButton").click();
  await app.el("attackButton").click();
  assert.equal(app.el("playerSignalText").textContent, "60 / 100");
  await app.el("breakerButton").click();
  assert.equal(app.el("playerSignalText").textContent, "5 / 100");
  assert.match(app.el("battleLog").textContent, /RIFT BREAKER/);
});

test("type advantage reveals stronger or weaker elemental matchup", async () => {
  const vsIce = createGame(undefined, "", () => 0.91);
  await startGame(vsIce);
  assert.match(vsIce.el("battleMatchup").textContent, /Fire has the elemental advantage over Ice/);

  const vsWater = createGame(undefined, "", () => 0.18);
  await startGame(vsWater);
  assert.match(vsWater.el("battleMatchup").textContent, /Water has the elemental advantage over Fire/);
});

test("level-50 special remains once-per-battle and cannot instantly end a match", async () => {
  const fighter = { ...monster, level: 70, attack: 240, defence: 100, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  assert.equal(app.el("specialButton").hidden, false);
  await app.el("specialButton").click();
  assert.equal(app.el("battleResult").style.display, "none");
  assert.equal(app.el("specialButton").disabled, true);
  const hpAfter = app.el("enemyHealthText").textContent;
  await app.el("specialButton").click();
  assert.equal(app.el("enemyHealthText").textContent, hpAfter);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 4);
});

test("a tactical elemental strategy wins while preserving XP and replay", async () => {
  // Fire's elemental attacks counter an Ice opponent.
  const fighter = { ...monster, level: 50, attack: 200,
    defence: 70, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  assert.equal(app.el("battleResult").style.display, "none");
  for (let i=0; i<12 && app.el("battleResult").style.display !== "block"; i++) {
    if (!app.el("elementalButton").disabled) {
      await app.el("elementalButton").click();
    } else {
      await app.el("attackButton").click();
    }
  }
  assert.match(app.el("battleResultTitle").textContent, /VICTORY/);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 54);
  assert.equal(app.el("battleControls").style.display, "none");
  await app.el("battleAgainButton").click();
  assert.equal(app.el("battleSetup").style.display, "block");
  await startGame(app);
  assert.equal(app.el("playerSignalText").textContent, "20 / 100");
  assert.equal(app.el("enemySignalText").textContent, "20 / 100");
  assert.equal(app.el("battleTurnText").textContent, "TURN 1");
});

test("defeat awards no XP and disables battle controls", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  for (let i=0; i<160 && app.el("battleResult").style.display !== "block"; i++) {
    await app.el("defendButton").click();
  }
  assert.equal(app.el("battleResultTitle").textContent, "BATTLE LOST");
  assert.equal(app.el("attackButton").disabled, true);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 4);
});

test("max-level monsters can win using elemental strategy without extra XP", async () => {
  const fighter = { ...monster, level: 100, xp: 0, attack: 210, defence: 80 };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  for (let i=0; i<14 && app.el("battleResult").style.display !== "block"; i++) {
    if (!app.el("elementalButton").disabled) {
      await app.el("elementalButton").click();
    } else {
      await app.el("attackButton").click();
    }
  }
  assert.match(app.el("battleResultTitle").textContent, /VICTORY/);
  assert.match(app.el("battleResultMessage").textContent, /MAX LEVEL/);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 0);
});

test("battle turns do not write collection data until a legitimate XP reward", async () => {
  const app = createGame(undefined, "", () => 0.6);
  const before = app.storage.get("monsterCollection");
  await startGame(app);
  await app.el("attackButton").click();
  await app.el("defendButton").click();
  assert.equal(app.storage.get("monsterCollection"), before);
});

test("all battle IDs exist and Blazetail artwork fix is preserved", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const js = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
  for (const id of [
    "battleTurnText","battleMatchup","playerSignalText","enemySignalText",
    "playerSignalBar","enemySignalBar","elementalButton","breakerButton",
    "specialButton","battleResult","battleResultMessage","battleAgainButton"
  ]) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(js, /Blazetail: "artwork\/blazetail.webp"/);
  assert.match(html, /script\.js\?v=12/);
  assert.match(html, /style\.css\?v=4/);
});


test("extremely strong high-level monsters cannot finish a balanced fight in two clicks", async () => {
  const fighter = { ...monster, level: 100, xp: 0,
    attack: 500, defence: 110, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  const originalEnemy = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  const originalPlayer = Number(app.el("playerHealthText").textContent.split(" / ")[0]);

  await app.el("attackButton").click();
  await app.el("attackButton").click();

  const enemyRemaining = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  const playerRemaining = Number(app.el("playerHealthText").textContent.split(" / ")[0]);
  assert.ok(enemyRemaining > originalEnemy * 0.60,
    "Enemy should have substantial health after two strong quick attacks");
  assert.ok(playerRemaining > originalPlayer * 0.55,
    "Player should retain over half its HP after two strong enemy counters");
  assert.equal(app.el("battleResult").style.display, "none");
  assert.equal(app.el("battleTurnText").textContent, "TURN 3");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 0);
});

test("spamming Quick Strike against a strong rival now risks defeat", async () => {
  const fighter = { ...monster, level: 100, xp: 0,
    attack: 500, defence: 110, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  let clicks = 0;
  while (clicks < 12 && app.el("battleResult").style.display !== "block") {
    await app.el("attackButton").click();
    clicks++;
  }
  assert.ok(clicks >= 4, "Battle must not finish immediately");
  assert.equal(app.el("battleResultTitle").textContent, "BATTLE LOST");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 0);
});

test("Lightning Surge is capped so a huge attack stat cannot one-shot", async () => {
  const fighter = { ...monster, familyId: "electric", level: 100, xp: 0,
    attack: 999, defence: 100, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  const enemyMaximum = Number(app.el("enemyHealthText").textContent.split(" / ")[1].split(" ")[0]);
  await app.el("specialButton").click();
  const remaining = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  assert.ok(remaining > enemyMaximum * 0.65,
    "Lightning Surge should deal roughly 30% HP at most");
  assert.equal(app.el("specialButton").disabled, true);
  assert.equal(app.el("battleResult").style.display, "none");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 0);
});

test("elemental advantages still matter with high attack stats and damage pacing", async () => {
  const fighter = { ...monster, level: 70, attack: 240, defence: 100 };
  async function elementDamage(random) {
    const app = createGame(JSON.stringify([fighter]), "", () => random);
    await startGame(app);
    const enemyMaximum = Number(app.el("enemyHealthText").textContent.split(" / ")[1].split(" ")[0]);
    await app.el("attackButton").click();
    const before = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
    await app.el("elementalButton").click();
    const after = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
    return (before - after) / enemyMaximum;
  }
  const advantage = await elementDamage(0.99); // Ice is weak to Fire
  const resisted = await elementDamage(0.18);  // Water resists Fire
  assert.ok(advantage > resisted + 0.09,
    "Elemental advantage should deal meaningfully more damage: " +
      advantage + " vs " + resisted);
});

test("Rift Breaker remains powerful while respecting its high-level damage ceiling", async () => {
  const fighter = { ...monster, level: 90, attack: 500,
    defence: 95, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  await app.el("attackButton").click();
  await app.el("attackButton").click();
  const before = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  const maximum = Number(app.el("enemyHealthText").textContent.split(" / ")[1].split(" ")[0]);
  await app.el("breakerButton").click();
  const after = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  assert.ok(before - after <= Math.ceil(maximum * 0.27));
  assert.ok(before - after > Math.ceil(maximum * 0.18),
    "Breaker should hit harder than a normal Quick Strike");
  assert.equal(app.el("battleResult").style.display, "none");
});

test("enemy uses early elemental attacks after charging Signal", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  assert.equal(app.el("enemySignalText").textContent, "20 / 100");
  await app.el("attackButton").click();
  assert.equal(app.el("enemySignalText").textContent, "45 / 100");
  await app.el("attackButton").click();
  assert.match(app.el("battleLog").textContent, /uses ROOT STRIKE/);
  assert.equal(app.el("enemySignalText").textContent, "10 / 100");
});

test("repeated guarding can provoke an enemy Rift Breaker", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  await app.el("defendButton").click();
  await app.el("defendButton").click();
  assert.equal(app.el("enemySignalText").textContent, "70 / 100");
  await app.el("defendButton").click();
  assert.match(app.el("battleLog").textContent, /RIFT BREAKER/);
  assert.match(app.el("battleLog").textContent, /pierced your guard/);
  assert.equal(app.el("enemySignalText").textContent, "15 / 100");
});

test("enemy damage remains bounded and strong rivals still allow counterplay", async () => {
  const fighter = { ...monster, level: 100, xp: 0,
    attack: 500, defence: 110, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  const hp = Number(app.el("playerHealthText").textContent.split(" / ")[0]);
  await app.el("attackButton").click();
  const after = Number(app.el("playerHealthText").textContent.split(" / ")[0]);
  assert.ok(hp - after <= Math.ceil(hp * 0.34),
    "Enemy should not erase most of the HP bar with one hit");
  assert.ok(after > hp * 0.65, "An opening hit should not be lethal");
  assert.equal(app.el("battleResult").style.display, "none");
});


test("Quick Strike shows enemy hit number without changing the turn or combat rewards", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  await app.el("attackButton").click();
  const enemy = app.el("enemyBattleMonster");
  const number = enemy.children.find(child => child.className ===
    "battle-floating-number damage");
  assert.ok(number, "Enemy should show a visible damage number");
  assert.match(number.textContent, /^-\d+$/);
  assert.equal(number["aria-hidden"], "true");
  assert.equal(app.el("battleTurnText").textContent, "TURN 2");
  const saved = JSON.parse(app.storage.get("monsterCollection"))[0];
  assert.equal(saved.xp, monster.xp);
  assert.equal(saved.level, monster.level);
  assert.equal(saved.barcode, monster.barcode);
});

test("Enemy attacks show damage on the player without blocking subsequent turns", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  await app.el("attackButton").click();
  const player = app.el("playerBattleMonster");
  assert.ok(player.children.some(child =>
    child.className === "battle-floating-number damage"));
  await app.el("attackButton").click();
  assert.equal(app.el("battleTurnText").textContent, "TURN 3");
});

test("Guard has a distinct visible feedback state", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  await app.el("defendButton").click();
  assert.ok(app.el("playerBattleMonster").classes.has("battle-guard-pulse"));
  assert.equal(app.el("playerSignalText").textContent, "50 / 100");
});

test("Victory displays a purely decorative burst alongside preserved XP rewards", async () => {
  const fighter = { ...monster, level: 50, attack: 200,
    defence: 70, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.99);
  await startGame(app);
  for (let i=0; i<12 && app.el("battleResult").style.display !== "block"; i++) {
    if (!app.el("elementalButton").disabled) {
      await app.el("elementalButton").click();
    } else {
      await app.el("attackButton").click();
    }
  }
  assert.equal(app.el("battleResultTitle").textContent, "🏆 VICTORY!");
  const sparks = app.el("battleResultArtwork").children.find(child =>
    child.className === "battle-victory-sparks");
  assert.ok(sparks, "Victory should include celebratory particles");
  assert.equal(sparks.children.length, 8);
  assert.equal(sparks["aria-hidden"], "true");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 54);
});

test("battle effects support reduced motion and do not require external artwork", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /battle-hit-shake/);
  assert.match(css, /battle-number-float/);
  assert.match(css, /battle-victory-burst/);
});
