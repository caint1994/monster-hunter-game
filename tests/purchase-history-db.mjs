import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {checkPurchaseSupport} from './stripe-purchase-support-db.mjs';

export async function checkPurchaseHistory(context) {
  const {check,owner,ids,rpc,wallet,open,pay,event,a,b,refund,dispute,notify,enabled,sessions}=context;
  await checkPurchaseSupport(context);
  const history = 'scanborn_purchase_history', request = 'scanborn_request_payment_check';
  const empty = {orders:[],next:null};
  const list = (...args) => rpc('alice',history,[ids.alice,...args]);
  const queue = id => rpc('alice',request,[ids.alice,id]);
  const id = s => s.client_reference_id;
  async function receipt(s) {
    const page = await list(null,id(s));
    assert.equal(page.orders.length,1);
    const row = page.orders[0];
    assert.deepEqual(page,{orders:[{
      orderId:id(s),pack:s.metadata.pack_id,pence:s.amount_total,createdAt:row.createdAt,
      creditedAt:row.creditedAt,status:row.status,removed:row.removed,review:row.review,
      ...(row.creditedAt ? {confirmation:row.confirmation} : {}),
      refundedPence:row.refundedPence,requested:row.requested
    }],next:null});
    assert.ok(Number.isFinite(Date.parse(row.createdAt)));
    if (row.status==='pending') assert.equal(row.creditedAt,null);
    else {
      assert.ok(Number.isFinite(Date.parse(row.creditedAt)));
      assert.ok(row.confirmation.includes(id(s)));
    }
    return row;
  }

  await check('only the active account can see or queue its own bound orders',async()=>{
    const own = await open(), other = await open('bob'), unbound = await open('alice','st_550',false);
    for (const name of [history,request]) {
      const args = user => [ids[user],...(name===history?[]:[id(own)])];
      await assert.rejects(rpc('alice',name,args('alice'),'anon'),{code:'42501'});
      await assert.rejects(rpc('bob',name,args('alice')),{code:'42501'});
      for (const user of ['anonymous','unverified','banned','deleted'])
        await assert.rejects(rpc(user,name,args(user)),{code:'42501'});
    }
    const test = randomUUID(), sid = 'cs_test_'+test.replaceAll('-','');
    await owner.query('select public.scanborn_test_order($1,$2,$3)',[ids.alice,test,'st_550']);
    await owner.query('select public.scanborn_test_attach($1,$2,$3,$4)',[ids.alice,test,'st_550',sid]);
    await owner.query('select public.scanborn_test_event($1,$2,$3,$4,$5)',[test,'st_550',sid,'paid',499]);
    for (const key of [id(other),id(unbound),test,randomUUID()]) {
      assert.deepEqual(await list(null,key),empty);
      assert.deepEqual(await list(key),empty);
      assert.equal(await queue(key),false);
    }
    assert.equal(await queue(null),false);
    const row = await receipt(own);
    assert.deepEqual([row.status,row.requested,row.removed,row.review,row.refundedPence],['pending',false,0,0,0]);
    assert.deepEqual(await list(),{orders:[row],next:null});
    assert.equal((await wallet()).balance,0);
  });

  await check('receipt pages use exclusive owner cursors with stable ordering across time ties and inserts',async()=>{
    const tied = [];
    for (let i=0;i<12;i++) tied.push(id(await open()));
    await owner.query("update scanborn_payments.orders set created_at=now()-interval '1 minute'");
    const latest = await open();
    const expected = [id(latest),...tied.sort().reverse()];
    const first = await list();
    assert.deepEqual(first.orders.map(o=>o.orderId),expected.slice(0,10));
    assert.equal(first.next,expected[9]);
    await open();
    const second = await list(first.next);
    assert.deepEqual(second.orders.map(o=>o.orderId),expected.slice(10));
    assert.equal(second.next,null);
    assert.deepEqual(await list(first.next,id(latest)),empty);
    assert.deepEqual(await list(expected.at(-1)),empty);
  });

  await check('a check request never credits ST and only the requested payment recovers during a sales pause',async()=>{
    const s = await open('alice','st_1200'), unrelated = pay(await open());
    await enabled(false);
    assert.deepEqual(await Promise.all([queue(id(s)),queue(id(s))]),[true,true]);
    const stamp = async()=> (await owner.query(
      'select requested_at::text from scanborn_payments.orders where order_id=$1',[id(s)])).rows[0].requested_at;
    const first = await stamp();
    assert.equal(await queue(id(s)),true);
    assert.equal(await stamp(),first);
    const response = status => ({results:[{orderId:id(s),status}],next:null});
    assert.equal((await receipt(s)).requested,true);
    assert.deepEqual(await a.recoverRequested(),response('unpaid'));
    pay(s);
    sessions.delete(s.id);
    assert.deepEqual(await b.recoverRequested(),response('error'));
    assert.equal((await wallet()).balance,0);
    sessions.set(s.id,s);
    assert.deepEqual(await a.recoverRequested(),response('credited'));
    assert.equal(await b.receive(...event(s)),'replayed');
    assert.equal(await queue(id(s)),false);
    assert.deepEqual(await b.recoverRequested(),{results:[],next:null});
    const delivered = await receipt(s);
    assert.deepEqual([delivered.status,delivered.requested],['delivered',false]);
    assert.equal((await receipt(unrelated)).status,'pending');
    assert.equal((await wallet()).balance,1200);
    await assert.rejects(open(),{code:'42501'});
  });

  await check('receipts show cumulative successful refunds and distinguish holds, wins and losses',async()=>{
    const s = pay(await open('alice','st_1200'));
    await a.receive(...event(s));
    async function expect(status,removed,pence) {
      const row = await receipt(s);
      assert.deepEqual([row.status,row.removed,row.refundedPence,row.review],[status,removed,pence,0]);
    }
    refund(s,20,'failed');
    refund(s,3);
    refund(s,3);
    await a.receive(...notify(s));
    await expect('partial',7,6);
    const d = dispute(s,993);
    await a.receive(...event(d,{type:'charge.dispute.created'}));
    await expect('held',1200,6);
    d.status='won';
    await b.receive(...event(d,{type:'charge.dispute.closed'}));
    await expect('partial',7,6);
    refund(s,993);
    await a.receive(...notify(s));
    await expect('refunded',1200,999);
    const next = pay(await open());
    await a.receive(...event(next));
    await b.receive(...event(dispute(next,99,'lost'),{type:'charge.dispute.closed'}));
    assert.equal((await receipt(next)).status,'lost');
  });

  await check('a spent purchase reports the exact review shortfall without exposing payment details',async()=>{
    const s = pay(await open());
    await a.receive(...event(s));
    const spend = await rpc('alice','scanborn_upgrade_bundle',[ids.alice,'rare3','{}',randomUUID(),1,7]);
    assert.equal(spend.status,'spent');
    refund(s,99);
    await a.receive(...notify(s));
    const row = await receipt(s);
    assert.deepEqual([row.status,row.removed,row.review,row.refundedPence],['review',75,25,99]);
    const {confirmation,...summary}=row;
    assert.match(confirmation,/ORDER CONFIRMATION/);
    assert.deepEqual(await list(),{orders:[summary],next:null});
    assert.equal(await queue(id(s)),false);
    assert.equal((await wallet()).balance,0);
  });
}
