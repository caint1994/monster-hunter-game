import {checkReceiptDelivery} from './receipt-delivery-db.mjs';
import {checkCheckoutGateway} from './checkout-gateway-db.mjs';
import {checkMonitoring} from './stripe-monitor-db.mjs';
import {checkControls} from './stripe-controls-db.mjs';
// Only used by the embedded Postgres suite. The fake Stripe transport holds
// synthetic production-shaped responses in memory. No network, API keys or URLs.
import assert from 'node:assert/strict';
import {randomUUID, createHmac} from 'node:crypto';
import {checkPurchaseLimits} from './stripe-limits-db.mjs';
import {createCheckoutIssuer,createWalletBridge} from '../supabase/functions/_shared/stripe-wallet.mjs';
import {checkAdjustments} from './stripe-adjustments-db.mjs';
import {checkPurchaseHistory} from './purchase-history-db.mjs';
import {checkRecovery} from './stripe-recovery-db.mjs';
import {checkWalletSpending} from './stripe-wallet-spend.mjs';

const token = () => randomUUID().replaceAll('-','');
const denied = {code:'42501'}, invalid = {code:'22023'};
const packs = [[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]];

export async function checkStripeWallet(ctx) {
  const {check,owner,newClient,ids,rpc,row} = ctx;
  const secret = 'whsec_' + token();
  const sessions = new Map();
  const lookups = [];
  const records = new Map();
  const reviews = new Map();
  function record(s,amount,status,kind) {
    const pi = s.payment_intent, id = pi.latest_charge.id;
    const item = {object:kind,id:(kind==='refund'?'re_':'du_')+token(),charge:id,
      payment_intent:pi.id,amount,currency:'gbp',status};
    if (kind==='dispute') item.livemode = true;
    if (!records.has(id)) records.set(id,[]);
    records.get(id).push(item);
    refreshCharge(s);
    return item;
  }
  const refund = (s,amount,status='succeeded') => record(s,amount,status,'refund');
  const dispute = (s,amount,status='needs_response') => record(s,amount,status,'dispute');
  function refreshCharge(s) {
    const charge = s.payment_intent?.latest_charge;
    const facts = records.get(charge?.id);
    if (!facts) return;
    charge.amount_refunded = facts.filter(r=>r.object==='refund' && r.status==='succeeded')
      .reduce((n,r)=>n+r.amount,0);
    charge.refunded = charge.amount_refunded===charge.amount;
    charge.disputed = facts.some(r=>r.object==='dispute');
  }
  const notify = s => event(s.payment_intent.latest_charge,{type:'charge.refunded'});
  const api = kind => ({async list({charge,limit,starting_after}) {
    const entries = (records.get(charge)||[]).filter(x=>x.object===kind);
    const offset = starting_after ? entries.findIndex(x=>x.id===starting_after)+1 : 0;
    assert.equal(limit,100);
    return {object:'list',data:structuredClone(entries.slice(offset,offset+limit)),has_more:offset+limit<entries.length};
  }});
  const stripe = {
    paymentIntents:{async retrieve(id) {
      const s = [...sessions.values()].find(s=>s.payment_intent?.id===id);
      if (!s) throw new Error('Unknown payment');
      return structuredClone(s.payment_intent);
    }},
    reviews:{async retrieve(id) { return structuredClone(reviews.get(id)); }},
    refunds:api('refund'),disputes:api('dispute'),charges:{
    async retrieve(id, options) {
      assert.deepEqual(options,{expand:['payment_intent']});
      const s = [...sessions.values()].find(s=>s.payment_intent?.latest_charge?.id===id);
      if (!s) throw new Error('Charge unavailable');
      return structuredClone({...s.payment_intent.latest_charge,payment_intent:s.payment_intent});
    }
  },checkout:{sessions:{
    async retrieve(id, options) {
      lookups.push(id);
      const s = sessions.get(id);
      if (!s) throw new Error('Stripe unavailable');
      if (s.status === 'complete') assert.deepEqual(options,{expand:['payment_intent.latest_charge']});
      refreshCharge(s);
      return structuredClone(s);
    }
  }}};
  const connections = await Promise.all([newClient(),newClient(),newClient(),newClient()]);
  const [first,second,issuerA,issuerB] = connections;
  // Convenience facade for synthetic orders only. Each half runs with its own
  // restricted role, including in the concurrent reservation and expiry tests.
  const confirmation = s => ({confirmed:true,termsVersion:'UK-01',earlySupply:true,cancelRight:true,orderId:s.client_reference_id,pack:s.metadata.pack_id,
    units:Number(s.metadata.pack_id.slice(3)),currency:s.currency,pence:s.amount_total});
  const bridge = (db,issuer) => {
    const checkout = createCheckoutIssuer({db:issuer,stripe});
    return {...checkout, ...createWalletBridge({db,stripe,signingSecret:secret}),
      bind(buyer,order,id) {
        const s = sessions.get(id);
        return checkout.bind(buyer,order,id,s && confirmation(s));
      }};
  };
  const a = bridge(first,issuerA), b = bridge(second,issuerB);
  const wallet = (user='alice') => rpc(user,'scanborn_ascension_wallet',[ids[user]]);
  const enabled = flag => owner.query('update scanborn_payments.settings set accept_orders=$1',[flag]);
  const run = (name,fn) => check('Stripe wallet - '+name, async()=>{
    sessions.clear();
    records.clear();
    reviews.clear();
    lookups.length=0;
    await owner.query(`truncate scanborn_payments.receipt_delivery,scanborn_payments.receipt_routes,
      scanborn_payments.adjustments,scanborn_payments.confirmations,
      scanborn_payments.refund_requests,scanborn_payments.paid_sources,scanborn_payments.paid_spends,
      scanborn_payments.price_reductions,scanborn_payments.orders,private.stripe_test_orders`);
    await owner.query('truncate scanborn_payments.purchase_grants');
    await owner.query(`update scanborn_payments.settings set accept_orders=true,purchase_terms_version='UK-01',
      age_reviewed_until=clock_timestamp()+interval '2 days',kws_id_only=false,
      reviewed_until=clock_timestamp()+interval '2 days'`);
    await owner.query(`insert into scanborn_payments.purchase_grants(user_id,adult_verified_until,age_policy_id,age_provider)
      select id,clock_timestamp()+interval '1 day',age_policy_id,'yoti'
      from auth.users cross join scanborn_payments.settings where singleton and id in ($1,$2)`,[ids.alice,ids.bob]);
    try { await fn(); } finally { await enabled(false); }
  });

  async function open(user='alice', pack='st_100', bind=true) {
    const id = randomUUID();
    const r = await a.reserve(ids[user],id,pack);
    const created = Math.floor(Date.now()/1000);
    const s = {object:'checkout.session',id:'cs_live_'+token(),client_reference_id:id,
      created,expires_at:created+2100,after_expiration:null,recovered_from:null,
      payment_method_types:['card'],payment_method_options:r.payment_method_options,payment_intent:null,
      livemode:true,mode:'payment',status:'open',payment_status:'unpaid',
      currency:r.currency,amount_total:r.pence,metadata:r.metadata};
    sessions.set(s.id,s);
    if (bind) await a.bind(ids[user],id,s.id);
    return s;
  }

  function pay(s) {
    const id = 'pi_'+token();
    const amount = s.amount_total;
    const charge = {object:'charge',id:'ch_'+token(),livemode:true,payment_intent:id,
      currency:'gbp',amount,amount_captured:amount,amount_refunded:0,paid:true,captured:true,
      status:'succeeded',refunded:false,disputed:false,outcome:{type:'authorized',risk_level:'normal'}};
    const pi = {object:'payment_intent',livemode:true,id,status:'succeeded',currency:'gbp',
      amount,amount_received:amount,metadata:{...s.metadata},latest_charge:charge};
    return Object.assign(s,{status:'complete',payment_status:'paid',payment_intent:pi});
  }
  const sign = (body,time=Math.floor(Date.now()/1000)) =>
    't='+time+',v1='+createHmac('sha256',secret).update(time+'.').update(body).digest('hex');
  function event(s,changes={}) {
    const body = Buffer.from(JSON.stringify({object:'event',id:'evt_'+token(),livemode:true,
      type:'checkout.session.completed',data:{object:s},...changes},null,2));
    return [body,sign(body)];
  }
  async function purchase(user,pack) {
    const message = event(pay(await open(user,pack)));
    assert.equal(await a.receive(...message),'credited');
    return async()=>assert.equal(await b.receive(...message),'replayed');
  }

  try {
    // Only this isolated cluster ever installs a caller. No permissions on
    // tables, the underlying ledger helper, or configuration are required.
    await owner.query(`
      create role wallet_fixture nologin;
      create role issuer_fixture nologin;
      create role receipt_fixture nologin;
      grant usage on schema scanborn_payments to wallet_fixture,issuer_fixture,receipt_fixture;
      grant execute on function scanborn_payments.claim_receipt(),scanborn_payments.read_receipt(uuid),
        scanborn_payments.finish_receipt(uuid,text) to receipt_fixture;
      grant execute on function scanborn_payments.checkout_view(uuid,uuid,uuid),
        scanborn_payments.reserve(uuid,uuid,text),
        scanborn_payments.bind_session(uuid,uuid,text,text,integer,bigint,jsonb) to issuer_fixture;
      grant execute on function scanborn_payments.order_state(text,uuid),
        scanborn_payments.mark_expired(uuid,text,text,integer,bigint),
        scanborn_payments.recovery_page(uuid,integer,boolean),
        scanborn_payments.requested_page(uuid,integer),
        scanborn_payments.reconcile_checked(uuid,text,text,integer,text,text,bigint,jsonb,text,boolean,text) to wallet_fixture;`);
    await Promise.all([first,second].map(db=>db.query('set role wallet_fixture')));
    await Promise.all([issuerA,issuerB].map(db=>db.query('set role issuer_fixture')));

    await check('Stripe wallet - closed by default and inaccessible to every API role',async()=>{
      assert.throws(()=>createWalletBridge({db:first,stripe,signingSecret:''}));
      assert.deepEqual((await owner.query('select accept_orders,purchase_terms_version from scanborn_payments.settings')).rows,
        [{accept_orders:false,purchase_terms_version:null}]);
      await assert.rejects(open(),denied);
      await assert.rejects(first.query('update scanborn_payments.settings set accept_orders=true'),denied);
      await assert.rejects(first.query('select * from private.seeker_token_ledger'),denied);
      assert.deepEqual((await owner.query(`
        select rolname from pg_roles where rolname in ('anon','authenticated','service_role')
        and (has_schema_privilege(rolname,'scanborn_payments','usage')
          or exists (select 1 from pg_proc where pronamespace='scanborn_payments'::regnamespace
            and has_function_privilege(rolname,oid,'execute'))
          or exists (select 1 from pg_class where relnamespace='scanborn_payments'::regnamespace
            and relkind='r' and (not relrowsecurity or
              has_table_privilege(rolname,oid,'select,insert,update,delete,truncate'))))`)).rows,[]);
      assert.equal((await wallet()).balance,0);
    });

    await run('all five purchases credit exactly once and leave sandbox receipts and saves untouched',async()=>{
      const save = await row();
      const testId = randomUUID(), sid = 'cs_test_'+token();
      await owner.query('select public.scanborn_test_order($1,$2,$3)',[ids.alice,testId,'st_550']);
      await owner.query('select public.scanborn_test_attach($1,$2,$3,$4)',[ids.alice,testId,'st_550',sid]);
      await owner.query('select public.scanborn_test_event($1,$2,$3,$4,$5)',[testId,'st_550',sid,'paid',499]);
      const sandbox = async()=> (await owner.query('select * from private.stripe_test_orders')).rows;
      const before = await sandbox();
      assert.equal(before[0].status,'paid');
      assert.equal((await wallet()).balance,0);
      await assert.rejects(a.reconcile(sid));
      await assert.rejects(a.receive(...event({id:sid,livemode:false},{livemode:false})));
      assert.equal(lookups.length,0);
      let total=0;
      for (const [units,pence] of packs) {
        const s = pay(await open('alice','st_'+units));
        assert.equal(s.amount_total,pence);
        assert.equal(s.currency,'gbp');
        const message = event(s);
        const receipts = await Promise.all([a.receive(...message),b.receive(...message)]);
        assert.deepEqual(receipts.sort(),['credited','replayed']);
        assert.equal(await a.receive(...event(s,{type:'checkout.session.async_payment_succeeded'})),'replayed');
        assert.equal(await b.reconcile(s.id),'replayed');
        total+=units;
        const w = await wallet();
        assert.equal(w.balance,total);
        assert.equal(w.fullHistory[0].amount,units);
      }
      assert.equal(total,11450);
      assert.equal((await wallet()).version,5);
      assert.equal((await wallet('bob')).balance,0);
      assert.deepEqual(await row(),save);
      assert.deepEqual(await sandbox(),before);
    });

    await run('two distinct purchases arriving together add to the same existing wallet',async()=>{
      const replay = await purchase('alice','st_100');
      const one = pay(await open('alice','st_550')), two = pay(await open('alice','st_2600'));
      assert.deepEqual(await Promise.all([a.receive(...event(one)),b.receive(...event(two))]),
        ['credited','credited']);
      await replay();
      const w = await wallet();
      assert.deepEqual([w.balance,w.version],[3250,3]);
      assert.deepEqual(w.fullHistory.map(h=>h.amount).sort((x,y)=>x-y),[100,550,2600]);
    });

    await run('a paused shop blocks binding and a pre-existing ledger credit cannot settle a new order',async()=>{
      const s = await open('alice','st_100',false);
      await enabled(false);
      await assert.rejects(a.bind(ids.alice,s.client_reference_id,s.id),denied);
      await enabled(true);
      await a.bind(ids.alice,s.client_reference_id,s.id);
      pay(s);
      await owner.query('select private.scanborn_credit_seeker_pack($1,$2,$3)',
        [ids.alice,'st_100','stripe:'+s.payment_intent.id]);
      await assert.rejects(a.receive(...event(s)),invalid);
      assert.equal((await wallet()).balance,100);
      assert.equal((await owner.query('select credited_at from scanborn_payments.orders')).rows[0].credited_at,null);
    });

    await run('a buyer must confirm the exact server quote on each new or resumed checkout',async()=>{
      const issuer = createCheckoutIssuer({db:issuerA,stripe});
      const s = await open('alice','st_550',false), id = s.client_reference_id;
      const quote = await issuer.reserve(ids.alice,id,'st_550');
      const bind = confirmation => issuer.bind(ids.alice,id,s.id,confirmation);
      const correct = confirmation(s);
      assert.deepEqual([quote.units,quote.currency,quote.pence],[550,'gbp',499]);
      for (const wrong of [undefined,null,false,{},...[
        {earlySupply:false},{earlySupply:'true'},{cancelRight:1},{cancelRight:false},{termsVersion:'UK-00'},
        {termsVersion:undefined},{earlySupply:undefined},{cancelRight:undefined},{extra:true},
        {confirmed:false},{orderId:randomUUID()},{pack:'st_100'},{pence:99},{units:7000},{currency:'usd'}
      ].map(change=>({...correct,...change}))]) await assert.rejects(bind(wrong));
      assert.equal((await issuer.reserve(ids.alice,id,'st_550')).sessionId,null);
      await bind(correct);
      await assert.rejects(bind());
      const next = await open('alice','st_550',false);
      await assert.rejects(issuer.bind(ids.alice,next.client_reference_id,next.id,correct));
      assert.equal((await owner.query('select count(*)::int n from scanborn_payments.orders where confirmed_at is not null')).rows[0].n,1);
      assert.equal((await wallet()).balance,0);
    });

    await run('order, pack, owner and session bindings are immutable',async()=>{
      for (const user of ['anonymous','unverified','banned','deleted']) await assert.rejects(open(user),denied);
      await assert.rejects(open('alice','st_1'),{code:'23502'});
      const s = await open(), id = s.client_reference_id;
      assert.equal((await b.reserve(ids.alice,id,'st_100')).sessionId,s.id);
      await assert.rejects(b.reserve(ids.bob,id,'st_100'),invalid);
      await assert.rejects(b.reserve(ids.alice,id,'st_550'),invalid);
      const other = await open('bob','st_100',false);
      await assert.rejects(b.bind(ids.alice,id,other.id));
      await assert.rejects(b.reconcile(pay(other).id),invalid);
      const replacement = {...s,id:'cs_live_'+token()};
      sessions.set(replacement.id,replacement);
      await assert.rejects(b.bind(ids.alice,id,replacement.id),invalid);
      await assert.rejects(b.bind(ids.alice,id,'cs_test_'+token()));
      const x = await open('bob','st_100',false);
      await assert.rejects(b.bind(ids.alice,x.client_reference_id,x.id),invalid);
      x.amount_total=1;
      await assert.rejects(b.bind(ids.bob,x.client_reference_id,x.id),invalid);
      await assert.rejects(issuerA.query('select scanborn_payments.bind_session($1,$2,$3,$4,$5,$6,$7)',
        [ids.bob,x.client_reference_id,'st_100',s.id,99,s.expires_at,{...confirmation(x),pence:99}]),{code:'23505'});
      assert.equal((await wallet()).balance,0);
      assert.equal((await wallet('bob')).balance,0);
    });

    await run('signatures cover the raw body, event mode and timestamp before any network lookup',async()=>{
      const s = pay(await open());
      assert.deepEqual(lookups,[s.id]); // Binding checked the open session.
      lookups.length=0;
      const [raw,signature] = event(s);
      for (const sig of [null,'',sign(Buffer.concat([raw,Buffer.from(' ')])),sign(raw,1),
        sign(raw,Math.floor(Date.now()/1000)+600),signature.replace('v1=','v0=')]) {
        await assert.rejects(a.receive(raw,sig));
      }
      for (const changes of [{livemode:false},{account:'acct_other'},{context:'other'}])
        await assert.rejects(a.receive(...event(s,changes)));
      assert.equal(await a.receive(...event(s,{type:'checkout.session.async_payment_failed'})),'ignored');
      assert.equal(await a.receive(...event({...s,metadata:{purpose:'scanborn_st_test'}})),'ignored');
      assert.equal(lookups.length,0);
      assert.equal((await wallet()).balance,0);
      assert.equal(await a.receive(raw,signature+',v1='+'0'.repeat(64)),'credited');
    });

    await run('only the current Stripe state can authorise a full, captured GBP payment',async()=>{
      const s = await open('alice','st_1200');
      const original = pay(structuredClone(s));
      const message = event(original);
      assert.equal(await a.receive(...message),'unpaid');
      s.status='complete';
      assert.equal(await a.receive(...message),'unpaid');
      for (const [path,changes] of [
        ['session',[{id:'cs_live_other'},{livemode:false},{mode:'subscription'},{currency:'usd'},
          {client_reference_id:randomUUID()},{metadata:{...s.metadata,purpose:'scanborn_st_test'}}]],
        ['intent',[{id:['pi_fake']},{livemode:false},{currency:'usd'},{amount_received:1},
          {metadata:null},{status:'requires_payment_method'},{latest_charge:null}]],
        ['charge',[{id:['ch_fake']},{livemode:false},{payment_intent:'pi_other'},{captured:false},
          {amount_captured:1},{disputed:true},{refunded:true},{amount_refunded:10}]]
      ]) for (const change of changes) {
        const candidate = structuredClone(original);
        const pi = candidate.payment_intent;
        Object.assign({session:candidate,intent:pi,charge:pi.latest_charge}[path],change);
        sessions.set(s.id,candidate);
        await assert.rejects(a.receive(...message));
      }
      for (const change of [{amount_total:99},{metadata:{...s.metadata,pack_id:'st_100'}}]) {
        sessions.set(s.id,pay({...s,...change}));
        await assert.rejects(a.receive(...message),invalid);
      }
      sessions.delete(s.id);
      await assert.rejects(a.receive(...message),/Stripe unavailable/);
      assert.equal((await wallet()).balance,0);
      sessions.set(s.id,original);
      assert.equal(await b.reconcile(s.id),'credited');
      assert.equal((await wallet()).balance,1200);
    });

    await run('a payment or charge cannot fund a second order, even across accounts',async()=>{
      const s = pay(await open()), other = pay(await open('bob'));
      const pi = other.payment_intent, charge = pi.latest_charge;
      pi.id = charge.payment_intent = s.payment_intent.id;
      assert.equal(await a.receive(...event(s)),'credited');
      await assert.rejects(b.receive(...event(other)),{code:'23505'});
      pi.id = charge.payment_intent = 'pi_'+token();
      charge.id = s.payment_intent.latest_charge.id;
      await assert.rejects(a.receive(...event(other)),{code:'23505'});
      pay(s);
      await assert.rejects(a.receive(...event(s)),invalid);
      assert.equal((await wallet()).balance,100);
      assert.equal((await wallet('bob')).balance,0);
    });

    await run('inactive or deleted buyers cannot redirect or claim an outstanding payment',async()=>{
      const s = pay(await open());
      await owner.query("update auth.users set banned_until=now()+interval '1 day' where id=$1",[ids.alice]);
      await assert.rejects(a.receive(...event(s)),denied);
      const retired = randomUUID();
      await owner.query('insert into auth.users(id,email_confirmed_at) values ($1,now())',[retired]);
      const id = randomUUID();
      await owner.query(`insert into scanborn_payments.purchase_grants(user_id,adult_verified_until,age_policy_id,age_provider)
        select $1,now()+interval '1 day',age_policy_id,'yoti' from scanborn_payments.settings where singleton`,[retired]);
      await a.reserve(retired,id,'st_100');
      await owner.query('delete from auth.users where id=$1',[retired]);
      await assert.rejects(b.reserve(ids.bob,id,'st_100'),invalid);
      assert.equal((await owner.query('select * from private.seeker_token_ledger')).rowCount,0);
    });

    await run('a failed wallet insert rolls back the receipt and later retries credit once',async()=>{
      const s = pay(await open());
      await owner.query("alter table private.seeker_token_ledger add constraint simulate_outage check (kind <> 'credit') not valid");
      try { await assert.rejects(a.receive(...event(s)),{code:'23514'}); }
      finally { await owner.query('alter table private.seeker_token_ledger drop constraint simulate_outage'); }
      assert.equal((await wallet()).balance,0);
      assert.deepEqual((await owner.query(
        'select credited_at,payment_id,charge_id from scanborn_payments.orders')).rows,
        [{credited_at:null,payment_id:null,charge_id:null}]);
      await enabled(false);
      await assert.rejects(open(),denied);
      assert.equal(await a.receive(...event(s)),'credited');
      assert.equal(await b.receive(...event(s)),'replayed');
      assert.equal((await wallet()).balance,100);
    });

    await run('altered, unrelated and test-mode adjustments cannot move ST',async()=>{
      const s = pay(await open());
      await a.reconcile(s.id);
      const r = refund(s,15);
      const adjustments = (obj,extra={}) => event(obj,{type:'refund.updated',...extra});
      await assert.rejects(a.receive(...adjustments(r,{livemode:false})));
      await assert.rejects(a.receive(...adjustments({...r,livemode:false})));
      await assert.rejects(a.receive(...adjustments({...r,id:'re_unknown'})));
      const history = records.get(r.charge);
      for (const fields of [{currency:'usd'},{payment_intent:'pi_another'},{charge:'ch_another'},
        {livemode:false},{id:['re_invalid']},{status:'unknown'},{amount:0},{amount:100},{amount:1.1}]) {
        history[0] = {...r,...fields};
        await assert.rejects(a.reconcile(s.id));
        history[0] = r;
      }
      assert.equal((await wallet()).balance,100);
      // The event can claim any amount. Only the canonical refund determines the debit.
      await a.receive(...adjustments({...r,amount:99}));
      assert.equal((await wallet()).balance,85);
      history.pop();
      await assert.rejects(b.reconcile(s.id),invalid);
      assert.equal((await wallet()).balance,85);
    });

    await run('missing delivery reconciles multiple pages of refunds and rejects duplicates',async()=>{
      const s = pay(await open('alice','st_7000'));
      const entries = Array.from({length:101},()=>refund(s,1));
      await a.receive(...event(entries[100],{type:'refund.created'}));
      const expected = 7000 - Math.floor(7000*101/4999);
      assert.equal((await wallet()).balance,expected);
      entries[100].id=entries[0].id;
      await assert.rejects(b.reconcile(s.id));
      assert.equal((await wallet()).balance,expected);
    });

    await run('a delayed dispute snapshot cannot reinstate a hold after a verified win',async()=>{
      const s = pay(await open());
      await a.reconcile(s.id);
      const d = dispute(s,99);
      const delayed = createWalletBridge({db:first,signingSecret:secret,stripe:{...stripe,
        disputes:{async list(query) {
          const stale = await stripe.disputes.list(query);
          if (d.status!=='won') {
            d.status='won';
            await b.receive(...event(d,{type:'charge.dispute.closed'}));
          }
          return stale;
        }}
      }});
      await delayed.reconcile(s.id);
      const w = await wallet();
      assert.deepEqual([w.balance,w.version],[100,1]);
      const {rows} = await owner.query('select facts from scanborn_payments.adjustments');
      assert.deepEqual(rows.map(x=>x.facts[0].status),['won']);
    });

    await run('a concurrent refund and a shop purchase never overspend or duplicate the item',async()=>{
      const s = pay(await open('alice','st_1200'));
      await a.reconcile(s.id);
      refund(s,999);
      const [status,spend] = await Promise.all([b.receive(...notify(s)),
        rpc('alice','scanborn_ascension_shop',[ids.alice,'spend','stone',randomUUID(),1,null])]);
      const bought = spend.status==='spent';
      assert.ok(bought || spend.status==='changed');
      assert.equal(status,bought?'review':'adjusted');
      assert.equal((await wallet()).balance,0);
      assert.equal(Number(await rpc('alice','scanborn_radiant_stones',[ids.alice])),Number(bought));
      assert.equal((await owner.query('select review_st from scanborn_payments.orders')).rows[0].review_st,
        bought?1000:0);
    });

    const fixtures = {check:run,owner,ids,rpc,wallet,open,pay,event,a,b,refund,dispute,notify,enabled,sign,sessions,first,second,issuerA,issuerB};
    await checkCheckoutGateway({...fixtures,secret,records,reviews,newClient});
    await checkReceiptDelivery({...fixtures,newClient});
    await checkMonitoring({...fixtures,reviews});
    await checkPurchaseLimits(fixtures);
    await checkControls(fixtures);
    await checkAdjustments(fixtures);
    await checkRecovery(fixtures);
    await checkPurchaseHistory(fixtures);
    await checkWalletSpending({...ctx,check:run,purchase});
  } finally {
    await Promise.all(connections.map(db=>db.end()));
  }
}
