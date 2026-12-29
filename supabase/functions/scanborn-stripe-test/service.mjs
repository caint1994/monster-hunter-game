const ORIGIN = 'https://scanbornmonsters.com';
const RETURN = ORIGIN + '/sandbox/checkout';
const PURPOSE = 'scanborn_st_test';
const STRIPE_VERSION = '2026-12-16.endive';
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const SESSION = /^cs_test_[a-zA-Z0-9]{1,200}$/;
const EVENTS = new Set(['checkout.session.completed', 'checkout.session.expired',
  'checkout.session.async_payment_succeeded', 'checkout.session.async_payment_failed']);
export const PACKS = Object.freeze([
  {id:'st_100',  units:100,  pence:99},
  {id:'st_550',  units:550,  pence:499},
  {id:'st_1200', units:1200, pence:999},
  {id:'st_2600', units:2600, pence:1999},
  {id:'st_7000', units:7000, pence:4999},
].map(Object.freeze));
const packFor = id => PACKS.find(p => p.id === id);
const validId = id => typeof id === 'string' && UUID.test(id);
const isSession = id => typeof id === 'string' && SESSION.test(id);

class Problem extends Error {
  constructor(status) { super('Sandbox request failed'); this.status = status; }
}
function check(condition, status = 400) {
  if (!condition) throw new Problem(status);
}

async function readBody(req, limit) {
  check(req.body && Number(req.headers.get('content-length') || 0) <= limit, 413);
  const reader = req.body.getReader();
  const bytes = new Uint8Array(limit);
  let n = 0;
  while (true) {
    const {done, value} = await reader.read();
    if (done) break;
    n += value.length;
    if (n > limit) {
      await reader.cancel();
      throw new Problem(413);
    }
    bytes.set(value, n - value.length);
  }
  return bytes.subarray(0, n);
}

// Verify Stripe's v1 signature on the exact bytes received, before JSON parsing.
// Accept the short overlap during signing-secret rotation. The database enforces
// durable replay protection by order and session, independent of event IDs.
async function verifyStripe(raw, header, secret) {
  const parts = (header || '').split(',').map(p => p.trim());
  const ts = parts.filter(p => /^t=\d{10}$/.test(p));
  const signatures = parts.filter(p => /^v1=[a-f0-9]{64}$/i.test(p));
  check(ts.length === 1 && signatures.length > 0 && signatures.length <= 8);
  const timestamp = ts[0].slice(2);
  check(Math.abs(Math.floor(Date.now()/1000) - Number(timestamp)) <= 300);
  const enc = new TextEncoder();
  const prefix = enc.encode(timestamp + '.');
  const data = new Uint8Array(prefix.length + raw.length);
  data.set(prefix);
  data.set(raw, prefix.length);
  const key = await crypto.subtle.importKey('raw', enc.encode(secret),
    {name:'HMAC', hash:'SHA-256'}, false, ['verify']);
  for (const sig of signatures) {
    const bytes = Uint8Array.from(sig.slice(3).match(/../g), v => parseInt(v, 16));
    if (await crypto.subtle.verify('HMAC', key, bytes, data)) return;
  }
  throw new Problem(400);
}

function checkoutForm(order, pack) {
  const form = new URLSearchParams({
    mode:'payment', 'allowed_payment_method_types[0]':'card', client_reference_id:order,
    // A card-only Checkout needs this session-level override when the sandbox defaults to Managed Payments.
    'managed_payments[enabled]':'false',
    success_url:RETURN + '?result=success&order=' + order,
    cancel_url:RETURN + '?result=cancel&order=' + order,
    'line_items[0][price_data][currency]':'gbp',
    'line_items[0][price_data][unit_amount]':String(pack.pence),
    'line_items[0][price_data][product_data][name]':'Scanborn sandbox · ' + pack.units + ' Seeker Tokens',
    'line_items[0][quantity]':'1',
  });
  for (const [k,v] of Object.entries({purpose:PURPOSE, order_id:order, pack_id:pack.id})) {
    form.set('metadata[' + k + ']', v);
    form.set('payment_intent_data[metadata][' + k + ']', v);
  }
  return form;
}

function blocked(reason) {
  // Only fixed categories. Never log the private checkout link or any response fields.
  console.warn('Stripe sandbox blocked', reason);
  throw new Problem(502);
}

function validate(session, order, pack, id) {
  if (!(pack && validId(order) && isSession(id) && session?.id === id &&
    session.object === 'checkout.session' && session.livemode === false &&
    session.mode === 'payment' && session.currency === 'gbp' &&
    session.amount_total === pack.pence && session.client_reference_id === order &&
    session.metadata?.purpose === PURPOSE && session.metadata.order_id === order &&
    session.metadata.pack_id === pack.id)) blocked('session_mismatch');
}

// Only called for an open, unpaid test session verified directly with Stripe.
// Stripe owns the URL format. An opaque path need not repeat the session ID.
function hostedCheckout(session) {
  if (!['hosted_page','hosted'].includes(session.ui_mode)) blocked('ui_mode');
  if (typeof session.url !== 'string' || !session.url) blocked('missing_url');
  let url, path;
  try {
    url = new URL(session.url);
    path = decodeURIComponent(url.pathname);
  } catch { blocked('invalid_url'); }
  if (url.protocol !== 'https:' || url.origin !== 'https://checkout.stripe.com' ||
      url.username || url.password) blocked('url_origin');
  if (path === '/' || /cs_live_/i.test(path) ||
      path.split('/').some(part => /^cs_test_/i.test(part) && part !== session.id)) {
    blocked('url_session');
  }
  return {url:url.href, testMode:true, orderId:session.client_reference_id};
}

function walletView({balance,order,history}) {
  const summary = ({orderId,pack,status,createdAt}) => ({orderId,pack,status,createdAt});
  return {balance, order:order ? summary(order) : null, history:history.map(summary), packs:PACKS};
}

export function createHandler({key,secret,testers,supabase,serviceKey,fetch}) {
  const allow = new Set(testers.filter(validId));
  const configured = !!(serviceKey && supabase && /^(sk|rk)_test_[A-Za-z0-9]{16,}$/.test(key) &&
    /^whsec_[A-Za-z0-9]{16,}$/.test(secret));
  const backend = {apikey:serviceKey};
  // Legacy service-role keys are JWTs. New Supabase secret keys use apikey only.
  if (!serviceKey?.startsWith('sb_secret_')) backend.Authorization = 'Bearer ' + serviceKey;
  async function request(url, init, auth = false) {
    const stripeRequest = url.startsWith('https://api.stripe.com/');
    let r;
    try {
      r = await fetch(url, {...init, redirect:'error', signal:AbortSignal.timeout(8000)});
    } catch { blocked(stripeRequest ? 'stripe_transport' : 'backend_transport'); }
    if (!r.ok) {
      // Keep upstream errors diagnosable without logging URLs, payloads or credentials.
      if (stripeRequest) console.warn('Stripe sandbox API error', r.status);
      if (auth && [400,401,403].includes(r.status)) throw new Problem(401);
      if (url.startsWith(supabase + '/rest/')) {
        const {code} = await r.json().catch(() => ({}));
        const status = {'54000':429, '42501':403, '22023':400, '23505':409}[code];
        if (status) throw new Problem(status);
      }
      throw new Problem(502);
    }
    try { return await r.json(); }
    catch { blocked(stripeRequest ? 'stripe_response' : 'backend_response'); }
  }
  const rpc = (name, params) => request(supabase + '/rest/v1/rpc/scanborn_test_' + name,
    {method:'POST',headers:{...backend,'Content-Type':'application/json'}, body:JSON.stringify(params)});
  function stripe(suffix, form, idempotency) {
    const headers = {Authorization:'Bearer ' + key, 'Stripe-Version':STRIPE_VERSION};
    if (form) headers['Content-Type'] = 'application/x-www-form-urlencoded';
    if (idempotency) headers['Idempotency-Key'] = 'scanborn-test-' + idempotency;
    return request('https://api.stripe.com/v1/checkout/sessions' + suffix,
      {method:form ? 'POST' : 'GET', headers, body:form});
  }
  async function retrieve(id, order, pack) {
    check(isSession(id));
    const session = await stripe('/' + id);
    validate(session, order, pack, id);
    return session;
  }
  // Every caller has fetched and validated the canonical Checkout Session.
  // No credit is ever inferred from the redirect URL or event name.
  async function reconcile(session, reason) {
    let status;
    if (session.status === 'complete' && session.payment_status === 'paid') status = 'paid';
    else if (session.status === 'expired' && session.payment_status === 'unpaid') {
      status = reason === 'cancel' ? 'cancelled' : 'expired';
    } else if (reason === 'failed' && session.payment_status === 'unpaid') status = 'failed';
    if (!status) return;
    return rpc('event', {p_order:session.metadata.order_id, p_pack:session.metadata.pack_id,
      p_session:session.id, p_status:status, p_amount:session.amount_total});
  }

  async function webhook(event) {
    check(event?.livemode === false);
    const item = event.data?.object;
    if (item?.metadata?.purpose !== PURPOSE) return;
    check(item.livemode === false);
    const {order_id:order, pack_id:id} = item.metadata;
    const pack = packFor(id);
    check(validId(order) && pack);
    if (event.type === 'payment_intent.payment_failed') {
      check(/^pi_[a-zA-Z0-9]+$/.test(item.id) && item.currency === 'gbp' && item.amount === pack.pence);
      const list = await stripe('?payment_intent=' + item.id + '&limit=1');
      // Some declined attempts have no associated Session yet. They grant nothing.
      if (!list.data.length) return;
      const session = list.data[0];
      validate(session, order, pack, session.id);
      if (session.payment_status === 'unpaid') await reconcile(session, 'failed');
    } else if (EVENTS.has(event.type)) {
      const session = await retrieve(item.id, order, pack);
      await reconcile(session, event.type === 'checkout.session.async_payment_failed' ? 'failed' : '');
    }
  }

  async function checkout(params, pack) {
    const details = {...params,p_pack:pack.id};
    const order = await rpc('order', details);
    check(order.orderId === params.p_order && order.pack === pack.id &&
      ['pending','failed'].includes(order.status), 409);
    // The previous form's keys were reserved by rejected requests. Keep one stable
    // key per order for this form and always resume an already attached Session.
    const session = order.sessionId ? await retrieve(order.sessionId, order.orderId, pack) :
      await stripe('', checkoutForm(order.orderId, pack), 'card-v2-' + order.orderId);
    validate(session, order.orderId, pack, session.id);
    if (!order.sessionId) {
      const receipt = await rpc('attach', {...details,p_session:session.id});
      if (receipt?.sessionId !== session.id || receipt.orderId !== order.orderId ||
          receipt.pack !== pack.id) blocked('attachment');
    }
    if (session.status !== 'open' || session.payment_status !== 'unpaid') {
      await reconcile(session);
      throw new Problem(409);
    }
    return hostedCheckout(session);
  }

  async function wallet(params, cancel) {
    const snapshot = await rpc('wallet', params);
    const {order} = snapshot;
    if (!params.p_order) return walletView(snapshot);
    check(order && order.orderId === params.p_order, 404);
    if (!order.sessionId || !['pending','failed'].includes(order.status)) return walletView(snapshot);
    const pack = packFor(order.pack);
    let session = await retrieve(order.sessionId, order.orderId, pack);
    if (cancel && session.status === 'open' && session.payment_status === 'unpaid') {
      try {
        session = await stripe('/' + order.sessionId + '/expire', new URLSearchParams(), 'cancel-' + order.orderId);
        validate(session, order.orderId, pack, order.sessionId);
      } catch {
        // Checkout may have completed between retrieval and expiration.
        session = await retrieve(order.sessionId, order.orderId, pack);
      }
      check(session.status !== 'open', 502);
    }
    await reconcile(session, cancel ? 'cancel' : '');
    return walletView(await rpc('wallet', params));
  }

  async function browser(body, authorization) {
    check(/^Bearer [^\s]+$/.test(authorization || ''), 401);
    const user = await request(supabase + '/auth/v1/user',
      {method:'GET',headers:{apikey:serviceKey,Authorization:authorization}}, true);
    check(user?.role === 'authenticated' && user.email_confirmed_at && !user.is_anonymous &&
      allow.has(user.id), 403);
    check(body && ['checkout','wallet','cancel'].includes(body.action));
    const {action,orderId,pack} = body;
    const fields = action === 'checkout' ? ['action','orderId','pack'] : ['action','orderId'];
    check(Object.keys(body).every(k => fields.includes(k)));
    check(validId(orderId) || (action === 'wallet' && orderId == null));
    const params = {p_user:user.id,p_order:orderId ?? null};
    if (action !== 'checkout') return wallet(params, action === 'cancel');
    check(packFor(pack));
    return checkout(params, packFor(pack));
  }

  return async req => {
    const path = new URL(req.url).pathname;
    const hook = path.endsWith('/webhook');
    const allowedOrigin = req.headers.get('origin') === ORIGIN;
    const headers = {'Cache-Control':'no-store', 'Content-Type':'application/json', Vary:'Origin'};
    if (!hook && allowedOrigin) Object.assign(headers,{
      'Access-Control-Allow-Origin':ORIGIN, 'Access-Control-Allow-Methods':'POST, OPTIONS',
      'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type, x-supabase-api-version',
    });
    const reply = (status, body) => new Response(body ? JSON.stringify(body) : null, {status,headers});
    try {
      check(hook || path.endsWith('/scanborn-stripe-test') || path === '/', 404);
      check(hook || allowedOrigin, 403);
      if (!hook && req.method === 'OPTIONS') return reply(204);
      check(req.method === 'POST', 405);
      check(configured && (hook || allow.size), 503);
      const raw = await readBody(req, hook ? 256 * 1024 : 2048);
      if (hook) await verifyStripe(raw, req.headers.get('stripe-signature'), secret);
      let body;
      try { body = JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw)); }
      catch { throw new Problem(400); }
      if (hook) {
        await webhook(body);
        return reply(200, {received:true});
      }
      return reply(200, await browser(body, req.headers.get('authorization')));
    } catch (e) {
      // Never return Stripe credentials, checkout URLs, account data or upstream errors.
      return reply(e instanceof Problem ? e.status : 502, {error:'Sandbox request failed'});
    }
  };
}
