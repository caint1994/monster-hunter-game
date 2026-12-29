const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {createRequire} = require('node:module');
const {join} = require('node:path');
const root = join(__dirname, '..');
const deps = createRequire(join(__dirname, 'gifting/package.json'));
const {chromium, devices} = deps('playwright');

test('mobile interface effects follow saved changes, respect the scanner and honour reduced motion', async t => {
  const binary = process.env.SCANBORN_CHROMIUM_EXECUTABLE || process.env.CHROMIUM_PATH;
  const bundled = binary ? null : deps('@sparticuz/chromium').default;
  const browser = await chromium.launch({
    executablePath: binary || await bundled.executablePath(),
    args: binary ? ['--no-sandbox', '--disable-dev-shm-usage'] : bundled.args
  });
  t.after(() => browser.close());
  const page = await browser.newPage({...devices['iPhone 13']});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  // Keep every effect host on screen. The renderer intentionally skips offscreen nodes.
  await page.setContent(`
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <style>
      body{display:grid;grid-template-columns:1fr 1fr;gap:6px}
      body>div,.creature-artwork{min-height:48px}
      #squadOrderList>div{height:30px}
    </style>
    <section id="scannerSection">
      <span id="scannerActivity">Read</span>
      <progress id="scannerEnergyProgress" max="50" value="20"></progress>
      <div id="scannerRewardFeedback"><button>Review reward</button></div>
    </section>
    <div id="dex"><span id="bestiaryCount">14 species</span></div>
    <div id="locked"><div class="bestiary-silhouette">?</div></div>
    <div id="gene">Fierce</div>
    <div id="inventory"><span class="inventory-symbol">Potion</span></div>
    <div id="equipment"><span class="equipment-owner">Held by Reefrazor</span></div>
    <div id="trainingCentreContent"><div class="creature-artwork">Reefrazor</div></div>
    <div id="mastery">Mastery</div>
    <div id="inventoryStatus">Items</div>
    <div id="squadOrderList"><div>1</div><div>2</div><div>3</div></div>
    <div id="battle"><progress id="hp" max="100" value="40"></progress></div>
    <div id="giftNotice">Gift waiting</div>
    <div id="invite">Invite code supplied</div>
    <button id="badgeTarget">Rewards <span id="badge">1</span></button>
  `);
  await page.addStyleTag({path: join(root, 'interface-effects.css')});
  await page.addScriptTag({path: join(root, 'interface-effects.js')});
  const hooks = await page.evaluate(() => {
    const fx = ScanbornInterfaceFX;
    const get = id => document.getElementById(id);
    function check(ok, message) {
      if (!ok) throw Error(message);
    }
    function effect(id, kind) {
      const layers = get(id).querySelectorAll('.interface-fx-layer');
      check(layers.length === (kind ? 1 : 0), id + ' unexpected layer count');
      if (!kind) return;
      check(layers[0].dataset.effect === kind, id + ' expected ' + kind);
      check(layers[0].ariaHidden === 'true', id + ' decorative layer must be hidden from screen readers');
      check(getComputedStyle(layers[0]).pointerEvents === 'none', id + ' must not intercept taps');
    }
    function pulse(id) {
      check(get(id).getAnimations().length === 1, id + ' should animate once');
    }
    fx.scanner('success');
    effect('scannerRewardFeedback', 'scan');
    fx.energy({energy: 20, capacity: 50});
    fx.energy({energy: 19, capacity: 50});
    pulse('scannerEnergyProgress');
    fx.activity(get('scannerActivity'), 'busy');
    pulse('scannerActivity');
    get('scannerSection').classList.add('scanner-fullscreen');
    fx.section();
    fx.scanner('success');
    effect('scannerRewardFeedback');
    get('scannerSection').classList.remove('scanner-fullscreen');
    fx.scanner('info');
    effect('scannerRewardFeedback');

    fx.bestiary(get('dex'), 'Mourveil', true);
    effect('dex');
    fx.registeredSpecies(['Mourveil']);
    fx.bestiary(get('dex'), 'Mourveil', true);
    effect('dex', 'register');
    fx.bestiary(get('locked'), 'Unseen', false);
    pulse('bestiaryCount');
    check(get('locked').firstElementChild.getAnimations().length === 1, 'silhouette pulse');
    fx.gene(get('gene'), 'Fierce');
    effect('gene', 'gene');
    check(get('gene').querySelectorAll('.interface-fx-helix i').length === 9, 'gene helix');

    fx.inventorySnapshot({potion: 3});
    fx.inventoryCard(get('inventory'), 'potion');
    effect('inventory');
    fx.inventorySnapshot({potion: 4});
    fx.inventoryCard(get('inventory'), 'potion');
    effect('inventory', 'inventory');
    fx.inventorySelection(get('inventory'));
    pulse('inventory');
    fx.equipmentCard(get('equipment'), 'fang');
    effect('equipment');
    fx.equipmentSaved('fang', 'transfer');
    fx.equipmentCard(get('equipment'), 'fang');
    effect('equipment', 'equipment');

    fx.trainingSaved({name: 'Reefrazor'}, 'attack');
    effect('trainingCentreContent', 'training');
    const monster = {barcode: 'x', masteryWins: 5};
    fx.masterySaved([monster]);
    fx.masteryCard(get('mastery'), monster);
    effect('mastery', 'mastery');
    fx.xpSaved(get('inventoryStatus'));
    effect('inventoryStatus', 'training');

    const squad = [{barcode: 'a'}, {barcode: 'b'}];
    fx.squad(get('squadOrderList'), squad);
    fx.squad(get('squadOrderList'), squad.reverse());
    effect('squadOrderList', 'squad');
    const battle = {};
    const heal = (id, hp) => fx.heal(get('hp'), id, battle, hp, 100, get('battle'));
    heal('a', 40);
    heal('b', 90);
    effect('battle'); // Switching to a healthier monster is not healing.
    heal('b', 85);
    effect('battle');
    heal('b', 95);
    effect('battle', 'heal');

    fx.gift(1);
    effect('giftNotice', 'notification');
    fx.invitation(get('invite'));
    effect('invite', 'notification');
    fx.notification(get('badgeTarget'), get('badge'), '1');
    pulse('badge');
    return Object.keys(fx);
  });
  await page.locator('#inventory .interface-fx-layer').waitFor({state: 'detached', timeout: 5000});
  assert.equal(await page.evaluate(() => {
    ScanbornInterfaceFX.inventorySnapshot({potion: 3});
    ScanbornInterfaceFX.inventoryCard(document.getElementById('inventory'), 'potion');
    return document.querySelectorAll('#inventory [data-effect="inventory"]').length;
  }), 1);
  await page.evaluate(() => document.documentElement.classList.add('scanborn-reduced-motion'));
  const checkReduced = async () => {
    await page.evaluate(() => ScanbornInterfaceFX.scanner('success'));
    assert.equal(await page.locator('.interface-fx-layer').count(), 0);
  };
  await checkReduced();
  await page.evaluate(() => document.documentElement.classList.remove('scanborn-reduced-motion'));
  await page.emulateMedia({reducedMotion: 'reduce'});
  await checkReduced();

  const script = readFileSync(join(root, 'script.js'), 'utf8');
  const active = [...script.matchAll(/ScanbornInterfaceFX\?\.(\w+)\(/g)].map(m => m[1]);
  for (const name of ['section', 'scanner', 'activity', 'energy', 'registeredSpecies', 'bestiary',
    'gene', 'inventorySnapshot', 'inventoryCard', 'inventorySelection', 'equipmentSaved',
    'equipmentCard', 'trainingSaved', 'masterySaved', 'masteryCard', 'xpSaved', 'squad',
    'heal', 'notification', 'gift', 'invitation']) {
    assert.ok(active.includes(name) && hooks.includes(name), 'Missing interface hook ' + name);
  }
  assert.match(script, /if\(!saveExpansion\(\{\.\.\.expansion,equipped\}\)\)\{[^}]*return;\}\s*globalThis\.window\?\.ScanbornInterfaceFX\?\.equipmentSaved\(/);
  assert.match(script, /gameStorage\.setItem\(bestiaryKey,[^;]+;\s*globalThis\.window\?\.ScanbornInterfaceFX\?\.registeredSpecies\(/);

  // Founders renders standings directly. Server refresh behaviour is covered by live-arena.test.mjs.
  const html = readFileSync(join(root, 'index.html'), 'utf8');
  const summary = html.match(/<section id="foundersSummary"[\s\S]*?<\/details>/);
  const renderer = html.match(/const founderTiers=[\s\S]*?(?=function renderBoardPage\()/);
  assert.ok(summary && renderer, 'Founders standings markup and renderer');
  await page.setContent(summary[0]);
  await page.addScriptTag({content: `const el = id => document.getElementById(id);
    ${renderer[0]}
    renderStanding({tier:'Gold', rating:1100, rank:8});
    renderStanding({tier:'Platinum', rating:1250, rank:4});`});
  assert.equal(await page.locator('#foundersRating').textContent(), '1,250');
  assert.equal(await page.locator('#foundersPosition').textContent(), 'Global #4');
  assert.equal(await page.locator('#foundersTrack').evaluate(e => e.style.getPropertyValue('--progress')), '25%');
  assert.deepEqual(errors, []);
});
