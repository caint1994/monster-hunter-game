// From the repository root, after installing the tests/gifting dependencies:
// node --test tests/training-drills-browser.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {createRequire} = require('node:module');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const pinned = createRequire(join(__dirname, 'gifting/package.json'));
const {chromium} = pinned('playwright');
const root = join(__dirname, '..');

test('all six training drills can be cleared, missed and cancelled at every difficulty', async () => {
  // Derive the answer key from the game, independently of the puzzle and its hints.
  const src = readFileSync(join(root, 'script.js'), 'utf8');
  const chart = src.slice(src.indexOf('const battleTypeNames'), src.indexOf('const standardTypes'));
  const [names, targets] = runInNewContext(chart + ';[battleTypeNames, battleTypeBeats]');
  const beats = Object.fromEntries(Object.keys(names).map(k => [names[k], targets[k].map(t => names[t])]));
  assert.equal(Object.keys(beats).length, 15);
  const binary = process.env.SCANBORN_CHROMIUM_EXECUTABLE;
  const bundled = binary ? null : pinned('@sparticuz/chromium').default;
  const browser = await chromium.launch({
    executablePath: binary || await bundled.executablePath(),
    args: binary ? ['--no-sandbox'] : bundled.args
  });
  try {
    const page = await browser.newPage({viewport: {width: 320, height: 568}, hasTouch: true});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addScriptTag({path: join(root, 'training-drills.js')});
    await page.evaluate(beats => {
      let seed = 43;
      Math.random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      const check = (ok, reason) => { if (!ok) throw Error(reason); };
      const keys = ['hp', 'attack', 'defence', 'specialAttack', 'specialDefence', 'speed'];
      const seen = new Set();
      for (const d of [0, 1, 2]) for (const key of keys) {
        const used = new Set();
        function start(i = 0) {
          const stage = document.createElement('div'), pad = document.createElement('div');
          document.body.replaceChildren(stage, pad);
          const r = {stage, pad, active: true, results: []};
          window.ScanbornTrainingDrills.play(key, {
            i, d, stage, pad, beats, used, note() {}, bar() {}, valid: () => r.active,
            done: pass => r.results.push(pass), frame: draw => { r.tick = draw; }
          });
          r.buttons = [...pad.querySelectorAll('button')];
          r.tick(0);
          return r;
        }
        for (let i = 0; i < 5; i++) {
          const {stage, buttons, tick, results} = start(i);
          if (key === 'hp') {
            const [band, needle] = stage.firstElementChild.children[1].children;
            for (let t = 16; !results.length && t < 5000; t += 16) {
              const right = parseFloat(needle.style.left) < parseFloat(band.style.left) + parseFloat(band.style.width) / 2;
              buttons[0].dispatchEvent(new KeyboardEvent(right ? 'keydown' : 'keyup', {key: ' '}));
              tick(t);
            }
          } else if (key === 'attack' || key === 'defence') {
            for (let t = 16; !results.length && t < 6000; t += 16) {
              tick(t);
              if (stage.textContent.includes('Strike!')) buttons[0].click();
              const locked = [...stage.querySelectorAll('.sbshield')].findIndex(el => el.textContent.includes('▼'));
              if (locked >= 0) buttons[locked].click();
            }
          } else if (key === 'specialAttack') {
            const shields = [...stage.querySelectorAll('.sbshield')].map(el => el.lastChild.textContent);
            const moves = buttons.map(b => b.firstChild.textContent);
            for (const type of [...shields, ...moves]) seen.add(type);
            check(shields.length === (d === 2 ? 3 : 2), 'Shield count');
            check(moves.length === (d === 0 ? 3 : 4), 'Move count');
            check(moves.filter(m => beats[m].includes(shields[0])).length === (d ? 2 : 1), 'Trap difficulty');
            let paths = [[]];
            for (const target of shields) {
              paths = paths.flatMap(path => moves.filter(m => !path.includes(m) && beats[m].includes(target))
                .map(m => [...path, m]));
            }
            check(paths.length === 1, 'Expected a unique solution for ' + shields);
            for (const move of paths[0]) buttons[moves.indexOf(move)].click();
          } else if (key === 'specialDefence') {
            const show = [3050, 2700, 2500][d], input = [5700, 5100, 4900][d];
            tick(show - 1);
            const pattern = [...stage.querySelectorAll('.sbsymbols span')].map(el => el.textContent);
            check(pattern.length === 4 + d && buttons.every(b => b.disabled), 'Memorisation time');
            if (d === 2 || (d === 1 && i % 2 === 0)) pattern.reverse();
            tick(show);
            check(buttons.every(b => !b.disabled) && !stage.querySelector('.sbsymbols').textContent.match(/[▲●◆✚]/), 'Recall');
            tick(show + input - 1);
            for (const symbol of pattern) buttons.find(b => b.textContent === symbol).click();
          } else {
            const count = [4, 6, 7][d], limit = [3500, 3450, 3180][d];
            for (let gate = 1; gate <= count; gate++) {
              tick((limit - 1) * gate / count);
              const lane = [...stage.querySelectorAll('.sbgates div')].findIndex(el => el.classList.contains('next')) % 3;
              buttons[lane].dispatchEvent(new PointerEvent('pointerdown', {isPrimary: true, pointerType: 'touch'}));
              buttons[lane].dispatchEvent(new MouseEvent('click', {detail: 1}));
            }
          }
          buttons[0].click();
          tick(20000);
          check(results.length === 1 && results[0] === true, key + ' clear or duplicate result at ' + d);
        }
        if (key === 'specialAttack') check(used.size === 5, 'Repeated shield chain');
        used.clear();
        const idle = start();
        const deadline = key === 'speed' ? [3500, 3450, 3180][d] :
          key === 'specialDefence' ? [8750, 7800, 7400][d] : 12000;
        for (let t = 16; t < deadline; t += 16) idle.tick(t);
        idle.tick(deadline + 1);
        check(idle.results.length === 1 && idle.results[0] === false, key + ' timeout at ' + d);
        const cancelled = start();
        cancelled.active = false;
        cancelled.buttons[0].click();
        cancelled.tick(20000);
        check(!cancelled.results.length, key + ' resolved after cancellation');
      }
      check(Object.keys(beats).every(type => seen.has(type)), 'Missing type coverage');
    }, beats);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
