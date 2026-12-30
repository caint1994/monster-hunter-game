// Only the embedded PostgreSQL suite invokes this rehearsal. Auth, the hosted
// providers and their network responses are synthetic. The UI, transports,
// restricted database roles, server handlers and wallet are the real code.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const root=new URL('../',import.meta.url);
const site='https://scanbornmonsters.com';
const returnsToGame=link=>link.evaluate(a=>{
  a.addEventListener('click',e=>e.preventDefault(),{once:true});
  a.click();
  document.dispatchEvent(new Event('visibilitychange'));
});

export async function mountMarket(page,buyer,errors) {
  const source=await readFile(new URL('index.html',root),'utf8');
  const market=source.match(/<section id="marketplaceSection"[\s\S]*?<\/section>/)?.[0];
  assert.ok(market);
  page.on('pageerror',error=>errors.push(error.message));
  await page.context().route('**/*',async route=>{
    const url=new URL(route.request().url());
    if (url.origin!==site) {
      errors.push('Unexpected network destination '+url.origin);
      return route.abort();
    }
    if (url.pathname==='/') return route.fulfill({contentType:'text/html',body:
      '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
      '<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/seeker-tokens.css">'+
      '<main class="game">'+market+'</main><script src="/seeker-tokens.js"></script>'});
    const file=url.pathname.slice(1);
    if (!['style.css','seeker-tokens.css','seeker-tokens.js','seeker-purchases.mjs',
      'cloud-save.mjs','story-save.mjs'].includes(file)) return route.abort();
    return route.fulfill({contentType:file.endsWith('css')?'text/css':'text/javascript',
      body:await readFile(new URL(file,root))});
  });
  await page.goto(site+'/');
  await page.evaluate(async id=>{
    document.getElementById('marketplaceSection').style.display='block';
    const {cloudTransport}=await import('/cloud-save.mjs');
    const auth={
      getSession:async()=>({data:{session:{access_token:'fixture'}}}),
      getUser:async()=>({data:{user:{id,email_confirmed_at:'now'}}})
    };
    const client=cloudTransport({auth},token=>({
      rpc:(name,args)=>window.stageRPC(token,name,args),
      functions:{invoke:(name,{body})=>window.stageRequest(token,name,body)}
    }));
    const shop=window.ScanbornTokens.mount();
    shop.open('tokens');
    shop.connect({read:()=>client.shopWallet(id),purchases:client.purchaseAccess(id)});
  },buyer);
}

export async function checkAdultCheckoutStaging({ids,owner,rpc,wallet,enabled,review,fixture,setup,pay,event,packs,
    refund,notify,dispute}) {
  const {chromium}=require('playwright');
  const runtime=require('@sparticuz/chromium').default;
  const buyer=ids.alice, shop=setup(), age=fixture(), errors=[];
  const sandbox=async()=>(await owner.query('select public.scanborn_test_wallet($1) as result',[buyer])).rows[0].result;
  const testOrder=randomUUID(), testSession='cs_test_'+randomUUID().replaceAll('-','');
  await owner.query('select public.scanborn_test_order($1,$2,$3)',[buyer,testOrder,'st_550']);
  await owner.query('select public.scanborn_test_attach($1,$2,$3,$4)',[buyer,testOrder,'st_550',testSession]);
  await owner.query('select public.scanborn_test_event($1,$2,$3,$4,$5)',[testOrder,'st_550',testSession,'paid',499]);
  const testWallet=await sandbox();
  assert.equal(testWallet.balance,550);
  assert.equal((await wallet()).balance,0);
  await review();
  const denied=await age.send('start',{user:'bob'});
  age.records.get(new URL(denied.url).searchParams.get('sessionId')).status='FAIL';
  assert.deepEqual(await age.send('status',{user:'bob'}),{status:'declined'});

  const browser=await chromium.launch({executablePath:await runtime.executablePath(),args:runtime.args,headless:true});
  try {
    const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.setDefaultTimeout(15000);
    const dialog=page.locator('#stPurchasesDialog');
    const action=name=>dialog.locator('[data-action="'+name+'"]');
    const state=name=>dialog.locator('.sp-card [data-state="'+name+'"]').waitFor();
    const balance=n=>page.waitForFunction(s=>document.querySelector('#stBalance').textContent===s,
      n.toLocaleString('en-GB')+' ST');
    const choose=n=>page.locator('#stPacks [data-pack="st_'+n+'"]').click();
    const consent=async()=>{
      const button=action('confirm-order');
      await button.waitFor();
      assert.ok(await button.isDisabled());
      await action('early-supply').check();
      assert.ok(await button.isDisabled());
      await action('cancel-right').check();
      assert.ok(await button.isEnabled());
    };
    const buttons=page.locator('#stPacks button[data-pack]');
    const close=async()=>{
      await action('close').click();
      await dialog.waitFor({state:'detached'});
    };
    await page.exposeFunction('stageRPC',async(token,name,args)=>{
      assert.equal(token,'fixture');
      assert.equal(args.p_expected_user,buyer);
      const params={
        scanborn_ascension_wallet:[buyer],
        scanborn_purchase_history:[buyer,args.p_before,args.p_order],
        scanborn_request_refund:[buyer,args.p_order,args.p_reason],
        scanborn_purchase_limits:[buyer],
        scanborn_set_purchase_limits:[buyer,args.p_version,args.p_daily_pence,args.p_monthly_pence,args.p_hourly_orders]
      };
      assert.ok(Object.hasOwn(params,name));
      return {data:await rpc('alice',name,params[name])};
    });
    await page.exposeFunction('stageRequest',async(token,name,body)=>{
      assert.equal(token,'fixture');
      if (name==='scanborn-stripe-test') {
        assert.deepEqual(body,{action:'wallet'});
        return {data:await sandbox()};
      }
      assert.equal(body.expectedUser,buyer);
      if (name==='scanborn-checkout') return {data:await shop.call(body)};
      assert.equal(name,'scanborn-age-check');
      return {data:await age.send(body.action,{body})};
    });
    await mountMarket(page,buyer,errors);
    await balance(0);
    await page.locator('#stPacks summary').click();
    await page.locator('#stPurchases').click();
    await action('age').click();
    await action('age-start').click();
    const hosted=action('age-launch');
    const decision=age.records.get(new URL(await hosted.getAttribute('href')).searchParams.get('sessionId'));
    assert.equal(decision.status,'PENDING');
    assert.equal(await buttons.count(),0);
    decision.status='COMPLETE';
    await returnsToGame(hosted);
    await dialog.locator('[data-age-state="verified"]').waitFor();
    assert.equal(await buttons.count(),0,'age approval alone cannot switch on sales');
    await action('limits').click();
    await action('review-limits').waitFor();
    assert.deepEqual(await dialog.locator('.sp-limits input').evaluateAll(els=>els.map(el=>el.value)),['','','']);
    await page.locator('#sp-dailyPence').fill('85.95');
    await action('review-limits').click();
    await action('save-limits').click();
    await dialog.getByText('Personal limits saved.').waitFor();
    await close();

    // Only the disposable database in this test accepts synthetic orders.
    await enabled(true);
    assert.deepEqual(await shop.call({action:'availability'},'bob'),{enabled:false});
    assert.equal(shop.traffic.length,0);
    await page.locator('#stRefresh').click();
    await buttons.first().waitFor();
    assert.equal(await buttons.count(),5);
    // An unsuccessful attempt must not consume any of the five-pack budget
    // once the signed expiry and uncaptured state have been verified.
    await choose(100);
    await consent();
    await action('confirm-order').click();
    await action('launch').waitFor();
    const abandoned=Array.from(shop.made.values())[0].s;
    abandoned.payment_intent={object:'payment_intent',id:'pi_'+randomUUID().replaceAll('-',''),livemode:true,
      metadata:abandoned.metadata,amount:99,amount_received:0,currency:'gbp',
      status:'requires_payment_method',last_payment_error:{code:'card_declined'}};
    await returnsToGame(action('launch'));
    await state('failed');
    await action('cancel').click();
    await state('cancelled');
    assert.equal(await shop.hook(event(abandoned,{type:'checkout.session.expired'})),200);
    assert.equal((await wallet()).balance,0);
    await close();

    let total=0,paidPence=0;
    const paid=new Map();
    for (const [units,pence] of packs) {
      await choose(units);
      const confirm=action('confirm-order');
      assert.ok((await confirm.innerText()).includes('£'+(pence/100).toFixed(2)));
      await consent();
      await confirm.evaluate(b=>{b.click();b.click();});
      const link=action('launch');
      const href=await link.getAttribute('href');
      const {s}=Array.from(shop.made.values()).find(item=>item.s.url===href);
      assert.equal(s.metadata.pack_id,'st_'+units);
      assert.equal(s.amount_total,pence);
      await returnsToGame(link);
      await state('pending');
      const message=event(pay(s));
      assert.equal((await wallet()).balance,total,'return and capture alone cannot credit tokens');
      assert.deepEqual(await Promise.all([shop.hook(message),shop.hook(message,1)]),[200,200]);
      total+=units;
      paidPence+=pence;
      paid.set(units,s);
      await action('check').click();
      await state('delivered');
      await balance(total);
      assert.equal((await wallet()).balance,total);
      await close();
    }
    assert.equal(total,11450);
    assert.equal(paidPence,8595);
    assert.equal(paid.size,5);
    assert.deepEqual(await sandbox(),testWallet);
    await choose(100);
    await consent();
    await action('confirm-order').click();
    await state('limit');
    await close();
    await choose(550);
    await action('confirm-order').waitFor();
    await owner.query('select scanborn_payments.revoke_adult($1)',[buyer]);
    await consent();
    await action('confirm-order').click();
    await state('disabled');
    assert.equal(await buttons.count(),0);
    assert.equal(shop.made.size,6,'only the cancelled order and five paid sessions exist');
    assert.equal((await wallet()).version,5);
    // Closing the shop or revoking age approval must not stop post-payment
    // verification. Check the 550 ST order against the unrelated test wallet.
    await enabled(false);
    await close();
    // The actual paused account can keep its original copy and request a
    // private review even after losing age approval. No provider write occurs.
    const example=paid.get(550).client_reference_id;
    await page.locator('#stPurchases').click();
    await dialog.locator('[data-order="'+example+'"]').click();
    const download=action('save-confirmation');
    await download.waitFor();
    const contents=await download.evaluate(async a=>(await fetch(a.href)).text());
    assert.ok(contents.includes('Reference '+example));
    assert.ok(contents.includes('550 ST · GBP £4.99'));
    assert.ok(contents.includes('UK-01'));
    await action('refund').click();
    await dialog.locator('input[name="refund-reason"][value="cancel"]').check();
    await action('review-refund').click();
    const send=action('send-refund');
    assert.equal((await owner.query('select * from scanborn_payments.refund_requests')).rowCount,0);
    await send.evaluate(b=>{b.click();b.click();});
    await dialog.locator('.sp-request').waitFor();
    assert.deepEqual((await owner.query('select order_id,reason from scanborn_payments.refund_requests')).rows,
      [{order_id:example,reason:'cancel'}]);
    assert.equal((await wallet()).balance,total);
    await close();
    const adjust=async(message,expected)=>{
      assert.deepEqual(await Promise.all([shop.hook(message),shop.hook(message,1)]),[200,200]);
      await page.locator('#stRefresh').click();
      await balance(expected);
      assert.equal((await wallet()).balance,expected);
      assert.equal(await buttons.count(),0);
      assert.deepEqual(await sandbox(),testWallet);
    };
    const s=paid.get(550);
    refund(s,99);
    await adjust(notify(s),11341);
    const challenge=dispute(s,400);
    await adjust(event(challenge,{type:'charge.dispute.created'}),10900);
    challenge.status='won';
    await adjust(event(challenge,{type:'charge.dispute.closed'}),11341);
    refund(s,400);
    await adjust(notify(s),10900);
    assert.equal((await wallet('bob')).balance,0);
    assert.deepEqual(await sandbox(),testWallet);
    assert.deepEqual(errors,[]);
  } finally {
    await enabled(false);
    await browser.close();
  }
}
