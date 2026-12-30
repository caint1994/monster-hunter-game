// Private operator rehearsal. No endpoint, timer, credentials or way to open
// checkout. The caller supplies two dedicated autocommit clients on one primary.
import {pauseAndExpire} from '../scanborn-checkout/service.mjs';

const empty=()=>({cancelled:0,paid:0,closing:0,pending:0,failed:0,error:0});
const finalCheck=`select accept_orders,
  exists(select 1 from scanborn_payments.orders where session_id is not null
    and credited_at is null and expired_at is null and observed_payment is null) as unsettled,
  exists(select 1 from scanborn_payments.orders where session_id is null
    and created_at>statement_timestamp()-interval '45 minutes') as binding
  from scanborn_payments.settings where singleton`;

// A tick processes at most 25 links. Keep the cursor private. Complete the
// sweep past errors before starting a retry, so one link cannot starve others.
export function createPaymentShutdown({db,observer,stripe}={}) {
  let after=null,counts=empty(),busy=false;
  function finish(state) {
    const result={state,counts};
    after=null;
    counts=empty();
    return result;
  }
  async function tick() {
    if (busy) return {state:'busy',counts:empty()};
    busy=true;
    try {
      const page=await pauseAndExpire({db,observer,stripe,after});
      for (const {status} of page.results) {
        if (!Object.hasOwn(counts,status)) return finish('unknown');
        counts[status]++;
      }
      // A switch change or lost visibility during provider calls invalidates
      // this sweep. A new tick always starts by reasserting the stop.
      const {rows}=await observer.query(finalCheck);
      if (rows.length!==1 || rows[0].accept_orders!==false ||
          typeof rows[0].unsettled!=='boolean' || typeof rows[0].binding!=='boolean')
        return finish('unknown');
      if (page.next!==null) {
        after=page.next;
        return {state:'more',counts:{...counts}};
      }
      if (counts.error || counts.pending || counts.failed) return finish('retry');
      // Only a fresh empty sweep with a separate empty read can finish.
      // Observing a payment or an expiry here never settles it in the wallet.
      if (after!==null || page.results.length || rows[0].unsettled || rows[0].binding)
        return finish('verify');
      return finish('paused');
    } catch {
      return finish('unknown');
    } finally { busy=false; }
  }
  return Object.freeze({tick});
}
