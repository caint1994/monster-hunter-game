import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const live = 'https://scanbornmonsters.com/sandbox/checkout';
const sdk = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
const fakeCheckout = 'https://checkout.stripe.com/c/pay/cs_test_demo#sample';
const packs = [[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]]
  .map(([units,pence]) => ({id:'st_' + units, units, pence}));

// Real account-session, cloud-save and checkout modules. Only the SDK is a stub.
// Every request is intercepted, including the final hosted checkout navigation.
export async function checkStripeSandbox(browser, game = root) {
  const page = await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true});
  page.setDefaultTimeout(6000);
  const errors = [], calls = [], navigations = [];
  let sdkLoads = 0, signedIn = true, answer;
  const wallet = (order = null) => ({data:{
    packs, order, balance:order?.status === 'paid' ? 550 : 0,
    history:order ? [{...order, createdAt:'2026-12-29T14:00:00Z'}] : []
  }});
  const fail = status => ({error:{context:{status}}});
  const wait = state => page.locator('#status[data-state="' + state + '"]').waitFor();
  const pack = page.locator('[data-pack="st_550"]');
  try {
    page.on('pageerror', error => errors.push(error.message));
    await page.exposeFunction('mockInvoke', (name, {headers, body}) => {
      calls.push({name, headers, body});
      return typeof answer === 'function' ? answer(body) : answer;
    });
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.href === sdk) {
        sdkLoads++;
        return route.fulfill({contentType:'text/javascript', headers:{'Access-Control-Allow-Origin':'*'},body:`
          export function createClient() {
            const user = {id:'aaaaaaaa-1111-4111-8111-111111111111',email_confirmed_at:'now'};
            const session = ${signedIn} ? {user, access_token:'test-token'} : null;
            return {auth:{
              onAuthStateChange(fn) {
                window.signOut = () => fn('SIGNED_OUT',null);
                return {data:{subscription:{unsubscribe(){}}}};
              },
              async getSession() { return {data:{session}}; },
              async getUser(token) { return {data:{user:token === 'test-token' ? user : null}}; }
            }, functions:{invoke:window.mockInvoke}};
          }
        `});
      }
      if (url.hostname === 'checkout.stripe.com') {
        navigations.push(url.pathname);
        return route.fulfill({contentType:'text/html', body:'Test checkout'});
      }
      const path = url.pathname === '/sandbox/checkout' ? 'sandbox/checkout.html' : url.pathname.slice(1);
      const local = ['sandbox/checkout.html','sandbox/checkout.css','sandbox/checkout.mjs'].includes(path);
      if (!local && !['account-session.mjs','cloud-save.mjs','story-save.mjs'].includes(path)) return route.abort();
      const contentType = path.endsWith('mjs') ? 'text/javascript' : path.endsWith('css') ? 'text/css' : 'text/html';
      const headers = path.endsWith('html') ? {'Content-Security-Policy':
        "default-src 'self'; script-src 'self' https://cdn.jsdelivr.net; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"} : {};
      return route.fulfill({headers,contentType:contentType + '; charset=utf-8',body:await readFile(new URL(path, local ? root : game))});
    });

    await page.goto('https://preview.pages.dev/sandbox/checkout');
    await wait('problem');
    await page.goto(live + '?result=success&order=invalid');
    await wait('problem');
    assert.equal(sdkLoads,0);
    signedIn = false;
    await page.goto(live);
    await page.locator('#signin').waitFor();
    assert.equal(await page.locator('#signin').getAttribute('href'),'/account.html');
    assert.equal(calls.length,0);
    signedIn = true;
    for (const code of [403,503]) {
      answer = fail(code);
      await page.goto(live);
      await wait('problem');
      assert.equal(await page.locator('#packs button').count(),0);
    }

    answer = wallet();
    await page.goto(live);
    await pack.waitFor();
    assert.deepEqual(calls.at(-1).body,{action:'wallet'});
    assert.deepEqual(await page.locator('#packs button').evaluateAll(buttons =>
      buttons.map(button => [button.dataset.pack, button.lastElementChild.textContent])),
      packs.map(p => [p.id, '£'+(p.pence / 100).toFixed(2)]));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.evaluate(() => localStorage.setItem('monsterHunterEconomy','unchanged'));

    // One tap and an immediate repeat create one order. A transport retry reuses its ID.
    answer = fail(502);
    await pack.evaluate(b => { b.click(); b.click(); });
    await page.locator('#retry').waitFor();
    const first = calls.at(-1).body;
    assert.match(first.orderId,/^[0-9a-f-]{36}$/);
    assert.deepEqual(first,{action:'checkout',orderId:first.orderId,pack:'st_550'});
    assert.equal(calls.filter(c => c.body.action === 'checkout').length,1);
    const redirect = (url, orderId) => ({data:{url,orderId,testMode:true}});
    answer = redirect(fakeCheckout,first.orderId);
    await page.locator('#retry').click();
    await page.waitForURL(fakeCheckout);
    assert.deepEqual(calls.at(-1).body,first);

    const orderId = first.orderId;
    const receipt = status => wallet({orderId, pack:'st_550', status});
    const success = live + '?result=success&order=' + orderId;
    const opaque = 'https://checkout.stripe.com/c/pay/opaque-example?locale=en-GB#test-fragment';
    answer = receipt('pending');
    await page.goto(live + '?order=' + orderId);
    await page.getByRole('button',{name:'Resume checkout'}).waitFor();
    answer = redirect(opaque,orderId);
    await page.locator('#retry').click();
    await page.waitForURL(opaque);
    assert.deepEqual(calls.at(-1).body,first);

    answer = fail(404);
    await page.goto(success);
    await wait('problem');
    assert.equal(page.url(),live);
    answer = wallet();
    await page.locator('#refresh').click();
    await pack.waitFor();
    assert.deepEqual(calls.at(-1).body,{action:'wallet'});

    answer = receipt('pending');
    await page.goto(success);
    await page.locator('#retry').waitFor();
    assert.deepEqual(calls.at(-1).body,{action:'wallet',orderId});
    assert.equal(await page.locator('#balance').textContent(),'0');
    assert.doesNotMatch(await page.locator('#status').textContent(),/delivered/i);
    answer = receipt('paid');
    await wait('paid'); // Bounded background polling observes webhook confirmation.
    assert.equal(await page.locator('#balance').textContent(),'550');
    await page.goto(success);
    await wait('paid');
    assert.equal(await page.locator('#balance').textContent(),'550');
    assert.equal(await page.locator('#history li').count(),1);
    assert.equal(await page.evaluate(() => localStorage.getItem('monsterHunterEconomy')),'unchanged');

    for (const status of ['failed','expired','cancelled']) {
      const cancel = status === 'cancelled';
      answer = receipt(status);
      await page.goto(cancel ? live + '?result=cancel&order=' + orderId : success);
      await wait('problem');
      assert.deepEqual(calls.at(-1).body,{action:cancel ? 'cancel' : 'wallet',orderId});
      assert.match(await page.locator('#status').textContent(),new RegExp(status));
      assert.equal(await page.locator('#balance').textContent(),'0');
      if (status === 'failed') {
        // The order closed between the last read and reopening the failed session.
        answer = body => body.action === 'checkout' ? fail(409) : receipt('paid');
        await page.locator('#retry').click();
        await wait('paid');
        assert.deepEqual(calls.at(-2).body,first);
        assert.deepEqual(calls.at(-1).body,{action:'wallet',orderId});
      }
    }
    await page.evaluate(() => window.signOut());
    await page.locator('#signin').waitFor();
    assert.equal(await page.locator('#history li').count(),0);
    assert.equal(await page.locator('#balance').textContent(),'—');

    for (const override of [
      {url:fakeCheckout.replace('cs_test_', 'cs_live_')}, {url:fakeCheckout.replace('cs_test_', '%63s_live_')},
      {url:fakeCheckout.replace('.com/', '.com.example/')}, {url:fakeCheckout.replace('https:', 'http:')},
      {url:'blob:'+opaque}, {url:opaque.replace('https://','https://user@')}, {url:null},
      {url:opaque.replace('.com/', '.com:8443/')}, {testMode:false}, {testMode:undefined}, {orderId}
    ]) {
      answer = wallet();
      await page.goto(live);
      await pack.waitFor();
      answer = body => ({data:{...redirect(opaque,body.orderId).data,...override}});
      await pack.click();
      await wait('problem');
      assert.equal(await page.locator('#packs button').count(),0);
    }
    assert.deepEqual(navigations,['/c/pay/cs_test_demo','/c/pay/opaque-example']);
    assert.ok(calls.every(c => c.name === 'scanborn-stripe-test' && c.headers.Authorization === 'Bearer test-token'));
    assert.deepEqual(errors,[]);
    console.log('Stripe sandbox mobile UI, access, retry, returns and redirect guards passed');
  } finally {
    await page.close();
  }
}
