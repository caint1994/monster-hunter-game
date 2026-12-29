import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// These prices and limits are fixture inputs in disposable PostgreSQL.
// Age rows explicitly so the tests do not depend on calendar boundaries.
export async function checkPurchaseLimits({check,owner,ids,a,b,open,pay,wallet,refund,notify,event}) {
  const denied = {code:'42501'};
  const limits = (day,month,hour=20) => owner.query(
    'update scanborn_payments.settings set daily_pence=$1, monthly_pence=$2, hourly_orders=$3',
    [day,month,hour]);
  const personal = (user,day,month) => owner.query(
    'update scanborn_payments.purchase_grants set daily_pence=$2, monthly_pence=$3 where user_id=$1',
    [ids[user],day,month]);
  const age = (s,created,credited=null) => owner.query(
    `update scanborn_payments.orders set created_at=clock_timestamp()-$2::interval,
       credited_at=clock_timestamp()-$3::interval where order_id=$1`,
    [s.client_reference_id,created,credited]);
  const reserve = (bridge=a,ref=randomUUID()) => bridge.reserve(ids.alice,ref,'st_100');
  async function bought(pack='st_100') {
    const s = pay(await open('alice',pack));
    assert.equal(await a.receive(...event(s)),'credited');
    return s;
  }

  await check('two concurrent reservations cannot exceed the same 99p allowance',async()=>{
    await limits(99,999);
    const attempts = await Promise.allSettled([reserve(a),reserve(b)]);
    assert.deepEqual(attempts.map(x=>x.status).sort(),['fulfilled','rejected']);
    assert.equal(attempts.find(x=>x.status==='rejected').reason.code,denied.code);
    const {rows} = await owner.query('select pence from scanborn_payments.orders where user_id=$1',[ids.alice]);
    assert.deepEqual(rows,[{pence:99}]);
    assert.equal((await wallet()).balance,0);
  });

  await check('simultaneous retries share one order, one allowance and one hourly slot',async()=>{
    await limits(99,99,1);
    const ref = randomUUID();
    const [x,y] = await Promise.all([reserve(a,ref),reserve(b,ref)]);
    assert.deepEqual(x,y);
    assert.equal(x.orderId,ref);
    await assert.rejects(reserve(),denied);
    assert.equal((await owner.query('select order_id from scanborn_payments.orders')).rowCount,1);
  });

  await check('all five reserved packs use their exact cumulative GBP price down to the last penny',async()=>{
    let total = 0;
    for (const [units,pence] of [[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]]) {
      const ref = randomUUID(), pack = 'st_'+units;
      total += pence;
      await limits(total-1,10000);
      await assert.rejects(a.reserve(ids.alice,ref,pack),denied);
      await limits(total,10000);
      const reserved = await b.reserve(ids.alice,ref,pack);
      assert.equal(reserved.pence,pence);
    }
    assert.equal(total,8595);
    assert.equal((await wallet()).balance,0);
  });

  await check('personal limits only tighten global limits and each buyer has a separate budget',async()=>{
    await limits(499,999);
    await personal('alice',99,99);
    await personal('bob',999,1999);
    await assert.rejects(open('alice','st_550'),denied);
    const s = await bought();
    await age(s,'7 days','7 days');
    await assert.rejects(open(),denied);
    await assert.rejects(open('bob','st_1200'),denied);
    await open('bob','st_550');
    await assert.rejects(open('bob'),denied);
    await personal('alice',null,null);
    await open('alice','st_550');
  });

  await check('reduced limits block reservation retries and binding an outstanding checkout',async()=>{
    const s = await open('alice','st_550',false);
    const retry = () => b.reserve(ids.alice,s.client_reference_id,'st_550');
    const bind = () => a.bind(ids.alice,s.client_reference_id,s.id);
    await personal('alice',498,999);
    await assert.rejects(retry(),denied);
    await assert.rejects(bind(),denied);
    await personal('alice',499,999);
    assert.equal((await retry()).sessionId,null);
    await bind();
    await limits(498,999);
    await assert.rejects(retry(),denied);
    await assert.rejects(bind(),denied);
    assert.equal((await wallet()).balance,0);
  });

  await check('rolling 24-hour and 30-day limits use delivery time and reserve pending orders across windows',async()=>{
    await limits(99,198);
    const s = await open();
    await age(s,'31 days');
    await assert.rejects(reserve(),denied);
    assert.equal(await a.receive(...event(pay(s))),'credited');
    await age(s,'31 days','23 hours 59 minutes');
    await assert.rejects(reserve(),denied);
    await age(s,'31 days','24 hours 1 minute');
    const next = await bought();
    await age(next,'7 days','7 days');
    await age(s,'31 days','719 hours 59 minutes');
    await assert.rejects(reserve(),denied);
    await age(s,'31 days','720 hours 1 minute');
    await reserve();
    assert.equal((await wallet()).balance,200);
  });

  await check('a full refund removes tokens without reopening the gross spending allowance',async()=>{
    await limits(499,499);
    const s = await bought('st_550');
    refund(s,499);
    await b.receive(...notify(s));
    assert.equal((await wallet()).balance,0);
    await assert.rejects(reserve(),denied);
    await age(s,'7 days','7 days');
    await assert.rejects(reserve(),denied);
  });

  await check('an unbound reservation times out after ten minutes and its reference cannot be reused',async()=>{
    await limits(99,198);
    const s = await open('alice','st_100',false);
    await age(s,'9 minutes');
    await assert.rejects(reserve(),denied);
    await age(s,'11 minutes');
    await assert.rejects(reserve(a,s.client_reference_id),denied);
    await assert.rejects(b.bind(ids.alice,s.client_reference_id,s.id),denied);
    await open();
  });

  await check('hourly limits count abandoned reservations even after their monetary holds lapse',async()=>{
    await limits(999,999,1);
    const s = await open('alice','st_100',false);
    await age(s,'59 minutes');
    await assert.rejects(reserve(),denied);
    await open('bob');
    await age(s,'61 minutes');
    const next = await open();
    assert.equal((await reserve(b,next.client_reference_id)).sessionId,next.id);
    await assert.rejects(reserve(),denied);
  });
}
