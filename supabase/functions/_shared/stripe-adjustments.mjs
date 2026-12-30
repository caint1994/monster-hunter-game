// Read-only Stripe operations. Event amounts and statuses are never authoritative.
const actions = new Map([
  ['charge.refunded','charge'],
  ...['refund.created','refund.updated','refund.failed','charge.refund.updated'].map(t=>[t,'refund']),
  ...['created','updated','closed','funds_withdrawn','funds_reinstated'].map(t=>['charge.dispute.'+t,'dispute'])
]);
const statuses = {
  refund:new Set(['pending','requires_action','succeeded','failed','canceled']),
  dispute:new Set(['warning_needs_response','warning_under_review','warning_closed','needs_response',
    'under_review','appeal_needs_response','appeal_under_review','won','lost','prevented'])
};
const ids = {refund:/^re_[a-zA-Z0-9]{1,200}$/,dispute:/^du_[a-zA-Z0-9]{1,200}$/,
  charge:/^ch_[a-zA-Z0-9]{1,200}$/};

function check(ok) {
  if (!ok) throw new Error('Unverified payment adjustment');
}
function validate(item,kind,live) {
  // Refund objects may omit livemode. The envelope and canonical parent charge
  // must still match the configured mode, with the same PaymentIntent and captured amount.
  check(item?.object === kind && typeof item.id === 'string' && ids[kind].test(item.id) &&
    (item.livemode === live || (kind === 'refund' && item.livemode === undefined)));
}

export function adjustmentHint(event,live=true) {
  const kind = actions.get(event.type);
  if (!kind) return null;
  const item = event.data?.object;
  validate(item,kind,live);
  const id = kind === 'charge' ? item.id : item.charge;
  check(typeof id === 'string' && ids.charge.test(id));
  return {id,kind,objectId:item.id};
}

async function history(api,kind,charge,live) {
  const facts = [];
  const seen = new Set();
  // Reject incomplete pages, repeated IDs and excessive histories. Do not
  // calculate a smaller hold from a truncated or unavailable provider result.
  for (let page=0;page<10;page++) {
    const params = {charge:charge.id,limit:100};
    if (page) params.starting_after = facts.at(-1).id;
    const list = await api.list(params);
    check(list?.object === 'list' && Array.isArray(list.data) && list.data.length <= 100 &&
      typeof list.has_more === 'boolean' && (!list.has_more || list.data.length>0));
    for (const item of list.data) {
      validate(item,kind,live);
      check(!seen.has(item.id) && item.charge === charge.id &&
        item.payment_intent === charge.payment_intent && item.currency === 'gbp' &&
        Number.isSafeInteger(item.amount) && item.amount>0 && item.amount<=charge.amount &&
        statuses[kind].has(item.status));
      seen.add(item.id);
      facts.push({kind,id:item.id,amount:item.amount,status:item.status});
    }
    if (!list.has_more) return facts;
  }
  throw new Error('Payment history needs review');
}

export async function chargeHistory(stripe,charge,hint,live=true) {
  const [refunds,disputes] = await Promise.all([
    history(stripe.refunds,'refund',charge,live),history(stripe.disputes,'dispute',charge,live)
  ]);
  const sum = states => refunds.reduce((n,r)=>n+(states.includes(r.status)?r.amount:0),0);
  const done = sum(['succeeded']), pending = sum(['pending','requires_action']);
  const reported = charge.amount_refunded;
  check(Number.isSafeInteger(reported) && done<=reported && reported<=done+pending &&
    reported<=charge.amount && charge.refunded===(reported===charge.amount) &&
    typeof charge.disputed==='boolean' && (!charge.disputed || disputes.length>0));
  const facts = refunds.concat(disputes);
  if (hint && hint.kind!=='charge') check(facts.some(f=>f.id===hint.objectId && f.kind===hint.kind));
  return facts.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
}
