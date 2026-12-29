// Offline boundary tests. Only in-memory Stripe and Supabase transports are injected.
// The companion database tests exercise the real PostgreSQL ownership and replay rules.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac, randomUUID} from 'node:crypto';
import {createHandler, PACKS} from '../supabase/functions/scanborn-stripe-test/service.mjs';

const site = 'https://scanbornmonsters.com';
const supabase = 'https://test.supabase.co';
const endpoint = supabase + '/functions/v1/scanborn-stripe-test';
const secret = 'whsec_' + 'fixture0'.repeat(3);
const key = 'sk_test_' + 'fixture0'.repeat(3);
const user = randomUUID();
const catalog = [[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]]
  .map(([units,pence]) => ({id:'st_'+units, units, pence}));
const json = (body, status = 200) => Response.json(body, {status});
const now = () => Math.floor(Date.now() / 1000);
const signature = (body, t = now()) =>
  't='+t+',v1='+createHmac('sha256', secret).update(t+'.'+body).digest('hex');

function fixture(t, config = {}) {
  const orders = new Map(), sessions = new Map(), keys = new Map();
  const creates = [], deliveries = [], unexpected = [];
  const account = {id:user, email:'tester@example.test', role:'authenticated',
    email_confirmed_at:new Date().toISOString(), is_anonymous:false};
  const failures = {};
  const balance = () => [...orders.values()].reduce((sum,row) =>
    sum + (row.status === 'paid' ? catalog.find(p=>p.id===row.pack).units : 0), 0);
  const rpc = (name, body) => {
    const {p_user, p_order, p_pack, p_session, p_status, p_amount} = body;
    let row = orders.get(p_order);
    const invalid = () => json({code:'22023'},400);
    if (name === 'event') {
      deliveries.push(body);
      if (!row || p_session !== row.sessionId || p_pack !== row.pack ||
          p_amount !== catalog.find(p=>p.id===row.pack).pence) return invalid();
      if (row.status !== 'paid' && (p_status === 'paid' || p_status === 'cancelled' ||
          row.status === 'pending' || (p_status === 'expired' && row.status === 'failed'))) row.status = p_status;
      return json({status:row.status, balance:balance()});
    }
    if (p_user !== user) return json({code:'42501'},403);
    if (name === 'wallet') return json({balance:balance(),order:row ?? null,history:[]});
    if (name === 'order') {
      if (row && row.pack !== p_pack) return invalid();
      if (!row) {
        row = {orderId:p_order, pack:p_pack, status:'pending', sessionId:null};
        orders.set(p_order,row);
      }
      return json(row);
    }
    if (name === 'attach') {
      if (!row || row.pack !== p_pack || (row.sessionId && row.sessionId !== p_session)) return invalid();
      row.sessionId = p_session;
      return json(row);
    }
    return null;
  };

  async function mockFetch(url, options) {
    const req = new Request(url, options);
    const {origin,pathname,searchParams} = new URL(req.url);
    if (origin === supabase && pathname === '/auth/v1/user' && req.method === 'GET') {
      return req.headers.get('authorization') === 'Bearer abc' ? json(account) : json({},401);
    }
    if (origin === supabase && pathname.startsWith('/rest/v1/rpc/scanborn_test_') && req.method === 'POST') {
      const name = pathname.split('scanborn_test_')[1];
      if (failures[name]) return json({message:'internal-only'},503);
      const result = rpc(name,await req.json());
      if (result) return result;
    }
    if (origin === 'https://api.stripe.com' && req.headers.get('authorization') === 'Bearer '+key) {
      if (req.headers.get('stripe-version') !== '2026-12-16.endive') unexpected.push('Incorrect Stripe version');
      if (failures.stripe) throw new Error('internal-only');
      if (pathname === '/v1/checkout/sessions' && req.method === 'POST') {
        const form = Object.fromEntries(new URLSearchParams(await req.text()));
        const idempotency = req.headers.get('idempotency-key');
        creates.push({form,idempotency});
        // Simulate a sandbox whose default Managed Payments setting rejects card filters.
        if (form['allowed_payment_method_types[0]'] && form['managed_payments[enabled]'] !== 'false') {
          return json({error:{type:'invalid_request_error',message:'Managed Payments conflict'}},400);
        }
        if (idempotency === failures.previousKey) {
          return json({error:{type:'idempotency_error'}},400);
        }
        // Endive rejects the legacy payment method parameter.
        if (failures.validation || Object.keys(form).some(k=>/^payment_method_types(\[|$)/.test(k))) {
          return json({error:{code:'parameter_unknown',message:'internal-only'}},400);
        }
        if (keys.has(idempotency)) return json(sessions.get(keys.get(idempotency)));
        const id = 'cs_test_'+randomUUID().replaceAll('-','');
        const session = {id,object:'checkout.session',mode:form.mode,ui_mode:'hosted_page',
          currency:form['line_items[0][price_data][currency]'],
          amount_total:Number(form['line_items[0][price_data][unit_amount]']),
          metadata:Object.fromEntries(['purpose','order_id','pack_id'].map(k=>[k,form['metadata['+k+']']])),
          client_reference_id:form.client_reference_id,livemode:false,status:'open',payment_status:'unpaid',
          payment_intent:'pi_'+id.slice(8),url:'https://checkout.stripe.com/c/pay/'+id,
          ...failures.created};
        sessions.set(id,session);
        keys.set(idempotency,id);
        return json(session);
      }
      if (pathname === '/v1/checkout/sessions' && req.method === 'GET') {
        return json({object:'list',data:[...sessions.values()].filter(s=>s.payment_intent===searchParams.get('payment_intent'))});
      }
      const match = pathname.match(/^\/v1\/checkout\/sessions\/([^/]+)(\/expire)?$/);
      if (match) {
        const session = sessions.get(match[1]);
        if (!session) return json({},404);
        if (match[2] && req.method === 'POST') {
          if (failures.race) pay(session);
          if (session.status !== 'open') return json({},400);
          session.status = 'expired';
          session.url = null;
          return json(session);
        }
        if (!match[2] && req.method === 'GET') return json(session);
      }
    }
    unexpected.push(req.method+' '+origin+pathname);
    return json({},500);
  }
  t.after(()=>assert.deepEqual(unexpected,[]));
  const handle = createHandler({key,secret,testers:[user],supabase,serviceKey:'fake',fetch:mockFetch,...config});
  const invoke = (body, headers={}) => handle(new Request(endpoint,{method:'POST',
    headers:{origin:site,authorization:'Bearer abc','content-type':'application/json',...headers},body:JSON.stringify(body)}));
  const checkout = (orderId=randomUUID(),pack='st_100') => invoke({action:'checkout',orderId,pack});
  async function open(pack) {
    const orderId = randomUUID();
    const response = await checkout(orderId,pack);
    assert.equal(response.status,200);
    const session = sessions.get(orders.get(orderId).sessionId);
    assert.equal((await response.json()).url,session.url);
    return session;
  }
  const post = (body,sig=signature(body)) => handle(new Request(endpoint+'/webhook',{method:'POST',
    headers:{'stripe-signature':sig,'content-type':'application/json'},body}));
  const notify = (session,type='checkout.session.completed',props={}) => post(event(session,type,props));
  return {account,balance,checkout,creates,deliveries,failures,handle,invoke,notify,open,orders,post,sessions};
}

const event = (object,type='checkout.session.completed',props={}) => JSON.stringify({
  id:'evt_'+randomUUID().replaceAll('-',''),object:'event',livemode:false,type,data:{object},...props
},null,2);
const pay = session => Object.assign(session,{status:'complete',payment_status:'paid',url:null});

test('all five packs use fixed GBP amounts and deliver from a signed webhook without a browser return',async t=>{
  const f = fixture(t);
  assert.deepEqual(PACKS,catalog);
  let total=0;
  for (const {id,pence,units} of catalog) {
    const session = await f.open(id);
    const {form,idempotency} = f.creates.at(-1);
    const orderId = session.client_reference_id;
    assert.ok(idempotency?.includes(orderId));
    assert.equal(form.mode,'payment');
    assert.equal(form['managed_payments[enabled]'],'false');
    assert.deepEqual(Object.entries(form).filter(([k])=>k.startsWith('allowed_payment_method_types')),
      [['allowed_payment_method_types[0]','card']]);
    assert.equal(form['line_items[0][quantity]'],'1');
    assert.equal(session.amount_total,pence);
    assert.equal(session.currency,'gbp');
    assert.deepEqual(session.metadata,{purpose:'scanborn_st_test',order_id:orderId,pack_id:id});
    for (const [name,value] of Object.entries(session.metadata)) {
      assert.equal(form['payment_intent_data[metadata]['+name+']'],value);
    }
    assert.equal(form.success_url,site+'/sandbox/checkout?result=success&order='+orderId);
    assert.equal(form.cancel_url,site+'/sandbox/checkout?result=cancel&order='+orderId);
    assert.ok(!JSON.stringify(form).includes(user));
    assert.equal(f.balance(),total);
    assert.ok((await f.notify(pay(session))).ok);
    total += units;
    assert.equal(f.balance(),total);
    const wallet = await (await f.invoke({action:'wallet',orderId})).json();
    assert.equal(wallet.balance,total);
    assert.deepEqual(wallet.order,{orderId,pack:id,status:'paid'});
    assert.ok(!JSON.stringify(wallet).includes(session.id));
  }
});

test('a previously rejected order gets one card checkout even if the old key is reserved',async t=>{
  const f=fixture(t), orderId=randomUUID();
  f.failures.previousKey='scanborn-test-'+orderId;
  f.failures.attach=true;
  assert.equal((await f.checkout(orderId)).status,502);
  assert.equal(f.orders.get(orderId).sessionId,null);
  assert.equal(f.sessions.size,1);
  f.failures.attach=false;
  assert.equal((await f.checkout(orderId)).status,200);
  assert.equal((await f.checkout(orderId)).status,200);
  assert.equal(f.creates.length,2);
  assert.notEqual(f.creates[0].idempotency,f.failures.previousKey);
  assert.deepEqual(f.creates[0],f.creates[1]);
  assert.equal(f.orders.size,1);
  assert.equal(f.sessions.size,1);
  assert.equal(f.balance(),0);
});

test('an API validation error leaves an unpaid order that can retry with the same key',async t=>{
  const f=fixture(t), orderId=randomUUID();
  f.failures.validation=true;
  const response=await f.checkout(orderId);
  assert.equal(response.status,502);
  assert.deepEqual(await response.json(),{error:'Sandbox request failed'});
  assert.equal(f.orders.get(orderId).status,'pending');
  assert.equal(f.orders.get(orderId).sessionId,null);
  assert.equal(f.sessions.size,0);
  assert.equal(f.balance(),0);
  f.failures.validation=false;
  assert.equal((await f.checkout(orderId)).status,200);
  assert.equal(f.creates.length,2);
  assert.equal(f.creates[0].idempotency,f.creates[1].idempotency);
  assert.equal(f.orders.size,1);
  assert.equal(f.sessions.size,1);
  assert.ok(f.sessions.has(f.orders.get(orderId).sessionId));
  assert.equal(f.balance(),0);
});

test('retries after a dropped attachment and concurrent checkouts reuse one session and credit',async t=>{
  const f = fixture(t), orderId = randomUUID();
  f.failures.attach = true;
  assert.ok(!(await f.checkout(orderId)).ok);
  f.failures.attach = false;
  const responses = await Promise.all([f.checkout(orderId),f.checkout(orderId)]);
  const [a,b] = await Promise.all(responses.map(r=>r.json()));
  assert.ok(a.url && a.url===b.url);
  assert.equal(f.sessions.size,1);
  assert.equal(new Set(f.creates.map(c=>c.idempotency)).size,1);
  const session = pay([...f.sessions.values()][0]);
  const first=event(session);
  const deliveries = await Promise.all([f.post(first),f.post(first),f.notify(session),f.notify(session,'checkout.session.async_payment_succeeded')]);
  assert.ok(deliveries.every(r=>r.ok));
  assert.equal(f.balance(),100);
  assert.ok(!(await f.checkout(orderId)).ok);
});

test('a return retrieves Stripe state and never credits an open session from a query string',async t=>{
  const f=fixture(t), session=await f.open(), orderId=session.client_reference_id;
  const wallet=async()=> (await f.invoke({action:'wallet',orderId})).json();
  assert.equal((await wallet()).balance,0);
  assert.equal((await f.invoke({action:'wallet',orderId,result:'success'})).status,400);
  assert.ok(!(await f.invoke({action:'cancel',orderId:randomUUID()})).ok);
  assert.equal((await f.checkout(orderId,'st_550')).status,400);
  assert.equal((await (await f.checkout(orderId)).json()).url,session.url);
  assert.equal(f.creates.length,1);
  assert.equal(f.balance(),0);
  pay(session);
  assert.equal((await wallet()).balance,100);
  assert.ok((await f.notify(session)).ok);
  assert.equal(f.balance(),100);
});

test('declined card and asynchronous failure deliver nothing, even with a forged success event',async t=>{
  const f = fixture(t), session = await f.open();
  const intent = {id:session.payment_intent,object:'payment_intent',livemode:false,currency:'gbp',
    amount:session.amount_total,status:'requires_payment_method',metadata:session.metadata};
  assert.ok((await f.notify(intent,'payment_intent.payment_failed')).ok);
  assert.equal(f.orders.get(session.client_reference_id).status,'failed');
  assert.ok((await f.notify(session,'checkout.session.async_payment_failed')).ok);
  await f.notify(pay({...session}));
  const wallet = await (await f.invoke({action:'wallet',orderId:session.client_reference_id})).json();
  assert.equal(wallet.balance,0);
  assert.equal(f.deliveries.filter(x=>x.p_status==='paid').length,0);
  assert.ok((await f.notify(pay(session))).ok);
  assert.equal(f.balance(),100);
});

test('cancellation expires the hosted session, a late payment race uses authoritative Stripe state',async t=>{
  const f = fixture(t), session = await f.open();
  const cancel = orderId=>f.invoke({action:'cancel',orderId});
  const result = await (await cancel(session.client_reference_id)).json();
  assert.equal(session.status,'expired');
  assert.equal(result.order.status,'cancelled');
  assert.ok((await f.notify(session,'checkout.session.expired')).ok);
  assert.equal(f.orders.get(session.client_reference_id).status,'cancelled');
  assert.equal(f.balance(),0);
  const other = await f.open('st_550');
  f.failures.race=true;
  const raced = await (await cancel(other.client_reference_id)).json();
  assert.equal(raced.order.status,'paid');
  assert.equal(f.balance(),550);
});

test('raw-body signatures require a fresh timestamp and support rotated v1 signatures',async t=>{
  const f = fixture(t), body = event(pay(await f.open()));
  const good = signature(body);
  for (const sig of ['',signature(body+' '),signature(body,now()-360),signature(body,now()+360),good.replace('v1=','v0=')]) {
    assert.ok(!(await f.post(body,sig)).ok);
  }
  assert.equal(f.deliveries.length,0);
  assert.ok((await f.post(body,good.replace(',v1=',',v1='+'a'.repeat(64)+',v1='))).ok);
  assert.equal(f.balance(),100);
});

test('untrusted browser requests, unknown packs and client-provided values never reach Stripe',async t=>{
  const f = fixture(t);
  const body={action:'checkout',orderId:randomUUID(),pack:'st_100'};
  assert.equal((await f.invoke(body,{authorization:''})).status,401);
  assert.ok(!(await f.invoke(body,{authorization:'Bearer invalid'})).ok);
  assert.ok(!(await f.invoke(body,{origin:'https://scanbornmonsters.pages.dev'})).ok);
  for (const extra of [{pack:'st_1'},{orderId:'x'},{pence:1},{units:7000},{userId:randomUUID()},{action:'paid'}]) {
    assert.equal((await f.invoke({...body,...extra})).status,400);
  }
  f.account.email_confirmed_at=null;
  assert.ok(!(await f.invoke(body)).ok);
  assert.equal(f.orders.size,0);
  assert.equal(f.creates.length,0);
  const outsider=fixture(t,{testers:[randomUUID()]});
  assert.equal((await outsider.checkout()).status,403);
  assert.equal(outsider.creates.length,0);
});

test('only the game origin can preflight and oversized request bodies are rejected',async t=>{
  const f=fixture(t);
  const preflight=origin=>f.handle(new Request(endpoint,{method:'OPTIONS',headers:{origin}}));
  const game=await preflight(site);
  assert.equal(game.status,204);
  assert.equal(game.headers.get('access-control-allow-origin'),site);
  assert.match(game.headers.get('access-control-allow-headers'),/authorization/);
  assert.equal(game.headers.get('cache-control'),'no-store');
  const preview=await preflight('https://scanbornmonsters.pages.dev');
  assert.equal(preview.status,403);
  assert.equal(preview.headers.get('access-control-allow-origin'),null);
  assert.equal((await f.invoke({action:'wallet',orderId:'0'.repeat(2049)})).status,413);
  assert.equal((await f.post('0'.repeat(256*1024+1))).status,413);
  assert.equal(f.deliveries.length,0);
});

test('missing configuration or a live key fails closed, without any checkout',async t=>{
  for (const config of [{key:''},{secret:''},{testers:[]},{key:key.replace('_test_','_live_')},{key:key.replace('sk_test_','rk_live_')}]) {
    const f=fixture(t,config);
    assert.equal((await f.checkout()).status,503);
    assert.equal(f.creates.length,0);
  }
});

test('a live event, mismatched session, amount or currency never grants a test credit',async t=>{
  const f=fixture(t), session=pay(await f.open());
  assert.equal((await f.notify(session,'checkout.session.completed',{livemode:true})).status,400);
  const original=structuredClone(session);
  for (const changes of [{livemode:true},{mode:'subscription'},{currency:'usd'},{amount_total:1},
    {client_reference_id:randomUUID()},{metadata:{...original.metadata,pack_id:'st_7000'}},
    {metadata:{...original.metadata,purpose:'other'}}]) {
    Object.assign(session,original,changes);
    await f.notify(session);
  }
  assert.equal(f.balance(),0);
  assert.equal(f.deliveries.filter(d=>d.p_status==='paid').length,0);
});

test('upstream errors do not leak credentials or grant tokens, a later webhook retry succeeds',async t=>{
  const f=fixture(t), session=pay(await f.open());
  for (const type of ['stripe','event']) {
    f.failures[type]=true;
    const response=await f.notify(session);
    assert.ok(response.status>=500);
    const text=await response.text();
    assert.ok(![secret,key,'internal-only'].some(s=>text.includes(s)));
    assert.equal(f.balance(),0);
    f.failures[type]=false;
  }
  assert.ok((await f.notify(session)).ok);
  assert.equal(f.balance(),100);
});

test('verified hosted URLs preserve opaque paths, queries and fragments on create and resume',async t=>{
  const f=fixture(t), orderId=randomUUID();
  const url='https://checkout.stripe.com/c/pay/opaque-example?locale=en-GB#test-fragment';
  f.failures.created={url};
  const expected={url,testMode:true,orderId};
  assert.deepEqual(await (await f.checkout(orderId)).json(),expected);
  const session=f.sessions.get(f.orders.get(orderId).sessionId);
  session.ui_mode='hosted';
  session.url=null;
  assert.equal((await f.checkout(orderId)).status,502);
  session.url=url;
  assert.deepEqual(await (await f.checkout(orderId)).json(),expected);
  assert.equal(f.creates.length,1);
  assert.equal(f.balance(),0);
});

test('the checkout redirect must point to Stripe test mode',async t=>{
  const host='https://checkout.stripe.com';
  const urls=[null,'','masked',host,host+'.example.test/pay',host+':8443/pay',
    'https://user:pass@checkout.stripe.com/pay','http://checkout.stripe.com/pay',
    'blob:'+host+'/pay',host+'/c/pay/cs_live_fixture',host+'/pay/%63s_live_fixture',
    host+'/c/pay/cs_test_other',host+'/%'];
  const warn=t.mock.method(console,'warn',()=>{});
  for (const bad of [{livemode:true},{id:'cs_live_fixture'},{ui_mode:'embedded'},...urls.map(url=>({url}))]) {
    const f=fixture(t);
    f.failures.created=bad;
    const result=await f.checkout();
    assert.equal(result.status,502);
    assert.deepEqual(await result.json(),{error:'Sandbox request failed'});
    assert.equal(f.balance(),0);
  }
  const reasons=warn.mock.calls.map(({arguments:args})=>{
    assert.equal(args.length,2);
    assert.equal(args[0],'Stripe sandbox blocked');
    return args[1];
  });
  assert.deepEqual(new Set(reasons),new Set(['session_mismatch','ui_mode','missing_url',
    'invalid_url','url_origin','url_session']));
});
