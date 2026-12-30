import assert from 'node:assert/strict';
import test from 'node:test';
import {createPaymentMonitor} from '../supabase/functions/_shared/payment-monitor.mjs';

const time=1800000000000;
const sample=(values={})=>({
  sampled_at_ms:time, accepting_orders:false,current_policy:false,age_policy_current:false,kws_selected:false,
  unsafe_api_roles:0,current_approvals:0,outstanding:0,overdue:0,orphaned_outstanding:0,orphaned_overdue:0,
  recent_unbound:0,stale_unbound:0,unsettled_links:0,overdue_links:0,orphaned_links:0,
  requested:0,oldest_request_minutes:null,disputed_orders:0,shortfalls:0,payment_holds:0,
  risk_flags:0,rapid_orders:0,high_value_orders:0,refund_waiting:0,refund_reviewing:0,
  oldest_open_refund_minutes:null,receipts_pending:0,receipts_sending:0,receipts_abandoned:0,
  receipts_review:0,receipts_accepted:0,oldest_pending_receipt_minutes:null,...values
});
const monitor=(read,timeoutMs)=>createPaymentMonitor({read,now:()=>time,timeoutMs});
const status=(state,alerts=[],opened=alerts,cleared=[])=>({state,alerts,opened,cleared});
const unknown=status('unknown',['report_unavailable']);

test('the local monitor is inert and reads only when requested with a bounded timeout',async()=>{
  let calls=0;
  const read=async()=>{calls++;return Object.freeze(sample());};
  for (const timeoutMs of [null,-1,0,0.2,10001,'5']) assert.throws(()=>monitor(read,timeoutMs));
  assert.throws(()=>createPaymentMonitor({read,now:null}));
  assert.throws(()=>createPaymentMonitor());
  const instance=monitor(read);
  assert.deepEqual(Object.keys(instance),['tick']);
  assert.equal(calls,0);
  assert.deepEqual(await instance.tick(),status('clear'));
  assert.equal(calls,1);
});

test('closed sales with expired policies and historical totals remain quiet',async()=>{
  const row=sample({risk_flags:300,rapid_orders:50,high_value_orders:50,receipts_accepted:100,stale_unbound:7});
  assert.deepEqual(await monitor(()=>row).tick(),status('clear'));
  row.accepting_orders=true;
  assert.deepEqual(await monitor(()=>row).tick(),status('critical',['sales_enabled']));
  row.current_policy=row.age_policy_current=row.kws_selected=true;
  assert.deepEqual(await monitor(()=>row).tick(),status('critical',['sales_enabled']));
});

test('a pause with open orders needs action and a held capture stays separate',async()=>{
  const row=sample({unsafe_api_roles:1,outstanding:2,unsettled_links:1,overdue:2,orphaned_outstanding:1,
    orphaned_overdue:1,overdue_links:1,orphaned_links:1,payment_holds:1});
  const {tick}=monitor(()=>row);
  const critical=['unsafe_roles','paused_links','overdue_links','orphaned_links'];
  const first=await tick();
  assert.deepEqual(first,status('critical',[...critical,'payment_hold']));
  first.alerts.push('forged');
  assert.deepEqual(await tick(),status('critical',[...critical,'payment_hold'],[]));
  Object.assign(row,sample({outstanding:1,overdue:1,payment_holds:1}));
  assert.deepEqual(await tick(),status('warning',['payment_hold'],[],critical));
  Object.assign(row,sample());
  assert.deepEqual(await tick(),status('clear',[],[],['payment_hold']));
  assert.deepEqual(await tick(),status('clear'));
});

test('overdue requests, mail and refund cases alert at exact age thresholds',async()=>{
  const row=sample({requested:1,outstanding:1,payment_holds:1,oldest_request_minutes:4,
    receipts_pending:1,oldest_pending_receipt_minutes:14,refund_reviewing:1,oldest_open_refund_minutes:1439});
  const {tick}=monitor(()=>row);
  assert.deepEqual(await tick(),status('warning',['payment_hold']));
  Object.assign(row,{oldest_request_minutes:5,oldest_pending_receipt_minutes:15,
    oldest_open_refund_minutes:1440});
  const delayed=['request_delay','receipt_delay','refund_delay'];
  assert.deepEqual(await tick(),status('warning',[...delayed,'payment_hold'],delayed));
  Object.assign(row,sample({receipts_sending:2,receipts_abandoned:1,oldest_pending_receipt_minutes:2,
    receipts_review:1,recent_unbound:1,shortfalls:1,disputed_orders:2}));
  const warnings=['binding_pending','receipt_abandoned','receipt_review','token_shortfall','dispute'];
  assert.deepEqual(await tick(),status('warning',warnings,warnings,[...delayed,'payment_hold']));
  row.accepting_orders=true;
  assert.deepEqual(await tick(),status('critical',['sales_enabled',...warnings.slice(1)],['sales_enabled'],['binding_pending']));
});

test('stale, future and regressing reports never clear an existing incident',async()=>{
  const row=sample({sampled_at_ms:time-120000,unsafe_api_roles:1});
  const {tick}=monitor(()=>row);
  assert.deepEqual(await tick(),status('critical',['unsafe_roles']));
  Object.assign(row,sample({sampled_at_ms:time-120001}));
  const retained=['unsafe_roles','report_unavailable'];
  assert.deepEqual(await tick(),status('unknown',retained,['report_unavailable']));
  row.sampled_at_ms=time+5001;
  assert.deepEqual(await tick(),status('unknown',retained,[]));
  row.sampled_at_ms=time+5000;
  assert.deepEqual(await tick(),status('clear',[],[],retained));
  row.sampled_at_ms=time+4999.99;
  assert.deepEqual(await tick(),unknown);
  assert.deepEqual(await monitor(()=>sample({sampled_at_ms:time-0.125})).tick(),status('clear'));
  for (const now of [()=>NaN,()=>-1,()=>{throw Error('private');}])
    assert.deepEqual(await createPaymentMonitor({read:()=>sample(),now}).tick(),unknown);
});

test('malformed, inconsistent or sensitive rows and raw errors yield only fixed codes',async()=>{
  const missing=sample();
  delete missing.overdue_links;
  for (const invalid of [
    null,undefined,[],{rows:[sample()]},missing,sample({raw:'private@scanborn.invalid'}),
    sample({sampled_at_ms:Infinity}),sample({sampled_at_ms:String(time)}),
    sample({accepting_orders:'false'}),sample({orphaned_links:-1}),sample({overdue_links:0.5}),
    sample({oldest_request_minutes:0}),sample({receipts_pending:1}),sample({receipts_abandoned:1}),
    sample({refund_waiting:1,oldest_open_refund_minutes:-1}),sample({unsettled_links:1}),
    sample({orphaned_overdue:1}),sample({outstanding:1,overdue_links:1}),
    sample({outstanding:1,orphaned_outstanding:1,requested:1,oldest_request_minutes:0})
  ]) assert.deepEqual(await monitor(()=>invalid).tick(),unknown);
  let failure=false;
  const {tick}=monitor(async()=>{
    if (failure) throw Error('db connection private@scanborn.invalid');
    return sample({accepting_orders:true});
  });
  await tick();
  failure=true;
  const active=['sales_enabled','report_unavailable'];
  assert.deepEqual(await tick(),status('unknown',active,['report_unavailable']));
  assert.deepEqual(await tick(),status('unknown',active,[]));
  failure=false;
  assert.deepEqual(await tick(),status('critical',['sales_enabled'],[],['report_unavailable']));
});

test('timeout aborts the adapter, ignores late results and never overlaps a hung read',async()=>{
  const late=Promise.withResolvers();
  let signal,calls=0;
  const {tick}=monitor(options=>{
    signal=options.signal;
    return ++calls===1 ? late.promise : sample();
  },10);
  const first=tick();
  assert.deepEqual(await tick(),status('busy'));
  assert.deepEqual(await first,unknown);
  assert.equal(signal.aborted,true);
  assert.deepEqual(await tick(),status('unknown',['report_unavailable'],[]));
  assert.equal(calls,1);
  late.resolve(sample({unsafe_api_roles:2}));
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(await tick(),status('clear',[],[],['report_unavailable']));
  assert.equal(calls,2);
});
