import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';

const workflow = readFileSync(new URL('../.github/workflows/gifting-tests.yml', import.meta.url), 'utf8');

// Run the configured Node selectors on independent top-level tests. A title
// must run exactly once even when it contains punctuation or starts outside A-Z.
test('both gifting browser partitions together run every case exactly once', t => {
  assert.match(workflow, /suite: \[account-session, quality-of-life\]/);
  assert.match(workflow, /selector: \[name, skip\]/);
  const env = {...process.env};
  delete env.NODE_TEST_CONTEXT;
  const directory = mkdtempSync(join(tmpdir(), 'scanborn-shards-'));
  t.after(() => rmSync(directory, {recursive:true, force:true}));
  const names = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0⚔雪', ' leading space'];
  const fixture = join(directory, 'fixture.mjs');
  writeFileSync(fixture, `
    import test from 'node:test';
    import {appendFileSync} from 'node:fs';
    for (const title of ${JSON.stringify(names)}) {
      test(title, () => appendFileSync('results',title + '\\n'));
    }
  `);
  for (const suite of ['account-session','quality-of-life']) {
    const command = workflow.split('\n').find(line => line.endsWith(` tests/${suite}-browser.mjs`));
    const [,pattern] = command.match(/'--test-\$\{\{ matrix.selector \}\}-pattern=([^']+)'/);
    const results = join(directory,'results');
    writeFileSync(results, '');
    for (const selector of ['name','skip']) {
      const run = spawnSync(process.execPath, ['--test',`--test-${selector}-pattern=${pattern}`,fixture],
        {cwd:directory,encoding:'utf8',env});
      assert.equal(run.status, 0, run.stderr + run.stdout);
    }
    assert.deepEqual(readFileSync(results,'utf8').trimEnd().split('\n').sort(), [...names].sort(), suite);
  }
});
