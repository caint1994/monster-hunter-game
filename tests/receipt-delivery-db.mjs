import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createReceiptDelivery} from '../supabase/functions/_shared/receipt-delivery.mjs';

// Only the disposable PostgreSQL harness grants this role. No network or
// external mailbox is involved, even when a submission is retried.
export async function checkReceiptDelivery({check,owner,ids,rpc,wallet,open,pay,event,a,b,
                                            refund,notify,enabled,newClient,first,issuerA}) {
  const [db,other]=await Promise.all([newClient(),newClient()]);
  const claim=async(client=db)=>(await client.query('select scanborn_payments.claim_receipt() as id')).rows[0].id;
  const read=async lease=>(await db.query('select scanborn_payments.read_receipt($1) as m',[lease])).rows[0].m;
  const finish=async(lease,outcome)=>(await db.query(
    'select scanborn_payments.finish_receipt($1,$2) as ok',[lease,outcome])).rows[0].ok;
  const state=async s=>(await owner.query(
    'select * from scanborn_payments.receipt_delivery where order_id=$1',[s.client_reference_id])).rows[0];
  const route=async s=>(await owner.query(
    'select * from scanborn_payments.receipt_routes where order_id=$1',[s.client_reference_id])).rows[0];
  const copy=async s=>(await rpc('alice','scanborn_purchase_history',
    [ids.alice,null,s.client_reference_id])).orders[0].confirmation;
  const due=s=>owner.query(`update scanborn_payments.receipt_delivery
    set available_at=clock_timestamp()-interval '1 second' where order_id=$1`,[s.client_reference_id]);
  const expire=lease=>owner.query(`update scanborn_payments.receipt_delivery
    set lease_until=clock_timestamp()-interval '1 second' where lease_id=$1`,[lease]);
  const deliver=async(user='alice')=>{
    const s=pay(await open(user));
    assert.equal(await a.receive(...event(s)),'credited');
    return s;
  };
  const tick=send=>createReceiptDelivery({db,inbox:{send},limit:5}).tick();
  const setAddress=address=>owner.query('update auth.users set email=$1 where id=$2',[address,ids.alice]);
  const alice='alice@scanborn.invalid';
  try {
    await Promise.all([db,other].map(client=>client.query('set role receipt_fixture')));

    await check('receipt worker can only claim, read and finish its queue',async()=>{
      const denied={code:'42501'};
      assert.deepEqual((await owner.query(`select proname from pg_proc
        where pronamespace='scanborn_payments'::regnamespace
          and has_function_privilege('receipt_fixture',oid,'execute') order by proname`)).rows.map(r=>r.proname),
        ['claim_receipt','finish_receipt','read_receipt']);
      for (const client of [first,issuerA]) await assert.rejects(claim(client),denied);
      for (const table of ['receipt_delivery','receipt_routes','confirmations','orders','settings'])
        await assert.rejects(db.query('select * from scanborn_payments.'+table),denied);
      await assert.rejects(db.query('select * from auth.users'),denied);
      const s=await deliver();
      for (const bogus of [null,randomUUID(),s.client_reference_id,(await state(s)).delivery_id]) {
        assert.equal(await read(bogus),null);
        assert.equal(await finish(bogus,'accepted'),false);
      }
      assert.equal((await state(s)).attempts,0);
    });

    await check('an unattended test inbox receives exactly one private copy for each of the five packs',async()=>{
      const stop=new AbortController(), mailbox=new Map(), expected=new Map();
      const worker=createReceiptDelivery({db,limit:2,inbox:{async send(m) {
        mailbox.set(m.idempotencyKey,m);
        if (mailbox.size===5) stop.abort();
        return 'accepted';
      }}});
      const deadline=setTimeout(()=>stop.abort(),8000);
      const running=worker.watch(stop.signal,100);
      try {
        for (const units of [100,550,1200,2600,7000]) {
          const s=pay(await open('alice','st_'+units));
          const payment=event(s);
          assert.equal(await a.receive(...payment),'credited');
          assert.equal(await b.receive(...payment),'replayed');
          expected.set((await state(s)).delivery_id,await copy(s));
        }
        assert.deepEqual(await running,{accepted:5,retry:0,skipped:0,review:0,errors:0});
      } finally {
        clearTimeout(deadline);
        stop.abort();
        await running;
      }
      assert.equal(mailbox.size,5);
      for (const [key,original] of expected) {
        assert.equal(mailbox.get(key).text,original);
        assert.equal(mailbox.get(key).to,alice);
      }
      assert.equal((await wallet()).balance,11450);
      assert.equal(await claim(),null);
      assert.equal((await owner.query('select * from scanborn_payments.receipt_routes')).rowCount,0);
    });

    await check('receipt attempts expire even after downtime and deleting the buyer erases the route',async()=>{
      const s=await deliver();
      await owner.query('begin');
      try {
        await owner.query('delete from auth.users where id=$1',[ids.alice]);
        assert.equal(await route(s),undefined);
        assert.equal((await owner.query('select user_id from scanborn_payments.orders where order_id=$1',
          [s.client_reference_id])).rows[0].user_id,null);
      } finally {await owner.query('rollback');}
      assert.ok(await route(s));
      await owner.query("update scanborn_payments.receipt_delivery set created_at=now()-interval '12 hours'");
      assert.equal(await claim(),null);
      assert.equal((await state(s)).state,'review');
      assert.equal(await route(s),undefined);
      assert.ok(await copy(s));
    });

    await check('one immutable receipt is queued on verified capture and survives refunds and replay',async()=>{
      const s=await open('alice','st_550');
      assert.equal(await state(s),undefined);
      const bound=await route(s);
      assert.ok(bound.recipient_tag);
      assert.ok(!JSON.stringify(bound).includes(alice));
      const message=event(pay(s));
      await assert.rejects(a.receive(message[0],'invalid'));
      assert.equal(await claim(),null);
      const results=await Promise.all([a.receive(...message),b.receive(...message)]);
      assert.deepEqual(results.sort(),['credited','replayed']);
      const initial=await state(s), original=await copy(s);
      assert.deepEqual([initial.state,initial.attempts],['pending',0]);
      assert.ok(original.includes('550 ST · GBP £4.99'));
      refund(s,499);
      await b.receive(...notify(s));
      const sent=[];
      await tick(async m=>{sent.push(m);return 'accepted';});
      assert.equal(sent.length,1);
      assert.equal(sent[0].to,alice);
      assert.equal(sent[0].text,original);
      assert.equal(sent[0].idempotencyKey,initial.delivery_id);
      assert.doesNotMatch(sent[0].text,/cs_live_|pi_|ch_|re_|https:\/\//);
      assert.equal((await wallet()).balance,0);
      await a.receive(...message);
      assert.equal(await claim(),null);
      const final=await state(s);
      assert.deepEqual([final.state,final.attempts,final.lease_id],['accepted',1,null]);
      assert.ok(final.accepted_at);
      assert.equal(await route(s),undefined);
      assert.equal(await copy(s),original);
    });

    await check('queue storage failure rolls back the confirmation and credit until safe redelivery',async()=>{
      const s=pay(await open());
      const message=event(s);
      await owner.query('alter table scanborn_payments.receipt_delivery add constraint fail_insert check(false) not valid');
      try {await assert.rejects(a.receive(...message));}
      finally {await owner.query('alter table scanborn_payments.receipt_delivery drop constraint fail_insert');}
      assert.equal(await state(s),undefined);
      assert.equal(await copy(s),undefined);
      assert.equal((await wallet()).balance,0);
      assert.equal(await b.receive(...message),'credited');
      assert.equal((await state(s)).state,'pending');
      assert.equal((await wallet()).balance,100);
    });

    await check('receipt delivery works after sign-out, sales pause and age revocation including held charges',async()=>{
      const s=pay(await open());
      s.payment_intent.latest_charge.outcome.risk_level='highest';
      assert.equal(await a.reconcile(s.id),'review');
      const original=await copy(s);
      await enabled(false);
      await owner.query('update scanborn_payments.purchase_grants set revoked_at=clock_timestamp()');
      await owner.query("update auth.sessions set not_after=clock_timestamp()-interval '1 hour' where user_id=$1",[ids.alice]);
      const sent=[];
      try {await tick(async m=>{sent.push(m);return 'accepted';});}
      finally {await owner.query('update auth.sessions set not_after=null where user_id=$1',[ids.alice]);}
      assert.deepEqual(sent.map(m=>[m.to,m.text]),[[alice,original]]);
      assert.equal((await state(s)).state,'accepted');
      assert.equal((await wallet()).balance,0);
      assert.equal(await b.reconcile(s.id),'review');
      refund(s,99);
      await a.receive(...notify(s));
      assert.equal(await copy(s),original);
      assert.equal(await claim(),null);
    });

    await check('two receipt workers cannot share a claim and a stale worker cannot confirm a reclaimed job',async()=>{
      const s=await deliver();
      const leases=await Promise.all([claim(),claim(other)]);
      assert.equal(leases.filter(Boolean).length,1);
      const old=leases.find(Boolean);
      assert.equal(await finish(old,'accepted'),false);
      const message=await read(old);
      assert.deepEqual(message,{deliveryId:(await state(s)).delivery_id,to:alice,document:await copy(s)});
      assert.equal(await read(old),null);
      await expire(old);
      assert.equal(await read(old),null);
      assert.equal(await finish(old,'accepted'),false);
      const current=await claim(other);
      assert.ok(current && current!==old);
      assert.deepEqual(await read(current),message);
      assert.equal(await finish(old,'retry'),false);
      assert.equal(await finish(current,'accepted'),true);
      assert.equal(await finish(current,'accepted'),false);
      assert.equal(await read(current),null);
      assert.equal(await claim(),null);
      assert.equal((await state(s)).attempts,2);
    });

    await check('lost inbox reply retries the same receipt key and does not delay another buyer',async()=>{
      const s=await deliver(), second=await deliver('bob');
      const accepted=new Map(),calls=[];
      const send=async m=>{
        calls.push(m);
        if (!accepted.has(m.idempotencyKey)) {
          accepted.set(m.idempotencyKey,m);
          if (m.to===alice) throw Error('simulated lost reply');
        }
        return 'accepted';
      };
      await tick(send);
      assert.equal((await state(s)).state,'pending');
      assert.equal((await state(second)).state,'accepted');
      assert.equal(await claim(),null);
      await due(s);
      await tick(send);
      assert.equal(accepted.size,2);
      assert.equal(calls.length,3);
      const [one,two]=calls.filter(m=>m.to===alice);
      assert.deepEqual(two,one);
      assert.equal(two.text,await copy(s));
      const bob=calls.find(m=>m.to==='bob@scanborn.invalid');
      assert.ok(bob.text.includes(second.client_reference_id));
      assert.ok(!bob.text.includes(s.client_reference_id));
      assert.equal((await state(s)).state,'accepted');
      assert.equal((await wallet()).balance,100);
    });

    await check('an address change before payment cannot redirect the original order confirmation',async()=>{
      const s=await open(), sent=[];
      try {
        await setAddress('different@scanborn.invalid');
        assert.equal(await a.receive(...event(pay(s))),'credited');
        await tick(async m=>{sent.push(m);return 'accepted';});
      } finally {await setAddress(alice);}
      assert.deepEqual(sent,[]);
      assert.equal((await state(s)).state,'review');
      assert.equal(await claim(),null);
      assert.ok(await copy(s));
    });

    await check('a non-fixture domain is held for review without handing an address to the receipt worker',async()=>{
      const sent=[];
      try {
        await setAddress('alice@disallowed.invalid');
        const s=await deliver();
        assert.equal((await state(s)).state,'review');
        await tick(async m=>{sent.push(m);return 'accepted';});
        assert.deepEqual(sent,[]);
      } finally {await setAddress(alice);}
    });

    await check('a changed, reconfirmed, unverified or deleted account is rechecked after claiming',async()=>{
      for (const change of ["email='other@scanborn.invalid'",'email_confirmed_at=clock_timestamp()',
        'email_confirmed_at=null','deleted_at=clock_timestamp()']) {
        const s=await deliver(), lease=await claim();
        assert.ok(lease);
        try {
          await owner.query('update auth.users set '+change+' where id=$1',[ids.alice]);
          assert.equal(await read(lease),null);
          assert.equal(await finish(lease,'accepted'),false);
          assert.equal((await state(s)).state,'review');
        } finally {
          await owner.query('update auth.users set email=$1,email_confirmed_at=clock_timestamp(),deleted_at=null where id=$2',
            [alice,ids.alice]);
        }
      }
      assert.equal(await claim(),null);
      assert.equal((await wallet()).balance,400);
    });

    for (const crash of [false,true]) await check('five '+(crash?'expired claims':'failed submissions')+
      ' stop receipt delivery for private review',async()=>{
      const s=await deliver();
      for (let attempt=1;attempt<=5;attempt++) {
        const lease=await claim();
        assert.ok(lease);
        assert.equal((await state(s)).attempts,attempt);
        if (crash) await expire(lease);
        else {
          assert.ok(await read(lease));
          assert.equal(await finish(lease,'retry'),true);
          assert.equal(await claim(),null);
          if (attempt<5) await due(s);
        }
      }
      assert.equal(await claim(),null);
      const row=await state(s);
      assert.deepEqual([row.state,row.attempts,row.lease_id,row.accepted_at],['review',5,null,null]);
      assert.equal(await route(s),undefined);
      assert.equal((await wallet()).balance,100);
      assert.ok(await copy(s));
    });
  } finally {
    await Promise.all([db.end(),other.end()]);
  }
}
