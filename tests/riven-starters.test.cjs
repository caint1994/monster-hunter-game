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
  ${source("script.js").replace("recoveryReady=true;", "window.scanFamilies=ordinaryFamilies;recoveryReady=true;")}
`;
const createGame = vm.runInNewContext(smoke.slice(begin, end) + "\ncreateGame", {
  vm, script, assert, URLSearchParams, queueMicrotask
});
const starters = createGame("[]").browserWindow.scanFamilies.flatMap(family =>
  family.forms.map(({name}) => ({name, familyId:family.id})));

async function duel(draw, seed) {
  const label = (draw.radiant ? "Radiant " : "") + draw.name;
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
  assert.equal(saved[0].barcode, "FIRST-HUNT", label);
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

test("every Standard and Radiant First Hunt can beat Riven alone at Level 1", async () => {
  assert.equal(new Set(starters.map(m => m.name)).size, 67);
  assert.ok(starters.every(m => !m.familyId.startsWith("myth")));
  // The default roll matches story-arena. Optional varied rolls measure
  // misses, critical hits and status effects without requiring a perfect record.
  const samples = Number(process.env.RIVEN_SAMPLES || 0);
  assert.ok(Number.isSafeInteger(samples) && samples >= 0);
  for (const radiant of [false, true]) {
    const fixed = [], varied = [];
    for (const starter of starters) {
      const draw = {...starter, radiant};
      if (radiant) draw.token = "594fbe13-04af-41ef-8727-0123456789ab";
      fixed.push(await duel(draw, 0));
      for (let seed = 1; seed <= samples; seed++) varied.push(await duel(draw, seed));
    }
    const range = key => Math.min(...fixed.map(row => row[key])) + "–" + Math.max(...fixed.map(row => row[key]));
    console.log(radiant ? "Radiant" : "Standard", fixed.length, "starters, turns", range("turns"), "remaining HP", range("hp"));
    if (varied.length) {
      const losses = varied.filter(row => !row.won);
      console.log("Seeded wins", varied.length - losses.length, "of", varied.length, "losses", losses);
    }
    assert.deepEqual(fixed.filter(row => !row.won), []);
  }
});
