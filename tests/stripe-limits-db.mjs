import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// These prices and limits are fixture inputs in disposable PostgreSQL.
// Age rows explicitly so the tests do not depend on calendar boundaries.
export async function checkPurchaseLimits({check,owner,ids,a,b,open,pay,wallet,refund,notify,event,rpc,enabled}) {
  const denied = {code:'42501'};
  const unlimited = {dailyPence:null,monthlyPence:null,hourlyOrders:null,version:0};
  const read = (user='alice') => rpc(user,'scanborn_purchase_limits',[ids[user]]);
  const save = (user,version,day,month,hour) =>
    rpc(user,'scanborn_set_purchase_limits',[ids[user],version,day,month,hour]);
  async function limits(dailyPence=null,monthlyPence=null,hourlyOrders=null,user='alice') {
    const {version} = await read(user);
    const result = await save(user,version,dailyPence,monthlyPence,hourlyOrders);
    assert.deepEqual(result,{dailyPence,monthlyPence,hourlyOrders,version:version+1});
  }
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

  await check('verified adults start uncapped and repeated high-value purchases do not impose a limit',async()=>{
    assert.deepEqual(await read(),unlimited);
    assert.deepEqual(await read('bob'),unlimited);
    for (let i=0;i<8;i++) await bought('st_7000');
    assert.equal((await wallet()).balance,56000);
    assert.deepEqual(await read(),unlimited);
    await limits(99);
    await assert.rejects(reserve(),denied);
    await limits();
    await bought('st_7000');
    assert.equal((await wallet()).balance,63000);
  });

  await check('only the approved account can read or change its limits, including while sales are closed',async()=>{
    await bought();
    await enabled(false);
    const approvals = async () => (await owner.query(
      'select user_id,adult_verified_until,revoked_at from scanborn_payments.purchase_grants order by user_id')).rows;
    const before = await approvals();
    await limits(199,399,3);
    assert.deepEqual(await read(),{dailyPence:199,monthlyPence:399,hourlyOrders:3,version:1});
    assert.deepEqual(await read('bob'),unlimited);
    for (const [caller,target,role] of [
      ['bob','alice'],['developer','developer'],[randomUUID(),'alice'],['alice','alice','anon']
    ]) {
      await assert.rejects(rpc(caller,'scanborn_purchase_limits',[ids[target]],role),denied);
      await assert.rejects(rpc(caller,'scanborn_set_purchase_limits',
        [ids[target],target==='alice'?1:0,null,null,null],role),denied);
    }
    assert.deepEqual(await approvals(),before);
    assert.equal((await wallet()).balance,100);
    assert.equal((await read()).version,1);
    await assert.rejects(reserve(),denied);
  });

  await check('sandbox payments consume neither a personal allowance nor a checkout slot',async()=>{
    await limits(99,99,1);
    const id = randomUUID(), sid = 'cs_test_'+id.replaceAll('-','');
    await owner.query('select public.scanborn_test_order($1,$2,$3)',[ids.alice,id,'st_550']);
    await owner.query('select public.scanborn_test_attach($1,$2,$3,$4)',[ids.alice,id,'st_550',sid]);
    await owner.query('select public.scanborn_test_event($1,$2,$3,$4,$5)',[id,'st_550',sid,'paid',499]);
    assert.equal((await wallet()).balance,0);
    await bought();
    await assert.rejects(reserve(),denied);
    assert.equal((await wallet()).balance,100);
  });

  await check('inactive accounts and expired or revoked approvals cannot access personal limits',async()=>{
    for (const user of ['unverified','anonymous','banned','deleted']) {
      await owner.query(`insert into scanborn_payments.purchase_grants(user_id,adult_verified_until,age_policy_id,age_provider)
        select $1,clock_timestamp()+interval '1 day',age_policy_id,'yoti'
        from scanborn_payments.settings where singleton`,[ids[user]]);
      await assert.rejects(read(user),denied);
      await assert.rejects(save(user,0,99,null,null),denied);
    }
    await owner.query(`update scanborn_payments.purchase_grants
      set adult_verified_until=clock_timestamp()-interval '1 minute' where user_id=$1`,[ids.alice]);
    await owner.query('update scanborn_payments.purchase_grants set revoked_at=clock_timestamp() where user_id=$1',[ids.bob]);
    for (const user of ['alice','bob']) {
      await assert.rejects(read(user),denied);
      await assert.rejects(save(user,0,99,null,null),denied);
    }
  });

  await check('nonpositive limits are rejected without a partial update or version bump',async()=>{
    for (const bad of [0,-1]) {
      for (const input of [[bad,100,2],[99,bad,2],[99,100,bad]]) {
        await assert.rejects(save('alice',0,...input),{code:'22023'});
      }
    }
    assert.deepEqual(await read(),unlimited);
  });

  await check('concurrent edits with the same version cannot overwrite one another',async()=>{
    const edits = await Promise.allSettled([save('alice',0,99,null,2),save('alice',0,null,499,null)]);
    assert.deepEqual(edits.map(x=>x.status).sort(),['fulfilled','rejected']);
    assert.equal(edits.find(x=>x.status==='rejected').reason.code,'40001');
    const current = await read();
    assert.deepEqual(current,edits.find(x=>x.status==='fulfilled').value);
    assert.equal(current.version,1);
    await assert.rejects(save('alice',0,null,null,null),{code:'40001'});
    assert.deepEqual(await read(),current);
  });

  await check('two concurrent reservations cannot exceed the same 99p allowance',async()=>{
    await limits(99);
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

  await check('each buyer has a separate budget and can clear individual limits',async()=>{
    await limits(99,99,1);
    await limits(499,null,null,'bob');
    await assert.rejects(open('alice','st_550'),denied);
    const s = await bought();
    await age(s,'7 days','7 days');
    await limits(null,99,1);
    await assert.rejects(open(),denied);
    await assert.rejects(open('bob','st_1200'),denied);
    await open('bob','st_550');
    await assert.rejects(open('bob'),denied);
    await limits(null,null,1);
    await open('alice','st_550');
    await assert.rejects(open(),denied);
    await limits();
    await open('alice','st_7000');
    await assert.rejects(open('bob'),denied);
  });

  for (const [window,tight,exact] of [
    ['daily',[597],[598]],['monthly',[null,597],[null,598]],['hourly',[null,null,1],[null,null,2]]
  ]) {
    await check('the '+window+' limit alone applies to new orders, retries and binding',async()=>{
      await open();
      const s = await open('alice','st_550',false);
      const retry = () => b.reserve(ids.alice,s.client_reference_id,'st_550');
      const bind = () => a.bind(ids.alice,s.client_reference_id,s.id);
      await limits(...tight);
      await assert.rejects(reserve(),denied);
      await assert.rejects(retry(),denied);
      await assert.rejects(bind(),denied);
      await limits(...exact);
      assert.equal((await retry()).sessionId,null);
      await bind();
      assert.equal((await retry()).sessionId,s.id);
      await assert.rejects(reserve(),denied);
      await limits(...tight);
      await assert.rejects(retry(),denied);
      await assert.rejects(bind(),denied);
      assert.equal((await wallet()).balance,0);
    });
  }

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
    await limits(null,null,1);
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
