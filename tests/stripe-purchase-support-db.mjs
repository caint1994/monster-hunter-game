import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

export async function checkPurchaseSupport({check,owner,ids,rpc,wallet,open,pay,event,a,b,
                                            first,issuerA,refund,dispute,notify,enabled}) {
  const denied={code:'42501'};
  const rpcName='scanborn_request_refund';
  const id=s=>s.client_reference_id;
  const request=(order,reason,user='alice')=>rpc(user,rpcName,[ids[user],order,reason]);
  const receipt=async order=>(await rpc('alice','scanborn_purchase_history',[ids.alice,null,order])).orders[0];
  const triage=async(order,state)=>(await owner.query(
    'select scanborn_payments.advance_refund_request($1,$2) changed',[order,state])).rows[0].changed;
  const delivery=async(user='alice')=>{
    const s=pay(await open(user));
    assert.equal(await a.receive(...event(s)),'credited');
    return s;
  };

  await check('refund requests require a verified owner and cannot target test, foreign or unpaid orders',async()=>{
    const own=await delivery(), other=await delivery('bob');
    await assert.rejects(rpc('alice',rpcName,[ids.alice,id(own),'cancel'],'anon'),denied);
    await assert.rejects(rpc('bob',rpcName,[ids.alice,id(own),'cancel']),denied);
    for (const user of ['anonymous','unverified','banned','deleted'])
      await assert.rejects(request(id(own),'duplicate',user),denied);

    const sandbox=randomUUID(), sid='cs_test_'+sandbox.replaceAll('-','');
    await owner.query('select public.scanborn_test_order($1,$2,$3)',[ids.alice,sandbox,'st_550']);
    await owner.query('select public.scanborn_test_attach($1,$2,$3,$4)',[ids.alice,sandbox,'st_550',sid]);
    await owner.query('select public.scanborn_test_event($1,$2,$3,$4,$5)',[sandbox,'st_550',sid,'paid',499]);
    const unbound=await open('alice','st_550',false),pending=await open();
    for (const order of [null,randomUUID(),id(other),id(unbound),id(pending),sandbox])
      assert.equal(await request(order,'cancel'),null);
    for (const reason of [null,'','CANCEL','cancel ','private details','cancel\n','other'.repeat(500)])
      assert.equal(await request(id(own),reason),null);
    assert.equal((await owner.query('select * from scanborn_payments.refund_requests')).rowCount,0);
    assert.equal((await receipt(id(own))).refundRequest,undefined);
    assert.equal((await wallet()).balance,100);
  });

  await check('a refund request is private, retry-safe and independent of sales and current age approval',async()=>{
    const s=await delivery(), order=id(s);
    await enabled(false);
    await owner.query('update scanborn_payments.purchase_grants set revoked_at=clock_timestamp()');
    const ledger=async()=>(await owner.query(
      'select * from private.seeker_token_ledger where user_id=$1 order by version',[ids.alice])).rows;
    const before=await ledger(), initial=await receipt(order);
    const [queued,again]=await Promise.all([request(order,'unauthorised'),request(order,'unauthorised')]);
    assert.deepEqual(queued,{status:'requested',requestedAt:queued.requestedAt});
    assert.ok(Number.isFinite(Date.parse(queued.requestedAt)));
    assert.deepEqual(again,queued);
    assert.deepEqual(await request(order,'other'),queued);
    assert.deepEqual(await receipt(order),{...initial,refundRequest:queued});
    assert.equal(await request(order,'duplicate','bob'),null);
    assert.deepEqual(await rpc('bob','scanborn_purchase_history',[ids.bob,null,order]),{orders:[],next:null});
    assert.deepEqual((await owner.query('select order_id,reason from scanborn_payments.refund_requests')).rows,
      [{order_id:order,reason:'unauthorised'}]);
    assert.deepEqual(await ledger(),before);
    await assert.rejects(open(),denied);
  });

  await check('only an owner can triage or close a request and closure never refunds money or tokens',async()=>{
    const s=await delivery(), order=id(s);
    const queued=await request(order,'faulty');
    assert.equal(queued.status,'requested');
    const details=async()=>(await owner.query('select * from scanborn_payments.refund_requests')).rows[0];
    const perms=await owner.query(`select rolname from pg_roles
      where rolname in ('anon','authenticated','service_role','issuer_fixture','wallet_fixture') and (
        has_function_privilege(rolname,'scanborn_payments.refund_status(uuid)','execute') or
        has_function_privilege(rolname,'scanborn_payments.advance_refund_request(uuid,text)','execute') or
        has_table_privilege(rolname,'scanborn_payments.refund_requests','select,insert,update,delete,truncate'))`);
    assert.deepEqual(perms.rows,[]);
    for (const db of [first,issuerA]) {
      await assert.rejects(db.query('select scanborn_payments.refund_status($1)',[order]),denied);
      await assert.rejects(db.query("select scanborn_payments.advance_refund_request($1,'closed')",[order]),denied);
    }
    for (const state of ['closed','refund','requested',null]) assert.equal(await triage(order,state),false);
    assert.equal(await triage(randomUUID(),'reviewing'),false);
    for (const status of ['reviewing','closed']) {
      assert.equal(await triage(order,status),true);
      const record=await details();
      assert.equal(await triage(order,'reviewing'),false);
      assert.equal(await triage(order,status),false);
      assert.deepEqual(await request(order,'faulty'),{...queued,status});
      const row=await receipt(order);
      assert.deepEqual(row.refundRequest,{...queued,status});
      assert.deepEqual([row.refundedPence,row.status,row.removed],[0,'delivered',0]);
      assert.deepEqual(await details(),record);
    }
    assert.equal((await wallet()).balance,100);
    assert.deepEqual(s.payment_intent.latest_charge.amount_refunded,0);
  });

  await check('partial refunds allow intake, disputes and full refunds use private support, and existing cases persist',async()=>{
    const s=await delivery();
    refund(s,20);
    await a.receive(...notify(s));
    const queued=await request(id(s),'duplicate');
    assert.equal(queued.status,'requested');
    refund(s,79);
    await b.receive(...notify(s));
    assert.equal((await receipt(id(s))).status,'refunded');
    assert.deepEqual(await request(id(s),'duplicate'),queued);
    assert.deepEqual((await receipt(id(s))).refundRequest,queued);

    const done=await delivery();
    refund(done,99);
    await a.receive(...notify(done));
    assert.equal(await request(id(done),'cancel'),null);
    const held=await delivery();
    const d=dispute(held,50);
    await a.receive(...event(d,{type:'charge.dispute.created'}));
    assert.equal(await request(id(held),'other'),null);
    d.status='won';
    await b.receive(...event(d,{type:'charge.dispute.closed'}));
    assert.equal((await request(id(held),'cancel')).status,'requested');
    const lost=await delivery();
    await a.receive(...event(dispute(lost,99,'lost'),{type:'charge.dispute.closed'}));
    assert.equal(await request(id(lost),'cancel'),null);
    assert.equal((await request(id(await delivery()),'other')).status,'requested');
    assert.equal((await owner.query('select * from scanborn_payments.refund_requests')).rowCount,3);
  });
}
