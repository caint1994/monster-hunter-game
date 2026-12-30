// Local synthetic Stripe responses. No account, keys or network access.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {assessRisk,reviewHint} from '../supabase/functions/_shared/stripe-risk.mjs';

const pi={id:'pi_Test1',object:'payment_intent',livemode:true};
const charge={id:'ch_Test1',object:'charge',livemode:true,payment_intent:pi.id,
  outcome:{type:'authorized',risk_level:'normal'}};
const review={id:'prv_Test1',object:'review',livemode:true,payment_intent:pi.id,
  charge:null,open:true,closed_reason:null};
const approved={...review,open:false,closed_reason:'approved'};
const result=(flag,hold=false,reviewId=null)=>({flag,hold,reviewId});
const stripe=item=>({reviews:{async retrieve(id) {
  assert.equal(id,review.id);
  return structuredClone(item);
}}});
const invalid=/Unverified payment review/;

test('captured payments without a review keep elevated and missing scores advisory',async()=>{
  for (const [level,flag] of [['normal',null],['elevated','elevated'],['unknown','unassessed'],
    ['not_assessed','unassessed'],['new_level','unassessed'],[undefined,'unassessed']]) {
    const outcome={type:'authorized',risk_level:level};
    assert.deepEqual(await assessRisk({},pi,{...charge,outcome}),result(flag));
  }
  assert.deepEqual(await assessRisk({},pi,{...charge,outcome:null}),result('unassessed'));
});

test('explicit blocks and highest risk survive review approval',async()=>{
  for (const type of ['blocked','issuer_declined','invalid','unrecognized']) {
    assert.deepEqual(await assessRisk(stripe(approved),pi,{...charge,review:review.id,outcome:{type}}),
      result('blocked',true,review.id));
  }
  const outcome={type:'authorized',risk_level:'highest'};
  assert.deepEqual(await assessRisk(stripe(approved),pi,{...charge,outcome},review.id),
    result('highest',true,review.id));
});

test('manual review requires fresh linked approval, even when an expanded object claims approval',async()=>{
  const c={...charge,outcome:{type:'manual_review',risk_level:'elevated'}};
  assert.deepEqual(await assessRisk({},pi,c),result('review',true));
  assert.deepEqual(await assessRisk(stripe(review),{...pi,review:approved},{...c,review:review.id}),
    result('review',true,review.id));
  assert.deepEqual(await assessRisk(stripe(approved),pi,c,review.id),result('elevated',false,review.id));
});

test('an open or nonapproved review holds normal payments and a retained ID permits rechecking',async()=>{
  for (const entry of [review,...['refunded','refunded_as_fraud','disputed','redacted',
    'canceled','payment_never_settled','acknowledged'].map(closed_reason=>({...approved,closed_reason}))]) {
    assert.deepEqual(await assessRisk(stripe(entry),{...pi,review:review.id},charge),
      result('review',true,review.id));
  }
  for (const item of [{...approved,charge:charge.id,payment_intent:null},{...approved,charge,payment_intent:pi}]) {
    assert.deepEqual(await assessRisk(stripe(item),pi,charge,review.id),result(null,false,review.id));
  }
});

test('mismatched references and malformed or unavailable reviews cannot clear a hold',async()=>{
  const p={...pi,review:review.id};
  await assert.rejects(assessRisk({},p,{...charge,review:'pr_Other'}),invalid);
  await assert.rejects(assessRisk({},p,charge,'prv_Other'),invalid);
  await assert.rejects(assessRisk({},pi,charge,'prv_../invalid'),invalid);
  await assert.rejects(assessRisk({},pi,charge,approved),invalid);
  await assert.rejects(assessRisk({},pi,{...charge,review:{...approved,livemode:false}}),invalid);
  for (const change of [{object:'charge'},{id:'pr_Other'},{livemode:false},{payment_intent:null},
    {charge:'ch_Other'},{charge:charge.id,payment_intent:'pi_Other'},{open:true},{open:null},
    {closed_reason:null},{closed_reason:'unexpected'},{reason:'refunded'}]) {
    await assert.rejects(assessRisk(stripe({...approved,...change}),p,charge),invalid);
  }
  const offline={reviews:{async retrieve(){throw new Error('offline');}}};
  await assert.rejects(assessRisk(offline,p,charge),/offline/);
});

test('signed review hints contain only validated identifiers, never a delivery decision',()=>{
  const event=(object,type='review.opened')=>({type,livemode:true,data:{object}});
  assert.equal(reviewHint(event(review,'charge.succeeded')),null);
  assert.deepEqual(reviewHint(event(review)),{reviewId:review.id,paymentId:pi.id,chargeId:null});
  assert.deepEqual(reviewHint(event({...approved,id:'pr_Old',charge,payment_intent:null},'review.closed')),
    {reviewId:'pr_Old',paymentId:null,chargeId:charge.id});
  assert.throws(()=>reviewHint({...event(review),livemode:false}),invalid);
  for (const change of [{object:'refund'},{id:'ch_Wrong'},{livemode:false},{payment_intent:null},
    {charge:'invalid'},{payment_intent:{...pi,livemode:false}}]) {
    assert.throws(()=>reviewHint(event({...review,...change})),invalid);
  }
});
