// Private server module. No HTTP route, Checkout creation, environment lookup
// or database credentials. The host supplies a dedicated DB client and Stripe
// SDK client for one account. Only the DB knows the recipient and pack price.
import {Buffer} from 'node:buffer';
import {createHmac, timingSafeEqual} from 'node:crypto';

const purpose = 'scanborn_st_wallet';
const orderId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const sessionId = /^cs_live_[a-zA-Z0-9]{1,200}$/;
const paidEvents = new Set(['checkout.session.completed','checkout.session.async_payment_succeeded']);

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

function matches(metadata, order, pack) {
  return metadata?.purpose === purpose && metadata.order_id === order && metadata.pack_id === pack;
}

export function createWalletBridge({db, stripe, signingSecret}) {
  requireMatch(typeof db?.query === 'function' && typeof stripe?.checkout?.sessions?.retrieve === 'function' &&
    typeof signingSecret === 'string' && /^whsec_[a-zA-Z0-9]{16,}$/.test(signingSecret));
  async function session(id, expand) {
    requireMatch(typeof id === 'string' && sessionId.test(id));
    const s = await stripe.checkout.sessions.retrieve(id,
      expand ? {expand:['payment_intent.latest_charge']} : {});
    requireMatch(s?.object === 'checkout.session' && s.id === id && s.livemode === true &&
      s.mode === 'payment' && s.currency === 'gbp' && Number.isSafeInteger(s.amount_total) &&
      s.amount_total > 0 && typeof s.client_reference_id === 'string' &&
      orderId.test(s.client_reference_id) && typeof s.metadata?.pack_id === 'string' &&
      matches(s.metadata,s.client_reference_id,s.metadata.pack_id));
    return s;
  }
  const binding = s => [s.client_reference_id,s.metadata.pack_id,s.id,s.amount_total];

  // Only the trusted server can supply buyer from its verified account session.
  // Never accept the recipient from a success URL, webhook, or editable metadata.
  async function reserve(buyer, order, pack) {
    const {rows} = await db.query('select scanborn_payments.reserve($1,$2,$3) as receipt',
      [buyer,order,pack]);
    const r = rows[0].receipt;
    const metadata = {purpose,order_id:r.orderId,pack_id:r.pack};
    return {...r,currency:'gbp',metadata};
  }

  async function bind(buyer, order, id) {
    const s = await session(id,false);
    requireMatch(s.client_reference_id === order && s.status === 'open' && s.payment_status === 'unpaid');
    await db.query('select scanborn_payments.bind_session($1,$2,$3,$4,$5)', [buyer,...binding(s)]);
  }

  // A signed event is a lookup hint. Re-fetch the complete session and payment,
  // including the captured charge, even on retries or recovery after a timeout.
  async function reconcile(id) {
    const s = await session(id,true);
    if (s.status !== 'complete' || s.payment_status !== 'paid') return 'unpaid';
    const pi = s.payment_intent;
    const charge = pi?.latest_charge;
    requireMatch(pi?.object === 'payment_intent' && pi.livemode === true &&
      typeof pi.id === 'string' && /^pi_[a-zA-Z0-9]{1,200}$/.test(pi.id) && pi.status === 'succeeded' &&
      pi.currency === 'gbp' && pi.amount === s.amount_total && pi.amount_received === s.amount_total &&
      matches(pi.metadata,s.client_reference_id,s.metadata.pack_id) &&
      charge?.object === 'charge' && charge.livemode === true &&
      typeof charge.id === 'string' && /^ch_[a-zA-Z0-9]{1,200}$/.test(charge.id) && charge.payment_intent === pi.id &&
      charge.status === 'succeeded' && charge.paid === true && charge.captured === true &&
      charge.currency === 'gbp' && charge.amount === s.amount_total &&
      charge.amount_captured === s.amount_total && charge.refunded === false &&
      charge.amount_refunded === 0 && charge.disputed === false);
    const {rows} = await db.query('select scanborn_payments.settle($1,$2,$3,$4,$5,$6) as receipt',
      [...binding(s),pi.id,charge.id]);
    return rows[0].receipt;
  }

  async function receive(raw, signature) {
    const event = verifiedEvent(raw,signature,signingSecret);
    requireMatch(event?.object === 'event' && event.livemode === true && !event.account && !event.context);
    if (!paidEvents.has(event.type)) return 'ignored';
    const item = event.data?.object;
    if (item?.metadata?.purpose !== purpose) return 'ignored';
    requireMatch(item.object === 'checkout.session' && item.livemode === true);
    return reconcile(item.id);
  }

  return Object.freeze({reserve,bind,receive,reconcile});
}
