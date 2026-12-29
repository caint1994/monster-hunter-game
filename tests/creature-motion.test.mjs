import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createContext, runInContext, runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL('../' + file, import.meta.url), 'utf8');
const source = read('script.js');
const begin = source.indexOf('const families = [');
const end = source.indexOf('if (testMode)', begin);
assert.ok(begin >= 0 && end > begin);
const roster = Array.from(runInNewContext(source.slice(begin, end) +
  ';families.flatMap(f => f.forms.map(form => form.name))')).sort();

// Exercise the public scanner and training cameras with the real lazy-loaded
// scripts. Record crop geometry without decoding every large WebP in memory.
function fixture() {
  const frames = new Map(), scripts = [];
  const media = new EventTarget();
  let time = 0, token = 0;
  const document = Object.assign(new EventTarget(), {
    documentElement: {classList: {contains: () => false}},
    getElementById: () => ({querySelector: () => null}),
    createElement: () => ({}),
    head: {append(node) {
      if (!node.src) return;
      scripts.push(node.src);
      load(node.src);
      node.onload();
    }}
  });
  const window = {matchMedia: () => media, addEventListener() {}};
  const scope = createContext({
    window, document, performance: {now: () => time},
    Image: class { async decode() {} },
    MutationObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame(fn) { frames.set(++token, fn); return token; },
    cancelAnimationFrame(id) { frames.delete(id); }
  });
  function load(filename) {
    runInContext(read(filename), scope, {filename});
  }
  for (const file of ['radiant-stills.js', 'battle-stills.js', 'roster-still-frames.js',
    'artwork-portraits.js', 'artwork-loading.js']) load(file);
  function tick(ms) {
    time += ms;
    for (const [id, draw] of [...frames]) {
      frames.delete(id);
      draw(time);
    }
  }
  return {art: window.ScanbornArtwork, stills: window.ScanbornStills, frames, scripts, tick};
}

function recorder() {
  const noop = () => {};
  const stamps = [];
  let depth = 0;
  const ctx = new Proxy({
    clearRect() { stamps.length = 0; },
    createLinearGradient: () => ({addColorStop: noop}),
    createRadialGradient: () => ({addColorStop: noop}),
    save() { depth++; },
    restore() { assert.ok(--depth >= 0); },
    drawImage(image, ...coords) { stamps.push([image.src.split('?')[0], ...coords]); }
  }, {get: (obj, key) => obj[key] ?? noop});
  const canvas = {dataset: {}, isConnected: true, width: 256, height: 256, getContext: () => ctx};
  function sample(sheet) {
    assert.equal(depth, 0, sheet);
    assert.ok(stamps.length > 0, sheet);
    for (const [file, sx, sy, sw, sh, x, y, w, h] of stamps) {
      assert.equal(file, sheet);
      assert.ok([sx, sy, sw, sh, x, y, w, h].every(Number.isFinite), sheet);
      assert.ok(sx >= 0 && sy >= 0 && sw > 0 && sh > 0 && w > 0 && h > 0, sheet);
    }
    assert.match(canvas.dataset.pose, /^\d+$/, sheet);
    return canvas.dataset.pose;
  }
  return {canvas, sample};
}

test('scanner attacks play through contact without curved slash overlays', async () => {
  const {stills} = fixture();
  for (const [name, element, radiant] of [['Emberfang', 'fire', false], ['Tidalume', 'water', true]]) {
    const {canvas} = recorder();
    const img = {alt: name, dataset: {radiant: String(radiant)}, parentElement: {className: 'type-' + element}};
    const play = await stills.scanner(img, canvas);
    const ctx = canvas.getContext('2d');
    ctx.quadraticCurveTo = () => assert.notEqual(ctx.globalCompositeOperation, 'lighter', name + ' slash');
    play(600);
    const strike = canvas.dataset.pose;
    play(1320);
    assert.notEqual(strike, canvas.dataset.pose, name + ' returns to idle after the strike');
  }
});

test('every playable species loads separate standard and Radiant portraits and sheets', async () => {
  const {art, stills, scripts, frames, tick} = fixture();
  assert.ok(roster.length > 0);
  assert.equal(new Set(roster).size, roster.length);
  assert.deepEqual([...art.names], roster);
  assert.deepEqual(scripts, [], 'opening the game should not load individual rigs');

  for (const name of roster) {
    const start = scripts.length;
    assert.notEqual(art.portrait(name, true).src, art.portrait(name, true, false, true).src, name);
    for (const radiant of [false, true]) {
      const sheet = !radiant && name === 'Emberfang' ? 'assets/emberfang/poses.webp' :
        'assets/' + (radiant ? 'radiant' : 'stills') + '/' + name.toLowerCase() + '.webp';
      const {canvas, sample} = recorder();
      const scanner = await stills.scanner({alt: name, dataset: {radiant: String(radiant)}}, canvas);
      assert.equal(typeof scanner, 'function', sheet);
      scanner(600, true);
      const idle = sample(sheet);
      scanner(1320);
      assert.equal(sample(sheet), idle, sheet + ' scanner returns to idle');
      const attacks = new Set();
      for (const t of [0, 210, 480, 600, 880, 1150]) {
        scanner(t);
        attacks.add(sample(sheet));
      }
      assert.ok(attacks.size >= 2, sheet + ' attack needs distinct poses');

      const actor = stills.training(canvas, {name, radiant});
      await new Promise(resolve => setImmediate(resolve));
      const poses = {};
      for (const pose of ['idle', 'attack', 'defend', 'victory', 'defeat']) {
        actor.play(pose);
        const path = [];
        for (const dt of [0, 200, 200, 200, 200, 200]) {
          tick(dt);
          assert.equal(canvas.hidden, false, sheet + ' ' + pose);
          path.push(sample(sheet));
        }
        poses[pose] = path;
        if (pose === 'victory' || pose === 'defeat') {
          tick(2200);
          assert.equal(frames.size, 0, sheet + ' should hold its final pose');
        }
      }
      assert.equal(poses.idle[0], idle, sheet);
      assert.notDeepEqual(poses.attack, poses.idle, sheet);
      assert.notDeepEqual(poses.defend, poses.idle, sheet);
      assert.notDeepEqual(poses.victory, poses.defeat, sheet);
      actor.play('idle');
      actor.destroy();
      assert.equal(frames.size, 0, sheet);
      assert.equal(canvas.hidden, true, sheet);
    }
    // Emberfang's standard scanner has a dedicated atlas and its Radiant
    // renderer is resident. Other species request one shared script.
    assert.equal(scripts.length - start, name === 'Emberfang' ? 0 : 1, name);
  }
});
