// Full HTTP handlers + Stripe request encoder + isolated PostgreSQL. Network
// dependencies terminate in this fixture. Never consult a real account.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createCheckoutHandler,pauseAndExpire} from '../supabase/functions/scanborn-checkout/service.mjs';
import {createWebhookHandler} from '../supabase/functions/scanborn-payments-webhook/service.mjs';
import {createStripeProvider} from '../supabase/functions/_shared/stripe-provider.mjs';
import {checkPaymentShutdown} from './payment-shutdown-db.mjs';
import {checkAdultGateway} from './adult-gateway-db.mjs';
import {playerAuth} from '../supabase/functions/_shared/checkout-runtime.mjs';

const site='https://scanbornmonsters.com';
const supabase='https://fixture.supabase.co';
const packs=[[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]];
const id=prefix=>prefix+randomUUID().replaceAll('-','');
const json=data=>Response.json(data);
function accept({terms,...price}) {
  assert.equal(terms.version,'UK-01');
  assert.match(terms.earlySupply,/as soon as payment is verified/);
  assert.match(terms.cancelRight,/lose my 14-day right/);
  assert.match(terms.text,/random monsters/);
  return {...price,confirmed:true,termsVersion:terms.version,earlySupply:true,cancelRight:true};
}

export async function checkCheckoutGateway({check,newClient,owner,ids,a,issuerA,issuerB,first,second,secret,sessions,
  records,reviews,pay,wallet,rpc,event,enabled,refund,notify,dispute}) {
  const logins={};
  await owner.query('create table auth.sessions (id uuid primary key,user_id uuid,not_after timestamptz)');
  for (const [user,uid] of Object.entries(ids)) {
    logins[user]=randomUUID();
    await owner.query('insert into auth.sessions values($1,$2,null)',[logins[user],uid]);
  }
  const expires=Math.floor(Date.now()/1000)+600;
  function bearer(user) {
    const claims={sub:ids[user],role:'authenticated',session_id:logins[user],exp:expires};
    return 'Bearer fixture.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.signed';
  }
  const authenticate=playerAuth({supabase,anon:'sb_publishable_'+'Fixture'.repeat(5),request:async(url,options)=>{
    assert.equal(url,supabase+'/auth/v1/user');
    const name=Object.keys(ids).find(n=>bearer(n).split('.')[1]===options.headers.Authorization.split('.')[1]);
    return json({id:ids[name],role:'authenticated',email_confirmed_at:'now',is_anonymous:false});
  }});
  const setup=()=>{
    const made=new Map(),traffic=[],controls={};
    async function request(url,options) {
      const req=new Request(url,options), u=new URL(url), path=u.pathname;
      assert.equal(u.origin,'https://api.stripe.com');
      assert.equal(req.redirect,'error');
      const sid=path.split('/')[4];
      traffic.push([req.method,path]);
      if (path==='/v1/checkout/sessions' && req.method==='POST') {
        const key=req.headers.get('idempotency-key'),body=await req.text(),form=new URLSearchParams(body);
        const ref=form.get('client_reference_id');
        if (made.has(ref)) {
          const prior=made.get(ref);
          assert.equal(key,prior.key);
          assert.equal(body,prior.body);
          return json(prior.s);
        }
        const metadata={};
        for (const field of ['order_id','pack_id','purpose']) {
          metadata[field]=form.get('metadata['+field+']');
          assert.equal(form.get('payment_intent_data[metadata]['+field+']'),metadata[field]);
        }
        const sid=id('cs_live_');
        const s={object:'checkout.session',livemode:true,mode:form.get('mode'),metadata,
          client_reference_id:ref,id:sid,created:Math.floor(Date.now()/1000),expires_at:+form.get('expires_at'),
          success_url:form.get('success_url'),cancel_url:form.get('cancel_url'),
          payment_method_types:[form.get('allowed_payment_method_types[0]')],recovered_from:null,after_expiration:null,
          payment_method_options:{card:{request_three_d_secure:form.get('payment_method_options[card][request_three_d_secure]')}},
          currency:form.get('line_items[0][price_data][currency]'),amount_total:+form.get('line_items[0][price_data][unit_amount]'),
          url:'https://checkout.stripe.com/c/pay/'+sid+'?locale=en-GB#fixture%2Btest',
          status:'open',payment_status:'unpaid',payment_intent:null};
        made.set(ref,{body,key,s,form});
        sessions.set(sid,s);
        await controls.created?.(s);
        return json(s);
      }
      const s=sessions.get(sid);
      if (path==='/v1/checkout/sessions/'+sid && req.method==='GET' && s) {
        const pi=s.payment_intent;
        if (u.searchParams.get('expand[]')==='payment_intent' && pi?.latest_charge?.id)
          return json({...s,payment_intent:{...pi,latest_charge:pi.latest_charge.id}});
        return json(s);
      }
      if (path==='/v1/checkout/sessions/'+sid+'/expire' && req.method==='POST' && s) {
        await controls.expiring?.(s);
        if (s.status!=='open') return new Response(null,{status:400});
        s.status='expired';
        if (controls.retainDecline) s.payment_intent.status='canceled';
        else s.payment_intent=null;
        return json(s);
      }
      if (path==='/v1/refunds' || path==='/v1/disputes') {
        const facts=records.get(u.searchParams.get('charge'))||[];
        return json({object:'list',data:facts.filter(r=>path==='/v1/'+r.object+'s'),has_more:false});
      }
      if (path.startsWith('/v1/reviews/')) return json(reviews.get(path.split('/').pop()));
      if (path.startsWith('/v1/charges/')) {
        const pi=[...sessions.values()].map(s=>s.payment_intent).find(p=>p?.latest_charge?.id===path.split('/').pop());
        return json({...pi.latest_charge,payment_intent:pi});
      }
      throw new Error('Unexpected offline provider operation');
    }
    const provider=role=>createStripeProvider({key:id('rk_live_'),role,request});
    const stripe=provider('issuer');
    const make=(db,enabled)=>createCheckoutHandler({db,stripe,authenticate,enabled});
    const primary=make(issuerA,true), other=make(issuerB,true), off=make(issuerA);
    const call=async(body,user='alice',handler=primary)=>{
      const response=await handler(new Request(supabase+'/functions/v1/scanborn-checkout',{
        method:'POST',headers:{Origin:site,Authorization:bearer(user),'Content-Type':'application/json'},
        body:JSON.stringify({expectedUser:ids[user],...body})
      }));
      assert.equal(response.headers.get('cache-control'),'no-store');
      return response.json();
    };
    const hooks=[first,second].map(db=>createWebhookHandler({db,stripe:provider('verifier'),signingSecret:secret}));
    const hook=async([body,signature],i=0)=>{
      const res=await hooks[i](new Request(supabase+'/functions/v1/scanborn-payments-webhook',{
        method:'POST',headers:{'Stripe-Signature':signature,'Content-Type':'application/json'},body
      }));
      assert.deepEqual(await res.json(),{received:res.ok});
      return res.status;
    };
    const offer=async(units=100,user='alice')=>{
      const orderId=randomUUID(),pack='st_'+units;
      const quote=await call({action:'quote',orderId,pack},user);
      assert.deepEqual(quote,{orderId,pack,pence:new Map(packs).get(units),units,currency:'gbp',terms:quote.terms});
      return {action:'checkout',confirmation:accept(quote)};
    };
    async function start(units=100,user='alice') {
      const body=await offer(units,user),result=await call(body,user);
      const {orderId}=body.confirmation;
      assert.equal(result.orderId,orderId);
      const {s}=made.get(orderId);
      assert.deepEqual(result,{orderId,url:s.url});
      return s;
    }
    const status=(s,action='status',user='alice',handler=primary)=>
      call({action,orderId:s.client_reference_id},user,handler).then(r=>r.status);
    return {call,hook,offer,start,status,traffic,made,controls,off,other,stripe};
  };

  await checkPaymentShutdown({check,setup,newClient,owner,event,pay,wallet,enabled,ids,issuerA,first,a});

  await checkAdultGateway({check,newClient,owner,ids,issuerA,first,logins,setup,enabled,wallet,rpc,
    pay,event,packs,refund,notify,dispute});

  await check('real checkout stays closed by default and requires a current adult login even with sales enabled',async()=>{
    const {call,offer,traffic,off}=setup();
    const access={action:'availability'};
    assert.deepEqual(await call(access,'alice',off),{enabled:false});
    assert.deepEqual(await call(await offer(),'alice',off),{error:'disabled'});
    assert.deepEqual(await call(access),{enabled:true});
    assert.deepEqual(await call(access,'developer'),{enabled:false});
    assert.deepEqual(await call({...access,expectedUser:ids.bob}),{error:'disabled'});
    await owner.query("update auth.sessions set not_after=now()-interval '1 hour' where user_id=$1",[ids.alice]);
    assert.deepEqual(await call(access),{error:'disabled'});
    await owner.query('update auth.sessions set not_after=null where user_id=$1',[ids.alice]);
    await enabled(false);
    assert.deepEqual(await call(access),{enabled:false});
    assert.equal(traffic.length,0);
  });

  await check('UK terms list the same one-off GBP prices as the issuer without reserving a purchase',async()=>{
    const terms=await readFile(new URL('../docs/uk-purchase-terms.md',import.meta.url),'utf8');
    const rows=[...terms.matchAll(/^\| ([0-9,]+) ST \| £(\d+)\.(\d{2}) \|$/gm)]
      .map(([,amount,pounds,pennies])=>[Number(amount.replaceAll(',','')),Number(pounds)*100+Number(pennies)]);
    assert.deepEqual(rows,packs);
    const {call,traffic}=setup();
    for (const [units,pence] of rows) {
      const orderId=randomUUID(), pack='st_'+units;
      const quote=await call({action:'quote',orderId,pack});
      assert.deepEqual(quote,{orderId,pack,pence,units,currency:'gbp',terms:quote.terms});
      accept(quote);
      for (const wording of [quote.terms.earlySupply,quote.terms.cancelRight]) assert.ok(terms.includes(wording));
      const reserved=await owner.query('select 1 from scanborn_payments.orders where order_id=$1',[orderId]);
      assert.equal(reserved.rowCount,0);
    }
    assert.deepEqual(traffic,[]);
  });

  await check('all five server quotes, hosted links and signed deliveries credit the game wallet exactly once',async()=>{
    const {call,offer,hook,made,status}=setup();
    let total=0;
    for (const [units,pence] of packs) {
      const body=await offer(units), {orderId}=body.confirmation;
      const {url}=await call(body);
      const {form,key,s}=made.get(orderId);
      assert.ok(key.endsWith(orderId));
      assert.equal(url,s.url);
      assert.equal(s.amount_total,pence);
      assert.equal(s.metadata.pack_id,'st_'+units);
      assert.equal(form.get('line_items[0][quantity]'),'1');
      assert.equal(form.get('managed_payments[enabled]'),'false');
      assert.equal(form.get('adaptive_pricing[enabled]'),'false');
      assert.equal(s.success_url,site+'/checkout-return#return/'+orderId);
      assert.equal(s.cancel_url,site+'/checkout-return#back/'+orderId);
      assert.ok(s.expires_at-s.created>=1800 && s.expires_at-s.created<=2700);
      assert.equal(await status(s),'pending');
      assert.equal((await wallet()).balance,total);
      const delivery=event(pay(s));
      assert.equal(await status(s),'paid');
      assert.equal((await wallet()).balance,total);
      assert.deepEqual(await Promise.all([hook(delivery),hook(delivery,1)]),[200,200]);
      total+=units;
      assert.equal((await wallet()).balance,total);
      const receipt=(await rpc('alice','scanborn_purchase_history',[ids.alice,null,orderId])).orders[0];
      assert.equal(receipt.status,'delivered');
      assert.ok(receipt.confirmation.includes('Reference '+orderId+'\n'));
      assert.ok(receipt.confirmation.includes(units+' ST · GBP £'+(pence/100).toFixed(2)));
      assert.doesNotMatch(receipt.confirmation,/cs_live_|pi_|ch_|re_|https:\/\//);
      assert.ok(!(await call(body)).url);
    }
    assert.equal(total,11450);
    assert.equal((await wallet()).version,5);
    assert.equal((await wallet('bob')).balance,0);
    assert.equal((await owner.query('select * from private.stripe_test_orders')).rowCount,0);
  });

  await check('absent or retired terms stop new and resumed links before provider calls',async()=>{
    const {offer,call,traffic}=setup();
    const stale=await offer(100), resume=await offer(550);
    assert.ok((await call(resume)).url);
    const previous=traffic.length;
    for (const version of [null,'UK-02']) {
      await owner.query('update scanborn_payments.settings set purchase_terms_version=$1',[version]);
      assert.deepEqual(await call({action:'availability'}),{enabled:false});
      for(const body of [stale,resume]) {
        const {orderId,pack}=body.confirmation;
        assert.deepEqual(await call({action:'quote',orderId,pack}),{error:'disabled'});
        assert.deepEqual(await call(body),{error:'disabled'});
      }
    }
    assert.equal(traffic.length,previous);
    assert.equal((await owner.query('select * from scanborn_payments.orders')).rowCount,1);
  });

  await check('a private payment copy survives a resume, lost reply, terms retirement, pause and refund',async()=>{
    const {call,hook,made}=setup();
    const orderId=randomUUID();
    const quote=await call({action:'quote',orderId,pack:'st_550'});
    const body={action:'checkout',confirmation:accept(quote)};
    const history=(user,order)=>rpc(user,'scanborn_purchase_history',[ids[user],null,order]);
    const copy=async()=>(await history('alice',orderId)).orders[0].confirmation;
    const binding=async()=>(await owner.query(
      'select confirmed_at::text,accepted_terms from scanborn_payments.orders where order_id=$1',[orderId])).rows[0];
    const firstLink=await call(body);
    assert.ok(firstLink.url);
    const original=await binding();
    assert.deepEqual(original.accepted_terms,quote.terms);
    assert.deepEqual(await call(body),firstLink);
    assert.deepEqual(await binding(),original);
    assert.equal(await copy(),undefined);
    const s=made.get(orderId).s;
    const message=event(pay(s));
    await enabled(false);
    await owner.query('update scanborn_payments.settings set purchase_terms_version=null');
    for(const client of [issuerA,first]) {
      await assert.rejects(client.query('select * from scanborn_payments.confirmations'),{code:'42501'});
    }
    await owner.query('alter table scanborn_payments.confirmations add constraint simulate_failure check(false) not valid');
    try {assert.equal(await hook(message),503);}
    finally {await owner.query('alter table scanborn_payments.confirmations drop constraint simulate_failure');}
    assert.equal(await copy(),undefined);
    assert.equal((await wallet()).balance,0);
    assert.deepEqual(await Promise.all([hook(message),hook(message,1)]),[200,200]);
    const text=await copy();
    assert.equal(text.split('\n')[1],'Reference '+orderId);
    assert.ok(text.endsWith(quote.terms.text));
    for (const choice of [quote.terms.earlySupply,quote.terms.cancelRight]) assert.ok(text.includes('Yes — '+choice));
    assert.equal((await history('alice',null)).orders[0].confirmation,undefined);
    assert.deepEqual(await history('bob',orderId),{orders:[],next:null});
    assert.equal((await wallet()).balance,550);
    refund(s,499);
    assert.equal(await hook(notify(s)),200);
    assert.equal((await wallet()).balance,0);
    assert.equal(await copy(),text);
    assert.equal((await owner.query('select count(*)::int n from scanborn_payments.confirmations')).rows[0].n,1);
  });

  await check('looking at packs is free, tampered confirmations never reserve funds, personal limits apply before Stripe',async()=>{
    const {call,offer,traffic}=setup();
    await rpc('alice','scanborn_set_purchase_limits',[ids.alice,0,99,null,1]);
    const body=await offer();
    for (const extra of [{units:7000},{currency:'usd'},{confirmed:false},{pence:1},{pack:'st_2600'},
      {earlySupply:false},{earlySupply:'true'},{earlySupply:undefined},{cancelRight:0},{cancelRight:false},
      {cancelRight:undefined},{termsVersion:undefined},{termsVersion:'UK-00'},{terms:{}},
      {orderId:'x'},{recipient:ids.bob},{redirect:'https://example.invalid/'}]) {
      assert.ok(!(await call({...body,confirmation:{...body.confirmation,...extra}})).url);
    }
    assert.deepEqual(await call(await offer(550)),{error:'limit'});
    assert.equal(traffic.length,0);
    assert.equal((await owner.query('select * from scanborn_payments.orders')).rowCount,0);
    assert.ok((await call(body)).url);
    assert.deepEqual(await call(await offer()),{error:'limit'});
  });

  await check('lost create response and concurrent retries reuse a stable payload, session and one reservation',async()=>{
    const {call,offer,made,other,controls}=setup();
    const body=await offer();
    controls.created=()=>{throw Error('connection interrupted');};
    assert.deepEqual(await call(body),{error:'unavailable'});
    assert.equal(await call({action:'status',orderId:body.confirmation.orderId}).then(r=>r.status),'unbound');
    const [one,two]=await Promise.all([call(body),call(body,'alice',other)]);
    assert.ok(one.url);
    assert.deepEqual(two,one);
    assert.equal(made.size,1);
    assert.equal((await owner.query('select * from scanborn_payments.orders where confirmed_at is not null')).rowCount,1);
  });

  await check('decline, retry, cross-account access and verified cancellation leave no delivery',async()=>{
    const {start,call,status,traffic,hook}=setup();
    const s=await start(),orderId=s.client_reference_id;
    const before=traffic.length;
    for (const action of ['cancel','status']) assert.equal(await status(s,action,'bob'),'unbound');
    assert.equal(traffic.length,before);
    s.payment_intent={object:'payment_intent',id:id('pi_'),livemode:true,metadata:s.metadata,amount:s.amount_total,
      amount_received:0,currency:'gbp',status:'requires_payment_method',last_payment_error:{code:'card_declined'}};
    assert.equal(await status(s),'failed');
    const quote=await call({action:'quote',orderId,pack:'st_100'});
    assert.equal((await call({action:'checkout',confirmation:accept(quote)})).url,s.url);
    assert.equal(await status(s,'cancel'),'cancelled');
    assert.equal(await hook(event(s,{type:'checkout.session.expired'})),200);
    assert.equal(await status(s),'expired');
    assert.equal((await wallet()).balance,0);
  });

  await check('a retained decline releases the personal allowance only after verifying zero capture',async()=>{
    const {start,call,offer,status,hook,controls}=setup();
    await rpc('alice','scanborn_set_purchase_limits',[ids.alice,0,99,null,null]);
    const s=await start(),next=await offer(),intent=id('pi_');
    const failed={object:'charge',id:id('ch_'),payment_intent:intent,livemode:true,status:'failed',currency:'gbp',
      amount:99,paid:false,captured:false,amount_captured:0,amount_refunded:0,refunded:false,disputed:false};
    s.payment_intent={object:'payment_intent',id:intent,livemode:true,metadata:s.metadata,amount:99,
      amount_received:0,amount_capturable:0,currency:'gbp',status:'requires_payment_method',
      last_payment_error:{code:'card_declined'},latest_charge:failed};
    controls.retainDecline=true;
    assert.equal(await status(s),'failed');
    assert.equal(await status(s,'cancel'),'closing');
    assert.deepEqual(await call(next),{error:'limit'});
    const msg=event(s,{type:'checkout.session.expired'});
    for (const override of [{payment_intent:id('pi_')},{livemode:false},{status:'pending'},{amount:98},
        {currency:'usd'},{paid:true},{captured:true},{amount_captured:1},{amount_refunded:1},{disputed:true}]) {
      s.payment_intent.latest_charge={...failed,...override};
      assert.equal(await hook(msg),503);
      assert.equal(await status(s),'closing');
    }
    s.payment_intent.latest_charge=failed;
    s.payment_intent.amount_capturable=99;
    assert.equal(await hook(msg),503);
    assert.deepEqual(await call(next),{error:'limit'});
    s.payment_intent.amount_capturable=0;
    assert.deepEqual(await Promise.all([hook(msg),hook(msg,1)]),[200,200]);
    assert.equal(await status(s),'expired');
    assert.ok((await call(next)).url);
    assert.equal((await wallet()).balance,0);
  });

  await check('a payment racing cancel still settles with the issuer off, then reversals continue',async()=>{
    const {start,status,hook,controls,off}=setup();
    const s=await start(550);
    await enabled(false);
    controls.expiring=pay;
    assert.equal(await status(s,'cancel','alice',off),'paid');
    assert.equal(await hook(event(s)),200);
    assert.equal((await wallet()).balance,550);
    refund(s,99);
    assert.equal(await hook(notify(s)),200);
    assert.equal((await wallet()).balance,441);
    const d=dispute(s,400);
    assert.equal(await hook(event(d,{type:'charge.dispute.created'})),200);
    assert.equal((await wallet()).balance,0);
    d.status='won';
    assert.equal(await hook(event(d,{type:'charge.dispute.closed'})),200);
    assert.equal((await wallet()).balance,441);
  });

  await check('signed completion ahead of provider lookup retries and credits once during a pause',async()=>{
    const {start,hook}=setup();
    const s=await start(550),open=structuredClone(s);
    const msg=event(pay(s));
    sessions.set(s.id,open);
    await enabled(false);
    assert.equal(await hook(msg),503);
    assert.equal((await wallet()).balance,0);
    sessions.set(s.id,s);
    assert.deepEqual(await Promise.all([hook(msg),hook(msg,1)]),[200,200]);
    assert.equal((await wallet()).balance,550);
    assert.equal((await wallet()).version,1);
  });

  await check('early expiry notice waits until the bound session is verifiably unpaid and expired',async()=>{
    const {start,hook,status}=setup();
    const s=await start();
    const msg=event({...s,status:'expired'},{type:'checkout.session.expired'});
    assert.equal(await hook(msg),503);
    assert.equal(await status(s),'pending');
    s.status='expired';
    assert.equal(await hook(msg),200);
    assert.equal(await hook(msg,1),200);
    assert.equal(await status(s),'expired');
    assert.equal((await wallet()).balance,0);
  });

  await check('webhook rejects unsigned, sandbox and corrupt notifications and retries a failed lookup',async()=>{
    const {start,hook}=setup();
    const s=pay(await start()), msg=event(s);
    assert.equal(await hook([Buffer.concat([msg[0],Buffer.from(' ')]),msg[1]]),400);
    assert.equal(await hook(event(s,{livemode:false})),400);
    sessions.delete(s.id);
    assert.equal(await hook(msg),503);
    assert.equal((await wallet()).balance,0);
    sessions.set(s.id,s);
    assert.equal(await hook(msg),200);
    assert.equal((await wallet()).balance,100);
  });

  for (const [name,mutate] of [
    ['wrong host',s=>{s.url='https://checkout.stripe.com.invalid/c/pay/'+s.id;}],
    ['another session',s=>{s.url='https://checkout.stripe.com/c/pay/cs_live_other';}],
    ['wrong total',s=>{s.amount_total++;}],
    ['different currency',s=>{s.currency='eur';}],
    ['managed payments',s=>{s.managed_payments={enabled:true};}],
    ['missing URL',s=>{s.url=null;}],
    ['changed return',s=>{s.success_url=site+'/';}]
  ]) await check('no link or binding when Stripe returns '+name,async()=>{
    const {controls,offer,call,made}=setup();
    controls.created=mutate;
    assert.deepEqual(await call(await offer()),{error:'unavailable'});
    assert.equal(made.size,1);
    assert.equal((await owner.query('select * from scanborn_payments.orders where session_id is not null')).rowCount,0);
    assert.equal((await wallet()).balance,0);
  });

  await check('an account revoked during Stripe creation cannot receive a link',async()=>{
    const {controls,offer,call}=setup();
    controls.created=()=>owner.query('update scanborn_payments.purchase_grants set revoked_at=now() where user_id=$1',[ids.alice]);
    assert.deepEqual(await call(await offer()),{error:'disabled'});
    assert.equal((await owner.query('select * from scanborn_payments.orders where session_id is not null')).rowCount,0);
  });

  await check('operator pause blocks new and resumed links, expires open orders and keeps paid orders recoverable',async()=>{
    const {start,offer,call,stripe,hook,controls}=setup();
    const open=await start(),paid=pay(await start(1200)),before=await offer();
    const quote=await call({action:'quote',orderId:open.client_reference_id,pack:'st_100'});
    for (const db of [issuerA,first]) await assert.rejects(db.query('select scanborn_payments.pause_checkout()'),{code:'42501'});
    await assert.rejects(owner.query('select * from scanborn_payments.paused_sessions(null)'),{code:'42501'});
    controls.expiring=()=>{throw Error('Retry expiration');};
    const observer=await newClient();
    try {
      const failed=await pauseAndExpire({db:owner,observer,stripe});
      assert.deepEqual(failed.results.map(r=>r.status).sort(),['paid','pending']);
      assert.deepEqual(await call(before),{error:'disabled'});
      assert.deepEqual(await call({action:'checkout',confirmation:accept(quote)}),{error:'disabled'});
      delete controls.expiring;
      const stopped=await pauseAndExpire({db:owner,observer,stripe});
      assert.deepEqual(stopped.results.map(r=>r.status).sort(),['cancelled','paid']);
      assert.equal(await hook(event(open,{type:'checkout.session.expired'})),200);
      assert.equal(await hook(event(paid)),200);
      assert.equal((await wallet()).balance,1200);
      assert.deepEqual(await pauseAndExpire({db:owner,observer,stripe}),{results:[],next:null});
    } finally {await observer.end();}
  });
}
