import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

const root=new URL('../',import.meta.url);
const site='https://scanbornmonsters.com';
const hosted='https://checkout.stripe.com/c/pay/cs_live_Fixture123?prefill=%2F#fixture%2B123';
const packs=[[100,99],[550,499],[1200,999],[2600,1999],[7000,4999]]
  .map(([units,pence])=>({pack:'st_'+units,units,pence,currency:'gbp'}));
const terms={version:'UK-01',
  text:'UK purchase terms\n\nPrivate help via scanbornmonsters@gmail.com.\n<iframe>Plain text only.</iframe>',
  earlySupply:'I request immediate supply within the 14-day cancellation period.',
  cancelRight:'I understand I lose my right to change my mind when supply begins.'};
const tokens=n=>n.toLocaleString('en-GB')+' ST';
const price=pence=>'£'+(pence/100).toFixed(2);
const twice=button=>button.evaluate(b=>{b.click();b.click();});

// Run the real market, receipts and cloud transport against synthetic auth,
// functions and database replies. Even the hosted checkout URL stays offline.
export async function checkProductionPurchases(browser) {
  const source=await readFile(new URL('index.html',root),'utf8');
  const market=source.match(/<section id="marketplaceSection"[\s\S]*?<\/section>/)?.[0];
  assert.ok(market);
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,
    serviceWorkers:'block'});
  page.setDefaultTimeout(15000);
  const buyer=randomUUID();
  const errors=[], calls=[], reads=[], sandbox=[];
  const orders=new Map();
  let availability={enabled:false}, quotePatch, checkoutPatch;
  let pendingCheckout, paymentStatus='pending', gameBalance=0, version=0;
  const sales=page.locator('#stPacks');
  const summary=sales.locator('summary');
  const packButton=pack=>sales.locator('button[data-pack="'+pack+'"]');
  const dialog=page.locator('#stPurchasesDialog');
  const action=name=>dialog.locator('[data-action="'+name+'"]');
  const state=name=>dialog.locator('.sp-card [data-state="'+name+'"]').waitFor();
  const launch=action('launch');
  const confirm=action('confirm-order');
  const supply=action('early-supply'), rights=action('cancel-right');
  const count=name=>calls.filter(c=>c.action===name).length;
  const last=name=>calls.findLast(c=>c.action===name);
  const balance=()=>page.waitForFunction(expected=>document.querySelector('#stBalance').textContent===expected,
    tokens(gameBalance));
  const close=async()=>{
    await action('close').click();
    await dialog.waitFor({state:'detached'});
  };
  async function fits() {
    assert.ok(await dialog.evaluate(d=>{
      const box=d.getBoundingClientRect(), body=d.querySelector('.sp-body');
      return box.left>=-1 && box.right<=innerWidth+1 && box.top>=-1 && box.bottom<=innerHeight+1 &&
        d.scrollWidth<=d.clientWidth+1 && body.scrollWidth<=body.clientWidth+1;
    }),'the checkout dialog must fit a mobile screen without horizontal scrolling');
  }

  async function mount(origin=site) {
    await page.goto(origin+'/');
    await page.evaluate(async id=>{
      document.getElementById('marketplaceSection').style.display='block';
      const {cloudTransport}=await import('/cloud-save.mjs');
      window.account=id;
      const auth={
        getSession:async()=>({data:{session:{access_token:'fixture'}}}),
        getUser:async()=>({data:{user:{id:window.account,email_confirmed_at:'now'}}})
      };
      const cloud=cloudTransport({auth},token=>({
        functions:{invoke:(name,options)=>{
          window.lastInvocation=options.body.action;
          return window.invokeFixture(token,name,options);
        }},
        rpc:(name,args)=>window.rpcFixture(token,name,args)
      }));
      window.api=cloud.purchaseAccess(id);
      window.shop=window.ScanbornTokens.mount();
      window.shop.open('tokens');
      window.completed=[];
      window.login=()=>window.shop.connect({
        read:()=>cloud.shopWallet(id),
        purchases:{...window.api,async purchase(body) {
          try { return await window.api.purchase(body); }
          finally { window.completed.push(body.action); }
        }}
      });
    },buyer);
    assert.equal(await sales.locator('button,a').count(),0);
    await page.evaluate(()=>window.login());
    await balance();
  }

  async function choose(pack) {
    const before=count('quote');
    const opened=count('checkout');
    await twice(packButton(pack.pack));
    await confirm.waitFor();
    const orderId=last('quote').orderId;
    assert.match(orderId,/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/);
    assert.deepEqual(last('quote'),{action:'quote',orderId,pack:pack.pack,expectedUser:buyer});
    assert.equal(count('quote'),before+1);
    assert.equal(count('checkout'),opened);
    assert.equal(await launch.count(),0);
    assert.equal(await action('test-tab').isVisible(),false);
    const text=await dialog.innerText();
    assert.ok(text.includes(tokens(pack.units)));
    assert.ok(text.includes(price(pack.pence)));
    await fits();
    return orderId;
  }

  async function prepare(pack,orderId) {
    const before=count('checkout');
    await agree();
    await twice(confirm);
    await launch.waitFor();
    assert.equal(count('checkout'),before+1);
    assert.deepEqual(last('checkout'),{action:'checkout',expectedUser:buyer,
      confirmation:{...pack,orderId,confirmed:true,termsVersion:terms.version,earlySupply:true,cancelRight:true}});
    assert.equal(await launch.getAttribute('href'),hosted);
    assert.equal(await launch.getAttribute('target'),'_blank');
    assert.match(await launch.getAttribute('rel'),/noopener/);
    assert.match(await launch.getAttribute('rel'),/noreferrer/);
    await fits();
  }
  async function agree() {
    await confirm.waitFor();
    assert.ok(await confirm.isDisabled());
    // These checks also run on every retry and on a resumed order.
    assert.equal(await dialog.locator('input[type=checkbox]:checked').count(),0);
    await supply.check();
    assert.ok(await confirm.isDisabled());
    await rights.check();
    assert.ok(await confirm.isEnabled());
  }

  try {
    page.on('pageerror',error=>errors.push(error.message));
    await page.context().route('**/*',async route=>{
      const url=new URL(route.request().url());
      if (url.origin!==site && url.origin!=='https://preview.example.pages.dev') {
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
      return route.fulfill({contentType:(file.endsWith('css')?'text/css':'text/javascript')+'; charset=utf-8',
        body:await readFile(new URL(file,root))});
    });
    await page.exposeFunction('rpcFixture',(token,name,args)=>{
      if (token!=='fixture' || args.p_expected_user!==buyer) errors.push('Unexpected account');
      if (name==='scanborn_ascension_wallet') return {data:{
        balance:gameBalance,version,history:[],shards:0,feathers:0,rewards:[],shardRewards:[],
        owned:[],equipped:{},club:null,boostUntil:null,serverTime:new Date().toISOString()
      }};
      if (name!=='scanborn_purchase_history') errors.push('Unexpected RPC '+name);
      reads.push(args);
      const item=orders.get(args.p_order);
      return {data:{orders:item?[item]:[],next:null}};
    });
    await page.exposeFunction('invokeFixture',async(token,name,{body})=>{
      if (name==='scanborn-stripe-test') {
        sandbox.push(body);
        return {error:{status:403}};
      }
      if (name!=='scanborn-checkout' || token!=='fixture' || body.expectedUser!==buyer)
        errors.push('Unexpected checkout caller');
      calls.push(body);
      switch (body.action) {
        case 'availability': return {data:availability};
        case 'quote': return {data:{...packs.find(p=>p.pack===body.pack),orderId:body.orderId,terms,...quotePatch}};
        case 'checkout':
          if (pendingCheckout) await pendingCheckout;
          if (checkoutPatch?.lost) return {error:{status:504}};
          if (checkoutPatch?.error) return {data:checkoutPatch};
          return {data:{orderId:body.confirmation.orderId,url:hosted,...checkoutPatch}};
        case 'status': return {data:{orderId:body.orderId,status:paymentStatus}};
        case 'cancel': return {data:{orderId:body.orderId,status:['paid','closing'].includes(paymentStatus)?paymentStatus:'cancelled'}};
        default: errors.push('Unexpected checkout action'); return {error:{status:403}};
      }
    });

    // Preview origins, disabled sales and malformed availability must all fail closed.
    await mount('https://preview.example.pages.dev');
    await summary.click();
    assert.ok(await page.evaluate(async()=>{
      try {await window.api.purchase({action:'availability'});return false;} catch {return true;}
    }));
    assert.equal(await sales.locator('button,a').count(),0);
    assert.deepEqual(calls,[]);
    await mount();
    assert.deepEqual(calls,[]);
    await summary.click();
    await page.waitForFunction(()=>window.completed.includes('availability'));
    assert.deepEqual(calls,[{action:'availability',expectedUser:buyer}]);
    assert.match(await sales.innerText(),/sales off|disabled/i);
    assert.equal(await sales.locator('button,a').count(),0);
    availability={enabled:'true'};
    await mount();
    await summary.click();
    await page.waitForFunction(()=>window.completed.includes('availability'));
    assert.equal(await sales.locator('button,a').count(),0);
    const before=calls.length;
    const rejected=await page.evaluate(async()=>{
      const rejects=async body=>{try {await window.api.purchase(body);return false;}catch{return true;}};
      const bad=await rejects({action:'credit'});
      window.account=crypto.randomUUID();
      return [bad,await rejects({action:'availability'}),await rejects({action:'quote',pack:'st_100',orderId:crypto.randomUUID()})];
    });
    assert.deepEqual(rejected,[true,true,true]);
    assert.equal(calls.length,before);

    availability={enabled:true};
    await mount();
    await summary.click();
    await packButton('st_100').waitFor();
    assert.equal(await sales.locator('button[data-pack]').count(),5);
    assert.equal(await sales.locator('a').count(),0);
    assert.ok(await sales.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await choose(packs[0]);
    const detail=await dialog.locator('h4:focus').evaluate(h=>h.getAttribute('aria-describedby')
      .split(' ').map(id=>document.getElementById(id).textContent).join(' '));
    assert.match(detail,/Review purchase.*£0\.99.*One-time purchase/);
    const previous=calls.length;
    await page.evaluate(()=>document.body.classList.add('scanborn-large-text'));
    const read=dialog.locator('details');
    await read.locator('summary').click();
    assert.equal(await read.locator('p').textContent(),terms.text);
    assert.equal(await read.locator('iframe').count(),0);
    assert.ok((await dialog.innerText()).includes('random rewards'));
    assert.equal(await dialog.getByRole('checkbox',{name:terms.earlySupply}).count(),1);
    assert.equal(await dialog.getByRole('checkbox',{name:terms.cancelRight}).count(),1);
    await fits();
    await read.locator('summary').click();
    assert.ok(await confirm.isDisabled());
    await twice(confirm);
    await rights.press('Space');
    assert.ok(await confirm.isDisabled());
    await twice(confirm);
    await supply.press('Space');
    assert.ok(await confirm.isEnabled());
    await rights.press('Space');
    assert.ok(await confirm.isDisabled());
    await twice(confirm);
    assert.equal(calls.length,previous);
    await page.evaluate(()=>document.body.classList.remove('scanborn-large-text'));
    await action('back').click();
    await dialog.waitFor({state:'detached'});
    assert.ok(await packButton('st_100').evaluate(b=>b.matches(':focus')));
    assert.equal(count('checkout'),0);

    for (const pack of packs) {
      const orderId=await choose(pack);
      assert.ok(!orders.has(orderId));
      await prepare(pack,orderId);
      // Simulate the hosted tab returning without authorising any credit.
      await launch.evaluate(link=>{
        link.addEventListener('click',event=>event.preventDefault(),{once:true});
        link.click();
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await state('pending');
      assert.deepEqual(last('status'),{action:'status',orderId,expectedUser:buyer});
      await balance();
      const at=new Date().toISOString();
      const receipt={orderId,pack:pack.pack,pence:pack.pence,status:'delivered',createdAt:at,creditedAt:at,
        removed:0,review:0,refundedPence:0,requested:false};
      paymentStatus='paid';
      if (pack===packs[0]) {
        // Captured before delivery, then a mismatched receipt. No second payment offer.
        for (const invalid of [null,{...receipt,orderId:randomUUID()}]) {
          if (invalid) orders.set(orderId,invalid);
          await action('check').click();
          await action('recover').waitFor();
          assert.equal(await action('resume').count(),0);
          assert.equal(await launch.count(),0);
          assert.equal(await dialog.locator('[data-state="delivered"]').count(),0);
          await balance();
        }
      }
      orders.set(orderId,receipt);
      gameBalance+=pack.units;
      version++;
      // The last payment wins a race with a cancellation request.
      const operation=pack===packs.at(-1)?'cancel':'check';
      await action(operation).click();
      await state('delivered');
      if (operation==='cancel') assert.equal(last('cancel').orderId,orderId);
      assert.equal(reads.at(-1).p_order,orderId);
      await balance();
      await fits();
      await close();
      paymentStatus='pending';
    }
    assert.equal(gameBalance,11450);
    assert.equal(count('checkout'),5);
    assert.equal(orders.size,5);

    await page.setViewportSize({width:375,height:667});
    const retry=await choose(packs[1]);
    await prepare(packs[1],retry);
    paymentStatus='failed';
    await action('check').click();
    await state('failed');
    await balance();
    await fits();
    await close();
    await packButton(packs[1].pack).click();
    await state('failed');
    assert.equal(last('status').orderId,retry);
    await action('resume').click();
    await confirm.waitFor();
    assert.equal(last('quote').orderId,retry);
    assert.equal(count('checkout'),6);
    await prepare(packs[1],retry);
    paymentStatus='closing';
    const cancellations=count('cancel');
    await twice(action('cancel'));
    await state('closing');
    for (const forbidden of ['launch','retry','resume','cancel']) assert.equal(await action(forbidden).count(),0);
    await balance();
    paymentStatus='expired';
    await action('check').click();
    await state('expired');
    assert.equal(count('cancel'),cancellations+1);
    assert.deepEqual(last('cancel'),{action:'cancel',orderId:retry,expectedUser:buyer});
    assert.equal(await action('resume').count(),0);
    await balance();
    await close();
    paymentStatus='review';
    await prepare(packs[2],await choose(packs[2]));
    await action('check').click();
    await state('review');
    assert.equal(await action('resume').count(),0);
    assert.equal(await launch.count(),0);
    await balance();
    await close();
    paymentStatus='pending';

    // A malformed or lost response can only retry the original order.
    const id=await choose(packs[0]);
    for (checkoutPatch of [{lost:true},{orderId:randomUUID()},{testMode:true},
      {url:hosted.replace('cs_live_','cs_test_')},{url:hosted.replace('.com/','.com.example/')},
      {url:'blob:'+hosted},{url:hosted.replace('https://','https://name@')}]) {
      await agree();
      await confirm.click();
      await action('retry').waitFor();
      assert.equal(await launch.count(),0);
      if (checkoutPatch.lost) {
        paymentStatus='unbound';
        await action('check').click();
        await state('unbound');
        assert.equal(last('status').orderId,id);
        assert.equal(await launch.count(),0);
        paymentStatus='pending';
      }
      const previous=count('checkout');
      await action('retry').click();
      await confirm.waitFor();
      assert.equal(count('checkout'),previous);
      assert.equal(last('quote').orderId,id);
      await balance();
    }
    checkoutPatch=null;
    await prepare(packs[0],id);
    await action('cancel').click();
    await state('cancelled');
    await close();

    for (const error of ['limit','disabled']) {
      await mount();
      await summary.click();
      await choose(packs[1]);
      checkoutPatch={error};
      await agree();
      await confirm.click();
      await state(error);
      if (error==='disabled') assert.equal(await sales.locator('button,a').count(),0);
      assert.equal(await launch.count(),0);
      await balance();
      await close();
    }
    checkoutPatch=null;

    await mount();
    await summary.click();
    for (quotePatch of [{pence:1},{terms:null},{terms:{...terms,version:'UK-00'}},
      {terms:{...terms,text:' '}},{terms:{...terms,cancelRight:''}},
      {terms:{...terms,earlySupply:terms.cancelRight}}]) {
      await packButton('st_7000').click();
      await action('retry').waitFor();
      assert.equal(await confirm.count(),0);
      assert.equal(await launch.count(),0);
      await close();
    }
    quotePatch=null;

    // A delayed reply must never reveal another buyer's link after sign-out.
    await mount();
    await summary.click();
    await choose(packs[4]);
    let release;
    pendingCheckout=new Promise(resolve=>{release=resolve;});
    await agree();
    await confirm.click();
    await page.waitForFunction(()=>window.lastInvocation==='checkout');
    await page.evaluate(()=>window.shop.disconnect());
    release();
    await page.waitForFunction(()=>window.completed.includes('checkout'));
    assert.equal(await dialog.count(),0);
    assert.equal(await sales.locator('button,a').count(),0);
    assert.equal(await page.locator('#stBalance').innerText(),'— ST');
    assert.deepEqual(sandbox,[]);
    assert.deepEqual(errors,[]);
    console.log('Mobile checkout passed for all five packs, closed sales, retries, account changes and verified receipts');
  } finally { await page.close(); }
}

export async function checkCheckoutReturn(browser) {
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,serviceWorkers:'block'});
  const leaked=[];
  try {
    await page.route('**/*',async route=>{
      const url=new URL(route.request().url());
      if (url.origin!==site || url.search || !/^\/checkout-return(\.mjs|\.css)?$/.test(url.pathname)) {
        leaked.push(url.href);
        return route.abort();
      }
      const file=url.pathname.slice(1)+(url.pathname==='/checkout-return'?'.html':'');
      const contentType=file.endsWith('.mjs')?'text/javascript':file.endsWith('.css')?'text/css':'text/html';
      return route.fulfill({contentType,body:await readFile(new URL(file,root))});
    });
    for (const intent of ['return','back','paid']) {
      await page.goto(site+'/checkout-return#'+intent+'/'+randomUUID());
      await page.locator('button').waitFor({timeout:3500});
      assert.equal(page.url(),site+'/checkout-return');
      assert.equal(await page.locator('a').getAttribute('href'),'/');
      const text=await page.locator('main').innerText();
      assert.match(text,/Check status/);
      assert.equal(text.includes('Cancel checkout'),intent==='back');
      assert.doesNotMatch(text,/delivered|payment successful|[0-9]+ ST/i);
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
      await page.goto('about:blank');
    }
    assert.deepEqual(leaked,[]);
  } finally { await page.close(); }
}
