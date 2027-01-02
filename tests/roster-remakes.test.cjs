'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const game = read('script.js');
const loader = read('battle-remakes.js');
const manifest = JSON.parse(loader.match(/\bconst\s+sheets\s*=\s*(\{[\s\S]*?\})\s*;/)[1]);

// Include the four Guardians, the additional ordinary species and Feather-only Aureign.
const families = vm.runInNewContext(game.slice(game.indexOf('const families ='),
  game.indexOf('// Preserve issued draws.')) + '\nfamilies');
const roster = families.flatMap(({id, forms}) =>
  forms.map(({name}, i) => ({name, id, slot: id.startsWith('myth') ? 2 : i})));
function gameTable(key) {
  const match = game.match(new RegExp('const ' + key + '\\s*=\\s*(?:Object\\.freeze\\()?({[\\s\\S]*?})\\)?;'));
  assert.ok(match, 'Missing game data for ' + key);
  return vm.runInNewContext('(' + match[1] + ')');
}
const physical = gameTable('speciesMoves'), special = gameTable('specialAbilities');
const surges = gameTable('surgeBook'), core = gameTable('coreMoves');
const primary = gameTable('speciesMoveSpecializations'), tactical = gameTable('speciesTacticalMoves');
const roles = gameTable('familyRoles');
const roleMoves = {attacker: 'Power Strike', support: 'Team Heal', tank: 'Fortify', disruptor: 'Signal Jam'};
const healAndGuard = ['spirlock', 'pangavolt', 'tundrum', 'spartant', 'rimebell', 'wreckhelm', 'nature', 'mythwater'];
const selfSpecials = [...healAndGuard, 'water', 'cosmic', 'tide', 'mythearth', 'solotl', 'ginkata'];
const guardSpecials = [...healAndGuard, 'magma', 'stone'];
const norm = s => s.trim().toLowerCase().replaceAll('’', "'");

function expectedMoves({name, id, slot}) {
  const variant = key => [primary[name], tactical[name]].find(m => m?.key === key)?.name ?? core[key].name;
  return [
    'Idle', physical[id][slot], physical[id][slot + 3],
    ...['jab', 'slam', 'breaker', 'spark', 'wave', 'cleave', 'dash', 'breach', 'rush'].map(variant),
    special[id].name, variant('burst'), variant('crash'), surges[name][0],
    'Guard', 'Taking damage', 'Healing / Support', 'Victory', 'Defeat', roleMoves[roles[id]], 'Guarded hit'
  ];
}

function sheetSize(file) {
  const bytes = fs.readFileSync(path.join(root, file));
  assert.equal(bytes.toString('ascii', 0, 4), 'RIFF', file);
  assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', file);
  assert.equal(bytes.readUInt32LE(4) + 8, bytes.length, 'Truncated ' + file);
  switch (bytes.toString('ascii', 12, 16)) {
    case 'VP8X': return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
    case 'VP8 ': return [bytes.readUInt16LE(26) & 16383, bytes.readUInt16LE(28) & 16383];
    case 'VP8L': return [1 + (bytes.readUInt16LE(21) & 16383), 1 + ((bytes.readUInt32LE(21) >>> 14) & 16383)];
    default: assert.fail('Invalid WebP header in ' + file);
  }
}

// Exercise the production lazy loader. Only the browser's network and image decoding are stubbed.
function makeLoader(slug) {
  const loaded = new Map();
  class Image {
    async decode() {
      const file = this.src.split('?')[0];
      const key = file.startsWith('assets/radiant/') ? 'rad'
        : file.startsWith('assets/animations/') ? path.basename(file, '.webp') : 'std';
      const expected = key === 'rad' ? 'assets/radiant/' + slug + '.webp'
        : key === 'std' ? (slug === 'emberfang' ? 'assets/emberfang/poses.webp' : 'assets/stills/' + slug + '.webp')
        : 'assets/animations/' + slug + '/' + key + '.webp';
      assert.equal(file, expected);
      loaded.set(key, sheetSize(file));
    }
  }
  const context = vm.createContext({window: {}, Image, document: {
    createElement(tag) { assert.equal(tag, 'script'); return {}; },
    head: {append(script) {
      const file = script.src.split('?')[0];
      assert.equal(file, 'assets/animations/' + slug + '.js');
      vm.runInContext(read(file), context, {filename: file});
      script.onload();
    }}
  }});
  vm.runInContext(loader, context, {filename: 'battle-remakes.js'});
  assert.equal(loaded.size, 0);
  return {api: context.window.ScanbornRemakes, loaded};
}

test('The remake manifest covers all 72 playable species', () => {
  assert.equal(roster.length, 72);
  assert.deepEqual(Object.keys(manifest).sort(), Array.from(roster, m => m.name).sort());
});

test('Every Radiant uses its own portrait in the collection and in battle', () => {
  const context = vm.createContext({window: {}});
  for (const file of ['artwork-portraits.js', 'artwork-loading.js']) vm.runInContext(read(file), context);
  const {portrait} = context.window.ScanbornArtwork;
  for (const {name} of roster) {
    const asset = portrait(name, true, true, true);
    const file = asset.src.split('?')[0];
    assert.equal(file, 'assets/radiant/portraits/' + name.toLowerCase() + '.webp');
    assert.deepEqual(sheetSize(file), [448, 448]);
    assert.equal(portrait(name, false, false, true).src, asset.src);
    assert.notEqual(portrait(name, true, true, false).src, asset.src);
  }
});

for (const [index, monster] of roster.entries()) {
  const {name, id} = monster, slug = name.toLowerCase();
  test(name + ' routes game moves to complete Standard and Radiant animations', async () => {
    const {api, loaded} = makeLoader(slug);
    assert.equal(manifest[name].length, 2);
    const standard = await api.prepare(name, false);
    const {actions, drawBody, effects} = standard.remake;
    if (index >= 52) assert.equal(actions.length, 23);
    assert.equal(typeof drawBody, 'function');
    assert.equal(typeof effects, 'function');
    const byTitle = new Map();
    for (const [i, a] of actions.entries()) {
      assert.equal(a.i, i);
      assert.ok(a.pre >= 0 && a.pre < a.ms && a.impact >= 0 && a.impact < a.ms, a.name);
      for (const title of [a.name, ...a.aliases]) {
        const key = norm(title);
        assert.ok(!byTitle.has(key) || byTitle.get(key) === i, 'Ambiguous move ' + title);
        byTitle.set(key, i);
      }
    }
    for (const [i, title] of expectedMoves(monster).entries()) {
      // Steelarchon retains the additional Fortify performance alongside its playable Signal Jam.
      assert.equal(byTitle.get(norm(title)), name === 'Steelarchon' && i === 21 ? 23 : i, title);
    }
    const role = actions[byTitle.get(norm(roleMoves[roles[id]]))];
    assert.equal(!!role.self, ['tank', 'support'].includes(roles[id]), role.name);
    assert.equal(!!role.guard, roles[id] === 'tank', role.name);
    assert.equal(!!actions[12].self, selfSpecials.includes(id), actions[12].name);
    assert.equal(!!actions[12].guard, guardSpecials.includes(id), actions[12].name);

    const poses = [new Map(), new Map()];
    for (const r of [0, 1]) {
      const rig = r ? await api.prepare(name, true) : standard;
      assert.equal(rig, api.get(name, !!r));
      assert.equal(rig.radiant, !!r);
      assert.deepEqual([...loaded.keys()].sort(), manifest[name][r].slice().sort());
      const {sample} = rig.remake;
      for (const action of actions) {
        const times = new Set([action.pre, action.impact, action.ms - 1]);
        for (let ms = 0; ms < action.ms; ms += 32) times.add(ms);
        for (const ms of times) {
          const s = sample(action.i, ms, !!r);
          assert.ok(s.i === action.i && s.rad === !!r && Number.isInteger(s.k) && s.pose, action.name);
          assert.ok(Number.isFinite(s.x) && Number.isFinite(s.y), action.name);
          if (poses[r].has(s.k)) continue;
          const p = s.p;
          assert.ok(loaded.has(p.src), 'Missing sheet ' + p.src);
          const [width, height] = loaded.get(p.src), [x, y, w, h] = p.rect;
          assert.ok(x >= 0 && y >= 0 && w > 0 && h > 0 && x + w <= width && y + h <= height, s.pose);
          poses[r].set(s.k, p);
        }
      }
      loaded.clear();
      const form = r ? 'Radiant' : 'Standard';
      if (index >= 52) {
        const count = index < 58 ? 36 : index < 60 ? 48 : 60;
        assert.equal(poses[r].size, count, form + ' pose count');
        const drawings = new Set();
        for (const p of poses[r].values()) {
          assert.ok(p.src.startsWith(r ? 'rad' : 'std'), form + ' loaded ' + p.src);
          drawings.add(p.src + ':' + p.rect.join(','));
        }
        assert.equal(drawings.size, count, form + ' distinct drawings');
      } else {
        const minimum = index >= 48 ? 48 : index >= 28 ? 36 : index >= 14 ? 24 : 18;
        assert.ok(poses[r].size >= minimum, 'Missing ' + form + ' drawings');
      }
    }

    // From Tremormaw onward paired drawings have a 20% increase in both dimensions.
    if (index < 14) return;
    assert.equal(poses[0].size, poses[1].size);
    const dimensions = p => p.width ? [p.width, p.height] : [p.edge[2] - p.edge[0], p.edge[3] - p.edge[1]];
    for (const [k, p] of poses[0]) {
      const radiant = dimensions(poses[1].get(k));
      dimensions(p).forEach((value, j) => assert.ok(Math.abs(radiant[j] - value * 1.2) <= 0.5, p.name));
    }
  });
}

// Exercise the full attack sequence alongside the existing roster checks.
require('./thundermaw-attacks.test.cjs');
