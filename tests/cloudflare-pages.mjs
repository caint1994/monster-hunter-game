import assert from 'node:assert/strict';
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
    build(output);
    for (const file of ['.git/config','CNAME','.env','_worker.js','_routes.json','account-entry.test.mjs',
      'assets/.env.js','chart/secret.test.js','tests/account-flow-browser.mjs','supabase/save-protection.sql',
      'supabase/functions/scanborn-wild-battle/index.ts','balance/check.mjs','docs','node_modules']) {
      assert.ok(!isPublicFile(file) && !existsSync(join(output,file)),file);
    }
    for (const file of ['script.js','account-session.mjs','account-storage.mjs','cloud-save.mjs','story-save.mjs',
      'seeker-tokens.js','scanner-encounter.js','chart/index.html','chart/host.js','balance/dashboard.mjs',
      'assets/beta/trailer.mp4','assets/seeker/end/OFL.txt','artwork/scanborn-wordmark.webp']) {
      assert.deepEqual(readFileSync(join(output,file)), readFileSync(new URL('../'+file,import.meta.url)), file);
    }
    assert.match(JSON.parse(read('release.json')).commit,/^[a-f0-9]{40}$/);
    assert.match(read('404.html'),/Page not found/);
    const headers = read('_headers');
    assert.match(headers,/camera=\(self\)/);
    assert.match(headers,/X-Frame-Options: SAMEORIGIN/);
    assert.doesNotMatch(headers,/Clear-Site-Data/i);
    assert.equal(headers.match(/scanborn_guest_roll; form-action 'none'/g)?.length,2);
    assert.match(read('privacy.html'),/Cloudflare Pages delivers/);
    const home = read('index.html');
    assert.match(home,/id="stShowEarn"/);
    assert.match(home,/Buy as often as you like with Seeker Tokens/);
    assert.match(home,/Sales off/);
    assert.doesNotMatch(home + read('seeker-tokens.js'),/checkout\.stripe\.com|js\.stripe\.com|buy\.stripe\.com/i);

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
