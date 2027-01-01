"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const source = fs.readFileSync(path.join(__dirname, "..", "script.js"), "utf8");

function section(startMarker, endMarker) {
  const start = source.indexOf(startMarker), end = source.indexOf(endMarker, start + startMarker.length);
  assert.ok(start >= 0 && end > start, `Production section ${startMarker} through ${endMarker}`);
  return source.slice(start, end);
}
const plain = value => JSON.parse(JSON.stringify(value));
function rewardsHarness({cleared = 0, standard = 0, storage: existing} = {}) {
  const storage = existing || new Map([
    ["monsterCollection", "[]"],
    ["monsterDiscoveryExpansion", JSON.stringify({claims: {}, equipped: {}, eggs: {}, skins: {}, rivalCleared: cleared, standardCleared: standard})]
  ]);
  const restored = JSON.parse(storage.get("monsterCollection") || "[]");
  const events = [], writes = [];
  let failureKey = null;
  class Element {
    constructor() {this.children = []; this.style = {}; this.dataset = {}; this.disabled = false; this.hidden = false; this.textContent = "";}
    append(...children) {this.children.push(...children);}
    appendChild(child) {this.append(child); return child;}
    replaceChildren(...children) {this.children = children;}
    setAttribute(key, value) {this[key] = String(value);}
    after() {}
    querySelector() {return null;}
    querySelectorAll(selector) {return selector === "details" ? this.children.filter(child => child.tagName === "DETAILS") : [];}
  }
  const nodes = new Map();
  const node = key => {if (!nodes.has(key)) nodes.set(key, new Element()); return nodes.get(key);};
  const c = vm.createContext({
    window: {}, featherAccount: null,
    collection: restored.filter(m => !m.donated), donatedMonsters: restored.filter(m => m.donated),
    expansion: JSON.parse(storage.get("monsterDiscoveryExpansion")),
    collectionWritable: true, expansionWritable: true, economyWritable: true,
    rewardLedger: new Set(), expansionKey: "monsterDiscoveryExpansion", economyKey: "monsterHunterEconomy",
    hunterCoins: JSON.parse(storage.get("monsterHunterEconomy") || "0"),
    ordinaryFamilies: ["fire", "water", "electric", "nature", "shadow", "ice", "stone", "wind", "light", "metal", "venom", "cosmic", "magma", "smoke", "reef", "tide"].map(id => ({id})),
    gameStorage: {
      getItem(key) {return storage.get(key) ?? null;},
      setItem(key, value) {if (failureKey === "*" || failureKey === key) throw Error("Storage unavailable"); storage.set(key, String(value)); writes.push(key);},
      removeItem(key) {storage.delete(key);}
    },
    document: {getElementById: node, createElement: () => new Element(), querySelectorAll: () => []},
    statusText: {}, console: {error() {}, warn() {}, log() {}},
    saveNotice: value => events.push(value), rememberBestiaryProgress: () => events.push("bestiary"),
    updateMonsterForm: m => {m.name = m.familyId + "-" + m.rarity;},
    renderCollection: () => events.push("collection"), renderInventory: () => events.push("inventory"),
    renderExpansionInventory: () => events.push("equipment"), renderHunterProfile: () => events.push("profile"),
    rewardCelebration: (...args) => events.push(args), alert: value => events.push(value), confirm: () => true
  });
  vm.runInContext([
    // Keep full-release reward and save-recovery coverage even when beta scope is active.
    "const PUBLIC_BETA_CONTENT_LIMITS=false;",
    section("const campaignLadderLimit=", "const campaignRegionLimit="),
    section("const itemCatalog =", "const itemIDs ="),
    section("function rewardHash(", "function discoveryHash("),
    section("function barcodeClaimed(", "// Discovery expansion:"),
    section("function savedMonster(", "families.push(...mythicalFamilies)"),
    section("function saveCollection(", "// Every accepted scan has a fresh"),
    section("function saveExpansion(", "// V73:"),
    section("function rivalCleared(", "function rivalStage("),
    section("function standardCleared(", "function standardStage("),
    section("function saveCoins(", "const missionKey ="),
    section("// Milestone claims use", "function renderBattleModeCards(")
  ].join("\n"), c);
  return {
    c, storage, writes, events, node,
    run: expression => vm.runInContext(expression, c),
    fail: key => {failureKey = key;},
    reload: () => rewardsHarness({storage})
  };
}

const checkpoints = [10, 25, 50, 75, 100, 150, 200, 250, 300, 350, 400];
const expectedStandard = [
  [10, "xp_charged"], [25, "xp_refined"], [50, "Rare"], [75, "xp_superior"],
  [100, "Epic"], [150, "gear3"], [200, "Legendary"], [250, "outfit"],
  [300, "gear4"], [350, "title"], [400, "Legendary"]
];

test("Rival rewards use the familiar Standard checkpoints and keep the Standard rewards unchanged", () => {
  const h = rewardsHarness();
  assert.deepEqual(plain(h.run("arenaMilestones.map(([n,,kind])=>[n,kind])")), expectedStandard);
  assert.deepEqual(plain(h.run("rivalMilestones.map(reward=>reward.number)")), checkpoints);
  assert.ok(h.run("rivalMilestones.every(reward=>!String(reward.item||'').startsWith('stat_'))"), "Rare stat training is not made farmable by the ladder");
});

test("locked and invalid Rival milestones cannot mint rewards", () => {
  for (const n of checkpoints) {
    const h = rewardsHarness({cleared: n - 1});
    assert.equal(h.c.rivalMilestoneClaimed(n), false);
    assert.equal(h.c.claimRivalMilestone(n), false);
    assert.equal(h.writes.length, 0); assert.equal(h.c.collection.length + h.c.donatedMonsters.length, 0);
  }
  const h = rewardsHarness({cleared: 400});
  for (const n of [0, -1, 11, 401, NaN, "10", null]) {
    assert.equal(h.c.rivalMilestoneClaimed(n), false);
    assert.equal(h.c.claimRivalMilestone(n), false);
  }
  assert.equal(h.writes.length, 0);
});

test("early Rival Essence rewards are stronger than their corresponding Standard rewards", () => {
  const expected = [[10, "xp_refined", 300], [25, "xp_superior", 750], [75, "xp_primal", 2000]];
  for (const [n, item, xp] of expected) {
    const h = rewardsHarness({cleared: n, standard: n});
    assert.equal(h.c.claimRivalMilestone(n), true);
    const reward = h.c.donatedMonsters.find(m => m.barcode === h.c.rivalMilestoneCode(n));
    assert.equal(reward.donated, true); assert.equal(reward.capsuleXP, xp); assert.equal(reward.extractedEssence, item);
    assert.equal(h.c.collection.length, 0);
    assert.deepEqual(h.writes, ["monsterCollection"], "Essence and its claim identifier commit atomically");
    assert.equal(h.c.claimArenaMilestone(n), true);
    const standard = h.c.donatedMonsters.find(m => m.barcode === h.c.arenaMilestoneCode(n));
    assert.ok(reward.capsuleXP > standard.capsuleXP);
  }
});

test("Rival monster milestones award the intended rarities, levels and final pair of distinct families", () => {
  for (const [n, rarity, level, count] of [[50, "Epic", 10, 1], [100, "Legendary", 20, 1], [200, "Legendary", 40, 1], [400, "Legendary", 75, 2]]) {
    const h = rewardsHarness({cleared: n});
    assert.equal(h.c.claimRivalMilestone(n), true);
    assert.equal(h.c.collection.length, count); assert.equal(h.c.donatedMonsters.length, 0);
    assert.deepEqual(h.writes, ["monsterCollection"], "The whole package must save in one write");
    const saved = JSON.parse(h.storage.get("monsterCollection"));
    assert.equal(new Set(saved.map(m => m.barcode)).size, count);
    assert.equal(new Set(saved.map(m => m.familyId)).size, count);
    for (let index = 0; index < count; index++) {
      const m = saved[index];
      assert.equal(m.rarity, rarity); assert.equal(m.level, level); assert.equal(m.xp, 0);
      assert.equal(m.barcode, h.c.rivalMilestoneCode(n, index));
      assert.ok(h.c.ordinaryFamilies.some(f => f.id === m.familyId));
      assert.ok(Number.isFinite(m.attack) && m.attack > 0); assert.ok(Number.isFinite(m.defence) && m.defence > 0);
    }
  }
});

test("Rival equipment milestones save complete Legendary packages atomically", () => {
  for (const [n, expected] of [[150, ["fang"]], [300, ["charm", "core"]]]) {
    const h = rewardsHarness({cleared: n});
    assert.equal(h.c.claimRivalMilestone(n), true);
    const entries = Object.entries(h.c.expansion.claims);
    assert.equal(entries.length, expected.length);
    assert.deepEqual(entries.map(([, gear]) => gear.gear).sort(), expected.sort());
    for (const [code, gear] of entries) {
      assert.ok(code.startsWith("RIVAL-MILESTONE-" + n));
      assert.equal(gear.kind, "equipment"); assert.equal(gear.tier, 4);
    }
    assert.deepEqual(h.writes, ["monsterDiscoveryExpansion"]);
    assert.equal(h.c.collection.length + h.c.donatedMonsters.length, 0);
  }
});

test("existing Rival progress unlocks past rewards without replaying or disturbing Standard claims", () => {
  const h = rewardsHarness({cleared: 400, standard: 400});
  assert.equal(h.c.claimArenaMilestone(400), true);
  const original = plain(h.c.collection);
  for (const n of checkpoints) {
    if (n === 250 || n === 350) {
      assert.equal(h.c.rivalMilestoneClaimed(n), true);
      assert.equal(h.c.claimRivalMilestone(n), false);
    } else {
      assert.equal(h.c.rivalMilestoneClaimed(n), false);
      assert.equal(h.c.claimRivalMilestone(n), true);
    }
  }
  assert.deepEqual(plain(h.c.collection.slice(0, original.length)), original);
  assert.equal(h.c.expansion.rivalCleared, 400); assert.equal(h.c.expansion.standardCleared, 400);
  assert.equal(h.c.arenaMilestoneClaimed(400), true);
  const reopened = h.reload();
  for (const n of checkpoints) {
    assert.equal(reopened.c.rivalMilestoneClaimed(n), true);
    assert.equal(reopened.c.claimRivalMilestone(n), false);
  }
  assert.equal(reopened.writes.length, 0);
});

test("Rival packages cannot be claimed twice, including after a reload", () => {
  for (const n of checkpoints.filter(n => n !== 250 && n !== 350)) {
    const h = rewardsHarness({cleared: n});
    assert.equal(h.c.claimRivalMilestone(n), true);
    const stored = [...h.storage];
    assert.equal(h.c.claimRivalMilestone(n), false); assert.deepEqual([...h.storage], stored);
    const reopened = h.reload();
    assert.equal(reopened.c.rivalMilestoneClaimed(n), true);
    assert.equal(reopened.c.claimRivalMilestone(n), false);
    assert.deepEqual([...h.storage], stored); assert.equal(reopened.writes.length, 0);
  }
});

test("consuming reward Essence or extracting reward monsters retains their permanent claim records", () => {
  for (const n of [10, 25, 50, 75, 100, 200, 400]) {
    const h = rewardsHarness({cleared: n}); h.c.claimRivalMilestone(n);
    const consumed = h.c.donatedMonsters.map(m => ({...m, capsuleXP: 0}));
    const extracted = h.c.collection.map(m => ({...m, donated: true, reserved: false, capsuleXP: 0, extractedEssence: "xp_refined"}));
    assert.equal(h.c.saveCollection([], [...consumed, ...extracted]), true);
    const reopened = h.reload();
    assert.equal(reopened.c.collection.length, 0);
    assert.equal(reopened.c.rivalMilestoneClaimed(n), true);
    assert.equal(reopened.c.claimRivalMilestone(n), false);
    assert.equal(reopened.writes.length, 0);
  }
});

test("failed Rival claims preserve all state and a retry awards exactly one complete package", () => {
  for (const n of checkpoints.filter(n => n !== 250 && n !== 350)) {
    const h = rewardsHarness({cleared: n});
    const key = [150, 300].includes(n) ? "monsterDiscoveryExpansion" : "monsterCollection";
    const state = () => plain({collection: h.c.collection, donated: h.c.donatedMonsters, expansion: h.c.expansion});
    const before = state(), saved = [...h.storage];
    h.fail(key); assert.equal(h.c.claimRivalMilestone(n), false);
    assert.deepEqual(state(), before); assert.deepEqual([...h.storage], saved);
    assert.equal(h.c.rivalMilestoneClaimed(n), false); assert.equal(h.writes.length, 0);
    assert.equal(h.events.filter(event => event === "bestiary").length, 0, "No discovery is announced for an unsaved reward");
    h.fail(null); assert.equal(h.c.claimRivalMilestone(n), true); assert.equal(h.c.claimRivalMilestone(n), false);
    assert.deepEqual(h.writes, [key]); assert.equal(h.reload().c.rivalMilestoneClaimed(n), true);
  }
});

test("Rival claims require only the store they modify and respect blocked saves", () => {
  const collectionReward = rewardsHarness({cleared: 400});
  collectionReward.c.collectionWritable = false;
  assert.equal(collectionReward.c.claimRivalMilestone(400), false);
  assert.equal(collectionReward.c.claimRivalMilestone(300), true, "Equipment is independent of collection storage");
  const equipmentReward = rewardsHarness({cleared: 400});
  equipmentReward.c.expansionWritable = false;
  assert.equal(equipmentReward.c.claimRivalMilestone(300), false);
  assert.equal(equipmentReward.c.claimRivalMilestone(400), true, "Monster packages use a single collection write");
});

test("Rival cosmetic milestones unlock precisely at their saved thresholds", () => {
  for (const n of [250, 350]) {
    const before = rewardsHarness({cleared: n - 1}), after = rewardsHarness({cleared: n});
    assert.equal(before.c.rivalMilestoneClaimed(n), false); assert.equal(after.c.rivalMilestoneClaimed(n), true);
    assert.equal(after.c.claimRivalMilestone(n), false); assert.equal(after.writes.length, 0);
  }
});

test("retired Rival outfit milestones retain unlock records and rank titles still appear in the Seeker profile", () => {
  const h = rewardsHarness();
  Object.assign(h.c, {
    uniqueDiscoveryCount: () => 0, missionState: {lifetimeWins: 0}, bossMedals: new Set(), championshipWins: 0,
    hunterRank: () => ({index: 0, title: "Rookie"}), hunterPoints: () => 0,
    hunterAvatar: () => h.node("avatar"), animateHunter() {}
  });
  vm.runInContext(section("function hunterCosmetics(", "function hunterAppearance(") +
    section("function createSeekerAvatar(", "// Premium ownership is fail-closed"), h.c);
  h.c.expansion.profile = {name: "Seeker", appearance: {}, cosmetic: "Rival Vanguard"};
  h.c.expansion.rivalCleared = 249;
  assert.equal(h.c.hunterCosmetics().find(([name]) => name === "Rival Vanguard")[2], false);
  h.c.expansion.rivalCleared = 250;
  assert.equal(h.c.hunterCosmetics().find(([name]) => name === "Rival Vanguard")[2], true);
  for (const [n, title] of [[349, "Rookie"], [350, "Rival Elite"], [399, "Rival Elite"], [400, "Rival Champion"]]) {
    h.c.expansion.rivalCleared = n;
    h.c.renderHunterIdentity(h.node("root"), "identity");
    assert.equal(h.node("identity").children[2].textContent, title);
  }
  h.c.expansion.standardCleared = 400; h.c.expansion.rivalCleared = 350;
  h.c.renderHunterIdentity(h.node("root"), "identity");
  assert.equal(h.node("identity").children[2].textContent, "Arena Champion", "A completed Standard title is retained over a lower Rival title");
});

function combatRewards() {
  const c = vm.createContext({
    monsterStats: enemy => ({hp: 20 + enemy.level * 2, attack: 5 + enemy.level * 1.4, defence: 5 + enemy.level,
      specialAttack: 5 + enemy.level * 1.4, specialDefence: 5 + enemy.level, speed: 5 + enemy.level})
  });
  vm.runInContext(section("function rivalVictoryCoins(", "function rivalStatus(") +
    section("function battleExperience(", "function finishBattle("), c);
  return c;
}

test("Rival victory coins rise through four tiers and Standard rewards stay at 20 HC", () => {
  const c = combatRewards();
  for (const [n, expected] of [[1, 50], [100, 50], [101, 60], [200, 60], [201, 70], [300, 70], [301, 80], [400, 80]]) {
    assert.equal(c.rivalVictoryCoins(n), expected);
    assert.equal(c.battleCoinReward({regionIndex: null, rivalSquad: [{}], rivalNumber: n, rivalLadder: true}), expected);
  }
  assert.equal(c.battleCoinReward({regionIndex: null}), 20);
  assert.equal(c.battleCoinReward({regionIndex: null, rivalSquad: [{}], rivalNumber: null, rivalLadder: true}), 80);
  assert.equal(c.battleCoinReward({regionIndex: null, rivalSquad: [{}]}), 50);
  for (const n of [-100, 0, NaN, undefined, "bad"]) assert.equal(c.rivalVictoryCoins(n), 50);
  assert.equal(c.rivalVictoryCoins(9999), 80);
});

test("regional, Championship and Tower coin rewards keep their existing precedence", () => {
  const c = combatRewards();
  assert.equal(c.battleCoinReward({regionIndex: 0, rivalSquad: [{}]}), 80);
  assert.equal(c.battleCoinReward({regionIndex: null, rivalSquad: [{}], championship: true}), 150);
  assert.equal(c.battleCoinReward({regionIndex: null, towerFloor: 1}), 55);
  assert.equal(c.battleCoinReward({regionIndex: null, towerFloor: 100}), 550);
  assert.equal(c.battleCoinReward({regionIndex: null, towerFloor: 200, championship: true}), 550);
});

test("Rival XP remains variable with a 20 percent per-opponent bonus and three opponents", () => {
  const c = combatRewards();
  const player = {level: 30}, enemy = {level: 30, rarity: "Rare"};
  const standard = {regionIndex: null}, rival = {regionIndex: null, rivalSquad: [{}, {}, {}]};
  const xp = c.battleExperience(enemy, player, standard);
  const trainerXP = c.battleExperience(enemy, player, rival);
  assert.ok(Math.abs(trainerXP - xp * 1.2) <= 1);
  assert.ok(trainerXP * 3 > xp * 3);
  assert.ok(c.battleExperience({...enemy, level: 45}, player, rival) > trainerXP);
  assert.ok(c.battleExperience({...enemy, rarity: "Legendary"}, player, rival) > trainerXP);
  assert.ok(c.battleExperience(enemy, {level: 70}, rival) < trainerXP);
  assert.notEqual(c.battleExperience({level: 2, rarity: "Common"}, player, rival), trainerXP);
});

test("local battle endings only include a second Seeker for trainer encounters",()=>{
  const c=vm.createContext({});
  vm.runInContext(section("function localSeekerOpponent(", "function finishBattle("),c);
  const story=id=>c.localSeekerOpponent({arenaEncounter:{id}});
  for(const id of ["riven","duel:rivenReef","duel:windSpar"])assert.equal(story(id).name,"Riven");
  assert.equal(story("duel:nella").name,"Nella");
  for(const id of ["wild:Gustrel","duel:sovereign","legendary","finale"])assert.equal(story(id),null);
  assert.equal(c.localSeekerOpponent({tutorial:true}),null);
  assert.equal(c.localSeekerOpponent({rivalName:"Corrupted Signal"}),null);
  const profile={hair:2,jacket:3};
  assert.equal(c.localSeekerOpponent({rivalName:"Riven",opponentLook:profile}).profile,profile);
});

test("the result identity observes newly saved Rival title progress and duplicate finish calls pay once", async () => {
  for (const n of [350, 400]) {
    const h = rewardsHarness({cleared: n - 1}), seen = [], presentation = [];
    let seekerXP=0;
    Object.assign(h.c, {
      window: {}, regions: [], battleFinished: false, storySettlement: null, pendingClubCode: null, battleBoostTimer:null,
      currentSection: "battleSection", reducedMotionRequested:()=>false,
      battleActionWait:()=>1800,setTimeout:(fn,delay)=>presentation.push({fn,delay}),
      currentBattle: {rivalName:"Riven", rivalNumber: n, rivalLadder: true, rivalSquad: [{}, {}, {}], regionIndex: null, player: {name: "Winner"}, enemy: {name: "Opponent"}},
      playCreatureState() {}, playGameSound() {}, gameVibrate() {}, hunterPoints:()=>seekerXP, missionEvent(key,award){seekerXP+=award;return true;}, awardMastery: () => "",
      createArtwork: () => h.node("art"), celebrationArt: () => h.node("celebration"),
      renderHunterIdentity: () => seen.push(h.c.rivalCleared())
    });
    for (const key of ["battleArena", "playerBattleMonster", "enemyBattleMonster", "attackButton", "surgeButton", "defendButton", "elementalButton",
      "breakerButton", "specialButton", "battleItemsButton", "battleItemsPanel", "squadSwitchPanel", "squadSwitchButton",
      "battleControls", "battleAgainButton", "battleResult", "battleResultTitle", "battleResultMessage", "battleResultArtwork"]) h.c[key] = h.node(key);
    vm.runInContext(section("function updateBattleBoost(", "let secureWild =") +
      section("const storyBattleGreetings =", "// Optional story trials") +
      section("function rivalVictoryCoins(", "function rivalStatus(") +
      section("function squadBattleShareRate(", "function recordSquadBattleXP(") +
      section("function battleEXPReason(", "function battleCoinReward(") +
      section("function battleConditionDetail(", "function updateBattleHealth(") +
      section("function battleCoinReward(", "// Separate the two combat actions"), h.c);
    h.node("battleResult").style.display="none";
    h.node("battleArena").style.display="block";
    h.node("battleControls").style.display="grid";
    const utility=h.node("battleUtility");
    const details=h.node("openDetails"); details.tagName="DETAILS"; details.open=true; utility.append(details);
    let finishPoses;
    const poses=[];
    // Run once with the Seeker animation and once with no renderer.
    if(n===350)h.c.playSeekerEnding=(won,opponent,isCurrent)=>{
      poses.push([won,opponent.name,isCurrent()]);
      return new Promise(resolve=>{finishPoses=resolve;});
    };
    h.c.finishBattle(true, "Won.");
    assert.equal(h.node("stBattleBoost").hidden,true);
    assert.deepEqual(seen, [n]);
    assert.equal(utility.inert,true,"Finished utility cannot receive combat input");
    assert.equal(details.open,false,"The utility overlay closes while retaining the panel");
    assert.equal(h.node("battleControls").style.display,"grid","Move grid retains its height during result motion");
    assert.equal(h.c.rivalCleared(), n); assert.equal(h.c.hunterCoins, 80);
    assert.match(h.c.battleResultMessage.textContent, /Milestone reward unlocked/);
    assert.equal(h.c.squadBattleShareRate(h.c.currentBattle), .5);
    h.c.finishBattle(true, "Repeated finish.");
    assert.equal(h.node("stBattleBoost").hidden,true);
    assert.deepEqual(seen, [n]); assert.equal(h.c.hunterCoins, 80);
    assert.equal(h.node("battleResult").style.display,"none","rewards are saved before the visual result");
    assert.equal(presentation.length,1);assert.equal(presentation[0].delay,1800);
    presentation[0].fn();
    assert.equal(h.node("battleResult").style.display,"none","Final poses precede the reward panel");
    assert.equal(presentation.length,2);assert.equal(presentation[1].delay,3600);
    assert.deepEqual(poses,[],"Both Scanborn finish before the Seekers enter");
    presentation[1].fn();
    if(n===350){
      assert.deepEqual(poses,[[true,"Riven",true]]);
      assert.equal(h.node("battleResult").style.display,"none");
      assert.equal(h.node("battleControls").inert,true);
      h.c.finishBattle(true,"Repeated finish during Seeker poses.");
      finishPoses();
      await Promise.resolve();
    }
    assert.equal(h.node("battleResult").style.display,"block");
    assert.equal(h.c.battleAgainButton.hidden,false,"A Rival rematch stays available");
    assert.equal(h.node("battleConditionGuide").hidden,true,"Completed results hide active conditions");
    assert.equal(h.node("battleControls").style.display,"none");
    assert.equal(h.c.hunterCoins,80,"Visual presentation cannot repay rewards");
    assert.equal(h.node("storyBattleVictory").hidden, true, "A Rival battle has no regional story portrait");
  }
});

