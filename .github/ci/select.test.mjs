import {test} from 'node:test';
import assert from 'node:assert/strict';
import {select, selectMerge} from './select.mjs';

const full = {devices:true, onboarding:true, borndex:true, collection:true, squad:true, balance:true};
const enabled = paths => Object.keys(select(paths)).filter(key => select(paths)[key]);

test('unknown, malformed, shared and dependency changes require the full suite', () => {
  for (const paths of [null, [], [null], ...[
    'script.js', 'index.html', '.github/ci/select.mjs', '.github/workflows/onboarding-audit.yml',
    'tests/gifting/package-lock.json', 'chart/package.json', 'package.json', 'new-engine/rules.ts',
    'docs/../script.js', 'docs/README\nsquad=false.md'
  ].map(path => ['README.md', path])]) assert.deepEqual(select(paths), full);
});

test('visible interfaces and chart changes exercise the browser suites', () => {
  for (const path of ['chart/index.html','chart/map.js','account.html','beta.html','privacy.html',
    'assets/stills/move.webp','artwork/item.png','collection-ui.js','scanner.css','wild-battle-client.mjs']) {
    assert.deepEqual(enabled([path]), ['devices','onboarding','borndex']);
  }
  assert.equal(select(['style.css']).collection, true);
  assert.deepEqual(enabled(['tests/cross-device-browser.mjs','tests/borndex-browser.mjs',
    'tests/onboarding-browser.mjs','tests/collection-controls.test.mjs','tests/squad-builder.test.mjs']),
    ['devices','onboarding','borndex','collection','squad']);
  assert.deepEqual(enabled(['tests/quality-of-life-browser.mjs']), ['onboarding']);
});

test('retain every balance trigger, including PvP migration changes', () => {
  for (const path of ['online-battle-view.js', 'balance/engine.cjs', 'tests/pvp/squad-pvp-db.mjs',
    'supabase/migrations/2026_squad_pvp_patch.sql','tests/battle-smoke.test.cjs',
    ...['balance-check','experience-economy','dashboard'].map(name => `tests/${name}.test.mjs`),
    ...['simulation','campaign','squads','elements','field'].map(name => `tests/${name}.test.cjs`)]) {
    assert.equal(select([path]).balance, true, path);
  }
});

test('only known isolated changes can omit all six optional suites', () => {
  const isolated = ['docs/PASSWORD_RECOVERY.md','README.md','tests/account-session.test.mjs',
    'supabase/functions/scanborn-wild-battle/index.ts','supabase/patches/wild_encounter_recovery.sql'];
  assert.deepEqual(enabled(isolated), []);
  assert.deepEqual(enabled([...isolated, 'tests/squad-builder.test.mjs']), ['squad']);
});

test('verify both merge parents and the complete NUL-delimited diff, including moves', () => {
  const base = 'a'.repeat(40), head = 'b'.repeat(40);
  const run = diff => args => args[0] === 'show' ? `${base} ${head}\n` : diff;
  const args = [];
  assert.equal(selectMerge(base, head, a => {
    args.push(a);
    return run('README.md\0')(a);
  }).devices, false);
  assert.deepEqual(args[1], ['diff', '--name-only', '--no-renames', '-z', 'HEAD^1', 'HEAD']);
  assert.deepEqual(selectMerge(base, head, run('README.md\0'.repeat(400)+'script.js\0')), full);
  assert.deepEqual(selectMerge(head, base, run('README.md\0')), full);
  assert.deepEqual(selectMerge(base, undefined, run('README.md\0')), full);
  for (const diff of ['', 'README.md']) assert.deepEqual(selectMerge(base, head, run(diff)), full);
  assert.deepEqual(selectMerge(base, head, () => { throw Error('shallow clone'); }), full);
});
