import assert from 'node:assert/strict';
import {createPaymentMonitor} from '../supabase/functions/_shared/payment-monitor.mjs';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';

const denied = {code:'42501'};
const invalid = {code:'22023'};
const reportSql = await readFile(new URL('../supabase/checks/stripe-readiness.sql',import.meta.url),'utf8');

export async function checkControls({check,owner,ids,a,b,first,issuerA,rpc,wallet,open,pay,event,
                                      refund,notify,dispute,enabled}) {
  const report = async () => (await owner.query(reportSql)).rows[0];
  const retry = s => a.reserve(ids.alice,s.client_reference_id,s.metadata.pack_id);
  const bind = s => a.bind(ids.alice,s.client_reference_id,s.id);
  const observe = s => b.receive(...event(s,{type:'checkout.session.expired'}));
  const lookup = async s => (await rpc('alice','scanborn_purchase_history',
    [ids.alice,null,s.client_reference_id])).orders[0];
  const queue = s => rpc('alice','scanborn_request_payment_check',[ids.alice,s.client_reference_id]);
  const grant = async fields => owner.query('update scanborn_payments.purchase_grants set '+fields+
    ' where user_id=$1',[ids.alice]);

  await check('the issuer and verifier have separate privileges and cannot approve buyers or credit directly',async()=>{
    const allowed = async role => (await owner.query(`select proname from pg_proc
      where pronamespace='scanborn_payments'::regnamespace
      and has_function_privilege($1::name,oid,'execute') order by proname`,[role])).rows.map(r=>r.proname);
    assert.deepEqual(await allowed('issuer_fixture'),['bind_session','checkout_view','reserve']);
    assert.deepEqual(await allowed('wallet_fixture'),['mark_expired','order_state','reconcile_checked','recovery_page','requested_page']);
    for (const db of [first,issuerA]) {
      await assert.rejects(db.query('update scanborn_payments.purchase_grants set revoked_at=null'),denied);
      await assert.rejects(db.query('update scanborn_payments.settings set accept_orders=true'),denied);
      await assert.rejects(db.query("select private.scanborn_credit_seeker_pack($1,'st_100','x')",[ids.alice]),denied);
    }
    await assert.rejects(first.query("select scanborn_payments.reserve($1,$2,'st_100')",[ids.alice,randomUUID()]),denied);
    await assert.rejects(issuerA.query('select * from scanborn_payments.recovery_page(null,10,true)'),denied);
    assert.equal((await owner.query("select to_regprocedure('scanborn_payments.bind_session(uuid,uuid,text,text,integer)') old")).rows[0].old,null);
  });

  await check('switch alone, missing reviews, expired reviews and infinite timestamps cannot authorise an order',async()=>{
    await owner.query('update scanborn_payments.settings set reviewed_until=null');
    await assert.rejects(open(),denied);
    await assert.rejects(owner.query("update scanborn_payments.settings set reviewed_until='infinity'"),{code:'23514'});
    await assert.rejects(grant("adult_verified_until='infinity'"),{code:'23514'});
    await assert.rejects(grant('daily_pence=0'),{code:'23514'});
    await owner.query("update scanborn_payments.settings set reviewed_until=clock_timestamp()-interval '1 second'");
    await assert.rejects(open(),denied);
    assert.equal((await report()).current_policy,false);
    assert.equal((await owner.query('select count(*)::int n from scanborn_payments.orders')).rows[0].n,0);
  });

  await check('email, developer status, sandbox membership and editable profile fields confer no approval',async()=>{
    await owner.query('delete from scanborn_payments.purchase_grants');
    await owner.query(`update auth.users set raw_user_meta_data='{"is_adult":true,"purchase_approved":true}' where id=$1`,[ids.alice]);
    await owner.query("select public.scanborn_test_order($1,$2,'st_100')",[ids.alice,randomUUID()]);
    for (const who of ['alice','bob','developer']) await assert.rejects(open(who),denied);
    assert.equal((await report()).current_approvals,0);
    assert.equal((await wallet()).balance,0);
    await owner.query("update auth.users set raw_user_meta_data='{}' where id=$1",[ids.alice]);
  });

  await check('an expiring or revoked approval blocks binding, reservation retries and reissuing links',async()=>{
    const bound=await open(), unbound=await open('alice','st_100',false);
    await grant("adult_verified_until=now()+interval '5 minutes'");
    await assert.rejects(bind(unbound),denied);
    await assert.rejects(retry(bound),denied);
    for (const policy of ["adult_verified_until=now()-interval '1 day'",
        "adult_verified_until=now()+interval '2 days',revoked_at=clock_timestamp()"]) {
      await grant(policy);
      await assert.rejects(open(),denied);
      for (const s of [bound,unbound]) {
        await assert.rejects(retry(s),denied);
        await assert.rejects(bind(s),denied);
      }
    }
    assert.equal((await lookup(bound)).status,'pending');
    assert.equal((await wallet()).balance,0);
  });

  await check('previously bound paid orders settle and reverse after approval is withdrawn and sales close',async()=>{
    const s=await open();
    await grant('revoked_at=clock_timestamp()');
    await enabled(false);
    assert.ok(await queue(s));
    pay(s);
    assert.equal((await a.recoverRequested()).results[0].status,'credited');
    assert.equal(await b.receive(...event(s)),'replayed');
    assert.equal((await wallet()).balance,100);
    refund(s,99);
    assert.equal(await a.receive(...notify(s)),'adjusted');
    assert.equal((await wallet()).balance,0);
    assert.equal((await lookup(s)).status,'refunded');
  });

  await check('binding enforces card-only, non-recoverable sessions with short immutable deadlines',async()=>{
    const s=await open('alice','st_100',false), clean={...s};
    for (const bad of [
      {payment_method_options:null},{payment_method_options:{card:{request_three_d_secure:'never'}}},
      {created:undefined},{expires_at:null},{expires_at:s.created+3601},{expires_at:s.created+1799},
      {created:s.created-4000,expires_at:s.created-400},{after_expiration:{recovery:{enabled:true}}},
      {recovered_from:s.id},{payment_method_types:[]},{payment_method_types:['card','paypal']},
      {allowed_payment_method_types:['card','link']}
    ]) {
      Object.assign(s,clean,bad);
      await assert.rejects(bind(s),/Unverified wallet payment/);
      delete s.allowed_payment_method_types;
    }
    Object.assign(s,clean);
    assert.equal((await retry(s)).sessionId,null);
    await bind(s);
    s.expires_at++;
    await assert.rejects(bind(s),invalid);
    assert.equal((await retry(s)).sessionId,s.id);
  });

  await check('only a matching expired unpaid session frees the allowance and closes the receipt once',async()=>{
    await grant('daily_pence=99');
    const s=await open();
    assert.equal(await queue(s),true);
    await owner.query("update scanborn_payments.orders set session_expires_at=now()-interval '1 hour'");
    assert.equal((await report()).overdue,1);
    assert.equal((await owner.query('select * from scanborn_payments.receipt_routes')).rowCount,1);
    await assert.rejects(open(),denied);
    await assert.rejects(retry(s),denied);
    assert.equal(await observe({...s,status:'expired'}),'unpaid');
    s.status='complete';
    assert.equal(await observe(s),'unpaid');
    await assert.rejects(open(),denied);
    s.status='expired';
    s.amount_total++;
    await assert.rejects(observe(s),invalid);
    s.amount_total--;
    s.payment_intent={status:'processing'};
    await assert.rejects(observe(s),/Unverified/);
    s.payment_intent=null;
    await assert.rejects(open(),denied);
    await enabled(false);
    assert.deepEqual(await Promise.all([observe(s),a.reconcile(s.id)]),['expired','expired']);
    assert.equal((await owner.query('select * from scanborn_payments.receipt_routes')).rowCount,0);
    assert.deepEqual(await a.recoverRequested(),{results:[],next:null});
    assert.deepEqual(await b.recover({includeSettled:true}),{results:[],next:null});
    assert.equal(await queue(s),false);
    const old=await lookup(s);
    assert.deepEqual([old.status,old.requested,old.creditedAt],['expired',false,null]);
    assert.equal((await wallet()).balance,0);
    await enabled(true);
    await assert.rejects(retry(s),denied);
    await open();
  });

  await check('a cancelled intent must match the expiring session with no charge or received money',async()=>{
    const s=await open();
    s.status='expired';
    const intent={object:'payment_intent',id:'pi_fixture',currency:'gbp',amount:99,amount_received:0,
      status:'canceled',livemode:true,latest_charge:null,metadata:s.metadata};
    for (const override of [{currency:'usd'},{amount:98},{amount_received:1},{id:'other'},
      {metadata:{}},{livemode:false},{latest_charge:{paid:true}},{status:'processing'}]) {
      s.payment_intent={...intent,...override};
      await assert.rejects(observe(s),/Unverified/);
      assert.equal((await lookup(s)).status,'pending');
    }
    s.payment_intent=intent;
    assert.equal(await observe(s),'expired');
    assert.equal((await lookup(s)).status,'expired');
  });

  await check('a stale expired observation cannot release a delivered order or spend the allowance twice',async()=>{
    await grant('daily_pence=99');
    const s=pay(await open());
    assert.equal(await a.reconcile(s.id),'credited');
    const result=await first.query('select scanborn_payments.mark_expired($1,$2,$3,$4,0) as status',
      [s.client_reference_id,'st_100',s.id,99]);
    assert.equal(result.rows[0].status,'replayed');
    assert.equal((await lookup(s)).status,'delivered');
    await assert.rejects(open(),denied);
  });

  await check('report separates stranded orders, actionable requests and unresolved disputes with sales paused',async()=>{
    const orphan=await open(),requested=await open(),stale=await open('bob','st_550',false);
    await queue(orphan);
    await queue(requested);
    const paid=pay(await open('bob','st_550'));
    await enabled(false);
    assert.equal(await a.reconcile(paid.id),'credited');
    const claim=dispute(paid,99);
    await a.reconcile(paid.id);
    await owner.query("update scanborn_payments.orders set requested_at=now()-interval '11 minutes' where requested_at is not null");
    await owner.query("update scanborn_payments.orders set user_id=null,session_expires_at=now()-interval '1 minute' where session_id=$1",[orphan.id]);
    await owner.query("update scanborn_payments.orders set created_at=now()-interval '12 minutes' where order_id=$1",[stale.client_reference_id]);
    const r=await report();
    assert.deepEqual([r.accepting_orders,r.outstanding,r.overdue,r.orphaned_outstanding,r.orphaned_overdue,
      r.stale_unbound,r.requested,r.oldest_request_minutes,r.disputed_orders],[false,2,1,1,1,1,1,11,1]);
    assert.deepEqual([r.unsettled_links,r.overdue_links,r.orphaned_links,r.recent_unbound],[2,1,1,1]);
    const monitor=createPaymentMonitor({read:report});
    const sample=await monitor.tick();
    assert.deepEqual(sample.opened,['paused_links','overdue_links','orphaned_links','binding_pending','request_delay','dispute']);
    assert.equal(sample.state,'critical');
    assert.deepEqual((await monitor.tick()).opened,[]);
    assert.deepEqual((await a.recoverRequested()).results,[{orderId:requested.client_reference_id,status:'unpaid'}]);
    claim.status='won';
    await a.reconcile(paid.id);
    assert.equal((await report()).disputed_orders,0);
    assert.equal((await wallet('bob')).balance,550);
  });

  await check('monitor retains warnings through lost visibility and clears them only on fresh evidence',async()=>{
    const monitor=createPaymentMonitor({read:report});
    assert.deepEqual((await monitor.tick()).opened,['sales_enabled']);
    await owner.query('begin');
    try {
      await owner.query('delete from scanborn_payments.settings');
      assert.equal(await report(),undefined);
      const missing=await monitor.tick();
      assert.equal(missing.state,'unknown');
      assert.deepEqual(missing.alerts,['sales_enabled','report_unavailable']);
      assert.deepEqual(missing.cleared,[]);
    } finally {await owner.query('rollback');}
    await enabled(false);
    const recovered=await monitor.tick();
    assert.equal(recovered.state,'clear');
    assert.deepEqual(recovered.cleared,['sales_enabled','report_unavailable']);
  });

  await check('readiness report is aggregate-only, read-only and flags privilege or queue problems',async()=>{
    await enabled(false);
    await owner.query('begin read only');
    try {
      const {sampled_at_ms,...row}=await report();
      assert.ok(Number.isSafeInteger(sampled_at_ms));
      assert.deepEqual(row,{accepting_orders:false,current_policy:true,unsafe_api_roles:0,
        unsettled_links:0,overdue_links:0,orphaned_links:0,recent_unbound:0,
        age_policy_current:true,kws_selected:false,current_approvals:2,outstanding:0,overdue:0,
        orphaned_outstanding:0,orphaned_overdue:0,stale_unbound:0,requested:0,
        oldest_request_minutes:null,disputed_orders:0,shortfalls:0,
        refund_waiting:0,refund_reviewing:0,oldest_open_refund_minutes:null,
        receipts_pending:0,receipts_sending:0,receipts_abandoned:0,receipts_review:0,
        receipts_accepted:0,oldest_pending_receipt_minutes:null,
        payment_holds:0,risk_flags:0,rapid_orders:0,high_value_orders:0});
    } finally { await owner.query('rollback'); }
    await owner.query('begin');
    try {
      await owner.query('update scanborn_payments.settings set kws_id_only=true');
      assert.equal((await report()).current_approvals,0);
      await owner.query('update scanborn_payments.settings set kws_id_only=false');
      assert.equal((await report()).current_approvals,0);
      await owner.query('grant select on scanborn_payments.settings to authenticated');
      assert.equal((await report()).unsafe_api_roles,1);
      await owner.query('grant select(reviewed_until) on scanborn_payments.settings to anon');
      assert.equal((await report()).unsafe_api_roles,2);
    } finally { await owner.query('rollback'); }
    await enabled(true);
    const s=await open();
    await queue(s);
    const current=await report();
    assert.deepEqual([current.outstanding,current.requested,current.accepting_orders],[1,1,true]);
    pay(s).payment_intent.latest_charge.outcome.risk_level='highest';
    assert.equal(await a.reconcile(s.id),'review');
    for (let i=0;i<4;i++) await a.reconcile(pay(await open('bob','st_7000')).id);
    const paid=(await rpc('bob','scanborn_purchase_history',[ids.bob])).orders[0];
    await rpc('bob','scanborn_request_refund',[ids.bob,paid.orderId,'other']);
    assert.equal((await report()).refund_waiting,1);
    await owner.query("select scanborn_payments.advance_refund_request($1,'reviewing')",[paid.orderId]);
    await owner.query("update scanborn_payments.refund_requests set requested_at=now()-interval '65 minutes'");
    await enabled(false);
    const monitored=await report();
    assert.equal(monitored.outstanding,1);
    assert.equal(monitored.unsettled_links,0);
    assert.deepEqual((await createPaymentMonitor({read:report}).tick()).alerts,['payment_hold']);
    assert.deepEqual([monitored.receipts_pending,monitored.receipts_sending,monitored.receipts_review,
      monitored.oldest_pending_receipt_minutes],[5,0,0,0]);
    assert.deepEqual([monitored.refund_waiting,monitored.refund_reviewing,monitored.oldest_open_refund_minutes],[0,1,65]);
    await owner.query("select scanborn_payments.advance_refund_request($1,'closed')",[paid.orderId]);
    assert.equal((await report()).oldest_open_refund_minutes,null);
    assert.deepEqual([monitored.risk_flags,monitored.payment_holds,monitored.rapid_orders,monitored.high_value_orders],
      [1,1,1,2]);
  });
}
