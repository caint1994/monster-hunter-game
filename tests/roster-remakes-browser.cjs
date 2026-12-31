// Run from the repository root with the pinned gifting test dependencies.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');
const pinned = createRequire(path.join(__dirname, 'gifting/package.json'));
const root = path.join(__dirname, '..');

// Use the game's own battle scripts, CSS and image loader, without starting a save.
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scripts = [
  'normal-surges', 'normal-arcana', 'normal-move-effects', 'battle-moves',
  'signatures', 'reactions', 'radiant-stills', 'battle-stills', 'roster-still-frames',
  'artwork-portraits', 'battle-remakes', 'artwork-loading'
];
const tags = [...index.matchAll(/<script src="([\w-]+)\.js(?:\?[^"]*)?"><\/script>/g)]
  .filter(([, name]) => scripts.includes(name));
assert.deepEqual(tags.map(([, name]) => name), scripts, 'Battle script order in index.html');
const fighter = side => '<div class="arena-' + side + ' battle-monster" id="' + side + 'BattleMonster"></div>';
const html = [
  '<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">',
  '<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="battle-focus.css">',
  index.match(/<style>\s*\/\* Neutral, nonanimated[\s\S]*?<\/style>/)[0],
  '<body><div id="battleArena" style="display:block"><div class="battle-stage-3d">',
  fighter('player'), fighter('enemy'), '</div></div>',
  '<div id="playerBattleFeedback"></div><div id="enemyBattleFeedback"></div>',
  '<div id="playerHealthBar"></div><div id="enemyHealthBar"></div>',
  ...tags.map(([tag]) => tag)
].join('');

async function exercise(page) {
  const errors = [], requested = [], images = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => {
    if (/Battle pose fallback|Move effect fallback|remake.*fallback/i.test(msg.text())) errors.push(msg.text());
  });
  await page.route('**/*', route => {
    const file = new URL(route.request().url()).pathname.slice(1);
    if (!file) return route.fulfill({contentType: 'text/html', body: html});
    if (file.endsWith('.webp')) images.push(file);
    if (file.startsWith('assets/animations/')) requested.push(file);
    if (!/^[a-z0-9_/-]+\.(css|js|webp)$/i.test(file) || !fs.existsSync(path.join(root, file))) {
      if (/\.(js|webp)$/.test(file)) errors.push('Missing ' + file);
      return route.fulfill({status: 404});
    }
    return route.fulfill({path: path.join(root, file)});
  });
  await page.clock.install();
  await page.goto('http://scanborn.test/');
  assert.deepEqual(requested, [], 'Individual animations must load on demand');
  assert.deepEqual(images, [], 'No roster images should load before a fighter appears');

  // Let real image decoding finish before freezing the battle clock for each pair.
  let paused = false;
  async function mount(player, enemy, {fallbackPlayer = false} = {}) {
    if (paused) await page.clock.resume();
    const loaded = await page.evaluate(names => Promise.all(names.map((label, i) => {
      const host = i ? enemyBattleMonster : playerBattleMonster;
      const name = label.replace(/^Radiant /, ''), radiant = name !== label;
      const art = document.createElement('div'), img = new Image();
      art.className = 'battle-artwork creature-artwork scanborn-art-placeholder';
      art.dataset.battleSide = i ? 'enemy' : 'player';
      art.dataset.pose = 'left';
      if (radiant) img.dataset.radiant = 'true';
      img.alt = label;
      img.src = ScanbornArtwork.portrait(name, true, true, radiant).src;
      img.style.cssText = 'width:100%;height:auto;max-width:260px;object-fit:contain';
      art.append(img);
      const caption = document.createElement('p');
      caption.textContent = label;
      host.replaceChildren(art, caption);
      return ScanbornArtwork.loadMotion(name, radiant);
    })), [player, enemy]);
    assert.deepEqual(loaded, [true, true], [player, enemy, ...errors].join(' / '));
    await page.waitForFunction(fallback => [playerBattleMonster, enemyBattleMonster].every((host, i) => {
      const layer = host.querySelector('canvas.battle-still-layer');
      const expectRemake = i === 1 || !fallback;
      return layer?.dataset.pose && (layer.dataset.remake === 'true') === expectRemake &&
        getComputedStyle(layer).visibility === 'visible' && host.querySelector('img').style.visibility === 'hidden';
    }), fallbackPlayer, {timeout: 10000});
    await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 10000)));
    paused = true;
    assert.equal(await page.locator('.emberfang-still-layer:not([data-remake="true"])').count(), 0);
    await expectMoves('Idle', 'Idle');
  }
  async function expectMoves(player, enemy) {
    const frames = await page.evaluate(() => Array.from(document.querySelectorAll('canvas.battle-still-layer'), c => {
      const sample = document.createElement('canvas');
      sample.width = sample.height = 48;
      const g = sample.getContext('2d');
      g.drawImage(c, 0, 0, 48, 48);
      const drawn = g.getImageData(0, 0, 48, 48).data.some((v, i) => i % 4 === 3 && v > 128);
      return {move: c.dataset.move, pose: c.dataset.pose, drawn};
    }));
    assert.deepEqual(errors, []);
    assert.deepEqual(frames.map(f => f.move), [player, enemy]);
    assert.ok(frames.every(f => f.drawn && f.pose), JSON.stringify(frames));
    return frames.map(f => f.pose);
  }

  await mount('Emberfang', 'Radiant Emberfang');
  assert.deepEqual(requested.slice().sort(), [
    'assets/animations/emberfang.js', 'assets/animations/emberfang/rad2.webp', 'assets/animations/emberfang/std2.webp'
  ]);
  assert.deepEqual(await page.evaluate(() => {
    const guard = scanbornMoves.play(enemyBattleMonster, enemyBattleMonster, 'Guard', 'fire');
    const attack = scanbornMoves.play(enemyBattleMonster, playerBattleMonster, 'Ember Bite', 'fire');
    scanbornReactions.hit(enemyBattleMonster, enemyHealthBar, 'enemy', 340);
    return [attack, guard];
  }), [true, true]);
  await page.clock.fastForward(300);
  await expectMoves('Ember Bite', 'Guard');
  await page.clock.fastForward(80);
  assert.deepEqual(await expectMoves('Ember Bite', 'Guarded hit'), ['bite-closed', 'wing-shield']);
  await page.clock.fastForward(1800);
  await expectMoves('Idle', 'Idle');

  await mount('Radiant Thundoraptor', 'Thundoraptor');
  assert.equal(requested.filter(file => file === 'assets/animations/thundoraptor.js').length, 1);
  for (const form of ['std', 'rad']) {
    for (let i = 1; i <= 4; i++) assert.ok(requested.includes('assets/animations/thundoraptor/' + form + i + '.webp'));
  }
  // A real Disruptor action should use the Jam drawing, with recoil starting at contact.
  assert.equal(await page.evaluate(() => {
    scanbornReactions.hit(playerBattleMonster, playerHealthBar, 'player', 340);
    return scanbornMoves.play(playerBattleMonster, enemyBattleMonster, 'Signal Jam', 'electric');
  }), true);
  await page.clock.fastForward(300);
  await expectMoves('Idle', 'Signal Jam');
  await page.clock.fastForward(80);
  assert.deepEqual(await expectMoves('Taking damage', 'Signal Jam'), ['Recoil', 'Jam']);
  await page.clock.fastForward(1800);

  assert.equal(await page.evaluate(() => {
    window.done = 0;
    return scanbornSurges.play('Thundoraptor', 'Stormfront Rush', playerBattleMonster, enemyBattleMonster,
      null, () => window.done++);
  }), true);
  await page.clock.fastForward(2050);
  assert.equal((await expectMoves('Stormfront Rush', 'Idle'))[0], 'Flyby');
  const backdrop = page.locator('.battle-stage-3d > canvas');
  assert.equal(await backdrop.count(), 1);
  await page.clock.fastForward(649);
  assert.equal(await page.evaluate(() => window.done), 0);
  await page.clock.fastForward(1);
  assert.equal(await page.evaluate(() => window.done), 1);
  await page.clock.fastForward(1500);
  assert.equal(await page.evaluate(() => window.done), 1);
  await expectMoves('Idle', 'Idle');
  assert.equal(await backdrop.count(), 0);

  await page.evaluate(() => scanbornReactions.finish(
    playerBattleMonster.querySelector('.battle-artwork'), enemyBattleMonster.querySelector('.battle-artwork')));
  await page.clock.fastForward(1000);
  await expectMoves('Victory', 'Defeat');
  await page.clock.fastForward(3200);
  assert.deepEqual(await expectMoves('Victory', 'Defeat'), ['Triumph', 'Rest']);

  // Measure the painted silhouette, including the Radiant size change, in the same scanner camera.
  const [radiant, standard] = await page.evaluate(() => Promise.all(
    [playerBattleMonster, enemyBattleMonster].map(async host => {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 356;
      const paint = await ScanbornStills.scanner(host.querySelector('img'), canvas);
      const draw = (time, still = false) => { paint(time, still); return canvas.dataset.pose; };
      const start = draw(0, true), strike = draw(600);
      const {data, width} = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height);
      let left = width, right = -1;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 128) continue;
        const x = (i >> 2) % width;
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
      return {poses: [start, strike, draw(1320)], width: right - left + 1};
    })));
  for (const form of [radiant, standard]) {
    assert.deepEqual(form.poses, ['Ready', 'Rake', 'Ready']);
    assert.ok(form.width > 0);
  }
  const ratio = radiant.width / standard.width;
  assert.ok(Math.abs(ratio - 1.2) < 0.04, 'Expected a 20% wider Radiant, saw scale ' + ratio);
  await expectMoves('Victory', 'Defeat');

  // Keep wings, tall victory poses and Wreckhelm's separate anchor inside the close-up.
  const checkCloseUps = names => page.evaluate(names => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 160;
    const ctx = canvas.getContext('2d', {willReadFrequently: true});
    const issues = [];
    for (const name of names) {
      const rig = ScanbornRemakes.get(name, true), draw = ScanbornRemakes.closeUp(rig, canvas);
      for (const action of [0, 1, 16, 19, 20]) {
        for (let time = 0; time <= 1300; time += 100) {
          draw(action, time);
          const {data} = ctx.getImageData(0, 0, 160, 160);
          let painted = 0, edge = 0;
          for (let i = 0; i < 160 * 160; i++) {
            if (data[i * 4 + 3] < 136) continue;
            painted++;
            if (i < 160 || i >= 159 * 160 || i % 160 === 0 || i % 160 === 159) edge++;
          }
          if (!painted || edge > 1) issues.push({name, action, time, painted, edge});
        }
      }
    }
    return issues;
  }, names);
  for (const pair of [['Prismwing', 'Gustrel'], ['Wreckhelm', 'Galemur']]) {
    await mount(...pair.map(name => 'Radiant ' + name));
    assert.deepEqual(await checkCloseUps(pair), []);
  }

  // The new rigs must load only the selected form and use the live combat clock.
  await mount('Knockturn', 'Radiant Pangavolt');
  assert.ok(images.includes('assets/radiant/portraits/pangavolt.webp'));
  assert.ok(requested.includes('assets/animations/knockturn/std3.webp'));
  assert.ok(requested.includes('assets/animations/pangavolt/rad5.webp'));
  assert.ok(!requested.some(file => /\/(knockturn\/rad|pangavolt\/std)/.test(file)));
  assert.deepEqual(await page.evaluate(() => [
    scanbornMoves.play(enemyBattleMonster, playerBattleMonster, 'Inside Flurry', 'shadow'),
    scanbornMoves.play(enemyBattleMonster, enemyBattleMonster, 'Fortify', 'earth')
  ]), [true, true]);
  await page.clock.fastForward(380);
  await expectMoves('Inside Flurry', 'Fortify');
  await page.clock.fastForward(1800);
  await expectMoves('Idle', 'Idle');
  assert.equal(await page.evaluate(() => scanbornSurges.play(
    'Pangavolt', 'Closed Circuit', enemyBattleMonster, playerBattleMonster)), true);
  await page.clock.fastForward(2050);
  await expectMoves('Idle', 'Closed Circuit');
  assert.equal(await backdrop.count(), 1);
  await page.clock.fastForward(1500);
  await expectMoves('Idle', 'Idle');
  assert.equal(await backdrop.count(), 0);

  // A missing renderer should leave the original fighter usable and allow a later retry.
  await page.route('**/assets/animations/oaklord.js*', route => route.abort(), {times: 1});
  await mount('Oaklord', 'Radiant Emberfang', {fallbackPlayer: true});
  assert.equal(await page.evaluate(() => scanbornMoves.play(enemyBattleMonster, playerBattleMonster, 'Root Colossus', 'leaf')), true);
  await page.clock.fastForward(380);
  await expectMoves('Root Colossus', 'Idle');
  await mount('Oaklord', 'Radiant Emberfang');
  assert.equal(await page.evaluate(() => scanbornMoves.play(playerBattleMonster, playerBattleMonster, 'Team Heal', 'leaf')), true);
  await page.clock.fastForward(380);
  await expectMoves('Team Heal', 'Idle');

  // Switch during an action and then request static portraits.
  await mount('Thundoraptor', 'Radiant Emberfang');
  assert.equal(await page.evaluate(() => scanbornMoves.play(playerBattleMonster, enemyBattleMonster, 'Power Strike', 'fire')), true);
  await page.clock.fastForward(380);
  await expectMoves('Idle', 'Power Strike');
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.clock.runFor(100);
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.battle-artwork img')]
    .map(img => img.naturalWidth > 0 && getComputedStyle(img).visibility === 'visible')), [true, true]);
  const played = await page.evaluate(() => scanbornMoves.play(enemyBattleMonster, playerBattleMonster, 'Raptor Slash', 'electric'));
  assert.ok(!played);
  assert.deepEqual(errors, []);
}

async function run() {
  const local = process.env.LOCAL_CHROMIUM;
  const chrome = local ? null : pinned('@sparticuz/chromium').default;
  const browser = await pinned('playwright').chromium.launch({
    headless: true, executablePath: local || await chrome.executablePath(), args: local ? ['--no-sandbox'] : chrome.args
  });
  try {
    const page = await browser.newPage({viewport: {width: 390, height: 844}, isMobile: true, hasTouch: true, deviceScaleFactor: 3});
    await exercise(page);
    console.log('Battle remakes passed at 390 x 844 @3x with both forms, guard, reactions, roles, Surge, scanner, fallback and reduced motion');
  } finally {
    await browser.close();
  }
}

module.exports = run;
if (require.main === module) run().catch(error => { console.error(error); process.exitCode = 1; });
