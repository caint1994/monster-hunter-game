import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';

const root=new URL('../',import.meta.url);
const site='https://scanbornmonsters.com';
const preview='https://test.example.pages.dev';
const twice=button=>button.evaluate(b=>{b.click();b.click();});

// Real market and cloud transport, with synthetic auth, age decisions and
// account data. No requests can reach a provider, database or hosted page.
export async function checkAdultVerification(browser) {
  const source=await readFile(new URL('index.html',root),'utf8');
  const market=source.match(/<section id="marketplaceSection"[\s\S]*?<\/section>/)?.[0];
  assert.ok(market);
  const page=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,
    serviceWorkers:'block'});
  page.setDefaultTimeout(15000);
  const buyer=randomUUID(), session=randomUUID(), sdk=randomUUID();
  const hosted='https://age.yoti.com/yoti?sessionId='+session+'&sdkId='+sdk;
  const approved={status:'verified',until:new Date(Date.now()+86400000).toISOString()};
  const pending={status:'pending',url:hosted};
  const errors=[], calls=[];
  let reply={status:'disabled'}, delay;
  const dialog=page.locator('#stPurchasesDialog');
  const action=name=>dialog.locator('[data-action="'+name+'"]');
  const state=name=>dialog.locator('[data-age-state="'+name+'"]').waitFor();
  const start=action('age-start'),launch=action('age-launch');
  const sales=page.locator('#stPacks');
  const count=type=>calls.filter(c=>c.action===type).length;
  const privateView=async()=>{
    const text=await dialog.innerText();
    for (const value of [buyer,session,sdk]) assert.ok(!text.includes(value));
    assert.equal(await dialog.locator('input[type=date],input[type=file],iframe,video').count(),0);
    assert.ok(await dialog.evaluate(d=>{
      const box=d.getBoundingClientRect(),body=d.querySelector('.sp-body');
      return box.left>=-1 && box.right<=innerWidth+1 && box.top>=-1 && box.bottom<=innerHeight+1 &&
        d.scrollWidth<=d.clientWidth+1 && body.scrollWidth<=body.clientWidth+1;
    }),'age view fits the phone without horizontal scrolling');
    const storage=await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));
    for (const value of [session,sdk,'age.yoti.com']) assert.ok(!storage.includes(value));
  };
  const open=async (status,provider)=>{
    reply=provider?{status,provider}:{status};
    await action('age').click();
    await state(status);
    assert.deepEqual(calls.at(-1),{action:'status',expectedUser:buyer});
  };
  const help=async (kws=false)=>{
    const before=calls.length;
    const details=dialog.locator('.sp-age-help');
    await details.locator('summary').click();
    const info=await details.innerText();
    assert.match(info,/90 days/);
    if (kws) {
      assert.match(info,/Veriff/);
      assert.match(info,/hashed version of your email/);
      assert.match(info,/AgeGraph/);
      assert.match(info,/Cancelling in Scanborn/);
      assert.doesNotMatch(info,/six months|Yoti/);
    } else assert.match(info,/six months/);
    assert.match(info,/review it/i);
    assert.match(info,/Never send ID/);
    const contact=details.locator('a');
    assert.equal(await contact.getAttribute('href'),'/privacy#privateSupportEmail');
    assert.equal(await contact.getAttribute('target'),'_blank');
    assert.equal(await contact.getAttribute('rel'),'noopener noreferrer');
    await privateView();
    await details.locator('summary').click();
    assert.equal(calls.length,before,'reading the notice does not start or poll a check');
  };

  async function mount(origin) {
    await page.goto(origin+'/');
    await page.evaluate(async buyer=>{
      document.getElementById('marketplaceSection').style.display='block';
      const {cloudTransport}=await import('/cloud-save.mjs');
      window.account=buyer;
      const auth={
        getSession:async()=>({data:{session:{access_token:'fixture'}}}),
        getUser:async()=>({data:{user:{id:window.account,email_confirmed_at:'now'}}})
      };
      window.completed=[];
      const cloud=cloudTransport({auth},token=>({
        rpc:(name,args)=>window.rpcFixture(token,name,args),
        functions:{invoke:async(name,{body})=>{
          window.requesting=body.action;
          const response=await window.functionFixture(token,name,body);
          if (window.switchAfter===body.action) window.account=crypto.randomUUID();
          window.completed.push(body.action);
          return response;
        }}
      }));
      window.purchases=cloud.purchaseAccess(buyer);
      window.shop=window.ScanbornTokens.mount();
      window.shop.open('tokens');
      window.login=()=>window.shop.connect({read:()=>cloud.shopWallet(buyer),purchases:window.purchases});
    },buyer);
    assert.equal(await page.locator('#stPurchases').isVisible(),false);
    await page.evaluate(()=>window.login());
    await page.waitForFunction(()=>document.querySelector('#stBalance').textContent==='0 ST');
  }

  try {
    page.on('pageerror',e=>errors.push(e.message));
    await page.context().route('**/*',async route=>{
      const u=new URL(route.request().url());
      if (u.origin!==site && u.origin!==preview) {
        errors.push('Unexpected request to '+u.origin);
        return route.abort();
      }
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
    await page.exposeFunction('rpcFixture',(token,name,args)=>{
      if (token!=='fixture' || args.p_expected_user!==buyer) errors.push('Wrong account');
      if (name==='scanborn_ascension_wallet') return {data:{
        balance:0,version:0,history:[],shards:0,feathers:0,rewards:[],shardRewards:[],
        owned:[],equipped:{},club:null,boostUntil:null,serverTime:new Date().toISOString()
      }};
      if (name!=='scanborn_purchase_history') errors.push('Unexpected RPC '+name);
      return {data:{orders:[],next:null}};
    });
    await page.exposeFunction('functionFixture',async(token,name,body)=>{
      if (token!=='fixture') errors.push('Unexpected credentials');
      if (name==='scanborn-stripe-test' && body.action==='wallet') return {error:{status:403}};
      if (name==='scanborn-checkout' && body.action==='availability') return {data:{enabled:false}};
      if (name!=='scanborn-age-check') errors.push('Unexpected service '+name);
      calls.push(body);
      if (delay) await delay;
      return {data:reply};
    });

    await mount(preview);
    assert.ok(await page.evaluate(async()=>{
      try {await window.purchases.ageCheck({action:'status'});return false;} catch {return true;}
    }));
    await mount(site);
    assert.ok(await page.evaluate(async()=>{
      const rejects=async body=>{try {await window.purchases.ageCheck(body);return false;}catch{return true;}};
      for (const body of [{action:'approve'},{action:'start'},{action:'start',consent:'true'},
        {action:'start',consent:'kws'},{action:'start',consent:'kws-gb-id-v1',email:'test@example.invalid'},
        {action:'status',sessionId:crypto.randomUUID()},{action:'cancel',expectedUser:window.account}])
        if (!await rejects(body)) return false;
      const id=window.account;
      window.account=crypto.randomUUID();
      const blocked=await rejects({action:'start',consent:true});
      window.account=id;
      return blocked;
    }));
    await sales.locator('summary').click();
    await page.waitForFunction(()=>window.completed.includes('availability'));
    await page.locator('#stPurchases').click();
    await action('age').waitFor();
    assert.deepEqual(calls,[]);
    for (const status of ['disabled','limited','revoked']) {
      await open(status);
      assert.equal(await start.count(),0);
      assert.equal(await launch.count(),0);
      await action('back').click();
    }
    await open('unverified');
    await privateView();
    assert.match(await dialog.innerText(),/18/);
    assert.match(await dialog.innerText(),/Yoti/);
    assert.match(await dialog.innerText(),/agree/i);
    await help();
    assert.equal(count('start'),0);
    reply=pending;
    await twice(start);
    await state('pending');
    assert.equal(count('start'),1);
    assert.equal(await launch.getAttribute('href'),hosted);
    assert.equal(await launch.getAttribute('target'),'_blank');
    assert.match(await launch.getAttribute('rel'),/noopener/);
    assert.match(await launch.getAttribute('rel'),/noreferrer/);
    await privateView();

    // A forged success URL cannot change status. The return requires a
    // fresh, authenticated read, without accepting an ID from the browser.
    reply={status:'pending'};
    const before=count('status');
    await launch.evaluate(a=>{
      a.addEventListener('click',e=>e.preventDefault(),{once:true});
      a.click();
      history.replaceState(null,'','/?verified=true#age=verified');
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await action('age-resume').waitFor();
    assert.equal(count('status'),before+1);
    assert.equal(await launch.count(),0);
    reply=pending;
    await twice(action('age-resume'));
    await launch.waitFor();
    assert.equal(count('start'),2);
    assert.equal(await launch.getAttribute('href'),hosted);
    reply={status:'cancelled'};
    await twice(action('age-cancel'));
    await state('cancelled');
    assert.equal(count('cancel'),1);
    assert.equal(await launch.count(),0);
    await action('back').click();

    // A concurrent start or check on another sign-in can be inspected
    // or cancelled, but must never expose the other session's private URL.
    const waiting=async()=>{
      await state('waiting');
      for (const hidden of [start,launch,action('age-resume')]) assert.equal(await hidden.count(),0);
      for (const visible of ['age-check','age-cancel']) assert.ok(await action(visible).isVisible());
      await privateView();
    };
    await open('waiting');
    await waiting();
    await action('back').click();
    await open('unverified');
    reply={status:'waiting'};
    await start.click();
    await waiting();
    reply={status:'cancelled'};
    await action('age-cancel').click();
    await state('cancelled');
    await action('back').click();

    await page.setViewportSize({width:375,height:667});
    await open('expired');
    for (const url of [hosted.replace('age.yoti.com','age.yoti.com.example.invalid'),
      hosted.replace('https:','http:'),hosted+'&callback=https://example.invalid',hosted+'#fragment',
      hosted.replace(session,'invalid'),undefined]) {
      reply={status:'pending',url};
      const attempts=count('start');
      await start.click();
      await action('retry').waitFor();
      assert.equal(await launch.count(),0);
      reply={status:'error'};
      await action('retry').click();
      await state('error');
      assert.equal(count('start'),attempts+1);
      assert.equal(calls.at(-1).action,'status');
    }
    reply=pending;
    await start.click();
    await launch.waitFor();
    reply={status:'declined'};
    await action('age-check').click();
    await state('declined');
    await help();
    assert.equal(await start.count(),0);
    assert.equal(await action('age-resume').count(),0);
    assert.equal(await launch.count(),0);
    await action('back').click();
    for (const bad of [{status:'verified'},{...approved,until:new Date(0).toISOString()},
      {...approved,details:'private'}]) {
      reply=bad;
      await action('age').click();
      await action('retry').waitFor();
      assert.equal(await dialog.locator('[data-age-state=verified]').count(),0);
      reply={status:'error'};
      await action('retry').click();
      await state('error');
      await action('back').click();
    }
    await open('pending');
    const checks=()=>page.evaluate(()=>window.completed.filter(a=>a==='availability').length);
    const prior=await checks();
    reply=approved;
    await action('age-check').click();
    await state('verified');
    assert.equal(await checks(),prior+1);
    await privateView();
    assert.equal(await launch.count(),0);
    assert.equal(await start.count(),0);
    assert.equal(await sales.locator('button,a').count(),0);
    assert.match(await sales.innerText(),/sales off|disabled/i);
    assert.equal(await page.locator('#stBalance').textContent(),'0 ST');
    await action('back').click();

    // Only the server selects KWS. Keep the confirmation specific to the
    // UK email flow and never present a hosted link or resend on a retry.
    await page.setViewportSize({width:320,height:568});
    const kws=status=>({status,provider:'kws'});
    const kwsStart={action:'start',consent:'kws-gb-id-v1',expectedUser:buyer};
    const starts=count('start');
    const firstKws=calls.length;
    // Keyboard-only consent on a small phone. Dismissing, reopening and
    // reading the notice must not count as agreement or send an email.
    await page.evaluate(()=>document.body.classList.add('scanborn-large-text','scanborn-high-contrast'));
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>document.activeElement.id),'stPurchases');
    await page.keyboard.press('Enter');
    await action('age').waitFor();
    assert.equal(await dialog.locator('h4:focus').textContent(),'Purchase history');
    reply=kws('unverified');
    await page.keyboard.press('Tab');
    assert.ok(await action('refresh').evaluate(b=>b.matches(':focus')));
    await page.keyboard.press('Tab');
    assert.ok(await action('age').evaluate(b=>b.matches(':focus')));
    await page.keyboard.press('Enter');
    await state('unverified');
    assert.equal(await dialog.locator('h4:focus').textContent(),'Age check');
    await page.keyboard.press('Tab');
    assert.ok(await dialog.locator('summary').evaluate(s=>s.matches(':focus-visible')));
    await page.keyboard.press('Tab');
    assert.ok(await start.evaluate(b=>b.matches(':focus-visible') &&
      document.getElementById(b.getAttribute('aria-describedby')).textContent.includes('account email')));
    assert.equal(count('start'),starts);
    await privateView();
    await action('back').click();
    await page.evaluate(()=>document.body.classList.remove('scanborn-large-text','scanborn-high-contrast'));
    await open('unverified','kws');
    const notice=await dialog.innerText();
    assert.match(notice,/Kids Web Services/);
    assert.match(notice,/photo ID and a matching selfie/);
    assert.match(notice,/confirm you’re in the UK/);
    assert.match(notice,/account email, country \(UK\) and language \(English\)/);
    assert.doesNotMatch(notice,/Yoti/);
    await help(true);
    await action('back').click();
    await open('unverified','kws');
    assert.equal(count('start'),starts);
    reply=kws('pending');
    await twice(start);
    await state('pending');
    assert.equal(count('start'),starts+1);
    assert.deepEqual(calls.at(-1),kwsStart);
    assert.match(await dialog.innerText(),/Check your email/);
    for (const hidden of [start,launch,action('age-resume')]) assert.equal(await hidden.count(),0);
    await privateView();
    await action('back').click();
    await open('pending','kws');
    assert.equal(await action('age-resume').count(),0);
    reply=kws('waiting');
    await action('age-check').click();
    await waiting();
    reply=kws('cancelled');
    await twice(action('age-cancel'));
    await state('cancelled');
    assert.match(await dialog.innerText(),/Ignore any email/);
    assert.equal(count('start'),starts+1);
    assert.equal(calls.at(-1).action,'cancel');
    await action('back').click();

    await open('expired','kws');
    for (const bad of [pending,{...pending,provider:'kws'},{...kws('pending'),url:'https://example.invalid'},
      approved,{...approved,provider:'unknown'},{...kws('verified'),until:approved.until,email:'test@example.invalid'}]) {
      const attempts=count('start');
      reply=bad;
      await start.click();
      await action('retry').waitFor();
      assert.equal(await action('retry').textContent(),'Check age status');
      assert.ok(await dialog.locator('.sp-notice').evaluate(note=>note.matches(':focus')));
      assert.deepEqual(calls.at(-1),kwsStart);
      assert.equal(await launch.count(),0);
      assert.equal(await dialog.locator('[data-age-state=verified]').count(),0);
      reply=kws('error');
      await action('retry').click();
      await state('error');
      assert.equal(calls.at(-1).action,'status');
      assert.equal(count('start'),attempts+1);
    }
    reply=kws('pending');
    await start.click();
    await state('pending');
    reply=kws('declined');
    await action('age-check').click();
    await state('declined');
    await help(true);
    assert.equal(await start.count(),0);
    await action('back').click();
    await open('pending','kws');
    const beforeKwsApproval=await checks();
    reply=approved;
    await action('age-check').click();
    await action('retry').waitFor();
    assert.equal(await checks(),beforeKwsApproval,'a different provider cannot complete this check');
    reply={...approved,provider:'kws'};
    await action('retry').click();
    await state('verified');
    assert.equal(await checks(),beforeKwsApproval+1);
    assert.equal(await sales.locator('button,a').count(),0);
    assert.equal(await page.locator('#stBalance').textContent(),'0 ST');
    await privateView();
    await action('back').click();
    const endKws=calls.length;

    // Changing account between the two auth checks discards the private URL.
    reply=pending;
    assert.ok(await page.evaluate(async id=>{
      window.switchAfter='start';
      try {await window.purchases.ageCheck({action:'start',consent:true});return false;}
      catch {return window.account!==id;}
      finally {window.account=id;window.switchAfter=null;}
    },buyer));

    // A late start response must not hand another player a hosted link.
    await open('unverified');
    let release;
    delay=new Promise(resolve=>{release=resolve;});
    reply=pending;
    await page.evaluate(()=>{window.completed=[];});
    await start.click();
    await page.waitForFunction(()=>window.requesting==='start');
    await page.evaluate(()=>{window.account=crypto.randomUUID();window.shop.disconnect();});
    release();
    await page.waitForFunction(()=>window.completed.includes('start'));
    assert.equal(await dialog.count(),0);
    assert.equal(await page.locator('a[href*="age.yoti.com"]').count(),0);
    for (const [index,body] of calls.entries()) {
      assert.ok(['status','start','cancel'].includes(body.action));
      const expected={action:body.action,expectedUser:buyer};
      if (body.action==='start') expected.consent=index>=firstKws && index<endKws?'kws-gb-id-v1':true;
      assert.deepEqual(body,expected);
    }
    assert.deepEqual(errors,[]);
    console.log('Mobile KWS email and Yoti checks passed with separate consent, sales controls and account isolation');
  } finally { await page.close(); }
}

// The hosted return is navigation only. Even forged results or provider
// references must disappear without another request carrying them.
export async function checkAgeReturn(browser) {
  const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,serviceWorkers:'block'});
  const calls=[],errors=[];
  const session=randomUUID();
  const target=site+'/age-return';
  const query='?sessionId='+session+'&verified=true&return=https%3A%2F%2Fexample.invalid';
  const resources=new Map([
    [target+query,['age-return.html','text/html']],
    [site+'/age-return.js',['age-return.js','text/javascript']],
    [site+'/checkout-return.css',['checkout-return.css','text/css']]
  ]);
  try {
    page.on('pageerror',e=>errors.push(e.message));
    await page.context().route('**/*',async route=>{
      const req=route.request(), match=resources.get(req.url());
      calls.push(req.url());
      if (req.method()!=='GET' || !match || req.headers().referer) {
        errors.push('Unexpected request or referrer');
        return route.abort();
      }
      const [file,type]=match;
      return route.fulfill({contentType:type+'; charset=utf-8',body:await readFile(new URL(file,root))});
    });
    await page.goto(target+query+'#approved='+session);
    assert.equal(page.url(),target);
    assert.ok(await page.locator('button').isVisible());
    const text=await page.locator('main').innerText();
    assert.match(text,/Check status/);
    assert.doesNotMatch(text,/approved|verified|success|declined|failed|sessionId/i);
    assert.ok(!text.includes(session));
    assert.equal(await page.locator('a').getAttribute('href'),'/');
    assert.equal(await page.locator('a').getAttribute('rel'),'noreferrer');
    assert.ok(await page.evaluate(()=>!history.state && !localStorage.length &&
      !sessionStorage.length && !document.cookie && document.documentElement.scrollWidth<=innerWidth));
    assert.deepEqual(calls.sort(),[...resources.keys()].sort());
    assert.deepEqual(errors,[]);
    console.log('Age check return removes untrusted fields and sends no account or verification requests');
  } finally { await page.close(); }
}
