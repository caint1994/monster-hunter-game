import assert from 'node:assert/strict';
import {createPaymentShutdown} from '../supabase/functions/_shared/payment-shutdown.mjs';

// Each drill starts with synthetic approvals in the disposable database. The
// second connection observes commits independently. All Stripe traffic stops
// at the in-memory transport in checkout-gateway-db.
export async function checkPaymentShutdown({check,setup,newClient,owner,event,pay,wallet,issuerA,first,a}) {
  const observer=await newClient();
  const accepting=async()=> (await observer.query(
    'select accept_orders from scanborn_payments.settings where singleton')).rows[0].accept_orders;
  const drill=()=>{
    const fixture=setup();
    const worker=createPaymentShutdown({db:owner,observer,stripe:fixture.stripe});
    return {...fixture,tick:()=>worker.tick()};
  };
  try {
    await check('shutdown privileges stay outside the player, issuer and verifier roles',async()=>{
      const denied={code:'42501'};
      const blocked=async db=>{
        await assert.rejects(db.query('select scanborn_payments.pause_checkout()'),denied);
        await assert.rejects(db.query('select * from scanborn_payments.paused_sessions(null)'),denied);
      };
      for (const db of [issuerA,first]) await blocked(db);
      for (const role of ['anon','authenticated','service_role','receipt_fixture']) {
        await observer.query('set role '+role);
        try { await blocked(observer); }
        finally { await observer.query('reset role'); }
      }
      assert.equal(await accepting(),true);
    });

    await check('an uncommitted pause cannot start expiration and survives a simulated rollback safely',async()=>{
      const {tick,start,traffic}=drill();
      const s=await start(),before=traffic.length;
      await owner.query('begin');
      try {
        assert.equal((await tick()).state,'unknown');
        assert.equal(await accepting(),true);
        assert.equal(traffic.length,before);
        assert.equal(s.status,'open');
      } finally { await owner.query('rollback'); }
      assert.equal(await accepting(),true);
      assert.equal((await tick()).state,'verify');
      assert.equal(await accepting(),false);
      assert.equal(s.status,'expired');
    });

    await check('an earlier stop cannot mask a second uncommitted stop',async()=>{
      const {tick,start,traffic}=drill();
      const s=await start();
      await owner.query('select scanborn_payments.pause_checkout()');
      const before=traffic.length;
      await owner.query('begin');
      try {
        assert.equal(await accepting(),false);
        assert.equal((await tick()).state,'unknown');
        assert.equal(traffic.length,before);
        assert.equal(s.status,'open');
      } finally { await owner.query('rollback'); }
      assert.equal((await tick()).state,'verify');
      assert.equal(s.status,'expired');
    });

    await check('shutdown commits before expiry and only the verifier closes the unpaid order',async()=>{
      const {tick,call,offer,made,controls,traffic,hook,status}=drill();
      const resume=await offer(),fresh=await offer(550);
      assert.ok((await call(resume)).url);
      const {s}=made.get(resume.confirmation.orderId);
      const observed=[];
      controls.expiring=async()=>{observed.push(await accepting());};
      const result=await tick();
      assert.deepEqual(observed,[false]);
      assert.equal(result.state,'verify');
      assert.equal(result.counts.cancelled,1);
      const before=traffic.length;
      for (const request of [resume,fresh]) assert.deepEqual(await call(request),{error:'disabled'});
      assert.equal(traffic.length,before);
      const order=async()=> (await owner.query(
        'select expired_at from scanborn_payments.orders where order_id=$1',[s.client_reference_id])).rows[0];
      assert.equal((await order()).expired_at,null);
      assert.equal(await hook(event(s,{type:'checkout.session.expired'})),200);
      assert.ok((await order()).expired_at);
      assert.equal(await status(s),'expired');
      assert.equal((await tick()).state,'paused');
      assert.equal((await tick()).state,'paused');
      assert.equal(await accepting(),false);
      assert.equal((await wallet()).balance,0);
    });

    await check('a last-second payment beats expiry but only signed verification credits the wallet once',async()=>{
      const {tick,start,controls,hook,status}=drill();
      const s=await start(550);
      controls.expiring=pay;
      const result=await tick();
      assert.equal(result.state,'verify');
      assert.equal(result.counts.paid,1);
      assert.equal(result.counts.cancelled,0);
      assert.equal(await status(s),'paid');
      assert.equal((await wallet()).balance,0);
      const message=event(s);
      assert.deepEqual(await Promise.all([hook(message),hook(message,1)]),[200,200]);
      const w=await wallet();
      assert.deepEqual([w.balance,w.version],[550,1]);
      assert.equal((await tick()).state,'paused');
      assert.equal(await accepting(),false);
    });

    await check('one failed expiration leaves sales off while the next order closes and the first retries',async()=>{
      const {tick,start,controls,hook}=drill();
      const [failed,other]=[await start(),await start(550,'bob')]
        .sort((x,y)=>x.client_reference_id.localeCompare(y.client_reference_id));
      controls.expiring=s=>{if(s.id===failed.id) throw Error('Synthetic outage '+s.id);};
      const firstPass=await tick();
      assert.equal(firstPass.state,'retry');
      assert.equal(firstPass.counts.pending,1);
      assert.equal(firstPass.counts.cancelled,1);
      assert.deepEqual([failed.status,other.status],['open','expired']);
      const summary=JSON.stringify(firstPass);
      for(const s of [failed,other]) {
        assert.ok(!summary.includes(s.id));
        assert.ok(!summary.includes(s.client_reference_id));
      }
      assert.equal(await accepting(),false);
      assert.equal(await hook(event(other,{type:'checkout.session.expired'})),200);
      delete controls.expiring;
      const retry=await tick();
      assert.equal(retry.state,'verify');
      assert.equal(retry.counts.cancelled,1);
      assert.equal(await hook(event(failed,{type:'checkout.session.expired'})),200);
      assert.equal((await tick()).state,'paused');
      assert.equal((await wallet()).balance,0);
      assert.equal((await wallet('bob')).balance,0);
    });

    await check('a mismatched amount stops expiry and a missed payment recovers while checkout stays paused',async()=>{
      const {tick,start,controls,hook}=drill();
      const s=await start(1200);
      let expirations=0;
      controls.expiring=()=>{ expirations++; };
      s.amount_total++;
      const failed=await tick();
      assert.equal(failed.state,'retry');
      assert.equal(failed.counts.error,1);
      assert.equal(expirations,0);
      assert.equal(await accepting(),false);
      s.amount_total--;
      pay(s);
      assert.equal((await tick()).state,'verify');
      assert.equal(expirations,0);
      assert.equal((await wallet()).balance,0);
      assert.deepEqual(await a.recover(),{results:[{orderId:s.client_reference_id,status:'credited'}],next:null});
      assert.equal(await hook(event(s)),200);
      assert.deepEqual(await a.recover(),{results:[],next:null});
      assert.equal((await tick()).state,'paused');
      const w=await wallet();
      assert.deepEqual([w.balance,w.version],[1200,1]);
      assert.equal(await accepting(),false);
    });

    await check('shutdown during session creation withholds the URL and reports the unbound reservation',async()=>{
      const {tick,controls,call,offer,made,traffic}=drill();
      const request=await offer();
      let stopped;
      controls.created=async()=>{stopped=await tick();};
      assert.deepEqual(await call(request),{error:'disabled'});
      assert.equal(stopped.state,'verify');
      assert.ok(Object.values(stopped.counts).every(n=>n===0));
      assert.equal(await accepting(),false);
      assert.equal(made.size,1);
      const {rows}=await owner.query('select session_id,confirmed_at from scanborn_payments.orders');
      assert.deepEqual(rows,[{session_id:null,confirmed_at:null}]);
      await owner.query("update scanborn_payments.orders set created_at=now()-interval '11 minutes'");
      assert.equal((await tick()).state,'verify');
      await owner.query("update scanborn_payments.orders set created_at=now()-interval '46 minutes'");
      assert.equal((await tick()).state,'paused');
      const before=traffic.length;
      assert.deepEqual(await call(request),{error:'disabled'});
      assert.equal(traffic.length,before);
      assert.equal((await wallet()).balance,0);
    });
  } finally { await observer.end(); }
}
