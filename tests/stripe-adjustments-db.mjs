import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// Each case uses the disposable database, signed events and the in-memory
// Stripe client. Observe the account wallet through the game's normal RPCs.
export async function checkAdjustments({check,owner,ids,rpc,wallet,open,pay,event,a,b,
                                        refund,dispute,notify,enabled,sign,first,issuerA}) {
  async function purchase(units=100, user='alice') {
    const s = pay(await open(user,'st_'+units));
    await a.receive(...event(s));
    return s;
  }
  async function balance(amount,version) {
    const w = await wallet();
    assert.deepEqual([w.balance,w.version],[amount,version]);
    return w;
  }
  async function verify(s,target,removed=target) {
    const result = await owner.query(
      'select target_st,removed_st,review_st from scanborn_payments.orders where order_id=$1',
      [s.client_reference_id]);
    assert.deepEqual(result.rows,[{target_st:target,removed_st:removed,review_st:target-removed}]);
  }
  const updated = r => event(r,{type:'refund.updated'});
  const opened = d => event(d,{type:'charge.dispute.created'});
  const closed = d => event(d,{type:'charge.dispute.closed'});
  const save = async()=> (await owner.query(
    'select * from public.player_saves where user_id=$1',[ids.alice])).rows[0];

  await check('full refund applies once with sales closed and leaves other accounts and sandbox ST intact',async()=>{
    const s = await purchase(550);
    await purchase(100,'bob');
    const order = randomUUID(), sid = 'cs_test_'+randomUUID().replaceAll('-','');
    await owner.query('select public.scanborn_test_order($1,$2,$3)',[ids.alice,order,'st_550']);
    await owner.query('select public.scanborn_test_attach($1,$2,$3,$4)',[ids.alice,order,'st_550',sid]);
    await owner.query('select public.scanborn_test_event($1,$2,$3,$4,$5)',[order,'st_550',sid,'paid',499]);
    const sandbox = async()=> (await owner.query('select * from private.stripe_test_orders')).rows;
    const before = await sandbox();
    assert.equal(before[0].status,'paid');
    await enabled(false);
    const r = refund(s,499);
    const message = notify(s);
    await assert.rejects(a.receive(message[0],sign(Buffer.from('altered'))));
    await balance(550,1);
    await Promise.all([a.receive(...message),b.receive(...message)]);
    await a.receive(...updated(r));
    await verify(s,550);
    const w = await balance(0,2);
    for (const field of ['history','fullHistory','bundleHistory','featherHistory']) {
      assert.deepEqual(w[field].map(h=>[h.kind,h.amount]),[['credit',550]]);
    }
    const legacy = await rpc('alice','scanborn_seeker_wallet',[ids.alice]);
    assert.deepEqual([legacy.balance,legacy.version,legacy.history.map(h=>h.kind)],[0,2,['credit']]);
    assert.equal((await wallet('bob')).balance,100);
    assert.deepEqual(await sandbox(),before);
  });

  await check('partial refunds round once on cumulative pence and a stale event cannot rewind the total',async()=>{
    const s = await purchase(1200);
    refund(s,3);
    const first = notify(s);
    await a.receive(...first);
    await balance(1197,2);
    // floor(6 * 1200 / 999) = 7, while two separately rounded refunds give 6.
    await b.receive(...updated(refund(s,3)));
    await a.receive(...first);
    await verify(s,7);
    await balance(1193,3);
    refund(s,993);
    await b.receive(...notify(s));
    await verify(s,1200);
    await balance(0,4);
  });

  await check('pending, failed and cancelled refund requests never remove spendable ST',async()=>{
    const s = await purchase();
    for (const status of ['failed','canceled','pending','requires_action']) {
      const r = refund(s,15,status);
      await a.receive(...updated(r));
      await verify(s,0);
      await balance(100,1);
    }
  });

  await check('a refund that later fails restores only the original deduction',async()=>{
    const s = await purchase();
    const r = refund(s,50);
    await a.receive(...updated(r));
    await balance(50,2);
    r.status='failed';
    await b.receive(...event(r,{type:'refund.failed'}));
    await b.recover({includeSettled:true});
    await verify(s,0);
    await balance(100,3);
    const {rows} = await owner.query('select wallet_delta from scanborn_payments.adjustments order by revision');
    assert.deepEqual(rows.map(x=>x.wallet_delta),[-50,50]);
  });

  await check('an open dispute holds ST, rejects stale spending and returns them only once on a win',async()=>{
    const s = await purchase(1200);
    const d = dispute(s,999);
    const stale = opened(d);
    await a.receive(...stale);
    await verify(s,1200);
    await balance(0,2);
    const attempt = await rpc('alice','scanborn_ascension_shop',
      [ids.alice,'spend','stone',randomUUID(),1,null]);
    assert.equal(attempt.status,'changed');
    assert.equal(Number(await rpc('alice','scanborn_radiant_stones',[ids.alice])),0);
    d.status = 'under_review';
    await b.receive(...event(d,{type:'charge.dispute.updated'}));
    await balance(0,2);
    d.status = 'won';
    await b.receive(...closed(d));
    await a.receive(...stale);
    await b.receive(...closed(d));
    await verify(s,0);
    await balance(1200,3);
  });

  await check('losing a dispute keeps the debit, a prevented dispute leaves the wallet unchanged',async()=>{
    const s = await purchase(550);
    const d = dispute(s,499);
    await a.receive(...opened(d));
    await balance(0,2);
    d.status = 'lost';
    await b.receive(...closed(d));
    await a.receive(...closed(d));
    await verify(s,550);
    await balance(0,2);
    const next = await purchase();
    await a.receive(...closed(dispute(next,99,'prevented')));
    await verify(next,0);
    await balance(100,3);
  });

  await check('refunds and disputed funds are capped at the pack and a win releases only the difference',async()=>{
    const s = await purchase(550);
    await purchase(100);
    await a.receive(...updated(refund(s,250)));
    const partial = Math.floor(250*550/499);
    await balance(650-partial,3);
    const d = dispute(s,300);
    await b.receive(...opened(d));
    await verify(s,550);
    await balance(100,4);
    d.status = 'won';
    await a.receive(...closed(d));
    await verify(s,partial);
    await balance(650-partial,5);
  });

  await check('a refund after spending records the shortfall and retries leave later credits and items untouched',async()=>{
    const s = await purchase();
    const before = await save();
    const result = await rpc('alice','scanborn_upgrade_bundle',[ids.alice,'rare3','{}',randomUUID(),1,7]);
    assert.equal(result.status,'spent');
    const saved = await save();
    const crystals = row => JSON.parse(row.payload.data.monsterInventory).crystal;
    assert.equal(crystals(saved),crystals(before)+3);
    const r = refund(s,99);
    const message = notify(s);
    await a.receive(...message);
    await balance(0,3);
    await verify(s,100,75);
    await purchase(550);
    await b.receive(...message);
    await a.receive(...updated(r));
    await verify(s,100,75);
    const sweep = await b.recover({includeSettled:true});
    assert.equal(sweep.results.find(x=>x.orderId===s.client_reference_id).status,'review');
    await balance(550,4);
    assert.deepEqual(await save(),saved);
  });

  await check('a won dispute restores only ST actually held, including when the pack was already spent',async()=>{
    const s = await purchase(1200);
    await rpc('alice','scanborn_ascension_shop',[ids.alice,'spend','stone',randomUUID(),1,null]);
    await balance(200,2);
    const d = dispute(s,999);
    await a.receive(...opened(d));
    await verify(s,1200,200);
    await balance(0,3);
    d.status = 'won';
    await b.receive(...closed(d));
    await verify(s,0);
    await balance(200,4);
    assert.equal(Number(await rpc('alice','scanborn_radiant_stones',[ids.alice])),1);
  });

  const spend=(item,version,id=randomUUID())=>
    rpc('alice','scanborn_shop_action',[ids.alice,'spend',item,id,version,null]);
  async function earn(version) {
    await rpc('alice','scanborn_shop_wallet',[ids.alice]);
    await owner.query(`update private.seeker_checkins
      set last_day=(statement_timestamp() at time zone 'UTC')::date-1,streak=6 where user_id=$1`,[ids.alice]);
    await rpc('alice','scanborn_shop_wallet',[ids.alice]);
    assert.equal((await rpc('alice','scanborn_shop_action',
      [ids.alice,'claim','streak',randomUUID(),version,null])).status,'claimed');
  }
  const allocations=async()=> (await owner.query(`select s.order_id,p.units from scanborn_payments.paid_spends p
    join scanborn_payments.paid_sources s using (order_id)
    join private.seeker_token_ledger d on d.id=p.debit_id
    where s.user_id=$1 and d.user_id=s.user_id order by d.version,s.credit_version`,[ids.alice]))
    .rows.map(r=>[r.order_id,r.units]);
  const preserve=(s,r,db=owner)=>db.query('select scanborn_payments.preserve_refund($1,$2)',
    [s.client_reference_id,r.id]);

  await check('a mixed wallet spends the oldest paid ST first and each refund touches only its own pack',async()=>{
    await earn(0);
    const one=await purchase(),two=await purchase(550);
    await balance(660,3);
    const id=randomUUID();
    const both=await Promise.all([spend('scanner_aurora',3,id),spend('scanner_aurora',3,id)]);
    assert.deepEqual(both.map(r=>r.status).sort(),['replayed','spent']);
    assert.deepEqual(await allocations(),[[one.client_reference_id,100],[two.client_reference_id,100]]);
    await balance(460,4);
    await a.receive(...updated(refund(one,99)));
    await verify(one,100,0);
    await balance(460,4);
    await b.receive(...updated(refund(two,499)));
    await verify(two,550,450);
    await balance(10,5);
    await a.recover({includeSettled:true});
    await balance(10,5);
  });

  await check('late earnings stay protected when a dispute follows spending and a second pack',async()=>{
    const one=await purchase(),two=await purchase(550);
    assert.equal((await rpc('alice','scanborn_upgrade_bundle',
      [ids.alice,'rare3','{}',randomUUID(),2,7])).status,'spent');
    await earn(3);
    await balance(635,4);
    const d=dispute(one,99);
    await Promise.all([a.receive(...opened(d)),b.receive(...opened(d))]);
    await verify(one,100,75);
    await balance(560,5);
    assert.equal((await spend('boost',5)).status,'spent');
    assert.deepEqual(await allocations(),[[one.client_reference_id,25],[two.client_reference_id,100]]);
    d.status='won';
    await b.receive(...closed(d));
    await balance(535,7);
    await a.receive(...updated(refund(two,499)));
    await verify(two,550,450);
    await balance(85,8);
    await b.receive(...updated(refund(one,99)));
    await verify(one,100,75);
    await balance(10,9);
  });

  await check('a spend exceeding available paid units uses only the excess from earned ST',async()=>{
    const s=await purchase();
    await earn(1);
    await a.receive(...updated(refund(s,8)));
    await balance(102,3);
    assert.equal((await spend('boost',3)).status,'spent');
    assert.deepEqual(await allocations(),[[s.client_reference_id,92]]);
    await balance(2,4);
    await b.receive(...updated(refund(s,91)));
    await verify(s,100,8);
    await balance(2,4);
  });

  await check('the owner can preserve a pending price reduction without hiding the cash or other reversals',async()=>{
    const s=await purchase(1200);
    const r=refund(s,300,'pending');
    await a.receive(...updated(r));
    await preserve(s,r);
    r.status='succeeded';
    await b.receive(...updated(r));
    await verify(s,0);
    await balance(1200,1);
    const snapshot=async()=> (await rpc('alice','scanborn_purchase_history',
      [ids.alice,null,s.client_reference_id])).orders[0];
    assert.equal((await snapshot()).refundedPence,300);
    const ordinary=refund(s,3);
    await a.receive(...updated(ordinary));
    await verify(s,3);
    await balance(1197,2);
    const d=dispute(s,999);
    await a.receive(...opened(d));
    await balance(0,3);
    d.status='won';
    await b.receive(...closed(d));
    await verify(s,3);
    await balance(1197,4);
    assert.equal((await snapshot()).refundedPence,303);
  });

  await check('late price reduction classification restores exactly the affected ST and survives stale retries',async()=>{
    const s=await purchase();
    assert.equal((await rpc('alice','scanborn_upgrade_bundle',
      [ids.alice,'rare3','{}',randomUUID(),1,7])).status,'spent');
    const r=refund(s,99);
    await a.receive(...updated(r));
    await verify(s,100,75);
    await balance(0,3);
    const old=(await owner.query('select payment_revision from scanborn_payments.orders where order_id=$1',
      [s.client_reference_id])).rows[0].payment_revision;
    await enabled(false);
    await preserve(s,r);
    await verify(s,0);
    await balance(75,4);
    const stale=await first.query(`select scanborn_payments.reconcile_checked(
        $1,'st_100',$2,99,$3,$4,$5,$6,null,false,null) as result`,[s.client_reference_id,s.id,
      s.payment_intent.id,s.payment_intent.latest_charge.id,old,
      JSON.stringify([{id:r.id,kind:'refund',status:'succeeded',amount:r.amount}])]);
    assert.equal(stale.rows[0].result,'replayed');
    await preserve(s,r);
    await b.receive(...updated(r));
    await a.recover({includeSettled:true});
    await balance(75,4);
    assert.equal((await owner.query('select * from scanborn_payments.price_reductions')).rowCount,1);
    assert.equal((await owner.query('select * from scanborn_payments.adjustments')).rowCount,2);
    r.status='failed';
    await b.receive(...updated(r));
    await balance(75,4);
  });

  await check('refund classification requires owner privileges and verified evidence on the right order',async()=>{
    const s=await purchase(),other=await purchase(100,'bob');
    const success=refund(s,50),failure=refund(s,10,'failed');
    await a.receive(...updated(success));
    for (const db of [first,issuerA]) {
      await assert.rejects(preserve(s,success,db),{code:'42501'});
      await assert.rejects(db.query('select * from scanborn_payments.paid_sources'),{code:'42501'});
      await assert.rejects(db.query('delete from scanborn_payments.paid_spends'),{code:'42501'});
    }
    for (const [session,r] of [[s,{id:'re_fake'}],[s,failure],[other,success]])
      await assert.rejects(preserve(session,r),{code:'22023'});
    await verify(s,50);
    await balance(50,2);
    assert.equal((await owner.query('select * from scanborn_payments.price_reductions')).rowCount,0);
  });

  await check('a failed adjustment insert rolls back every change and the same notification can retry',async()=>{
    const s = await purchase(2600);
    refund(s,1999);
    const message = notify(s);
    await owner.query("alter table private.seeker_token_ledger add constraint block_adjustment check (kind <> 'payment_adjustment') not valid");
    try { await assert.rejects(a.receive(...message),{code:'23514'}); }
    finally { await owner.query('alter table private.seeker_token_ledger drop constraint block_adjustment'); }
    await verify(s,0);
    await balance(2600,1);
    await b.receive(...message);
    await a.receive(...message);
    await verify(s,2600);
    await balance(0,2);
  });
}
