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
const older = {...pending,orderId:randomUUID(),creditedAt:createdAt,status:'refunded',removed:100,refundedPence:99};
const hosted = 'https://checkout.stripe.com/c/pay/cs_test_fixture#example';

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
  const dialog = page.locator('#stPurchasesDialog');
  const open = page.locator('#stPurchases');
  const action = name => dialog.locator('[data-action="'+name+'"]');
  const row = id => dialog.locator('button[data-order="'+id+'"]');
  const pack = dialog.locator('[data-pack="st_550"]');
  const fits = async()=>assert.ok(await dialog.evaluate(d=>{
    const box=d.getBoundingClientRect();
    return box.left>=-1 && box.right<=innerWidth+1 && d.scrollWidth<=d.clientWidth+1;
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
      const first=delivered?{...pending,status:'delivered',creditedAt:createdAt}:{...pending,requested};
      const orders=order ? [first,older,expired].filter(o=>o.orderId===order) : before?[older,expired]:[first];
      return {orders,next:before || order ? null : first.orderId};
    });
    await page.exposeFunction('requestCheck',id=>{
      requests.push(id);
      requested=true;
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
        window.signIn=()=>window.shop.connect({
          read:async()=>({balance:window.gameBalance??75,version:2,history:[],shards:0,feathers:0,rewards:[],shardRewards:[],
            owned:[],equipped:{},club:null,serverTime:new Date().toISOString()}),
          purchases:{history:window.getReceipts,request:window.requestCheck,async sandbox(body) {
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
      await api.sandbox({action:'wallet'});
      const rejects=async fn=>{try{await fn();return false;}catch{return true;}};
      const blocked=[await rejects(()=>api.sandbox({action:'grant'}))];
      account=crypto.randomUUID();
      for (const fn of [()=>api.history(),()=>api.request(order),()=>api.sandbox({action:'wallet'})]) {
        blocked.push(await rejects(fn));
      }
      return {calls,blocked};
    },{id:older.orderId,order:pending.orderId});
    assert.deepEqual(calls,{calls:[
      ['fixture','scanborn_purchase_history',{p_expected_user:older.orderId,p_before:null,p_order:pending.orderId}],
      ['fixture','scanborn_request_payment_check',{p_expected_user:older.orderId,p_order:pending.orderId}],
      ['fixture','scanborn-stripe-test',{body:{action:'wallet'}}]
    ],blocked:[true,true,true,true]});
    assert.equal(await action('test-tab').isVisible(),false);
    await action('older').click();
    await row(older.orderId).waitFor();
    assert.match(await row(older.orderId).innerText(),/refund/i);
    await row(expired.orderId).click();
    await dialog.getByText(/expired without payment/).waitFor();
    assert.equal(await action('recover').count(),0);
    assert.equal(await page.locator('#stBalance').innerText(),'75 ST');
    await fits();
    await action('close').click();
    await open.click();
    await row(pending.orderId).click();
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

    delivered=false;
    allowed=true;
    await mount();
    await action('test-tab').click();
    await pack.waitFor();
    assert.equal(await dialog.locator('[data-pack]').count(),5);
    await fits();
    await pack.click();
    await action('prepare').waitFor();
    assert.equal(attempts.length,0);
    assert.match(await dialog.innerText(),/£4\.99/);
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
    console.log('Seeker Token mobile receipts, account isolation, recovery and test checkout passed');
  } finally { await page.close(); }
}
