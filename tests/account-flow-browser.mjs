import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFile} from 'node:fs/promises';
const require = createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium:pw} = require('playwright');
const chromium = require('@sparticuz/chromium').default;
const browser = await pw.launch({headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
try {
  const page = await browser.newPage({viewport:{width:375,height:667},isMobile:true,hasTouch:true});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(6000);
  const base = new URL('../',import.meta.url);
  let exerciseFullRegistration = false;
  await page.route('**/*',async route=>{
    const path = new URL(route.request().url()).pathname;
    if (path.endsWith('/+esm')) return route.fulfill({contentType:'text/javascript',body:'export function createClient(){}'});
    if (path==='/cloud-save.mjs') return route.fulfill({contentType:'text/javascript',body:`
      let session=null, handler;
      const user={id:'aaaaaaaa-1111-4111-8111-111111111111',email_confirmed_at:'now'};
      window.actions=[];
      window.recover=()=>{
        session={user,access_token:'mock'};
        handler('PASSWORD_RECOVERY',session);
      };
      const auth={
        onAuthStateChange(fn){
          if(!handler)handler=fn;
          return {data:{subscription:{unsubscribe(){}}}};
        },
        async getSession(){return {data:{session}}},
        async getUser(){return {data:{user}}},
        async signUp(){window.actions.push('signup');return {data:{session:null}}},
        async resetPasswordForEmail(){window.actions.push('reset');return {error:null}},
        async verifyOtp({type,token}){
          window.actions.push('verify');
          if(type!=='recovery'||token!=='00123456')return {error:{status:403}};
          window.recover();return {data:{session},error:null};
        },
        async updateUser(){window.actions.push('update');return {error:null}}
      };
      export function connectCloud(){return {client:{auth},transport:{}}}
    `});
    if(path==='/account.html'&&exerciseFullRegistration){
      const source=await readFile(new URL('account.html',base),'utf8');
      const marker=/const PUBLIC_GUEST_ONLY_BETA = (?:true|false);/g;
      assert.equal([...source.matchAll(marker)].length,1);
      return route.fulfill({body:source.replace(marker,'const PUBLIC_GUEST_ONLY_BETA = false;'),contentType:'text/html'});
    }
    if(['/account.html','/style.css','/account-session.mjs','/club-invite.mjs'].includes(path))
      return route.fulfill({body:await readFile(new URL(path.slice(1),base)),contentType:path.endsWith('mjs')?'text/javascript':path.endsWith('css')?'text/css':'text/html'});
    return route.abort();
  });
  const url='https://scanbornmonsters.com/account.html';
  await page.goto(url+'?error=access_denied&error_code=otp_expired');
  await page.waitForSelector('#forgot');
  assert.match(await page.innerText('h1'),/Link/);
  assert.equal(await page.isVisible('#confirmationHelp'),false);
  await page.tap('#forgot');
  await page.fill('#email','player@example.invalid');
  await page.tap('#sendReset');
  await page.waitForSelector('#recoveryTips');
  assert.equal(await page.isVisible('#confirmationHelp'),false);
  assert.equal(await page.isVisible('#password'),false);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.fill('#recoveryCode','10000000');
  await page.tap('#verifyReset');
  await page.waitForFunction(()=>document.querySelector('#accountStatus').textContent.includes('could not be verified'));
  assert.equal(await page.isVisible('#resetForm'),false);
  await page.fill('#recoveryCode','00123456');
  assert.equal(await page.inputValue('#recoveryCode'),'00123456');
  await page.tap('#verifyReset');
  await page.waitForSelector('#resetForm');
  await page.fill('#newPassword','mock replacement password');
  await page.tap('#resetForm button');
  await page.waitForSelector('#playAccount');
  assert.deepEqual(await page.evaluate(()=>window.actions),['reset','verify','verify','update']);
  await page.goto(url+'?code=mock-recovery-callback');
  await page.waitForSelector('#forgot');
  await page.evaluate(()=>window.recover());
  await page.waitForSelector('#resetForm');
  assert.equal(await page.isVisible('#recoveryCodePanel'),false);
  assert.equal(await page.isVisible('#confirmationHelp'),false);
  await page.goto(url);
  await page.waitForSelector('[value=login]');
  assert.equal(await page.isVisible('[value=register]'),false);
  assert.equal(await page.locator('[value=register]').isDisabled(),true);
  assert.match(await page.innerText('#loginTips'),/registration is temporarily paused/);
  await page.fill('#email','player@example.invalid');
  await page.fill('#password','mock registration password');
  await page.evaluate(()=>document.querySelector('#accountForm').dispatchEvent(new SubmitEvent('submit',{bubbles:true,cancelable:true,submitter:document.querySelector('#registerAccount')})));
  assert.match(await page.innerText('#accountStatus'),/registration is temporarily paused/);
  assert.deepEqual(await page.evaluate(()=>window.actions),[]);
  exerciseFullRegistration = true;
  await page.goto(url);
  await page.fill('#email','player@example.invalid');
  await page.fill('#password','mock registration password');
  await page.tap('[value=register]');
  await page.waitForSelector('#confirmationHelp');
  assert.equal(await page.isVisible('#forgot'),false);
  assert.deepEqual(await page.evaluate(()=>window.actions),['signup']);
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }

