// A bearer token establishes the buyer. The browser supplies a stable order
// UUID and confirms a quote. It cannot specify a recipient or Stripe session.
import {liveWallet,sandboxWallet} from '../_shared/stripe-mode.mjs';
import {createCheckoutIssuer,createSandboxIssuer,verifiedUnpaidExpiry} from '../_shared/stripe-wallet.mjs';
import {readBytes,reply} from '../_shared/payment-http.mjs';

const uuid=id=>typeof id==='string' && /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id);
const keys=(value,list)=>value && typeof value==='object' && !Array.isArray(value) &&
  Object.keys(value).length===list.length && list.every(k=>Object.hasOwn(value,k));
const prices=new Map([['st_100',99],['st_550',499],['st_1200',999],['st_2600',1999],['st_7000',4999]]);
function check(ok) {
  if (!ok) throw new Error('Checkout unavailable');
}
function quote(orderId,pack) {
  check(uuid(orderId) && prices.has(pack));
  return {orderId,pack,units:Number(pack.slice(3)),pence:prices.get(pack),currency:'gbp'};
}
function validate(body,version) {
  const base=['action','expectedUser'];
  if (!uuid(body?.expectedUser)) return false;
  switch (body.action) {
    case 'availability': return keys(body,base);
    case 'quote': return keys(body,[...base,'orderId','pack']) && uuid(body.orderId) && prices.has(body.pack);
    case 'status':
    case 'cancel': return keys(body,[...base,'orderId']) && uuid(body.orderId);
    case 'checkout': {
      const c=body.confirmation;
      if (!keys(body,[...base,'confirmation']) || !uuid(c?.orderId) || !prices.has(c.pack)) return false;
      const expected=quote(c.orderId,c.pack);
      return keys(c,[...Object.keys(expected),'confirmed','termsVersion','earlySupply','cancelRight']) &&
        c.confirmed===true && c.earlySupply===true && c.cancelRight===true && c.termsVersion===version &&
        Object.entries(expected).every(([k,v])=>c[k]===v);
    }
    default: return false;
  }
}

function sessionParams(reservation,expires,back,mode) {
  const {orderId,units,pence,metadata,payment_method_options}=reservation;
  // All fields including the deadline are stable across retries. The database
  // reservation expires in ten minutes, leaving at least 35 minutes at Stripe.
  const fields={mode:'payment',client_reference_id:orderId,expires_at:expires,
    'allowed_payment_method_types[0]':'card','managed_payments[enabled]':false,
    'adaptive_pricing[enabled]':false,
    'payment_method_options[card][request_three_d_secure]':payment_method_options.card.request_three_d_secure,
    success_url:back+'return/'+orderId,cancel_url:back+'back/'+orderId,
    'line_items[0][quantity]':1,'line_items[0][price_data][currency]':'gbp',
    'line_items[0][price_data][unit_amount]':pence,
    'line_items[0][price_data][product_data][name]':(mode.live?'Scanborn':'Scanborn sandbox')+' · '+units+' Seeker Tokens'};
  for (const [k,v] of Object.entries(metadata)) {
    fields['metadata['+k+']']=v;
    fields['payment_intent_data[metadata]['+k+']']=v;
  }
  return fields;
}

function matches(s,id,ref,row,mode) {
  check(s?.object==='checkout.session' && s.id===id && mode.session.test(id) &&
    s.livemode===mode.live && s.mode==='payment' && s.currency==='gbp' &&
    s.client_reference_id===ref && s.metadata?.purpose===mode.purpose &&
    s.metadata.order_id===ref && s.metadata.pack_id===row.pack &&
    s.amount_total===row.pence && row.pence===prices.get(row.pack));
}

function hosted(s,ref,row,back,mode) {
  matches(s,s.id,ref,row,mode);
  check(s.success_url===back+'return/'+ref && s.cancel_url===back+'back/'+ref &&
    s.expires_at===row.expires && s.managed_payments?.enabled!==true &&
    s.adaptive_pricing?.enabled!==true && typeof s.url==='string' && s.url.length<=8192 &&
    !/[\s\\]/.test(s.url));
  const url=new URL(s.url);
  check(url.origin==='https://checkout.stripe.com' && !url.username && !url.password);
  if (mode.live) {
    check(url.pathname==='/c/pay/'+s.id && s.url.startsWith(url.origin+url.pathname));
  } else {
    // Sandbox hosted URLs may be opaque. Only trust the freshly retrieved,
    // matching test session, never a URL taken from a redirect or the client.
    const path=decodeURIComponent(url.pathname);
    check(['hosted_page','hosted'].includes(s.ui_mode) && path!=='/' &&
      !/cs_live_/i.test(path) && !path.split('/').some(x=>/^cs_test_/i.test(x) && x!==s.id));
  }
  return s.url;
}

async function examine(stripe,ref,row,cancel,mode=liveWallet) {
  const api=stripe.checkout.sessions;
  const read=async()=>{
    const s=await api.retrieve(row.sessionId,{expand:['payment_intent']});
    matches(s,row.sessionId,ref,row,mode);
    return s;
  };
  let s=await read();
  if (cancel && s.status==='open' && s.payment_status==='unpaid') {
    // A last-second payment can win against the expire call. Always reread.
    try { await api.expire(row.sessionId); } catch { /* checked below */ }
    s=await read();
  }
  if (s.status==='complete' && s.payment_status==='paid') return 'paid';
  if (s.status==='expired' && s.payment_status==='unpaid') {
    if (verifiedUnpaidExpiry(s,mode)) return cancel?'cancelled':'expired';
    // A linked charge requires the independent verifier. No retry link.
    return 'closing';
  }
  const pi=s.payment_intent;
  if (s.status==='open' && s.payment_status==='unpaid' && pi?.object==='payment_intent' &&
      pi.livemode===mode.live && pi.metadata?.order_id===ref && pi.metadata.pack_id===row.pack &&
      pi.metadata.purpose===mode.purpose && pi.amount===row.pence && pi.currency==='gbp' &&
      pi.status==='requires_payment_method' && pi.amount_received===0 && pi.last_payment_error) return 'failed';
  return 'pending';
}

// The release switch and the database policy must BOTH be open. Status and
// cancellation remain usable during a pause. This role has no credit routine.
// The Deno entry point never issues real links while the terms are a draft.
// Existing order status and cancellation remain available during this pause.
export function createReviewCheckout(options) {
  return createCheckoutHandler({...options,enabled:false});
}

export function createCheckoutHandler(options) {
  return checkout(options,liveWallet,'https://scanbornmonsters.com');
}

// Only the local rehearsal uses this constructor. The deployed Deno entry
// point cannot select a sandbox, even when passed test keys or a mode field.
export function createSandboxCheckout(options,origin) {
  check(typeof origin==='string' && /^http:\/\/127\.0\.0\.1:[0-9]{1,5}$/.test(origin) &&
    new URL(origin).origin===origin && Number(new URL(origin).port)>1023);
  return checkout(options,sandboxWallet,origin);
}

function checkout({db,stripe,authenticate,enabled=false},mode,origin) {
  const version=mode.live?'UK-01':'UK-02';
  const issuer=mode.live?createCheckoutIssuer({db,stripe}):createSandboxIssuer({db,stripe});
  const back=origin+'/checkout-return#';
  const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Access-Control-Allow-Headers':'authorization, apikey, x-client-info, content-type','Vary':'Origin'};
  const result=(data,status=200)=>reply(data,status,cors);
  const unavailable=()=>result({error:'unavailable'});
  const disabled=()=>result({error:'disabled'});
  const view=async(user,ref)=>{
    const {rows}=await db.query('select scanborn_payments.checkout_view($1,$2,$3) as result',
      [user.id,user.sessionId,ref]);
    return rows[0].result;
  };
  return async req=>{
    if (req.headers.get('origin')!==origin) return reply({error:'disabled'},403);
    if (req.method==='OPTIONS') return new Response(null,{status:204,headers:cors});
    if (req.method!=='POST') return result({error:'unavailable'},405);
    let body;
    try {
      check(/^application\/json(?:;|$)/i.test(req.headers.get('content-type')??''));
      body=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(await readBytes(req,2048)));
      check(validate(body,version));
    } catch { return result({error:'unavailable'},400); }
    const {action}=body;
    const inspecting=action==='status' || action==='cancel';
    if (!inspecting && enabled!==true) return action==='availability'?result({enabled:false}):disabled();
    let user;
    try {
      user=await authenticate(req.headers.get('authorization'));
      check(user?.id===body.expectedUser && uuid(user.sessionId));
    } catch { return result({error:'disabled'},401); }
    try {
      const ref=body.orderId ?? body.confirmation?.orderId ?? null;
      const {enabled:approved,order,terms}=await view(user,ref);
      if (inspecting) {
        const status=order?.state==='bound' ? await examine(stripe,ref,order,action==='cancel',mode) :
          order?.state ?? 'unbound';
        return result({orderId:ref,status});
      }
      if (action==='availability') return result({enabled:approved===true});
      if (approved!==true) return disabled();
      const pack=body.pack ?? body.confirmation.pack;
      if (order && (order.pack!==pack || !['unbound','bound'].includes(order.state))) return unavailable();
      // No session or reservation on missing, retired or incomplete terms.
      if (terms?.version!==version || ![terms.text,terms.earlySupply,terms.cancelRight].every(
        s=>typeof s==='string' && s.trim().length>0) || terms.earlySupply===terms.cancelRight) return disabled();
      if (action==='quote') return result({...quote(ref,pack),terms});
      if (body.confirmation.termsVersion!==terms.version) return disabled();

      const reserved=await issuer.reserve(user.id,ref,pack);
      check(reserved.orderId===ref && reserved.pack===pack && reserved.pence===body.confirmation.pence &&
        reserved.units===body.confirmation.units);
      const current=await view(user,ref);
      if (current.enabled!==true) return disabled();
      const row=current.order;
      check(row?.pack===pack && row.pence===reserved.pence && Number.isSafeInteger(row.expires) &&
        ['unbound','bound'].includes(row.state));
      const id=row.sessionId ?? (await stripe.checkout.sessions.create(sessionParams(reserved,row.expires,back,mode),
        {idempotencyKey:mode.idempotency+ref})).id;
      // Bind a fresh read. Never return the unchecked create response, even
      // when Stripe replays a cached success after a lost reply.
      const {url}=await issuer.bind(user.id,ref,id,body.confirmation,s=>hosted(s,ref,row,back,mode));
      const final=await view(user,ref);
      if (final.enabled!==true) return disabled();
      check(final.order?.state==='bound' && final.order.sessionId===id);
      return result({orderId:ref,url});
    } catch (err) {
      if (err?.code==='42501') return err.message==='Purchase limit reached'?result({error:'limit'}):disabled();
      return unavailable();
    }
  };
}

// Operator process only. No HTTP endpoint exposes these privileges. Each
// page is bounded and can be repeated. Only the verifier can release holds.
export async function pauseAndExpire({db,observer,stripe,after=null}) {
  check(after===null || uuid(after));
  // Do the stop first. A broken observer or missing provider cannot prevent
  // the write. An open transaction is unsafe even if sales were already off.
  const write=await db.query(`select scanborn_payments.pause_checkout(),
    pg_current_xact_id()::text as xid,pg_backend_pid() as writer`);
  const proof=write.rows[0];
  check(write.rows.length===1 && typeof proof.xid==='string' && /^[0-9]+$/.test(proof.xid) &&
    Number.isInteger(proof.writer) && proof.writer>0 && observer && db!==observer);
  const seen=await observer.query(`select pg_xact_status($1::xid8) as outcome,
    pg_backend_pid()<>$2 and not pg_is_in_recovery() as independent,accept_orders
    from scanborn_payments.settings where singleton`,[proof.xid,proof.writer]);
  check(seen.rows.length===1 && seen.rows[0].independent===true &&
    seen.rows[0].outcome==='committed' && seen.rows[0].accept_orders===false);
  const {rows}=await db.query('select * from scanborn_payments.paused_sessions($1)',[after]);
  check(Array.isArray(rows) && rows.length<=26);
  let cursor=after;
  for (const r of rows) {
    check(uuid(r.order_id) && (cursor===null || cursor<r.order_id) &&
      typeof r.session_id==='string' && /^cs_live_[a-zA-Z0-9]{1,200}$/.test(r.session_id) &&
      prices.has(r.pack) && r.pence===prices.get(r.pack));
    cursor=r.order_id;
  }
  const results=[];
  for (const r of rows.slice(0,25)) {
    let status;
    try {
      status=await examine(stripe,r.order_id,{...r,sessionId:r.session_id},true);
    } catch { status='error'; }
    results.push({orderId:r.order_id,status});
  }
  return {results,next:rows.length>25?results.at(-1).orderId:null};
}
