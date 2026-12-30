// Private server module. No HTTP route, Checkout creation, environment lookup
// or database credentials. The host supplies a dedicated DB client and Stripe
// SDK client for one account. Only the DB knows the recipient and pack price.
import {adjustmentHint,chargeHistory} from './stripe-adjustments.mjs';
import {assessRisk,reviewHint} from './stripe-risk.mjs';
import {Buffer} from 'node:buffer';
import {createHmac, timingSafeEqual} from 'node:crypto';

import {liveWallet,sandboxWallet} from './stripe-mode.mjs';
const orderId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const sessionEvents = new Set(['checkout.session.completed','checkout.session.async_payment_succeeded',
  'checkout.session.expired']);

function requireMatch(ok) {
  if (!ok) throw new Error('Unverified wallet payment');
}

// Authenticate the original bytes before decoding the Stripe snapshot.
// Bound the timestamp and allow overlapping signatures during secret rotation.
function verifiedEvent(raw, header, secret) {
  requireMatch(raw instanceof Uint8Array && raw.length > 0 && raw.length <= 262144 &&
    typeof header === 'string' && header.length <= 2048);
  const fields = header.split(',').map(s => s.trim());
  const times = fields.filter(s => s.startsWith('t='));
  requireMatch(times.length === 1 && /^t=[0-9]{10}$/.test(times[0]));
  const stamp = times[0].slice(2);
  requireMatch(Math.abs(Math.floor(Date.now()/1000) - Number(stamp)) <= 300);
  const signature = createHmac('sha256',secret).update(stamp+'.').update(raw).digest();
  requireMatch(fields.some(field => /^v1=[a-fA-F0-9]{64}$/.test(field) &&
    timingSafeEqual(signature, Buffer.from(field.slice(3),'hex'))));
  try { return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)); }
  catch { throw new Error('Invalid Stripe event'); }
}

function matches(mode,metadata,order,pack) {
  return metadata?.purpose === mode.purpose && metadata.order_id === order && metadata.pack_id === pack;
}

// The caller has already matched the session to the order. A previous
// decline can remain attached after cancellation. A charge ID alone is
// inconclusive. Only the verifier requests the expanded charge from Stripe.
export function verifiedUnpaidExpiry(s,mode=liveWallet) {
  if (s.status!=='expired' || s.payment_status!=='unpaid') return false;
  const intent=s.payment_intent;
  if (intent===null) return true;
  if (!(intent?.object==='payment_intent' && intent.livemode===mode.live &&
      typeof intent.id==='string' && /^pi_[a-zA-Z0-9]{1,200}$/.test(intent.id) &&
      intent.status==='canceled' && intent.currency==='gbp' &&
      intent.amount===s.amount_total && intent.amount_received===0 &&
      matches(mode,intent.metadata,s.client_reference_id,s.metadata.pack_id))) return false;
  const charge=intent.latest_charge;
  if (charge===null) return true;
  return intent.amount_capturable===0 && charge?.object==='charge' && charge.livemode===mode.live &&
    typeof charge.id==='string' && /^ch_[a-zA-Z0-9]{1,200}$/.test(charge.id) &&
    charge.payment_intent===intent.id && charge.currency==='gbp' && charge.amount===intent.amount &&
    charge.status==='failed' && charge.paid===false && charge.captured===false &&
    charge.amount_captured===0 && charge.amount_refunded===0 && charge.refunded===false && charge.disputed===false;
}

async function session(mode,stripe,id,expand) {
  requireMatch(typeof id === 'string' && mode.session.test(id));
  const s = await stripe.checkout.sessions.retrieve(id,
    expand ? {expand:['payment_intent.latest_charge']} : {});
  requireMatch(s?.object === 'checkout.session' && s.id === id && s.livemode === mode.live &&
    s.mode === 'payment' && s.currency === 'gbp' && Number.isSafeInteger(s.amount_total) &&
    s.amount_total > 0 && typeof s.client_reference_id === 'string' &&
    orderId.test(s.client_reference_id) && typeof s.metadata?.pack_id === 'string' &&
    matches(mode,s.metadata,s.client_reference_id,s.metadata.pack_id));
  return s;
}
const binding = s => [s.client_reference_id,s.metadata.pack_id,s.id,s.amount_total];

// The issuer has no webhook signing secret or permission to credit a wallet.
// The host must re-bind before it releases any new or resumed link.
export const createCheckoutIssuer = options => issuer(liveWallet,options);
export const createSandboxIssuer = options => issuer(sandboxWallet,options);

function issuer(mode,{db,stripe}) {
  requireMatch(typeof db?.query==='function' && typeof stripe?.checkout?.sessions?.retrieve==='function');
  // Only the trusted server can supply buyer from its verified account session.
  // Never accept the recipient from a success URL, webhook, or editable metadata.
  async function reserve(buyer, order, pack) {
    const {rows} = await db.query('select scanborn_payments.reserve($1,$2,$3) as receipt',
      [buyer,order,pack]);
    const r = rows[0].receipt;
    const metadata = {purpose:mode.purpose,order_id:r.orderId,pack_id:r.pack};
    return {...r,units:Number(r.pack.slice(3)),currency:'gbp',metadata,
      payment_method_options:{card:{request_three_d_secure:'automatic'}}};
  }

  async function bind(buyer, order, id, confirmation, validateSession) {
    requireMatch(confirmation?.confirmed===true && confirmation.orderId===order);
    const s = await session(mode,stripe,id,false);
    requireMatch(s.client_reference_id === order && s.status === 'open' && s.payment_status === 'unpaid');
    const now = Math.floor(Date.now()/1000);
    const cardsOnly = list => Array.isArray(list) && list.length===1 && list[0]==='card';
    requireMatch(Number.isSafeInteger(s.created) && Number.isSafeInteger(s.expires_at) &&
      s.created<=now+30 && s.expires_at>now && s.expires_at-s.created>=1800 &&
      s.expires_at-s.created<=3600 && s.recovered_from===null &&
      (s.after_expiration===null || s.after_expiration?.recovery?.enabled===false) &&
      ['automatic','any','challenge'].includes(s.payment_method_options?.card?.request_three_d_secure) &&
      cardsOnly(s.payment_method_types ?? s.allowed_payment_method_types) &&
      (s.allowed_payment_method_types==null || cardsOnly(s.allowed_payment_method_types)));
    if (validateSession) await validateSession(s);
    await db.query('select scanborn_payments.bind_session($1,$2,$3,$4,$5,$6,$7)',
      [buyer,...binding(s),s.expires_at,JSON.stringify(confirmation)]);
    return s;
  }

  return Object.freeze({reserve,bind});
}

export const createWalletBridge = options => bridge(liveWallet,options);
export const createSandboxBridge = options => bridge(sandboxWallet,options);

function bridge(mode,{db,stripe,signingSecret}) {
  requireMatch(typeof db?.query === 'function' && typeof stripe?.checkout?.sessions?.retrieve === 'function' &&
    typeof signingSecret === 'string' && /^whsec_[a-zA-Z0-9]{16,}$/.test(signingSecret));
  // A signed event is a lookup hint. Re-fetch the complete session and payment,
  // including the captured charge, even on retries or recovery after a timeout.
  async function state(sid,ref) {
    const {rows} = await db.query('select scanborn_payments.order_state($1,$2) as state',[sid,ref]);
    const current = rows[0].state;
    requireMatch(current && Number.isSafeInteger(current.revision));
    return current;
  }

  async function reconcile(id) {
    requireMatch(typeof id === 'string' && mode.session.test(id));
    return verify(id,null);
  }

  async function verify(id,hint,attempt=0) {
    const current = await state(id,null);
    const s = await session(mode,stripe,id,true);
    if (!hint && s.status==='expired' && s.payment_status==='unpaid') {
      // The verifier accepts no contradictory payment evidence. Anything
      // ambiguous stays reserved for investigation instead of freeing spend.
      requireMatch(verifiedUnpaidExpiry(s,mode));
      const {rows} = await db.query('select scanborn_payments.mark_expired($1,$2,$3,$4,$5) as receipt',
        [...binding(s),current.revision]);
      if (rows[0].receipt!=='refresh') return rows[0].receipt;
      if (attempt>=2) throw new Error('Concurrent payment update. Retry later.');
      return verify(id,hint,attempt+1);
    }
    if (s.status !== 'complete' || s.payment_status !== 'paid') return 'unpaid';
    const pi = s.payment_intent;
    const charge = pi?.latest_charge;
    requireMatch(pi?.object === 'payment_intent' && pi.livemode === mode.live &&
      typeof pi.id === 'string' && /^pi_[a-zA-Z0-9]{1,200}$/.test(pi.id) && pi.status === 'succeeded' &&
      pi.currency === 'gbp' && pi.amount === s.amount_total && pi.amount_received === s.amount_total &&
      matches(mode,pi.metadata,s.client_reference_id,s.metadata.pack_id) &&
      charge?.object === 'charge' && charge.livemode === mode.live &&
      typeof charge.id === 'string' && /^ch_[a-zA-Z0-9]{1,200}$/.test(charge.id) && charge.payment_intent === pi.id &&
      charge.status === 'succeeded' && charge.paid === true && charge.captured === true &&
      charge.currency === 'gbp' && charge.amount === s.amount_total &&
      charge.amount_captured === s.amount_total &&
      (!hint || (hint.id===charge.id && hint.payment===pi.id && hint.order===s.client_reference_id)));
    const facts = await chargeHistory(stripe,charge,hint,mode.live);
    requireMatch(!hint?.reviewId || !current.reviewId || current.reviewId===hint.reviewId);
    // Do not depend on the review service to process reversals after credit.
    // A signed review notification still triggers a fresh provider lookup.
    const risk = current.delivered && !hint?.reviewId
      ? {flag:null,hold:false,reviewId:current.reviewId}
      : await assessRisk(stripe,pi,charge,current.reviewId ?? hint?.reviewId,mode.live);
    const {rows} = await db.query(
      'select scanborn_payments.reconcile_checked($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) as receipt',
      [...binding(s),pi.id,charge.id,current.revision,JSON.stringify(facts),risk.flag,risk.hold,risk.reviewId]);
    if (rows[0].receipt!=='refresh') return rows[0].receipt;
    // A different observation committed while Stripe was being read. Never
    // apply the old snapshot to a newer balance, even for out-of-order events.
    if (attempt>=2) throw new Error('Concurrent payment update. Retry later.');
    return verify(id,hint,attempt+1);
  }

  async function adjustment(hint) {
    // A reversal can arrive before Checkout completion is delivered. Resolve
    // the bound order via Stripe rather than requiring a prior wallet credit.
    let pi;
    if (hint.id) {
      const c = await stripe.charges.retrieve(hint.id,{expand:['payment_intent']});
      requireMatch(c?.object==='charge' && c.id===hint.id && c.livemode===mode.live);
      pi = c.payment_intent;
    } else {
      pi = await stripe.paymentIntents.retrieve(hint.paymentId);
      const id = typeof pi?.latest_charge==='string' ? pi.latest_charge : pi?.latest_charge?.id;
      requireMatch(typeof id==='string' && /^ch_[a-zA-Z0-9]{1,200}$/.test(id));
      hint = {...hint,id};
    }
    requireMatch(!hint.paymentId || pi?.id===hint.paymentId);
    if (pi?.metadata?.purpose!==mode.purpose) return 'ignored';
    const order = pi.metadata.order_id;
    requireMatch(pi.object==='payment_intent' && pi.livemode===mode.live &&
      typeof order==='string' && orderId.test(order));
    const {sessionId:id} = await state(null,order);
    return verify(id,{...hint,payment:pi.id,order});
  }

  // Bounded server-only recovery. One bad lookup cannot prevent delivery to
  // other accounts. Return no Stripe references, raw errors or player details.
  const recover = options => sweep(options,false);
  const recoverRequested = options => sweep(options,true);
  async function sweep({after=null,limit=25,includeSettled=false}={},requested) {
    requireMatch((after===null || (typeof after==='string' && orderId.test(after))) &&
      Number.isInteger(limit) && limit>=1 && limit<=100 && typeof includeSettled==='boolean');
    const {rows} = requested
      ? await db.query('select * from scanborn_payments.requested_page($1,$2)',[after,limit])
      : await db.query('select * from scanborn_payments.recovery_page($1,$2,$3)',[after,limit,includeSettled]);
    const results = [];
    for (const row of rows.slice(0,limit)) {
      let status;
      try { status = await reconcile(row.session_id); }
      catch { status = 'error'; }
      results.push({orderId:row.order_id,status});
    }
    return {results,next:rows.length>limit?results.at(-1).orderId:null};
  }

  async function receive(raw, signature) {
    let event;
    try {
      event = verifiedEvent(raw,signature,signingSecret);
      requireMatch(event?.object === 'event' && event.livemode === mode.live && !event.account && !event.context);
    } catch {
      throw Object.assign(new Error('Unverified wallet payment'),{code:'INVALID_EVENT'});
    }
    const review = reviewHint(event,mode.live);
    if (review) return adjustment({...review,kind:'charge',id:review.chargeId});
    const hint = adjustmentHint(event,mode.live);
    if (hint) return adjustment(hint);
    if (!sessionEvents.has(event.type)) return 'ignored';
    const item = event.data?.object;
    if (item?.metadata?.purpose !== mode.purpose) return 'ignored';
    requireMatch(item.object === 'checkout.session' && item.livemode === mode.live);
    return reconcile(item.id);
  }

  return Object.freeze({receive,reconcile,recover,recoverRequested});
}
