// Read-only, in-process rehearsal for supabase/checks/stripe-readiness.sql.
// Return fixed codes only. A clear sample says nothing about provider uptime
// or whether this project is ready for sales.
const switches=['accepting_orders','current_policy','age_policy_current','kws_selected'];
const counts=[
  'unsafe_api_roles','current_approvals','outstanding','overdue','orphaned_outstanding',
  'orphaned_overdue','stale_unbound','recent_unbound','unsettled_links','overdue_links',
  'orphaned_links','requested','disputed_orders','shortfalls','payment_holds','risk_flags',
  'rapid_orders','high_value_orders','refund_waiting','refund_reviewing','receipts_pending',
  'receipts_sending','receipts_abandoned','receipts_review','receipts_accepted'
];
const ages=['oldest_request_minutes','oldest_open_refund_minutes','oldest_pending_receipt_minutes'];
const columns=['sampled_at_ms',...switches,...counts,...ages];
const count=value=>Number.isInteger(value) && value>=0 && value<=2147483647;
const age=(minutes,size)=>size===0 ? minutes===null : count(minutes);

function valid(r,time,last) {
  if (!r || typeof r!=='object' || Array.isArray(r) || Reflect.ownKeys(r).length!==columns.length ||
      !columns.every(k=>Object.hasOwn(r,k)) || !Number.isSafeInteger(time) || time<0 ||
      !Number.isFinite(r.sampled_at_ms) || r.sampled_at_ms<last ||
      time-r.sampled_at_ms>120000 || r.sampled_at_ms-time>5000) return false;
  return switches.every(k=>typeof r[k]==='boolean') && counts.every(k=>count(r[k])) &&
    r.overdue<=r.outstanding && r.orphaned_outstanding<=r.outstanding &&
    r.orphaned_overdue<=Math.min(r.orphaned_outstanding,r.overdue) &&
    r.unsettled_links<=r.outstanding && r.overdue_links<=Math.min(r.overdue,r.unsettled_links) &&
    r.orphaned_links<=Math.min(r.orphaned_outstanding,r.unsettled_links) &&
    r.requested<=r.outstanding-r.orphaned_outstanding && r.receipts_abandoned<=r.receipts_sending &&
    age(r.oldest_request_minutes,r.requested) &&
    age(r.oldest_open_refund_minutes,r.refund_waiting+r.refund_reviewing) &&
    age(r.oldest_pending_receipt_minutes,r.receipts_pending+r.receipts_sending);
}

function assess(r) {
  const alerts=[];
  if (r.accepting_orders) alerts.push('sales_enabled');
  if (r.unsafe_api_roles) alerts.push('unsafe_roles');
  if (!r.accepting_orders && r.unsettled_links) alerts.push('paused_links');
  if (r.overdue_links) alerts.push('overdue_links');
  if (r.orphaned_links) alerts.push('orphaned_links');
  const critical=alerts.length>0;

  // A payment already on hold needs review, not an attempt to expire its
  // checkout. Historical risk and spend counts likewise are not new incidents.
  if (!r.accepting_orders && r.recent_unbound) alerts.push('binding_pending');
  if (r.oldest_request_minutes>=5) alerts.push('request_delay');
  if (r.oldest_pending_receipt_minutes>=15) alerts.push('receipt_delay');
  if (r.receipts_abandoned) alerts.push('receipt_abandoned');
  if (r.receipts_review) alerts.push('receipt_review');
  if (r.oldest_open_refund_minutes>=24*60) alerts.push('refund_delay');
  if (r.payment_holds) alerts.push('payment_hold');
  if (r.shortfalls) alerts.push('token_shortfall');
  if (r.disputed_orders) alerts.push('dispute');
  return {state:critical?'critical':alerts.length?'warning':'clear',alerts};
}

export function createPaymentMonitor({read,now=Date.now,timeoutMs=5000}={}) {
  if (typeof read!=='function' || typeof now!=='function' ||
      !Number.isInteger(timeoutMs) || timeoutMs<1 || timeoutMs>10000)
    throw Error('Invalid monitor settings');

  let active=[],last=0,busy=false,pending=false;
  function update(state,alerts) {
    const opened=alerts.filter(code=>!active.includes(code));
    const cleared=active.filter(code=>!alerts.includes(code));
    active=[...alerts];
    return {state,alerts,opened,cleared};
  }
  function unknown() {
    return update('unknown',[...new Set([...active,'report_unavailable'])]);
  }

  async function tick() {
    if (busy) return {state:'busy',alerts:[...active],opened:[],cleared:[]};
    // A driver may ignore abort. Keep that read isolated until it settles.
    // The host must also bound connection acquisition and statement time.
    if (pending) return unknown();
    busy=true;
    const controller=new AbortController();
    let timer;
    try {
      const limit=new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Read timed out')),timeoutMs);
      });
      pending=true;
      const task=Promise.resolve().then(()=>read({signal:controller.signal})).finally(()=>{pending=false;});
      const row=await Promise.race([task,limit]);
      if (!valid(row,now(),last)) return unknown();
      const {state,alerts}=assess(row);
      last=row.sampled_at_ms;
      return update(state,alerts);
    } catch {
      controller.abort();
      return unknown();
    } finally {
      clearTimeout(timer);
      busy=false;
    }
  }

  return Object.freeze({tick});
}
