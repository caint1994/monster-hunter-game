import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync, readFileSync} from 'node:fs';
import {browserWorkers} from './priority.mjs';

const root = new URL('../workflows/', import.meta.url);
const read = file => readFileSync(new URL(file, root), 'utf8');

test('hotfixes take priority without letting forks or old requests throttle the queue', () => {
  const repo = 'owner/game';
  const pr = (ref, source = repo, minutes = 1) => ({user:{login:'owner'}, head:{ref,repo:{full_name:source}},
    updated_at: new Date(Date.now()-minutes*60000).toISOString()});
  const fix = pr('hotfix/run');
  assert.equal(browserWorkers(pr('feature'), [fix], repo), 4);
  assert.equal(browserWorkers(fix, [fix], repo), 11);
  for (const ignored of [pr('hotfix/run','fork/game'), pr('hotfix/run',repo,31), {...fix,draft:true}, pr('feature')])
    assert.equal(browserWorkers(pr('normal'), [ignored], repo), 11);
});

test('one PR entry point runs every reusable workflow and gates every result', () => {
  const verify = read('verify.yml');
  const [jobs, gate] = verify.split('\n  verified:');
  const needs = new Set([...gate.matchAll(/^      - ([\w-]+)$/gm)].map(m=>m[1]));
  const entries = [...jobs.matchAll(/^  ([\w-]+):\n((?:    .*\n)+)/gm)].map(m=>[m[1],m[2]]);
  const calls = new Set();
  for (const [id, content] of entries) {
    const path = content.match(/uses: \.\/.github\/workflows\/([\w-]+\.yml)/)?.[1];
    if (!path) continue;
    calls.add(path);
    assert.ok(needs.has(id), id);
    if (!['devices','onboarding','borndex','collection','squad','balance'].includes(id))
      assert.doesNotMatch(content, /\bif:|\bneeds:/);
  }
  assert.ok(needs.has('plan'));
  assert.equal(needs.size, calls.size + 1);
  for (const file of readdirSync(root).filter(name=>name.endsWith('.yml'))) {
    const source = read(file);
    if (file !== 'verify.yml') assert.doesNotMatch(source, /^  pull_request:/m);
    if (/^  workflow_call:/m.test(source)) assert.ok(calls.has(file), file);
    if (/^  push:/m.test(source)) assert.match(source, /  push:\n    branches:/);
  }
  for (const name of ['account-entry','cloud-tests','private-save-protection','gifting-tests',
    'guardian-progression','signal-arena','scanner-recovery','wild-parity-database','squad-pvp'])
    assert.ok(calls.has(name+'.yml'), name);
});
