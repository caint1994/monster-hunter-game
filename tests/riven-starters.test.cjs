"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const source = file => fs.readFileSync(path.join(__dirname, "..", file), "utf8");

// Use the same browser fixture as story-arena. Only the server draw and random
// numbers are controlled. The scan, collection, story bridge and turns are real.
const smoke = source("tests/battle-smoke.test.cjs");
const begin = smoke.indexOf("function createGame(");
const end = smoke.indexOf("async function startGame(", begin);
assert.ok(begin >= 0 && end > begin);
const script = `
  document.documentElement=document.createElement("html");
  document.getElementById("lostChartDialog").showModal=function(){this.open=true};
  document.getElementById("lostChartDialog").close=function(){this.open=false};
  ${source("chart/launcher.js")}
  ${source("script.js").replace("recoveryReady=true;", `
    window.starterTest={ordinaryFamilies,firstHuntMonster,monsterPersonality,geneticTrait,individualPotential,
      player:()=>currentBattle.player};
    recoveryReady=true;`)}
`;
const createGame = vm.runInNewContext(smoke.slice(begin, end) + "\ncreateGame", {
  vm, script, assert, URLSearchParams, queueMicrotask
});
const api = createGame("[]").browserWindow.starterTest;
const starters = api.ordinaryFamilies.flatMap(family =>
  family.forms.map(({name}) => ({name, familyId:family.id})));
const stats = ["hp", "attack", "defence", "specialAttack", "specialDefence", "speed"];
const token = "594fbe13-04af-41ef-8727-0123456789ab";
const starterId = n => "9a43ae87-86b8-4187-a729-" + n.toString(16).padStart(12, "0");
const potential = m => stats.map(key => api.individualPotential(m, key));

// These UUIDs roll the minimum in all six stats at once. Gifted gives no
// battle bonus to compensate for the attack or defence penalties. Each
// receipt is paired across species and forms, with no stats overridden.
const lowest = [
  ["Brave",       "Fierce",    0x7a9],
  ["Loyal",       "Resilient", 0x241],
  ["Curious",     "Mutated",   0x4d1],
  ["Fierce",      "Adaptable", 0x5a3],
  ["Calm",        "Gifted",    0xf25],
  ["Mischievous", "Energetic", 0x24e],
  ["Wise",        "Gifted",    0x5db],
  ["Wild",        "Gifted",    0x006]
];

test("First Hunt identities cover every potential value in all six stats and keep Radiant floors", () => {
  const rolls = stats.map(() => new Set());
  for (let i = 1; i <= 256; i++) {
    const draw = {...starters[0], starterId:starterId(i)};
    const standard = api.firstHuntMonster({...draw, radiant:false});
    const radiant = api.firstHuntMonster({...draw, radiant:true, token});
    assert.equal(standard.barcode, "FIRST-HUNT-" + draw.starterId);
    assert.equal(radiant.barcode, standard.barcode);
    assert.equal(api.monsterPersonality(standard).name, api.monsterPersonality(radiant).name);
    const values = potential(standard);
    values.forEach((value, j) => rolls[j].add(value));
    assert.deepEqual(potential(radiant), values.map(value => Math.max(5, value)));
  }
  rolls.forEach((observed, j) => assert.deepEqual([...observed].sort(), [3,4,5,6,7,8], stats[j]));
});

async function duel(draw, personality, trait, seed) {
  const legacy = draw.starterId === null;
  const label = (draw.radiant ? "Radiant " : "") + draw.name + " " + (legacy ? "legacy" : personality + "/" + trait);
  let state = Math.imul(seed, 0x9e3779b9);
  const random = seed === 0 ? () => .6 :
    () => ((state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2 ** 32);
  const app = createGame("[]", "", random, null, null, null, null, null, null, {
    realLadder:true,
    firstHuntRoll:async () => draw.name === "Luminala" ? {...draw, name:"Luminox"} : draw
  });
  const bridge = app.el("lostChartViewport").children.at(-1).scanbornChart;
  bridge.ready();
  bridge.write(JSON.stringify({stage:1}));
  assert.equal(bridge.visit("starter"), true, label);
  await app.el("scanFirstHunt").click();
  const back = app.el("monsterPanel").children.find(b => b.textContent === "Return to story");
  assert.ok(back, label + " " + app.el("firstHuntStatus").textContent);
  await back.click();
  const saved = JSON.parse(app.storage.get("monsterCollection"));
  assert.equal(saved.length, 1, label);
  assert.equal(saved[0].barcode, legacy ? "FIRST-HUNT" : "FIRST-HUNT-" + draw.starterId, label);
  assert.equal(saved[0].radiantToken, draw.token, label);
  assert.equal(saved[0].rarity, "Common", label);
  assert.equal(saved[0].familyId, draw.familyId, label);
  assert.equal(saved[0].xp, 50, label);
  // Use the playable name, including for Luminala's legacy storage alias.
  const [lead] = bridge.party().roster;
  assert.equal(lead.name, draw.name, label);
  assert.equal(lead.level, 1, label);
  assert.equal(lead.radiant === true, draw.radiant, label);
  assert.equal(lead.hp, lead.max, label);
  assert.equal(bridge.visit("starter"), false, label);

  const result = [];
  state = Math.imul(seed, 0x9e3779b9);
  assert.equal(bridge.battle("riven", won => result.push(won)), true, label);
  assert.match(app.el("battleLog").textContent, /Riven.*Emberfang/, label);
  const player = app.browserWindow.starterTest.player();
  assert.equal(player.barcode, saved[0].barcode, label);
  assert.equal(api.monsterPersonality(player).name, personality, label);
  assert.equal(api.geneticTrait(player), trait, label);
  const values = legacy ? [4,4,3,5,3,6] : stats.map(() => 3);
  assert.deepEqual(potential(player), draw.radiant ? values.map(n => Math.max(5, n)) : values, label);
  let turns = 0;
  while (!result.length && turns < 60) {
    // New player strategy: basic strike until the energy attack is available.
    const energy = app.el("elementalButton");
    await (energy.disabled ? app.el("attackButton") : energy).click();
    turns++;
  }
  assert.equal(result.length, 1, label);
  const [after] = bridge.party().roster;
  assert.equal(after.name, draw.name, label);
  assert.equal(after.radiant === true, draw.radiant, label);
  assert.equal(after.hp > 0, result[0], label);
  return {label, seed, won:result[0], turns, hp:after.hp};
}

test("every Level 1 starter can beat Riven solo with any personality and minimum potential", async () => {
  assert.equal(new Set(starters.map(m => m.name)).size, 67);
  assert.ok(starters.every(m => !m.familyId.startsWith("myth")));
  assert.equal(new Set(lowest.map(([personality]) => personality)).size, 8);
  assert.equal(new Set(lowest.map(([,trait]) => trait)).size, 6);
  // The default roll matches story-arena. Optional varied rolls measure
  // misses, critical hits and status effects without requiring a perfect record.
  const samples = Number(process.env.RIVEN_SAMPLES || 0);
  assert.ok(Number.isSafeInteger(samples) && samples >= 0);
  for (const radiant of [false, true]) {
    const fixed = [], varied = [];
    for (const starter of starters) {
      const draw = {...starter, radiant, starterId:null};
      if (radiant) draw.token = token;
      fixed.push(await duel(draw, "Calm", "Energetic", 0));
      for (const [personality, trait, id] of lowest) {
        const receipt = {...draw, starterId:starterId(id)};
        fixed.push(await duel(receipt, personality, trait, 0));
        // Different sequences per case, matched between Standard and Radiant.
        for (let i = 0; i < samples; i++) varied.push(await duel(receipt, personality, trait, varied.length + 1));
      }
    }
    assert.equal(fixed.length, 67 * (8 + 1));
    const range = key => Math.min(...fixed.map(row => row[key])) + "–" + Math.max(...fixed.map(row => row[key]));
    console.log(radiant ? "Radiant" : "Standard", fixed.length, "starters, turns", range("turns"), "remaining HP", range("hp"));
    if (varied.length) {
      const losses = varied.filter(row => !row.won);
      console.log("Seeded wins", varied.length - losses.length, "of", varied.length, "losses", losses);
    }
    assert.deepEqual(fixed.filter(row => !row.won), []);
  }
});
