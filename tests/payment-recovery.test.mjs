import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaymentRecovery} from '../supabase/functions/_shared/payment-recovery.mjs';

const id=n=>'10000000-0000-4000-8000-'+String(n).padStart(12,'0');
const row=(n,status='replayed')=>({orderId:id(n),status});
const page=(results=[],next=null)=>({results,next});
const empty=async()=>page();

test('the recovery worker only accepts a bounded verifier and never starts itself',()=>{
  let calls=0;
  const bridge={recover(){calls++},recoverRequested(){calls++}};
  for (const limit of [0,26,-1,null,'5',5.5]) assert.throws(()=>createPaymentRecovery({bridge,limit}));
  for (const invalid of [null,{}, {recover:empty},{recoverRequested:empty}])
    assert.throws(()=>createPaymentRecovery({bridge:invalid}));
  assert.deepEqual(Object.keys(createPaymentRecovery({bridge})),['tick']);
  assert.equal(calls,0);
});

test('requested checks, pending deliveries and audits progress independently across failures',async()=>{
  let time=0,fail=true;
  const calls=[];
  const read=async (queue,{after,limit})=>{
    calls.push([queue,after,limit]);
    const n={requested:1,pending:2,audit:3}[queue];
    if (after===null) return page([row(n,queue==='requested'?'error':'credited')],id(n));
    if (queue==='pending' && fail) {
      fail=false;
      throw Error('private payment provider response '+id(2));
    }
    return page([row(n+3,queue==='audit'?'adjusted':'unpaid')]);
  };
  const bridge={recoverRequested:o=>read('requested',o),recover:o=>read(o.includeSettled?'audit':'pending',o)};
  const {tick}=createPaymentRecovery({bridge,limit:1,now:()=>time});
  for (const name of ['requested','pending','audit']) {
    const result=await tick();
    assert.deepEqual(result,{queue:name,state:'more',counts:name==='requested'?{error:1}:{credited:1}});
  }
  assert.deepEqual(await tick(),{state:'idle',waitMs:5000});
  time+=5000;
  assert.deepEqual(await tick(),{queue:'requested',state:'incomplete',counts:{unpaid:1},errors:1});
  assert.deepEqual(await tick(),{queue:'pending',state:'retry'});
  assert.deepEqual(await tick(),{queue:'audit',state:'complete',counts:{adjusted:1}});
  assert.deepEqual(await tick(),{state:'idle',waitMs:60000});
  time+=60000;
  await tick();
  await tick();
  assert.deepEqual(calls,[
    ['requested',null,1],['pending',null,1],['audit',null,1],
    ['requested',id(1),1],['pending',id(2),1],['audit',id(3),1],
    ['requested',null,1],['pending',id(2),1]
  ]);
});

test('one instance never overlaps a stalled check, and failed pages back off to a bounded delay',async()=>{
  let time=0;
  const {promise,resolve}=Promise.withResolvers();
  let stalled=true;
  const bridge={recover:empty,async recoverRequested() {
    if (stalled) return promise;
    throw Error('private');
  }};
  const {tick}=createPaymentRecovery({bridge,now:()=>time});
  const first=tick();
  assert.deepEqual(await tick(),{state:'busy'});
  stalled=false;
  resolve(page([row(1,'unrecognised')]));
  assert.deepEqual(await first,{queue:'requested',state:'retry'});
  for (const delay of [1,2,4,8,15,15]) {
    time+=delay*60000-1;
    for (let i=0;i<3;i++) {
      const result=await tick();
      if (result.state==='idle') break;
      assert.notEqual(result.queue,'requested');
    }
    time++;
    assert.deepEqual(await tick(),{queue:'requested',state:'retry'});
  }
});

test('a malformed, repeated or non-advancing cursor never replaces the last valid checkpoint',async()=>{
  let time=0;
  for (const bad of [null, page([],id(1)),page([row(1)]),page([row(2)],id(3)),
      page([row(2),row(3)]), page([row(2,'error-private')]),page([{orderId:'not-an-order',status:'error'}])]) {
    const calls=[];
    const {tick}=createPaymentRecovery({limit:1,now:()=>time,bridge:{
      recover:empty,recoverRequested:async({after})=>{
        calls.push(after);
        return calls.length===1?page([row(1)],id(1)):calls.length===2?bad:page();
      }
    }});
    await tick(); await tick(); await tick();
    time+=5000;
    assert.deepEqual(await tick(),{queue:'requested',state:'retry'});
    time+=60000;
    assert.deepEqual(await tick(),{queue:'requested',state:'complete',counts:{}});
    assert.deepEqual(calls,[null,id(1),id(1)]);
  }
});

test('one failed settled lookup does not cause repeated full-history scans',async()=>{
  let time=0,audits=0;
  const {tick}=createPaymentRecovery({now:()=>time,bridge:{
    recoverRequested:empty,
    recover:async options=>{
      if (!options.includeSettled) return page();
      audits++;
      return page([row(1,'error'),row(2,'replayed')]);
    }
  }});
  await tick(); await tick();
  assert.deepEqual(await tick(),{queue:'audit',state:'incomplete',counts:{error:1,replayed:1},errors:1});
  time+=23*3600000;
  await tick(); await tick();
  assert.equal((await tick()).state,'idle');
  assert.equal(audits,1);
  time+=3600000;
  await tick(); await tick();
  assert.equal((await tick()).state,'incomplete');
  assert.equal(audits,2);
});
