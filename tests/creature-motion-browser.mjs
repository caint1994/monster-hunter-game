// Small mobile browser check for the species outside the original portrait
// manifest. The companion unit suite samples both forms of the complete roster.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';

const require = createRequire(new URL('./gifting/package.json', import.meta.url));
const {chromium} = require('playwright');
const origin = 'http://scanborn.test';
const fixture = `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
  <style>body{display:flex;margin:0}.battle-artwork{position:relative;width:150px;height:140px}
    img{width:100%;height:100%;object-fit:contain}</style>
  <div id="playerBattleMonster"></div><div id="enemyBattleMonster"></div>
  <script src="radiant-stills.js"></script><script src="battle-stills.js"></script>
  <script src="roster-still-frames.js"></script><script src="artwork-portraits.js"></script>
  <script src="artwork-loading.js"></script>`;

test('mobile arena switches both forms without stale hits or hidden fallback portraits', async t => {
  const binary = process.env.SCANBORN_CHROMIUM_EXECUTABLE;
  const bundled = binary ? null : require('@sparticuz/chromium').default;
  const browser = await chromium.launch({
    executablePath: binary || await bundled.executablePath(),
    args: binary ? ['--no-sandbox'] : bundled.args
  });
  t.after(() => browser.close());
  const page = await browser.newPage({viewport: {width: 320, height: 568}, isMobile: true, hasTouch: true});
  page.setDefaultTimeout(10000);
  const requests = [], errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', msg => { if (/Battle pose fallback/.test(msg.text())) errors.push(msg.text()); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === '/') return route.fulfill({contentType: 'text/html', body: fixture});
    if (!/^\/[a-z0-9_/-]+\.(?:webp|js)$/i.test(url.pathname)) return route.fulfill({status: 404});
    requests.push(url.pathname);
    return route.fulfill({path: fileURLToPath(new URL('..' + url.pathname, import.meta.url))});
  });
  await page.goto(origin);
  const additions = await page.evaluate(() => {
    localStorage.setItem('monsterCollection', 'untouched');
    window.hosts = ['player', 'enemy'].map(side => document.getElementById(side + 'BattleMonster'));
    window.mountPair = async (name, flip) => {
      await Promise.all(hosts.map(async (host, i) => {
        const radiant = !!i !== flip;
        const art = document.createElement('div'), img = new Image();
        art.className = 'battle-artwork creature-artwork';
        img.alt = (radiant ? 'Radiant ' : '') + name;
        img.dataset.radiant = String(radiant);
        img.src = ScanbornArtwork.portrait(name, true, true, radiant).src;
        art.append(img);
        host.replaceChildren(art);
        await Promise.all([img.decode(), ScanbornArtwork.loadMotion(name, radiant)]);
      }));
    };
    return ScanbornArtwork.names.filter(name => !Object.hasOwn(ScanbornMonsterPortraits, name));
  });
  for (const name of ['Knockturn', 'Rimebell', 'Frillure', 'Wreckhelm', 'Hypnook', 'Sicklecap', 'Phantarc', 'Spartant', 'Ginkata', 'Wickid',
                      'Tundrum', 'Maplance', 'Galemur', 'Solotl', 'Brontide',
                      'Spirlock', 'Skirmusk', 'Aureign', 'Orcaldera', 'Pangavolt']) {
    assert.ok(additions.includes(name), name + ' needs browser coverage');
  }
  const visible = () => page.waitForFunction(() => hosts.every((host, side) => {
    const [layer] = host.querySelectorAll('canvas');
    if (host.querySelectorAll('canvas').length !== 1 || !layer.dataset.pose) return false;
    const mirror = new DOMMatrix(getComputedStyle(layer).transform).a;
    return layer.dataset.move === 'Idle' && mirror === (side ? 1 : -1) &&
      getComputedStyle(layer).visibility === 'visible' && getComputedStyle(host.querySelector('img')).visibility === 'hidden';
  }));
  const portraits = () => page.waitForFunction(() => hosts.every(host => {
    const img = host.querySelector('img'), layer = host.querySelector('canvas');
    return img.naturalWidth > 0 && getComputedStyle(img).visibility === 'visible' &&
      (!layer || getComputedStyle(layer).visibility === 'hidden' || getComputedStyle(layer).display === 'none');
  }));

  // Switching while reduced motion is enabled should request neither atlas.
  await page.emulateMedia({reducedMotion: 'reduce'});
  await page.evaluate(name => mountPair(name, false), additions[0]);
  await portraits();
  assert.deepEqual(requests.filter(url => url.startsWith('/assets/')),
    ['/assets/radiant/portraits/' + additions[0].toLowerCase() + '.webp']);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await visible();

  for (const [index, name] of additions.entries()) {
    if (index) await page.evaluate(species => mountPair(species, false), name);
    await visible();
    assert.equal(await page.evaluate(() => {
      const [p, e] = hosts;
      return ScanbornStills.move(e, p, 'Quick Strike') && ScanbornStills.move(e, e, 'Guard');
    }), true, name);
    await page.waitForFunction(() => hosts.every(host => host.querySelector('canvas').dataset.move !== 'Idle'));
    // Queue a delayed reaction, then switch the two forms before it can land.
    await page.evaluate(async species => {
      window.previous = hosts.map(host => host.querySelector('canvas'));
      window.hitDeadline = performance.now() + 250;
      ScanbornStills.hit(hosts[0], 250);
      await mountPair(species, true);
    }, name);
    await visible();
    assert.equal(await page.evaluate(() => previous.every(layer => !layer.isConnected)), true);
    await page.waitForFunction(() => performance.now() >= hitDeadline + 100);
    assert.equal(await page.evaluate(() => hosts[0].querySelector('canvas').dataset.move), 'Idle');
    const stem = name.toLowerCase();
    assert.equal(requests.filter(url => url.endsWith('/' + stem + '.js')).length, 1, name + ' shared rig');
    for (const dir of ['stills', 'radiant']) {
      assert.ok(requests.includes('/assets/' + dir + '/' + stem + '.webp'), name + ' ' + dir);
    }
  }

  // Check actual canvas pixels after replacement and the delayed hit deadline.
  await page.waitForFunction(() => hosts.every(host => {
    const layer = host.querySelector('canvas');
    const data = layer.getContext('2d').getImageData(0, 0, layer.width, layer.height).data;
    return data.some((byte, i) => i % 4 === 3 && byte > 128);
  }));
  await page.evaluate(() => document.documentElement.classList.add('scanborn-reduced-motion'));
  await portraits();
  await page.evaluate(() => document.documentElement.classList.remove('scanborn-reduced-motion'));
  await visible();
  await page.evaluate(() => ScanbornStills.finish(...hosts.map(host => host.firstElementChild)));
  await page.waitForFunction(() => hosts.every((host, i) =>
    host.querySelector('canvas').dataset.move === (i ? 'Defeat' : 'Victory')));
  assert.equal(await page.evaluate(() => ScanbornStills.move(hosts[1], hosts[0], 'Quick Strike')), false);
  await page.evaluate(() => {
    window.previous = hosts.map(host => host.querySelector('canvas'));
    hosts.forEach(host => host.replaceChildren());
  });
  assert.equal(await page.evaluate(() => previous.every(layer => !layer.isConnected && !layer.parentElement)), true);
  assert.equal(await page.evaluate(() => localStorage.getItem('monsterCollection')), 'untouched');
  assert.deepEqual(errors, []);
});
