import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// All Stripe objects and signed events come from the in-memory wallet fixture.
export async function checkMonitoring({check,owner,ids,a,b,open,pay,wallet,refund,notify,event,rpc,enabled,reviews}) {
  const id = prefix => prefix+'_'+randomUUID().replaceAll('-','');
  const order = async s => (await owner.query(`
    select risk_flag,risk_hold,risk_review_id,rapid_spend,high_spend,credited_at,expired_at,
           observed_payment,observed_charge
      from scanborn_payments.orders where order_id=$1`,[s.client_reference_id])).rows[0];
  const receipt = async s => (await rpc('alice','scanborn_purchase_history',
    [ids.alice,null,s.client_reference_id])).orders[0];
  const opened = review => event(review,{type:'review.opened'});
  const closed = review => event(review,{type:'review.closed'});
  const approve = review => ({...review,open:false,reason:'approved',closed_reason:'approved'});

  function manual(s) {
    const pi = s.payment_intent;
    const review = {object:'review',id:id('prv'),livemode:true,payment_intent:pi.id,
      charge:pi.latest_charge.id,open:true,reason:'manual',closed_reason:null};
    reviews.set(review.id,review);
    pi.review = review.id;
    pi.latest_charge.outcome.type = 'manual_review';
    return review;
  }

  async function held(s,flag,reviewId=null) {
    const row = await order(s);
    assert.deepEqual([row.risk_flag,row.risk_hold,row.risk_review_id,row.credited_at,row.expired_at],
      [flag,true,reviewId,null,null]);
    const item = await receipt(s);
    assert.equal(item.paymentReview,true);
    for (const field of ['riskFlag','riskHold','riskReviewId','rapidSpend','highSpend'])
      assert.ok(!Object.hasOwn(item,field));
    if (reviewId) assert.ok(!JSON.stringify(item).includes(reviewId));
    assert.equal((await wallet()).balance,0);
  }

  async function deliver(pack='st_100',user='alice') {
    const s = pay(await open(user,pack));
    assert.equal(await a.receive(...event(s)),'credited');
    return s;
  }

  await check('signed review events recheck canonical approval and release a held payment exactly once',async()=>{
    const s = pay(await open());
    const review = manual(s);
    const start = opened(review);
    assert.equal(await a.receive(...start),'review');
    await held(s,'review',review.id);
    await enabled(false);
    s.payment_intent.review = null;
    s.payment_intent.latest_charge.outcome.type = 'authorized';
    const finish = closed(approve(review));
    // A signed snapshot cannot override the still-open review at Stripe.
    assert.equal(await b.receive(...finish),'review');
    assert.equal(await a.reconcile(s.id),'review');
    await held(s,'review',review.id);
    reviews.set(review.id,approve(review));
    await assert.rejects(a.receive(finish[0],start[1]));
    await held(s,'review',review.id);
    const results = await Promise.all([a.receive(...finish),b.receive(...finish)]);
    assert.deepEqual(results.sort(),['credited','replayed']);
    assert.equal(await a.receive(...start),'replayed');
    const w = await wallet();
    assert.deepEqual([w.balance,w.version],[100,1]);
    assert.equal((await order(s)).risk_hold,false);
    assert.equal((await receipt(s)).paymentReview,undefined);
  });

  await check('a hold survives missing, unrelated and non-approved reviews and late expiry reports',async()=>{
    const s = pay(await open());
    const review = manual(s);
    assert.equal(await a.reconcile(s.id),'review');
    const pi = s.payment_intent;
    pi.review = null;
    pi.latest_charge.outcome.type = 'authorized';
    reviews.delete(review.id);
    await assert.rejects(b.reconcile(s.id));
    await held(s,'review',review.id);
    for (const change of [{livemode:false},{charge:id('ch')},{payment_intent:id('pi')},{id:id('prv')}]) {
      reviews.set(review.id,{...approve(review),...change});
      await assert.rejects(b.reconcile(s.id));
      await held(s,'review',review.id);
    }
    reviews.set(review.id,{...approve(review),closed_reason:'disputed',reason:'disputed'});
    assert.equal(await b.reconcile(s.id),'review');
    await held(s,'review',review.id);
    reviews.set(review.id,review);
    Object.assign(s,{status:'expired',payment_status:'unpaid',payment_intent:null});
    await assert.rejects(b.reconcile(s.id));
    await held(s,'review',review.id);
    Object.assign(s,{status:'complete',payment_status:'paid',payment_intent:pi});
    assert.equal(await a.reconcile(s.id),'review');
  });

  await check('a held order can only settle against its original payment, charge and review',async()=>{
    const s = pay(await open());
    const review = manual(s);
    assert.equal(await a.reconcile(s.id),'review');
    const original = structuredClone(s.payment_intent);
    for (const change of [{payment_intent:id('pi')},{charge:id('ch')},{id:id('prv')}]) {
      // Even a self-consistent replacement snapshot must not replace a pinned identifier.
      const replacement = {...approve(review),...change};
      const pi = s.payment_intent;
      pi.id = replacement.payment_intent;
      pi.latest_charge.payment_intent = pi.id;
      pi.latest_charge.id = replacement.charge;
      pi.review = replacement.id;
      reviews.set(replacement.id,replacement);
      await assert.rejects(a.reconcile(s.id));
      await held(s,'review',review.id);
      const row = await order(s);
      assert.deepEqual([row.observed_payment,row.observed_charge],[review.payment_intent,review.charge]);
      s.payment_intent = structuredClone(original);
    }
    reviews.set(review.id,approve(review));
    assert.equal(await b.reconcile(s.id),'credited');
    assert.equal((await wallet()).balance,100);
  });

  await check('elevated and unassessed outcomes are monitored without withholding delivery',async()=>{
    for (const [outcome,expected] of [
      [{type:'authorized',risk_level:'elevated'},'elevated'],
      [{type:'authorized',risk_level:'not_assessed'},'unassessed'],
      [null,'unassessed']
    ]) {
      const s = pay(await open());
      s.payment_intent.latest_charge.outcome = outcome;
      assert.equal(await a.receive(...event(s)),'credited');
      const row = await order(s);
      assert.deepEqual([row.risk_flag,row.risk_hold],[expected,false]);
      assert.equal((await receipt(s)).paymentReview,undefined);
    }
    assert.equal((await wallet()).balance,300);
  });

  await check('highest risk and blocked outcomes stay held through duplicate deliveries and recovery',async()=>{
    for (const [type,level,flag] of [['authorized','highest','highest'],['blocked','normal','blocked']]) {
      const s = pay(await open());
      s.payment_intent.latest_charge.outcome = {type,risk_level:level};
      const message = event(s);
      assert.equal(await a.receive(...message),'review');
      assert.equal(await b.receive(...message),'review');
      assert.equal(await b.reconcile(s.id),'review');
      await held(s,flag);
      s.payment_intent.latest_charge.outcome={type:'authorized',risk_level:'normal'};
      assert.equal(await a.reconcile(s.id),'review');
      await held(s,flag);
    }
  });

  await check('a risk signal after delivery does not prevent a verified refund with sales closed',async()=>{
    const s = await deliver('st_550');
    assert.equal((await wallet()).balance,550);
    await enabled(false);
    s.payment_intent.latest_charge.outcome.risk_level = 'highest';
    refund(s,499);
    await a.receive(...notify(s));
    assert.equal((await wallet()).balance,0);
    await b.reconcile(s.id);
    const w = await wallet();
    assert.deepEqual([w.balance,w.version],[0,2]);
  });

  await check('review links with only one provider ID still verify the same charge and payment',async()=>{
    const s=pay(await open('alice','st_550'));
    const review=manual(s);
    s.payment_intent.review=null;
    s.payment_intent.latest_charge.outcome.type='authorized';
    await assert.rejects(a.receive(...opened({...review,payment_intent:id('pi')})));
    assert.equal(await a.receive(...opened({...review,charge:null})),'review');
    await held(s,'review',review.id);
    refund(s,99);
    assert.equal(await a.receive(...notify(s)),'review');
    assert.equal((await receipt(s)).refundedPence,99);
    reviews.set(review.id,approve(review));
    assert.equal(await b.receive(...closed({...approve(review),payment_intent:null})),'adjusted');
    assert.equal((await wallet()).balance,441);
    assert.equal((await receipt(s)).status,'partial');
  });

  await check('full refund during review closes recovery with no credit and preserves gross spend',async()=>{
    await rpc('alice','scanborn_set_purchase_limits',[ids.alice,0,99,null,null]);
    const s=pay(await open());
    const review=manual(s);
    assert.equal(await a.reconcile(s.id),'review');
    const request=()=>rpc('alice','scanborn_request_payment_check',[ids.alice,s.client_reference_id]);
    assert.ok(await request());
    const r=refund(s,99);
    reviews.set(review.id,{...review,open:false,reason:'refunded_as_fraud',closed_reason:'refunded_as_fraud'});
    assert.equal(await b.receive(...notify(s)),'refunded');
    assert.equal(await request(),false);
    assert.deepEqual((await a.recover()).results,[]);
    assert.deepEqual((await a.recoverRequested()).results,[]);
    const item=await receipt(s);
    assert.deepEqual([item.status,item.refundedPence,item.creditedAt,item.paymentReview,item.requested],
      ['refunded',99,null,undefined,false]);
    assert.equal(await a.reconcile(s.id),'refunded');
    await assert.rejects(open(),{code:'42501'});
    assert.equal((await wallet()).version,0);
    r.status='failed';
    assert.equal(await a.receive(...event(r,{type:'refund.failed'})),'review');
    await held(s,'review',review.id);
    await assert.rejects(open(),{code:'42501'});
  });

  await check('concurrent deliveries flag the fourth order once and leave every credit intact',async()=>{
    await deliver();
    await deliver();
    const one=pay(await open()), two=pay(await open());
    await Promise.all([a.reconcile(one.id),b.reconcile(two.id)]);
    assert.deepEqual([(await order(one)).rapid_spend,(await order(two)).rapid_spend].sort(),[false,true]);
    assert.equal((await wallet()).balance,400);
  });

  await check('rapid delivery monitoring counts distinct credits over a rolling hour for each buyer',async()=>{
    const first = await deliver();
    assert.equal(await b.reconcile(first.id),'replayed');
    await open();
    await deliver();
    assert.equal((await order(await deliver())).rapid_spend,false);
    assert.equal((await order(await deliver())).rapid_spend,true);
    assert.equal((await order(await deliver('st_100','bob'))).rapid_spend,false);
    assert.equal((await order(await deliver())).rapid_spend,true);
    assert.equal((await wallet()).balance,500);
    await owner.query(`update scanborn_payments.orders set created_at=now()-interval '62 minutes',
      credited_at=now()-interval '61 minutes' where user_id=$1 and credited_at is not null`,[ids.alice]);
    assert.equal((await order(await deliver())).rapid_spend,false);
  });

  await check('a rolling £100 flag is per buyer and does not restrict further purchases',async()=>{
    await deliver('st_7000');
    const second = await deliver('st_7000');
    assert.equal((await order(second)).high_spend,false); // £99.98
    assert.equal((await order(await deliver('st_7000','bob'))).high_spend,false);
    const third = await order(await deliver());
    assert.deepEqual([third.high_spend,third.rapid_spend,third.risk_hold],[true,false,false]);
    assert.equal((await order(await deliver('st_7000'))).high_spend,true);
    assert.equal((await wallet()).balance,21100);
    await owner.query(`update scanborn_payments.orders set created_at=now()-interval '25 hours',
      credited_at=now()-interval '24 hours 1 minute' where user_id=$1`,[ids.alice]);
    assert.equal((await order(await deliver('st_7000'))).high_spend,false);
  });
}
