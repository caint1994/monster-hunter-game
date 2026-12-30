import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createStripeProvider} from '../supabase/functions/_shared/stripe-provider.mjs';

// Every call uses an in-memory responder. No credentials or network requests.
const key='rk_'+'live_'+'Fixture'.repeat(4);
const base='https://api.stripe.com/v1/';
const session={object:'checkout.session',id:'cs_live_Fixture1',livemode:true};
const failed={message:'Stripe request unavailable'};
const provider=(role,request,options={})=>createStripeProvider({role,key,request,...options});

test('only explicitly assigned live roles with a server key can construct a transport',()=>{
  const request=()=>assert.fail('Unexpected request');
  for (const bad of [undefined,null,'',{},'rk_live_short',key+'\r\n',key.replace('live','test'),
      key.replace('rk_','pk_'),key.replace('rk_','sk_'),[key]]) {
    for (const role of ['issuer','verifier'])
      assert.throws(()=>provider(role,request,{key:bad}),failed);
  }
  for (const role of ['both','',undefined,'VERIFIER']) assert.throws(()=>provider(role,request),failed);
  for (const timeoutMs of [0,1.5,8001,Infinity]) assert.throws(()=>provider('issuer',request,{timeoutMs}),failed);
  const issuer=provider('issuer',request);
  const verifier=provider('verifier',request);
  assert.deepEqual(Object.keys(issuer),['checkout']);
  assert.deepEqual(Object.keys(verifier.checkout.sessions),['retrieve']);
  assert.ok(Object.isFrozen(verifier.checkout.sessions));
  assert.deepEqual(Object.keys(verifier.refunds),['list']);
});

test('a lost creation reply retries the same form and key while expiry has a separate key',async()=>{
  const calls=[];
  const {sessions}=provider('issuer',async(url,init)=>{
    calls.push({url,...init});
    if(calls.length===1) throw Error('Upstream failure: '+key);
    return Response.json(session);
  }).checkout;
  const params={mode:'payment',success_url:'https://scanbornmonsters.com/?x=%23&y=1+3',
    'line_items[0][price_data][product_data][name]':'Scanborn · 550 ST',
    'line_items[0][price_data][unit_amount]':499,'managed_payments[enabled]':false};
  const options={idempotencyKey:'scanborn-abc-123'};
  await assert.rejects(sessions.create(params,options),failed);
  assert.equal(calls.length,1);
  assert.deepEqual(await sessions.create(params,options),session);
  await sessions.retrieve(session.id,{});
  await sessions.expire(session.id);
  await sessions.expire(session.id);
  const endpoint=base+'checkout/sessions';
  assert.deepEqual(calls.map(x=>[x.method,x.url]),[
    ['POST',endpoint],['POST',endpoint],['GET',endpoint+'/'+session.id],
    ['POST',endpoint+'/'+session.id+'/expire'],['POST',endpoint+'/'+session.id+'/expire']
  ]);
  for (const call of calls) {
    assert.equal(call.headers.Authorization,'Bearer '+key);
    assert.equal(call.headers['Stripe-Version'],'2026-12-16.endive');
    assert.equal(call.redirect,'error');
    assert.equal(call.cache,'no-store');
    assert.ok(!call.url.includes(key));
    if (call.method==='POST') assert.equal(call.headers['Content-Type'],'application/x-www-form-urlencoded');
  }
  for(const call of calls.slice(0,2)) {
    assert.equal(call.headers['Idempotency-Key'],options.idempotencyKey);
    for(const [k,v] of Object.entries(params)) assert.equal(call.body.get(k),String(v));
  }
  assert.equal(String(calls[0].body),String(calls[1].body));
  assert.equal(calls[2].headers['Idempotency-Key'],undefined);
  assert.equal(calls[2].body,undefined);
  assert.equal(String(calls[3].body),'');
  assert.notEqual(calls[3].headers['Idempotency-Key'],options.idempotencyKey);
  assert.equal(calls[3].headers['Idempotency-Key'],calls[4].headers['Idempotency-Key']);
});

test('wallet lookups use exact expansions and paginate the original charge only',async()=>{
  const calls=[];
  const responses=[session,session,{object:'charge',id:'ch_Fixture1',livemode:true},
    {object:'payment_intent',id:'pi_Fixture1',livemode:true},
    {object:'review',id:'prv_Fixture1',livemode:true}];
  const request=async(url,init)=>{
    calls.push([init.method,url]);
    return Response.json(responses.shift()??{object:'list',data:[],has_more:false});
  };
  const verifier=provider('verifier',request);
  await provider('issuer',request).checkout.sessions.retrieve(session.id,{expand:['payment_intent']});
  await verifier.checkout.sessions.retrieve(session.id,{expand:['payment_intent.latest_charge']});
  await verifier.charges.retrieve('ch_Fixture1',{expand:['payment_intent']});
  await verifier.paymentIntents.retrieve('pi_Fixture1');
  await verifier.reviews.retrieve('prv_Fixture1');
  const page={charge:'ch_Fixture1',limit:100};
  await verifier.refunds.list(page);
  await verifier.refunds.list({...page,starting_after:'re_First'});
  await verifier.disputes.list({...page,starting_after:'du_First'});
  assert.deepEqual(calls,[
    'checkout/sessions/'+session.id+'?expand%5B%5D=payment_intent',
    'checkout/sessions/'+session.id+'?expand%5B%5D=payment_intent.latest_charge',
    'charges/ch_Fixture1?expand%5B%5D=payment_intent',
    'payment_intents/pi_Fixture1','reviews/prv_Fixture1',
    'refunds?charge=ch_Fixture1&limit=100','refunds?charge=ch_Fixture1&limit=100&starting_after=re_First',
    'disputes?charge=ch_Fixture1&limit=100&starting_after=du_First'
  ].map(s=>['GET',base+s]));
});

test('reject malformed identifiers, expansions, nested forms and missing retry keys locally',async()=>{
  let count=0;
  const request=async()=>{count++;return Response.json(session);};
  const {sessions}=provider('issuer',request).checkout;
  const verifier=provider('verifier',request);
  for(const bad of [undefined,'cs_test_Fixture','cs_live_../other',session.id+'?redirect',{},[session.id]]) {
    await assert.rejects(sessions.retrieve(bad),failed);
    await assert.rejects(sessions.expire(bad),failed);
  }
  for(const idempotencyKey of [undefined,'',{},'a'.repeat(256),'abc\nabc']) {
    await assert.rejects(sessions.create({mode:'payment'},{idempotencyKey}),failed);
  }
  await assert.rejects(sessions.create({mode:'payment',body:{}},{idempotencyKey:'abc'}),failed);
  await assert.rejects(verifier.charges.retrieve('ch_abc',{expand:['customer']}),failed);
  await assert.rejects(verifier.paymentIntents.retrieve('pi_abc?test'),failed);
  await assert.rejects(verifier.reviews.retrieve('prv_foo/approve'),failed);
  await assert.rejects(verifier.refunds.list({charge:'ch_abc',limit:101}),failed);
  await assert.rejects(verifier.disputes.list({charge:'ch_abc',limit:100,starting_after:'re_foo'}),failed);
  assert.equal(count,0);
});

test('invalid bodies, provider errors, redirects and wrong live objects never expose response details',async()=>{
  for(const response of [
    Response.redirect('https://example.invalid/'),Response.json({error:{message:key}},{status:400}),
    Response.json({error:{message:key}},{status:429}),Response.json({error:{message:key}},{status:503}),
    new Response(JSON.stringify(session)),new Response('{',{headers:{'content-type':'application/json'}}),
    Response.json({...session,oversized:'x'.repeat(2*1024*1024)}),Response.json({...session,livemode:false}),
    Response.json({...session,id:'cs_live_Other'}),Response.json({...session,object:'review'}),
    Response.json(null),Response.json([session])
  ]) {
    const issuer=provider('issuer',async()=>response);
    await assert.rejects(issuer.checkout.sessions.retrieve(session.id),err=>{
      assert.equal(err.message,failed.message);
      assert.equal(err.cause,undefined);
      assert.ok(!String(err.stack).includes(key));
      return true;
    });
  }
  const verifier=provider('verifier',async()=>Response.json({object:'list',data:{},has_more:true}));
  await assert.rejects(verifier.refunds.list({charge:'ch_abc',limit:1}),failed);
});

test('a timeout interrupts both a stalled request and a stalled response body',async()=>{
  for (const stalled of [new Promise(()=>{}),
    new Response(new ReadableStream({}),{headers:{'content-type':'application/json'}})]) {
    let signal;
    const issuer=provider('issuer',async(url,init)=>{signal=init.signal;return stalled;},{timeoutMs:15});
    await assert.rejects(issuer.checkout.sessions.retrieve(session.id),failed);
    assert.equal(signal.aborted,true);
  }
});
