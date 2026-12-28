import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
import {pathToFileURL} from 'node:url';

const sha = /^[0-9a-f]{40}$/;
const repo = 'caint1994/monster-hunter-game';

export function approve(env, inputs) {
  const owner = repo.split('/')[0];
  assert.equal(env.GITHUB_REPOSITORY, repo);
  assert.equal(env.GITHUB_EVENT_NAME, 'workflow_dispatch');
  assert.equal(env.GITHUB_REF, 'refs/heads/main');
  assert.equal(env.GITHUB_ACTOR, owner);
  assert.equal(env.GITHUB_TRIGGERING_ACTOR, owner);
  assert.equal(env.GITHUB_RUN_ATTEMPT, '1', 'Request a fresh release instead of replaying an approval');
  assert.match(inputs.pr, /^[1-9][0-9]{0,8}$/);
  assert.match(inputs.head, sha);
  assert.match(env.GITHUB_SHA, sha);
  return {number: Number(inputs.pr), head: inputs.head, base: env.GITHUB_SHA,
    serverReady: inputs.server_ready === 'true'};
}

async function request(path, method = 'GET', body) {
  const response = await fetch('https://api.github.com/repos/' + repo + '/' + path, {
    method, redirect:'error', signal:AbortSignal.timeout(20000),
    headers:{Authorization:'Bearer ' + process.env.GH_TOKEN, 'Content-Type':'application/json',
      Accept:'application/vnd.github+json'},
    body: body && JSON.stringify(body)
  });
  assert.ok(response.ok, method + ' ' + path + ' returned ' + response.status);
  // Never silently ignore a second page of checks.
  assert.ok(!response.headers.get('link')?.includes('rel="next"'), 'Review this large release manually');
  return response.json();
}

function complete(page, key) {
  assert.equal(page.total_count, page[key].length, 'Incomplete result for ' + key);
  return page[key];
}

export async function ready(api, ticket) {
  const {number, head, base, serverReady} = ticket;
  const pr = await api('pulls/' + number);
  assert.ok(pr.state === 'open' && !pr.draft && !pr.merged, 'PR must be open and ready');
  assert.equal(pr.head.repo.full_name, repo);
  assert.equal(pr.base.ref, 'main');
  assert.equal(pr.head.sha, head, 'Head changed since approval');
  assert.equal(pr.base.sha, base, 'Main changed since approval');
  assert.ok(pr.mergeable !== false, 'Resolve conflicts first');
  if (!pr.mergeable || !sha.test(pr.merge_commit_sha)) return false;

  const files = await api('pulls/' + number + '/files?per_page=100');
  assert.ok(files.length > 0 && files.length === pr.changed_files, 'Check the entire change set manually');
  for (const file of files) {
    for (const path of [file.filename, file.previous_filename].filter(Boolean)) {
      assert.ok(!path.startsWith('.github/'), 'Review and merge CI changes separately');
      if (path.startsWith('supabase/')) assert.ok(serverReady, 'Deploy and verify Supabase after checks first');
    }
  }

  const runs = complete(await api('actions/runs?head_sha=' + head + '&per_page=100'), 'workflow_runs');
  const verification = runs.find(run => run.event === 'pull_request' &&
    run.path === '.github/workflows/verify.yml' && run.head_sha === head &&
    run.pull_requests.some(p => p.number === number && p.head.sha === head && p.base.sha === base));
  for (const run of runs) {
    if (run.status !== 'completed') return false;
    assert.equal(run.conclusion, 'success', 'Workflow did not pass ' + run.id);
  }
  if (!verification) return false;
  const jobs = complete(await api('actions/runs/' + verification.id + '/jobs?per_page=100'), 'jobs');
  assert.ok(jobs.some(j => j.name === 'Verified ' + pr.merge_commit_sha && j.conclusion === 'success'),
    'Missing verification for the current merge commit');

  for (const ref of [head, pr.merge_commit_sha]) {
    const [checks, statuses] = await Promise.all([
      api('commits/' + ref + '/check-runs?per_page=100'), api('commits/' + ref + '/status?per_page=100')
    ]);
    for (const check of complete(checks, 'check_runs')) {
      if (check.status !== 'completed') return false;
      // Only the verification workflow may omit suites, under its validated plan.
      if (check.conclusion === 'skipped' && verification.check_suite_id > 0 && check.check_suite?.id === verification.check_suite_id) continue;
      assert.equal(check.conclusion, 'success', 'Blocking check ' + check.id);
    }
    for (const status of complete(statuses, 'statuses')) {
      if (status.state === 'pending') return false;
      assert.equal(status.state, 'success', 'Blocking status ' + status.id);
    }
  }
  if (pr.mergeable_state !== 'clean') return false;
  const latest = await api('pulls/' + number);
  assert.ok(latest.state === 'open' && !latest.draft && !latest.merged && latest.mergeable &&
    latest.mergeable_state === 'clean' && latest.merge_commit_sha === pr.merge_commit_sha &&
    latest.head.sha === head && latest.base.sha === base && latest.base.ref === 'main',
    'PR changed while checks were being verified');
  return true;
}

export async function release(api, ticket, pause = sleep) {
  assert.ok(await ready(api, ticket), 'Approval or checks changed while queued');
  const merged = await api('pulls/' + ticket.number + '/merge', 'PUT',
    {sha:ticket.head, merge_method:'squash'});
  assert.equal(merged.merged, true);
  assert.match(merged.sha, sha);
  console.log('Merged', merged.sha);
  assert.equal((await api('git/ref/heads/main')).object.sha, merged.sha, 'Main moved, check Pages directly');
  // A merge with the workflow token does not trigger a branch Pages build.
  await api('pages/builds', 'POST');
  for (let i=0; i<30; i++) {
    await pause(12000);
    const build = await api('pages/builds/latest');
    if (build.commit !== merged.sha) continue;
    assert.notEqual(build.status, 'errored', 'Pages build failed');
    if (build.status === 'built') return console.log('Published', merged.sha);
  }
  throw Error('Merged, but Pages has not confirmed this commit. Inspect the deployment.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ticket = approve(process.env, JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH)).inputs);
  if (process.argv[2] === 'wait') {
    while (!await ready(request, ticket)) {
      console.log('Waiting for verification of PR', ticket.number);
      await sleep(30000);
    }
  } else {
    assert.equal(process.argv[2], 'publish');
    await release(request, ticket);
  }
}
