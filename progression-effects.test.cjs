const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {createRequire} = require('node:module');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const deps = createRequire(join(__dirname, 'tests/gifting/package.json'));
const {chromium, devices} = deps('playwright');

test('progression effects render every battle type, training stat and milestone on mobile', async t => {
  // Compare the full registry with the game before painting. A missing type would
  // otherwise fall back to Light and still draw a non-empty canvas.
  const source = readFileSync(join(__dirname, 'script.js'), 'utf8');
  const chart = source.slice(source.indexOf('const battleTypeNames'), source.indexOf('const standardTypes'));
  const names = {...runInNewContext(chart + ';battleTypeNames')};
  assert.equal(Object.keys(names).length, 15);
  assert.equal(names.insect, 'Insect');
  assert.equal(names.warrior, 'Warrior');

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
  page.on('console', msg => {
    if (msg.type() === 'warning' && !msg.text().includes('willReadFrequently')) errors.push(msg.text());
  });
  await page.setContent(`
    <meta name="viewport" content="width=device-width,initial-scale=1">
    <dialog><div id="stage" class="reward-stage"><span class="reward-core">Reward</span></div></dialog>
  `);
  await page.addStyleTag({path: join(__dirname, 'progression-effects.css')});
  // Advance one animation frame at a time, independent of CI CPU and frame rates.
  await page.evaluate(() => {
    let now = 0, sequence = 0;
    const jobs = new Map();
    Object.defineProperty(performance, 'now', {value: () => now});
    window.requestAnimationFrame = callback => {
      jobs.set(++sequence, callback);
      return sequence;
    };
    window.cancelAnimationFrame = id => jobs.delete(id);
    window.step = ms => {
      now += ms;
      const callbacks = [...jobs.values()];
      jobs.clear();
      for (const draw of callbacks) draw(now);
    };
    window.pending = () => jobs.size;
    window.pixels = host => {
      const canvas = host.querySelector('canvas');
      const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
      let count = 0;
      for (let i = 3; i < data.length; i += 4) if (data[i] > 8) count++;
      return count;
    };
  });
  await page.addScriptTag({path: join(__dirname, 'progression-effects.js')});
  const {palette, stats, stars} = await page.evaluate(() => ScanbornProgressionFX);
  assert.deepEqual(Object.fromEntries(Object.entries(palette).map(([key, entry]) => [key, entry[0]])), names);
  const statKeys = ['hp', 'attack', 'defence', 'specialAttack', 'specialDefence', 'speed'];
  assert.deepEqual(Object.keys(stats).sort(), statKeys.sort());
  assert.equal(stars.length, 6);

  async function checkNotice(event, ms, minPixels = 250) {
    const result = await page.evaluate(({event, ms}) => {
      const accepted = ScanbornProgressionFX.notify({
        title: 'Milestone', label: 'Saved', detail: 'Level 25 → 26',
        art: () => document.createElement('div'), ...event
      });
      step(ms);
      const notice = document.querySelector('.scanborn-progression-notice');
      const bounds = notice.getBoundingClientRect();
      const sample = {
        accepted, pixels: pixels(notice), pointerEvents: getComputedStyle(notice).pointerEvents,
        accent: notice.style.getPropertyValue('--progression-accent'),
        fits: bounds.width > 0 && bounds.left >= 0 && bounds.right <= innerWidth
      };
      step(4000);
      return {...sample, pending: pending(), removed: !notice.isConnected};
    }, {event, ms});
    const name = event.stat || event.type || event.kind;
    assert.ok(result.accepted && result.pixels > minPixels, name);
    assert.equal(result.pointerEvents, 'none', name);
    if (event.type) assert.equal(result.accent, palette[event.type][1], name);
    assert.ok(result.fits && result.removed, name);
    assert.equal(result.pending, 0, name);
  }
  for (const type of Object.keys(names)) await checkNotice({kind: 'monster', type}, 600, 200);
  for (const stat of statKeys) await checkNotice({kind: 'monster', type: 'water', stat}, 750);
  await checkNotice({kind: 'monster', ability: true, max: true, stars: [0, 1, 2, 3, 4, 5], crystal: true}, 1100);
  for (const type of ['water', 'fire', 'earth', 'electric']) await checkNotice({kind: 'medal', type}, 1100);
  for (const kind of ['champion', 'rank']) await checkNotice({kind}, 1100);

  for (const kind of ['gear', 'expedition']) {
    const result = await page.evaluate(kind => {
      const dialog = document.querySelector('dialog'), stage = document.getElementById('stage');
      stage.querySelector('canvas')?.remove();
      dialog.showModal();
      const accepted = ScanbornProgressionFX.modal(stage, {kind, type: 'water'});
      step(700);
      const first = pixels(stage);
      step(3500);
      const final = pixels(stage);
      dialog.close();
      return {accepted, first, final, pending: pending()};
    }, kind);
    assert.ok(result.accepted && result.first > 250 && result.final > 250, kind);
    assert.equal(result.pending, 0, kind);
  }

  await page.emulateMedia({reducedMotion: 'reduce'});
  const reduced = await page.evaluate(() => {
    ScanbornProgressionFX.notify({kind: 'monster', title: 'Reduced motion', label: 'Saved'});
    const notice = document.querySelector('.scanborn-progression-notice');
    const result = {visible: notice.getBoundingClientRect().height > 0, pixels: pixels(notice), pending: pending()};
    ScanbornProgressionFX.clear();
    return {...result, removed: !notice.isConnected};
  });
  assert.ok(reduced.visible && reduced.pixels > 0 && reduced.removed);
  assert.equal(reduced.pending, 0);
  assert.deepEqual(errors, []);
});
