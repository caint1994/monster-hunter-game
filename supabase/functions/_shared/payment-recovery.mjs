// In-process rehearsal only. No entry point, timer, secrets, network client or
// issuer. Call tick() on a single long-lived instance with the private verifier.
// Cursors never leave the worker. Restarting begins fresh idempotent sweeps.
const minute=60000;
const outcomes=new Set(['credited','replayed','unpaid','expired','review','refunded','adjusted','error']);
const uuid=/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;

function summarize(page,after,limit) {
  if (!Array.isArray(page?.results) || page.results.length>limit) throw Error('Invalid recovery page');
  const counts={};
  let last=after;
  for (const {orderId,status} of page.results) {
    if (typeof orderId!=='string' || !uuid.test(orderId) || (last!==null && orderId<=last) ||
        !outcomes.has(status)) throw Error('Invalid recovery entry');
    counts[status]=(counts[status]??0)+1;
    last=orderId;
  }
  if (page.next!==null && (page.results.length!==limit || page.next!==last))
    throw Error('Invalid recovery cursor');
  return counts;
}

export function createPaymentRecovery({bridge,limit=10,now=Date.now}={}) {
  if (typeof bridge?.recoverRequested!=='function' || typeof bridge?.recover!=='function' ||
      !Number.isInteger(limit) || limit<1 || limit>25 || typeof now!=='function')
    throw Error('Invalid recovery configuration');

  // The oldest due queue gets one bounded page. A backlog or a failed query
  // cannot monopolise the worker. The audit includes previously settled orders.
  const queue=(name,period,read)=>({name,period,read,after:null,due:0,errors:0,delay:minute});
  const queues=[
    queue('requested',minute,options=>bridge.recoverRequested(options)),
    queue('pending',5*minute,options=>bridge.recover(options)),
    queue('audit',24*60*minute,options=>bridge.recover({...options,includeSettled:true}))
  ];
  let busy=false;
  const retry=q=>{
    q.due=now()+q.delay;
    q.delay=Math.min(15*minute,q.delay*2);
  };

  async function tick() {
    if (busy) return {state:'busy'};
    const q=queues.reduce((first,item)=>item.due<first.due?item:first);
    const time=now();
    if (!Number.isSafeInteger(time) || time<0) throw Error('Invalid recovery clock');
    if (q.due>time) return {state:'idle',waitMs:q.due-time};
    busy=true;
    try {
      const page=await q.read({after:q.after,limit});
      const counts=summarize(page,q.after,limit);
      q.after=page.next;
      q.delay=minute;
      q.errors+=counts.error??0;
      if (q.after!==null) {
        // Continue past failed orders. A single bad order must not trigger
        // repeated full-history audits or delay other buyers' checks.
        q.due=now()+5000;
        return {queue:q.name,state:'more',counts};
      }
      q.due=now()+q.period;
      const errors=q.errors;
      q.errors=0;
      if (errors) return {queue:q.name,state:'incomplete',counts,errors};
      return {queue:q.name,state:'complete',counts};
    } catch {
      // A page failure retains the previous cursor. Never include raw errors,
      // lookup arguments or payment identifiers in the host's result.
      retry(q);
      return {queue:q.name,state:'retry'};
    } finally {
      busy=false;
    }
  }
  return Object.freeze({tick});
}
