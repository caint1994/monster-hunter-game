import test from 'node:test';
import assert from 'node:assert/strict';
import {createPaymentShutdown} from '../supabase/functions/_shared/payment-shutdown.mjs';

const id=i=>'00000000-0000-4000-8000-'+String(i).padStart(12,'0');
function fixture(size=1) {
  const links=Array.from({length:size},(_,i)=>({
    order_id:id(i+1),session_id:'cs_live_fixture'+i,pack:'st_100',pence:99
  }));
  const states=new Map(links.map(row=>[row.session_id,'open']));
  const stopped=[],pages=[];
  const proof={independent:true,accept_orders:false,outcome:'committed'};
  const final={accept_orders:false,unsettled:size>0,binding:false};
  const controls={};
  let writes=0;
  const db={async query(sql,args) {
    if (sql.includes('pause_checkout()')) {
      writes++;
      return {rows:[{xid:String(writes),writer:42}]};
    }
    if (!sql.includes('paused_sessions')) throw Error('Unexpected query');
    const [after]=args;
    pages.push(after);
    return {rows:links.filter(r=>after===null || r.order_id>after).slice(0,26)};
  }};
  const observer={async query(sql,args) {
    if (sql.includes('pg_xact_status')) {
      assert.deepEqual(args,[String(writes),42]);
      return {rows:[proof]};
    }
    return {rows:[final]};
  }};
  const sessions={
    async retrieve(sid) {
      await controls.inspect?.(sid);
      const r=links.find(r=>r.session_id===sid);
      return {object:'checkout.session',livemode:true,mode:'payment',id:sid,
        client_reference_id:r.order_id,currency:'gbp',amount_total:99,status:states.get(sid),
        metadata:{order_id:r.order_id,purpose:'scanborn_st_wallet',pack_id:'st_100'},
        payment_status:'unpaid',payment_intent:null};
    },
    async expire(sid) {
      stopped.push(sid);
      states.set(sid,'expired');
    }
  };
  const stripe={checkout:{sessions}};
  const worker=createPaymentShutdown({db,observer,stripe});
  return {tick:worker.tick,db,observer,stripe,links,pages,proof,final,stopped,controls,writes:()=>writes};
}

test('three bounded pages carry the first failure through the last page and restart from the beginning',async()=>{
  const f=fixture(53);
  f.controls.inspect=sid=>{if (sid===f.links[3].session_id) throw Error('sensitive order reference');};
  const first=await f.tick();
  assert.equal(first.state,'more');
  assert.equal(first.counts.cancelled,24);
  assert.equal(first.counts.error,1);
  first.counts.error=0;
  const middle=await f.tick();
  assert.equal(middle.state,'more');
  assert.equal(middle.counts.cancelled,49);
  const last=await f.tick();
  assert.equal(last.state,'retry');
  assert.deepEqual(last.counts,{cancelled:52,paid:0,closing:0,failed:0,pending:0,error:1});
  assert.deepEqual(f.pages,[null,id(25),id(50)]);
  assert.equal(f.writes(),3);
  assert.equal(new Set(f.stopped).size,52);
  assert.doesNotMatch(JSON.stringify([first,middle,last]),/cs_live|0000-|sensitive/);
  delete f.controls.inspect;
  f.links.splice(0,3);
  f.links.splice(1);
  assert.equal((await f.tick()).state,'verify');
  assert.equal(f.pages.at(-1),null);
  assert.equal(new Set(f.stopped).size,53);
  f.links.length=0;
  assert.equal((await f.tick()).state,'verify');
  f.final.unsettled=false;
  assert.equal((await f.tick()).state,'paused');
});

test('a disappearing final page still requires a new empty sweep',async()=>{
  const f=fixture(26);
  assert.equal((await f.tick()).state,'more');
  f.links.length=0;
  f.final.unsettled=false;
  assert.equal((await f.tick()).state,'verify');
  assert.equal((await f.tick()).state,'paused');
  assert.deepEqual(f.pages,[null,id(25),null]);
});

test('an invalid pause proof, unavailable observer or reused connection cannot start provider work',async()=>{
  for (const wrong of [{independent:false},{accept_orders:true},{accept_orders:null},
    {outcome:'aborted'},{outcome:'in progress'},{outcome:null}]) {
    const f=fixture();
    Object.assign(f.proof,wrong);
    assert.equal((await f.tick()).state,'unknown');
    assert.equal(f.writes(),1);
    assert.deepEqual(f.pages,[]);
    assert.deepEqual(f.stopped,[]);
  }
  const f=fixture();
  for (const observer of [f.db,null,{query(){throw Error('private database error');}}]) {
    const result=await createPaymentShutdown({db:f.db,stripe:f.stripe,observer}).tick();
    assert.equal(result.state,'unknown');
    assert.doesNotMatch(JSON.stringify(result),/private/);
  }
  assert.equal(f.writes(),3);
  assert.deepEqual(f.stopped,[]);
});

test('malformed pages or a switch change cannot report a clean stop',async()=>{
  const f=fixture(2);
  f.links[1].order_id=f.links[0].order_id;
  assert.equal((await f.tick()).state,'unknown');
  assert.deepEqual(f.stopped,[]);
  f.links.length=0;
  f.final.unsettled=false;
  f.final.accept_orders=true;
  assert.equal((await f.tick()).state,'unknown');
  f.final.accept_orders=false;
  f.final.binding=true;
  assert.equal((await f.tick()).state,'verify');
});

test('overlapping operator ticks cannot repeat an in-flight expiration',async()=>{
  const f=fixture();
  const blocked=Promise.withResolvers();
  f.controls.inspect=()=>blocked.promise;
  const first=f.tick();
  assert.equal((await f.tick()).state,'busy');
  blocked.resolve();
  assert.equal((await first).state,'verify');
  assert.equal(f.writes(),1);
  assert.equal(f.stopped.length,1);
});
