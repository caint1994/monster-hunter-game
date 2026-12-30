import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const page = fs.readFileSync(new URL('./account.html', import.meta.url), 'utf8');
const moduleSource = page.match(/<script type="module">([\s\S]*?)<\/script>/)[1]
  .replace(/^import .*;$/gm, '')
  .replace(/await import\('https:\/\/cdn\.jsdelivr\.net[^']+'\)/, 'await Promise.resolve({createClient: () => {}})')
  .replace(/await import\('\.\/cloud-save\.mjs[^']+'\)/, 'await Promise.resolve({connectCloud: () => ({client:mockClient,transport:mockTransport})})');
// Replace await expressions with resolved mocks, keeping the actual page handlers.
const script = new vm.Script('(async()=>{' + moduleSource + '})()');
const redirectTo = 'https://caint1994.github.io/monster-hunter-game/account.html';
async function setup(result={status:'signed_out'}, overrides={}) {
  const calls=[], timers=new Map(), events={}; let now=1000,timerId=0, auth;
  class El {
    constructor(id) { this.id=id; this.value=''; this.hidden=page.includes('id="'+id+'" hidden') || /confirmationHelp|accountForm|resetForm|downloadCloud|backup|logout|forgot|retryConnection|returnGuest|playAccount|openGifts/.test(id); this.disabled=false; this.textContent=''; this.events={}; this.children={a:new Object(),p:new Object()}; }
    querySelector(tag) { return this.children[tag] ??= new El(tag); }
    addEventListener(name,handler) { this.events[name]=handler; }
    reportValidity() { return /^\S+@\S+\.\S+$/.test(this.value); }
  }
  const ids=[...page.matchAll(/id="([^"]+)"/g)].map(x=>x[1]);
  const el=Object.fromEntries(ids.map(id=>[id,new El(id)]));
  el.playAccount.children.a=new El('playLink');
  el.confirmationHelp.children.p=new El('hint');
  const storage={getItem:()=>null,setItem:()=>{throw Error('Unexpected save write')},removeItem:()=>{throw Error('Unexpected save deletion')}};
  const client={auth:{
    onAuthStateChange(fn){auth=fn;return {data:{subscription:{unsubscribe(){}}}};},
    async resend(input){calls.push(['resend',input]);return overrides.resend?.() ?? {error:null};},
    async signUp(input){calls.push(['signup',input]);return {data:{session:null}};},
    async signInWithPassword(input){calls.push(['login',input]);return {error:{code:'email_not_confirmed'}};},
    async resetPasswordForEmail(...input){calls.push(['recovery',...input]);return overrides.recover?.() ?? {error:null};},
    async updateUser(){calls.push(['update']);return overrides.update?.() ?? {error:null};},
    async verifyOtp(input){calls.push(['verify',input]);return overrides.verify?.(input,auth) ?? {error:{status:403}};},
    async getSession(){return overrides.session?.() ?? {data:{session:null}};}
  }};
  const context=vm.createContext({
    document:{querySelector:s=>el[s.slice(1)],querySelectorAll:()=>Object.values(el)},
    window:{addEventListener:(name,fn)=>events[name]=fn},
    mockClient:client,mockTransport:{},location:{href:overrides.pageUrl ?? redirectTo},localStorage:storage,URL,
    Date:{now:()=>now},setTimeout:(fn,ms)=>{const id=++timerId;timers.set(id,[fn,now+ms]);return id;},
    clearTimeout:id=>timers.delete(id),
    rememberAccountInvite(){},resumeAccountInvite:()=>null,
    readAccountSession:async()=>result,forgetAccount(){},hasStoredAccount:()=>false,
    hasAuthCallback:()=>!!overrides.callback,accountGameUrl:u=>new URL('./?account=1',u),canResumeAccount:()=>false
  });
  await script.runInContext(context);
  assert.notEqual(el.accountStatus.textContent,'Account service unavailable. Your saved sign-in and progress are still on this device.');
  const click=()=>el.resendConfirmation.events.click();
  return {el,calls,click,auth:(...args)=>auth(...args),events,advance(ms){now+=ms;for(const [id,[fn,at]] of [...timers])if(at<=now){timers.delete(id);fn();}}};
}
test('signed-out player can resend without a password; invalid input and double clicks make no request',async()=>{
 const {el,calls,click,advance}=await setup();
 assert.equal(el.confirmationHelp.hidden,true);el.showConfirm.events.click();assert.equal(el.confirmationHelp.hidden,false);
 await click(); assert.equal(calls.length,0);
 el.email.value='player@example.com';await click();
 assert.equal(calls.length,1);assert.equal(calls[0][1].type,'signup');assert.equal(calls[0][1].email,'player@example.com');assert.equal(calls[0][1].options.emailRedirectTo,redirectTo);
 assert.equal(el.resendConfirmation.disabled,true);await click();assert.equal(calls.length,1);
 advance(60_000);assert.equal(el.resendConfirmation.disabled,false);
});
test('signup starts cooldown, clears password, and preserves resend help',async()=>{
 const {el,calls,click,advance}=await setup();el.email.value='player@example.com';el.password.value='long-password';
 await el.accountForm.events.submit({preventDefault(){},submitter:{value:'register'}});
 assert.equal(el.password.value,'');assert.equal(calls[0][0],'signup');assert.match(el.accountStatus.textContent,/inbox/);
 assert.equal(el.resendConfirmation.disabled,true);await click();assert.equal(calls.length,1);
 advance(60_000);await click();assert.equal(calls[1][0],'resend');
});
test('confirmation request never exposes account-specific errors',async()=>{
 const success=await setup(), failed=await setup(undefined,{resend:()=>({error:{code:'user_not_found',message:'secret internal error'}})});
 for (const scene of [success,failed]) {scene.el.showConfirm.events.click();scene.el.email.value='player@example.com';await scene.click();}
 assert.equal(success.el.confirmationStatus.textContent,failed.el.confirmationStatus.textContent);
});
test('rate limits and network errors unlock only after cooldown',async()=>{
 for (const [resend, expected] of [[()=>({error:{status:429}}),/Too many requests/],[()=>{throw Error('network')},/Connection failed/]]) {
 const scene=await setup(undefined,{resend});scene.el.showConfirm.events.click();scene.el.email.value='player@example.com';await scene.click();
 assert.match(scene.el.confirmationStatus.textContent,expected);assert.equal(scene.el.resendConfirmation.disabled,true);
 scene.advance(60_000);assert.equal(scene.el.resendConfirmation.disabled,false);
 }
});
test('verified, unavailable and recovery sessions cannot resend',async()=>{
 for(const state of [{status:'signed_in',user:{id:'one',email_confirmed_at:'now'}},{status:'unavailable'},{status:'recovery'},{status:'unverified',user:{is_anonymous:true}}]){
 const scene=await setup(state);assert.equal(scene.el.confirmationHelp.hidden,true);await scene.click();assert.equal(scene.calls.length,0);
 }
});
test('unverified session uses only its own email and cannot open account play',async()=>{
 const scene=await setup({status:'unverified',user:{id:'one',email:'owner@example.com'}});
 scene.el.email.value='other@example.com';await scene.click();assert.equal(scene.calls[0][1].email,'owner@example.com');assert.equal(scene.el.playAccount.hidden,true);assert.equal(scene.el.backup.hidden,true);
});
test('password recovery event hides resend and ignores stale request response',async()=>{
 let finish;const scene=await setup(undefined,{resend:()=>new Promise(resolve=>{finish=resolve})});scene.el.showConfirm.events.click();scene.el.email.value='player@example.com';
 const request=scene.click();scene.auth('PASSWORD_RECOVERY',{user:{id:'one'}});finish({error:null});await request;
 assert.equal(scene.el.confirmationHelp.hidden,true);assert.equal(scene.el.confirmationStatus.textContent,'');assert.equal(scene.el.resetForm.hidden,false);
});

const publicRedirectTo = 'https://scanbornmonsters.com/account.html';
for (const [label, pageUrl, expected] of [
 ['existing tester URL', redirectTo, redirectTo],
 ['public beta URL', publicRedirectTo, publicRedirectTo],
 ['public beta query and fragment', publicRedirectTo + '?next=https://example.invalid/#untrusted', publicRedirectTo],
 ['legacy query and fragment', redirectTo + '?next=https://scanbornmonsters.com/#untrusted', redirectTo],
 ['unapproved lookalike host', 'https://scanbornmonsters.com.example.invalid/account.html', redirectTo],
 ['insecure public URL', 'http://scanbornmonsters.com/account.html', redirectTo],
 ['nonstandard port', 'https://scanbornmonsters.com:8443/account.html', redirectTo],
 ['unapproved subdomain', 'https://www.scanbornmonsters.com/account.html', redirectTo],
 ['local preview', 'http://localhost:5173/account.html', redirectTo],
]) {
 test('confirmation, resend and recovery use a fixed callback: ' + label, async () => {
  const signup = await setup(undefined, {pageUrl});
  signup.el.email.value='test@example.com';signup.el.password.value='long-password';
  await signup.el.accountForm.events.submit({preventDefault(){},submitter:{value:'register'}});
  assert.equal(signup.calls.length,1);
  assert.equal(signup.calls[0][0],'signup');
  assert.equal(signup.calls[0][1].options.emailRedirectTo,expected);

  const resend = await setup(undefined, {pageUrl});
  resend.el.showConfirm.events.click();resend.el.email.value='test@example.com';await resend.click();
  assert.equal(resend.calls.length,1);
  assert.equal(resend.calls[0][0],'resend');
  assert.equal(resend.calls[0][1].options.emailRedirectTo,expected);

  const recovery = await setup(undefined, {pageUrl});
  recovery.el.email.value='test@example.com';await recovery.el.forgot.events.click();
  assert.equal(recovery.calls.length,0);
  assert.equal(recovery.el.confirmationHelp.hidden,true);
  await recovery.el.accountForm.events.submit({preventDefault(){},submitter:{value:'recover'}});
  assert.equal(recovery.el.confirmationHelp.hidden,true);
  assert.match(recovery.el.accountHeading.textContent,/Check your email/);
  assert.equal(recovery.calls.length,1);
  assert.equal(recovery.calls[0][0],'recovery');
  assert.equal(recovery.calls[0][2].redirectTo,expected);
 });
}

const submit = (el,value='recover') => el.accountForm.events.submit({preventDefault(){},submitter:{value}});
test('unusable callback offers a fresh reset, never opens confirmation or password entry',async()=>{
 const {el,calls,click}=await setup(undefined,{callback:true,pageUrl:publicRedirectTo+'?error=access_denied&error_code=otp_expired'});
 assert.match(el.accountHeading.textContent,/Link/);
 assert.equal(el.confirmationHelp.hidden,true);
 assert.equal(el.resetForm.hidden,true);
 await click();assert.equal(calls.length,0);
 el.forgot.events.click();
 assert.equal(el.password.disabled,true);assert.equal(el.sendReset.hidden,false);
 assert.equal(el.confirmationHelp.hidden,true);
 el.backLogin.events.click();assert.equal(el.password.disabled,false);
 assert.equal(el.sendReset.hidden,true);
});
test('reset clears the old password, protects against repeat requests and keeps signup separate',async()=>{
 const {el,calls,advance,click}=await setup();
 el.email.value='test@example.com';el.password.value='clear this';
 el.forgot.events.click();assert.equal(el.password.value,'');
 await submit(el);await submit(el);await click();
 assert.deepEqual(calls.map(x=>x[0]),['recovery']);
 assert.equal(el.sendReset.disabled,true);
 advance(60000);assert.equal(el.sendReset.disabled,false);
 await submit(el);assert.deepEqual(calls.map(x=>x[0]),['recovery','recovery']);
});
test('a verified recovery event wins over late email responses and permits password update',async()=>{
 let finish;const {el,calls,auth}=await setup(undefined,{recover:()=>new Promise(resolve=>{finish=resolve})});
 el.email.value='user@example.com';el.forgot.events.click();const pending=submit(el);
 auth('PASSWORD_RECOVERY',{user:{id:'one'}});finish({error:null});await pending;
 assert.equal(el.confirmationHelp.hidden,true);assert.equal(el.resetForm.hidden,false);
 assert.equal(el.sendReset.hidden,true);assert.equal(el.backLogin.hidden,true);
 el.newPassword.value='too short';await el.resetForm.events.submit({preventDefault(){}});
 assert.equal(calls.length,1);
 el.newPassword.value='a test password';await el.resetForm.events.submit({preventDefault(){}});
 assert.equal(calls[1][0],'update');assert.equal(el.newPassword.value,'');
});
test('rate limits and connection errors keep recovery controls visible',async()=>{
 for(const recover of [()=>({error:{status:429}}),()=>{throw Error('network')}]){
  const {el}=await setup(undefined,{recover});el.forgot.events.click();el.email.value='a@b.co';await submit(el);
  assert.match(el.accountStatus.textContent,/Too many|Connection failed/);
  assert.equal(el.confirmationHelp.hidden,true);assert.equal(el.sendReset.hidden,false);
 }
});

test('code entry appears only after requesting a reset; invalid or failed codes never open password entry',async()=>{
 const {el,calls}=await setup();
 el.email.value='player@example.invalid';
 el.forgot.events.click();
 assert.equal(el.recoveryCodePanel.hidden,true);
 await submit(el);
 assert.equal(el.recoveryCodePanel.hidden,false);
 assert.equal(el.email.readOnly,true);
 el.recoveryCode.value='abc';await submit(el,'verify');
 assert.deepEqual(calls.map(v=>v[0]),['recovery']);
 el.recoveryCode.value='000001';await submit(el,'verify');
 assert.equal(calls[1][1].email,'player@example.invalid');
 assert.equal(calls[1][1].token,'000001');
 assert.equal(calls[1][1].type,'recovery');
 assert.equal(el.resetForm.hidden,true);
 assert.equal(el.recoveryCode.value,'');
 assert.match(el.accountStatus.textContent,/could not be verified/);
 el.backLogin.events.click();assert.equal(el.email.readOnly,false);assert.equal(el.recoveryCodePanel.hidden,true);
});
test('a verified recovery code opens password entry and hides code and confirmation controls',async()=>{
 const session={user:{id:'one'},access_token:'mock-session'};
 const {el,calls}=await setup(undefined,{verify:(_,auth)=>{
  auth('PASSWORD_RECOVERY',session);return {data:{session},error:null};
 }});
 el.email.value='player@example.invalid';el.forgot.events.click();await submit(el);
 el.recoveryCode.value='123456';await submit(el,'verify');
 assert.equal(el.recoveryCodePanel.hidden,true);
 assert.equal(el.confirmationHelp.hidden,true);
 assert.equal(el.resetForm.hidden,false);
 el.newPassword.value='test password only';await el.resetForm.events.submit({preventDefault(){}});
 assert.deepEqual(calls.map(v=>v[0]),['recovery','verify','update']);
});
test('a missing recovery event requires proof matching the active session',async()=>{
 const session={user:{id:'one'},access_token:'mock-session'};
 for(const active of [session,{...session,access_token:'different'},null]){
  const {el}=await setup(undefined,{verify:()=>({data:{session},error:null}),session:()=>({data:{session:active}})});
  el.email.value='player@example.invalid';el.forgot.events.click();await submit(el);
  el.recoveryCode.value='123456';await submit(el,'verify');
  assert.equal(el.resetForm.hidden,active!==session);
 }
});
test('a sign-out during OTP verification prevents a late result opening the recovery form',async()=>{
 let finish;
 const scene=await setup(undefined,{verify:()=>new Promise(resolve=>{finish=resolve})});
 scene.el.email.value='player@example.invalid';scene.el.forgot.events.click();await submit(scene.el);
 scene.el.recoveryCode.value='123456';
 const pending=submit(scene.el,'verify');
 scene.auth('SIGNED_OUT',null);
 finish({data:{session:{user:{id:'one'},access_token:'mock'}},error:null});await pending;
 assert.equal(scene.el.resetForm.hidden,true);
 assert.equal(scene.el.recoveryCodePanel.hidden,true);
});

test('reset code preserves configured lengths and leading zeros without truncation',async()=>{
 const {el,calls}=await setup();
 el.email.value='player@example.invalid';el.forgot.events.click();await submit(el);
 for(const token of ['00001234','000001','0012345678']){
  el.recoveryCode.value=token;await submit(el,'verify');
  assert.equal(calls.at(-1)[1].token,token);
 }
 const before=calls.length;
 for(const invalid of ['12345','12345678901','1234a678','1234 5678']){
  el.recoveryCode.value=invalid;await submit(el,'verify');
 }
 assert.equal(calls.length,before);
 assert.equal(el.resetForm.hidden,true);
});

test('only an unambiguous social label enters new account metadata and never the callback',async()=>{
 for (const via of ['instagram','youtube','tiktok']) {
  const scene=await setup(undefined,{pageUrl:publicRedirectTo+'?via='+via+'&unrelated=ignored#extra'});
  assert.equal(scene.el.signupSourceNote.hidden,false);
  assert.equal(new URL(scene.el.returnGuest.href).searchParams.get('via'),via);
  assert.equal(new URL(scene.el.playAccount.children.a.href).searchParams.has('via'),false);
  scene.el.email.value='test@example.com';scene.el.password.value='mock password';
  await scene.el.accountForm.events.submit({preventDefault(){},submitter:{value:'register'}});
  assert.equal(scene.calls[0][0],'signup');
  assert.deepEqual(JSON.parse(JSON.stringify(scene.calls[0][1].options)),{
   emailRedirectTo:publicRedirectTo,data:{scanborn_source:via}
  });
 }
});

test('direct, unknown, duplicate and off-site links, and existing logins, send no platform data',async()=>{
 for (const pageUrl of [publicRedirectTo,publicRedirectTo+'?via=other',publicRedirectTo+'?via=tiktok&via=youtube',
    publicRedirectTo+'?via=__proto__',publicRedirectTo+'?via=Instagram',redirectTo+'?via=youtube']) {
  const scene=await setup(undefined,{pageUrl});
  assert.equal(scene.el.signupSourceNote.hidden,true);
  scene.el.email.value='test@example.com';scene.el.password.value='mock password';
  await scene.el.accountForm.events.submit({preventDefault(){},submitter:{value:'register'}});
  assert.equal(scene.calls[0][0],'signup');
  assert.equal('data' in scene.calls[0][1].options,false);
 }
 const login=await setup(undefined,{pageUrl:publicRedirectTo+'?via=tiktok'});
 login.el.email.value='test@example.com';login.el.password.value='mock password';
 await login.el.accountForm.events.submit({preventDefault(){},submitter:{value:'login'}});
 assert.equal(login.calls[0][0],'login');
 assert.deepEqual(Object.keys(login.calls[0][1]).sort(),['email','password']);
});
