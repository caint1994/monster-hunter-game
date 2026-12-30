import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

const root = new URL('../',import.meta.url);
const site = 'https://scanbornmonsters.com';
const packs = [[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]]
  .map(([units,pence])=>({id:'st_'+units,units,pence}));
const createdAt = '2026-12-29T12:00:00Z';
const pending = {orderId:randomUUID(),pack:'st_100',pence:99,createdAt,creditedAt:null,
  status:'pending',removed:0,review:0,refundedPence:0,requested:false};
const expired = {...pending,orderId:randomUUID(),status:'expired'};
const earlyRefund={...pending,orderId:randomUUID(),status:'refunded',refundedPence:99};
const older = {...pending,orderId:randomUUID(),creditedAt:createdAt,status:'refunded',removed:100,refundedPence:99};
const hosted = 'https://checkout.stripe.com/c/pay/cs_test_fixture#example';
const confirmation=id=>'SCANBORN · ORDER CONFIRMATION · TEST ONLY\nReference '+id+
  '\n100 ST · GBP £0.99\nChoices agreed\nOriginal terms for this test receipt.';

// Mount the real market, wallet, purchase UI and styles. No account, payment,
// CDN or navigation request can leave this isolated browser context.
export async function checkPurchases(browser) {
  const page = await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(6000);
  const source = await readFile(new URL('index.html',root),'utf8');
  const market = source.match(/<section id="marketplaceSection"[\s\S]*?<\/section>/)?.[0];
  assert.ok(market);
  const errors = [], requests = [], attempts = [], external = [];
  let inHistory = true, allowed = false, requested = false, delivered = false, testOrder = null, url = hosted, delay;
  let paymentReview=false, loseCheckReply=false;
  const refundCalls=[];
  let refundState, loseRefundReply=false, noLongerEligible=false, refundDelay, receiptPatch;
  const dialog = page.locator('#stPurchasesDialog');
  const open = page.locator('#stPurchases');
  const action = name => dialog.locator('[data-action="'+name+'"]');
  const row = id => dialog.locator('button[data-order="'+id+'"]');
  const pack = dialog.locator('[data-pack="st_550"]');
  const fits = async()=>assert.ok(await dialog.evaluate(d=>{
    const box=d.getBoundingClientRect();
    const body=d.querySelector('.sp-body');
    return box.left>=-1 && box.right<=innerWidth+1 && d.scrollWidth<=d.clientWidth+1 && body.scrollWidth<=body.clientWidth+1;
  }),'purchase screen must fit without horizontal scrolling');
  const twice = locator => locator.evaluate(b=>{b.click(); b.click();});

  try {
    page.on('pageerror',e=>errors.push(e.message));
    await page.context().route('**/*',async route=>{
      const u = new URL(route.request().url());
      if (u.origin!==site) { external.push(u.origin); return route.abort(); }
      if (u.pathname==='/') return route.fulfill({contentType:'text/html',body:
        '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
        '<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/seeker-tokens.css">'+
        '<main class="game">'+market+'</main><script src="/seeker-tokens.js"></script>'});
      const file=u.pathname.slice(1);
      if (!['style.css','seeker-tokens.css','seeker-tokens.js','seeker-purchases.mjs',
        'cloud-save.mjs','story-save.mjs'].includes(file)) return route.abort();
      return route.fulfill({contentType:(file.endsWith('css')?'text/css':'text/javascript')+'; charset=utf-8',
        body:await readFile(new URL(file,root))});
    });
    await page.exposeFunction('getReceipts',(before,order)=>{
      const first=delivered?{...pending,status:'delivered',creditedAt:createdAt}:{...pending,requested,...(paymentReview?{paymentReview:true}:{})};
      const orders=order ? [first,older,expired,earlyRefund].filter(o=>o.orderId===order) : before?[older,expired,earlyRefund]:[first];
      if (order===earlyRefund.orderId) return {orders:[{...earlyRefund,confirmation:confirmation(order)}],next:null};
      if (order===pending.orderId) {
        if (delivered || paymentReview) first.confirmation=confirmation(order);
        if (refundState) first.refundRequest=refundState;
        Object.assign(first,receiptPatch);
      }
      return {orders,next:before || order ? null : first.orderId};
    });
    await page.exposeFunction('requestRefund',async (...args)=>{
      refundCalls.push(args);
      if (noLongerEligible) return null;
      refundState={status:'requested',requestedAt:createdAt};
      if (refundDelay) await refundDelay;
      if (loseRefundReply) throw Error('Lost reply after recording the request');
      return refundState;
    });
    await page.exposeFunction('requestCheck',id=>{
      requests.push(id);
      requested=true;
      if (loseCheckReply) throw Error('Connection lost after queueing');
      return true;
    });
    await page.exposeFunction('testWallet',async body=>{
      if (!allowed) return {denied:true};
      if (body.action==='checkout') {
        attempts.push(body);
        testOrder={orderId:body.orderId,pack:body.pack,status:'pending'};
        if (delay) await delay;
        return {url,testMode:true,orderId:body.orderId};
      }
      if (body.action==='cancel') {
        assert.equal(body.orderId,testOrder.orderId);
        testOrder.status='cancelled';
      } else assert.equal(body.action,'wallet');
      // The sandbox RPC timestamps history only. Its selected order has
      // no timestamp and can fall outside the ten most recent purchases.
      return {packs,balance:testOrder?.status==='paid'?550:0,
        history:inHistory&&testOrder?[{...testOrder,createdAt}]:[],
        order:body.orderId===testOrder?.orderId?testOrder:null};
    });
    async function mount() {
      await page.goto(site+'/');
      await page.evaluate(()=>{
        document.getElementById('marketplaceSection').style.display='block';
        window.shop=window.ScanbornTokens.mount();
        window.shop.open('tokens');
        window.settings={dailyPence:null,monthlyPence:null,hourlyOrders:null,version:0};
        window.limitReads=0;
        window.limitSaves=[];
        const limits={
          async limits(){
            window.limitReads++;
            if (!window.adult) throw Object.assign(Error('Denied'),{code:'42501'});
            return {...window.settings};
          },
          async saveLimits(change){
            window.limitSaves.push(change);
            if (!window.adult) throw Object.assign(Error('Denied'),{code:'42501'});
            if (window.settings.version!==change.version) throw Object.assign(Error('Changed'),{code:'40001'});
            window.settings={...change,version:change.version+1};
            if (window.lostReply) throw Error('Connection lost');
            return {...window.settings};
          }
        };
        window.signIn=()=>window.shop.connect({
          read:async()=>({balance:window.gameBalance??75,version:2,history:[],shards:0,feathers:0,rewards:[],shardRewards:[],
            owned:[],equipped:{},club:null,serverTime:new Date().toISOString()}),
          purchases:{...limits,history:window.getReceipts,request:window.requestCheck,requestRefund:window.requestRefund,async sandbox(body) {
            if (body.action==='checkout') window.preparing=true;
            const response=await window.testWallet(body);
            if (body.action==='checkout') window.preparing=false;
            if(response.denied) throw Object.assign(Error('Access denied'),{status:403,context:{status:403}});
            return response;
          }}
        });
      });
      assert.equal(await open.isVisible(),false);
      assert.equal(await page.locator('#stPacks a,#stPacks button').count(),0);
      await page.evaluate(()=>window.signIn());
      await page.waitForFunction(()=>document.getElementById('stBalance').textContent==='75 ST');
      await open.click();
      await row(pending.orderId).waitFor();
    }

    await mount();
    const help=dialog.locator('.sp-purchase-help');
    await help.locator('summary').click();
    assert.match(await help.innerText(),/scanbornmonsters@gmail\.com/);
    assert.match(await help.innerText(),/without a receipt/);
    assert.equal(await help.locator('form,a,input,textarea').count(),0);
    await help.locator('summary').click();
    // Exercise the real transport independently of the mock panel above.
    // A stale panel cannot use a different account's current session.
    const calls=await page.evaluate(async({id,order})=>{
      const {cloudTransport}=await import('/cloud-save.mjs');
      const calls=[];
      let account=id;
      const auth={
        getSession:async()=>({data:{session:{access_token:'fixture'}}}),
        getUser:async token=>({data:{user:{id:account,email_confirmed_at:'now'}}})
      };
      const transport=cloudTransport({auth},token=>{
        const record=async(name,args)=>{calls.push([token,name,args]);return {data:true};};
        return {rpc:record,functions:{invoke:record}};
      });
      const api=transport.purchaseAccess(id);
      await api.history(null,order);
      await api.request(order);
      await api.requestRefund(order,'duplicate');
      await api.sandbox({action:'wallet'});
      const limits={dailyPence:99,monthlyPence:null,hourlyOrders:2,version:5};
      await api.limits();
      await api.saveLimits(limits);
      const rejects=async fn=>{try{await fn();return false;}catch{return true;}};
      const blocked=[await rejects(()=>api.sandbox({action:'grant'})),
        await rejects(()=>api.requestRefund(order,'private free text')),
        await rejects(()=>api.requestRefund('invalid order','other'))];
      for (const dailyPence of [0,-1,2.5,2147483648,undefined,'99']) {
        blocked.push(await rejects(()=>api.saveLimits({...limits,dailyPence})));
      }
      account=crypto.randomUUID();
      for (const fn of [()=>api.history(),()=>api.request(order),()=>api.requestRefund(order,'other'),()=>api.sandbox({action:'wallet'}),
        ()=>api.limits(),()=>api.saveLimits(limits)]) {
        blocked.push(await rejects(fn));
      }
      return {calls,blocked};
    },{id:older.orderId,order:pending.orderId});
    assert.deepEqual(calls,{calls:[
      ['fixture','scanborn_purchase_history',{p_expected_user:older.orderId,p_before:null,p_order:pending.orderId}],
      ['fixture','scanborn_request_payment_check',{p_expected_user:older.orderId,p_order:pending.orderId}],
      ['fixture','scanborn_request_refund',{p_expected_user:older.orderId,p_order:pending.orderId,p_reason:'duplicate'}],
      ['fixture','scanborn-stripe-test',{body:{action:'wallet'}}],
      ['fixture','scanborn_purchase_limits',{p_expected_user:older.orderId}],
      ['fixture','scanborn_set_purchase_limits',{p_expected_user:older.orderId,p_version:5,p_daily_pence:99,
        p_monthly_pence:null,p_hourly_orders:2}]
    ],blocked:Array(15).fill(true)});
    // A valid call can still return after another account has signed in.
    assert.deepEqual(await page.evaluate(async({id,order})=>{
      const {cloudTransport}=await import('/cloud-save.mjs');
      let active=id;
      const auth={getSession:async()=>({data:{session:{access_token:'fixture'}}}),
        getUser:async()=>({data:{user:{id:active,email_confirmed_at:'now'}}})};
      const change=async()=>{active=crypto.randomUUID();return {data:{private:true}};};
      const api=cloudTransport({auth},()=>({rpc:change,functions:{invoke:change}})).purchaseAccess(id);
      const results=[];
      for (const call of [()=>api.history(),()=>api.history(null,order),()=>api.requestRefund(order,'other'),
          ()=>api.purchase({action:'status',orderId:order})]) {
        active=id;
        try {await call();results.push('leak');} catch {results.push(active!==id);}
      }
      return results;
    },{id:older.orderId,order:pending.orderId}),[true,true,true,true]);
    assert.equal(await action('test-tab').isVisible(),false);
    assert.equal(await page.evaluate(()=>window.limitReads),0);
    await action('limits').click();
    await dialog.getByText(/only verified adults/i).waitFor();
    assert.equal(await dialog.locator('input').count(),0);
    assert.equal(await action('save-limits').count(),0);
    await action('back').click();
    await page.evaluate(()=>{window.adult=true;});
    await page.setViewportSize({width:320,height:568});
    await action('limits').click();
    const daily=dialog.getByLabel(/Spend in 24 hours/);
    const monthly=dialog.getByLabel(/Spend in 30 days/);
    const hourly=dialog.getByLabel(/Orders in 1 hour/);
    assert.equal(await daily.inputValue(),'');
    assert.equal(await monthly.inputValue(),'');
    assert.equal(await hourly.inputValue(),'');
    assert.match(await dialog.innerText(),/real-money sales are disabled/i);
    await fits();
    await action('review-limits').click();
    await dialog.getByText(/no changes to save/i).waitFor();
    for (const invalid of ['0','-1','1.001','1e5','£1','1,20','21474836.48',' ']) {
      await daily.fill(invalid);
      await hourly.fill('1.2');
      await action('review-limits').click();
      assert.equal(await daily.getAttribute('aria-invalid'),'true');
      assert.equal(await hourly.getAttribute('aria-invalid'),'true');
      assert.equal(await action('save-limits').count(),0);
    }
    await fits();
    await daily.fill('0.29');
    await monthly.fill('21474836.47');
    await hourly.fill('2147483648');
    await action('review-limits').click();
    assert.equal(await hourly.getAttribute('aria-invalid'),'true');
    await hourly.fill('3');
    await hourly.press('Enter');
    await action('save-limits').waitFor();
    assert.match(await dialog.innerText(),/No limit → £0\.29/);
    assert.match(await dialog.innerText(),/No limit → £21,474,836\.47/);
    assert.match(await dialog.innerText(),/gross spend before refunds/);
    assert.match(await dialog.innerText(),/links can’t be cancelled here/);
    await fits();
    await action('edit-limits').click();
    assert.equal(await daily.inputValue(),'0.29');
    await monthly.fill('100.5');
    await action('review-limits').click();
    assert.deepEqual(await page.evaluate(()=>window.limitSaves),[]);
    await twice(action('save-limits'));
    await dialog.getByText(/personal limits saved/i).waitFor();
    assert.deepEqual(await page.evaluate(()=>window.limitSaves),
      [{dailyPence:29,monthlyPence:10050,hourlyOrders:3,version:0}]);
    assert.equal(await monthly.inputValue(),'100.50');
    await daily.fill('');
    await action('review-limits').click();
    assert.match(await dialog.innerText(),/£0\.29 → No limit/);
    assert.match(await action('save-limits').innerText(),/confirm removal/i);
    await action('save-limits').click();
    await dialog.getByText(/personal limits saved/i).waitFor();
    assert.deepEqual(await page.evaluate(()=>window.settings),
      {dailyPence:null,monthlyPence:10050,hourlyOrders:3,version:2});
    // A concurrent update wins, and the old draft must never be auto-replayed.
    await monthly.fill('');
    await hourly.fill('');
    await action('review-limits').click();
    await page.evaluate(()=>{window.settings={dailyPence:999,monthlyPence:5000,hourlyOrders:2,version:3};});
    await action('save-limits').click();
    await dialog.getByText(/changed elsewhere/i).waitFor();
    assert.equal(await daily.inputValue(),'9.99');
    assert.equal(await monthly.inputValue(),'50.00');
    assert.equal(await hourly.inputValue(),'2');
    assert.equal(await page.evaluate(()=>window.limitReads),3);
    assert.equal(await page.evaluate(()=>window.limitSaves.length),3);
    await daily.fill('');
    await monthly.fill('');
    await hourly.fill('');
    await action('review-limits').click();
    await action('save-limits').click();
    await dialog.getByText(/personal limits saved/i).waitFor();
    assert.deepEqual(await page.evaluate(()=>window.settings),
      {dailyPence:null,monthlyPence:null,hourlyOrders:null,version:4});
    await hourly.fill('1');
    await action('review-limits').click();
    await page.evaluate(()=>{window.adult=false;});
    await action('save-limits').click();
    await dialog.getByText(/only verified adults/i).waitFor();
    assert.equal(await page.evaluate(()=>window.settings.hourlyOrders),null);
    assert.equal(attempts.length,0);
    await action('back').click();
    await page.evaluate(()=>{
      window.adult=true;
      delete window.settings.dailyPence;
    });
    await action('limits').click();
    await action('retry').waitFor();
    assert.equal(await dialog.locator('input').count(),0);
    await page.evaluate(()=>{
      window.settings.dailyPence=null;
      window.lostReply=true;
    });
    await action('retry').click();
    await daily.fill('20.50');
    await action('review-limits').click();
    await action('save-limits').click();
    await action('retry').waitFor();
    assert.equal(await action('retry').textContent(),'Check current limits');
    const saves=await page.evaluate(()=>window.limitSaves.length);
    await action('retry').click();
    assert.equal(await daily.inputValue(),'20.50');
    assert.equal(await page.evaluate(()=>window.limitSaves.length),saves);
    await action('back').click();
    await page.setViewportSize({width:375,height:667});
    await action('older').click();
    await row(older.orderId).waitFor();
    assert.match(await row(older.orderId).innerText(),/refund/i);
    await row(earlyRefund.orderId).click();
    await dialog.getByText(/full pack price was refunded/).waitFor();
    assert.equal(await action('recover').count(),0);
    assert.equal(await action('refund').count(),0);
    assert.ok(await action('save-confirmation').isVisible());
    assert.equal(await dialog.getByText(/deducted or held/i).count(),0);
    await action('back').click();
    await action('older').click();
    await row(expired.orderId).click();
    await dialog.getByText(/expired without payment/).waitFor();
    assert.equal(await action('recover').count(),0);
    assert.equal(await action('save-confirmation').count(),0);
    assert.equal(await action('refund').count(),0);
    assert.equal(await page.locator('#stBalance').innerText(),'75 ST');
    await fits();
    await action('close').click();
    paymentReview=true;
    await open.click();
    assert.match(await row(pending.orderId).innerText(),/Under review/);
    await row(pending.orderId).click();
    await dialog.getByText(/don’t need to pay again/).waitFor();
    assert.ok(await action('save-confirmation').isVisible());
    assert.equal(await action('refund').count(),0);
    paymentReview=false;
    await twice(action('recover'));
    await page.waitForFunction(()=>/requested|queued|checking|submitted/i.test(document.getElementById('stPurchasesDialog').innerText));
    assert.deepEqual(requests,[pending.orderId]);
    assert.equal(attempts.length,0);
    await fits();

    delivered=true;
    await page.evaluate(()=>{window.gameBalance=175;});
    await action('check').click();
    await dialog.locator('[data-state="delivered"]').waitFor();
    await page.waitForFunction(()=>document.getElementById('stBalance').textContent==='175 ST');
    assert.equal(await action('recover').count(),0);

    // Paused sales still permit a private copy of the original order and a
    // request for review. Neither action belongs to the sandbox.
    await page.setViewportSize({width:320,height:568});
    const download=action('save-confirmation');
    const blobURL=await download.getAttribute('href');
    assert.ok(blobURL.startsWith('blob:'));
    const [file]=await Promise.all([page.waitForEvent('download'),download.click()]);
    assert.equal(file.suggestedFilename(),'Scanborn-confirmation.txt');
    assert.equal(await readFile(await file.path(),'utf8'),confirmation(pending.orderId));
    await file.delete();
    await page.evaluate(()=>{
      const revoke=URL.revokeObjectURL.bind(URL);
      window.revoked=[];
      URL.revokeObjectURL=url=>{window.revoked.push(url);revoke(url)};
      document.body.classList.add('scanborn-large-text');
    });
    await fits();
    await action('refund').click();
    assert.ok(await page.evaluate(url=>window.revoked.includes(url),blobURL));
    assert.ok(await action('review-refund').isDisabled());
    assert.equal(await dialog.locator('input:checked,textarea,input[type=text],input[type=file]').count(),0);
    const reason=value=>dialog.locator('input[name="refund-reason"][value="'+value+'"]');
    assert.equal(await dialog.getByRole('radio').count(),5);
    await fits();
    await reason('unauthorised').check();
    await action('review-refund').click();
    await dialog.getByText(/Contact your card provider immediately too\./,{exact:true}).first().waitFor();
    await fits();
    await action('change-reason').click();
    assert.ok(await action('review-refund').isDisabled());
    await reason('duplicate').check();
    await action('review-refund').click();
    await action('back').click();
    assert.deepEqual(refundCalls,[]);
    await action('refund').click();
    await reason('cancel').check();
    await action('review-refund').click();
    assert.match(await action('send-refund').innerText(),/cancellation/i);
    await twice(action('send-refund'));
    await dialog.getByText('Refund request received').waitFor();
    assert.deepEqual(refundCalls,[[pending.orderId,'cancel']]);
    assert.equal(await action('refund').count(),0);
    assert.equal(await page.locator('#stBalance').innerText(),'175 ST');
    await fits();
    await page.evaluate(()=>document.body.classList.remove('scanborn-large-text'));
    for (const [status,label] of [['reviewing','Refund request under review'],['closed','Refund request closed']]) {
      refundState.status=status;
      await action('check').click();
      await dialog.getByText(label).waitFor();
      assert.equal(await action('refund').count(),0);
    }
    // An older, mismatched or disputed receipt never offers an unrelated
    // confirmation and never provides an ineligible refund path.
    refundState=null;
    for (const status of ['held','review','lost','refunded']) {
      receiptPatch={status,removed:100,refundedPence:status==='refunded'?99:0,confirmation:confirmation(older.orderId)};
      await action('check').click();
      await dialog.locator('[data-state="'+status+'"]').waitFor();
      assert.equal(await download.count(),0);
      assert.equal(await action('refund').count(),0);
      assert.ok(await help.isVisible());
    }
    receiptPatch={status:'partial',removed:10,refundedPence:10};
    await action('check').click();
    await action('refund').click();
    await reason('faulty').check();
    await action('review-refund').click();
    noLongerEligible=true;
    await twice(action('send-refund'));
    await dialog.getByText('Request unavailable here').waitFor();
    assert.ok(await help.isVisible());
    assert.equal(await action('refund').count(),0);
    noLongerEligible=false;
    await action('check').click();
    await action('refund').click();
    await reason('other').check();
    await action('review-refund').click();
    loseRefundReply=true;
    await twice(action('send-refund'));
    assert.equal(await action('retry').textContent(),'Recheck receipt');
    await twice(action('retry'));
    await dialog.getByText('Refund request received').waitFor();
    assert.deepEqual(refundCalls,['cancel','faulty','other'].map(reason=>[pending.orderId,reason]));
    assert.equal(await action('refund').count(),0);
    assert.equal(await page.locator('#stBalance').innerText(),'175 ST');
    // A reply arriving after sign-out must never reveal a case or private copy.
    refundState=receiptPatch=null;
    loseRefundReply=false;
    await action('check').click();
    await action('refund').click();
    await reason('duplicate').check();
    await action('review-refund').click();
    let finish;
    refundDelay=new Promise(resolve=>{finish=resolve;});
    await action('send-refund').click();
    await dialog.getByText(/sending your private request/i).waitFor();
    await page.evaluate(()=>window.shop.disconnect());
    finish();
    await dialog.waitFor({state:'detached'});
    assert.equal(await download.count(),0);
    assert.deepEqual(attempts,[]);
    refundState=null;
    await page.setViewportSize({width:375,height:667});

    delivered=false;
    // A queued request can lose its reply. Recheck the same receipt with a
    // read, even if the user double taps, and never repeat the write.
    requested=false;
    loseCheckReply=true;
    await mount();
    await row(pending.orderId).click();
    await twice(action('recover'));
    assert.equal(await action('retry').textContent(),'Recheck receipt');
    await twice(action('retry'));
    await dialog.getByText(/payment check requested/i).waitFor();
    assert.equal(await action('recover').count(),0);
    assert.deepEqual(requests,[pending.orderId,pending.orderId]);
    assert.equal(attempts.length,0);
    loseCheckReply=false;
    allowed=true;
    await mount();
    await action('test-tab').click();
    await pack.waitFor();
    assert.equal(await action('limits').count(),0);
    assert.equal(await dialog.locator('[data-pack]').count(),5);
    await fits();
    for (const {id,units,pence} of packs) {
      await dialog.locator('[data-pack="'+id+'"]').click();
      await action('prepare').waitFor();
      const text=await dialog.innerText();
      assert.ok(text.includes(units.toLocaleString('en-GB')+' ST'));
      assert.ok(text.includes('£'+(pence/100).toFixed(2)));
      assert.match(text,/Real charge\s*£0\.00/);
      assert.equal(await action('launch').count(),0);
      await action('back').click();
    }
    await pack.click();
    await action('prepare').waitFor();
    assert.equal(attempts.length,0);
    assert.match(await dialog.innerText(),/£4\.99/);
    assert.match(await dialog.innerText(),/550 ST/);
    assert.match(await dialog.innerText(),/Real charge\s*£0\.00/);
    assert.match(await action('prepare').innerText(),/confirm test checkout/i);
    await twice(action('prepare'));
    const link=action('launch');
    await link.waitFor();
    assert.equal(await link.getAttribute('href'),hosted);
    assert.equal(await link.getAttribute('target'),'_blank');
    assert.match(await link.getAttribute('rel'),/noopener/);
    assert.match(await link.getAttribute('rel'),/noreferrer/);
    assert.deepEqual(attempts,[{action:'checkout',orderId:testOrder.orderId,pack:'st_550'}]);
    await fits();

    // Reopen an existing pending order, then verify its server-side state.
    await mount();
    await action('test-tab').click();
    await row(testOrder.orderId).click();
    await action('resume').waitFor();
    assert.match(await dialog.innerText(),/29 Dec 2026/);
    await action('resume').click();
    await action('prepare').waitFor();
    assert.equal(attempts.length,1);
    assert.equal(await link.count(),0);
    assert.match(await dialog.innerText(),/Real charge\s*£0\.00/);
    await twice(action('prepare'));
    await link.waitFor();
    assert.deepEqual(attempts,[attempts[0],attempts[0]]);
    testOrder.status='paid';
    inHistory=false;
    await link.evaluate(el=>{
      el.addEventListener('click',e=>e.preventDefault(),{once:true});
      el.click();
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await dialog.locator('[data-state="paid"]').waitFor();
    assert.equal(await action('refund').count(),0);
    assert.equal(await download.count(),0);
    assert.doesNotMatch(await dialog.innerText(),/Invalid Date|29 Dec 2026/);
    inHistory=true;
    assert.equal(await page.locator('#stBalance').innerText(),'75 ST');
    await page.setViewportSize({width:320,height:568});
    await fits();
    await action('game-tab').click();
    await row(pending.orderId).waitFor();
    assert.equal(await row(testOrder.orderId).count(),0);

    await action('test-tab').click();
    await pack.click();
    await action('prepare').click();
    await link.waitFor();
    await action('check').click();
    await action('cancel').click();
    await dialog.locator('[data-state="cancelled"]').waitFor();
    assert.equal(await action('resume').count(),0);
    assert.equal(await page.locator('#stBalance').innerText(),'75 ST');
    assert.equal(await page.evaluate(()=>window.limitReads),0);
    assert.deepEqual(await page.evaluate(()=>window.limitSaves),[]);

    for (const badLink of [hosted.replace('cs_test_','cs_live_'), 'blob:'+hosted,
      hosted.replace('.com/', '.com.example/')]) {
      testOrder=null;
      url=badLink;
      await mount();
      await action('test-tab').click();
      await pack.click();
      await action('prepare').click();
      await dialog.getByText(/couldn’t verify|unexpected|invalid|unsafe|locked/i).first().waitFor();
      assert.equal(await link.count(),0);
      assert.equal(await page.locator('#stBalance').innerText(),'75 ST');
      const count=attempts.length;
      await action('retry').click();
      await action('prepare').waitFor();
      assert.match(await dialog.innerText(),/Real charge\s*£0\.00/);
      assert.equal(attempts.length,count);
      url=hosted;
      await twice(action('prepare'));
      await link.waitFor();
      assert.equal(attempts.length,count+1);
      assert.deepEqual(attempts.at(-1),attempts.at(-2));
    }

    testOrder=null;
    url=hosted;
    await mount();
    await action('test-tab').click();
    await pack.click();
    let release;
    delay=new Promise(resolve=>{release=resolve;});
    await action('prepare').click();
    await page.waitForFunction(()=>window.preparing===true);
    await page.evaluate(()=>window.shop.disconnect());
    release();
    await page.waitForFunction(()=>window.preparing===false);
    await dialog.waitFor({state:'hidden'});
    assert.equal(await page.locator('#stBalance').innerText(),'— ST');
    assert.equal(await open.isVisible(),false);
    assert.equal(await link.count(),0);

    await page.context().setOffline(true);
    await page.evaluate(()=>window.signIn());
    await page.waitForFunction(()=>navigator.onLine===false);
    assert.ok(!await open.isVisible() || await open.isDisabled());
    assert.deepEqual(external,[]);
    assert.deepEqual(errors,[]);
    console.log('Seeker Token mobile receipts, personal limits, account isolation, recovery and test checkout passed');
  } finally { await page.close(); }
}
