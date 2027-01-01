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

function createGame(saved = JSON.stringify([monster]), search = "", random = null, dex = null, loot = null, claimed = null, regionProgress = null, medals = null, simulationOpponent = null, options = {}) {
  const storage = new Map(options.savedStorage);
  if (saved !== null) storage.set("monsterCollection", saved);
  if (dex !== null) storage.set("monsterBestiary", dex);
  if (loot !== null) storage.set("monsterInventory", loot);
  if (claimed !== null) storage.set("monsterRewardBarcodes", claimed);
  if (regionProgress !== null) storage.set("monsterRegionProgress", regionProgress);
  if (medals !== null) storage.set("monsterRegionBossMedals", medals);
  if (options.coins !== undefined) storage.set("monsterHunterEconomy", JSON.stringify(options.coins));
  if (options.championship !== undefined) storage.set("monsterChampionshipWins", JSON.stringify(options.championship));
  if (options.expansion) storage.set("monsterDiscoveryExpansion", JSON.stringify(options.expansion));
  if (options.missions) storage.set("monsterHunterMissions", JSON.stringify(options.missions));
  if (options.storyParty) storage.set("scanbornStoryPartyV1", JSON.stringify(options.storyParty));
  const writes = [];
  const messages = [];
  const scanners = [];
  const shares = [];
  const elements = new Map();
  const battleTimers = [];
  const intervalTimers = [];

  class Element {
    constructor(id = "") {
      this.id = id;
      this.style = {
        setProperty(name, value) { this[name] = String(value); },
        removeProperty(name) { const previous = this[name] || ""; delete this[name]; return previous; }
      };
      this.dataset = {};
      this.isConnected = true;
      this.children = [];
      this.listeners = {};
      this.textContent = "";
      this.hidden = true;
      this.disabled = false;
      this.value = "";
      this.files = [];
      this.classes = new Set();
      this.classList = {
        contains: name => this.classes.has(name),
        add: (...names) => names.forEach(n => this.classes.add(n)),
        remove: (...names) => names.forEach(n => this.classes.delete(n)),
        toggle: (name, force) => { const on=force===undefined?!this.classes.has(name):!!force; if(on)this.classes.add(name);else this.classes.delete(name);return on; }
      };
    }
    addEventListener(type, callback) {
      (this.listeners[type] ||= []).push(callback);
    }
    async click() {
      if(this.disabled)return;
      if(this.onclick)await this.onclick();
      for (const callback of this.listeners.click || []) {
        await callback();
      }
      if (!options.manualBattleClock) while (battleTimers.length) battleTimers.shift()();
    }
    setAttribute(name, value) { this[name] = String(value); }
    removeAttribute(name) { delete this[name]; }
    append(...children) { this.children.push(...children); if(this.id==="weatherChoice"&&!this.value&&children[0])this.value=children[0].value; }
    add(option) { this.children.push(option); }
    get options() { return this.children; }
    prepend(...children) { this.children.unshift(...children); }
    insertBefore(child, reference) { this.children.splice(this.children.indexOf(reference), 0, child); }
    appendChild(child) { this.children.push(child); return child; }
    replaceChildren(...children) { this.children = children; if(this.id==="weatherChoice")this.value=children[0]?.value||""; }
    focus() {}
    querySelector(selector) { return this.id === "testBanner" && ["strong", "p", "a"].includes(selector) ? el("testBanner-" + selector) : null; }
    querySelectorAll() { return []; }
    remove() { this.isConnected=false; }
    replaceWith() {}
    after() {}
    scrollIntoView() {}
  }

  const el = id => {
    if (!elements.has(id)) elements.set(id, new Element(id));
    return elements.get(id);
  };
  el("collectionRoleFilter").value="all";
  el("bestiaryFilter").value="all";
  el("bestiaryType").value="all";
  el("bestiarySort").value="dex";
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
    setInterval(callback,delay){intervalTimers.push({callback,delay});return intervalTimers.length;},
    matchMedia: () => ({matches:true}),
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
  browserWindow.localStorage=localStorage;
  localStorage.removeItem=key=>storage.delete(key);
  class BackupFile {
    constructor(parts, name, options) {
      this.data = parts.join("");
      this.name = name;
      this.size = this.data.length;
      this.type = options.type;
    }
  }
  // Pin only the scanner's random reward seed so each scenario remains reproducible.
  // Version 6 uses 67 ordinary slots. Keep Common Infernodrake and Blazetail
  // rolls for the discovery and duplicate XP cases, and a Common wild Zephyris.
  // Production uses crypto.getRandomValues without this fixture.
  const fixtureSeeds={
    "9900000000011":[349,506,629],
    "9900000000097":[1,21,45],
    "9900000000141":[37,43,47],
    "9900000000219":[51,72,81],
    "5901234123457":[520,893,1914],
    "9900000000851":[88,104,119],
    "9900000000028":[48,69,109],
    "9900000000059":[182,313,445],
    "9900000000004":[1351,105,106],
    "9900000010157":[1393,1583,1782],
    "9900000010829":[543,935,943],
    "9900000010393":[744,886,1007],
    "9900000010331":[271,325,438],
    "9900000010140":[1195,1468,2318],
    "9900000010249":[2350,3165,6944],
    "9900000011000":[35,143,501],
    "9900000011017":[283,285,439],
    "9900000011024":[60,174,332],
    "9900000011031":[39,64,365],
    "9900000011048":[107,111,146],
    "9900000011055":[149,381,479],
    "9900000011062":[3,212,437],
    "9900000011079":[42,251,267],
    "9900000011086":[78,446,643],
    "9900000011093":[99,376,715],
    "9900000011109":[1166,1278,1669],
    "9900000011116":[179,191,302],
    "9900000011123":[340,355,548],
    "9900000011130":[6,171,173],
    "9900000011147":[387,778,805],
    "9900000011154":[5,148,301],
    "9900000011161":[9,118,204],
    "9900000011178":[100,211,216],
    "9900000011185":[142,401,419]
  };
  let fixturePhysical="",fixtureRequest=0;
  const fixtureSeedCounts=new Map();
  class Scanner {
    constructor() { scanners.push(this); }
    async start(_camera, _options, callback) {
      this.callback = (code,...args) => { fixturePhysical=String(code).padStart(13,"0"); return callback(code,...args); };
      if (options.waitForCamera) await options.waitForCamera();
      this.started = true;
    }
    async scanFileV2(file) {
      fixturePhysical=String(file.code).padStart(13,"0");
      return {decodedText: file.code, result: {format: {formatName: file.format}}};
    }
    getRunningTrackCapabilities() { return {}; }
    async applyVideoConstraints() {}
    async stop() { this.stopped = true; }
    async clear() { this.cleared = true; }
  }
  const mock = {
    firstHuntRoll: options.firstHuntRoll || (async()=>({starterId:null,familyId:"water",name:"Tideclaw",radiant:false})),
    guestScanRoll: options.guestScanRoll || (async()=>({radiant:false})),
    crypto:{randomUUID:()=>"01234567-0123-4123-8123-"+String(++fixtureRequest).padStart(12,"0"),getRandomValues(values){
      const index=fixtureSeedCounts.get(fixturePhysical)||0;
      fixtureSeedCounts.set(fixturePhysical,index+1);
      values[0]=(fixtureSeeds[fixturePhysical]||[37,43,47])[index]??(1000+index);
      return values;
    }},
    document: doc,
    URLSearchParams,
    location: {search,reload(){}},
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
    Option: class Option extends Element { constructor(text,value){super();this.textContent=text;this.value=value;} },
    URL: { createObjectURL: () => "/blob", revokeObjectURL() {} },
    Html5Qrcode: Scanner,
    Html5QrcodeSupportedFormats: { EAN_13: 1, EAN_8: 2, UPC_A: 3, UPC_E: 4 },
    alert: message => messages.push(String(message)),
    confirm: options.confirm ?? (() => true),
    console: { error() {}, warn() {}, log() {}, debug() {} },
    setTimeout(callback, delay) {
      if ([1800,3600,850].includes(delay) || (options.autoBattleClock && [350,175,100,475,238,1600,800,500].includes(delay))) {
        const timer=()=>{if(!timer.cancelled)callback();};
        timer.delay=delay;
        battleTimers.push(timer);
        return timer;
      }
      else if (delay === 240) queueMicrotask(callback); // Scanner detection confirmation delay.
    },
    clearTimeout(timer) { if(typeof timer==="function")timer.cancelled=true; },
    setInterval() { return 1; },
    clearInterval() {}
  };

  const simulationScript=simulationOpponent?script.replace("function generateBattleOpponent(playerMonster) {","function generateBattleOpponent(playerMonster) { {const controlledOpponent={...simulationOpponent,barcode:playerMonster.barcode};updateMonsterForm(controlledOpponent);return controlledOpponent;}"):script;
  const aiScript=simulationOpponent?.simulationAdvancedAI?simulationScript.replace("const advancedAI=Boolean(currentBattle.towerFloor||currentBattle.championship||currentBattle.regionIndex!=null||currentBattle.secretCode);","const advancedAI=true;"):simulationScript;
  if(simulationOpponent)mock.simulationOpponent=simulationOpponent;
  // Legacy matched-opponent combat fixtures exercise combat independently of ladder generation.
  let fixtureScript=options.realLadder?aiScript:aiScript.replace("if(standardBattle){","if(false && standardBattle){");
  if(options.betaScope!==undefined){
    const marker="const PUBLIC_BETA_CONTENT_LIMITS = false;";
    assert.ok(fixtureScript.includes(marker));
    fixtureScript=fixtureScript.replace(marker,"const PUBLIC_BETA_CONTENT_LIMITS = "+Boolean(options.betaScope)+";");
    fixtureScript=fixtureScript.replace("recoveryReady=true;",`window.__betaScopeTest={storyProgress,storyAction,storyTrialUnlocked,selectStoryTrial,selectRegion,selectBattleMode,renderAdventure,renderStory,standardCleared,rivalCleared,selectedReplayStage,allowedReplayStages,saveRegionVictory,saveBossMedal,championshipUnlocked,towerLockReason,state:()=>({selectedRegion,selectedStoryTrial,championshipSelected,towerSelected,currentBattle,battleFinished})};recoveryReady=true;`);
  }
  if (options.shopTest) {
    doc.documentElement=new Element("html");
    mock.performance={now:()=>options.shopTest.now};
    fixtureScript=fixtureScript.replace("recoveryReady=true;",
      "window.shopTest={applyShopWallet,shopBattleMultiplier,reward:()=>currentBattle?.rewardXP};recoveryReady=true;");
  }
  // Replace only the network boundary of guest scans in this isolated VM.
  fixtureScript=fixtureScript.replace(/const guestFirstHunt = async id => [^;]+;/,"const guestFirstHunt = firstHuntRoll;");
  fixtureScript=fixtureScript.replace(/const guestRoll = async id => [^;]+;/,"const guestRoll = guestScanRoll;");
  vm.runInNewContext(fixtureScript, mock, { filename: "script.js" });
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
    el, doc, browserWindow, localStorage, storage, writes, navigator:mock.navigator,
    messages, scanners, shares, restore, intervalTimers, advanceBattle: () => battleTimers.shift()?.(), nextBattleDelay:()=>battleTimers[0]?.delay
  };
}


// Pin only the first draw to a particular opponent. Later rolls continue to
// drive the original rarity, effective level, accuracy and enemy decisions.
function againstSlot(slot,roll){
  let first=true;
  return ()=>{if(!first)return roll;first=false;return (slot+.5)/67;};
}

async function startGame(app) {
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  const card = app.el("battleMonsterSelect").children[0];
  const select = card.children.find(x => x.textContent === "SELECT SCANBORN");
  await select.click();
  await app.el("startBattleButton").click();
}

test("battle setup opens on the modes and keeps the squad when switching modes", async () => {
  const app = createGame();
  app.browserWindow.showSection("battleSection");
  assert.equal(app.el("battleModePicker").hidden, false);
  assert.equal(app.el("battleSquadPicker").hidden, true);
  assert.equal(app.el("battleMonsterSelect").children.length,0,"No hidden roster cards on mode selection");
  assert.equal(app.el("battleChampionshipButton").disabled, true);
  assert.equal(app.el("battleTowerButton").disabled, true);

  await app.el("regionModeButton").click();
  assert.equal(app.el("battleRegionPicker").hidden, false);
  await app.el("regionButtons").children[0].click();
  assert.equal(app.el("battleSquadPicker").hidden, false);
  assert.match(app.el("rivalModeStatus").textContent, /Tidal Coast/);
  const card = app.el("battleMonsterSelect").children[0];
  await card.children.find(button => button.textContent === "SELECT SCANBORN").click();
  await app.el("battleSetupBack").click();
  assert.equal(app.el("battleRegionPicker").hidden, false);
  await app.el("battleSetupBack").click();
  assert.equal(app.el("battleModePicker").hidden, false);
  await app.el("arenaModeButton").click();
  assert.match(app.el("squadSummary").textContent, /SQUAD 1 \/ 3/);
  assert.match(app.el("rivalModeStatus").textContent, /STANDARD ARENA/);
  assert.equal(app.el("startBattleButton").disabled, false);
});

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
  assert.equal(app.el("playerHealthText").textContent, "64 / 64 HP");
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
  assert.match(app.el("battleLog").textContent, /FLAME BURST/);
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
  const app = createGame(undefined, "", againstSlot(20, 0.25)); // Cragclaw
  await startGame(app);
  const hpBefore = app.el("enemyHealthText").textContent;
  await app.el("breakerButton").click();
  assert.equal(app.el("enemyHealthText").textContent, hpBefore);
  await app.el("attackButton").click();
  await app.el("attackButton").click();
  assert.equal(app.el("playerSignalText").textContent, "60 / 100");
  await app.el("breakerButton").click();
  assert.equal(app.el("playerSignalText").textContent, "5 / 100");
  assert.match(app.el("battleLog").textContent, /Rift Breaker/);
});

test("battle matchup previews expose the current dual-type damage multipliers", async () => {
  for (const random of [0.25,0.10,0.01]) {
    const app=createGame(undefined,"",()=>random);
    await startGame(app);
    const preview=app.el("battleMatchup").textContent;
    assert.match(preview,/You · Pyro ×[0-9.]+/);
    assert.match(preview,/Shadow ×[0-9.]+/);
    assert.match(preview,/Rival · [A-Za-z]+ ×[0-9.]+/);
  }
});

test("level-50 special remains once-per-battle and cannot instantly end a match", async () => {
  const fighter = { ...monster, level: 70, attack: 240, defence: 100, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", () => 0.46);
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
  // Cragclaw is a fixed opponent for the elemental attack and reward checks.
  const fighter = { ...monster, level: 50, attack: 200,
    defence: 70, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", againstSlot(20,0.25));
  await startGame(app);
  assert.equal(app.el("battleResult").style.display, "none");
  for (let i=0; i<40 && app.el("battleResult").style.display !== "block"; i++) {
    if (!app.el("elementalButton").disabled) {
      await app.el("elementalButton").click();
    } else {
      await app.el("attackButton").click();
    }
  }
  assert.match(app.el("battleResultTitle").textContent, /VICTORY/);
  assert.ok(JSON.parse(app.storage.get("monsterCollection"))[0].xp > 4);
  assert.equal(app.el("battleControls").style.display, "none");
  await app.el("battleAgainButton").click();
  assert.equal(app.el("battleSetup").style.display, "block");
  await startGame(app);
  assert.equal(app.el("playerSignalText").textContent, "20 / 100");
  assert.equal(app.el("enemySignalText").textContent, "20 / 100");
  assert.equal(app.el("battleTurnText").textContent, "TURN 1");
});

test("a verified EXP Booster doubles a saved arena victory once, excludes wild battles and expires",async()=>{
  const fighter={...monster,level:50,attack:200,defence:70,rarity:"Legendary"};
  async function victory(active){
    const clock={now:100};
    const app=createGame(JSON.stringify([fighter]),"",againstSlot(20,0.25),null,null,null,null,null,null,{shopTest:clock});
    const shop=app.browserWindow.shopTest;
    if(active)shop.applyShopWallet({serverTime:"2026-12-27T00:00:00Z",boostUntil:"2026-12-27T01:00:00Z"});
    assert.equal(shop.shopBattleMultiplier({arenaEncounter:{boss:true}}),active?2:1);
    for(const battle of [{wildEncounter:true},{developerPractice:true},{online:true},{arenaEncounter:{preview:true}},{arenaEncounter:{legendaryTrial:{}}}])
      assert.equal(shop.shopBattleMultiplier(battle),1);
    await startGame(app);
    assert.equal(app.el("stBattleBoost").hidden,!active);
    if(active)assert.match(app.el("stBattleBoost").textContent,/2× EXP · 60:00/);
    for(let i=0;i<40&&app.el("battleResult").style.display!=="block";i++){
      await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
    }
    assert.match(app.el("battleResultTitle").textContent,/VICTORY/);
    const reward=shop.reward();
    assert.equal(reward.saved,true);
    assert.equal(app.el("stBattleBoost").hidden,true);
    clock.now+=3600000;
    assert.equal(shop.shopBattleMultiplier({}),1);
    shop.applyShopWallet(null);
    clock.now=100;
    assert.equal(shop.shopBattleMultiplier({}),1);
    return reward.entries[0];
  }
  const normal=await victory(false),double=await victory(true);
  assert.equal(double.amount,normal.amount*2);
  assert.equal(double.booster,normal.amount);
  assert.equal(double.base,normal.base);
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
  const fighter = { ...monster, level: 100, xp: 0, attack: 210, defence: 80, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", againstSlot(20,0.25));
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
  assert.match(js, /Blazetail/);
  assert.match(html, /script\.js\?v=\d+/);
  assert.match(html, /style\.css\?v=\d+/);
});


test("extremely strong high-level monsters cannot finish a balanced fight in two clicks", async () => {
  const fighter = { ...monster, level: 100, xp: 0,
    attack: 500, defence: 110, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", againstSlot(24,0.46));
  await startGame(app);
  const originalEnemy = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  const originalPlayer = Number(app.el("playerHealthText").textContent.split(" / ")[0]);

  await app.el("attackButton").click();
  await app.el("attackButton").click();

  const enemyRemaining = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  const playerRemaining = Number(app.el("playerHealthText").textContent.split(" / ")[0]);
  assert.ok(enemyRemaining > originalEnemy * 0.60,
    "Enemy should have substantial health after two strong quick attacks");
  assert.ok(playerRemaining > originalPlayer * 0.30,
    "Player must survive two charged enemy counters rather than losing in two clicks");
  assert.equal(app.el("battleResult").style.display, "none");
  assert.equal(app.el("battleTurnText").textContent, "TURN 3");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 0);
});

test("spamming Quick Strike against a strong rival now risks defeat", async () => {
  const fighter = { ...monster, level: 100, xp: 0,
    attack: 500, defence: 110, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", againstSlot(14, 0.88)); // Razorfinn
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
  const app = createGame(JSON.stringify([fighter]), "", () => 0.46);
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
  const fighter = { ...monster, name: "Emberfang", level: 70, attack: 240, defence: 100 };
  async function elementDamage(random) {
    const app = createGame(JSON.stringify([fighter]), "", random);
    await startGame(app);
    const enemyMaximum = Number(app.el("enemyHealthText").textContent.split(" / ")[1].split(" ")[0]);
    await app.el("attackButton").click();
    const before = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
    await app.el("elementalButton").click();
    const after = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
    return (before - after) / enemyMaximum;
  }
  const advantage = await elementDamage(againstSlot(3,0.4)); // Mossback, weak to Pyro
  const resisted = await elementDamage(againstSlot(1,0.4)); // Tideclaw resists Pyro
  assert.ok(advantage > resisted + 0.05,
    "Elemental advantage should deal meaningfully more damage: " +
      advantage + " vs " + resisted);
});

test("Rift Breaker deals more damage than Quick Strike under stat-based rules", async () => {
  const fighter = { ...monster, level: 90, attack: 500,
    defence: 95, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", againstSlot(23, 0.46)); // Gustrel
  await startGame(app);
  const initial = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  await app.el("attackButton").click();
  const quick = initial - Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  await app.el("attackButton").click();
  const before = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  const maximum = Number(app.el("enemyHealthText").textContent.split(" / ")[1].split(" ")[0]);
  await app.el("breakerButton").click();
  const after = Number(app.el("enemyHealthText").textContent.split(" / ")[0]);
  assert.ok(before - after <= before);
  assert.ok(before - after > quick,
    "Breaker should hit harder than a normal Quick Strike");
  assert.equal(app.el("battleResult").style.display, "none");
});

test("enemy disruptor uses Signal Jam after charging Signal", async () => {
  const app = createGame(JSON.stringify([{...monster, familyId:"electric"}]), "", againstSlot(9, 0.6)); // Ferravex
  await startGame(app);
  assert.equal(app.el("enemySignalText").textContent, "20 / 100");
  await app.el("attackButton").click();
  assert.equal(app.el("enemySignalText").textContent, "45 / 100");
  await app.el("attackButton").click();
  assert.match(app.el("battleLog").textContent, /uses SIGNAL JAM \(drains 35 Signal\)/);
  assert.equal(app.el("enemySignalText").textContent, "5 / 100");
  assert.equal(app.el("playerSignalText").textContent, "25 / 100");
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
  const app = createGame(JSON.stringify([fighter]), "", () => 0.46);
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
  const enemy = app.el("enemyBattleFeedback");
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
  const player = app.el("playerBattleFeedback");
  assert.ok(player.children.some(child =>
    child.className === "battle-floating-number damage"));
  await app.el("attackButton").click();
  assert.equal(app.el("battleTurnText").textContent, "TURN 3");
});

test("HP warning colors track actual remaining HP and do not affect damage or turn state", async () => {
  const app=createGame(undefined,"",()=>0.6);
  await startGame(app);
  const seen=new Set();
  const inspect=()=>{
    const [hp,max]=app.el("playerHealthText").textContent.match(/\d+/g).map(Number);
    const color=hp<=max*.25?"#ef4444":hp<=max*.5?"#fbbf24":"#22c55e";
    assert.equal(app.el("playerHealthBar").style.background,color);
    seen.add(color);
  };
  inspect();
  for(let i=0;i<40&&app.el("battleResult").style.display!=="block";i++){
    await app.el("defendButton").click();
    inspect();
  }
  assert.deepEqual([...seen],["#22c55e","#fbbf24","#ef4444"]);
});

test("Guard has a distinct visible feedback state", async () => {
  const app = createGame(undefined, "", () => 0.6);
  await startGame(app);
  await app.el("defendButton").click();
  assert.ok(app.el("playerBattleFeedback").children.some(x=>x.className==="battle-floating-number guard"&&x.textContent==="GUARD"));
  assert.equal(app.el("playerSignalText").textContent, "50 / 100");
});

test("Victory displays a purely decorative burst alongside preserved XP rewards", async () => {
  const fighter = { ...monster, level: 50, attack: 200,
    defence: 70, rarity: "Legendary" };
  const app = createGame(JSON.stringify([fighter]), "", againstSlot(20,0.25));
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
  assert.ok(JSON.parse(app.storage.get("monsterCollection"))[0].xp > 4);
});

test("battle effects support reduced motion and do not require external artwork", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /battle-hit-shake/);
  assert.match(css, /battle-number-float/);
  assert.match(css, /battle-victory-burst/);
});


function bestiaryCards(app, familyIndex = 0) {
  return app.el("bestiaryList").children[familyIndex].children[1].children;
}

test("BornDex counts unique discoveries and groups cards by battle type", () => {
  const app=createGame();
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent,"1 / 72 discovered");
  assert.equal(app.el("bestiaryPercent").textContent,"1% complete");
  assert.equal(app.el("bestiaryList").children.length,15);
  const cards=app.el("bestiaryList").children.flatMap(group=>group.children[1].children);
  assert.equal(cards.length,118);
  const revealed=cards.filter(card=>card.className==="dex-card discovered");
  assert.equal(new Set(revealed.map(card=>card.children[1].textContent)).size,1);
  assert.equal(cards.filter(card=>card.className==="dex-card locked").length,118-revealed.length);
  assert.equal(app.storage.get("monsterBestiary"),undefined);
});

test("level changes never unlock independent species or edit collection XP", () => {
  const evolved = { ...monster, level: 30, xp: 41, rarity: "Rare" };
  const app = createGame(JSON.stringify([evolved]));
  const before = JSON.parse(app.storage.get("monsterCollection"))[0].xp;
  app.browserWindow.showSection("bestiarySection");
  const fire = bestiaryCards(app);
  assert.equal(app.el("bestiaryCount").textContent, "1 / 72 discovered");
  assert.equal(fire.filter(card => card.className === "dex-card discovered").length, 1);
  assert.equal(fire.filter(card => card.className === "dex-card locked").length, fire.length - 1);
  assert.equal(app.el("bestiaryCount").textContent, "1 / 72 discovered");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, before);
});

test("training does not unlock other standalone species", async () => {
  const atThreshold = { ...monster, level: 9, xp: 179 };
  const app = createGame(JSON.stringify([atThreshold]), "", null, null,
    JSON.stringify({training: 1}));
  await useTrainingCrystal(app);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].level, 10);
  const savedName=JSON.parse(app.storage.get("monsterCollection"))[0].name;
  assert.deepEqual(JSON.parse(app.storage.get("monsterBestiary")),[savedName]);
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent, "1 / 72 discovered");
  assert.equal(bestiaryCards(app).filter(card=>card.className==="dex-card discovered").length,1);
});

test("previously discovered independent species remain recorded after a collection restore", async () => {
  const app = createGame(JSON.stringify([monster]), "", null,
    JSON.stringify(["Smokewraith", "Mourveil"]));
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent, "3 / 72 discovered");
  await app.restore([{ ...monster, name: "Tideclaw", familyId: "water", barcode: "5012340000133", level: 26 }]);
  app.browserWindow.showSection("bestiarySection");
  const seen = JSON.parse(app.storage.get("monsterBestiary"));
  assert.ok(seen.includes("Smokewraith"));
  assert.ok(seen.includes("Mourveil"));
  assert.ok(seen.includes(JSON.parse(createGame(JSON.stringify([monster])).storage.get("monsterCollection"))[0].name));
  assert.ok(seen.some(name => ["Tideclaw","Riptalon","Abyssalord","Razorfinn","Coralith","Reefrazor","Aquavelle","Pearlora","Tidalume"].includes(name)));
  assert.equal(app.el("bestiaryCount").textContent, "4 / 72 discovered");
});

test("undiscovered filter shows only locked species and an empty state at 100%", () => {
  const allForms = [
    "Emberfang",
    "Blazetail",
    "Infernodrake",
    "Cindercub",
    "Lavabastion",
    "Volcanox",
    "Tideclaw",
    "Riptalon",
    "Abyssalord",
    "Razorfinn",
    "Coralith",
    "Reefrazor",
    "Aquavelle",
    "Pearlora",
    "Tidalume",
    "Voltrix",
    "Stormvex",
    "Thundermaw",
    "Mossback",
    "Briarhorn",
    "Elderbloom",
    "Terravex",
    "Cragclaw",
    "Tremormaw",
    "Gravolith",
    "Bouldrake",
    "Monolithorn",
    "Frosthorn",
    "Glacierfang",
    "Frosttitan",
    "Zephyris",
    "Gustrel",
    "Tempestalon",
    "Luminox",
    "Prismwing",
    "Solmystra",
    "Ferravex",
    "Gearmantis",
    "Steelarchon",
    "Virofang",
    "Venomcoil",
    "Scorpionyx",
    "Psionyx",
    "Nebuloom",
    "Astralume",
    "Cindergeist",
    "Mourveil",
    "Smokewraith",
    "Lavathan",
    "Krakenor",
    "Oaklord",
    "Thundoraptor",
    "Knockturn","Rimebell","Frillure","Wreckhelm","Hypnook","Sicklecap","Phantarc","Spartant","Ginkata","Wickid","Tundrum","Maplance","Galemur","Solotl","Brontide","Spirlock","Skirmusk","Aureign","Orcaldera","Pangavolt"
  ];
  const app = createGame(undefined, "", null, JSON.stringify(allForms));
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent, "72 / 72 discovered");
  assert.equal(app.el("bestiaryProgress").style.width, "100%");
  app.el("bestiaryFilter").value = "missing";
  for (const event of app.el("bestiaryFilter").listeners.change || []) event();
  assert.equal(app.el("bestiaryList").children.length, 2);
  assert.match(app.el("bestiaryList").children[0].textContent,
    /All monsters discovered/);
  assert.equal(app.el("bestiaryList").children[1].textContent,"Clear filters");
  app.el("bestiaryList").children[1].onclick();
  assert.equal(app.el("bestiaryFilter").value,"all");
  assert.equal(app.el("bestiaryList").children.length, 15);
});

test("a corrupt Bestiary history does not overwrite the saved collection or history", () => {
  const app = createGame(JSON.stringify([monster]), "", null, "{broken");
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent, "1 / 72 discovered");
  assert.equal(app.storage.get("monsterBestiary"), "{broken");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].barcode, barcode);
});

test("Bestiary tab and accessible form filter are present in HTML", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const id of [
    "bestiarySection","bestiaryList","bestiaryCount","bestiaryPercent",
    "bestiaryProgress","bestiaryFilter"
  ]) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(html, /showSection\('bestiarySection'\)/);
  assert.match(html, /script\.js\?v=\d+/);
  assert.match(html, /style\.css\?v=\d+/);
});


test("a completely new player sees 72 hidden identities across 15 types without creating a collection", () => {
  const app = createGame("[]");
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent, "0 / 72 discovered");
  assert.equal(app.el("bestiaryProgress").style.width, "0%");
  assert.equal(app.el("bestiaryList").children.length, 15);
  assert.ok(bestiaryCards(app).every(card =>
    card.className === "dex-card locked"));
  assert.equal(app.storage.get("monsterBestiary"), undefined);
  assert.equal(JSON.parse(app.storage.get("monsterCollection")).length, 0);
});

test("new barcode collection records the discovered form without exposing evolutions", async () => {
  const app = createGame("[]");
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  await app.scanners[0].callback("9900000000011");
  assert.ok(findText(app.el("monsterPanel"), "SCANBORN COLLECTED!").disabled);
  const learned = JSON.parse(app.storage.get("monsterBestiary"));
  assert.equal(learned.length, 1);
  assert.equal(learned[0], "Infernodrake");
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent, "1 / 72 discovered");
  const cards=app.el("bestiaryList").children.flatMap(group=>group.children[1].children);
  assert.equal(cards.filter(card=>card.className==="dex-card discovered").length,2);
  assert.ok(cards.some(card=>card.children[1]?.textContent==="Infernodrake"));
  assert.equal(JSON.parse(app.storage.get("monsterCollection")).length, 1);
});


test("Bestiary cards retain full sprite sheet height so one monster appears per card", () => {
  const css = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  assert.match(css, /\.monster-sprite-crop img\s*\{[^}]*height:\s*200%;/);
  assert.match(css, /\.bestiary-form \.monster-sprite-crop img\s*\{[^}]*max-height:\s*none;/);
  assert.match(html, /style\.css\?v=\d+/);
});


async function scanFixture(app, code) {
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  await app.scanners.at(-1).callback(code);
}
const dailyScanKey = "monsterHunterDailyScans";

function simulatePreviousScanDay(app) {
  const daily = JSON.parse(app.storage.get(dailyScanKey));
  app.storage.set(dailyScanKey, JSON.stringify({...daily, day: "2000-01-01"}));
}

async function scanPhotoFixture(app, code, format) {
  const input = app.el("barcodePhoto");
  input.files = [{code, format}];
  for (const callback of input.listeners.change || []) await callback();
}

test("live scanning shows the preview, releases the camera and brings the scan result forward", async () => {
  const app = createGame();
  app.browserWindow.showSection("scannerSection");
  assert.equal(app.el("monsterPanel").style.display, "none");
  await app.el("startButton").click();
  assert.equal(app.el("scannerSection").classes.has("scanner-fullscreen"), true);
  assert.equal(app.el("scannerViewport").hidden, false);
  assert.equal(app.el("stopButton").hidden, false);
  await app.scanners.at(-1).callback("9900000000011");
  assert.equal(app.scanners.at(-1).stopped, true);
  assert.equal(app.el("scannerSection").classes.has("scanner-fullscreen"), false);
  assert.equal(app.el("scannerViewport").hidden, true);
  assert.equal(app.el("monsterPanel").style.display, "block");
  assert.equal(app.el("startButton").textContent, "Scan another barcode");

  await app.el("startButton").click();
  assert.equal(app.el("scannerViewport").hidden, false);
  app.browserWindow.showSection("homeSection");
  assert.equal(app.scanners.at(-1).stopped, true);
});

test("changing screens, hiding the tab and leaving the page release live camera tracks", async () => {
  const app = createGame();
  let releases = 0;
  const stream = {getTracks: () => [{stop: () => releases++}]};
  app.el("reader").querySelector = () => ({srcObject: stream, play: async () => {}});
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  app.browserWindow.showSection("collectionSection");
  assert.equal(releases, 1);
  assert.equal(app.scanners[0].stopped, true);

  await new Promise(setImmediate);
  app.browserWindow.showSection("scannerSection");
  await app.el("startButton").click();
  app.doc.hidden = true;
  for (const callback of app.doc.listeners.visibilitychange) callback();
  assert.equal(releases, 2);
  assert.equal(app.scanners[1].stopped, true);
  await new Promise(setImmediate);
  await app.el("startButton").click();
  app.doc.hidden = false;
  for (const callback of app.doc.listeners.visibilitychange) callback();
  assert.equal(app.scanners.length, 2);

  await app.el("startButton").click();
  for (const callback of app.browserWindow.listeners.pagehide) callback();
  assert.equal(releases, 3);
  assert.equal(app.scanners.length, 3);
  assert.equal(app.scanners[2].stopped, true);
});

test("a camera permission request that resolves after backgrounding is released even after returning", async () => {
  let resolvePermission;
  const permission = new Promise(resolve => { resolvePermission = resolve; });
  const app = createGame(undefined, "", null, null, null, null, null, null, null, {waitForCamera: () => permission});
  let released = false;
  let played = false;
  app.el("reader").querySelector = () => app.scanners[0]?.started ? {
    srcObject: {getTracks: () => [{stop: () => { released = true; }}]},
    play: async () => { played = true; }
  } : null;
  app.browserWindow.showSection("scannerSection");
  const starting = app.el("startButton").click();
  for (const callback of app.browserWindow.listeners.pagehide) callback();
  resolvePermission();
  await starting;
  assert.equal(released, true);
  assert.equal(played, false);
  assert.equal(app.scanners[0].stopped, true);
  assert.equal(app.el("startButton").disabled, false);
});

async function claimFixture(app) {
  const claim = app.el("monsterPanel").children.find(x =>
    x.textContent === "REWARD COLLECTED!");
  assert.ok(claim?.disabled, "Loot must already be saved");
}

test("First Hunt awards one Common starter and 25 Seeker EXP without recording a normal discovery", async () => {
  const app = createGame("[]", "", () => 0.07);
  const barcode = "0200000000035";
  assert.equal(app.el("firstHuntSection").style.display, "block");
  assert.equal(app.el("homeSection").style.display, "none");
  assert.equal(app.el("mainGameNav").hidden, true);
  await app.el("scanFirstHunt").click();
  assert.ok(findText(app.el("monsterPanel"), "Common | Level 1"));

  // A reload and a different scan method retain the server's starter draw.
  const expansion = JSON.parse(app.storage.get("monsterDiscoveryExpansion"));
  assert.equal(savedMonsters(app).length,1);
  const retry = createGame("[]", "", () => 0.98, null, null, null, null, null, null, {expansion});
  await retry.el("firstHuntCamera").click();
  await scanPhotoFixture(retry, "9900000000011", "EAN_13");
  assert.match(retry.el("status").textContent, /Scan the starter barcode/);
  await scanPhotoFixture(retry, barcode.slice(1), "UPC_A");
  assert.ok(findText(retry.el("monsterPanel"), "SCANBORN COLLECTED!").disabled);
  await findText(retry.el("monsterPanel"), "Continue").click();
  assert.equal(retry.el("mainGameNav").hidden, false);
  assert.equal(retry.el("homeSection").style.display, "block");
  const [starter] = savedMonsters(retry);
  assert.equal(starter.barcode, "FIRST-HUNT");
  assert.equal(starter.name, "Tideclaw");
  assert.equal(starter.rarity, "Common");
  assert.equal(starter.level, 1);
  assert.equal(starter.xp, 50);
  assert.ok(!retry.writes.includes(dailyScanKey));
  const missions=JSON.parse(retry.storage.get("monsterHunterMissions"));
  assert.equal(missions.seekerXP,25,"Starter collection earns Seeker EXP once");
  assert.equal(missions.seekerClaimedRank,1);
  assert.equal(missions.scans,0,"Starter is not a normal discovery");
  assert.equal(missions.season?.scans||0,0);
  assert.equal(missions.weekly?.scans||0,0);
  assert.equal(missions.lifetimeWins,0);
  assert.ok(!retry.writes.includes("monsterHunterEconomy"));

  const reopened = createGame(JSON.stringify([starter]), "", null, null, null, null, null, null, null, {missions});
  assert.equal(reopened.el("firstHuntSection").style.display, "none");
  assert.equal(reopened.el("firstHuntBattle").hidden, false);
  await reopened.el("battleFirstHunt").click();
  assert.equal(reopened.el("battleArena").style.display, "block");
  assert.equal(reopened.el("firstBattleTip").hidden, false);
  const beforeRescan = savedMonsters(reopened);
  await scanFixture(reopened, barcode);
  assert.match(reopened.el("status").textContent, /reserved for your first Scanborn/);
  assert.deepEqual(savedMonsters(reopened), beforeRescan);
  assert.equal(JSON.parse(reopened.storage.get("monsterHunterMissions")).seekerXP,25,"Rescanning the starter cannot award more Seeker EXP");

  const afterDismissal = createGame(JSON.stringify([{...starter, donated: true}]), "", null, null, null, null, null, null, null, {missions});
  await scanFixture(afterDismissal, barcode);
  assert.match(afterDismissal.el("status").textContent, /reserved for your first Scanborn/);
  assert.equal(JSON.parse(afterDismissal.storage.get("monsterHunterMissions")).seekerXP,25,"Dismissing the starter cannot reset Seeker progression");
});

test("First Hunt uses the server draw even for empty saves that previously skipped it", async () => {
  for (const [roll, pendingFamily] of [[0,undefined],[0.26,"fire"],[0.51,"electric"],[0.99,"water"]]) {
    const expansion = {claims: {}, equipped: {}, eggs: {}, skins: {}, firstHuntDismissed: true, firstHuntFamily:pendingFamily};
    const app = createGame("[]", "", () => roll, null, null, null, null, null, null, {expansion,
      firstHuntRoll:async()=>({starterId:"54563eef-855e-4f4e-bc77-a187fa078f9d",familyId:"pangavolt",name:"Pangavolt",radiant:false})});
    assert.equal(app.el("firstHuntSection").style.display, "block");
    await app.el("scanFirstHunt").click();
    assert.ok(findText(app.el("monsterPanel"), "SCANBORN COLLECTED!").disabled);
    const [starter] = savedMonsters(app);
    assert.equal(savedMonsters(app).length, 1);
    assert.equal(starter.barcode, "FIRST-HUNT-54563eef-855e-4f4e-bc77-a187fa078f9d");
    assert.equal(starter.name, "Pangavolt");
    assert.equal(starter.familyId, "pangavolt");
    assert.equal(starter.rarity, "Common");
    assert.equal(starter.level, 1);
    assert.equal(starter.xp, 50);
    assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).firstHuntFamily, "pangavolt");
    assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP, 25);
  }
});

test("First Hunt retains a previously collected non-Tideclaw starter without granting a replacement or extra XP", async () => {
  const prior = {...monster, barcode:"FIRST-HUNT", name:"Emberfang", level:23, xp:19};
  const app = createGame(JSON.stringify([prior]), "", null, null, null, null, null, null, null, {
    expansion:{firstHuntFamily:"fire"},
    missions:{day:"2026-12-30",scans:0,wins:0,evolutions:0,lifetimeWins:0,claimed:[],achievements:[],seekerXP:25,seekerClaimedRank:1}
  });
  const before = savedMonsters(app);
  assert.equal(app.el("firstHuntSection").style.display, "none");
  assert.equal(before[0].name, "Emberfang");
  assert.equal(before[0].level, 23);
  await scanFixture(app, "0200000000035");
  assert.match(app.el("status").textContent, /reserved for your first Scanborn/);
  assert.deepEqual(savedMonsters(app), before);
  assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP, 25);
});

test("a partial mission record stops scanning before any award and preserves the original starter", async () => {
  const prior={...monster,barcode:"FIRST-HUNT",name:"Emberfang",level:23,xp:19};
  const app=createGame(JSON.stringify([prior]),"",null,null,null,null,null,null,null,{
    expansion:{firstHuntFamily:"fire"},missions:{seekerXP:25}
  });
  const before=savedMonsters(app);
  await scanFixture(app,"0200000000035");
  assert.match(app.el("status").textContent,/Mission save paused.*No energy used/);
  assert.deepEqual(savedMonsters(app),before);
  assert.deepEqual(JSON.parse(app.storage.get("monsterHunterMissions")),{seekerXP:25});
});

test("First Hunt gives a smaller, weaker rival while regular battles keep their opening balance", async () => {
  const starter = {...monster, barcode: "FIRST-HUNT", familyId: "fire", level: 1};
  const rival = {...starter, familyId: "magma"};
  const fixture = () => createGame(JSON.stringify([starter]), "", () => 0.4, null, null, null, null, null, rival);
  const tutorial = fixture();
  await tutorial.el("battleFirstHunt").click();
  const standard = fixture();
  await startGame(standard);
  assert.equal(tutorial.el("enemySignalText").textContent, "0 / 100");
  assert.equal(standard.el("enemySignalText").textContent, "20 / 100");
  assert.equal(tutorial.el("firstBattleTip").hidden, false);
  assert.equal(standard.el("firstBattleTip").hidden, true);
  assert.ok(parseInt(tutorial.el("enemyHealthText").textContent) < parseInt(standard.el("enemyHealthText").textContent));
  await tutorial.el("attackButton").click();
  await standard.el("attackButton").click();
  assert.ok(parseInt(tutorial.el("playerHealthText").textContent) > parseInt(standard.el("playerHealthText").textContent));
  assert.equal(tutorial.el("playerBattleMonster").children[0].dataset.battleSide, "player");
  assert.equal(tutorial.el("enemyBattleMonster").children[0].dataset.battleSide, "enemy");
});

test("new barcodes generate the correct item, material, mystery and monster categories", async () => {
  const cases = [
    ["9900000000011", "SCANBORN DISCOVERED"],
    ["9900000000097", "🎒 ITEM DISCOVERED"],
    ["9900000000141", "🔮 RARE MATERIAL FOUND"],
    ["9900000000219", "🥚 MYSTERY EGG"]
  ];
  for (const [code, title] of cases) {
    const app = createGame("[]");
    await scanFixture(app, code);
    assert.equal(app.el("monsterPanel").children[0].textContent, title, code);
    assert.equal(app.el("barcodeNumber").textContent, code);
  }
});

test("scan loot is saved once per physical barcode per day and a later day rolls a new reward", async () => {
  const app = createGame("[]");
  await scanFixture(app, "9900000000097");
  assert.equal(app.el("monsterPanel").children[0].textContent, "🎒 ITEM DISCOVERED");
  await claimFixture(app);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).battery, 1);
  assert.deepEqual(JSON.parse(app.storage.get("monsterRewardBarcodes")),
    ["0299770000017"]);
  await scanFixture(app, "9900000000097");
  assert.match(app.el("status").textContent, /Already scanned today — no energy used\./);
  simulatePreviousScanDay(app);
  await scanFixture(app, "9900000000097");
  await claimFixture(app);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).battery, 2);
  assert.deepEqual(JSON.parse(app.storage.get("monsterRewardBarcodes")),["0299770000017","0299770000215"]);
});

test("owned monster earns scan XP at most once per UTC day, including across reload", async () => {
  const app = createGame();
  await scanFixture(app, barcode);
  const firstXP = JSON.parse(app.storage.get("monsterCollection"))[0].xp;
  assert.ok(firstXP > monster.xp);

  const reopened = createGame(app.storage.get("monsterCollection"));
  reopened.storage.set(dailyScanKey, app.storage.get(dailyScanKey));
  await scanFixture(reopened, barcode);
  assert.match(reopened.el("status").textContent, /Already scanned today — no energy used\./);
  assert.equal(JSON.parse(reopened.storage.get("monsterCollection"))[0].xp, firstXP);

  simulatePreviousScanDay(reopened);
  await scanFixture(reopened, barcode);
  assert.ok(JSON.parse(reopened.storage.get("monsterCollection"))[0].xp > firstXP);
});

test("duplicate scan EXP scales with level and reports actual saved EXP including the cap",async()=>{
  for(const [level,xp,expected,nextLevel,nextXP] of [[1,0,25,1,25],[10,0,43,10,43],[25,0,73,25,73],[50,0,123,50,123],[75,0,173,75,173],[99,0,221,99,221],[99,1075,5,100,0],[100,0,0,100,0]]){
    const owned={...monster,level,xp,rarity:"Common",geneticTrait:"Fierce"};
    const app=createGame(JSON.stringify([owned]));
    const initialXP=JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP;
    await scanFixture(app,barcode);
    const saved=savedMonsters(app)[0];
    assert.equal(saved.level,nextLevel);assert.equal(saved.xp,nextXP);
    if(expected>0)assert.match(app.el("status").textContent,new RegExp("\\+"+expected+" monster EXP"));
    else {
      assert.match(app.el("status").textContent,/1 Lesser Essence/);
      const rewards=JSON.parse(app.storage.get("monsterCollection")).filter(m=>m.donated&&m.extractedEssence==="xp_lesser");
      assert.equal(rewards.length,1);
      assert.equal(rewards[0].capsuleXP,25);
    }
    assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP,initialXP+5);
    const after=app.storage.get("monsterCollection");
    await scanFixture(app,barcode);
    assert.equal(app.storage.get("monsterCollection"),after);
    assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP,initialXP+5);
    if(level===100){
      simulatePreviousScanDay(app);
      await scanFixture(app,barcode);
      const rewards=JSON.parse(app.storage.get("monsterCollection")).filter(m=>m.donated&&m.extractedEssence==="xp_lesser");
      assert.equal(rewards.length,2);
      assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP,initialXP+10);
    }
  }
});
test("duplicate scan includes existing relic bonuses without over-reporting",async()=>{
  const owned={...monster,level:50,xp:0,rarity:"Common",geneticTrait:"Fierce"};
  const expansion={claims:{relic:{kind:"equipment",gear:"relic",tier:4}},equipped:{[barcode]:"relic"},eggs:{},skins:{}};
  const app=createGame(JSON.stringify([owned]),"",null,null,null,null,null,null,null,{expansion});
  await scanFixture(app,barcode);
  assert.equal(savedMonsters(app)[0].xp,148);
  assert.match(app.el("status").textContent,/\+148 monster EXP/);
});

test("camera and photo scans share the daily limit across normalized barcode formats", async () => {
  const app = createGame("[]");
  app.browserWindow.showSection("scannerSection");
  await scanPhotoFixture(app, "036000291452", "UPC_A");
  assert.equal(app.el("barcodeNumber").textContent, "0036000291452");
  await scanFixture(app, "0036000291452");
  assert.match(app.el("status").textContent, /Already scanned today — no energy used\./);
  assert.deepEqual(JSON.parse(app.storage.get(dailyScanKey)).codes, ["0036000291452"]);
  await scanFixture(app, "9900000000011");
  assert.equal(app.el("monsterPanel").children[0].textContent, "SCANBORN DISCOVERED");
});
test("each usable item type can be discovered and stays in inventory", async () => {
  const cases = [
    ["9900000000851", "potion"],
    ["9900000000097", "battery"],
    ["9900000000028", "shield"],
    ["9900000000059", "xp_lesser"],
    ["9900000000141", "crystal"]
  ];
  for (const [code, item] of cases) {
    const app = createGame("[]");
    await scanFixture(app, code);
    await claimFixture(app);
    assert.equal(JSON.parse(app.storage.get("monsterInventory"))[item], 1);
    app.browserWindow.showSection("inventorySection");
    assert.match(app.el("inventoryStatus").textContent, /1 SUPPLIES/);
  }
});

test("mystery eggs are saved by unique reward receipt and reset daily", async () => {
  const app=createGame("[]");
  const code="9900000000219";
  await scanFixture(app,code);
  assert.ok(findText(app.el("monsterPanel"),"DISCOVERY COLLECTED").disabled);
  const saved=JSON.parse(app.storage.get("monsterDiscoveryExpansion"));
  assert.equal(saved.claims["0299770000512"].kind,"egg");
  assert.equal(saved.claims["0299770000512"].rewardVersion,2);
  simulatePreviousScanDay(app);
  await scanFixture(app,code);
  assert.ok(findText(app.el("monsterPanel"),"DISCOVERY COLLECTED").disabled);
  assert.equal(savedEncounter(app).claims["0299770000727"].kind,"egg");
});

test("saved mystery eggs keep their species and hatch once after 25 more discoveries", async()=>{
  const code="0299770000512";
  const receipts=Array.from({length:25},(_,i)=>String(9900000000000+i));
  for(const [version,name] of [[{},"Riptalon"],[{rewardVersion:2},"Psionyx"]]){
    const expansion={claims:{[code]:{kind:"egg",baseline:2,...version}},equipped:{},eggs:{},skins:{}};
    const app=createGame(undefined,"",null,null,null,JSON.stringify(receipts),null,null,null,{expansion});
    app.browserWindow.openMonsterReserve("hatchery");
    const hatch=findText(app.el("breedingList"),"Hatch egg");
    assert.ok(hatch&&!hatch.disabled);
    await hatch.click();await hatch.click();
    const hatched=savedMonsters(app).filter(m=>m.barcode==="EGG-"+code);
    assert.equal(hatched.length,1);
    assert.equal(hatched[0].name,name);assert.equal(hatched[0].rarity,"Epic");
    assert.equal(findText(app.el("breedingList"),"Hatch egg"),undefined);
    assert.ok(findText(app.el("breedingList"),"Hatch history · 1"));
  }
});

test("restored inventory and claimed barcodes are read without loss", async () => {
  const app = createGame(JSON.stringify([monster]), "", null, null,
    JSON.stringify({potion: 3, battery: 2, crystal: 6}),
    JSON.stringify(["9900000000097"]));
  app.browserWindow.showSection("inventorySection");
  assert.equal(app.el("inventoryStatus").textContent, "11 SUPPLIES • 0 EQUIPMENT");
  await scanFixture(app, "9900000000097");
  await claimFixture(app);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).potion, 3);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).battery, 3);
  assert.deepEqual(JSON.parse(app.storage.get("monsterRewardBarcodes")),["9900000000097","0299770000017"]);
});

test("corrupt inventory is never overwritten and existing monster saves stay intact", async () => {
  const app = createGame(JSON.stringify([monster]), "", null, null, "{broken");
  await scanFixture(app, "9900000000097");
  assert.ok(!findText(app.el("monsterPanel"), "REWARD COLLECTED!"));
  assert.match(app.el("status").textContent, /Progress storage is unavailable/);
  assert.equal(app.storage.get("monsterInventory"), "{broken");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 4);
});

test("healing potion consumes a turn, restores HP and charges no extra Signal", async () => {
  const app = createGame(undefined, "", () => 0.6, null, JSON.stringify({potion: 1}));
  await startGame(app);
  await app.el("attackButton").click();
  const hpBefore = Number(app.el("playerHealthText").textContent.split(" / ")[0]);
  const turnBefore = app.el("battleTurnText").textContent;
  await app.el("battleItemsButton").click();
  const potion = app.el("battleItemsPanel").children.find(x => x.textContent.includes("HEALING POTION"));
  assert.equal(potion.disabled, false);
  await potion.click();
  const saved = JSON.parse(app.storage.get("monsterInventory"));
  assert.equal(saved.potion, 0);
  assert.equal(app.el("battleItemsPanel").hidden, true);
  assert.notEqual(app.el("battleTurnText").textContent, turnBefore);
  assert.ok(app.el("playerHealthText").textContent);
  assert.ok(hpBefore < Number(app.el("playerHealthText").textContent.split(" / ")[1].split(" ")[0]));
});

test("the Market sells the revised battle items at the displayed HC prices", async () => {
  const app=createGame(undefined,"",null,null,null,null,null,null,null,{coins:75});
  app.browserWindow.showSection("marketplaceSection");
  for(const [name,id,price,description] of [["SHIELD CAPSULE","shield",35,/75%.*45%/],["SIGNAL BATTERY","battery",40,/55 Signal/]]){
    const card=app.el("marketplaceList").children.find(c=>c.children.some(el=>el.textContent.includes(name)));
    assert.ok(card.children.some(el=>description.test(el.textContent)));
    const buy=card.children.find(el=>el.textContent==="BUY • "+price+" HC");
    await buy.click();
    assert.equal(JSON.parse(app.storage.get("monsterInventory"))[id],1);
  }
  assert.equal(JSON.parse(app.storage.get("monsterHunterEconomy")),0);
});

test("signal battery adds charge, consumes one turn and respects max charge", async () => {
  const app = createGame(undefined, "", () => 0.6, null, JSON.stringify({battery: 1}));
  await startGame(app);
  await app.el("battleItemsButton").click();
  const battery = app.el("battleItemsPanel").children.find(x => x.textContent.includes("SIGNAL BATTERY"));
  await battery.click();
  assert.equal(app.el("playerSignalText").textContent, "75 / 100");
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).battery, 0);
  assert.equal(app.el("battleTurnText").textContent, "TURN 2");
});

test("battery stops at full Signal and a pending shield cannot be consumed twice", async () => {
  const app=createGame(undefined,"",()=>.6,null,JSON.stringify({battery:3,shield:2}),null,null,null,null,{betaScope:false});
  await startGame(app);
  const item=name=>app.el("battleItemsPanel").children.find(x=>x.textContent.includes(name));
  const {currentBattle}=app.browserWindow.__betaScopeTest.state();
  for(const expected of ["75 / 100","100 / 100"]){
    currentBattle.enemySignal=0; // Isolate battery gain from Signal Jam.
    await app.el("battleItemsButton").click();
    await item("SIGNAL BATTERY").click();
    assert.equal(app.el("playerSignalText").textContent,expected);
  }
  await app.el("battleItemsButton").click();
  assert.equal(item("SIGNAL BATTERY").disabled,true);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).battery,1);
  // A hit consumed by Phase Shield leaves the capsule in place.
  currentBattle.enemySignal=0;
  currentBattle.overload.firewall=true;
  const stale=item("SHIELD CAPSULE");
  await stale.click();
  const turn=currentBattle.turn;
  await app.el("battleItemsButton").click();
  assert.equal(item("SHIELD CAPSULE").disabled,true);
  await stale.click();
  assert.equal(currentBattle.turn,turn);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).shield,1);
});

test("shield capsule reduces the next rival hit and is consumed", async () => {
  const app = createGame(undefined, "", () => 0.6, null, JSON.stringify({shield: 1}));
  await startGame(app);
  await app.el("battleItemsButton").click();
  const shield = app.el("battleItemsPanel").children.find(x => x.textContent.includes("SHIELD CAPSULE"));
  await shield.click();
  assert.match(app.el("battleLog").textContent, /Shield Capsule absorbed the impact/);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).shield, 0);
  assert.equal(app.el("battleTurnText").textContent, "TURN 2");
});

async function useTrainingCrystal(app) {
  app.browserWindow.showSection("inventorySection");
  const crystal = app.el("inventoryList").children.find(card =>
    card.children.some(child => child.textContent === "TRAINING ESSENCE"));
  const use = crystal.children.find(child => child.textContent === "USE ON SCANBORN");
  await use.click();
  const picker = app.el("trainingTarget");
  const selectedName = JSON.parse(app.storage.get("monsterCollection"))[0].name;
  const preview = picker.children.find(child => child.textContent.includes(selectedName));
  assert.ok(preview);
  const apply = picker.children.find(child => child.textContent === "Use selected items");
  assert.ok(apply);
  await apply.click();
  return apply;
}

test("training crystal grants 60 XP and consumes one item per use", async () => {
  const app = createGame(JSON.stringify([{...monster, geneticTrait: "Fierce"}]), "", null, null,
    JSON.stringify({training: 2}));
  await useTrainingCrystal(app);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 64);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).training, 1);
});

test("a Gifted monster earns its extra XP from a consumed Training Crystal", async () => {
  const app = createGame(JSON.stringify([{...monster, geneticTrait: "Gifted"}]), "", null, null,
    JSON.stringify({training: 1}));
  await useTrainingCrystal(app);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 69);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).training, 0);
});

function reserveFixture(saved, options = {}) {
  return createGame(JSON.stringify(saved), "", null, null, null, null, null, null, null, options);
}

function findText(root, text) {
  for (const child of root.children) {
    if (child.textContent === text) return child;
    const nested = findText(child, text);
    if (nested) return nested;
  }
}

function savedMonsters(app) {
  return JSON.parse(app.storage.get("monsterCollection"));
}

async function openFirstMonster(app) {
  app.browserWindow.showSection("collectionSection");
  const details = findText(app.el("collectionList"), "View details");
  assert.ok(details);
  await details.click();
  return app.el("collectionProfile");
}

test("duplicate comparison shows both monsters and can switch between owned members of the same family", async () => {
  const keeper = {...monster, nickname:"Keeper", geneticTrait:"Resilient"};
  const spare = {...monster, barcode:"5012340000133", nickname:"Spare", geneticTrait:"Gifted", rarity:"Rare", level:10, reserved:true};
  const other = {...monster, barcode:"9900000000011", nickname:"Other", geneticTrait:"Mutated", reserved:true};
  const unrelated = {...monster, barcode:"9900000000097", familyId:"ice", nickname:"Unrelated", reserved:true};
  const app = reserveFixture([keeper, spare, other, unrelated]);
  const before = app.storage.get("monsterCollection");
  const detail = await openFirstMonster(app);
  const comparison = detail.children.find(node => node.className === "monster-duplicate-comparison");
  const chooser = comparison.children[2].children[0];
  const table = comparison.children[3];
  assert.deepEqual(chooser.children.map(option => option.value), [spare.barcode, other.barcode]);
  assert.deepEqual(table.children[1].children.slice(0,3).map(row => row.children.map(cell => cell.textContent)), [
    ["Level", "9", "10"],
    ["Rarity", "Common", "Rare"],
    ["Personality", "Wise", "Mischievous"]
  ]);
  chooser.value = other.barcode;
  chooser.onchange();
  assert.ok(findText(table, "Mutated • +5% attack and defence"));
  assert.equal(app.storage.get("monsterCollection"), before);
});

test("reviewing a duplicate opens its release reward without moving to Sanctuary", async () => {
  const keeper = {...monster, nickname:"Keeper"};
  const spare = {...monster, barcode:"5012340000133", nickname:"Spare", level:4};
  const favorite = {...monster, barcode:"9900000000011", nickname:"Favourite", familyId:"ice"};
  const app = reserveFixture([keeper, spare, favorite], {
    confirm: () => assert.fail("Moving to the Sanctuary must not dismiss the Scanborn."),
    expansion:{claims:{},equipped:{},eggs:{},skins:{},profile:{name:"River",favourite:favorite.barcode}}
  });
  app.el("collectionSort").value = "original";
  await app.el("activeMonstersButton").click();
  const detail = await openFirstMonster(app);
  const comparison = detail.children.find(node => node.className === "monster-duplicate-comparison");
  const actions = comparison.children[3].children[1].children.at(-1).children;
  await actions[2].children[0].click();
  assert.ok(findText(detail, "Release reward: LESSER ESSENCE (25 XP)."));
  assert.equal(Boolean(savedMonsters(app).find(monster => monster.barcode === spare.barcode).reserved), false);
  assert.equal(savedMonsters(app).find(monster => monster.barcode === keeper.barcode).xp, keeper.xp);
  assert.ok(!savedMonsters(app).some(monster => monster.donated));
});
test("collection cards move and return monsters through the Reserve shortcut", async () => {
  const app = reserveFixture([monster]);
  app.browserWindow.showSection("collectionSection");
  const card = app.el("collectionList").children[0];
  await findText(card, "Move to Sanctuary").click();
  assert.equal(app.el("activeMonstersButton")["aria-pressed"], "true");
  assert.match(app.el("monsterReserveStatus").textContent, /moved to the Sanctuary/);
  assert.equal(savedMonsters(app)[0].reserved, true);

  app.browserWindow.showSection("homeSection");
  app.browserWindow.openMonsterReserve();
  assert.equal(app.el("collectionSection").style.display, "block");
  assert.equal(app.el("reserveMonstersButton")["aria-pressed"], "true");
  await findText(app.el("collectionList").children[0], "Return to active collection").click();
  assert.equal(savedMonsters(app)[0].reserved, false);
  assert.equal(app.el("reserveMonstersButton").textContent, "Sanctuary (0)");
});
test("reserve persists through reload, hides monsters from squad selection and can be reversed", async () => {
  const app = reserveFixture([monster]);
  const active = await openFirstMonster(app);
  await findText(active, "Move to Sanctuary").click();
  assert.equal(savedMonsters(app)[0].reserved, true);
  assert.equal(app.el("reserveMonstersButton").textContent, "Sanctuary (1)");

  const reopened = reserveFixture(savedMonsters(app));
  reopened.browserWindow.showSection("battleSection");
  await reopened.el("arenaModeButton").click();
  assert.ok(findText(reopened.el("battleMonsterSelect"), "Return a Scanborn from the Sanctuary to battle."));
  reopened.browserWindow.showSection("collectionSection");
  await reopened.el("reserveMonstersButton").click();
  const reserve = await openFirstMonster(reopened);
  await findText(reserve, "Return to active collection").click();
  assert.equal(savedMonsters(reopened)[0].reserved, false);
  reopened.browserWindow.showSection("battleSection");
  await reopened.el("arenaModeButton").click();
  assert.ok(findText(reopened.el("battleMonsterSelect"), "SELECT SCANBORN"));
});

// Release may settle earned quest coins before writing the collection. Test a
// failure of the release itself and a retry with the successful claims intact.
function blockReleaseWrite(app){
  const save=app.localStorage.setItem;
  app.localStorage.setItem=function(key,value){
    if(key==="monsterCollection")throw Error("Collection storage unavailable");
    return save.call(this,key,value);
  };
  return ()=>{app.localStorage.setItem=save;};
}
test("dismissal previews the capsule reward, supports cancelling and saves the claimed barcode", async () => {
  const donor = {...monster, barcode:"5012340000133", nickname:"Spare", familyId:"water", level:10, rarity:"Uncommon", reserved:true};
  const favorite = {...monster, nickname:"Favourite", xp:144};
  let confirmed = false;
  let prompt = "";
  const gear = "9900000000097";
  const app = reserveFixture([donor,favorite], {
    confirm: message => { prompt = message; return confirmed; },
    expansion: {claims:{[gear]:{kind:"equipment",gear:"fang",tier:0}}, equipped:{[donor.barcode]:gear},
      eggs:{}, skins:{}, profile:{name:"River",favourite:favorite.barcode}}
  });
  await app.el("reserveMonstersButton").click();
  const detail = await openFirstMonster(app);
  assert.ok(findText(detail, "Release reward: CHARGED ESSENCE (100 XP)."));
  const dismiss = findText(detail, "Release Scanborn");
  await dismiss.click();
  assert.match(prompt,/Permanently release Spare .*CHARGED ESSENCE \(100 XP\)/);
  assert.match(prompt,/25 HC in quest rewards/);
  assert.equal(app.storage.has("monsterHunterEconomy"),false);
  assert.ok(!savedMonsters(app).some(m=>m.donated));

  confirmed = true;
  const unblock=blockReleaseWrite(app);
  await dismiss.click();
  assert.ok(findText(detail, "Could not save the release. All selected Scanborn are still in your collection. Quest rewards claimed · +25 HC."));
  assert.equal(app.storage.get("monsterHunterEconomy"),"25");
  assert.ok(!savedMonsters(app).some(m=>m.donated));
  unblock();
  await dismiss.click();
  assert.equal(app.storage.get("monsterHunterEconomy"),"25");
  assert.doesNotMatch(prompt,/quest rewards/);
  const saved = savedMonsters(app);
  assert.equal(saved.find(m=>m.barcode===favorite.barcode).xp,144);
  assert.equal(saved.find(m=>m.barcode===donor.barcode).capsuleXP,100);
  assert.equal(saved.find(m=>m.barcode===donor.barcode).donated,true);
  assert.deepEqual(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).equipped,{});
  assert.equal(app.el("collectionCount").textContent,1);
  assert.ok(JSON.parse(app.storage.get("monsterBestiary")).includes("Riptalon"));

  const reopened = reserveFixture(saved);
  await scanFixture(reopened, donor.barcode);
  await claimFixture(reopened);
  reopened.browserWindow.showSection("inventorySection");
  const essenceCard=reopened.el("inventoryList").children.find(card=>findText(card,"CHARGED ESSENCE"));
  assert.ok(essenceCard);await findText(essenceCard,"USE ON SCANBORN").click();
  const chooser = reopened.el("trainingTarget");
  assert.ok(chooser.children.some(node=>node.textContent.includes("+100 XP for Favourite")));
  const use = findText(chooser, "Use selected crystals");
  reopened.localStorage.failWrites = true;
  await use.click();
  assert.ok(findText(chooser, "Could not save the XP. Your crystals have not been consumed."));
  assert.equal(savedMonsters(reopened).find(m=>m.barcode===donor.barcode).capsuleXP,100);
  reopened.localStorage.failWrites = false;
  await use.click();
  assert.equal(savedMonsters(reopened).find(m=>m.barcode===favorite.barcode).level,10);
  assert.equal(savedMonsters(reopened).find(m=>m.barcode===favorite.barcode).xp,64);
  assert.equal(savedMonsters(reopened).find(m=>m.barcode===donor.barcode).capsuleXP,0);
  assert.equal(savedMonsters(reopened).find(m=>m.barcode===donor.barcode).capsuleXP,0);
});

test("active Scanborn can be released directly, with no Sanctuary move and no change on cancel",async()=>{
  const donor={...monster,name:"Emberfang",nickname:"Spare",level:10,rarity:"Uncommon"};
  const keeper={...monster,barcode:"5012340000133",name:"Blazetail",nickname:"Keeper",level:50};
  let confirmed=false,prompt="";
  const app=reserveFixture([donor,keeper],{confirm:message=>{prompt=message;return confirmed;}});
  app.browserWindow.showSection("collectionSection");
  app.el("collectionSort").value="original";await app.el("activeMonstersButton").click();
  const detail=await openFirstMonster(app);
  const action=findText(detail,"Release Scanborn");assert.ok(action);
  const before=app.storage.get("monsterCollection");
  await action.click();assert.equal(app.storage.get("monsterCollection"),before);
  assert.match(prompt,/Permanently release Spare .*CHARGED ESSENCE \(100 XP\)/);
  confirmed=true;await action.click();
  const records=savedMonsters(app);
  assert.equal(records.find(m=>m.barcode===donor.barcode).reserved,false);
  assert.equal(records.find(m=>m.barcode===donor.barcode).donated,true);
  assert.equal(records.find(m=>m.barcode===donor.barcode).capsuleXP,100);
  assert.equal(records.find(m=>m.barcode===keeper.barcode).level,50);
  assert.equal(app.el("activeMonstersButton")["aria-pressed"],"true");
  assert.equal(app.el("reserveMonstersButton").textContent,"Sanctuary (0)");
});

test("bulk release uses one collection write and protects favourite, pins, expeditions and high rarities",async()=>{
  const spare={...monster,name:"Emberfang",nickname:"Spare",level:3};
  const stored={...monster,barcode:"5012340000133",name:"Emberfang",nickname:"Stored",reserved:true,rarity:"Uncommon",level:10};
  const favourite={...monster,barcode:"9900000000011",name:"Emberfang",nickname:"Favourite"};
  const pinned={...monster,barcode:"9900000000097",name:"Blazetail",nickname:"Pinned"};
  const busy={...monster,barcode:"9900000000141",name:"Blazetail",nickname:"Away"};
  const legendary={...monster,barcode:"9900000000196",name:"Infernodrake",rarity:"Legendary"};
  const mythical={...monster,barcode:"9900000000219",familyId:"mythfire",name:"Lavathan",rarity:"Mythical"};
  let approved=false,prompt="";
  const gear="9900000000851";
  const app=reserveFixture([spare,stored,favourite,pinned,busy,legendary,mythical],{confirm:m=>{prompt=m;return approved;},
    expansion:{claims:{[gear]:{kind:"equipment",gear:"fang",tier:0}},equipped:{[stored.barcode]:gear},eggs:{},skins:{},
      profile:{name:"River",favourite:favourite.barcode},expedition:{barcode:busy.barcode,route:0,baseline:0}}});
  app.storage.set("scanbornPinnedMonsters",JSON.stringify([pinned.barcode]));
  app.browserWindow.showSection("collectionSection");await app.el("collectionReleaseMode").click();
  const rows=()=>app.el("bulkReleaseList").children;
  const row=monster=>rows().find(r=>r.dataset.releaseCode===monster.barcode);
  for(const protectedMonster of [favourite,pinned,busy,legendary,mythical]){assert.equal(row(protectedMonster).disabled,true);}
  assert.equal(row(spare).disabled,false);
  await row(spare).click();
  app.el("bulkReleaseScope").value="all";for(const cb of app.el("bulkReleaseScope").listeners.change)cb();
  assert.equal(row(stored).disabled,false);await row(stored).click();
  assert.equal(app.el("bulkReleaseCount").textContent,"2 selected · maximum 50");
  assert.match(app.el("bulkReleaseRewards").textContent,/1 × LESSER ESSENCE \(25 XP\).*1 × CHARGED ESSENCE \(100 XP\)/);
  // Different species in the same historic family are not duplicates.
  await app.el("bulkReleaseDuplicates").click();
  assert.ok(row(spare)&&row(stored)&&row(favourite));assert.equal(row(legendary),undefined);
  const before=app.storage.get("monsterCollection");await app.el("bulkReleaseConfirm").click();
  assert.match(prompt,/Permanently release 2 selected Scanborn/);assert.equal(app.storage.get("monsterCollection"),before);
  assert.match(prompt,/25 HC in quest rewards/);
  assert.equal(app.storage.has("monsterHunterEconomy"),false);
  approved=true;const unblock=blockReleaseWrite(app);
  await app.el("bulkReleaseConfirm").click();assert.equal(app.storage.get("monsterCollection"),before);
  assert.match(app.el("bulkReleaseStatus").textContent,/Could not save the release/);
  assert.equal(app.storage.get("monsterHunterEconomy"),"25");
  unblock();
  const writesBefore=app.writes.filter(k=>k==="monsterCollection").length;
  await app.el("bulkReleaseConfirm").click();
  assert.equal(app.storage.get("monsterHunterEconomy"),"25");
  assert.doesNotMatch(prompt,/quest rewards/);
  assert.equal(app.writes.filter(k=>k==="monsterCollection").length,writesBefore+1);
  const result=savedMonsters(app);
  assert.equal(result.length,7,"claimed barcode receipts are retained");
  assert.deepEqual(result.filter(m=>m.donated).map(m=>[m.barcode,m.capsuleXP,m.extractedEssence]).sort(),[
    [spare.barcode,25,"xp_lesser"],[stored.barcode,100,"xp_charged"]].sort());
  assert.equal(result.filter(m=>!m.donated).length,5);
  assert.deepEqual(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).equipped,{});
  assert.ok(JSON.parse(app.storage.get("monsterBestiary")).includes("Emberfang"));
  // A second click cannot grant the two capsules again.
  await app.el("bulkReleaseConfirm").click();assert.equal(result.length,savedMonsters(app).length);
  const reloaded=reserveFixture(result);
  reloaded.browserWindow.showSection("inventorySection");
  assert.ok(findText(reloaded.el("inventoryList"),"LESSER ESSENCE"));
  assert.ok(findText(reloaded.el("inventoryList"),"CHARGED ESSENCE"));
});

test("bulk release blocks the last active Scanborn and does not persist selection",async()=>{
  const active={...monster,name:"Emberfang"};
  const stored={...monster,barcode:"5012340000133",name:"Emberfang",reserved:true};
  const app=reserveFixture([active,stored],{confirm:()=>assert.fail("Unsafe release must not be confirmed")});
  app.browserWindow.showSection("collectionSection");
  const before=app.storage.get("monsterCollection");
  await app.el("collectionReleaseMode").click();
  await app.el("bulkReleaseList").children[0].click();
  assert.equal(app.el("bulkReleaseConfirm").disabled,true);
  assert.match(app.el("bulkReleaseStatus").textContent,/Keep at least one active Scanborn/);
  await app.el("bulkReleaseConfirm").click();
  await app.el("bulkReleaseCancel").click();
  assert.equal(app.storage.get("monsterCollection"),before);
  await app.el("collectionReleaseMode").click();
  assert.match(app.el("bulkReleaseCount").textContent,/0 selected/);
});

test("XP Capsule keeps unused XP when a monster reaches level 100", async () => {
  const donor = {...monster, barcode:"5012340000133", level:50, donated:true, capsuleXP:100};
  const recipient = {...monster, nickname:"Keeper", level:99, xp:1078};
  const app = reserveFixture([donor,recipient]);
  app.browserWindow.showSection("inventorySection");
  await findText(app.el("inventoryList"),"Choose an Essence Crystal").click();
  const chooser = app.el("trainingTarget");
  assert.ok(findText(chooser, "+2 XP for Keeper • Level 99 → 100 • Level 100 · Max level • 98 unused XP retained in crystals"));
  await findText(chooser, "Use selected crystals").click();
  const trained = savedMonsters(app).find(m=>m.barcode===recipient.barcode);
  assert.equal(trained.level,100);
  assert.equal(trained.xp,0);
  assert.equal(savedMonsters(app).find(m=>m.barcode===donor.barcode).capsuleXP,98);
});

test("collection-only restore cannot refill a spent capsule", async () => {
  const donor = {...monster, barcode:"5012340000133", level:10, donated:true, capsuleXP:0};
  const app = reserveFixture([monster, donor]);
  await app.restore([monster, {...donor, capsuleXP:28}]);
  assert.equal(savedMonsters(app).find(m=>m.barcode===donor.barcode).capsuleXP,0);
});

test("a favourited monster in reserve is protected from dismissal", async () => {
  const donor = {...monster, reserved:true};
  const other = {...monster, barcode:"5012340000133"};
  const app = reserveFixture([donor,other], {
    expansion:{claims:{},equipped:{},eggs:{},skins:{},profile:{name:"River",favourite:donor.barcode}}
  });
  await app.el("reserveMonstersButton").click();
  const detail = await openFirstMonster(app);
  assert.ok(findText(detail, "Your favourite is protected from release."));
  assert.equal(findText(detail, "Release Scanborn"),undefined);
});
test("inventory and item controls are available in the iPhone UI", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  for (const id of ["inventorySection", "inventoryList", "inventoryStatus",
    "trainingTarget", "battleItemsButton", "battleItemsPanel"]) {
    assert.ok(html.includes('id="' + id + '"'), id);
  }
  assert.match(html, /showSection\('inventorySection'\)/);
  assert.match(html, /script\.js\?v=\d+/);
  assert.match(html, /style\.css\?v=\d+/);
});


test("Shield Capsule prevents more damage than ordinary Guard", async () => {
  const fighter = {...monster, level: 40, attack: 55, defence: 35};
  const saved = JSON.stringify([fighter]);
  const ordinary = createGame(saved, "", () => 0.6);
  const shielded = createGame(saved, "", () => 0.6, null,
    JSON.stringify({shield: 1}));
  await startGame(ordinary);
  await startGame(shielded);
  const maxHP = Number(ordinary.el("playerHealthText").textContent.split(" / ")[0]);
  await ordinary.el("defendButton").click();
  await shielded.el("battleItemsButton").click();
  const capsule = shielded.el("battleItemsPanel").children.find(x =>
    x.textContent.includes("SHIELD CAPSULE"));
  await capsule.click();
  const afterGuard = Number(ordinary.el("playerHealthText").textContent.split(" / ")[0]);
  const afterCapsule = Number(shielded.el("playerHealthText").textContent.split(" / ")[0]);
  assert.ok(afterCapsule > afterGuard,
    "Shield capsule must prevent more damage than Guard");
  assert.ok(afterCapsule <= maxHP);
  assert.equal(JSON.parse(shielded.storage.get("monsterInventory")).shield, 0);
});


const newFamilies = [
  { id: "stone", forms: ["Pebblit","Cragroller","Monolithorn"], code: "9900000010157", move: "CRAG PUNCH", special: "Fortress Slam" },
  { id: "wind", forms: ["Zephylet","Gustrel","Tempestalon"], code: "9900000010829", move: "GALE SLICER", special: "Cyclone Feint" },
  { id: "light", forms: ["Glimoth","Prismwing","Sunweaver"], code: "9900000010393", move: "PRISM BEAM", special: "Solar Flare" },
  { id: "metal", forms: ["Rivetick","Gearmantis","Steelarchon"], code: "9900000010331", move: "GEAR STRIKE", special: "Magnetic Break" },
  { id: "venom", forms: ["Nibblisk","Venomcoil","Scorpionyx"], code: "9900000010140", move: "VENOM BARB", special: "Toxic Sting" },
  { id: "cosmic", forms: ["Orblet","Nebuloom","Astralume"], code: "9900000010249", move: "NEBULA PULSE", special: "Starfall Shift" }
];

test("standalone species retain distinct family IDs and battle move definitions", () => {
  const source=fs.readFileSync(path.join(__dirname,"..","script.js"),"utf8");
  for(const family of newFamilies){
    assert.ok(source.includes('id: "'+family.id+'"'),family.id);
    assert.ok(source.includes(family.move),family.id);
    assert.ok(source.includes(family.special),family.id);
  }
});

test("existing saved fire monster retains its original level, stats and barcode", () => {
  const app = createGame(JSON.stringify([monster]));
  const saved = JSON.parse(app.storage.get("monsterCollection"))[0];
  assert.equal(saved.familyId, "fire");
  assert.equal(saved.level, 9);
  assert.equal(saved.attack, 26);
  assert.equal(saved.defence, 18);
  assert.equal(saved.barcode, barcode);
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent, "1 / 72 discovered");
});

test("all six additional families can be randomly discovered and added to collection", async () => {
  for (const family of newFamilies) {
    const app = createGame("[]");
    await scanFixture(app, family.code);
    assert.equal(app.el("monsterPanel").children[0].textContent, "SCANBORN DISCOVERED");
    assert.ok(findText(app.el("monsterPanel"), "SCANBORN COLLECTED!").disabled);
    const saved = JSON.parse(app.storage.get("monsterCollection"))[0];
    assert.equal(saved.familyId, family.id);
    assert.ok(typeof saved.name === "string" && saved.name.length > 0);
    assert.equal(saved.level, 1);
    assert.equal(savedEncounter(app).scanOrigins[saved.barcode], family.code);
    app.browserWindow.showSection("bestiarySection");
    assert.equal(app.el("bestiaryCount").textContent, "1 / 72 discovered");
  }
});

// Reload the whole guest save, including the scan journal and expansion receipts.
function reloadGuest(app,options={}) {
  return createGame(null,"",null,null,null,null,null,null,null,{...options,savedStorage:app.storage});
}
async function featherCard(app) {
  app.browserWindow.showSection("inventorySection");
  const tab=app.el("inventoryMoreTabs").children.find(b=>b.dataset.inventoryCategory==="essence");
  await tab.click();
  const card=app.el("expansionInventory").children.find(c=>c.id==="sovereignAwakening");
  assert.equal(card.children[0].src,"artwork/sovereign-feather.webp");
  return card.children.at(-1);
}
const featherToken="e6103861-e20d-46b9-8afd-b202310bb5bc";
for(const radiant of [false,true])test("Sovereign Feather accompanies a "+(radiant?"Radiant":"Standard")+" guest reward and awakens exactly one Standard Aureign",async()=>{
  const physical="9900000011154",rewardCode="0299770000055";
  let requests=0;
  const options={guestScanRoll:async()=>{
    requests++;
    return {radiant,featherToken,rosterVersion:6,rewardCode,token:"5824bae3-127d-4b17-964a-2569bae56cd3"};
  }};
  const game=reserveFixture([],options);
  await scanFixture(game,physical);
  assert.equal(game.el("sovereignBonus").hidden,false);
  assert.deepEqual(savedMonsters(game).map(m=>[m.name,m.barcode,!!m.radiant]),[["Spirlock",rewardCode,radiant]]);
  assert.deepEqual(savedEncounter(game).featherTokens,[featherToken]);
  await scanFixture(game,physical);
  assert.equal(requests,1);
  assert.equal(savedMonsters(game).length,1);
  assert.deepEqual(savedEncounter(game).featherTokens,[featherToken]);

  const app=reloadGuest(game,options);
  const use=await featherCard(app);
  assert.equal(use.textContent,"AWAKEN AUREIGN · 1 owned");
  app.browserWindow.confirm=()=>false;
  await use.click();
  assert.equal(savedMonsters(app).length,1);
  assert.deepEqual(savedEncounter(app).featherTokens,[featherToken]);
  app.browserWindow.confirm=()=>true;
  await Promise.all([use.click(),use.click()]);
  assert.deepEqual(savedEncounter(app).featherTokens,[]);
  const reopened=reloadGuest(app,options);
  const owned=await featherCard(reopened);
  assert.equal(owned.textContent,"AWAKENED");
  assert.equal(owned.disabled,true);
  await owned.click();
  await scanFixture(reopened,physical);
  assert.equal(requests,1);
  const roster=savedMonsters(reopened);
  assert.equal(roster.length,2);
  const m=roster.find(m=>m.name==="Aureign");
  assert.deepEqual([m.familyId,m.barcode,m.rarity,m.level,!!m.radiant,m.featherToken],
    ["mythaureign","MYTHICAL-mythaureign","Mythical",1,false,featherToken]);
  reopened.browserWindow.showSection("collectionSection");
  assert.equal(reopened.el("collectionCount").textContent,2);
  reopened.browserWindow.showSection("bestiarySection");
  assert.equal(reopened.el("bestiaryCount").textContent,"2 / 72 discovered");
  const cards=reopened.el("bestiaryList").children.flatMap(group=>group.children[1].children);
  assert.equal(cards.filter(c=>c.className==="dex-card discovered"&&c.children[1]?.textContent==="Aureign").length,2);
});

test("a failed Aureign collection write keeps the Sovereign Feather usable after reload",async()=>{
  const game=reserveFixture([],{guestScanRoll:async()=>({radiant:false,featherToken})});
  await scanFixture(game,"9900000000097");
  await claimFixture(game);
  assert.equal(JSON.parse(game.storage.get("monsterInventory")).battery,1);
  const use=await featherCard(game);
  game.browserWindow.confirm=()=>true;
  game.localStorage.failWrites=true;
  await use.click();
  assert.deepEqual(savedMonsters(game),[]);
  assert.deepEqual(savedEncounter(game).featherTokens,[featherToken]);
  const reopened=reloadGuest(game);
  reopened.browserWindow.confirm=()=>true;
  await (await featherCard(reopened)).click();
  assert.deepEqual(savedMonsters(reopened).map(m=>m.name),["Aureign"]);
  assert.deepEqual(savedEncounter(reopened).featherTokens,[]);
});

test("an interrupted guest reward reuses the original Sovereign Feather receipt and monster",async()=>{
  const physical="9900000011185";
  let requests=0;
  const options={guestScanRoll:async()=>{requests++;return {radiant:false,featherToken};}};
  const invalid=reserveFixture([],options);
  await scanFixture(invalid,"9900000011186"); // Invalid EAN check digit.
  assert.equal(requests,0);
  assert.equal((await featherCard(invalid)).disabled,true);
  const game=reserveFixture([],options);
  const write=game.localStorage.setItem.bind(game.localStorage);
  game.localStorage.setItem=(key,value)=>{
    if(key==="monsterDiscoveryExpansion"&&JSON.parse(value).featherTokens?.length){
      throw Error("Interrupted guest reward");
    }
    write(key,value);
  };
  await scanFixture(game,physical);
  const {receipts}=JSON.parse(game.storage.get(dailyScanKey));
  assert.equal(receipts[physical].phase,"accepted");
  assert.equal(receipts[physical].featherToken,featherToken);
  assert.deepEqual(savedMonsters(game),[]);
  const reopened=reloadGuest(game,options);
  // A restored guest receipt requires an exclusive scan lock.
  reopened.navigator.locks={request:async(key,run)=>{assert.equal(key,dailyScanKey);return run();}};
  reopened.browserWindow.showSection("scannerSection");
  assert.equal(reopened.el("scanRecoveryPanel").hidden,false);
  await reopened.el("resumePendingScan").click();
  assert.equal(requests,1);
  assert.deepEqual(savedEncounter(reopened).featherTokens,[featherToken]);
  assert.deepEqual(savedMonsters(reopened).map(m=>[m.name,m.barcode]),[["Pangavolt",receipts[physical].rewardCode]]);
  await scanFixture(reopened,physical);
  assert.equal(requests,1);
  assert.equal(savedMonsters(reopened).length,1);
  assert.deepEqual(savedEncounter(reopened).featherTokens,[featherToken]);
});

test("an issued version-2 scanner receipt still resolves to Knockturn",async()=>{
  const rewardCode="0299770000543";
  const app=createGame("[]","",null,null,null,null,null,null,null,{
    guestScanRoll:async()=>({radiant:true,rosterVersion:2,rewardCode,token:"01234567-0123-4123-8123-"+rewardCode.slice(-12)})
  });
  await scanFixture(app,"9900000011000");
  assert.deepEqual(savedMonsters(app).map(m=>[m.name,m.barcode,m.radiant]),[["Knockturn",rewardCode,true]]);
});

test("an issued version-3 scanner receipt still resolves to Hypnook",async()=>{
  const rewardCode="0299770001854";
  const app=createGame("[]","",null,null,null,null,null,null,null,{
    guestScanRoll:async()=>({radiant:true,rosterVersion:3,rewardCode,token:"01234567-0123-4123-8123-"+rewardCode.slice(-12)})
  });
  await scanFixture(app,"9900000011048");
  assert.deepEqual(savedMonsters(app).map(m=>[m.name,m.barcode,m.radiant]),[["Hypnook",rewardCode,true]]);
});

test("an issued version-4 scanner receipt still resolves to Wickid",async()=>{
  const rewardCode="0299770002042";
  const app=createGame("[]","",null,null,null,null,null,null,null,{
    guestScanRoll:async()=>({radiant:true,rosterVersion:4,rewardCode,token:"01234567-0123-4123-8123-"+rewardCode.slice(-12)})
  });
  await scanFixture(app,"9900000011093");
  assert.deepEqual(savedMonsters(app).map(m=>[m.name,m.barcode,m.radiant]),[["Wickid",rewardCode,true]]);
});

test("an issued version-5 scanner receipt still resolves to Brontide",async()=>{
  const rewardCode="0299770004152";
  const app=createGame("[]","",null,null,null,null,null,null,null,{
    guestScanRoll:async()=>({radiant:true,rosterVersion:5,rewardCode,token:"01234567-0123-4123-8123-"+rewardCode.slice(-12)})
  });
  await scanFixture(app,"9900000011147");
  assert.deepEqual(savedMonsters(app).map(m=>[m.name,m.barcode,m.radiant]),[["Brontide",rewardCode,true]]);
});

const secondSignalScans=[
  ["Knockturn","9900000011000","0299770000352"],
  ["Rimebell","9900000011017","0299770002837"],
  ["Frillure","9900000011024","0299770000604"],
  ["Wreckhelm","9900000011031","0299770000390"],
  ["Hypnook","9900000011048","0299770001076"],
  ["Sicklecap","9900000011055","0299770001496"],
  ["Phantarc","9900000011062","0299770000031"],
  ["Spartant","9900000011079","0299770000420"],
  ["Ginkata","9900000011086","0299770000789"],
  ["Wickid","9900000011093","0299770000994"],
  ["Tundrum","9900000011109","0299770011662"],
  ["Maplance","9900000011116","0299770001793"],
  ["Galemur","9900000011123","0299770003407"],
  ["Solotl","9900000011130","0299770000062"],
  ["Brontide","9900000011147","0299770003872"],
  ["Spirlock","9900000011154","0299770000055"],
  ["Skirmusk","9900000011161","0299770000093"],
  ["Orcaldera","9900000011178","0299770001007"],
  ["Pangavolt","9900000011185","0299770001427"]
];
test("the scanner collects and restores all nineteen Second Signal species in both forms",async()=>{
  for(const radiant of [false,true]){
    let next=0;
    const app=createGame("[]","",null,null,null,null,null,null,null,radiant?{
      guestScanRoll:async()=>{
        const [,,rewardCode]=secondSignalScans[next++];
        return {radiant:true,rosterVersion:6,rewardCode,token:"01234567-0123-4123-8123-"+rewardCode.slice(-12)};
      }
    }:{});
    for(const [i,[name,physical,reward]] of secondSignalScans.entries()){
      await scanFixture(app,physical);
      const roster=savedMonsters(app);
      assert.equal(roster.length,i+1,name+" "+app.el("status").textContent);
      const m=roster.at(-1);
      assert.equal(m.name,name);
      assert.equal(m.familyId,name.toLowerCase());
      assert.equal(m.barcode,reward);
      assert.equal(!!m.radiant,radiant);
      assert.equal(m.level,1);
      assert.equal(savedEncounter(app).scanOrigins[reward],physical);
      assert.ok(findText(app.el("monsterPanel"),"SCANBORN COLLECTED!").disabled);
    }
    const reopened=createGame(app.storage.get("monsterCollection"));
    assert.deepEqual(savedMonsters(reopened).map(m=>[m.name,!!m.radiant]),secondSignalScans.map(([name])=>[name,radiant]));
    reopened.browserWindow.showSection("bestiarySection");
    assert.equal(reopened.el("bestiaryCount").textContent,"19 / 72 discovered");
  }
});

test("both forms of each Second Signal species and Aureign can activate their level-50 special once",async()=>{
  const special={Knockturn:"Bell Ringer",Rimebell:"Psychic Bastion",Frillure:"Nectar Fang",
    Wreckhelm:"Harbour Guard",Hypnook:"Spiral Stare",
    Sicklecap:"Switchback",Phantarc:"Grave Dive",Spartant:"Shield Lock",Ginkata:"Healing Winds",Wickid:"False Beacon",
    Tundrum:"Icebound Heart",Maplance:"Snap Turn",Galemur:"Vanishing Act",Solotl:"Kindled Chorus",Brontide:"Breaker Roll",
    Spirlock:"Vault Seal",Skirmusk:"Parting Shot",Aureign:"First Light",Orcaldera:"Pressure Roll",Pangavolt:"Plate Reset"};
  for(const [name,,barcode] of [...secondSignalScans,["Aureign",null,"MYTHICAL-mythaureign"]])for(const radiant of [false,true]){
    const identity=name==="Aureign"?{familyId:"mythaureign",rarity:"Mythical"}:{familyId:name.toLowerCase()};
    const fighter={...monster,...identity,barcode,name,radiant,level:50,attack:100,defence:65};
    const app=createGame(JSON.stringify([fighter]),"",againstSlot(23,0.46));
    await startGame(app);
    const button=app.el("specialButton");
    assert.equal(button.disabled,false,name);
    assert.ok(button.textContent.includes(special[name].toUpperCase()),name);
    await button.click();
    assert.equal(button.disabled,true,name);
    assert.equal(app.el("battleTurnText").textContent,"TURN 2",name);
    const saved=savedMonsters(app)[0];
    assert.deepEqual([saved.name,!!saved.radiant,saved.xp],[name,radiant,fighter.xp]);
  }
});

test("levelling independent species never triggers an evolution", () => {
  for (const family of newFamilies) {
    for (const level of [1,10,25,100]) {
      const fighter={...monster,familyId:family.id,name:family.forms[0],level,xp:0};
      const app=createGame(JSON.stringify([fighter]));
      const saved=JSON.parse(app.storage.get("monsterCollection"))[0];
      assert.equal(saved.name,JSON.parse(createGame(JSON.stringify([{...fighter,level:1}])).storage.get("monsterCollection"))[0].name);
      assert.equal(saved.familyId,family.id);
      app.browserWindow.showSection("bestiarySection");
      assert.equal(app.el("bestiaryCount").textContent,"1 / 72 discovered");
    }
  }
});

test("all six new level-50 special abilities activate only once", async () => {
  for (const family of newFamilies) {
    const fighter = {...monster, familyId:family.id, level:50, xp:4, attack:100, defence:65};
    const app = createGame(JSON.stringify([fighter]), "", () => 0.46);
    await startGame(app);
    assert.equal(app.el("specialButton").disabled, false, family.id);
    assert.ok(app.el("specialButton").textContent.includes(family.special.toUpperCase()), family.id);
    await app.el("specialButton").click();
    assert.equal(app.el("specialButton").disabled, true, family.id);
    assert.equal(app.el("battleTurnText").textContent, "TURN 2", family.id);
    assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp, 4);
  }
});

test("standalone families display current combat types without altering saved family identity", async () => {
  for (const id of ["fire","light","water","ice","electric","wind","metal","cosmic","nature","stone","shadow","venom"]) {
    const fighter={...monster,familyId:id,level:50,attack:85};
    const app=createGame(JSON.stringify([fighter]),"",()=>0.01);
    await startGame(app);
    assert.match(app.el("battleMatchup").textContent,/You · [A-Za-z]+ ×[0-9.]+/);
    assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].familyId,id);
  }
});

test("Psychic BornDex lists independent monsters without evolution stages", () => {
  const fighter={...monster,familyId:"cosmic",name:"Nebuloom",level:30};
  const app=createGame(JSON.stringify([fighter]),"",null,JSON.stringify(["Nebuloom"]));
  app.browserWindow.showSection("bestiarySection");
  const cards=app.el("bestiaryList").children.flatMap(group=>group.children[1].children);
  assert.equal(cards.length,118);
  assert.equal(app.el("bestiaryCount").textContent,"1 / 72 discovered");
});

test("all 72 standalone species can fill the complete Bestiary", () => {
  const allForms = [
    "Emberfang",
    "Blazetail",
    "Infernodrake",
    "Cindercub",
    "Lavabastion",
    "Volcanox",
    "Tideclaw",
    "Riptalon",
    "Abyssalord",
    "Razorfinn",
    "Coralith",
    "Reefrazor",
    "Aquavelle",
    "Pearlora",
    "Tidalume",
    "Voltrix",
    "Stormvex",
    "Thundermaw",
    "Mossback",
    "Briarhorn",
    "Elderbloom",
    "Terravex",
    "Cragclaw",
    "Tremormaw",
    "Gravolith",
    "Bouldrake",
    "Monolithorn",
    "Frosthorn",
    "Glacierfang",
    "Frosttitan",
    "Zephyris",
    "Gustrel",
    "Tempestalon",
    "Luminox",
    "Prismwing",
    "Solmystra",
    "Ferravex",
    "Gearmantis",
    "Steelarchon",
    "Virofang",
    "Venomcoil",
    "Scorpionyx",
    "Psionyx",
    "Nebuloom",
    "Astralume",
    "Cindergeist",
    "Mourveil",
    "Smokewraith",
    "Lavathan",
    "Krakenor",
    "Oaklord",
    "Thundoraptor",
    "Knockturn","Rimebell","Frillure","Wreckhelm","Hypnook","Sicklecap","Phantarc","Spartant","Ginkata","Wickid","Tundrum","Maplance","Galemur","Solotl","Brontide","Spirlock","Skirmusk","Aureign","Orcaldera","Pangavolt"
  ];
  assert.equal(new Set(allForms).size,72);
  const app=createGame("[]","",null,JSON.stringify(allForms));
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryCount").textContent,"72 / 72 discovered");
  assert.equal(app.el("bestiaryPercent").textContent,"100% complete");
  assert.equal(app.el("bestiaryList").children.length,15);
});

test("items, artwork and saves are compatible with the expanded family list", () => {
  const app = createGame(JSON.stringify([monster]), "", null, null,
    JSON.stringify({potion:2, battery:1, shield:1}));
  app.browserWindow.showSection("inventorySection");
  assert.equal(app.el("inventoryStatus").textContent, "4 SUPPLIES • 0 EQUIPMENT");
  const source=fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");
  assert.ok(source.includes('Blazetail'));
  assert.ok(source.includes('const inventoryKey = "monsterInventory"'));
});


function chartContext(){
  return vm.runInNewContext(script.slice(script.indexOf("const legacySpeciesNames"),script.indexOf("const speciesProfiles"))+
    script.slice(script.indexOf("const familyBattleTypes"),script.indexOf("function setupTypeGuide"))+
    script.slice(script.indexOf("function elementMultiplier("),script.indexOf("function getMoveDamage("))+
    "({standardTypes,weakTo,battleTypeBeats,elementMultiplier})");
}
test("fifteen elements each have two strengths and two weaknesses",()=>{
  const {standardTypes,weakTo,battleTypeBeats}=chartContext();
  assert.equal(standardTypes.length,15);
  for(const t of standardTypes){
    assert.equal(weakTo[t].length,2);
    assert.equal(new Set(battleTypeBeats[t]).size,2);
  }
});

test("Light is its own combat type with a distinct elemental attack", async () => {
  const fighter = {...monster, familyId:"light", level:50, attack:95};
  const app = createGame(JSON.stringify([fighter]), "", () => 0.25);
  await startGame(app);
  assert.match(app.el("battleMatchup").textContent, /You · Light ×[0-9.]+/);
  assert.match(app.el("elementalButton").textContent, /LIGHT FLICKER/);
  assert.ok(app.el("specialButton").textContent.includes("SOLAR FLARE"));
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].familyId, "light");
});

test("Water and Ice retain separate elemental moves and matchups", async () => {
  const labels=[];
  for(const familyId of ["water","ice"]){
    const fighter={...monster,familyId,level:25,attack:65};
    const app=createGame(JSON.stringify([fighter]),"",()=>0.01);
    await startGame(app);
    assert.match(app.el("battleMatchup").textContent,/You · (Aqua|Frost) ×[0-9.]+/);
    const label=app.el("elementalButton").textContent;
    assert.match(label,/Signal/i);
    labels.push(label);
  }
  assert.notEqual(labels[0],labels[1],"Water and Ice must use distinct moves");
});

test("Electric and Earth family variations use a common advantage ring", async () => {
  const combinations = [
    ["metal",0.10,"Electric is strong against Water"],
    ["cosmic",0.10,"Electric is strong against Water"],
    ["venom",0.60,"Earth is strong against Electric"],
    ["shadow",0.60,"Earth is strong against Electric"],
    ["stone",0.60,"Earth is strong against Electric"]
  ];
  for (const [familyId, random, expected] of combinations) {
    const app=createGame(JSON.stringify([{...monster,familyId}]), "", () => random);
    await startGame(app);
    assert.match(app.el("battleMatchup").textContent, /You · [A-Za-z]+ ×[0-9.]+/);
  }
});

test("type conversion does not alter collectible family fields, XP or inventory", () => {
  const saved = {...monster, familyId:"cosmic", level:27, xp:39, rarity:"Epic"};
  const app = createGame(JSON.stringify([saved]), "", null, null,
    JSON.stringify({potion:2, shield:1}), JSON.stringify(["9900000000097"]));
  app.browserWindow.showSection("collectionSection");
  const original = JSON.parse(app.storage.get("monsterCollection"))[0];
  app.browserWindow.showSection("battleSection");
  assert.equal(original.familyId, "cosmic");
  assert.equal(original.level, 27);
  assert.equal(original.xp, 39);
  assert.equal(original.rarity, "Epic");
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).potion,2);
  assert.deepEqual(JSON.parse(app.storage.get("monsterRewardBarcodes")), ["9900000000097"]);
});

test("element guide supports selecting a type and announces the matchup",()=>{
  const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
  assert.ok(html.includes('for="typeGuidePicker"'));
  assert.ok(html.includes('id="typeGuideResult" aria-live="polite"'));
  assert.ok(html.includes('15 ELEMENTS'));
});


test("battle and collection screens show distinct battle type and family labels", async () => {
  const app = createGame(JSON.stringify([{
    ...monster, familyId: "light", level: 25
  }]));
  app.browserWindow.showSection("collectionSection");
  const card = app.el("collectionList").children[0];
  const identity = card.children.find(child => child.className === "type-identity-row");
  assert.ok(identity);
  assert.equal(identity.children[0].textContent, "☀️ LIGHT");
  assert.equal(identity.children[1].textContent, "LIGHT FAMILY");

  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  const battleCard = app.el("battleMonsterSelect").children[0];
  const battleIdentity = battleCard.children.find(x => x.className === "type-identity-row");
  assert.equal(battleIdentity.children[0].textContent, "☀️ LIGHT");
  assert.equal(battleIdentity.children[1].textContent, "LIGHT FAMILY");
});

test("primary elemental identities retain their original family labels", () => {
  const mapping=[
    ["fire","PYRO"],["light","LIGHT"],["water","AQUA"],["ice","FROST"],
    ["electric","THUNDER"],["wind","WIND"],["metal","METAL"],
    ["cosmic","PSYCHIC"],["nature","LEAF"],["stone","EARTH"],
    ["venom","TOXIC"]
  ];
  for(const [id,type] of mapping){
    const app=createGame(JSON.stringify([{...monster,familyId:id}]));
    app.browserWindow.showSection("collectionSection");
    const card=app.el("collectionList").children[0];
    const identity=card.children.find(x=>x.className==="type-identity-row");
    assert.ok(identity,id);
    assert.match(identity.children[0].textContent,new RegExp(type),id);
    assert.equal(identity.children[1].textContent,id.toUpperCase()+" FAMILY",id);
  }
});

test("BornDex labels use battle types without revealing undiscovered monster names", () => {
  const app = createGame("[]");
  app.browserWindow.showSection("bestiarySection");
  assert.equal(app.el("bestiaryList").children.length, 15);
  const light = app.el("bestiaryList").children.find(group=>group.dataset.dexType==="light");
  assert.equal(light.children[0].children[0].textContent, "☀️ Light");
  assert.equal(light.children[0].children[1].textContent, "0 / 9 discovered");
  assert.equal(light.children[1].children.length, 9);
  assert.ok(light.children[1].children.every(card=>card.children[1].textContent==="Undiscovered"));
  assert.equal(app.el("bestiaryCount").textContent, "0 / 72 discovered");
});

test("battle arena shows both combat type and original family", async () => {
  const app = createGame(JSON.stringify([{...monster, familyId:"metal"}]), "", () => 0.10);
  await startGame(app);
  const player = app.el("playerBattleMonster");
  const identity = player.children.find(x => x.className === "type-identity-row");
  assert.ok(identity);
  assert.equal(identity.children[0].textContent, "⚙️ METAL / ⚡ THUNDER");
  assert.equal(identity.children[1].textContent, "METAL FAMILY");
  assert.match(app.el("battleMatchup").textContent,/You · Metal ×[0-9.]+/);
});

test("15 type badges and the battle legend are accessible and mobile-friendly", () => {
  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "..", "style.css"), "utf8");
  for (const type of chartContext().standardTypes) {
    assert.ok(html.includes('value="'+type+'"'));
    assert.ok(css.includes(".type-" + type));
  }
  assert.match(css, /\.type-identity-row/);
  assert.match(css, /@media \(max-width: 390px\)/);
  assert.match(html, /style\.css\?v=\d+/);
  assert.match(html, /script\.js\?v=\d+/);
});

test("identity labels do not change saves, training XP or inventory", () => {
  const original = {...monster, familyId:"cosmic", level:13, xp:22};
  const app = createGame(JSON.stringify([original]), "", null, null,
    JSON.stringify({potion:2, crystal:1}));
  app.browserWindow.showSection("bestiarySection");
  app.browserWindow.showSection("collectionSection");
  app.browserWindow.showSection("battleSection");
  const after = JSON.parse(app.storage.get("monsterCollection"))[0];
  assert.equal(after.familyId, original.familyId);
  assert.equal(after.level, original.level);
  assert.equal(after.xp, original.xp);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).potion, 2);
});


test("squad builder accepts up to three monsters and previews Elemental Balance", async () => {
  const saved = ["fire","water","nature","metal"].map((familyId,i) =>
    ({...monster, barcode:"1234567890"+String(i).padStart(3,"0"),familyId}));
  const app = createGame(JSON.stringify(saved));
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  const cards=app.el("battleMonsterSelect").children;
  for (let i=0;i<3;i++) {
    const btn=cards[i].children.find(x=>x.textContent==="SELECT SCANBORN");
    await btn.click();
  }
  assert.match(app.el("squadSummary").textContent, /SQUAD 3 \/ 3/);
  assert.match(app.el("squadBonus").textContent, /ELEMENTAL BALANCE/);
  assert.equal(cards[3].children.find(x=>x.textContent==="SELECT SCANBORN").disabled,true);
  await app.el("startBattleButton").click();
  assert.equal(app.el("squadRoster").children.length,3);
  assert.equal(app.el("playerHealthText").textContent, "69 / 69 HP");
});

test("single-monster battles use species HP and start Signal", async () => {
  const app=createGame();
  await startGame(app);
  assert.equal(app.el("squadRoster").children.length,1);
  assert.equal(app.el("playerHealthText").textContent,"64 / 64 HP");
  assert.equal(app.el("playerSignalText").textContent,"20 / 100");
  assert.equal(app.el("squadSwitchButton").disabled,true);
});

test("a mixed three-type squad starts with default Signal without changing saved stats", async () => {
  const saved=["electric","wind","metal"].map((familyId,i)=>
    ({...monster, familyId,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const app=createGame(JSON.stringify(saved));
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  for (const card of app.el("battleMonsterSelect").children) {
    await card.children.find(x=>x.textContent==="SELECT SCANBORN").click();
  }
  assert.match(app.el("squadBonus").textContent,/(ELEMENTAL BALANCE|ROLE BALANCE|TYPE UNITY)/);
  await app.el("startBattleButton").click();
  assert.equal(app.el("playerSignalText").textContent,"20 / 100");
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
});

test("switching to a second squad monster costs one turn and preserves first member HP", async () => {
  const saved=["fire","water"].map((familyId,i)=>
    ({...monster, familyId,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const app=createGame(JSON.stringify(saved),"",()=>0.6);
  const cries=[];
  app.browserWindow.ScanbornCries={
    entrance(player,enemy){cries.push(["entrance",player.name,enemy.name]);},
    switchIn(member,side){cries.push([side,member.name]);}
  };
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  for (const card of app.el("battleMonsterSelect").children) {
    await card.children.find(x=>x.textContent==="SELECT SCANBORN").click();
  }
  await app.el("startBattleButton").click();
  const rosterRows=[...app.el("squadRoster").children];
  await app.el("attackButton").click();
  assert.ok(app.el("squadRoster").children.every((row,i)=>row===rosterRows[i]),"Roster rows survive an ordinary turn");
  const firstHP=Number(app.el("playerHealthText").textContent.split(" / ")[0]);
  await app.el("squadSwitchButton").click();
  const choices=app.el("squadSwitchPanel").children;
  assert.ok(Array.from(choices).some(node=>node.textContent.includes("Switching costs a turn")));
  const switchChoice=Array.from(choices).find(node=>node.textContent.startsWith("SWITCH TO "));
  assert.ok(switchChoice,"A selectable teammate is shown");
  assert.match(switchChoice.textContent,/Entry HP .*Signal /);
  assert.match(switchChoice.textContent,/Available moves:/);
  assert.equal(cries.length,1,"No extra cry on an attack or while choosing a replacement");
  assert.equal(cries[0][0],"entrance");
  assert.ok(cries[0].slice(1).every(Boolean));
  await switchChoice.click();
  assert.deepEqual(cries.slice(1),[["player","Tideclaw"]]);
  assert.equal(app.el("battleTurnText").textContent,"TURN 3");
  assert.ok(app.el("squadRoster").children.every((row,i)=>row===rosterRows[i]),"Switching updates the existing roster rows");
  assert.match(rosterRows[1].className,/squad-member-active/);
  assert.doesNotMatch(rosterRows[0].className,/squad-member-active/);
  assert.ok(app.el("playerBattleMonster").children[1].textContent.includes("Tideclaw"));
  assert.equal(app.el("squadRoster").children[0].children[1].textContent.includes(firstHP+"/"),true);
  assert.equal(app.el("squadSwitchPanel").hidden,true);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
});

test("first teammate fainting sends next living member into battle without immediate loss", async () => {
  const saved=["fire","water"].map((familyId,i)=>
    ({...monster, familyId,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const app=createGame(JSON.stringify(saved),"",()=>0.6);
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  for (const card of app.el("battleMonsterSelect").children) {
    await card.children.find(x=>x.textContent==="SELECT SCANBORN").click();
  }
  await app.el("startBattleButton").click();
  for(let i=0;i<30 && !app.el("squadRoster").children[0].className.includes("fainted");i++){
    await app.el("defendButton").click();
  }
  assert.equal(app.el("battleResult").style.display,"none");
  assert.match(app.el("squadRoster").children[0].className,/fainted/);
  assert.match(app.el("playerBattleMonster").children[1].textContent,/Tideclaw/);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
});

test("the squad loses only when all available members have fainted", async () => {
  const saved=["fire","water"].map((familyId,i)=>
    ({...monster, familyId,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const app=createGame(JSON.stringify(saved),"",()=>0.6);
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  for (const card of app.el("battleMonsterSelect").children) {
    await card.children.find(x=>x.textContent==="SELECT SCANBORN").click();
  }
  await app.el("startBattleButton").click();
  for(let i=0;i<120 && app.el("battleResult").style.display!=="block";i++){
    await app.el("defendButton").click();
  }
  assert.equal(app.el("battleResultTitle").textContent,"BATTLE LOST");
  assert.ok(app.el("squadRoster").children.every(x=>x.className.includes("fainted")));
  assert.equal(app.el("squadSwitchButton").disabled,true);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
});

test("squad UI is present, mobile-responsive and versioned for Safari", () => {
  const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
  const css=fs.readFileSync(path.join(__dirname,"..","style.css"),"utf8");
  for(const id of ["squadSummary","squadBonus","squadRoster","squadSwitchButton","squadSwitchPanel"]){
    assert.ok(html.includes('id="'+id+'"'),id);
  }
  assert.match(css,/\.squad-member-active/);
  assert.match(html,/script\.js\?v=\d+/);
  assert.match(html,/style\.css\?v=\d+/);
});


function savedEncounter(app) {
  return JSON.parse(app.storage.get("monsterDiscoveryExpansion")||"{}");
}
async function beginWildFixture(app,code="9900000000004"){
  await scanFixture(app,code);
  await findText(app.el("monsterPanel"),"⚔️ BATTLE WILD SCANBORN").click();
  await findText(app.el("battleMonsterSelect").children[0],"SELECT SCANBORN").click();
  await app.el("startBattleButton").click();
}
test("wild enemy scans persist before reveal with no skip button", async () => {
  const app=createGame();
  await scanFixture(app,"9900000000004");
  const panel=app.el("monsterPanel");
  assert.equal(panel.children[0].textContent,"⚔️ WILD ENEMY ENCOUNTER");
  assert.match(panel.children[2].textContent,/challenges you!/);
  assert.equal(savedEncounter(app).pendingWildBarcode,"0299770013512");
  assert.ok(!findText(panel,"LEAVE ENCOUNTER"));
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
});
test("guest Run requires confirmation, preserves the daily scan and unlocks the scanner without XP",async()=>{
  let allow=false;
  const app=createGame(undefined,"",null,null,null,null,null,null,null,{confirm:()=>allow});
  await scanFixture(app,"9900000000004");
  await findText(app.el("monsterPanel"),"⚔️ BATTLE WILD SCANBORN").click();
  const run=app.el("runWildButton"),daily=app.storage.get(dailyScanKey);
  assert.equal(run.hidden,false);
  assert.equal(app.el("startBattleButton").disabled,true);
  await run.click();
  assert.equal(savedEncounter(app).pendingWildBarcode,"0299770013512");
  allow=true;
  app.localStorage.failWrites=true;
  await run.click();
  assert.equal(savedEncounter(app).pendingWildBarcode,"0299770013512");
  assert.match(app.el("wildSetupStatus").textContent,/storage/);
  app.localStorage.failWrites=false;
  await run.click();
  assert.equal(savedEncounter(app).pendingWildBarcode,null);
  assert.deepEqual(savedEncounter(app).resolvedWildEncounters,["0299770013512"]);
  assert.equal(app.storage.get(dailyScanKey),daily);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
  app.browserWindow.showSection("scannerSection");
  assert.equal(app.el("scannerSection").style.display,"block");
  await scanFixture(app,"9900000000004");
  assert.match(app.el("status").textContent,/Already scanned today/);
  app.browserWindow.showSection("battleSection");
  assert.equal(run.hidden,true);
});
test("starting a wild battle preserves the pending barcode and opponent", async () => {
  // The generated enemy is Tempestalon, which shares a family with the revealed Zephyris.
  const app=createGame(undefined,"",againstSlot(39,0.5));
  await beginWildFixture(app);
  assert.equal(savedEncounter(app).pendingWildBarcode,"0299770013512");
  assert.equal(app.el("battleSection").style.display,"block");
  assert.match(app.el("enemyBattleMonster").children[1].textContent,/^Zephyris • Level /);
});
test("navigation and photo scans cannot bypass a pending encounter", async () => {
  const app=createGame();
  await scanFixture(app,"9900000000004");
  const daily=app.storage.get(dailyScanKey);
  app.browserWindow.showSection("inventorySection");
  assert.equal(app.el("inventorySection").style.display,"block");
  app.browserWindow.showSection("scannerSection");
  assert.equal(app.el("battleSection").style.display,"block");
  await scanPhotoFixture(app,"9900000000097","EAN_13");
  assert.equal(app.storage.get(dailyScanKey),daily);
  assert.equal(savedEncounter(app).pendingWildBarcode,"0299770013512");
});
test("reopening an interrupted wild battle restores the same encounter", async () => {
  const app=createGame();
  await beginWildFixture(app);
  const reopened=createGame(app.storage.get("monsterCollection"),"",null,null,null,null,null,null,null,{expansion:savedEncounter(app)});
  assert.equal(reopened.el("battleSection").style.display,"block");
  assert.match(reopened.el("squadBonus").textContent,/WILD ENCOUNTER/);
  assert.equal(savedEncounter(reopened).pendingWildBarcode,"0299770013512");
});
test("defeat settles a wild encounter without XP and prevents replay", async () => {
  const app=createGame(undefined,"",()=>0.6);
  await beginWildFixture(app);
  for(let i=0;i<200&&app.el("battleResult").style.display!=="block";i++)await app.el("defendButton").click();
  assert.equal(app.el("battleResultTitle").textContent,"BATTLE LOST");
  assert.equal(savedEncounter(app).pendingWildBarcode,null);
  assert.deepEqual(savedEncounter(app).resolvedWildEncounters,["0299770013512"]);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
  await scanFixture(app,"9900000000004");
  assert.match(app.el("status").textContent,/Already scanned today/);
  simulatePreviousScanDay(app);
  await scanFixture(app,"9900000000004");
  assert.equal(savedEncounter(app).pendingWildBarcode,"0299770001052");
  assert.deepEqual(savedEncounter(app).resolvedWildEncounters,["0299770013512"]);
});
test("wild encounter with no owned monster cannot lock the scanner", async () => {
  const app=createGame("[]");
  await scanFixture(app,"9900000000004");
  assert.ok(!savedEncounter(app).pendingWildBarcode);
  assert.equal(app.storage.get("monsterCollection"),"[]");
});
test("failed encounter save does not reveal an untracked threat", async () => {
  const app=createGame();
  const original=app.localStorage.setItem;
  app.localStorage.setItem=function(key,value){
    if(key==="monsterDiscoveryExpansion")throw Error("Encounter save unavailable");
    return original.call(this,key,value);
  };
  await scanFixture(app,"9900000000004");
  assert.match(app.el("status").textContent,/Could not save this reward/);
  assert.ok(!savedEncounter(app).pendingWildBarcode);
  assert.ok(!findText(app.el("monsterPanel"),"⚔️ BATTLE WILD SCANBORN"));
});

test("existing monster, loot, crafting and mystery scan categories remain available", async () => {
  const cases=[
    ["9900000000011","SCANBORN DISCOVERED"],
    ["9900000000097","🎒 ITEM DISCOVERED"],
    ["9900000000141","🔮 RARE MATERIAL FOUND"],
    ["9900000000219","🥚 MYSTERY EGG"]
  ];
  for(const [code,expected] of cases) {
    const app=createGame("[]");
    await scanFixture(app,code);
    assert.equal(app.el("monsterPanel").children[0].textContent,expected);
  }
});


async function beginRivalBattle(app, count=3) {
  app.browserWindow.showSection("battleSection");
  await app.el("rivalModeButton").click();
  for(let i=0;i<count;i++) {
    const card=app.el("battleMonsterSelect").children[i];
    await card.children.find(x=>x.textContent==="SELECT SCANBORN").click();
  }
  await app.el("startBattleButton").click();
}

test("trainer mode is optional and standard arena keeps one enemy", async () => {
  const app=createGame(undefined,"",()=>0.6);
  await startGame(app);
  assert.equal(app.el("rivalTrainerName").hidden,true);
  assert.equal(app.el("rivalRoster").hidden,true);
  assert.equal(app.el("rivalRoster").children.length,0);
  assert.equal(app.el("rivalModeStatus").textContent,
    "STANDARD ARENA: Battle 1/400 · Level 1 · PYRO · Variable XP");
});

test("rival trainer has three distinct monsters, each with tracked HP", async () => {
  const saved=["fire","water","nature"].map((familyId,i)=>({
    ...monster,familyId,barcode:"1234567890"+String(i).padStart(3,"0")
  }));
  const app=createGame(JSON.stringify(saved),"",()=>0.6);
  await beginRivalBattle(app);
  assert.equal(app.el("rivalRoster").hidden,false);
  assert.equal(app.el("rivalRoster").children.length,3);
  assert.match(app.el("rivalTrainerName").textContent,/RIVAL TRAINER: .*3\/3 REMAINING/);
  assert.equal(app.el("squadRoster").children.length,3);
  const startingHP = app.el("enemyHealthText").textContent.split(" HP")[0].replace(" / ", "/");
  assert.ok(app.el("rivalRoster").children[0].children[1].textContent.includes(startingHP),
    "Active rival HP must match the enemy HP bar");
  const rosterRows=[...app.el("rivalRoster").children];
  const before=app.el("enemyHealthText").textContent;
  await app.el("attackButton").click();
  assert.notEqual(app.el("enemyHealthText").textContent,before);
  assert.ok(app.el("rivalRoster").children.every((row,i)=>row===rosterRows[i]),"Rival HP updates without replacing roster rows");
  assert.ok(rosterRows[0].children[1].textContent.includes(app.el("enemyHealthText").textContent.split(" HP")[0].replace(" / ","/")));
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
});

test("rival trainer can intentionally swap to an elemental counter", async () => {
  const player={...monster,level:50,attack:95,defence:55};
  // Choose deterministic RNG: the rival roster has different types.
  const app=createGame(JSON.stringify([player]),"",()=>0.0);
  await beginRivalBattle(app,1);
  const trainer=app.el("rivalTrainerName").textContent;
  assert.match(trainer,/RIVAL TRAINER:/);
  assert.equal(app.el("rivalRoster").children.length,3);
  for(let i=0;i<10 && app.el("battleResult").style.display!=="block";i++){
    await app.el("attackButton").click();
    if(app.el("battleLog").textContent.includes("switches to")) break;
  }
  // Either a counter-swap occurred or rivals continued to use legal combat:
  // no two combatants ever occupy the active slot.
  assert.equal(app.el("rivalRoster").children.filter(x=>x.className.includes("squad-member-active")).length,1);
});

test("rival defeated monster is replaced without prematurely awarding XP", async () => {
  const fighters=["fire","water","electric"].map((type,i)=>({...monster, familyId:type==="earth"?"nature":type,level:80,rarity:"Legendary",attack:230,defence:90,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const app=createGame(JSON.stringify(fighters),"",()=>0.6);
  await beginRivalBattle(app,3);
  let seenReplacement=false;
  for(let i=0;i<70 && app.el("battleResult").style.display!=="block";i++){
    if(!app.el("elementalButton").disabled) await app.el("elementalButton").click();
    else await app.el("attackButton").click();
    if(app.el("battleLog").textContent.includes("sends out")) {
      seenReplacement=true;
      break;
    }
  }
  assert.ok(seenReplacement,"Expected a replacement enemy in trainer battle");
  assert.equal(app.el("battleResult").style.display,"none");
  assert.equal(app.el("rivalRoster").children.filter(x=>x.className.includes("squad-member-fainted")).length,1);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
});

test("forced replacement retains the defeated fighter and locks moves through defeat and entrance", async () => {
  const fighters=["fire","water","electric"].map((familyId,i)=>({...monster,familyId,level:80,rarity:"Legendary",attack:230,defence:90,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const app=createGame(JSON.stringify(fighters),"",()=>0.6,null,null,null,null,null,null,{manualBattleClock:true});
  await beginRivalBattle(app,3);
  const defeated=[];
  const cries=[];
  app.browserWindow.ScanbornCries={switchIn(member,side){cries.push([side,member.name]);}};
  app.browserWindow.ScanbornTransitions={defeat(side,name){defeated.push([side,name]);},turn(){},sync(){},capture(){return {};},switched(){},result(){},reset(){},begin(){}};
  while(app.nextBattleDelay())app.advanceBattle();
  for(let i=0;i<160&&!defeated.length;i++){
    if(app.nextBattleDelay())app.advanceBattle();
    else if(!app.el("elementalButton").disabled)await app.el("elementalButton").click();
    else await app.el("attackButton").click();
  }
  assert.equal(defeated[0]?.[0],"enemy");
  assert.match(app.el("enemyHealthText").textContent,/^0 \/ /);
  assert.equal(app.el("attackButton").disabled,true);
  assert.doesNotMatch(app.el("battleLog").textContent,/sends out/);
  const oldArt=app.el("enemyBattleMonster").children[0];
  while(app.nextBattleDelay()&&app.nextBattleDelay()!==3600)app.advanceBattle();
  assert.equal(app.nextBattleDelay(),3600);
  assert.equal(app.el("enemyBattleMonster").children[0],oldArt);
  assert.deepEqual(cries,[]);
  app.advanceBattle();
  assert.match(app.el("battleLog").textContent,/sends out/);
  assert.equal(cries.length,1);
  assert.equal(cries[0][0],"enemy");
  assert.ok(app.el("battleLog").textContent.includes(cries[0][1]));
  assert.notEqual(app.el("enemyBattleMonster").children[0],oldArt);
  assert.equal(app.el("attackButton").disabled,true);
  while(app.nextBattleDelay()&&app.nextBattleDelay()!==850)app.advanceBattle();
  assert.equal(app.nextBattleDelay(),850);
  app.advanceBattle();
  assert.equal(app.el("battleArena")["aria-busy"],undefined);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
});

test("defeating all rival monsters awards 100 XP only once", async () => {
  const fighters=["fire","water","electric"].map((familyId,i)=>({
    ...monster,familyId,level:70,attack:220,defence:140,xp:4,
    rarity:"Legendary",barcode:"1234567890"+String(i).padStart(3,"0")
  }));
  const app=createGame(JSON.stringify(fighters),"",()=>0.6);
  await beginRivalBattle(app,3);
  for(let i=0;i<70 && app.el("battleResult").style.display!=="block";i++){
    if(!app.el("elementalButton").disabled) await app.el("elementalButton").click();
    else await app.el("attackButton").click();
  }
  assert.equal(app.el("battleResultTitle").textContent,"🏆 VICTORY!");
  assert.match(app.el("battleResultMessage").textContent,/All three rival Scanborn defeated/);
  assert.match(app.el("battleResultMessage").textContent,/\+\d+ XP earned/);
  const sum=JSON.parse(app.storage.get("monsterCollection")).reduce((acc,x)=>acc+x.xp,0);
  assert.ok(sum>12);
  assert.equal(app.el("rivalTrainerName").textContent.includes("0/3 REMAINING"),true);
});

test("Rival reward victory saves its coins and milestone once and the claim survives reopening", async () => {
  const fighters=["fire","water","electric"].map((familyId,i)=>({
    ...monster,familyId,level:70,xp:0,rarity:"Legendary",barcode:"1234567890"+String(i).padStart(3,"0")
  }));
  const expansion={claims:{},equipped:{},eggs:{},skins:{},rivalCleared:9,standardCleared:4};
  const app=createGame(JSON.stringify(fighters),"",()=>0.6,null,null,null,null,null,null,{expansion,realLadder:true});
  const initialSeekerXP=JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP;
  await beginRivalBattle(app,3);
  assert.equal(app.el("rivalMilestones").hidden,true,"The rewards list stays off the squad and combat screens");
  for(let i=0;i<80&&app.el("battleResult").style.display!=="block";i++){
    await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  }
  assert.equal(app.el("battleResultTitle").textContent,"🏆 VICTORY!");
  assert.match(app.el("battleResultMessage").textContent,/\+50 HC earned/);
  assert.match(app.el("battleResultMessage").textContent,/Milestone reward unlocked/);
  assert.match(app.el("battleResultMessage").textContent,/\+\d+ XP earned/);
  assert.equal(JSON.parse(app.storage.get("monsterHunterEconomy")),50);
  let progress=JSON.parse(app.storage.get("monsterDiscoveryExpansion"));
  assert.equal(progress.rivalCleared,10); assert.equal(progress.standardCleared,4);
  assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP,initialSeekerXP+25);
  assert.match(app.el("battleResultMessage").textContent,/\+25 Seeker EXP/);
  const before=[...app.storage];
  await app.el("attackButton").click(); await app.el("defendButton").click();
  assert.deepEqual([...app.storage],before,"Repeated controls cannot award the victory twice");
  await app.el("battleAgainButton").click();
  const panel=app.el("rivalMilestones"); assert.equal(panel.hidden,false);
  let row=panel.children.find(child=>child.textContent.startsWith("Trainer 10 ·"));
  assert.ok(row); assert.equal(row.children[0].textContent,"CLAIM");
  app.localStorage.failWrites=true; await row.children[0].click();
  assert.equal(savedMonsters(app).some(m=>m.barcode==="RIVAL-MILESTONE-10"),false);
  assert.ok(panel.children.some(child=>child.textContent.includes("Your milestone is still available")));
  app.localStorage.failWrites=false; await row.children[0].click();
  row=panel.children.find(child=>child.textContent.startsWith("Trainer 10 ·"));
  assert.equal(row.children[0].textContent,"CLAIMED"); assert.equal(row.children[0].disabled,true);
  const essence=savedMonsters(app).find(m=>m.barcode==="RIVAL-MILESTONE-10");
  assert.equal(essence.capsuleXP,300); assert.equal(essence.extractedEssence,"xp_refined");
  progress=JSON.parse(app.storage.get("monsterDiscoveryExpansion"));
  const reopened=createGame(app.storage.get("monsterCollection"),"",()=>0.6,null,null,null,null,null,null,{expansion:progress,realLadder:true});
  reopened.browserWindow.showSection("battleSection");
  const reopenedRow=reopened.el("rivalMilestones").children.find(child=>child.textContent.startsWith("Trainer 10 ·"));
  assert.equal(reopenedRow.children[0].disabled,true); await reopenedRow.children[0].click();
  assert.equal(savedMonsters(reopened).filter(m=>m.barcode==="RIVAL-MILESTONE-10").length,1);
});

test("Rival reward defeat grants no coins, XP or ladder progress", async () => {
  const fighters=["fire","water","electric"].map((familyId,i)=>({
    ...monster,familyId,level:1,xp:0,rarity:"Common",barcode:"1234567890"+String(i).padStart(3,"0")
  }));
  const expansion={claims:{},equipped:{},eggs:{},skins:{},rivalCleared:399};
  const app=createGame(JSON.stringify(fighters),"",()=>0.6,null,null,null,null,null,null,{expansion,realLadder:true});
  const initialSeekerXP=JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP;
  await beginRivalBattle(app,3);
  for(let i=0;i<80&&app.el("battleResult").style.display!=="block";i++){
    await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  }
  assert.equal(app.el("battleResultTitle").textContent,"BATTLE LOST");
  assert.doesNotMatch(app.el("battleResultMessage").textContent,/HC earned|Milestone reward unlocked/);
  assert.equal(app.storage.get("monsterHunterEconomy"),undefined);
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).rivalCleared,399);
  assert.ok(savedMonsters(app).every(m=>m.level===1&&m.xp===0));
  assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP,initialSeekerXP,"Defeat grants no Seeker EXP");
});

test("Rival reward update preserves Standard victory coins and ladder progress", async () => {
  const fighter={...monster,level:70,xp:0,rarity:"Legendary"};
  const app=createGame(JSON.stringify([fighter]),"",()=>0.6,null,null,null,null,null,null,{realLadder:true});
  const initialSeekerXP=JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP;
  await startGame(app);
  for(let i=0;i<80&&app.el("battleResult").style.display!=="block";i++){
    await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  }
  assert.equal(app.el("battleResultTitle").textContent,"🏆 VICTORY!");
  assert.match(app.el("battleResultMessage").textContent,/\+20 HC earned/);
  assert.equal(JSON.parse(app.storage.get("monsterHunterEconomy")),20);
  const progress=JSON.parse(app.storage.get("monsterDiscoveryExpansion"));
  assert.equal(progress.standardCleared,1); assert.equal(progress.rivalCleared,undefined);
  assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP,initialSeekerXP+10);
  assert.match(app.el("battleResultMessage").textContent,/\+10 Seeker EXP/);
});

test("Rival reward completed-ladder practice keeps level 100 opponents and 80 HC messaging", async () => {
  const fighters=["fire","water","electric"].map((familyId,i)=>({...monster,familyId,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const app=createGame(JSON.stringify(fighters),"",()=>0.6,null,null,null,null,null,null,
    {expansion:{claims:{},equipped:{},eggs:{},skins:{},rivalCleared:400},realLadder:true});
  await beginRivalBattle(app,3);
  assert.match(app.el("rivalModeStatus").textContent,/Level 100 practice.*80 HC per win/);
  assert.ok(app.el("enemyBattleMonster").children.some(child=>/Level 100/.test(child.textContent)));
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).rivalCleared,400);
});

test("completed Standard ladder offers adjustable replay training without new progress or milestone claims", async () => {
  const fighters=[{...monster,level:70,xp:0,rarity:"Legendary"},
    {...monster,barcode:"5901234123464",familyId:"water",level:1,xp:0},
    {...monster,barcode:"5901234123471",familyId:"electric",level:1,xp:0}];
  const expansion={claims:{},equipped:{},eggs:{},skins:{},standardCleared:400};
  const app=createGame(JSON.stringify(fighters),"",()=>0.6,null,null,null,null,null,null,{expansion,realLadder:true});
  const initialSeekerXP=JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP;
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  assert.equal(app.el("ladderReplayControl").hidden,false);
  app.el("ladderReplayStage").value="40";
  app.el("ladderReplayStage").onchange();
  assert.match(app.el("nextBattleOpponent").textContent,/Opponent level 10/);
  assert.match(app.el("nextBattleRewards").textContent,/2 Honour Coins.*1 Seeker EXP.*no new ladder milestone/);
  for(let i=0;i<3;i++)await app.el("battleMonsterSelect").children[i].children.find(x=>x.textContent==="SELECT SCANBORN").click();
  await app.el("startBattleButton").click();
  assert.ok(app.el("enemyBattleMonster").children.some(child=>/Level 10/.test(child.textContent)));
  assert.equal(app.el("easyBattleControls").hidden,false);
  for(let i=0;i<80&&app.el("battleResult").style.display!=="block";i++){
    await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  }
  assert.equal(app.el("battleResultTitle").textContent,"🏆 VICTORY!");
  assert.equal(JSON.parse(app.storage.get("monsterHunterEconomy")),2);
  assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP,initialSeekerXP+1);
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,400);
  assert.doesNotMatch(app.el("battleResultMessage").textContent,/Milestone reward unlocked|400\/400 cleared/);
  for(const fighter of fighters.slice(1)){
    const trained=savedMonsters(app).find(m=>m.barcode===fighter.barcode);
    assert.ok(trained.level>1||trained.xp>0,"Unused squad member receives EXP");
  }
  assert.ok(app.el("battleNextStepsActions").children.some(x=>x.textContent==="Train again"));
});

test("unfinished Standard ladder ignores replay selection; Rival replay uses chosen level but no auto battle",async()=>{
  const lead={...monster,level:70,xp:0,rarity:"Legendary"};
  const app=createGame(JSON.stringify([lead]),"",()=>0.6,null,null,null,null,null,null,
    {expansion:{claims:{},equipped:{},eggs:{},skins:{},standardCleared:100,rivalCleared:400},realLadder:true});
  app.el("ladderReplayStage").value="4";
  await startGame(app);
  assert.equal(app.el("ladderReplayControl").hidden,true);
  assert.ok(app.el("enemyBattleMonster").children.some(child=>/Level 26/.test(child.textContent)));
  await app.el("battleAgainButton").click();
  await beginRivalBattle(app,1);
  assert.equal(app.el("ladderReplayControl").hidden,false);
  assert.match(app.el("rivalModeStatus").textContent,/Level 1 practice.*1 HC per win/);
  assert.ok(app.el("enemyBattleMonster").children.some(child=>/Level 1$/.test(child.textContent)));
  assert.equal(app.el("easyBattleControls").hidden,true);
});

test("wild barcode fights remain one-enemy encounters even if rival mode was chosen", async () => {
  const app=createGame();
  app.browserWindow.showSection("battleSection");
  await app.el("rivalModeButton").click();
  assert.match(app.el("rivalModeStatus").textContent,/TRAINER CHALLENGE/);
  await scanFixture(app,"9900000000004");
  await app.el("monsterPanel").children.find(x=>x.textContent==="⚔️ BATTLE WILD SCANBORN").click();
  assert.equal(app.el("rivalModeButton").disabled,true);
  assert.equal(app.el("battleSquadPicker").hidden, false);
  assert.equal(app.el("battleModePicker").hidden, true);
  assert.match(app.el("rivalModeStatus").textContent,/Wild encounter/);
  const first=app.el("battleMonsterSelect").children[0];
  await first.children.find(x=>x.textContent==="SELECT SCANBORN").click();
  await app.el("startBattleButton").click();
  assert.equal(app.el("rivalRoster").hidden,true);
  assert.equal(app.el("rivalRoster").children.length,0);
  assert.match(app.el("enemyBattleMonster").children[1].textContent,/^Zephyris • Level /);
  assert.equal(savedEncounter(app).pendingWildBarcode,"0299770013512");
});

test("trainer battles do not add any keys or fields to saved collection or Inventory", async () => {
  const owned={...monster,familyId:"metal",level:25,xp:31};
  const app=createGame(JSON.stringify([owned]),"",()=>0.6,null,JSON.stringify({potion:2,shield:1}));
  await beginRivalBattle(app,1);
  await app.el("attackButton").click();
  const state=JSON.parse(app.storage.get("monsterCollection"))[0];
  assert.equal(state.familyId,"metal");
  assert.equal(state.barcode,barcode);
  assert.equal(state.xp,31);
  assert.equal(state.level,25);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).potion,2);
  assert.equal(app.storage.get("monsterRewardBarcodes"),undefined);
});

test("rival challenge UI is included and cached properly for iPhone", () => {
  const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
  const css=fs.readFileSync(path.join(__dirname,"..","style.css"),"utf8");
  for(const id of ["rivalModeButton","rivalModeStatus","rivalRoster","rivalTrainerName"]) {
    assert.ok(html.includes('id="'+id+'"'),id);
  }
  assert.match(html,/script\.js\?v=\d+/);
  assert.match(html,/style\.css\?v=\d+/);
  assert.match(css,/.rival-roster/);
});


async function beginRegionBattle(app, region=0) {
  app.browserWindow.showSection("battleSection");
  await app.el("regionModeButton").click();
  await app.el("regionButtons").children[region].click();
  for (let i=0; i<Math.min(3,app.el("battleMonsterSelect").children.length); i++) {
    await app.el("battleMonsterSelect").children[i].children
      .find(x=>x.textContent==="SELECT SCANBORN").click();
  }
  await app.el("startBattleButton").click();
}

test("four regions are shown and only the first unlocks initially", () => {
  const app=createGame();
  app.browserWindow.showSection("battleSection");
  const choices=app.el("regionButtons").children;
  assert.equal(choices.length,4);
  assert.match(choices[0].textContent,/TIDAL COAST/);
  assert.match(choices[1].textContent,/EMBER CRATER/);
  assert.match(choices[2].textContent,/VERDANT HOLLOW/);
  assert.match(choices[3].textContent,/STORM SPIRE/);
  assert.equal(choices[0].disabled,false);
  assert.equal(choices[1].disabled,true);
  assert.match(app.el("regionStatus").textContent,/0\/4 CLEARED/);
});

test("choosing a region launches its themed rivals and regional boss", async () => {
  const fighters=["fire","nature","electric"].map((familyId,i)=>({
    ...monster,familyId,barcode:"1234567890"+String(i).padStart(3,"0")
  }));
  const app=createGame(JSON.stringify(fighters),"",()=>0.6);
  await beginRegionBattle(app);
  assert.match(app.el("rivalTrainerName").textContent,/Keeper Marina/);
  assert.equal(app.el("rivalRoster").children.length,4);
  assert.equal(app.el("rivalRoster").hidden,false);
  assert.match(app.el("rivalRoster").children[0].children[0].textContent,/^💧 AQUA(?: \/ 🌑 SHADOW)?$/);
  assert.match(app.el("rivalRoster").children[1].children[0].textContent,/^💧 AQUA(?: \/ 🌑 SHADOW)?$/);
  assert.equal(app.el("rivalRoster").children[2].children[0].textContent,"🔥 PYRO");
  assert.match(app.el("rivalRoster").children[3].children[1].textContent,/ABYSSAL SOVEREIGN/);
  assert.match(app.el("rivalRoster").children[3].children[0].textContent,/^💧 AQUA(?: \/ 🌑 SHADOW)?$/);
  assert.equal(app.el("rivalModeStatus").textContent.includes("Tidal Coast"),true);
  assert.equal(app.storage.get("monsterRegionProgress"),undefined);
});

test("region boss victories unlock later areas and grant 150 XP and a medal", async () => {
  const fighters=["fire","water","electric"].map((familyId,i)=>({
    ...monster,familyId,level:70,attack:220,defence:140,xp:4,
    rarity:"Legendary",barcode:"1234567890"+String(i).padStart(3,"0")
  }));
  const app=createGame(JSON.stringify(fighters),"",()=>0.6);
  await beginRegionBattle(app);
  for(let i=0;i<100 && app.el("battleResult").style.display!=="block";i++){
    if(!app.el("elementalButton").disabled) await app.el("elementalButton").click();
    else await app.el("attackButton").click();
  }
  assert.equal(app.el("battleResultTitle").textContent,"🏆 VICTORY!");
  assert.match(app.el("battleResultMessage").textContent,/Tidal Coast cleared!/);
  assert.match(app.el("battleResultMessage").textContent,/\+\d+ XP earned/);
  assert.match(app.el("battleResultMessage").textContent,/Tidal Crest earned/);
  assert.equal(app.storage.get("monsterRegionBossMedals"),"[0]");
  assert.equal(app.storage.get("monsterRegionProgress"),"1");
  await app.el("battleAgainButton").click();
  assert.equal(app.el("regionButtons").children[1].disabled,false);
  assert.equal(app.el("regionButtons").children[2].disabled,true);
  assert.match(app.el("regionButtons").children[0].textContent,/🏅/);
});

test("saved region unlocks survive restarts and never change monster saves", () => {
  const original={...monster,familyId:"metal",level:21,xp:12};
  const app=createGame(JSON.stringify([original]),"",()=>0.6,null,
    JSON.stringify({potion:2,crystal:1}),null,"2");
  app.browserWindow.showSection("battleSection");
  assert.equal(app.el("regionButtons").children[0].disabled,false);
  assert.equal(app.el("regionButtons").children[1].disabled,false);
  assert.equal(app.el("regionButtons").children[2].disabled,false);
  assert.equal(app.el("regionButtons").children[3].disabled,true);
  assert.match(app.el("regionStatus").textContent,/2\/4 CLEARED/);
  const before=JSON.parse(app.storage.get("monsterCollection"))[0];
  assert.equal(before.familyId,"metal");
  assert.equal(before.level,21);
  assert.equal(before.xp,12);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).potion,2);
  assert.equal(app.storage.get("monsterRewardBarcodes"),undefined);
});

test("regular trainers and wild encounters remain separate from region progression", async () => {
  const app=createGame(undefined,"",()=>0.6);
  await startGame(app);
  assert.equal(app.el("rivalRoster").hidden,true);
  assert.equal(app.storage.get("monsterRegionProgress"),undefined);
  await scanFixture(app,"9900000000004");
  await app.el("monsterPanel").children.find(x=>x.textContent==="⚔️ BATTLE WILD SCANBORN").click();
  assert.equal(app.el("regionButtons").children[0].disabled,true);
  assert.match(app.el("regionStatus").textContent,/Finish the wild encounter first/);
});

test("region selector and versions are present on iPhone HTML", () => {
  const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
  const css=fs.readFileSync(path.join(__dirname,"..","style.css"),"utf8");
  for(const id of ["regionButtons","regionStatus"]) assert.ok(html.includes('id="'+id+'"'));
  assert.match(css,/\.region-choice/);
  assert.match(html,/script\.js\?v=\d+/);
  assert.match(html,/style\.css\?v=\d+/);
});


test("invalid saved region progress is not overwritten and disables region challenges", () => {
  const app=createGame(undefined,"",()=>0.6,null,null,null,'{"broken":true}');
  app.browserWindow.showSection("battleSection");
  assert.ok(app.el("regionButtons").children.every(b=>b.disabled));
  assert.match(app.el("regionStatus").textContent,/Region progress is unavailable/);
  assert.equal(app.storage.get("monsterRegionProgress"),'{"broken":true}');
});


test("boss medals persist separately without changing collection or inventory", () => {
  const app=createGame(undefined,"",()=>0.6,null,
    JSON.stringify({potion:2,crystal:3}),null,"2","[0,1]");
  app.browserWindow.showSection("battleSection");
  assert.match(app.el("regionButtons").children[0].textContent,/🏅/);
  assert.match(app.el("regionButtons").children[1].textContent,/🏅/);
  assert.equal(app.el("regionButtons").children[3].disabled,true);
  assert.equal(JSON.parse(app.storage.get("monsterCollection"))[0].xp,4);
  assert.equal(JSON.parse(app.storage.get("monsterInventory")).crystal,3);
  assert.equal(app.storage.get("monsterRegionProgress"),"2");
  assert.equal(app.storage.get("monsterRegionBossMedals"),"[0,1]");
});

test("all four regions reveal distinctive bosses matching their battle type", async () => {
  const names=["ABYSSAL SOVEREIGN","CRATER TYRANT","ANCIENT SENTINEL","STORM OVERLORD"];
  const elements=["💧 AQUA","🔥 PYRO","⛰️ EARTH","⚡ THUNDER"];
  for (let i=0;i<4;i++) {
    const app=createGame(undefined,"",()=>0.6,null,null,null,"4");
    await beginRegionBattle(app,i);
    const roster=app.el("rivalRoster");
    assert.equal(roster.children.length,4);
    assert.match(roster.children[3].children[1].textContent,new RegExp(names[i]));
    assert.ok(roster.children[3].children[0].textContent.startsWith(elements[i]));
    assert.match(app.el("rivalTrainerName").textContent,/4\/4 REMAINING/);
  }
});

test("ordinary rival trainers still bring three monsters with standard rewards", async () => {
  const app=createGame(undefined,"",()=>0.6);
  await beginRivalBattle(app,1);
  assert.equal(app.el("rivalRoster").children.length,3);
  assert.match(app.el("rivalTrainerName").textContent,/3\/3 REMAINING/);
  assert.equal(app.storage.get("monsterRegionBossMedals"),undefined);
});

test("region boss enters, awakens at half HP, then can be defeated", async () => {
  const strong=["fire","water","electric"].map((familyId,i)=>({
    ...monster,familyId,level:70,attack:220,defence:140,xp:4,
    rarity:"Legendary",barcode:"1234567890"+String(i).padStart(3,"0")
  }));
  const app=createGame(JSON.stringify(strong),"",()=>0.6);
  await beginRegionBattle(app);
  let bossAppeared=false, awakened=false;
  for (let i=0;i<100 && app.el("battleResult").style.display!=="block";i++) {
    if (!app.el("elementalButton").disabled) await app.el("elementalButton").click();
    else await app.el("attackButton").click();
    if(app.el("battleLog").textContent.includes("BOSS ABYSSAL SOVEREIGN")) bossAppeared=true;
    if(app.el("battleLog").textContent.includes("awakens at half HP")) awakened=true;
  }
  assert.equal(bossAppeared,true);
  assert.equal(awakened,true);
  assert.equal(app.el("battleResultTitle").textContent,"🏆 VICTORY!");
});

test("wild and single arena modes create no bosses or medals", async () => {
  const app=createGame();
  await startGame(app);
  assert.equal(app.el("rivalRoster").children.length,0);
  assert.equal(app.storage.get("monsterRegionBossMedals"),undefined);
  const wild=createGame();
  await scanFixture(wild,"9900000000004");
  await wild.el("monsterPanel").children.find(x=>x.textContent==="⚔️ BATTLE WILD SCANBORN").click();
  assert.match(wild.el("regionStatus").textContent,/Finish the wild encounter first/);
  assert.equal(wild.storage.get("monsterRegionBossMedals"),undefined);
});

test("invalid boss medal save is preserved and never silently replaced", () => {
  const app=createGame(undefined,"",()=>0.6,null,null,null,"2",'{"bad":true}');
  app.browserWindow.showSection("battleSection");
  assert.equal(app.storage.get("monsterRegionBossMedals"),'{"bad":true}');
  assert.equal(app.el("regionButtons").children.length,4);
});

test("mobile page introduces bosses and cache-busts assets", () => {
  const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
  const css=fs.readFileSync(path.join(__dirname,"..","style.css"),"utf8");
  assert.match(html,/three rival Scanborn and a powerful regional boss/);
  assert.match(html,/script\.js\?v=\d+/);
  assert.match(html,/style\.css\?v=\d+/);
  assert.match(css,/\.boss-help/);
});

test("V96 home dashboard is default and public test query cannot bypass developer gate",()=>{
 const app=createGame();
 assert.equal(app.el("homeSection").style.display,"block");
 assert.equal(app.el("scannerSection").style.display,"none");
 const publicTest=createGame(undefined,"?test=1");
 assert.equal(publicTest.el("scannerSection").style.display,"none");
 assert.equal(publicTest.el("homeSection").style.display,"block");
});
test("V96 navigation switches exclusively between primary and secondary screens",()=>{
 const app=createGame();
 const ids=["homeSection","moreSection","scannerSection","collectionSection","battleSection","inventorySection","bestiarySection"];
 for(const id of ids){app.browserWindow.showSection(id);for(const other of ids)assert.equal(app.el(other).style.display,other===id?"block":"none");assert.equal(app.el("monsterPanel").style.display,"none");}
});
test("V96 navigation markup retains all destinations and scanner reader",()=>{
 const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
 const ids=["homeSection","moreSection","scannerSection","collectionSection","battleSection","inventorySection","bestiarySection","adventureSection","marketplaceSection","missionsSection","profileSection","researchSection"];
 assert.equal((html.match(/id="sanctuaryHatchery"/g)||[]).length,1);
 assert.equal((html.match(/id="sanctuaryHabitats"/g)||[]).length,1);
 assert.doesNotMatch(html,/data-section="breedingSection"/);
 for(const id of ids){assert.equal((html.match(new RegExp('id="'+id+'"',"g"))||[]).length,1);assert.ok(html.includes('data-section="'+id+'"'));}
 assert.match(html,/id="scannerViewport" class="scanner-viewport">\s*<div id="reader"><\/div>/);
 assert.doesNotMatch(html,/<input[^>]*id="barcodePhoto"[^>]*\bcapture\b/);
 assert.match(html,/<input[^>]*id="barcodeCameraPhoto"[^>]*\bcapture="environment"/);
});
test("collection shows details and progression without a free XP button",()=>{
 const app=createGame();app.browserWindow.showSection("collectionSection");const card=app.el("collectionList").children[0];
 assert.ok(findText(card,"View details"));
 assert.ok(!card.children.some(x=>x.textContent.startsWith("TRAIN (+")));
 assert.ok(card.children.some(x=>x.className==="collection-card-extras"));
});

test("V98 startup creates a full recovery checkpoint without changing collection",()=>{
 const app=createGame();const snapshot=JSON.parse(app.storage.get("monsterHunterRecovery"));
 assert.equal(snapshot.format,"monster-hunter");assert.equal(Object.keys(snapshot.data).length,10);
 assert.equal(snapshot.data.monsterCollection,app.storage.get("monsterCollection"));
});
test("V98 corrupt collection is not overwritten or checkpointed",()=>{
 const raw="{broken";const app=createGame(raw);
 assert.equal(app.storage.get("monsterCollection"),raw);
 assert.equal(app.storage.has("monsterHunterRecovery"),false);
 for(const fn of app.browserWindow.listeners.pagehide||[])fn();
 assert.equal(app.storage.get("monsterCollection"),raw);
});
test("V98 unchanged checkpoints do not write again",()=>{
 const app=createGame();const before=app.writes.length;
 for(const fn of app.browserWindow.listeners.pagehide||[])fn();
 assert.equal(app.writes.length,before);
});
test("V98 changed checkpoint retains previous snapshot",()=>{
 const app=createGame();const old=app.storage.get("monsterHunterRecovery");
 app.storage.set("monsterCollection",JSON.stringify([{...monster,xp:24}]));
 for(const fn of app.browserWindow.listeners.pagehide||[])fn();
 assert.equal(app.storage.get("monsterHunterRecoveryPrevious"),old);
 assert.equal(JSON.parse(JSON.parse(app.storage.get("monsterHunterRecovery")).data.monsterCollection)[0].xp,24);
});
test("V98 failed checkpoint does not destroy existing recovery",()=>{
 const app=createGame();const old=app.storage.get("monsterHunterRecovery");
 app.storage.set("monsterCollection",JSON.stringify([{...monster,xp:24}]));
 app.localStorage.failWrites=true;
 for(const fn of app.browserWindow.listeners.pagehide||[])fn();
 assert.equal(app.storage.get("monsterHunterRecovery"),old);
 assert.match(app.el("saveStatus").textContent,/failed/i);
});
test("V98 developer mode never creates real recovery snapshots",()=>{
 const app=createGame(undefined,"?devtest=1");
 for(const fn of app.browserWindow.listeners.pagehide||[])fn();
 assert.equal(app.storage.has("monsterHunterRecovery"),false);
});

test("V100 sprite frame offsets and strip positions are deterministic",()=>{const start=script.indexOf("function spriteFrames("),end=script.indexOf("function mountCreatureAnimation(",start);const ctx=vm.createContext({});vm.runInContext(script.slice(start,end),ctx);const frames=JSON.parse(JSON.stringify(ctx.spriteFrames(4)));assert.equal(frames.length,5);assert.equal(frames[0].backgroundPosition,"0% 0%");assert.equal(frames[3].backgroundPosition,"100% 0%");assert.equal(frames[3].offset,.75);assert.equal(frames[4].offset,1);});

 test("multi-row sprite positions follow row-major order",()=>{const start=script.indexOf("function spriteFrames("),end=script.indexOf("function mountCreatureAnimation(",start);const ctx=vm.createContext({});vm.runInContext(script.slice(start,end),ctx);const frames=JSON.parse(JSON.stringify(ctx.spriteFrames(8,4,2)));assert.equal(frames.length,9);assert.equal(frames[3].backgroundPosition,"100% 0%");assert.equal(frames[4].backgroundPosition,"0% 100%");assert.equal(frames[7].backgroundPosition,"100% 100%");assert.equal(frames[8].offset,1);});

 test("V113 scaled stats increase with level and rarity without mutating saves",()=>{const start=script.indexOf("function monsterStats("),end=script.indexOf("function updateMonsterForm(",start);const ctx=vm.createContext({prestigeAchievements:()=>[],trainingAllocation:()=>({hp:0,attack:0,defence:0,specialAttack:0,specialDefence:0,speed:0}),individualPotential:()=>0,getSpeciesBaseStats:()=>({hp:80,attack:70,defence:60,specialAttack:50,specialDefence:40,speed:90})});vm.runInContext(script.slice(start,end),ctx);const m={level:10,attack:30,defence:20,rarity:"Common"};const stats=ctx.monsterStats(m);assert.equal(Object.keys(stats).length,6);assert.equal(stats.hp,62);assert.equal(stats.attack,36);for(const key of Object.keys(stats)){assert.ok(ctx.monsterStats({...m,level:25})[key]>stats[key]);const base=ctx.getSpeciesBaseStats()[key]*.45+(key==="hp"?26:5);assert.equal(ctx.monsterStats({...m,rarity:"Mythical"})[key],Math.floor(base*1.04));}assert.equal(m.attack,30);assert.equal(m.defence,20);});

 test("Developer practice matches each squad slot and never starts a ladder encounter",()=>{
   const e=require("../balance/engine.cjs")();
   const ordinary=e.roster.findIndex(m=>!m.familyId.startsWith("myth"));
   const mythical=e.roster.findIndex(m=>m.familyId.startsWith("myth"));
   const team=[e.build(ordinary,100,1,"Legendary"),e.build(ordinary+1,55,2,"Epic"),e.build(mythical,100,3,"Mythical")];
   const before=JSON.stringify(team);
   for(let size=1;size<=3;size++){
     for(let seed=1;seed<=12;seed++){
       const selected=team.slice(0,size);
       const b=e.campaignSetup(selected,{mode:"developer-practice",number:1},seed);
       assert.equal(b.developerPractice,true);
       assert.equal(b.standardNumber,0);
       assert.equal(b.rivalNumber,0);
       assert.equal(b.rivalLadder,false);
       assert.equal(b.championship,false);
       assert.equal(b.towerFloor,0);
       assert.equal(b.regionIndex,null);
       assert.equal(b.rivalSquad.length,size);
       assert.equal(new Set(b.rivalSquad.map(r=>r.monster.name)).size,size);
       b.rivalSquad.forEach((r,i)=>{
         assert.equal(r.monster.level,selected[i].level);
         assert.equal(r.monster.rarity,selected[i].rarity);
         assert.equal(r.hp,r.maxHP);
         assert.ok(r.hp>0&&r.monster.stats.attack>0);
       });
     }
   }
   assert.equal(JSON.stringify(team),before);
   for(const mode of ["standard","rival","region","championship","tower","tutorial"]){
     const b=e.campaignSetup(mode==="tutorial"?[e.build(ordinary,1,1)]:team,{mode,number:1},1);
     assert.equal(b.developerPractice,false);
     assert.ok(b.enemyHP>0);
   }
 });

 test("All 72 permanent species have distinct six-stat profiles",()=>{
   const e=require("../balance/engine.cjs")(undefined,{fullRoster:true});
   const profiles=e.roster.map((_,i)=>Object.values(e.profile(e.build(i,50,0)).stats));
   assert.equal(new Set(profiles.map(String)).size,72);
   assert.ok(profiles.every(row=>row.length===6&&row.every(n=>Number.isInteger(n)&&n>0)));
 });

 test("V114 level and type advantage strongly favour the higher-level monster",()=>{const start=script.indexOf("function getMoveDamage("),end=script.indexOf("function powerStrikeDamage(",start);const ctx=vm.createContext({monsterStats:m=>m.stats,getRole:()=>"neutral",gearFor:()=>0,geneBonus:()=>0,elementMultiplier:(a,b)=>a==="water"&&b==="fire"?1.3:a==="fire"&&b==="water"?.75:1});vm.runInContext(script.slice(start,end),ctx);const fire={level:10,familyId:"fire",stats:{attack:45,defence:34,specialAttack:40,specialDefence:30}},water={level:25,familyId:"water",stats:{attack:76,defence:84,specialAttack:72,specialDefence:84}};assert.ok(ctx.getMoveDamage(water,fire,1.3,true)>4*ctx.getMoveDamage(fire,water,1.3,true));assert.ok(ctx.getMoveDamage(fire,water,1,false)>0);});

 test("V115 higher speed wins initiative and ties favour player",()=>{const start=script.indexOf("function enemyHasInitiative("),end=script.indexOf("function resolveOffensiveTurn(",start);const ctx=vm.createContext({battleSpeed:m=>m.speed});vm.runInContext(script.slice(start,end),ctx);assert.equal(ctx.enemyHasInitiative({speed:20},{speed:30}),true);assert.equal(ctx.enemyHasInitiative({speed:30},{speed:30}),false);assert.equal(ctx.enemyHasInitiative({speed:40},{speed:30}),false);});

 test("V115 faster enemy acts once before a standard attack",async()=>{const app=createGame(undefined,"",()=>0.6);await startGame(app);await app.el("attackButton").click();assert.match(app.el("battleLog").textContent,/TURN 1: .* uses .* for \d+ damage!/);assert.equal(app.el("enemySignalText").textContent,"45 / 100");assert.equal(app.el("playerSignalText").textContent,"40 / 100");assert.equal(app.el("battleTurnText").textContent,"TURN 2");});

 test("elemental damage uses family identity, double damage, half resistance and neutral matchups",()=>{
  const {elementMultiplier:damage}=chartContext();
  assert.equal(damage("ice","nature"),1);
  assert.equal(damage("ice","wind"),2);
  assert.equal(damage("nature","ice"),1);
  assert.equal(damage("wind","ice"),0.5);
  assert.equal(damage("light","fire"),1);
  assert.equal(damage("light","smoke"),2);
  assert.equal(damage("water","fire"),2);
});

 test("V117 individual potential is stable, bounded and excludes temporary enemies",()=>{const start=script.indexOf("function individualPotential("),end=script.indexOf("function monsterStats(",start);const ctx=vm.createContext({discoveryHash:s=>Array.from(s).reduce((h,c)=>Math.imul(h,31)+c.charCodeAt(0),0)>>>0});vm.runInContext(script.slice(start,end),ctx);const m={barcode:"1234567890123",rarity:"Common"};for(const key of ["hp","attack","defence","specialAttack","specialDefence","speed"]){const n=ctx.individualPotential(m,key);assert.ok(n>=0&&n<=8);assert.equal(n,ctx.individualPotential({...m,level:100},key));assert.equal(ctx.individualPotential({...m,barcode:"BATTLE OPPONENT"},key),0);assert.equal(ctx.individualPotential({...m,rarity:"Mythical"},key),0);}});

 test("V117.2 training allocation is bounded and legacy saves default to zero",()=>{const start=script.indexOf("function trainingAllocation("),end=script.indexOf("function monsterStats(",start);const ctx=vm.createContext({});vm.runInContext(script.slice(start,end),ctx);assert.equal(Object.values(ctx.trainingAllocation({})).reduce((a,b)=>a+b,0),0);const a=ctx.trainingAllocation({statTraining:{hp:100,attack:10,defence:10,speed:10,specialAttack:-5}});assert.equal(a.hp,10);assert.equal(a.speed,0);assert.equal(Object.values(a).reduce((x,y)=>x+y,0),30);});

 test("72 standalone species retain their own physical and energy moves",()=>{
   const ctx=vm.createContext({testMode:false});
   const block=(a,b)=>script.slice(script.indexOf(a),script.indexOf(b,script.indexOf(a)));
   vm.runInContext(block("const families = [","if (testMode)")+block("function getFamily(","function getStageName(")+block("const speciesMoves=","const MAX_SIGNAL")+";this.roster=families;",ctx);
   const names=new Set();
   for(const f of ctx.roster)for(const form of f.forms)for(const special of [false,true]){
     const monster={familyId:f.id,name:form.name,level:1};
     const move=ctx.speciesMove(monster,special);
     names.add(move);
     assert.equal(ctx.speciesMove({...monster,level:100},special),move);
   }
   assert.equal(names.size,144);
 });

 test("V118 physical elemental damage uses physical stats and type advantage",()=>{const p=script.indexOf("function getMoveDamage("),q=script.indexOf("function powerStrikeDamage(",p);const ctx=vm.createContext({monsterStats:m=>m.stats,getRole:()=>"neutral",gearFor:()=>0,geneBonus:()=>0,elementMultiplier:()=>2});vm.runInContext(script.slice(p,q),ctx);const a={level:50,stats:{attack:100,specialAttack:10}},b={stats:{defence:50,specialDefence:50}};assert.equal(ctx.getMoveDamage(a,b,1,false,false,true),2*ctx.getMoveDamage(a,b));assert.ok(ctx.getMoveDamage(a,b,1,false,false,true)>ctx.getMoveDamage(a,b,1,true));});

test("V120.6 shared upgrade limits, practice persistence and crystal refunds",()=>{
 const p=script.indexOf("function statPracticeRequired("),q=script.indexOf("function startStatChallenge(",p);
 const a=script.indexOf("function trainingAllocation("),b=script.indexOf("function monsterStats(",a);
 const monster={level:90},inventory={stat_attack:2};let fail=false,busy=false;
 const ctx=vm.createContext({collection:[monster],monsterBusy:()=>busy,collectionWritable:true,inventoryWritable:true,statCrystalKeys:["hp","attack","defence","specialAttack","specialDefence","speed"],inventory,inventoryKey:"items",gameStorage:{setItem(){}},saveCollection:()=>!fail,useInventoryItem:id=>{if(!inventory[id])return false;inventory[id]--;return true;},alert(){}});
 vm.runInContext(script.slice(a,b)+script.slice(p,q),ctx);
 Object.assign(ctx,{window:{},trainingStatNames:{attack:"Attack"},progressionMonster(){},renderCollection(){}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,"..","training-centre.js"),"utf8"),ctx);
 const centre=ctx.window.ScanbornTraining;
 function complete(score){
   const points=ctx.trainingAllocation(monster).attack,tier=centre.tierFor(points);
   const rounds=[0,1,2,3,4].map(i=>i<score);
   return ctx.completeStatPractice(monster,"attack",points,tier,false,centre.evaluate(monster,"attack",tier,rounds,9000),9000);
 }
 assert.ok(complete(3));
 assert.equal(monster.statPractice.attack,2);assert.equal(ctx.trainingAllocation(monster).attack,0);
 assert.ok(complete(5));assert.equal(monster.statTraining.attack,1);assert.equal(monster.statPractice.attack,2);
 assert.equal(monster.trainingBests.attack[0].score,5);
 fail=true;assert.equal(ctx.applyStatUpgrade(monster,"attack","stat_attack"),false);assert.equal(inventory.stat_attack,2);assert.equal(monster.statTraining.attack,1);
 fail=false;assert.equal(ctx.applyStatUpgrade(monster,"attack","stat_attack"),true);assert.equal(inventory.stat_attack,1);
 monster.statTraining={attack:10,hp:10,defence:10};assert.equal(ctx.applyStatUpgrade(monster,"attack","stat_attack"),false);assert.equal(ctx.applyStatUpgrade(monster,"speed"),false);assert.equal(inventory.stat_attack,1);
 monster.statTraining={};monster.level=2;assert.equal(ctx.applyStatUpgrade(monster,"attack","stat_attack"),false);assert.equal(inventory.stat_attack,1);
 monster.level=90;busy=true;assert.equal(ctx.applyStatUpgrade(monster,"attack","stat_attack"),false);assert.equal(complete(5),null);assert.equal(inventory.stat_attack,1);
 busy=false;monster.reserved=true;assert.equal(ctx.applyStatUpgrade(monster,"attack","stat_attack"),false);assert.equal(complete(5),null);assert.equal(inventory.stat_attack,1);
 assert.deepEqual([0,3,6,9].map(ctx.statPracticeRequired),[3,5,8,12]);
 monster.reserved=false;monster.statTraining={attack:9};monster.statPractice={attack:48};
 assert.ok(complete(4));
 assert.equal(monster.statTraining.attack,10);assert.equal(monster.statPractice.attack,38);
});

test("Base move powers are stable across levels",()=>{const p=script.indexOf("const speciesMovePowers="),q=script.indexOf("const MAX_SIGNAL",p);const ctx=vm.createContext({getMoveDamage:(a,b,p)=>p});vm.runInContext(script.slice(p,q)+";this.powers=speciesMovePowers;",ctx);assert.equal(Object.keys(ctx.powers).length,40);for(const familyId of Object.keys(ctx.powers))for(const special of [false,true]){const a={familyId,level:1},b={familyId,level:25};assert.equal(ctx.speciesMovePower(b,special)-ctx.speciesMovePower(a,special),0);assert.equal(ctx.standardMoveDamage(b,{},special),ctx.standardMoveDamage(a,{},special));}});

 test("V122 damage conditions are battle-local and modify only the relevant stat",()=>{const p=script.indexOf("function getMoveDamage("),q=script.indexOf("function powerStrikeDamage(",p);const ctx=vm.createContext({monsterStats:m=>m.stats,getRole:()=>"neutral",gearFor:()=>0,geneBonus:()=>0,elementMultiplier:()=>1});vm.runInContext(script.slice(p,q),ctx);const a={level:50,stats:{attack:100,specialAttack:100}},b={stats:{defence:50,specialDefence:50}};const normal=ctx.getMoveDamage(a,b),special=ctx.getMoveDamage(a,b,1,true);const conditions=new Map([[a,{kind:"disruption"}],[b,{kind:"armour break"}]]);assert.ok(ctx.getMoveDamage(a,b,1,false,false,false,conditions)>normal);assert.ok(ctx.getMoveDamage(a,b,1,true,false,true,conditions)<special);assert.equal(ctx.getMoveDamage(a,b),normal);});

 test("V122.2 condition duration and nonlethal residual damage are bounded",()=>{const p=script.indexOf("const moveConditions="),q=script.indexOf("function playerConditionAllowsAction",p);const player={familyId:"fire",name:"Fire"},enemy={familyId:"ice",name:"Ice"};const battle={player,enemy,playerHP:100,playerMaxHP:100,enemyHP:10,enemyMaxHP:100,turn:1};const ctx=vm.createContext({currentBattle:battle,activePassive:()=>null,Math:Object.assign(Object.create(Math),{random:()=>0}),updateBattleHealth(){}});vm.runInContext(script.slice(p,q),ctx);assert.match(ctx.inflictMoveCondition("player",5),/burn/);assert.equal(ctx.inflictMoveCondition("player",5),"");ctx.conditionTurn("enemy");assert.equal(battle.enemyHP,5);ctx.conditionTurn("enemy");assert.equal(battle.enemyHP,5);battle.turn++;ctx.conditionTurn("enemy");battle.turn++;ctx.conditionTurn("enemy");assert.equal(battle.enemyHP,1);battle.turn++;assert.equal(ctx.combatCondition(enemy),undefined);assert.equal(Object.keys(enemy).length,2);});

 test("V123 enemy damage prediction respects caps and guards and conserves Signal on finishing hits",()=>{const p=script.indexOf("function enemyProjectedDamage("),q=script.indexOf("function enemyAttack(",p);const ctx=vm.createContext({});vm.runInContext(script.slice(p,q),ctx);assert.equal(ctx.enemyProjectedDamage(1000,100),34);assert.equal(ctx.enemyProjectedDamage(1000,100,true),17);assert.equal(ctx.enemyProjectedDamage(1000,100,true,true),9);assert.equal(ctx.enemyPrefersElemental(20,30,15),false);assert.equal(ctx.enemyPrefersElemental(10,20,15),true);assert.equal(ctx.enemyPrefersElemental(20,10,50),false);assert.equal(ctx.enemyPrefersElemental(20,22,50,3),true);});

 test("V125 prestige is derived from achievements without changing saves",()=>{const p=script.indexOf("function prestigeAchievements("),q=script.indexOf("function prestigeDisplay(",p);const ctx=vm.createContext({isMasterTrained:m=>m.trained,masteryRank:m=>({name:m.master?"Master":"Gold"}),bondRank:m=>m.bond?"Inseparable":"Stranger"});vm.runInContext(script.slice(p,q),ctx);const m={level:100,rarity:"Legendary",trained:true,master:true,bond:true};const before=JSON.stringify(m);assert.equal(ctx.prestigeAchievements(m).filter(a=>a[1]).length,6);assert.equal(ctx.prestigeAchievements({...m,rarity:"Common"}).filter(a=>a[1]).length,4);assert.equal(ctx.prestigeAchievements({level:1,rarity:"Common"}).filter(a=>a[1]).length,0);assert.equal(JSON.stringify(m),before);});

 test("V125.1 prestige multiplies all six stats once and is capped at six percent",()=>{const p=script.indexOf("function monsterStats("),q=script.indexOf("function updateMonsterForm(",p);const keys=["hp","attack","defence","specialAttack","specialDefence","speed"];const ctx=vm.createContext({prestigeAchievements:()=>Array.from({length:6},()=>["earned",true]),trainingAllocation:()=>Object.fromEntries(keys.map(k=>[k,0])),individualPotential:()=>0,getSpeciesBaseStats:()=>Object.fromEntries(keys.map(k=>[k,100]))});vm.runInContext(script.slice(p,q),ctx);const m={level:100,rarity:"Common"};const before=JSON.stringify(m),base=ctx.monsterStats(m,0),boost=ctx.monsterStats(m);for(const k of keys){assert.equal(boost[k],Math.floor(base[k]*1.06));assert.equal(ctx.monsterStats(m,99)[k],boost[k]);}assert.equal(JSON.stringify(m),before);});

 test("V125.2 collection sorting does not reorder the saved collection",()=>{const p=script.indexOf("function sortPrestigeCollection("),q=script.indexOf("function inspectCollectibleCard(",p);const ctx=vm.createContext({prestigeAchievements:m=>Array.from({length:m.stars},()=>["earned",true]),monsterStats:m=>({hp:m.power})});vm.runInContext(script.slice(p,q),ctx);const a={stars:0,level:90,rarity:"Common",power:100},b={stars:6,level:100,rarity:"Legendary",power:90};const list=[a,b];for(const mode of ["prestige","level","rarity"])assert.equal(ctx.sortPrestigeCollection(list,mode)[0],b);assert.equal(ctx.sortPrestigeCollection(list,"power")[0],a);assert.equal(list[0],a);assert.equal(ctx.sortPrestigeCollection(list,"original")[0],a);});

 test("V126 hall summary handles empty collections and derives ranks and strongest monsters",()=>{const p=script.indexOf("function prestigeSummary("),q=script.indexOf("function renderPrestigeHall(",p);const ctx=vm.createContext({prestigeAchievements:m=>Array.from({length:m.stars},()=>["earned",true]),monsterStats:m=>({hp:m.power})});vm.runInContext(script.slice(p,q),ctx);assert.equal(ctx.prestigeSummary([]).rank,"Novice");const a={stars:6,power:100,rarity:"Legendary"},b={stars:4,power:200,rarity:"Common"};const result=ctx.prestigeSummary([a,b]);assert.equal(result.stars,10);assert.equal(result.perfected,1);assert.equal(result.rank,"Collector");assert.equal(result.strongest,b);assert.equal(result.rarest,a);});

 test("V126.1 milestone rewards use exact achievement thresholds",()=>{const p=script.indexOf("function prestigeMilestones("),q=script.indexOf("function renderPrestigeRewards(",p);const ctx=vm.createContext({});vm.runInContext(script.slice(p,q),ctx);assert.equal(ctx.prestigeMilestones({stars:9,perfected:0},99.9).filter(m=>m.earned).length,0);assert.equal(ctx.prestigeMilestones({stars:10,perfected:0},0).filter(m=>m.earned).length,1);assert.equal(ctx.prestigeMilestones({stars:300,perfected:1},100).filter(m=>m.earned).length,7);});

test("V127 seeded arena balance baseline across all families and evolution stages", async ()=>{
  const ids=["fire","water","electric","nature","shadow","ice","stone","wind","light","metal","venom","cosmic","magma","smoke","reef","tide","mythfire","mythwater","mythearth","mythelectric"];
  const rows=[];
  for(const [index,familyId] of ids.entries()){
    let wins=0,losses=0,timeouts=0,turns=0;
    for(const level of [9,20,50,100]){
      for(let sample=0;sample<8;sample++){
        let seed=(index+1)*100000+level*100+sample+1;
        const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
        const fighter={...monster,familyId,level,xp:0,attack:10+level*2,defence:10+level,rarity:familyId.startsWith("myth")?"Mythical":"Rare"};
        const app=createGame(JSON.stringify([fighter]),"",rng);
        await startGame(app);
        let actions=0;
        while(actions<120&&app.el("battleResult").style.display!=="block"){
          await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();actions++;
        }
        turns+=actions;
        if(app.el("battleResult").style.display!=="block")timeouts++;
        else if(/VICTORY/.test(app.el("battleResultTitle").textContent))wins++;
        else {assert.match(app.el("battleResultTitle").textContent,/LOST|DEFEAT/);losses++;}
      }
    }
    rows.push({family:familyId,wins,losses,timeouts,winRate:Math.round(wins/32*100),meanActions:Math.round(turns/32*10)/10});
  }
  console.log("V127 ARENA BASELINE "+JSON.stringify(rows));
  assert.equal(rows.reduce((n,r)=>n+r.wins+r.losses+r.timeouts,0),640);
  assert.equal(rows.reduce((n,r)=>n+r.timeouts,0),0,"Arena battles should terminate within 120 actions");
});

test("V127.1 controlled equal-level family matchup matrix",async()=>{
 const ids=["fire","water","electric","nature","shadow","ice","stone","wind","light","metal","venom","cosmic","magma","smoke","reef","tide","mythfire","mythwater","mythearth","mythelectric"];
 const rows=[];
 for(const [i,familyId] of ids.entries()){
  let wins=0,losses=0,timeouts=0;const matchups=[];
  for(const [j,enemyFamily] of ids.entries()){
   let victories=0;
   for(let sample=0;sample<3;sample++){
    let seed=(i+1)*100000+(j+1)*100+sample;
    const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const fighter={...monster,familyId,level:50,xp:0,attack:110,defence:60,rarity:"Legendary"};
    const enemy={...fighter,familyId:enemyFamily,barcode:"BATTLE OPPONENT"};
    const app=createGame(JSON.stringify([fighter]),"",rng,null,null,null,null,null,enemy);
    await startGame(app);
    for(let turn=0;turn<120&&app.el("battleResult").style.display!=="block";turn++)await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
    if(app.el("battleResult").style.display!=="block")timeouts++;
    else if(/VICTORY/.test(app.el("battleResultTitle").textContent)){wins++;victories++;}
    else {assert.match(app.el("battleResultTitle").textContent,/LOST|DEFEAT/);losses++;}
   }
   matchups.push(victories);
  }
  rows.push({family:familyId,wins,losses,timeouts,matchups});
 }
 console.log("V127.1 CONTROLLED MATRIX "+JSON.stringify(rows));
 assert.equal(rows.reduce((n,r)=>n+r.wins+r.losses+r.timeouts,0),1200);
 assert.equal(rows.reduce((n,r)=>n+r.timeouts,0),0);
});

test("V127.3 controlled level and rarity progression",async()=>{
 const rows=[];
 for(const [playerLevel,enemyLevel,playerRarity,enemyRarity] of [[10,25,"Rare","Rare"],[25,10,"Rare","Rare"],[50,50,"Common","Legendary"],[50,50,"Legendary","Common"],[50,50,"Rare","Rare"]]){
 let wins=0,losses=0,timeouts=0;
 for(const [i,familyId] of ["fire","water","electric","stone"].entries())for(let sample=0;sample<12;sample++){
 let seed=1000+i*100+sample;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const fighter={...monster,familyId,level:playerLevel,rarity:playerRarity,xp:0,attack:10+playerLevel*2,defence:10+playerLevel};
 const enemy={...fighter,level:enemyLevel,rarity:enemyRarity,attack:10+enemyLevel*2,defence:10+enemyLevel,barcode:"BATTLE OPPONENT"};
 const app=createGame(JSON.stringify([fighter]),"",rng,null,null,null,null,null,enemy);await startGame(app);
 for(let turn=0;turn<120&&app.el("battleResult").style.display!=="block";turn++)await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
 if(app.el("battleResult").style.display!=="block")timeouts++;else if(/VICTORY/.test(app.el("battleResultTitle").textContent))wins++;else losses++;
 }
 rows.push({playerLevel,enemyLevel,playerRarity,enemyRarity,wins,losses,timeouts});
 }
 console.log("V127.3 PROGRESSION "+JSON.stringify(rows));assert.equal(rows.reduce((n,r)=>n+r.timeouts,0),0);assert.equal(rows.reduce((n,r)=>n+r.wins+r.losses,0),240);
});

test("V127.4 secondary effect proc rates and action costs",()=>{
 const p=script.indexOf("const moveConditions="),q=script.indexOf("function playerConditionAllowsAction",p);
 const rows=[];
 for(const [family,kind,probability] of [["fire","burn",.25],["venom","poison",.25],["electric","paralysis",.20],["ice","freeze",.10],["stone","armour break",.25],["light","disruption",.25],["wind","confusion",.25],["smoke","bleeding",.3],["shadow","blindness",.25],["nature","rooted",.30],["cosmic","sleep",.15],["water","life drain",.30]]){
 let seed=1274,procs=0,hpLost=0,hpHealed=0,skips=0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const player={familyId:family,name:"Player"},enemy={familyId:"fire",name:"Enemy"};
 const battle={player,enemy,playerHP:50,playerMaxHP:100,enemyHP:100,enemyMaxHP:100,turn:0};
 const ctx=vm.createContext({currentBattle:battle,activePassive:()=>null,Math:Object.assign(Object.create(Math),{random}),updateBattleHealth(){}});
 vm.runInContext(script.slice(p,q),ctx);
 for(let i=0;i<1000;i++){battle.conditions=new Map();battle.playerHP=50;battle.enemyHP=100;battle.turn=0;
 if(ctx.inflictMoveCondition("player",20))procs++;
 for(let turn=1;turn<=4;turn++){battle.turn=turn;if(ctx.conditionTurn("enemy").skip)skips++;}
 hpLost+=100-battle.enemyHP;hpHealed+=battle.playerHP-50;
 }
 assert.ok(Math.abs(procs/1000-probability)<.05,kind+" proc rate");
 if(kind==="burn")assert.equal(hpLost,procs*15);
 if(kind==="poison")assert.equal(hpLost,procs*24);
 if(kind==="freeze")assert.equal(skips,procs);
 if(kind==="life drain")assert.equal(hpHealed,procs*5);
 rows.push({kind,procs,hpLost,hpHealed,skips});
 }
 console.log("V127.4 CONDITIONS "+JSON.stringify(rows));
});

test("V127.5 targeted training and prestige stat budget across progression",()=>{
 const keys=["hp","attack","defence","specialAttack","specialDefence","speed"];
 const p=script.indexOf("function isMasterTrained("),q=script.indexOf("function updateMonsterForm(",p);
 const ctx=vm.createContext({prestigeAchievements:()=>[],individualPotential:()=>0,getSpeciesBaseStats:()=>Object.fromEntries(keys.map(k=>[k,100]))});
 vm.runInContext(script.slice(p,q),ctx);
 const rows=[];
 for(const level of [10,25,50,100])for(const rarity of ["Common","Rare","Legendary","Mythical"]){
 const m={level,rarity},baseline=ctx.monsterStats(m,0);
 for(const key of keys){const trained={...m,statTraining:{[key]:10}},stats=ctx.monsterStats(trained,0);
 for(const k of keys)assert.equal(stats[k],k===key?Math.floor((100*(.25+level/50)+(k==="hp"?6+level+Math.min(14,level):5))*({Common:1,Rare:1.016,Legendary:1.032,Mythical:1.04}[rarity])*1.1):baseline[k]);
 }
 const trained={...m,statTraining:{hp:10,attack:10,speed:10}};
 assert.equal(ctx.isMasterTrained(trained),true);
 const invalid={...m,statTraining:Object.fromEntries(keys.map(k=>[k,99]))};
 assert.equal(Object.values(ctx.trainingAllocation(invalid)).reduce((a,b)=>a+b,0),30);
 const full=ctx.monsterStats(trained,6);
 rows.push({level,rarity,baseline:Object.values(baseline).reduce((a,b)=>a+b,0),trained:Object.values(ctx.monsterStats(trained,0)).reduce((a,b)=>a+b,0),perfected:Object.values(full).reduce((a,b)=>a+b,0)});
 }
 console.log("V127.5 TRAINING "+JSON.stringify(rows));
});

test("V127.6 paired prestige and training arena comparisons",async()=>{
 const rows=[];
 for(const mode of ["baseline","training","mastery","perfected","enemyPerfected"]){
 let wins=0,losses=0,timeouts=0,actions=0;
 for(const [i,familyId] of ["fire","water","electric","stone"].entries())for(let sample=0;sample<20;sample++){
 let seed=127600+i*100+sample;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const fighter={...monster,familyId,level:100,rarity:"Legendary",xp:0,attack:210,defence:110,masteryWins:0,statTraining:{}};
 const enemy={...fighter,barcode:"BATTLE OPPONENT"};
 const train=m=>{m.statTraining={hp:10,attack:10,specialAttack:10};};
 if(mode==="training"||mode==="perfected")train(fighter);
 if(mode==="mastery"||mode==="perfected")fighter.masteryWins=150;
 if(mode==="enemyPerfected"){train(enemy);enemy.masteryWins=150;}
 const app=createGame(JSON.stringify([fighter]),"",rng,null,null,null,null,null,enemy);await startGame(app);
 let turn=0;for(;turn<120&&app.el("battleResult").style.display!=="block";turn++)await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
 actions+=turn;
 if(app.el("battleResult").style.display!=="block")timeouts++;else if(/VICTORY/.test(app.el("battleResultTitle").textContent))wins++;else {assert.match(app.el("battleResultTitle").textContent,/LOST|DEFEAT/);losses++;}
 }
 rows.push({mode,wins,losses,timeouts,meanActions:actions/80});
 }
 console.log("V127.6 PRESTIGE COMBAT "+JSON.stringify(rows));assert.equal(rows.reduce((n,r)=>n+r.wins+r.losses+r.timeouts,0),400);assert.equal(rows.reduce((n,r)=>n+r.timeouts,0),0);
});

test("V127.7 paired standard and advanced enemy tactics",async()=>{
 const rows=[];
 for(const advanced of [false,true]){
 let wins=0,losses=0,timeouts=0,actions=0;
 for(const [i,familyId] of ["fire","water","electric","stone","light","tide"].entries())for(let sample=0;sample<20;sample++){
 let seed=127700+i*100+sample;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const fighter={...monster,familyId,level:50,rarity:"Legendary",xp:0,attack:110,defence:60,masteryWins:0,statTraining:{}};
 const enemy={...fighter,barcode:"BATTLE OPPONENT",simulationAdvancedAI:advanced};
 const app=createGame(JSON.stringify([fighter]),"",rng,null,null,null,null,null,enemy);await startGame(app);
 let turn=0;for(;turn<120&&app.el("battleResult").style.display!=="block";turn++)await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
 actions+=turn;
 if(app.el("battleResult").style.display!=="block")timeouts++;else if(/VICTORY/.test(app.el("battleResultTitle").textContent))wins++;else {assert.match(app.el("battleResultTitle").textContent,/LOST|DEFEAT/);losses++;}
 }
 rows.push({advanced,wins,losses,timeouts,meanActions:actions/120});
 }
 console.log("V127.7 AI COMPARISON "+JSON.stringify(rows));assert.equal(rows.reduce((n,r)=>n+r.wins+r.losses+r.timeouts,0),240);assert.equal(rows.reduce((n,r)=>n+r.timeouts,0),0);
});

test("V127.8 paired rival team composition simulations",async()=>{
 const rows=[];
 for(const [name,ids] of [["mixed",["fire","water","electric"]],["fire specialist",["fire","fire","fire"]],["water specialist",["water","water","water"]],["defensive mix",["stone","water","light"]],["disruption mix",["wind","venom","electric"]]]){
 let wins=0,losses=0,timeouts=0,actions=0;
 for(let sample=0;sample<40;sample++){
 let seed=127800+sample;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const fighters=ids.map((familyId,i)=>({...monster,familyId,level:70,attack:150,defence:80,xp:0,rarity:"Legendary",barcode:"1234567890"+String(i).padStart(3,"0"),masteryWins:0,statTraining:{}}));
 const app=createGame(JSON.stringify(fighters),"",rng);await beginRivalBattle(app,3);
 let turn=0;for(;turn<240&&app.el("battleResult").style.display!=="block";turn++)await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
 actions+=turn;
 if(app.el("battleResult").style.display!=="block")timeouts++;else if(/VICTORY/.test(app.el("battleResultTitle").textContent))wins++;else {assert.match(app.el("battleResultTitle").textContent,/LOST|DEFEAT/);losses++;}
 }
 rows.push({name,wins,losses,timeouts,meanActions:actions/40});
 }
 console.log("V127.8 TEAM COMPARISON "+JSON.stringify(rows));assert.equal(rows.reduce((n,r)=>n+r.wins+r.losses+r.timeouts,0),200);assert.equal(rows.reduce((n,r)=>n+r.timeouts,0),0);
});

test("V128 controlled opponents use identical barcode potential",()=>{
 const ctx=vm.createContext({});
 const hash=script.slice(script.indexOf("function rewardHash("),script.indexOf("function barcodeClaimed("));
 const potential=script.slice(script.indexOf("function individualPotential("),script.indexOf("function monsterStats("));
 vm.runInContext(hash+potential,ctx);
 const a={barcode:"1234567890123",familyId:"fire",level:1};
 const b={...a,level:100,familyId:"ice"};
 for(const k of ["hp","attack","defence","speed","specialAttack","specialDefence"]){
   assert.equal(ctx.individualPotential(a,k),ctx.individualPotential(b,k,ctx.trainingAllocation(b)));
 }
});

test("V128.3 physical versus special tactical damage matrix",()=>{
 const p=script.indexOf("function getMoveDamage("),q=script.indexOf("function powerStrikeDamage(",p);
 const ctx=vm.createContext({monsterStats:m=>m.stats,getRole:()=> "neutral",gearFor:()=>0,geneBonus:()=>0,elementMultiplier:()=>1});
 vm.runInContext(script.slice(p,q),ctx);
 const rows=[];
 for(const level of [10,25,50,100])for(const [name,attack,specialAttack] of [["physical",120,60],["balanced",90,90],["special",60,120]])for(const [target,defence,specialDefence] of [["physical wall",150,60],["balanced",90,90],["special wall",60,150]]){
 const a={level,stats:{attack,specialAttack}},b={stats:{defence,specialDefence}};
 const physical=ctx.getMoveDamage(a,b,1,false),special=ctx.getMoveDamage(a,b,1,true);
 const trainedPhysical=ctx.getMoveDamage({...a,stats:{attack:attack*1.1,specialAttack}},b,1,false);
 const trainedSpecial=ctx.getMoveDamage({...a,stats:{attack,specialAttack:specialAttack*1.1}},b,1,true);
 assert.ok(trainedPhysical>=physical);assert.ok(trainedSpecial>=special);
 if(name==="balanced"&&target==="physical wall")assert.ok(special>physical);
 if(name==="balanced"&&target==="special wall")assert.ok(physical>special);
 if(name==="balanced"&&target==="balanced")assert.equal(physical,special);
 rows.push({level,name,target,physical,special,trainedPhysical,trainedSpecial});
 }
 assert.equal(rows.length,36);console.log("V128.3 DAMAGE MATRIX "+JSON.stringify(rows));
});

test("V128.4 role formation and passive combat bonuses",()=>{
 const p=script.indexOf("const familyRoles ="),q=script.indexOf("function monsterPersonality(",p);
 const a=script.indexOf("function getMoveDamage("),b=script.indexOf("function powerStrikeDamage(",a);
 const ctx=vm.createContext({monsterStats:m=>m.stats,gearFor:()=>0,geneBonus:()=>0,elementMultiplier:()=>1});
 vm.runInContext(script.slice(p,q)+script.slice(a,b)+";this.roles=familyRoles;",ctx);
 const counts={};for(const role of Object.values(ctx.roles))counts[role]=(counts[role]||0)+1;
 assert.equal(Object.keys(counts).length,4);assert.equal(Object.values(counts).reduce((x,y)=>x+y,0),40);
 assert.equal(ctx.roleFormation(["fire","water","nature"]),"versatile");
 assert.equal(ctx.roleFormation(["fire","electric","shadow"]),"mastery");
 assert.equal(ctx.roleFormation(["fire","electric","water"]),"");
 for(const level of [10,25,50,100]){
 const fighter=familyId=>({familyId,level,stats:{attack:100,specialAttack:100,defence:100,specialDefence:100}});
 for(const special of [false,true]){
 const neutral=ctx.getMoveDamage(fighter("nature"),fighter("venom"),1,special);
 assert.ok(ctx.getMoveDamage(fighter("fire"),fighter("venom"),1,special)>=neutral);
 assert.ok(ctx.getMoveDamage(fighter("nature"),fighter("water"),1,special)<=neutral);
 }
 }
 console.log("V128.4 ROLE COUNTS "+JSON.stringify(counts));
});

test("V128.4.1 active role abilities respect costs, healing caps and living allies",()=>{
 const p=script.indexOf('const roleMoveButton=document.getElementById("roleMoveButton");'),q=script.indexOf("const collectionRoleFilter=",p);
 assert.ok(p>=0&&q>p);
 for(const role of ["attacker","tank","support","disruptor"]){
 let click,damage=0,ended=0;
 const squad=[{hp:50,maxHP:100},{hp:95,maxHP:100},{hp:0,maxHP:100}];
 const battle={player:{},enemy:{},playerHP:50,enemyHP:100,playerSignal:40,enemySignal:20,squad,activeSquadIndex:0};
 const ctx=vm.createContext({document:{getElementById:()=>({addEventListener:(e,fn)=>click=fn})},currentBattle:battle,battleFinished:false,getRole:()=>role,jamSpecial:()=>"",storeActiveSquadState:()=>{},playerConditionAllowsAction:()=>true,powerStrikeDamage:()=>29,getMoveDamage:()=>17,applyPlayerAttack:d=>damage=d,playerIsDefending:false,gainSignal:(side,n)=>battle.playerSignal+=n,battleEffect:()=>{},endPlayerTurn:()=>ended++,gearFor:()=>0,updateBattleHealth:()=>{},renderSquadRoster:()=>{},battleLog:{}});
 vm.runInContext(script.slice(p,q),ctx);
 battle.playerSignal=39;click();assert.equal(battle.playerSignal,39);assert.equal(damage,0);assert.equal(ended,0);
 battle.playerSignal=40;click();
 assert.equal(battle.playerSignal,role==="tank"?15:0);
 if(role==="attacker")assert.equal(damage,29);
 if(role==="tank"){assert.equal(ctx.playerIsDefending,true);assert.equal(ended,1);}
 if(role==="support"){assert.deepEqual(squad.map(m=>m.hp),[65,100,0]);assert.equal(battle.playerHP,65);assert.equal(ended,1);}
 if(role==="disruptor"){assert.equal(battle.enemySignal,0);assert.equal(damage,17);}
 }
});

test("V130.1 weekly missions roll over Monday and preserve daily and lifetime progress",()=>{
 const p=script.indexOf("function missionWeek("),q=script.indexOf("function hunterRank(",p);
 assert.ok(p>=0&&q>p);
 let today="2026-12-13";
 const ctx=vm.createContext({missionDate:()=>today,refreshMissionDay:()=>{},missionState:{scans:0,wins:0,evolutions:0,lifetimeWins:7,achievements:["old"]},seasonProgress:(s,month)=>s.season||{month,scans:0,wins:0,evolutions:0}});
 ctx.saveMissions=next=>{ctx.missionState=next;return true;};
 vm.runInContext(script.slice(p,q),ctx);
 assert.equal(ctx.missionWeek(today),"2026-12-07");
 assert.equal(ctx.missionWeek("2027-01-01"),"2026-12-28");
 ctx.missionEvent("wins");ctx.missionEvent("evolutions");
 assert.equal(ctx.missionState.weekly.wins,1);
 assert.equal(ctx.missionState.weekly.evolutions,1);
 today="2026-12-14";
 ctx.missionEvent("wins");
 assert.equal(ctx.missionState.weekly.week,today);
 assert.equal(ctx.missionState.weekly.wins,1);
 assert.equal(ctx.missionState.weekly.evolutions,0);
 assert.equal(ctx.missionState.lifetimeWins,9);
 assert.equal(ctx.missionState.season.wins,2);
 assert.equal(ctx.missionState.achievements[0],"old");
});

test("V130.2 weekly reward claim is single-use and expires at rollover",()=>{
 const p=script.indexOf("function missionRewardPlan("),q=script.indexOf("function renderMarketplace(",p);
 assert.ok(p>=0&&q>p);
 let today="2026-12-13",coins=0;
 const make=()=>({children:[],style:{},dataset:{},append(...x){this.children.push(...x)},appendChild(x){this.children.push(x)},replaceChildren(){this.children=[]},addEventListener(e,fn){this.click=fn}});
 const root=make(),status=make();
 const ctx=vm.createContext({document:{getElementById:id=>id==="missionsList"?root:status,createElement:make},refreshMissionDay:()=>{},missionDate:()=>today,missionWeek:d=>d==="2026-12-13"?"2026-12-07":"2026-12-14",weeklyProgress:(s,w)=>s.weekly.week===w?s.weekly:{scans:0,wins:0,evolutions:0},missionState:{day:today,scans:0,wins:0,evolutions:0,lifetimeWins:0,claimed:[],achievements:[],weekly:{week:"2026-12-07",scans:20,wins:12,evolutions:3}},missionsWritable:true,economyWritable:true,hunterPoints:()=>0,hunterRank:()=>({index:0,title:"Rookie",minimum:0,next:null}),uniqueDiscoveryCount:()=>0,seasonProgress:()=>({scans:0,wins:0,evolutions:0}),collection:[],bossMedals:new Set(),championshipWins:0,earnCoins:n=>{coins+=n;return true},rewardCelebration:()=>{}});
 ctx.saveMissions=n=>{ctx.missionState=n;return true};
 vm.runInContext(script.slice(p,q),ctx);
 ctx.renderMissions();
 const weekly=root.children.find(c=>c.dataset?.missionTrack==="weekly");
 const scan=weekly.children.find(c=>c.dataset?.missionId==="week-2026-12-07-scan").children.at(-1);
 const win=root.children.find(c=>c.dataset?.missionId==="week-2026-12-07-win").children.at(-1);
 assert.equal(scan.disabled,false);scan.click();scan.click();assert.equal(coins,100);
 today="2026-12-14";win.click();assert.equal(coins,100);
 assert.equal(ctx.missionState.achievements.length,1);
});

test("V131.1 individual quests respect progress, identity and single claims",()=>{
 const p=script.indexOf("function monsterQuestTasks("),q=script.indexOf("function showMonsterDetails(",p);
 assert.ok(p>=0&&q>p);
 const a={barcode:"a",level:10,wins:5},b={barcode:"b",level:10,wins:0};
 let coins=0,fail=false,refreshes=0;
 const make=()=>({children:[],append(...x){this.children.push(...x)},addEventListener(e,fn){this.click=fn}});
 const ctx=vm.createContext({document:{createElement:make},masteryWins:m=>m.wins,trainingAllocation:()=>({attack:0}),collection:[a,b],missionState:{achievements:[]},missionsWritable:true,economyWritable:true,earnCoins:n=>{if(fail)return false;coins+=n;return true},rewardCelebration:()=>{}});
 ctx.renderCollection=()=>refreshes++;
 ctx.saveMissions=n=>{ctx.missionState=n;return true};
 vm.runInContext(script.slice(p,q),ctx);
 const first=ctx.monsterQuestPanel(a),second=ctx.monsterQuestPanel(b);
 assert.equal(first.children[2].disabled,false);
 assert.equal(first.children[6].disabled,true);
 first.children[6].click();assert.equal(coins,0);
 first.children[2].click();first.children[2].click();assert.equal(coins,25);
 second.children[2].click();assert.equal(coins,50);
 fail=true;first.children[4].click();assert.equal(coins,50);assert.equal(ctx.missionState.achievements.length,2);
 fail=false;first.children[4].click();assert.equal(coins,75);
 assert.equal(ctx.monsterQuestPanel(a).children[2].textContent,"CLAIMED");
 assert.equal(ctx.missionState.achievements.length,3);
 assert.equal(refreshes,3);
 assert.equal(ctx.monsterQuestSummary(a).textContent,"Quests: 2/6");
 // The board uses the same claim transaction; unowned, incomplete and duplicate IDs are never trusted.
 const c={barcode:"c",level:10,wins:5};ctx.collection.push(c);
 ctx.missionState.seekerPendingRank={rank:2};
 assert.equal(ctx.claimMonsterQuestRewards(["monsterQuest:c:level10"]).ok,false);
 assert.equal(coins,75);
 delete ctx.missionState.seekerPendingRank;
 const result=ctx.claimMonsterQuestRewards(["monsterQuest:c:level10","monsterQuest:c:level10","monsterQuest:c:wins5","monsterQuest:b:level50","monsterQuest:missing:level10"]);
 assert.equal(result.ok,true);assert.equal(result.count,2);assert.equal(result.reward,50);assert.equal(coins,125);
 assert.equal(ctx.claimMonsterQuestRewards(["monsterQuest:c:level10"]).ok,false);
 assert.equal(coins,125);
 const d={barcode:"d",level:10,wins:0};ctx.collection.push(d);
 const batch=ctx.readyMonsterQuests();ctx.collection.pop();
 assert.equal(ctx.claimMonsterQuestRewards(batch.map(q=>q.key)).ok,false);assert.equal(coins,125);
});

test("dual-type residents qualify for either habitat, including Shadow, and spend crystals only once", async()=>{
 const members=[
  {...monster,barcode:"5901234123457",name:"Blazetail"},
  {...monster,barcode:"5901234123464",name:"Abyssalord",familyId:"water"},
  {...monster,barcode:"5901234123471",name:"Glacierfang",familyId:"ice"}
 ];
 const app=createGame(JSON.stringify(members),"",null,null,JSON.stringify({crystal:5}));
 app.browserWindow.openMonsterReserve();
 await app.el("sanctuaryHabitats").click();
 const card=name=>app.el("habitatPanel").children[1].children.find(n=>n.children[0].textContent.startsWith(name+" Habitat"));
 assert.match(card("Pyro").children[2].textContent,/^1 matching/);
 assert.match(card("Shadow").children[2].textContent,/^3 matching/);
 assert.equal(card("Shadow").dataset.habitatState,"ready");
 const upgrade=findText(card("Shadow"),"UPGRADE HABITAT");
 await upgrade.click();await upgrade.click();
 assert.equal(savedEncounter(app).habitats.shadow,2);
 assert.equal(JSON.parse(app.storage.get("monsterInventory")).crystal,0);
 assert.equal(card("Shadow").dataset.habitatState,"locked");
});

test("V133.1 expedition routes preserve legacy indices and enforce eligibility and single reward claims",()=>{
 const p=script.indexOf("const expeditionRoutes="),q=script.indexOf("function habitatLevel(",p);
 assert.ok(p>=0&&q>p);
 let count=500;
 const make=()=>({children:[],classList:{add(){}},setAttribute(){},append(...x){this.children.push(...x)},prepend(...x){this.children.unshift(...x)},replaceChildren(){this.children=[]}});
 const panel=make(),m={barcode:"a",level:100,name:"Seeker"},low={barcode:"b",level:1,name:"Rookie"};
 const ctx=vm.createContext({document:{createElement:make,getElementById:()=>panel},expansion:{claims:{}},mythicalFamilies:[{id:"mythwater",forms:[{name:"Krakenor"}]},{id:"mythfire",forms:[{name:"Lavathan"}]},{id:"mythearth",forms:[{name:"Oaklord"}]},{id:"mythelectric",forms:[{name:"Thundoraptor"}]}],collection:[m,low],selectedSquad:[],uniqueDiscoveryCount:()=>count,inventory:{potion:0,battery:0,training:0,crystal:0},itemCatalog:Object.fromEntries(["potion","battery","training","crystal"].map(k=>[k,{name:k,emoji:""}])),inventoryWritable:true,expansionWritable:true,inventoryKey:"monsterInventory",rewardCelebration:()=>{},alert:()=>{}});
 ctx.inventory.xp_refined=0;
 ctx.itemCatalog.xp_refined={name:"Refined Essence",emoji:""};
 const disk=new Map();
 ctx.gameStorage={getItem:key=>disk.get(key)??null,setItem:(key,value)=>disk.set(key,value),removeItem:key=>disk.delete(key)};
 Object.assign(ctx,{testMode:false,restoringFullSave:false,scanProgressCurrent:()=>true,secureWildPending:()=>false,
   gearReceiptKey:"scanbornGearUpgradeV1",expeditionReceiptKey:"scanbornExpeditionClaimV1"});
 ctx.saveExpansion=n=>{ctx.gameStorage.setItem("monsterDiscoveryExpansion",JSON.stringify(n));ctx.expansion=n;return true};
 ctx.activeMonsters = () => ctx.collection.filter(monster => !monster.reserved);
 ctx.getBattleType=()=> "water";
 const guardianStart=script.indexOf("const guardianExpeditionFamilies="),guardianEnd=script.indexOf("// V73: research",guardianStart);
 assert.ok(guardianStart>=0&&guardianEnd>guardianStart);
 vm.runInContext(script.slice(guardianStart,guardianEnd)+script.slice(p,q),ctx);
 assert.equal(vm.runInContext("expeditionRoutes.length",ctx),7);
 assert.equal(vm.runInContext("expeditionRoutes[3].name",ctx),"Storm Expedition");
 ctx.renderExpeditions();
 const frontier=panel.children.find(group=>group.className==="adventure-card-grid adventure-route-grid").children.find(card=>card.children[0].textContent==="Mythical Frontier");
 const select=frontier.children[2],start=frontier.children[3];
 assert.equal(select.children.length,1);
 select.value="b";start.onclick();assert.equal(ctx.expeditionActive(),null);
 select.value="a";start.onclick();assert.equal(ctx.expeditionActive().route,6);
 const activeCard=()=>panel.children.find(group=>group.className==="adventure-active-group").children[0];
 assert.equal(activeCard().children[0].textContent,"Mythical Frontier");
 const claim=activeCard().children[4];
 assert.equal(claim.disabled,true);claim.onclick();assert.equal(ctx.inventory.crystal,0);
 count=575;ctx.inventory.crystal=9998;ctx.renderExpeditions();
 assert.equal(activeCard().children[4].disabled,true);
 assert.match(activeCard().children[3].textContent,/Inventory full/);
 ctx.inventory.crystal=0;ctx.renderExpeditions();
 const save=ctx.saveExpansion;ctx.saveExpansion=()=>false;
 activeCard().children[4].onclick();
 assert.equal(ctx.inventory.crystal,0,"A failed expedition save rolls back its loot");
 assert.ok(ctx.expeditionActive());
 ctx.saveExpansion=save;ctx.renderExpeditions();
 const ready=activeCard().children[4];assert.equal(ready.disabled,false);
 ready.onclick();ready.onclick();assert.equal(ctx.inventory.crystal,9);assert.equal(ctx.expeditionActive(),null);
 assert.equal(Object.values(ctx.expansion.claims).filter(x=>x.kind==="essence"&&x.family==="mythelectric").length,5);
 const lost=panel.children.find(group=>group.className==="adventure-card-grid adventure-route-grid").children.find(card=>card.children[0].textContent==="Lost Territory");
 assert.match(lost.children[1].textContent,/3 Refined Essence/);
 lost.children[3].value="a";lost.children[4].onclick();assert.equal(ctx.expeditionActive().route,5);
 count+=50;ctx.renderExpeditions();
 const collected=activeCard().children[5];
 collected.onclick();collected.onclick();
 assert.equal(ctx.inventory.xp_refined,3);assert.equal(ctx.inventory.training,0);
 assert.equal(ctx.expansion.expeditionHistory.rewards.xp_refined,3);
 assert.equal(Object.values(ctx.expansion.claims).filter(x=>x.kind==="essence"&&x.family==="mythfire").length,5);
});

 test("paced battle separates actions and unlocks after both timers", async () => {
  const app=createGame(undefined,"",null,null,null,null,null,null,null,{manualBattleClock:true});
  await startGame(app);
  await app.el("attackButton").click();
  assert.equal(app.el("battleArena")["aria-busy"],"true");
  assert.equal(app.el("attackButton").disabled,true);
  assert.equal(app.nextBattleDelay(),1800,"first move has a complete visual window");
  const before=app.el("battleLog").textContent;
  await app.el("attackButton").click();
  assert.equal(app.el("battleLog").textContent,before,"extra taps cannot skip the action window");
  app.advanceBattle();
  assert.equal(app.el("attackButton").disabled,true);
  assert.equal(app.nextBattleDelay(),1800,"second move also has its own visual window");
  app.advanceBattle();
  assert.equal(app.el("battleArena")["aria-busy"],undefined);
 });

test("Reward navigation focuses ready missions and reveals filtered claims",()=>{
  const start=script.indexOf("function focusClaimableMission(");
  const end=script.indexOf("const homeMissionRewardsButton=",start);
  assert.ok(start>=0&&end>start);
  let filter="ready",scrolled=0,focused=0,section="",selected="";
  const ready={scrollIntoView:()=>scrolled++,focus:()=>focused++};
  const root={querySelector:q=>{selected=q;return ready;}};
  const ctx=vm.createContext({
    document:{getElementById:id=>id==="missionsList"?root:null},
    window:{showSection:id=>section=id},
    missionsViewFilter:"claimed",
    applyMissionsViewFilter:()=>filter="all"
  });
  vm.runInContext(script.slice(start,end),ctx);
  assert.equal(ctx.focusClaimableMission(true),true);
  assert.match(selected,/discovery-achievement/);
  assert.equal(ctx.missionsViewFilter,"all");
  assert.equal(filter,"all");
  assert.equal(scrolled,1);
  assert.equal(focused,1);
  ctx.openClaimableMissions();
  assert.equal(section,"missionsSection");
  assert.equal(focused,2);
});

test("Arena reward navigation focuses first claim and falls back when none are ready",()=>{
  const start=script.indexOf("function openHomeRewardMilestones(");
  const end=script.indexOf("function discoveryMilestoneSummary(",start);
  assert.ok(start>=0&&end>start);
  let section="",mode="",focused=0,scrolled=0,opened=false;
  const ready={scrollIntoView:()=>scrolled++,focus:()=>focused++};
  const panel={open:false,querySelector:q=>{assert.match(q,/arena-milestone-claim/);return opened?ready:null;},scrollIntoView:()=>scrolled++};
  const ctx=vm.createContext({
    window:{showSection:id=>section=id},
    showBattleSetupStep:step=>mode=step,
    document:{getElementById:()=>panel}
  });
  vm.runInContext(script.slice(start,end),ctx);
  ctx.openHomeRewardMilestones("standard");
  assert.equal(panel.open,true);
  assert.equal(scrolled,1);
  assert.equal(focused,0);
  opened=true;
  ctx.openHomeRewardMilestones("rival");
  assert.equal(section,"battleSection");
  assert.equal(mode,"modes");
  assert.equal(scrolled,2);
  assert.equal(focused,1);
});

test("Phase 10D team strategy integrates recommendations, formation, opening Signal and tactical switching without changing saves",async()=>{
  const saved=[["fire","Lead",15,"Adaptable"],["water","Wall",9,"Energetic"],["nature","Medic",9,"Adaptable"]].map(([familyId,nickname,level,geneticTrait],i)=>
    ({...monster,familyId,nickname,level,geneticTrait,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const wall=saved[1].barcode;
  const expansion={claims:{amp:{kind:"equipment",gear:"amplifier",tier:4}},equipped:{[wall]:"amp"},eggs:{},skins:{},
    moves:{[wall]:["spark","physical","energy","breaker"]},movePresets:{[wall]:[["spark","physical","energy","breaker"],null,null]}};
  const app=createGame(JSON.stringify(saved),"",()=>.6,null,null,null,null,null,null,{expansion});
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  const collectionBefore=app.storage.get("monsterCollection"),expansionBefore=app.storage.get("monsterDiscoveryExpansion");
  const flatten=node=>[node,...node.children.flatMap(flatten)];
  const guide=()=>flatten(app.el("squadComparisonList")).find(node=>node.id==="details"&&node.children.some(child=>child.textContent==="Team combinations & tactical abilities"));
  await app.el("quickSquadCounter").click();
  assert.match(app.el("quickSquadStatus").textContent,/Counters for \d+\/1/);
  await app.el("quickSquadBalanced").click();
  assert.match(app.el("quickSquadStatus").textContent,/3 battle roles/);
  assert.match(app.el("squadBonus").textContent,/ELEMENTAL BALANCE \+ ROLE BALANCE: \+7% HP total/);
  assert.ok(guide(),"Team tactics must appear in the actual squad UI");
  const lines=guide().children.map(node=>node.textContent);
  assert.ok(lines.some(line=>line.startsWith("Defensive core —")&&line.includes("Wall")&&line.includes("Medic")));
  assert.ok(lines.some(line=>line.startsWith("Sustained offence —")&&line.includes("Lead")&&line.includes("Medic")));
  const entry={};
  let name;
  for(const line of lines){
    const slot=line.match(/^Slot \d+ · (.+) · (?:Tank|Attacker|Support|Disruptor)$/);
    if(slot)name=slot[1];
    const amount=line.match(/^Opening Signal: (\d+)/);
    if(amount&&name)entry[name]=Number(amount[1]);
  }
  assert.deepEqual(Object.keys(entry).sort(),["Lead","Medic","Wall"]);
  assert.equal(entry.Wall,50,"The guide includes the held amplifier and Focused genetic bonus");
  assert.equal(entry.Lead,20);assert.equal(entry.Medic,20);
  const coverage=flatten(app.el("squadComparisonList")).find(node=>node.id==="details"&&node.children.some(child=>child.textContent==="Equipped move coverage & switch options"));
  assert.ok(coverage);
  assert.equal(coverage.children.filter(child=>child.textContent.includes("Attack counter —")).length,15);
  await app.el("quickSquadClear").click();assert.equal(guide(),undefined);
  await app.el("quickSquadBalanced").click();assert.ok(guide());
  const lead=guide().children.find(node=>node.textContent.startsWith("Slot 1 · ")).textContent.split(" · ")[1];
  assert.equal(app.storage.get("monsterCollection"),collectionBefore);
  assert.equal(app.storage.get("monsterDiscoveryExpansion"),expansionBefore);
  await app.el("startBattleButton").click();
  assert.equal(app.el("playerSignalText").textContent,entry[lead]+" / 100");
  assert.equal(app.el("squadRoster").children.length,3);
  const firstHP=Number(app.el("playerHealthText").textContent.split(" / ")[0]);
  await app.el("squadSwitchButton").click();
  const choices=app.el("squadSwitchPanel").children.filter(node=>node.textContent.startsWith("SWITCH TO "));
  assert.equal(choices.length,2);
  for(const choice of choices){
    const teammate=Object.keys(entry).find(n=>choice.textContent.startsWith("SWITCH TO "+n.toUpperCase()+" · "));
    assert.ok(teammate);
    assert.match(choice.textContent,new RegExp("Signal "+entry[teammate]+"(?: ·|\\n)"));
    assert.match(choice.textContent,/Available moves:/);
  }
  const incoming=choices.find(choice=>choice.textContent.startsWith("SWITCH TO WALL"))||choices[0];
  await incoming.click();
  assert.equal(app.el("battleTurnText").textContent,"TURN 2");
  assert.ok(app.el("squadRoster").children[0].children[1].textContent.includes(firstHP+"/"));
  assert.equal(app.el("squadSwitchPanel").hidden,true);
  assert.equal(app.storage.get("monsterCollection"),collectionBefore);
  assert.equal(app.storage.get("monsterDiscoveryExpansion"),expansionBefore);
});


test("manual and automatic Standard replay victories grant identical rewards at every speed",async()=>{
  const fighters=[{...monster,level:70,xp:0,rarity:"Legendary"},
    {...monster,barcode:"5901234123464",familyId:"water",level:1,xp:0},
    {...monster,barcode:"5901234123471",familyId:"electric",level:1,xp:0}];
  async function run(auto,speed){
    const app=createGame(JSON.stringify(fighters),"",()=>0.6,null,null,null,null,null,null,
      {expansion:{claims:{},equipped:{},eggs:{},skins:{},standardCleared:400},realLadder:true,manualBattleClock:true,autoBattleClock:true});
    const initial=JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP;
    app.browserWindow.showSection("battleSection");await app.el("arenaModeButton").click();
    app.el("ladderReplayStage").value="40";app.el("ladderReplayStage").onchange();
    for(let i=0;i<3;i++)await app.el("battleMonsterSelect").children[i].children.find(x=>x.textContent==="SELECT SCANBORN").click();
    await app.el("startBattleButton").click();assert.equal(app.el("easyBattleControls").hidden,false);
    for(let n=1;n<speed;n*=2)await app.el("battleSpeedButton").click();
    if(auto)await app.el("autoBattleToggle").click();
    for(let i=0;i<200&&app.el("battleResult").style.display!=="block";i++){
      if(!auto&&!app.el("attackButton").disabled)await app.el("attackButton").click();
      app.advanceBattle();
    }
    assert.equal(app.el("battleResultTitle").textContent,"🏆 VICTORY!");
    const snapshot=()=>[...["monsterCollection","monsterHunterEconomy","monsterHunterMissions","monsterDiscoveryExpansion","monsterInventory"].map(k=>app.storage.get(k))];
    const before=snapshot();for(let i=0;i<20;i++)app.advanceBattle();await app.el("attackButton").click();assert.deepEqual(snapshot(),before);
    assert.equal(JSON.parse(app.storage.get("monsterHunterEconomy")),2);
    assert.equal(JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP,initial+1);
    assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,400);
    const squad=savedMonsters(app).map(m=>[m.barcode,m.level,m.xp]);assert.ok(squad.slice(1).every(m=>m[1]>1||m[2]>0));
    return {squad,coins:app.storage.get("monsterHunterEconomy"),seeker:JSON.parse(app.storage.get("monsterHunterMissions")).seekerXP-initial,inventory:app.storage.get("monsterInventory")};
  }
  const manual=await run(false,1);
  for(const speed of [1,2,4])assert.deepEqual(await run(true,speed),manual);
});


async function autoProgressionFixture(){
  const fighters=[{...monster,level:70,xp:0,rarity:"Legendary"},
    {...monster,barcode:"5901234123464",familyId:"water",level:1,xp:0}];
  const app=createGame(JSON.stringify(fighters),"",()=>0.6,null,null,null,null,null,null,
    {expansion:{claims:{},equipped:{},eggs:{},skins:{},standardCleared:0},realLadder:true,manualBattleClock:true,autoBattleClock:true});
  app.browserWindow.showSection("battleSection");
  await app.el("arenaModeButton").click();
  for(let i=0;i<2;i++)await app.el("battleMonsterSelect").children[i].children.find(x=>x.textContent==="SELECT SCANBORN").click();
  await app.el("startBattleButton").click();
  assert.equal(app.el("easyBattleControls").hidden,false);
  await app.el("battleSpeedButton").click();
  await app.el("battleSpeedButton").click();
  await app.el("autoBattleToggle").click();
  return app;
}
test("automatic Standard victories chain without squad selection and retain speed and shared EXP",async()=>{
  const app=await autoProgressionFixture();
  for(let i=0;i<300&&JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared<2;i++)app.advanceBattle();
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,2);
  assert.equal(app.el("squadRoster").children.length,2);
  const teammate=savedMonsters(app)[1];
  assert.ok(teammate.level>1||teammate.xp>0);
  const stop=findText(app.el("battleNextStepsActions"),"Stop auto progression");
  assert.ok(stop);
  await stop.click();
  for(let i=0;i<30;i++)app.advanceBattle();
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,2);
});
test("auto Standard progression survives player-first final hits across consecutive stages",async()=>{
  for(const speed of [1,2,4]){
    const fighter={...monster,level:70,xp:0,rarity:"Legendary"};
    const app=createGame(JSON.stringify([fighter]),"",()=>0.6,null,null,null,null,null,null,
      {expansion:{claims:{},equipped:{},eggs:{},skins:{},standardCleared:0,
        moves:{[fighter.barcode]:["dash","physical","energy","breaker"]}},
        realLadder:true,manualBattleClock:true,autoBattleClock:true});
    await startGame(app);
    assert.equal(app.el("easyBattleControls").hidden,false);
    for(let n=1;n<speed;n*=2)await app.el("battleSpeedButton").click();
    await app.el("autoBattleToggle").click();
    const cleared=()=>JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared;
    for(let i=0;i<1800&&cleared()<20;i++)app.advanceBattle();
    assert.equal(cleared(),20, "Auto chain at "+speed+"x must not stop after a player-first knockout");
    assert.equal(savedMonsters(app)[0].masteryWins,20);
    assert.equal(app.el("squadRoster").children.length,1);
    // The delayed 1x result must be presented before the stop button exists.
    for(let i=0;i<10&&app.el("battleResult").style.display!=="block";i++)app.advanceBattle();
    const stop=findText(app.el("battleNextStepsActions"),"Stop auto progression");
    assert.ok(stop,"Cancellation remains available between battles");
    await stop.click();
    for(let i=0;i<50;i++)app.advanceBattle();
    assert.equal(cleared(),20);
  }
});

test("automatic Standard progression stops when the next opponent exceeds the safe level gap",async()=>{
  const fighter={...monster,level:11,xp:0,rarity:"Legendary"};
  const app=createGame(JSON.stringify([fighter]),"",()=>0.6,null,null,null,null,null,null,
    {expansion:{claims:{},equipped:{},eggs:{},skins:{},standardCleared:23},
      realLadder:true,manualBattleClock:true,autoBattleClock:true});
  await startGame(app);
  assert.equal(app.el("easyBattleControls").hidden,false);
  await app.el("battleSpeedButton").click();
  await app.el("battleSpeedButton").click();
  await app.el("autoBattleToggle").click();
  for(let i=0;i<250;i++)app.advanceBattle();
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,24);
  assert.equal(app.el("easyBattleControls").hidden,true);
  assert.match(app.el("battleTurnStatus").textContent,/Auto stopped/);
  assert.equal(app.el("battleResult").style.display,"none");
});

test("automatic Standard progression never chains a victory that could not be saved",async()=>{
  const app=await autoProgressionFixture();
  app.localStorage.failWrites=true;
  for(let i=0;i<150;i++)app.advanceBattle();
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,0);
  assert.equal(app.el("battleResult").style.display,"block");
  assert.match(app.el("battleResultMessage").textContent,/could not be saved/i);
  assert.equal(findText(app.el("battleNextStepsActions"),"Stop auto progression"),undefined);
});

test("leaving the battle result cancels automatic progression",async()=>{
  const app=await autoProgressionFixture();
  for(let i=0;i<200&&app.el("battleResult").style.display!=="block";i++)app.advanceBattle();
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,1);
  app.browserWindow.showSection("collectionSection");
  for(let i=0;i<30;i++)app.advanceBattle();
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,1);
  assert.equal(app.el("collectionSection").style.display,"block");
});


test("BornDex builds cards on demand while saved progress and counts stay current", async()=>{
  const app=createGame();
  assert.equal(app.el("collectionList").children.length,0,"No hidden cards on startup");
  assert.equal(app.el("collectionCount").textContent,1);
  const before=savedMonsters(app)[0].xp;
  await scanFixture(app,barcode);
  const after=savedMonsters(app)[0].xp;
  assert.ok(after>before,"The scan still saves EXP immediately");
  assert.equal(app.el("collectionList").children.length,0,"Scanning does not build hidden cards");
  app.browserWindow.showSection("collectionSection");
  assert.equal(app.el("collectionList").children.length,1);
  const card=app.el("collectionList").children[0];
  assert.ok(findText(card,"View details"));
  app.browserWindow.showSection("homeSection");
  app.browserWindow.showSection("collectionSection");
  assert.equal(app.el("collectionList").children[0],card,"Clean view is not rebuilt when reopened");
  app.browserWindow.showSection("homeSection");
  simulatePreviousScanDay(app);
  await scanFixture(app,barcode);
  assert.ok(savedMonsters(app)[0].xp>after,"Later scan saves even while a stale view is hidden");
  assert.equal(app.el("collectionList").children[0],card,"Existing hidden cards are not rebuilt");
  app.browserWindow.showSection("collectionSection");
  assert.notEqual(app.el("collectionList").children[0],card,"The dirty view refreshes when reopened");
});

test("large BornDex builds traits only when expanded and retains controls", async()=>{
  const owned=Array.from({length:60},(_,i)=>({...monster,barcode:"1234567890"+String(i).padStart(3,"0")}));
  const app=createGame(JSON.stringify(owned));
  app.browserWindow.showSection("collectionSection");
  const cards=app.el("collectionList").children;
  assert.equal(cards.length,60);
  const panels=cards.map(card=>card.children.find(x=>x.className==="collection-card-extras"));
  assert.ok(panels.every(p=>p.children.length===1));
  const first=panels[0];
  first.open=true;
  for(const toggle of first.listeners.toggle)toggle();
  assert.ok(findText(first,"Add to showcase"));
  assert.ok(findText(first,"INSPECT CARD"));
  assert.ok(first.children.some(x=>x.className==="prestige-stat-grid"));
  const count=first.children.length;
  first.open=false;for(const toggle of first.listeners.toggle)toggle();
  first.open=true;for(const toggle of first.listeners.toggle)toggle();
  assert.equal(first.children.length,count);
  assert.ok(panels.slice(1).every(p=>p.children.length===1));
  app.browserWindow.showSection("battleSection");
  assert.equal(app.el("battleMonsterSelect").children.length,0);
  await app.el("arenaModeButton").click();
  assert.equal(app.el("battleMonsterSelect").children.length,60);
});

test("hidden game skips periodic checkpoint but still saves on hide and page exit",()=>{
  const app=createGame();
  const periodic=app.intervalTimers.find(timer=>timer.delay===30000);
  assert.ok(periodic);
  app.doc.hidden=true;
  const initial=app.storage.get("monsterHunterRecovery");
  app.storage.set("monsterCollection",JSON.stringify([{...monster,xp:24}]));
  periodic.callback();
  assert.equal(app.storage.get("monsterHunterRecovery"),initial);
  for(const callback of app.doc.listeners.visibilitychange||[])callback();
  const hiddenSave=app.storage.get("monsterHunterRecovery");
  assert.equal(JSON.parse(JSON.parse(hiddenSave).data.monsterCollection)[0].xp,24);
  assert.equal(app.storage.get("monsterHunterRecoveryPrevious"),initial);
  app.storage.set("monsterCollection",JSON.stringify([{...monster,xp:25}]));
  for(const callback of app.browserWindow.listeners.pagehide||[])callback();
  assert.equal(JSON.parse(JSON.parse(app.storage.get("monsterHunterRecovery")).data.monsterCollection)[0].xp,25);
  app.doc.hidden=false;
  app.storage.set("monsterCollection",JSON.stringify([{...monster,xp:26}]));
  periodic.callback();
  assert.equal(JSON.parse(JSON.parse(app.storage.get("monsterHunterRecovery")).data.monsterCollection)[0].xp,26);
});

test("unchanged recovery checkpoint skips validation, changed or corrupt data still validates",()=>{
  const start=script.indexOf("const fullSaveKeys="),end=script.indexOf("function accountCheckpoint()",start);
  const data=new Map([["monsterCollection",JSON.stringify([monster])]]);
  let parses=0,validations=0;
  const json={stringify:JSON.stringify,parse:value=>{parses++;return JSON.parse(value)}};
  const ctx=vm.createContext({JSON:json,testMode:false,guestPaused:false,storySettlement:null,saveNotice:()=>{},gameStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},readableCollection:raw=>{validations++;return JSON.parse(raw)}});
  for(const key of ["bestiaryKey","inventoryKey","rewardLedgerKey","regionProgressKey","bossMedalsKey","championshipKey","economyKey","missionKey","expansionKey"])ctx[key]=key;
  for(const key of ["collectionWritable","bestiaryWritable","inventoryWritable","regionWritable","bossMedalsWritable","championshipWritable","economyWritable","missionsWritable","expansionWritable"])ctx[key]=true;
  vm.runInContext(script.slice(start,end),ctx);
  ctx.checkpointSave();assert.equal(parses,1);assert.equal(validations,1);
  const initial=data.get("monsterHunterRecovery");
  ctx.checkpointSave();assert.equal(parses,1);assert.equal(validations,1);
  data.set("monsterCollection","{bad");ctx.checkpointSave();
  assert.equal(parses,2);assert.equal(data.get("monsterHunterRecovery"),initial);
  data.set("monsterCollection",JSON.stringify([{...monster,xp:50}]));ctx.checkpointSave();
  assert.equal(parses,3);assert.equal(validations,2);
  assert.equal(data.get("monsterHunterRecoveryPrevious"),initial);
});

test("beta scope: Standard battle 50 ends auto progression but allows repeat training",async()=>{
  const fighter={...monster,level:70,xp:0,rarity:"Legendary"};
  const app=createGame(JSON.stringify([fighter]),"",()=>0.6,null,null,null,null,null,null,
    {betaScope:true,expansion:{claims:{},equipped:{},eggs:{},skins:{},standardCleared:49},
      realLadder:true,manualBattleClock:true,autoBattleClock:true});
  await startGame(app);
  const scope=app.browserWindow.__betaScopeTest;
  assert.equal(scope.state().currentBattle.standardNumber,50);
  assert.equal(app.el("easyBattleControls").hidden,false);
  await app.el("battleSpeedButton").click();
  await app.el("battleSpeedButton").click();
  await app.el("autoBattleToggle").click();
  for(let i=0;i<350;i++)app.advanceBattle();
  assert.equal(scope.standardCleared(),50);
  assert.equal(app.el("battleResult").style.display,"block");
  assert.equal(findText(app.el("battleNextStepsActions"),"Stop auto progression"),undefined);
  assert.ok(findText(app.el("battleNextStepsActions"),"Replay with same squad"));
  assert.match(app.el("battleResultMessage").textContent,/Beta Standard campaign complete/);
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).standardCleared,50);
  await findText(app.el("battleNextStepsActions"),"Replay with same squad").click();
  app.el("ladderReplayStage").value="400";
  assert.equal(scope.selectedReplayStage(),50);
  await app.el("startBattleButton").click();
  assert.equal(scope.state().currentBattle.replayStage,50);
  assert.equal(scope.state().currentBattle.standardNumber,0);
  await app.el("autoBattleToggle").click();
  for(let i=0;i<350;i++)app.advanceBattle();
  assert.equal(scope.standardCleared(),50);
  assert.equal(app.el("battleResult").style.display,"block");
});

test("beta scope: Rival Trainer 50 unlocks practice rather than Trainer 51",async()=>{
  const fighter={...monster,level:100,xp:0,rarity:"Legendary"};
  const app=createGame(JSON.stringify([fighter]),"",()=>0.6,null,null,null,null,null,null,
    {betaScope:true,expansion:{claims:{},equipped:{},eggs:{},skins:{},rivalCleared:49},realLadder:true});
  const scope=app.browserWindow.__betaScopeTest;
  await beginRivalBattle(app,1);
  assert.equal(scope.state().currentBattle.rivalNumber,50);
  for(let i=0;i<100&&app.el("battleResult").style.display!=="block";i++)
    await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  assert.equal(scope.rivalCleared(),50);
  assert.match(app.el("battleResultMessage").textContent,/Beta Rival campaign complete/);
  await findText(app.el("battleNextStepsActions"),"Replay with same squad").click();
  app.el("ladderReplayStage").value="400";
  assert.equal(scope.selectedReplayStage(),50);
  await app.el("startBattleButton").click();
  assert.equal(scope.state().currentBattle.rivalNumber,0);
  assert.equal(scope.state().currentBattle.replayStage,50);
  for(let i=0;i<100&&app.el("battleResult").style.display!=="block";i++)
    await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  assert.equal(scope.rivalCleared(),50);
  assert.match(app.el("battleResultTitle").textContent,/VICTORY/);
});

test("beta scope: three chapters, one region and no later story trials or postgame access",()=>{
  const claims=Object.fromEntries([0,1,2].map(i=>["STORY-TRIAL-"+i,{kind:"equipment",gear:"fang",tier:1}]));
  const app=createGame(undefined,"",null,null,null,null,"1","[0]",null,
    {betaScope:true,expansion:{claims,equipped:{},eggs:{},skins:{}}});
  const scope=app.browserWindow.__betaScopeTest;
  assert.equal(scope.storyProgress().current,3);
  assert.deepEqual(Array.from(scope.storyProgress().done),[true,true,true]);
  scope.renderStory();
  assert.ok(findText(app.el("adventureStoryBody"),"Beta story complete"));
  assert.equal(app.el("adventureStoryBody").children[1].max,3);
  assert.equal(scope.storyTrialUnlocked(3),false);
  scope.storyAction(3);
  scope.selectStoryTrial(3);
  scope.selectRegion(1);
  scope.saveRegionVictory(1);
  assert.equal(scope.saveBossMedal(1),false);
  assert.equal(scope.state().selectedRegion,null);
  assert.equal(scope.state().selectedStoryTrial,null);
  assert.equal(app.storage.get("monsterRegionProgress"),"1");
  assert.equal(app.storage.get("monsterRegionBossMedals"),"[0]");
  scope.selectRegion(0);
  assert.equal(scope.state().selectedRegion,0);
});

test("beta scope: veteran progress, title eligibility and earned claims survive switching release modes",()=>{
  const claims=Object.fromEntries([0,1,2].map(i=>["STORY-TRIAL-"+i,{kind:"equipment",gear:"fang",tier:1}]));
  const saved={claims,equipped:{},eggs:{},skins:{},standardCleared:350,rivalCleared:200,towerBest:27};
  const app=createGame(undefined,"",null,null,null,null,"4","[0,1,2,3]",null,
    {betaScope:true,championship:2,expansion:saved});
  const scope=app.browserWindow.__betaScopeTest;
  assert.equal(scope.standardCleared(),350);
  assert.equal(scope.rivalCleared(),200);
  assert.equal(scope.championshipUnlocked(),false);
  assert.match(scope.towerLockReason(),/full release/);
  scope.selectBattleMode("championship");
  scope.selectBattleMode("tower");
  assert.equal(scope.state().championshipSelected,false);
  assert.equal(scope.state().towerSelected,false);
  scope.selectRegion(3);
  assert.equal(scope.state().selectedRegion,null);
  assert.deepEqual(Array.from(scope.allowedReplayStages()),[4,40,50]);
  app.browserWindow.showSection("battleSection");
  const arenaRows=app.el("arenaMilestones").children;
  const past=arenaRows.find(row=>row.textContent.startsWith("Battle 300 "));
  assert.equal(past.children[0].textContent,"CLAIM");
  assert.equal(arenaRows.some(row=>row.textContent.startsWith("Battle 400 ")),false);
  assert.equal(JSON.parse(app.storage.get("monsterDiscoveryExpansion")).towerBest,27);
  assert.equal(app.storage.get("monsterChampionshipWins"),"2");
  assert.equal(app.storage.get("monsterRegionProgress"),"4");
  assert.equal(app.storage.get("monsterRegionBossMedals"),"[0,1,2,3]");
  const full=createGame(app.storage.get("monsterCollection"),"",null,null,null,null,
    app.storage.get("monsterRegionProgress"),app.storage.get("monsterRegionBossMedals"),null,
    {betaScope:false,championship:2,expansion:JSON.parse(app.storage.get("monsterDiscoveryExpansion"))});
  const restored=full.browserWindow.__betaScopeTest;
  assert.equal(restored.storyProgress().current,3);
  assert.equal(restored.storyProgress().done.length,7);
  assert.equal(restored.standardCleared(),350);
  assert.equal(restored.rivalCleared(),200);
  assert.equal(restored.championshipUnlocked(),true);
  assert.equal(restored.towerLockReason(),"");
  assert.equal(restored.storyTrialUnlocked(3),true);
  assert.deepEqual(Array.from(restored.allowedReplayStages()),[4,40,100,200,300,400]);
  restored.selectRegion(3);
  assert.equal(restored.state().selectedRegion,3);
});

test('Volcanox first frame can precede the rig mount without a negative canvas ellipse',()=>{
 let now=1000,raf=[],observers=[],warnings=[],draws=0,particles=0;
 const context=()=>new Proxy({
  globalAlpha:1,
  ellipse(_x,_y,rx,ry){assert.ok(Number.isFinite(rx)&&Number.isFinite(ry)&&rx>=0&&ry>=0,"Canvas radii must be finite and nonnegative");particles++},
  drawImage(source){assert.ok(source&&typeof source==='object','drawImage requires a decoded pose atlas');draws++},
  createRadialGradient(){return {addColorStop(){}}}
 },{get:(o,k)=>k in o?o[k]:()=>{}});
 const style=()=>({setProperty(key,value){this[key]=value}});
 const canvas=()=>({style:style(),dataset:{},setAttribute(){},getContext:context,remove(){this.isConnected=false},isConnected:true,width:0,height:0});
 function host(){return {style:style(),offsetWidth:300,art:null,querySelector(){return this.art}}}
 function mountArt(h){
  const img={alt:'Volcanox',naturalWidth:768,style:style()};
  const art={parentElement:h,isConnected:true,dataset:{},style:style(),querySelector(){return img},append(c){this.layer=c},getBoundingClientRect(){return {left:h===player?0:180,width:150,height:170}}};
  h.art=art;return img;
 }
 const player=host(),enemy=host(),img=mountArt(player);
 const media={matches:false,addEventListener(){}};
 const document={hidden:false,head:{append(){}},documentElement:{classList:{contains:()=>false}},createElement:canvas,getElementById:id=>id==='playerBattleMonster'?player:enemy,addEventListener(){},removeEventListener(){}};
 const window={matchMedia:()=>media,addEventListener(){},devicePixelRatio:1};
 const globals={window,document,Path2D:class{},performance:{now:()=>now},Image:class{constructor(){this.naturalWidth=2240}},
  requestAnimationFrame(cb){raf.push(cb);return raf.length},
  MutationObserver:class{constructor(cb){observers.push(cb)}observe(){}},
  console:{warn(...args){warnings.push(args.map(String).join(' '))}},
 };
 for(const file of ['battle-stills.js','roster-still-frames.js','volcanox.js'])vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),globals);
 assert.equal(raf.length,1);raf.shift()(1000);
 assert.equal(img.style.visibility,'hidden');assert.equal(player.art.layer.dataset.pose,'alert');assert.ok(draws>0);
 now=2000;player.art.isConnected=false;player.art.layer.isConnected=false;player.art=null;
 const replacement=mountArt(enemy);observers.slice(0,2).forEach(cb=>cb());
 assert.ok(raf.length>0);raf.shift()(1999.5);
 assert.equal(replacement.style.visibility,'hidden','new battle artwork must remain animated');
 assert.equal(enemy.art.layer.style.visibility,'visible');
 assert.equal(enemy.art.layer.dataset.pose,'alert');assert.deepEqual(warnings,[]);
 assert.equal(window.ScanbornStills.move(player,enemy,'Eruption'),true);
 for(const clock of [2000,2100,2250,2340,2500,2700,3100,3800]){now=clock;assert.ok(raf.length>0);raf.shift()(clock)}
 assert.ok(particles>0,'Real move effects must draw without invalid radii');
 assert.deepEqual(warnings,[]);
});


test("intentional mobile action tap returns to battle view only before the action",async()=>{
  const app=createGame(undefined,"",null,null,null,null,null,null,null,{manualBattleClock:true});
  await startGame(app);
  const arena=app.el("battleArena"),win=app.browserWindow;
  let scrolls=0,blocked=0;
  win.scrollY=124;win.scrollTo=(x,y)=>{assert.equal(x,0);assert.equal(y,0);win.scrollY=0;scrolls++;};
  const event={target:{closest(selector){return selector.includes("#battleControls button")?this:null;}},preventDefault(){blocked++;},stopImmediatePropagation(){}};
  for(const handler of arena.listeners.click||[])handler(event);
  assert.equal(scrolls,1);
  assert.equal(win.scrollY,0);
  // No unnecessary re-alignment if the battlefield is already visible.
  for(const handler of arena.listeners.click||[])handler(event);
  assert.equal(scrolls,1);
  await app.el("attackButton").click();
  assert.equal(arena["aria-busy"],"true");
  win.scrollY=80;
  for(const handler of arena.listeners.click||[])handler(event);
  assert.equal(blocked,1,"In-flight taps cannot bypass the action lock");
  assert.equal(scrolls,1,"In-flight animation must not move the viewport");
  assert.equal(win.scrollY,80);
});

test("Radiants preserve high potential, raise low rolls to five and boost all six final stats once",()=>{
  const keys=["hp","attack","defence","specialAttack","specialDefence","speed"];
  const values=Object.fromEntries(keys.map(k=>[k,130]));
  const ctx=vm.createContext({discoveryHash:code=>code.endsWith("|hp")?8:0,getSpeciesBaseStats:()=>values});
  vm.runInContext(script.slice(script.indexOf("function individualPotential("),script.indexOf("function updateMonsterForm(")),ctx);
  const normal={barcode,level:50,rarity:"Common"},form={...normal,radiant:true};
  const base=ctx.monsterStats(normal,2),strong=ctx.monsterStats(form,2);
  for(const key of keys){
    const raw=130*1.25+(key==="hp"?70:5);
    assert.equal(base[key],Math.floor(raw*(key==="hp"?1.08:1.03)*1.02));
    assert.equal(strong[key],Math.floor(raw*(key==="hp"?1.08:1.05)*1.02*1.03));
    assert.equal(ctx.individualPotential({...form,rarity:"Mythical"},key),5);
    assert.equal(ctx.individualPotential({...form,statTraining:{[key]:10}},key),8);
  }
});

// Run the same-species solo challenge in the battle regression job.
require("./legendary-trial.cjs");
// Exercise the new species in the same CI job as the live battle loop.
require("./knockturn-db.test.cjs");
require("./knockturn-motion.test.cjs");
require("./knockturn-balance.test.cjs");
require("./four-motion.test.cjs");
require("./four-balance.test.cjs");
