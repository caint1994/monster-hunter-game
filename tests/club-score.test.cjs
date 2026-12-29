const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const deps = require("node:module").createRequire(path.join(__dirname, "gifting/package.json"));
const { chromium } = deps("playwright");
const root = path.join(__dirname, "..");

test("Club soundtrack follows the visible fight and only scores confirmed results", async t => {
  const executablePath = process.env.SCANBORN_CHROMIUM_EXECUTABLE || await deps("@sparticuz/chromium").default.executablePath();
  const browser = await chromium.launch({ executablePath, args: ["--no-sandbox"] });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const club = html.slice(html.indexOf('<section id="hunterClubsSection"'), html.indexOf('<section id="communityHuntSection"'));
  await page.route("**/*", route => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (!file) return route.fulfill({ contentType: "text/html", body: club });
    if (/^club-(raid|raid-stage|boss-hunt)\.mjs$/.test(file))
      return route.fulfill({ contentType: "text/javascript", path: path.join(root, file) });
    if (/^assets\/music\/score-[a-z]+\.mp3$/.test(file))
      return route.fulfill({ contentType: "audio/mpeg", path: path.join(root, file) });
    return route.abort();
  });
  await page.goto("https://scanborn.test/");
  await page.addStyleTag({ path: path.join(root, "club-hub.css") });
  await page.addScriptTag({ path: path.join(root, "game-music.js") });
  await page.evaluate(async () => {
    const { createClubBossHunt } = await import("./club-boss-hunt.mjs");
    const { openRaid, practiceFight } = await import("./club-raid.mjs");
    const find = id => document.getElementById(id);
    const shell = find("hunterClubsSection");
    shell.style.display = "block";
    shell.dataset.clubTab = "board";
    find("hunterClubPanel").hidden = find("hunterClubDetails").hidden = false;
    const date = "2026-12-25";
    const player = ScanbornMusic.init(localStorage);
    window.log = [];
    window.ScanbornMusic = {
      status: player.status,
      scene(id, interrupt) { log.push(id); player.scene(id, interrupt); },
      cue(track, id, next) { log.push(track + ">" + next); player.cue(track, id, next); }
    };
    window.huntState = { bossHealth: 120, bossMaxHealth: 600, endsAt: date, nextAttemptAt: date, yourDamage: 0 };
    window.hunt = createClubBossHunt({ find, request: async () => structuredClone(huntState) });
    await hunt.showForClub(true);
    window.raidState = { ...practiceFight(), practice: false, event: date, now: date, startsAt: date, endsAt: date,
      nextAt: date, participants: 1, locked: false, applied: false, hit: 0, taken: 0, members: [], history: [] };
    window.enterRaid = () => openRaid({ shell, request: async () => structuredClone(raidState), onClose() {} });
  });
  const check = async (...expected) => assert.deepEqual(await page.evaluate(() => log.splice(0)), expected);
  const playing = track => page.waitForFunction(id => ScanbornMusic.status().playing === id, track, { timeout: 6000 });
  const click = name => page.getByRole("button", { name, exact: true }).click();
  await page.evaluate(() => {
    hunterClubsSection.dataset.clubTab = "hunts";
    huntState.attempt = { id: "daily", health: 10, turns: 3, charge: 1, damage: 0 };
  });
  await check();
  await page.click("#clubBossStart");
  await check("boss");
  await playing("boss");
  await page.evaluate(() => { hunterClubsSection.dataset.clubTab = "board"; });
  await check("home");
  await playing("home");
  await page.evaluate(() => { hunterClubsSection.dataset.clubTab = "hunts"; });
  await check("boss");
  await page.evaluate(() => { enterRaid(); });
  await page.locator('[data-move="aqua"]').waitFor();
  await check("home", "boss");
  await click("Guide");
  await page.evaluate(() => hunt.showForClub(true));
  await check("home");
  await click("Practice fight");
  await check("boss");
  await click("End practice");
  await page.evaluate(() => {
    Object.assign(raidState, { applied: true, taken: 100 });
    Object.assign(raidState.me, { step: 1, attempt: 2 });
  });
  await click("Aqua");
  await check("defeat>boss");
  await playing("defeat");
  await page.evaluate(() => Object.assign(raidState, { applied: false, taken: 0, hp: 0 }));
  await click("Refresh raid");
  await click("Refresh raid");
  await check("victory>home");
  await playing("victory");
  await click("Leave raid");
  await check("home", "boss");
  await page.evaluate(() => Object.assign(huntState.attempt, { health: 0, turns: 4 }));
  await page.click("#clubBossAttack");
  await page.click("#clubBossRefresh");
  await check("defeat>home");
  await playing("defeat");
  await page.evaluate(() => {
    Object.assign(huntState.attempt, { id: "tomorrow", health: 20, turns: 5 });
    return hunt.showForClub(true);
  });
  await page.evaluate(() => { huntState.attempt.turns = 6; });
  await page.click("#clubBossAttack");
  await check("boss", "home");
  await page.evaluate(() => {
    Object.assign(huntState.attempt, { id: "last", turns: 0 });
    return hunt.showForClub(true);
  });
  await page.evaluate(() => {
    hunterClubsSection.style.display = "none";
    ScanbornMusic.scene("scanner");
  });
  await check("boss", "scanner");
  await playing("scanner");
  assert.deepEqual(errors, []);
});
