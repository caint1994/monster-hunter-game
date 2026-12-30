import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {checkStripeSandbox} from './stripe-sandbox-browser.mjs';
import {checkProductionPurchases,checkCheckoutReturn} from './production-purchases-browser.mjs';
import {checkAdultVerification,checkAgeReturn} from './adult-verification-browser.mjs';
import {checkPurchases} from './purchases-browser.mjs';
import {mkdtempSync, readFileSync, rmSync, existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {build, isPublicFile} from '../.github/ci/cloudflare.mjs';

// Runs in the account workflow's full checkout. All browser traffic stays in Playwright.
export async function checkCloudflarePages(page) {
  const temp = mkdtempSync(join(tmpdir(),'scanborn-pages-'));
  const output = join(temp,'dist');
  const read = name => readFileSync(join(output,name),'utf8');
  try {
    execFileSync(process.execPath, ['--test',fileURLToPath(new URL('./stripe-sandbox.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./stripe-provider.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./verified-sandbox/browser.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./checkout-runtime.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./adult-provider.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./payment-recovery.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./payment-monitor.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./payment-shutdown.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./receipt-delivery.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./kws-provider.test.mjs',import.meta.url)),
      fileURLToPath(new URL('./stripe-risk.test.mjs',import.meta.url))],
      {stdio:'inherit'});
    build(output);
    for (const file of ['.git/config','CNAME','.env','_worker.js','_routes.json','account-entry.test.mjs',
      'assets/.env.js','chart/secret.test.js','tests/account-flow-browser.mjs','supabase/save-protection.sql',
      'sandbox/keys.mjs','sandbox/checkout.js','supabase/functions/scanborn-stripe-test/service.mjs',
      'supabase/functions/scanborn-stripe-test/index.ts','docs/stripe-sandbox.md',
      'supabase/functions/scanborn-age-check/index.ts','supabase/functions/scanborn-age-check/service.mjs',
      'supabase/functions/_shared/adult-provider.mjs','supabase/migrations/20261230012551_adult_verification.sql',
      'docs/adult-verification.md','tests/adult-gateway-db.mjs',
      'docs/age-check-review.md','tests/adult-checkout-staging.mjs',
      'supabase/functions/_shared/kws-provider.mjs','docs/kws-eligibility.md',
      'supabase/functions/_shared/payment-recovery.mjs','tests/payment-recovery.test.mjs',
      'supabase/functions/_shared/payment-monitor.mjs','tests/payment-monitor.test.mjs',
      'supabase/functions/_shared/payment-shutdown.mjs','tests/payment-shutdown.test.mjs',
      'tests/payment-shutdown-db.mjs','docs/payment-incident-response.md',
      'supabase/functions/_shared/receipt-delivery.mjs','tests/receipt-delivery.test.mjs',
      'supabase/migrations/20261230180000_receipt_delivery.sql','tests/receipt-delivery-db.mjs',
      'supabase/operations/age-retention-prune.sql','supabase/operations/age-retention-review.sql',
      'supabase/migrations/20261230165000_payment_sources.sql','supabase/migrations/20261230170000_refund_requests.sql',
      'supabase/migrations/20261230171000_purchase_confirmations.sql','tests/stripe-purchase-support-db.mjs',
      'docs/uk-purchase-terms.md','docs/uk-purchase-privacy.md','docs/uk-refund-procedure.md',
      'docs/age-retention.md','tests/age-retention-db.mjs','supabase/checks/stripe-readiness.sql',
      'tests/kws-gateway-db.mjs','tests/kws-provider.test.mjs',
      'supabase/functions/scanborn-checkout/index.ts','supabase/functions/scanborn-checkout/service.mjs',
      'supabase/functions/scanborn-payments-webhook/index.ts','supabase/functions/scanborn-payments-webhook/service.mjs',
      'supabase/functions/_shared/stripe-provider.mjs','supabase/functions/_shared/checkout-runtime.mjs',
      'supabase/functions/_shared/stripe-mode.mjs','supabase/migrations/20261230193000_age_policy.sql',
      'tests/verified-sandbox/index.html','tests/verified-sandbox/start.mjs','tests/verified-sandbox/app.mjs',
      'tests/verified-sandbox/server.mjs','tests/verified-sandbox/database.mjs','tests/verified-sandbox/style.css',
      'docs/verified-sandbox.md','tests/gifting/migrations.mjs','tests/verified-sandbox/integration.mjs',
      'tests/verified-sandbox/terms.sql',
      'supabase/functions/_shared/payment-http.mjs','supabase/migrations/20261230003000_checkout_gateway.sql',
      'supabase/operations/pause-checkout.sql','supabase/functions/_shared/stripe-risk.mjs',
      'supabase/functions/_shared/stripe-wallet.mjs','supabase/functions/_shared/stripe-adjustments.mjs',
      'supabase/migrations/20261229225000_purchase_history.sql','docs/stripe-wallet.md',
      'supabase/migrations/20261229231500_purchase_controls.sql','supabase/checks/stripe-readiness.sql',
      'supabase/functions/scanborn-wild-battle/index.ts','balance/check.mjs','docs','node_modules']) {
      assert.ok(!isPublicFile(file) && !existsSync(join(output,file)),file);
    }
    for (const file of ['script.js','account-session.mjs','account-storage.mjs','cloud-save.mjs','story-save.mjs',
      'age-return.html','age-return.js',
      'checkout-return.html','checkout-return.mjs','checkout-return.css',
      'sandbox/checkout.html','sandbox/checkout.mjs','sandbox/checkout.css',
      'seeker-tokens.js','seeker-purchases.mjs','scanner-encounter.js','chart/index.html','chart/host.js','balance/dashboard.mjs',
      'assets/beta/trailer.mp4','assets/seeker/end/OFL.txt','artwork/scanborn-wordmark.webp']) {
      assert.deepEqual(readFileSync(join(output,file)), readFileSync(new URL('../'+file,import.meta.url)), file);
    }
    assert.match(JSON.parse(read('release.json')).commit,/^[a-f0-9]{40}$/);
    assert.match(read('404.html'),/Page not found/);
    const headers = read('_headers');
    assert.match(headers,/camera=\(self\)/);
    assert.match(headers,/X-Frame-Options: SAMEORIGIN/);
    assert.doesNotMatch(headers,/Clear-Site-Data/i);
    assert.match(headers,/\/sandbox\/\*\n  Cache-Control: no-store\n  X-Robots-Tag: noindex/);
    assert.match(headers,/\/checkout-return\n  Cache-Control: no-store\n  X-Robots-Tag: noindex/);
    assert.match(headers,/\/age-return\n  Cache-Control: no-store\n  X-Robots-Tag: noindex/);
    assert.match(read('privacy.html'),/id="privateSupportEmail" href="mailto:/);
    assert.doesNotMatch(read('seeker-purchases.mjs')+read('cloud-save.mjs')+read('age-return.js'),
      /SCANBORN_(AGE|KWS)_|x-kws-signature|api\.kidswebservices\.com|Yoti-SDK-Id|age\.yoti\.com\/api/);
    assert.match(headers,/frame-ancestors 'none'/);
    assert.doesNotMatch(read('sandbox/checkout.mjs') + read('sandbox/checkout.html'),
      /sk_(?:test|live)_|whsec_|SERVICE_ROLE|SCANBORN_STRIPE_/);
    assert.equal(headers.match(/scanborn_first_hunt_v2 /g)?.length,2);
    assert.equal(headers.match(/scanborn_guest_roll; form-action 'none'/g)?.length,2);
    assert.match(read('privacy.html'),/Cloudflare Pages delivers/);
    // Keep the private help route consistent without publishing the review drafts.
    const inbox=read('privacy.html').match(/id="privateSupportEmail" href="mailto:([^"]+)"/)?.[1];
    assert.ok(inbox);
    for (const name of ['uk-purchase-terms','uk-purchase-privacy']) {
      const draft=readFileSync(new URL('../docs/'+name+'.md',import.meta.url),'utf8');
      assert.ok(draft.includes(inbox),name+' must use the current private support address');
    }
    const home = read('index.html');
    const routes = read('_redirects').trim().split('\n');
    const tagScript = home.match(/<script id="signupSourceLinks">([\s\S]+?)<\/script>/)[1];
    const links = home.match(/<a [^>]*href="account\.html[^"]*"[^>]*>/g);
    assert.ok(links.length>=7);
    for(const network of ['tiktok','instagram','youtube']){
      for(const suffix of ['','/'])assert.ok(routes.includes('/'+network+suffix+' /?via='+network+' 302'));
      const via = new URL('/?via='+network+'&extra=ignored','https://scanbornmonsters.com');
      await page.route(via.href,route=>route.fulfill({contentType:'text/html',
        body:links.join('account</a>')+'account</a><a id="other" href="https://example.org/account.html">Other</a><script>'+tagScript+'</script>'}));
      await page.goto(via.href);
      const destinations=await page.locator('a:not(#other)').evaluateAll(nodes=>nodes.map(a=>a.href));
      assert.equal(destinations.length,links.length);
      for(const href of destinations){
        const params=new URL(href).searchParams;
        assert.equal(params.get('via'),network);
        assert.equal(params.has('extra'),false);
      }
      assert.ok(destinations.some(href=>new URL(href).searchParams.get('clubs')==='1'));
      assert.equal(await page.getAttribute('#other','href'),'https://example.org/account.html');
      await page.unroute(via.href);
    }
    assert.match(home,/id="stShowEarn"/);
    assert.match(home,/Buy as often as you like with Seeker Tokens/);
    assert.match(home,/Sales off/);
    assert.doesNotMatch(home + read('seeker-tokens.js'),/checkout\.stripe\.com|js\.stripe\.com|buy\.stripe\.com/i);
    assert.doesNotMatch(home + read('seeker-tokens.js'),/sandbox\/checkout|scanborn-stripe-test/);
    assert.doesNotMatch(read('seeker-purchases.mjs') + read('cloud-save.mjs'),
      /sk_(?:test|live)_|whsec_|SERVICE_ROLE|SCANBORN_STRIPE_|scanborn-stripe-live/i);
    await checkStripeSandbox(page.context().browser());
    await checkPurchases(page.context().browser());
    await checkProductionPurchases(page.context().browser());
    await checkCheckoutReturn(page.context().browser());
    await checkAdultVerification(page.context().browser());
    await checkAgeReturn(page.context().browser());

    // Model Pages' extensionless URL. Reuse only the existing fake auth transport.
    const authRequests = [];
    await page.route('**/*',async route=>{
      const {pathname,hostname} = new URL(route.request().url());
      if (pathname.endsWith('/+esm') || pathname === '/cloud-save.mjs') {
        authRequests.push(hostname);
        return route.fallback();
      }
      if (!['/account','/style.css','/account-session.mjs','/club-invite.mjs'].includes(pathname)) return route.abort();
      const file = pathname === '/account' ? 'account.html' : pathname.slice(1);
      const contentType = file.endsWith('.mjs') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html';
      return route.fulfill({body:read(file),contentType:contentType+'; charset=utf-8'});
    });
    await page.evaluate(()=>localStorage.setItem('monsterCollection','["test-guest"]'));
    await page.goto('https://scanbornmonsters.com/account?code=mock-recovery-callback#type=recovery');
    await page.waitForSelector('#forgot');
    await page.evaluate(()=>window.recover());
    await page.waitForSelector('#resetForm');
    assert.equal(await page.evaluate(()=>localStorage.getItem('monsterCollection')),'["test-guest"]');
    assert.ok(authRequests.length);
    authRequests.length = 0;
    for (const host of ['example.pages.dev','rev.example.pages.dev']) {
      await page.goto('https://'+host+'/account?code=discard#type=recovery');
      await page.getByRole('heading',{name:'Guest preview'}).waitFor();
      assert.equal(await page.locator('input, form').count(),0);
      assert.equal(await page.getByText('Open live sign-in').getAttribute('href'),'https://scanbornmonsters.com/account.html');
      assert.equal(await page.evaluate(()=>localStorage.getItem('monsterCollection')),null);
    }
    assert.deepEqual(authRequests,[]);
    console.log('Cloudflare static assets, shop, save origin, account callback and guest previews passed');
  } finally {
    rmSync(temp,{recursive:true,force:true});
  }
}
