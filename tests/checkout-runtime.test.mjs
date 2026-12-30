// Real handlers and transport with synthetic Auth, PostgreSQL and Stripe.
// No network access, process environment, project connection or actual keys.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {paymentRuntime} from '../supabase/functions/_shared/checkout-runtime.mjs';
import {createCheckoutHandler,createReviewCheckout} from '../supabase/functions/scanborn-checkout/service.mjs';
import {createWebhookHandler} from '../supabase/functions/scanborn-payments-webhook/service.mjs';

const origin='https://scanbornmonsters.com';
const project='https://fixture.supabase.co';
const issuerDsn='postgres://scanborn_checkout.fixture:fake%21@local.pooler.supabase.com:6543/postgres';
const verifierDsn='postgresql://scanborn_verifier:fake@db.fixture.supabase.co:5432/postgres';
const stripeKey='rk_'+'live_'+'Issuer'.repeat(5);
const secret='whsec_'+'Fixture'.repeat(4);
const anon='sb_publishable_'+'Fixture'.repeat(5);
const user={id:randomUUID(),email_confirmed_at:new Date().toISOString(),is_anonymous:false,role:'authenticated'};
const sessionId=randomUUID();
const orderId=randomUUID();
const token=(claims={})=>'Bearer fixture.'+Buffer.from(JSON.stringify({
  role:'authenticated',session_id:sessionId,sub:user.id,exp:Math.floor(Date.now()/1000)+600,...claims
})).toString('base64url')+'.fixture';
const availability={action:'availability',expectedUser:user.id};
const quote={...availability,action:'quote',orderId,pack:'st_550'};
const confirmation={orderId,pack:quote.pack,units:550,currency:'gbp',pence:499,confirmed:true,termsVersion:"UK-01",earlySupply:true,cancelRight:true};
const checkout={...availability,action:'checkout',confirmation};

function fixture({role='issuer',override={},auth,query,provider,review=false}={}) {
  const env={
    SUPABASE_URL:project,SUPABASE_ANON_KEY:anon,SCANBORN_ORDERS:'enabled',
    SCANBORN_ISSUER_DATABASE_URL:issuerDsn,SCANBORN_ISSUER_STRIPE_KEY:stripeKey,
    SCANBORN_VERIFIER_DATABASE_URL:verifierDsn,SCANBORN_VERIFIER_WEBHOOK_SECRET:secret,
    SCANBORN_VERIFIER_STRIPE_KEY:'rk_'+'live_'+'Verifier'.repeat(4),
    ...override
  };
  const settings=[],pools=[],requests=[],queries=[];
  class Pool {
    constructor(config){ pools.push(config); }
    on(){}
    async query(sql,args) {
      queries.push({sql,args});
      if (query) return query(sql,args);
      throw Error('Unexpected DB request');
    }
  }
  const request=async(url,options)=>{
    requests.push({url,...options});
    if (url===project+'/auth/v1/user') return auth?auth():Response.json(user);
    if (provider) return provider(url,options);
    throw Error('Unexpected network request');
  };
  const handler=role==='verifier'?createWebhookHandler:review?createReviewCheckout:createCheckoutHandler;
  const serve=paymentRuntime({role,handler,request,Pool,env:name=>{
    settings.push(name);
    return env[name]??'';
  }});
  async function send(data=availability,{method='POST',headers={},raw}={}) {
    const h=new Headers({'Content-Type':'application/json'});
    if(role==='issuer') {
      h.set('Origin',origin);
      h.set('Authorization',token());
    }
    for (const [name,value] of Object.entries(headers)) {
      if (value===null) h.delete(name);
      else h.set(name,value);
    }
    const body=method==='POST'?(raw??JSON.stringify(data)):undefined;
    return serve(new Request('https://fixture.invalid/',{headers:h,body,method}));
  }
  return {send,requests,queries,pools,settings};
}

async function response(res,status,body) {
  assert.equal(res.status,status);
  assert.equal(res.headers.get('Cache-Control'),'no-store');
  assert.equal(res.headers.get('Referrer-Policy'),'no-referrer');
  assert.equal(res.headers.get('X-Content-Type-Options'),'nosniff');
  assert.deepEqual(await res.json(),body);
}

test('review entry point blocks real links even if all external switches are enabled',async()=>{
  const f=fixture({review:true,query:()=>({rows:[{result:{enabled:true,order:null}}]})});
  await response(await f.send(),200,{enabled:false});
  for (const payload of [quote,checkout]) await response(await f.send(payload),200,{error:'disabled'});
  assert.deepEqual([f.requests,f.queries],[[],[]]);
  await response(await f.send({...availability,action:'status',orderId}),200,{orderId,status:'unbound'});
  await response(await f.send({...availability,action:'cancel',orderId}),200,{orderId,status:'unbound'});
  assert.equal(f.queries.length,2);
});

test('checkout stays closed without explicit enablement and valid role-specific credentials',async()=>{
  for (const flag of [undefined,'','on','1','true','Enabled']) {
    const f=fixture({override:{SCANBORN_ORDERS:flag}});
    await response(await f.send(),200,{enabled:false});
    for (const payload of [quote,checkout]) await response(await f.send(payload),200,{error:'disabled'});
    assert.deepEqual([f.requests,f.queries],[[],[]]);
  }
  for (const override of [
    {SUPABASE_URL:'https://fixture.supabase.co.example.com'},
    {SUPABASE_URL:'http://fixture.supabase.co'},
    {SUPABASE_ANON_KEY:''},
    {SCANBORN_ISSUER_STRIPE_KEY:''},
    {SCANBORN_ISSUER_STRIPE_KEY:stripeKey.replace('_live_','_test_')},
    ...['',verifierDsn,issuerDsn+'?sslmode=disable',issuerDsn+'#fragment',
      issuerDsn.replace('scanborn_checkout','postgres'),issuerDsn.replace('fake%21',''),
      issuerDsn.replace('6543','5432'),issuerDsn.replace('.com:', '.com.invalid:'),
      issuerDsn.replace('/postgres','/another')].map(dsn=>({SCANBORN_ISSUER_DATABASE_URL:dsn}))
  ]) {
    const f=fixture({override});
    await response(await f.send(checkout),503,{error:'disabled'});
    assert.deepEqual([f.requests,f.queries],[[],[]]);
  }
  for (const override of [{SCANBORN_VERIFIER_WEBHOOK_SECRET:''},{SCANBORN_VERIFIER_DATABASE_URL:issuerDsn},
    {SCANBORN_VERIFIER_STRIPE_KEY:stripeKey.replace('_live_','_test_')}]) {
    const f=fixture({role:'verifier',override});
    await response(await f.send({}),503,{error:'disabled'});
    assert.deepEqual([f.requests,f.queries],[[],[]]);
  }
});

test('issuer requires the same Supabase project for Auth, public credentials and the database',async()=>{
  const direct=verifierDsn.replace('scanborn_verifier','scanborn_checkout');
  const legacy=(role,ref='fixture')=>'fixture.'+
    Buffer.from(JSON.stringify({role,ref})).toString('base64url')+'.fixture';
  for (const override of [
    {SUPABASE_URL:'https://different.supabase.co'},
    {SCANBORN_ISSUER_DATABASE_URL:issuerDsn.replace('.fixture:','.different:')},
    {SCANBORN_ISSUER_DATABASE_URL:direct.replace('.fixture.','.different.')},
    ...['fixture','not.a.jwt','sb_secret_'+'Fixture'.repeat(5),anon+'\r\n',
      legacy('service_role'),legacy('authenticated'),legacy('anon','different')]
      .map(value=>({SUPABASE_ANON_KEY:value}))
  ]) {
    const f=fixture({override});
    await response(await f.send(),503,{error:'disabled'});
    assert.deepEqual([f.requests,f.queries],[[],[]]);
  }
  const key=legacy('anon');
  const f=fixture({override:{SUPABASE_ANON_KEY:key,SCANBORN_ISSUER_DATABASE_URL:direct},
    query:()=>({rows:[{result:{enabled:true,order:null}}]})});
  await response(await f.send(),200,{enabled:true});
  assert.equal(f.requests[0].headers.apikey,key);
  assert.equal(f.pools[0].host,'db.fixture.supabase.co');
});

test('issuer allows the game origin only and bounds checkout bodies before authentication',async()=>{
  const f=fixture();
  const options=await f.send(null,{method:'OPTIONS'});
  assert.equal(options.status,204);
  assert.equal(options.headers.get('Access-Control-Allow-Origin'),origin);
  for (const value of [null,'null',origin+'.invalid','https://preview.pages.dev']) {
    const res=await f.send(checkout,{headers:{origin:value}});
    assert.equal(res.headers.get('Access-Control-Allow-Origin'),null);
    await response(res,403,{error:'disabled'});
  }
  await response(await f.send(null,{method:'GET'}),405,{error:'unavailable'});
  for (const options of [{raw:'{'},{raw:new Uint8Array([255])},{raw:' '.repeat(2050)},
    {headers:{'Content-Length':'2049'}},{headers:{'Content-Type':'text/plain'}}]) {
    await response(await f.send(availability,options),400,{error:'unavailable'});
  }
  for (const body of [null,[],{}, {...checkout,recipient:randomUUID()},
    {...quote,pack:'st_1'},{...checkout,confirmation:{...confirmation,pence:1}}]) {
    await response(await f.send(body),400,{error:'unavailable'});
  }
  assert.deepEqual([f.requests,f.queries],[[],[]]);
});

test('authentication rejects forged user, session and role details before any checkout lookup',async()=>{
  const disabled={error:'disabled'};
  const f=fixture();
  for (const auth of [null,'Basic ignored','Bearer abc','Bearer a.'+'a'.repeat(8192)+'.b']) {
    await response(await f.send(quote,{headers:{Authorization:auth}}),401,disabled);
  }
  assert.equal(f.requests.length,0);
  for (const claims of [{role:'anon'},{sub:randomUUID()},{exp:0},{exp:'tomorrow'},
    {session_id:null},{session_id:'malformed'}]) {
    await response(await f.send(quote,{headers:{Authorization:token(claims)}}),401,disabled);
  }
  await response(await f.send({...quote,expectedUser:randomUUID()}),401,disabled);
  assert.equal(f.queries.length,0);
  for (const auth of [
    ()=>Response.json(user,{status:401}),()=>new Response('{'),
    ()=>Response.redirect('https://example.invalid/'),()=>{throw Error(stripeKey);},
    ...[{email_confirmed_at:null},{is_anonymous:true},{role:'anon'},{id:randomUUID()}]
      .map(change=>()=>Response.json({...user,...change}))
  ]) {
    const denied=fixture({auth});
    await response(await denied.send(checkout),401,disabled);
    assert.equal(denied.queries.length,0);
    assert.equal(denied.requests.length,1);
  }
});

test('Auth verifies the same bearer, database checks the session and revocation stops issuance',async()=>{
  const authorization=token();
  const f=fixture({query:()=>{throw Object.assign(Error('Inactive session'),{code:'42501'});}});
  await response(await f.send(checkout,{headers:{Authorization:authorization}}),200,{error:'disabled'});
  assert.equal(f.requests.length,1);
  const [auth]=f.requests;
  assert.equal(auth.url,project+'/auth/v1/user');
  assert.deepEqual(auth.headers,{Authorization:authorization,apikey:anon});
  assert.equal(auth.redirect,'error');
  assert.equal(auth.cache,'no-store');
  assert.ok(auth.signal instanceof AbortSignal);
  assert.equal(f.queries.length,1);
  assert.match(f.queries[0].sql,/checkout_view/);
  assert.deepEqual(f.queries[0].args,[user.id,sessionId,orderId]);
  assert.ok(f.settings.every(k=>!k.includes('VERIFIER')));
  const [db]=f.pools;
  assert.equal(db.user,'scanborn_checkout.fixture');
  assert.equal(db.port,6543);
  assert.equal(db.password,'fake!');
  assert.equal(db.ssl.rejectUnauthorized,true);
  assert.ok(db.connectionTimeoutMillis>0 && db.query_timeout>0);
});

test('a paused issuer can inspect a bound order through the live-only transport without releasing a link',async()=>{
  const id='cs_live_Fixture';
  const f=fixture({override:{SCANBORN_ORDERS:'disabled'},
    query:()=>({rows:[{result:{enabled:false,order:{state:'bound',sessionId:id,pack:'st_550',pence:499}}}]}),
    provider:()=>Response.json({object:'checkout.session',id,livemode:true,mode:'payment',currency:'gbp',
      client_reference_id:orderId,amount_total:499,status:'open',payment_status:'unpaid',
      metadata:{purpose:'scanborn_st_wallet',order_id:orderId,pack_id:'st_550'},
      payment_intent:null,url:'https://checkout.stripe.com/c/pay/'+id})});
  await response(await f.send({...availability,action:'status',orderId}),200,{orderId,status:'pending'});
  assert.equal(f.queries.length,1);
  assert.equal(f.requests.length,2);
  const stripe=f.requests[1];
  assert.equal(stripe.url,'https://api.stripe.com/v1/checkout/sessions/'+id+'?expand%5B%5D=payment_intent');
  assert.equal(stripe.method,'GET');
  assert.equal(stripe.headers.Authorization,'Bearer '+stripeKey);
  assert.equal(stripe.headers.apikey,undefined);
  assert.equal(stripe.redirect,'error');
  await response(await f.send(checkout),200,{error:'disabled'});
  assert.equal(f.requests.length,2);
});

test('no connection or lookup with unrestricted Stripe keys or a verifier pointed at another project',async()=>{
  const pooled=issuerDsn.replace('scanborn_checkout','scanborn_verifier');
  const unrestricted=stripeKey.replace('rk_','sk_');
  for (const [role,override] of [
    ['issuer',{SCANBORN_ISSUER_STRIPE_KEY:unrestricted}],
    ['verifier',{SCANBORN_VERIFIER_STRIPE_KEY:unrestricted}],
    ['verifier',{SUPABASE_URL:''}],
    ['verifier',{SUPABASE_URL:'https://another.supabase.co'}],
    ['verifier',{SCANBORN_VERIFIER_DATABASE_URL:pooled.replace('.fixture:','.other:')}]
  ]) {
    const f=fixture({role,override});
    await response(await f.send({}),503,{error:'disabled'});
    assert.deepEqual([f.pools,f.requests,f.queries],[[],[],[]]);
  }
  const f=fixture({role:'verifier',override:{SCANBORN_VERIFIER_DATABASE_URL:pooled}});
  assert.equal(f.pools[0].user,'scanborn_verifier.fixture');
});

test('webhook rejects malformed, tampered and sandbox events before touching any provider or wallet',async()=>{
  const f=fixture({role:'verifier'});
  const no={received:false};
  assert.equal(f.pools[0].user,'scanborn_verifier');
  assert.equal(f.pools[0].ssl.rejectUnauthorized,true);
  assert.ok(f.settings.every(k=>k==='SUPABASE_URL' || k.startsWith('SCANBORN_VERIFIER_')));
  await response(await f.send(null,{method:'GET'}),405,no);
  await response(await f.send({}),400,no);
  const signature=body=>{
    const time=Math.floor(Date.now()/1000);
    return {'Stripe-Signature':'t='+time+',v1='+createHmac('sha256',secret).update(time+'.'+body).digest('hex')};
  };
  const event={object:'event',livemode:true,type:'checkout.session.completed',data:{object:{}}};
  const json=JSON.stringify(event);
  for (const options of [
    {raw:'{',headers:signature('{')},
    {raw:json+' ',headers:signature(json)},
    {raw:json,headers:{...signature(json),'Content-Type':'text/plain'}},
    {raw:' '.repeat(262145),headers:signature(json)},
    ...[{livemode:false},{account:'acct_fixture'},{context:'another'}].map(change=>{
      const raw=JSON.stringify({...event,...change});
      return {raw,headers:signature(raw)};
    })
  ]) await response(await f.send(null,options),400,no);
  assert.deepEqual([f.queries,f.requests],[[],[]]);
});
