// Drive the actual loopback service with a disposable database. Both Stripe
// API requests and browser visits to hosted checkout terminate in this file.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {randomUUID,createHmac} from 'node:crypto';
import {createRequire} from 'node:module';
import {startSandbox} from './server.mjs';
import {openSandboxDatabase} from './database.mjs';
import {createSandboxProvider,createStripeProvider} from '../../supabase/functions/_shared/stripe-provider.mjs';
import {createSandboxCheckout} from '../../supabase/functions/scanborn-checkout/service.mjs';
import {createWalletBridge} from '../../supabase/functions/_shared/stripe-wallet.mjs';

const id=prefix=>prefix+randomUUID().replaceAll('-','');
const config=()=>({issuerKey:id('rk_test_'),verifierKey:id('rk_test_'),signingSecret:id('whsec_')});
const money=[[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]];
const purpose='scanborn_st_wallet_sandbox';

test('sandbox constructors refuse live credentials, public origins and production crossover',async()=>{
  const options={...config(),request:()=>assert.fail('Unexpected Stripe traffic')};
  const live=id('rk_live_');
  for (const key of [live,id('sk_test_'),id('rk_live_'),'',null]) {
    for (const role of ['issuer','verifier']) assert.throws(()=>createSandboxProvider({key,role}));
  }
  for (const origin of ['https://scanbornmonsters.com','http://127.0.0.1:4243.invalid','http://0.0.0.0:4243'])
    assert.throws(()=>createSandboxCheckout({},origin));
  await assert.rejects(startSandbox({...options,issuerKey:options.verifierKey}));
  await assert.rejects(startSandbox({...options,verifierKey:live}));
  assert.throws(()=>createStripeProvider({role:'issuer',key:options.issuerKey,mode:'test'}));
  const provider=createStripeProvider({role:'verifier',key:live,request:options.request});
  const bridge=createWalletBridge({db:{query:options.request},stripe:provider,signingSecret:options.signingSecret});
  await assert.rejects(bridge.reconcile(id('cs_test_')));
  await assert.rejects(provider.checkout.sessions.retrieve(id('cs_test_')));
});

test('the database independently rejects live IDs and separates issuer and verifier rights',async t=>{
  const db=await openSandboxDatabase();
  t.after(db.close);
  const {id,sessionId}=db.user;
  const ref=randomUUID(), pack='st_100', denied={code:'42501'};
  await assert.rejects(db.verifier.query('select scanborn_payments.reserve($1,$2,$3)',[id,ref,pack]),denied);
  await assert.rejects(db.issuer.query('select scanborn_payments.order_state(null,$1)',[ref]),denied);
  for (const client of [db.verifier,db.issuer]) {
    await assert.rejects(client.query('select * from scanborn_payments.orders'),denied);
    await assert.rejects(client.query('update scanborn_payments.settings set accept_orders=true'),denied);
  }
  await db.issuer.query('select scanborn_payments.reserve($1,$2,$3)',[id,ref,pack]);
  const {rows:[{view}]}=await db.issuer.query('select scanborn_payments.checkout_view($1,$2,$3) as view',
    [id,sessionId,ref]);
  const consent={confirmed:true,termsVersion:'UK-01',earlySupply:true,cancelRight:true,
    orderId:ref,pack,units:100,currency:'gbp',pence:99};
  await assert.rejects(db.issuer.query('select scanborn_payments.bind_session($1,$2,$3,$4,$5,$6,$7)',
    [id,ref,pack,'cs_live_Example',99,view.order.expires,JSON.stringify(consent)]),{code:'23514'});
  assert.equal((await db.wallet()).balance,0);
});

function fixture(keys) {
  const sessions=new Map(), facts=new Map(), calls=[];
  const all=()=>[...sessions.values()];
  const find=order=>all().find(s=>s.client_reference_id===order);
  async function request(url,init) {
    const api=new URL(url), path=api.pathname;
    assert.equal(api.origin,'https://api.stripe.com');
    assert.equal(init.redirect,'error');
    const issuer=init.headers.Authorization==='Bearer '+keys.issuerKey;
    if (!issuer) assert.equal(init.headers.Authorization,'Bearer '+keys.verifierKey);
    calls.push([issuer,path]);
    if (path==='/v1/checkout/sessions') {
      assert.ok(issuer && init.method==='POST');
      const form=init.body, ref=form.get('client_reference_id');
      assert.equal(init.headers['Idempotency-Key'],'scanborn-st-sandbox-1-'+ref);
      assert.equal(form.get('managed_payments[enabled]'),'false');
      assert.equal(form.get('payment_method_options[card][request_three_d_secure]'),'automatic');
      assert.equal(form.get('adaptive_pricing[enabled]'),'false');
      const metadata={};
      for (const name of ['purpose','order_id','pack_id']) {
        metadata[name]=form.get('metadata['+name+']');
        assert.equal(metadata[name],form.get('payment_intent_data[metadata]['+name+']'));
      }
      assert.equal(metadata.purpose,purpose);
      assert.equal(metadata.order_id,ref);
      if (find(ref)) return Response.json(find(ref));
      const sid=id('cs_test_');
      const session={object:'checkout.session',id:sid,mode:form.get('mode'),livemode:false,
        client_reference_id:ref,metadata,status:'open',payment_status:'unpaid',payment_intent:null,
        amount_total:Number(form.get('line_items[0][price_data][unit_amount]')),
        currency:form.get('line_items[0][price_data][currency]'),ui_mode:'hosted_page',
        created:Math.floor(Date.now()/1000),expires_at:Number(form.get('expires_at')),
        success_url:form.get('success_url'),cancel_url:form.get('cancel_url'),
        url:'https://checkout.stripe.com/c/pay/'+sid+'#test',after_expiration:null,recovered_from:null,
        payment_method_types:[form.get('allowed_payment_method_types[0]')],
        payment_method_options:{card:{request_three_d_secure:form.get('payment_method_options[card][request_three_d_secure]')}}};
      sessions.set(sid,session);
      return Response.json(session);
    }
    const session=sessions.get(path.split('/')[4]);
    if (session) {
      if (path.endsWith('/expire')) {
        assert.ok(issuer && init.method==='POST');
        Object.assign(session,{status:'expired',payment_intent:null});
      }
      if (!issuer) assert.equal(api.searchParams.get('expand[]'),'payment_intent.latest_charge');
      return Response.json(session);
    }
    assert.ok(!issuer && init.method==='GET');
    if (path.startsWith('/v1/charges/')) {
      const pi=all().map(s=>s.payment_intent).find(p=>p?.latest_charge?.id===path.split('/').at(-1));
      return Response.json({...pi.latest_charge,payment_intent:pi});
    }
    assert.ok(['/v1/refunds','/v1/disputes'].includes(path));
    const rows=facts.get(api.searchParams.get('charge'))??[];
    return Response.json({object:'list',has_more:false,data:rows.filter(row=>path==='/v1/'+row.object+'s')});
  }
  function capture(session) {
    const amount=session.amount_total, payment=id('pi_');
    const charge={object:'charge',id:id('ch_'),livemode:false,payment_intent:payment,amount,
      currency:'gbp',amount_captured:amount,amount_refunded:0,refunded:false,disputed:false,
      status:'succeeded',captured:true,paid:true,outcome:{type:'authorized',risk_level:'normal'}};
    Object.assign(session,{status:'complete',payment_status:'paid',payment_intent:{
      id:payment,object:'payment_intent',status:'succeeded',livemode:false,amount,amount_received:amount,
      currency:'gbp',metadata:{...session.metadata},latest_charge:charge}});
    return charge;
  }
  return {request,all,find,sessions,facts,calls,capture};
}

test('verified Stripe sandbox on loopback with disposable PostgreSQL',{timeout:90000},async t=>{
  const keys=config(), stripe=fixture(keys);
  const {origin,token,close}=await startSandbox({...keys,request:stripe.request});
  t.after(close);
  const headers={'Content-Type':'application/json',Origin:origin,Authorization:'Bearer '+token};
  const post=(body,extra={})=>fetch(origin+'/api',{method:'POST',headers:{...headers,...extra},body:JSON.stringify(body)});
  const call=async body=>{
    const response=await post(body);
    assert.equal(response.status,200,JSON.stringify(body.action));
    return response.json();
  };
  const wallet=()=>call({action:'wallet'});
  const {userId:expectedUser,balance}=await wallet();
  assert.equal(balance,0);
  const order=(action,options)=>call({action,expectedUser,...options});
  async function hook(object,type='checkout.session.completed',live=false,tamper=false) {
    const body=JSON.stringify({object:'event',id:id('evt_'),type,livemode:live,data:{object}},null,2);
    const now=Math.floor(Date.now()/1000);
    const sig=createHmac('sha256',keys.signingSecret).update(now+'.'+body).digest('hex');
    return (await fetch(origin+'/webhook',{method:'POST',body:tamper?body+' ':body,
      headers:{'Content-Type':'application/json','Stripe-Signature':'t='+now+',v1='+sig}})).status;
  }
  async function open(units,pence) {
    const orderId=randomUUID(),pack='st_'+units;
    const {terms,...price}=await order('quote',{orderId,pack});
    assert.deepEqual(price,{orderId,pack,units,pence,currency:'gbp'});
    const confirmation={...price,confirmed:true,termsVersion:terms.version,earlySupply:true,cancelRight:true};
    const link=await order('checkout',{confirmation}), s=stripe.find(orderId);
    assert.deepEqual(link,{orderId,url:s.url});
    assert.equal(s.success_url,origin+'/checkout-return#return/'+orderId);
    assert.equal(s.cancel_url,origin+'/checkout-return#back/'+orderId);
    assert.deepEqual(await order('checkout',{confirmation}),link);
    return s;
  }

  await t.test('one local tester only, no source files or user-specified recipient',async()=>{
    for (const extra of [{Authorization:''},{Origin:'https://scanbornmonsters.com'}])
      assert.equal((await post({action:'wallet'},extra)).status,403);
    assert.equal((await post({action:'recover',userId:randomUUID()})).status,400);
    assert.equal((await post({action:'availability',expectedUser:randomUUID()})).status,401);
    assert.equal((await fetch(origin+'/server.mjs')).status,404);
    assert.equal(stripe.calls.length,0);
  });

  await t.test('mobile browser → quote → Checkout → return → verified wallet credit',async()=>{
    const require=createRequire(new URL('../gifting/package.json',import.meta.url));
    const binary=require('@sparticuz/chromium').default;
    // Keep browser origin enforcement on for this genuine loopback test.
    const browser=await require('playwright').chromium.launch({headless:true,
      executablePath:await binary.executablePath(),args:binary.args.filter(x=>x!=='--disable-web-security')});
    try {
      const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,serviceWorkers:'block'});
      page.setDefaultTimeout(7000);
      await page.route('**/*',route=>{
        const request=route.request(), url=new URL(request.url());
        if (url.origin===origin) return route.continue();
        if (url.origin==='https://checkout.stripe.com' && !request.headers().authorization)
          return route.fulfill({contentType:'text/html',body:'Hosted checkout fixture'});
        return route.abort();
      });
      await page.goto(origin+'/#token='+token);
      await page.locator('#packs button').first().click();
      await page.check('#supply');
      await page.check('#rights');
      await page.click('#confirm');
      await page.waitForURL('https://checkout.stripe.com/**');
      const s=stripe.all()[0];
      assert.equal(page.url(),s.url);
      assert.equal(s.amount_total,99);
      stripe.capture(s);
      await page.goto(s.success_url);
      await page.getByText(/Awaiting wallet confirmation/).waitFor();
      assert.equal(await page.textContent('#balance'),'0 ST');
      assert.equal(await hook(s,undefined,true),400);
      assert.equal(await hook(s,undefined,false,true),400);
      assert.equal((await wallet()).balance,0);
      assert.deepEqual(await Promise.all([hook(s),hook(s)]),[200,200]);
      await page.click('#refresh');
      await page.locator('#balance').filter({hasText:'100 ST'}).waitFor();
      assert.equal(await page.textContent('#balance'),'100 ST');
    } finally { await browser.close(); }
  });

  await t.test('mixed payment data cannot credit a test wallet, including nested objects',async()=>{
    const s=await open(550,499),charge=stripe.capture(s);
    for (const item of [s,s.payment_intent,charge]) {
      item.livemode=true;
      assert.equal(await hook(s),503);
      item.livemode=false;
      assert.equal((await wallet()).balance,100);
    }
    s.payment_intent.status='requires_action';
    assert.equal(await hook(s),503);
    assert.equal((await wallet()).balance,100);
    s.payment_intent.status='succeeded';
    charge.amount_captured--;
    assert.equal(await hook(s),503);
    charge.amount_captured++;
    assert.equal((await wallet()).balance,100);
    assert.equal(await hook(s),200);
    assert.equal((await wallet()).balance,650);
  });

  await t.test('all five packs total 11,450 ST and missing notifications recover exactly once',async()=>{
    for (const [units,price] of money.slice(2)) {
      const s=await open(units,price);
      stripe.capture(s);
      if (units!==7000) assert.equal(await hook(s),200);
    }
    assert.equal((await wallet()).balance,4450);
    for (let i=0;i<2;i++) {
      const result=await call({action:'recover'});
      assert.equal(result.balance,11450);
      assert.equal(result.receipts.filter(r=>r.status==='delivered').length,5);
    }
    assert.equal(stripe.sessions.size,5);
  });

  await t.test('refunds and disputes use the fresh test charge and adjustment history',async()=>{
    const charge=stripe.all()[1].payment_intent.latest_charge;
    const refund={object:'refund',id:id('re_'),charge:charge.id,payment_intent:charge.payment_intent,
      amount:499,status:'succeeded',currency:'gbp'};
    Object.assign(charge,{amount_refunded:499,refunded:true});
    stripe.facts.set(charge.id,[refund]);
    assert.equal(await hook(refund,'refund.created'),200);
    assert.equal(await hook(refund,'refund.updated'),200);
    const result=await wallet();
    assert.equal(result.balance,10900);
    assert.equal(result.receipts.find(r=>r.pack==='st_550').status,'refunded');
    const other=stripe.all()[2].payment_intent.latest_charge;
    const dispute={object:'dispute',id:id('du_'),charge:other.id,payment_intent:other.payment_intent,
      amount:999,status:'needs_response',currency:'gbp',livemode:true};
    other.disputed=true;
    stripe.facts.set(other.id,[dispute]);
    assert.equal(await hook({...dispute,livemode:false},'charge.dispute.created'),503);
    assert.equal((await wallet()).balance,10900);
    dispute.livemode=false;
    assert.equal(await hook(dispute,'charge.dispute.created'),200);
    assert.equal((await wallet()).balance,9700);
    dispute.status='won';
    assert.equal(await hook(dispute,'charge.dispute.closed'),200);
    assert.equal((await wallet()).balance,10900);
  });

  await t.test('decline, cancellation and an expired test session grant nothing',async()=>{
    const s=await open(100,99), orderId=s.client_reference_id;
    s.payment_intent={object:'payment_intent',id:id('pi_'),livemode:false,metadata:s.metadata,
      amount:99,amount_received:0,currency:'gbp',status:'requires_payment_method',last_payment_error:{}};
    assert.equal((await order('status',{orderId})).status,'failed');
    assert.equal((await order('cancel',{orderId})).status,'cancelled');
    assert.equal(await hook(s,'checkout.session.expired'),200);
    assert.equal((await wallet()).balance,10900);
  });

  await t.test('a failed first lookup leaves older orders usable and later pages recoverable',async()=>{
    const pending=[];
    for(let i=0;i<27;i++) pending.push(await open(100,99));
    const sorted=[...pending].sort((a,b)=>a.client_reference_id.localeCompare(b.client_reference_id));
    const first=sorted[0], last=sorted.at(-1);
    // The first page has one inconsistent response. A later page holds
    // a valid payment whose delivery notification never arrived.
    first.livemode=true;
    stripe.capture(last);
    const page=await call({action:'recover'});
    assert.equal(page.incomplete,true);
    assert.equal(page.balance,11000);
    assert.equal(page.receipts.length,33);
    assert.equal(page.receipts.find(r=>r.orderId===last.client_reference_id).status,'delivered');
    first.livemode=false;
    const oldest=pending.find(s=>s!==last).client_reference_id;
    assert.equal(page.receipts.find(r=>r.orderId===oldest).status,'pending');
    assert.equal((await order('cancel',{orderId:oldest})).status,'cancelled');
    const retry=await call({action:'recover'});
    assert.equal(retry.incomplete,false);
    assert.equal(retry.balance,11000);
    assert.equal(retry.receipts.find(r=>r.orderId===oldest).status,'expired');
  });
});
