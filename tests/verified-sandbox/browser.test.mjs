import {test} from 'node:test';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';

const require = createRequire(new URL('../gifting/package.json',import.meta.url));
const {chromium} = require('playwright');
const binary = require('@sparticuz/chromium').default;

test('loopback test wallet binds consent and trusts only server receipts',async t=>{
  const browser = await chromium.launch({headless:true,executablePath:await binary.executablePath(),args:binary.args});
  t.after(()=>browser.close());
  const page = await browser.newPage({viewport:{width:320,height:630},isMobile:true,serviceWorkers:'block'});
  page.setDefaultTimeout(5000);
  const site = 'http://127.0.0.1:32109';
  const token = randomUUID(), userId = randomUUID();
  const calls = [], errors = [], nav = [];
  const wallet = {userId,balance:0,receipts:[]};
  const detail = {orderId:randomUUID(),confirmation:null,inbox:null,refundRequest:null};
  const terms = {version:'UK-01',text:'<img src="bad">',earlySupply:'Supply now',cancelRight:'Cancel rights'};
  let link, status, orderId, requestedReason = 'duplicate';
  const button = name => page.getByRole('button',{name});
  const wait = text => page.locator('#status').filter({hasText:text}).waitFor();
  const saved = async (id, name) => {
    const [file] = await Promise.all([page.waitForEvent('download'),page.locator('#'+id).click()]);
    assert.equal(file.suggestedFilename(),'Scanborn-test-'+name+'.txt');
    const text = await readFile(await file.path(),'utf8');
    await file.delete();
    assert.ok(!text.includes(token) && !text.includes(userId));
    return text;
  };
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',async route=>{
    const req = route.request();
    const {origin,pathname} = new URL(req.url());
    const auth = req.headers().authorization;
    if (origin !== site) {
      nav.push({origin,pathname,auth});
      return route.fulfill({contentType:'text/html',body:'Hosted test fixture'});
    }
    if (pathname === '/api') {
      const body = req.postDataJSON();
      calls.push(body);
      assert.equal(auth,'Bearer '+token);
      if (body.action === 'wallet' || body.action === 'recover') {
        assert.deepEqual(body,{action:body.action});
        return route.fulfill({json:wallet});
      }
      assert.equal(body.expectedUser,userId);
      if (body.action === 'receipt' || body.action === 'refund') {
        assert.equal(body.orderId,wallet.receipts[0].orderId);
        if (body.action === 'refund') {
          assert.deepEqual(body,{action:'refund',expectedUser:userId,orderId:detail.orderId,reason:requestedReason});
          detail.refundRequest = {status:'requested',requestedAt:'2026-12-30T12:45:00Z',
            kind:requestedReason === 'cancel' ? 'cancel' : 'refund'};
        }
        return route.fulfill({json:detail});
      }
      if (body.action === 'quote') {
        orderId = body.orderId;
        return route.fulfill({json:{orderId,pack:'st_550',units:550,pence:499,currency:'gbp',terms}});
      }
      if (body.action === 'checkout') return route.fulfill({json:{orderId,url:link}});
      if (body.action === 'cancel' || body.action === 'status')
        return route.fulfill({json:{orderId:body.orderId,status}});
      return route.abort();
    }
    if (!['/','/checkout-return','/app.mjs','/style.css'].includes(pathname)) return route.abort();
    const file = ['/', '/checkout-return'].includes(pathname) ? 'index.html' : pathname.slice(1);
    const contentType = file === 'index.html' ? 'text/html' : file === 'app.mjs' ? 'text/javascript' : 'text/css';
    return route.fulfill({body:await readFile(new URL(file,import.meta.url)),contentType:contentType+'; charset=utf-8'});
  });
  await page.goto(site+'/checkout-return#return/'+randomUUID());
  await wait('latest local test link');
  assert.equal(calls.length,0);
  await page.goto('about:blank');
  await page.goto(site+'/#token='+token);
  await wait('wallet loaded');
  assert.equal(page.url(),site+'/');
  assert.equal(await page.locator('#packs button').count(),5);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await button(/550 ST/).click();
  const offer = await saved('offer','offer');
  for (const value of [orderId,'550 ST · £4.99 GBP','UK-01',terms.text,terms.earlySupply,terms.cancelRight])
    assert.ok(offer.includes(value));
  assert.equal(calls.at(-1).action,'quote');
  assert.ok(await page.locator('#confirm').isDisabled());
  await page.locator('#supply').check();
  assert.ok(await page.locator('#confirm').isDisabled());
  await page.locator('#rights').check();
  assert.equal(await page.locator('#terms img').count(),0);
  const confirmation = {confirmed:true,orderId,pack:'st_550',units:550,pence:499,currency:'gbp',
    termsVersion:'UK-01',earlySupply:true,cancelRight:true};
  for (link of ['https://checkout.stripe.com/c/pay/cs_live_block',
    'https://checkout.stripe.com/c/pay/%63s_live_block','https://example.invalid/c/pay/cs_test_bad']) {
    await page.locator('#confirm').evaluate(b=>{ b.click(); b.click(); });
    await wait('Could not verify');
    assert.deepEqual(calls.at(-1).confirmation,confirmation);
  }
  assert.equal(calls.filter(c=>c.action==='checkout').length,3);
  assert.deepEqual(nav,[]);
  link='https://checkout.stripe.com/c/pay/cs_test_demo#fixture';
  await button('Open test checkout').click();
  await page.waitForURL(link);
  assert.deepEqual(nav,[{origin:'https://checkout.stripe.com',pathname:'/c/pay/cs_test_demo',auth:undefined}]);
  status='paid';
  wallet.receipts.push({orderId,pack:'st_550',status:'pending'});
  await page.goto(site+'/checkout-return#return/'+orderId);
  await wait('Awaiting wallet confirmation');
  assert.equal(page.url(),site+'/');
  assert.equal(await page.locator('#balance').textContent(),'0 ST');
  status='failed';
  await button('Check status').click();
  await wait('declined');
  await button('Resume').click();
  await page.locator('#confirm').waitFor();
  assert.equal(orderId,confirmation.orderId);
  assert.ok(await page.locator('#confirm').isDisabled());
  assert.ok(!await page.locator('#rights').isChecked());
  await button('Go back').click();
  assert.equal(await page.locator('#offer').getAttribute('href'),null);
  status='cancelled';
  await button('Cancel checkout').click();
  await wait('Checkout cancelled');
  wallet.receipts[0].status='expired';
  await button('Recheck with Stripe').click();
  await page.getByText(/550 ST · Expired/).waitFor();
  assert.equal(calls.at(-1).action,'recover');
  wallet.balance=550;
  wallet.receipts.unshift({orderId:detail.orderId,pack:'st_550',status:'delivered'});
  await button('Refresh wallet').click();
  await page.getByText(/550 ST · Delivered/).waitFor();
  assert.equal(await page.locator('#balance').textContent(),'550 ST');
  const receipt = 'TEST ONLY\nReference '+detail.orderId+'\n550 ST · £4.99\n<img src="bad">';
  detail.confirmation = receipt;
  await button('View receipt').click();
  await page.locator('#inbox').filter({hasText:/No copy yet/}).waitFor();
  await page.locator('#copy summary').click();
  assert.equal(await page.locator('#document').textContent(),receipt);
  assert.equal(await page.locator('#document img').count(),0);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  detail.inbox = receipt;
  await button('Refresh receipt').click();
  await page.locator('#inbox').filter({hasText:/delivered automatically/}).waitFor();
  assert.equal(await saved('download','confirmation'),receipt);
  assert.ok(await page.locator('#requestCopy').isHidden());
  assert.ok(await button('Review request').isDisabled());
  await page.selectOption('#reason','cancel');
  await button('Review request').click();
  await button('Go back and edit').click();
  assert.equal(calls.filter(c=>c.action==='refund').length,0);
  await page.selectOption('#reason','duplicate');
  await button('Review request').click();
  assert.match(await page.locator('#summary').textContent(),/Duplicate charge/);
  await page.locator('#submitRefund').evaluate(b=>{ b.click(); b.click(); });
  await page.locator('#caseStatus').filter({hasText:/Request received/}).waitFor();
  assert.equal(calls.filter(c=>c.action==='refund').length,1);
  assert.equal(await page.locator('#balance').textContent(),'550 ST');
  const refund = await saved('requestCopy','request');
  for (const value of [detail.orderId,detail.refundRequest.requestedAt,'I want a refund for this order'])
    assert.ok(refund.includes(value));
  for (const [state,caseText,status,orderText] of [
    ['reviewing','Under review','partial','Partly refunded'],
    ['closed','Case closed','refunded','Refunded']
  ]) {
    detail.refundRequest.status = state;
    wallet.receipts[0].status = status;
    await button('Refresh receipt').click();
    await page.locator('#caseStatus').filter({hasText:caseText}).waitFor();
    assert.ok((await page.locator('#detailTitle').textContent()).includes(orderText));
    assert.equal(await page.locator('#document').textContent(),receipt);
    assert.ok(await page.locator('#requestRefund').isHidden());
    assert.equal(await saved('requestCopy','request'),refund);
  }
  await button('Back to orders').click();
  assert.equal(await page.locator('#download').getAttribute('href'),null);
  assert.equal(await page.locator('#requestCopy').getAttribute('href'),null);
  assert.equal(await page.locator('#document').textContent(),'');
  detail.refundRequest = null;
  wallet.receipts[0].status = 'review';
  await button('Refresh wallet').click();
  await page.getByText(/550 ST · In review/).waitFor();
  await button('View receipt').click();
  await page.locator('#detailTitle').filter({hasText:'In review'}).waitFor();
  assert.ok(await page.locator('#requestRefund').isHidden());
  await button('Back to orders').click();
  detail.inbox = 'Different confirmation';
  await button('View receipt').click();
  await wait('Could not verify');
  assert.ok(await page.locator('#detail').isHidden());
  terms.version='UK-02';
  link='https://checkout.stripe.com/opaque-example?locale=en-GB#sandbox';
  await button(/550 ST/).click();
  assert.match(await saved('offer','offer'),/UK-02/);
  await page.locator('#supply').check();
  await page.locator('#rights').check();
  await button('Open test checkout').click();
  await page.waitForURL(link);
  assert.equal(calls.at(-1).confirmation.termsVersion,'UK-02');
  requestedReason = 'cancel';
  detail.orderId = orderId;
  detail.inbox = detail.confirmation = receipt.replace(wallet.receipts[0].orderId,orderId);
  wallet.receipts = [{orderId,pack:'st_550',status:'delivered'}];
  await page.goto(site+'/');
  await button('View receipt').click();
  await page.selectOption('#reason','cancel');
  await button('Review request').click();
  assert.match(await page.locator('#summary').textContent(),/I want to cancel this order/);
  assert.equal(calls.filter(c=>c.action==='refund').length,1);
  await button('Send cancellation request').click();
  const cancellation = await saved('requestCopy','request');
  for (const value of [orderId,detail.refundRequest.requestedAt,'I want to cancel this order'])
    assert.ok(cancellation.includes(value));
  await page.reload();
  await button('View receipt').click();
  assert.equal(await saved('requestCopy','request'),cancellation);
  assert.ok(await page.locator('#requestRefund').isHidden());
  assert.equal(calls.filter(c=>c.action==='refund').length,2);
  assert.deepEqual(errors,[]);
});
