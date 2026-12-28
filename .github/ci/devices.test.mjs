import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';

const workflow = readFileSync(new URL('../workflows/cross-device-audit.yml', import.meta.url), 'utf8');
const suite = new URL('../../tests/cross-device-browser.mjs', import.meta.url);
// Collect the real registrations after profile expansion. The plan runner
// has no Playwright installation and never invokes browser hooks or cases.
const script = new Script(readFileSync(suite, 'utf8')
  .replace(/^import .*;$/gm, '').replaceAll('import.meta.url', 'suite'), {filename:suite.pathname});
function cases(engine, shard) {
  const names = [];
  script.runInNewContext({
    assert, URL, suite, before() {}, after() {}, registerTest(name) { names.push(name); },
    process: {env: {SCANBORN_TEST_ENGINE:engine, SCANBORN_DEVICE_SHARD:shard}},
    createRequire: () => () => ({[engine]: {launch() {}}, devices:{}})
  }, {timeout:2000});
  assert.ok(names.length, `Empty ${engine} ${shard || 'suite'}`);
  return names;
}

test('each browser matrix covers the full unsharded suite exactly once', () => {
  assert.match(workflow, /SCANBORN_TEST_ENGINE: \$\{\{ matrix\.engine \}\}/);
  assert.match(workflow, /SCANBORN_DEVICE_SHARD: \$\{\{ matrix\.shard \}\}/);
  const rows = workflow.match(/^ +include:\n([\s\S]+?)^ +env:/m)[1].split('\n').filter(line => /^ +-/.test(line));
  const matrix = {chromium:[], firefox:[], webkit:[]};
  for (const line of rows) {
    const row = line.trim().match(/^-\s*\{\s*engine:\s*(\w+),\s*shard:\s*['"](\d+\/\d+)['"]\s*\}$/);
    assert.ok(row && Object.hasOwn(matrix, row[1]), line);
    matrix[row[1]].push(row[2]);
  }
  for (const [engine, shards] of Object.entries(matrix)) {
    assert.ok(shards.length, engine);
    assert.deepEqual(shards.sort(), shards.map((_, i) => (i+1)+'/'+shards.length).sort(), engine);
    const assigned = shards.flatMap(shard => cases(engine, shard));
    assert.equal(new Set(assigned).size, assigned.length, engine);
    assert.deepEqual(assigned.sort(), cases(engine).sort(), engine);
  }
});
