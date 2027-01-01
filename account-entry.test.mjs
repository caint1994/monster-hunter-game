import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import * as deviceModule from './device-save.mjs';
const html=readFileSync(new URL('./account.html',import.meta.url),'utf8');
const start=html.indexOf("playAccount.querySelector('a').addEventListener('click',");
const end=html.indexOf(" backup.addEventListener('click',",start);
assert.ok(start>=0&&end>start);
const source=html.slice(start,end).replace(/await import\('\.\/cloud-migration[^']*'\)/g,'migrationModule').replace(/await import\('\.\/cloud-save[^']*'\)/g,'saveModule')
 .replace(/await import\('\.\/device-save[^']*'\)/g,'deviceModule');
async function run({status='ready',accept=true,fail=false,local=true,verified=true,backupFail=false,guestDamaged=false,switchDuringPlan=false,returning=false,currentUserId='test'}={}){
 let handler, navigated=false,copied=0,backed=0,prompts=0,locked=false;
 const message={textContent:''};
 const storage={setItem(){if(backupFail)throw Error('quota');backed++}};
 const context={deviceModule,playAccount:{querySelector:()=>({addEventListener:(_,fn)=>handler=fn})},busy:false,recovering:false,authEpoch:0,currentUser:{id:currentUserId},canResumeAccount:(_storage,id)=>returning&&id==='test',lock:v=>locked=v,status:message,localStorage:storage,client:{auth:{getUser:async()=>({data:{user:{id:'test',email:'test@example.invalid',email_confirmed_at:verified}}})}},transport:{},migrationModule:{prepareMigration:async()=>{if(switchDuringPlan)context.authEpoch++;return {status,monsterCount:2,confirm:async()=>{copied++;if(fail)throw Error('network')}}}},saveModule:{snapshot:()=>{if(guestDamaged)throw Error("Invalid Story Mode party");return {data:{monsterCollection:local?'[]':null}}}},confirm:()=>{prompts++;return accept},alert:()=>{},location:{assign:()=>{navigated=true}}};
 vm.runInNewContext(source,context);
 await handler({preventDefault(){},currentTarget:{href:'./?account=1'}});
 return {navigated,copied,backed,prompts,locked,message:message.textContent};
}
test('guest migration backs up and copies before navigation',async()=>{const r=await run();assert.equal(r.backed,1);assert.equal(r.copied,1);assert.equal(r.navigated,true);assert.equal(r.locked,false)});
test('cancelled migration does not navigate',async()=>{const r=await run({accept:false});assert.equal(r.copied,0);assert.equal(r.navigated,false)});
test('failed migration blocks account entry',async()=>{const r=await run({fail:true});assert.equal(r.navigated,false);assert.equal(r.backed,1)});
test('existing cloud save is never copied over',async()=>{const r=await run({status:'existing-cloud-save'});assert.equal(r.copied,0);assert.equal(r.navigated,true);assert.equal(r.prompts,1)});
test('declining cloud save retains guest mode',async()=>{const r=await run({status:'existing-cloud-save',accept:false});assert.equal(r.navigated,false);assert.equal(r.copied,0)});
test('new player with no guest save can enter',async()=>{const r=await run({status:'no-local-save',local:false});assert.equal(r.navigated,true);assert.equal(r.backed,0)});
test('unverified user cannot enter',async()=>{const r=await run({verified:false});assert.equal(r.navigated,false);assert.equal(r.copied,0)});
test('backup storage failure blocks entry',async()=>{const r=await run({backupFail:true});assert.equal(r.navigated,false);assert.equal(r.copied,0)});

test('account switch during migration check blocks copying and navigation',async()=>{const r=await run({switchDuringPlan:true});assert.equal(r.navigated,false);assert.equal(r.copied,0);assert.equal(r.prompts,0)});

test('returning verified account skips migration and backup',async()=>{const r=await run({returning:true});assert.equal(r.navigated,true);assert.equal(r.copied,0);assert.equal(r.backed,0);assert.equal(r.prompts,0);assert.equal(r.locked,false)});
test('returning unverified account cannot enter',async()=>{const r=await run({returning:true,verified:false});assert.equal(r.navigated,false);assert.equal(r.copied,0)});
test('mismatched displayed account blocks entry even with resume marker',async()=>{const r=await run({returning:true,currentUserId:'other'});assert.equal(r.navigated,false);assert.equal(r.copied,0);assert.equal(r.backed,0)});

test("an existing cloud account can open with consent despite broken guest Story data",async()=>{
 for(const accept of [true,false]){
  const r=await run({status:"existing-cloud-save",guestDamaged:true,accept});
  assert.equal(r.navigated,accept);assert.equal(r.backed,0);assert.equal(r.copied,0);assert.equal(r.prompts,1);
 }
 const r=await run({guestDamaged:true});
 assert.equal(r.navigated,false);assert.equal(r.copied,0);assert.equal(r.backed,0);
});
