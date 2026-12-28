import test from 'node:test';
import assert from 'node:assert/strict';
import {approve, ready, release} from './publish.mjs';

const owner = 'caint1994', repo = owner + '/monster-hunter-game';
const base = 'a'.repeat(40), head = 'b'.repeat(40), merge = 'c'.repeat(40), live = 'd'.repeat(40);
const env = {GITHUB_REPOSITORY:repo, GITHUB_EVENT_NAME:'workflow_dispatch', GITHUB_REF:'refs/heads/main',
  GITHUB_ACTOR:owner, GITHUB_TRIGGERING_ACTOR:owner, GITHUB_RUN_ATTEMPT:'1', GITHUB_SHA:base};
const input = {pr:'100',head};
const ticket = approve(env,input);
const pr = {number:100,head:{repo:{full_name:repo},sha:head},base:{ref:'main',sha:base}};
const success = {status:'completed',conclusion:'success'};

function mock() {
  const routes = {
    'pulls/100':{...pr, state:'open',draft:false,merged:false,mergeable:true,mergeable_state:'clean',
      merge_commit_sha:merge,changed_files:1},
    'pulls/100/files?per_page=100':[{filename:'style.css'}],
    ['actions/runs?head_sha='+head+'&per_page=100']:{total_count:1,workflow_runs:[{...success,id:42,
      check_suite_id:123,head_sha:head,event:'pull_request',path:'.github/workflows/verify.yml',pull_requests:[pr]}]},
    'actions/runs/42/jobs?per_page=100':{total_count:1,jobs:[{...success,name:'Verified '+merge}]},
    'pulls/100/merge':{merged:true,sha:live},
    'git/ref/heads/main':{object:{sha:live}},
    'pages/builds':{status:'queued'},
    'pages/builds/latest':{status:'built',commit:live}
  };
  for (const ref of [head,merge]) {
    routes['commits/'+ref+'/check-runs?per_page=100'] = {total_count:1,check_runs:[{...success}]};
    routes['commits/'+ref+'/status?per_page=100'] = {total_count:0,statuses:[]};
  }
  const writes = [];
  async function api(path, method='GET', body) {
    if (method !== 'GET') writes.push([path,method,body]);
    assert.ok(Object.hasOwn(routes,path),path);
    return routes[path];
  }
  return {routes,api,writes};
}

test('only a fresh owner dispatch on main can authorise an exact SHA', () => {
  for (const key of Object.keys(env)) assert.throws(()=>approve({...env,[key]:'other'},input));
  for (const bad of [{pr:'0'},{pr:'1/merge'},{head:'main'},{head:head.slice(0,8)}])
    assert.throws(()=>approve(env,{...input,...bad}));
});

test('refuse changed PRs, CI edits, incomplete lists and unconfirmed server deployments', async () => {
  for (const change of [{state:'closed'},{draft:true},{merged:true},{mergeable:false},{changed_files:3},
    {head:{...pr.head,sha:live}},{head:{...pr.head,repo:{full_name:'fork/name'}}},
    {base:{...pr.base,sha:live}},{base:{...pr.base,ref:'other'}}]) {
    const {routes,api}=mock();
    Object.assign(routes['pulls/100'],change);
    await assert.rejects(ready(api,ticket));
  }
  for (const path of ['supabase/patches/reward.sql','.github/ci/publish.mjs']) {
    const {routes,api}=mock();
    routes['pulls/100/files?per_page=100'][0].previous_filename = path;
    await assert.rejects(ready(api,ticket));
  }
});

test('missing, pending, failed, cancelled, stale and external checks cannot publish', async () => {
  for (const change of [
    r=>{r['actions/runs?head_sha='+head+'&per_page=100'].workflow_runs[0].status='in_progress'},
    r=>{r['actions/runs?head_sha='+head+'&per_page=100'].workflow_runs[0].pull_requests=[]},
    r=>{r['actions/runs/42/jobs?per_page=100'].jobs[0].name='Verified '+live},
    r=>{r['actions/runs/42/jobs?per_page=100'].total_count++},
    r=>{r['actions/runs?head_sha='+head+'&per_page=100'].workflow_runs[0].conclusion='cancelled'},
    r=>{r['commits/'+head+'/check-runs?per_page=100'].check_runs[0].conclusion='failure'},
    r=>{r['commits/'+merge+'/status?per_page=100']={total_count:1,statuses:[{state:'pending'}]}},
    r=>{r['pulls/100'].mergeable_state='blocked'}
  ]) {
    const {routes,api,writes}=mock();
    change(routes);
    await assert.rejects(release(api,ticket));
    assert.deepEqual(writes,[]);
  }
});

test('merge once with the head guard and require the matching Pages deployment', async () => {
  const {api,writes,routes}=mock();
  assert.equal(await ready(api,ticket),true);
  assert.deepEqual(writes,[]);
  await release(api,ticket,async()=>{});
  assert.deepEqual(writes,[['pulls/100/merge','PUT',{sha:head,merge_method:'squash'}],['pages/builds','POST',undefined]]);
  routes['pages/builds/latest'].commit = base;
  await assert.rejects(release(api,ticket,async()=>{}), /Pages has not confirmed/);
});

test('a parallel main update during the status checks invalidates approval', async () => {
  const {api,writes}=mock();
  let reads=0;
  async function moved(path, ...args) {
    const result=await api(path,...args);
    if (path==='pulls/100' && ++reads===2) return {...result,base:{ref:'main',sha:live}};
    return result;
  }
  await assert.rejects(release(moved,ticket), /PR changed/);
  assert.deepEqual(writes,[]);
});
