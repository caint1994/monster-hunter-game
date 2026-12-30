// Offline KWS contract. The transport, credentials, email and database are fixtures.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,createHmac,randomUUID} from 'node:crypto';
import {createKwsProvider,createKwsWebhook} from '../supabase/functions/_shared/kws-provider.mjs';

const reference=randomUUID(),orgId=randomUUID(),productId=randomUUID(),email='player@scanborn.invalid';
const clientId=randomUUID(),apiKey=randomUUID(),secret=randomUUID(),previous=randomUUID();
const token='fixture.'+randomUUID()+'.signed';
const auth='https://auth.kidswebservices.com/auth/realms/kws/protocol/openid-connect/token';
const send='https://api.kidswebservices.com/v1/verifications/send-email';
const authorized=()=>Response.json({access_token:token,expires_in:3600});
const accepted=()=>Response.json({response:{trustEmailRequestAccepted:true}},{status:202});
const provider=request=>createKwsProvider({clientId,apiKey,request});
const privateText=[email,apiKey,token,secret,previous,reference];
function redacted(value) {
  for (const text of privateText) assert.ok(!String(value).includes(text));
  return true;
}

test('KWS sends a minimal GB adult check after a scoped server token exchange',async()=>{
  const calls=[];
  const av=provider(async(url,init)=>{
    calls.push(new Request(url,init));
    return calls.length===1?authorized():accepted();
  });
  assert.deepEqual(await av.start(reference,email),{sessionId:reference});
  assert.deepEqual(calls.map(c=>c.url),[auth,send]);
  for (const req of calls) {
    assert.equal(req.method,'POST');
    assert.equal(req.redirect,'error');
    assert.equal(req.cache,'no-store');
    assert.ok(req.headers.get('user-agent')?.trim());
  }
  const [grant,check]=calls;
  assert.equal(grant.headers.get('authorization'),'Basic '+btoa(clientId+':'+apiKey));
  assert.match(grant.headers.get('content-type'),/^application\/x-www-form-urlencoded/);
  assert.deepEqual(Object.fromEntries(new URLSearchParams(await grant.text())),
    {grant_type:'client_credentials',scope:'verification'});
  assert.equal(check.headers.get('authorization'),'Bearer '+token);
  assert.match(check.headers.get('content-type'),/^application\/json/);
  assert.deepEqual(await check.json(),{email,location:'GB',language:'en',userContext:'age',externalPayload:reference});
});

test('KWS refuses invalid inputs before requesting credentials or sending email',async()=>{
  assert.throws(()=>createKwsProvider({clientId,apiKey}),redacted);
  let calls=0;
  const av=provider(async()=>{calls++;return accepted();});
  for (const args of [[null,email],[reference+'/x',email],[reference,null],[reference,'missing'],
    [reference,email+'\nBcc: other@scanborn.invalid'],[reference,[email]]])
    await assert.rejects(av.start(...args),redacted);
  assert.equal(calls,0);
});

test('failed KWS requests hide credentials and require explicit email acceptance',async()=>{
  for (const failure of [()=>{throw Error(apiKey);},()=>Response.redirect('https://bad.invalid'),
    ()=>Response.json({access_token:'',expires_in:3600}),()=>Response.json({access_token:token,expires_in:0})]) {
    const urls=[];
    await assert.rejects(provider(async url=>{urls.push(url);return failure();}).start(reference,email),redacted);
    assert.ok(urls.length && urls.every(url=>url===auth));
  }
  for (const failure of [()=>{throw Error(token+' '+email);},()=>Response.redirect('https://bad.invalid'),
    ()=>Response.json({response:{trustEmailRequestAccepted:true}}),
    ()=>Response.json({response:{trustEmailRequestAccepted:false}},{status:202}),
    ()=>Response.json({response:{trustEmailRequestAccepted:'true'}},{status:202}),
    ()=>Response.json({error:apiKey},{status:403})])
    await assert.rejects(provider(async url=>url===auth?authorized():failure()).start(reference,email),redacted);
});

test('an ambiguous email timeout aborts without sending a second request',async()=>{
  const calls=[];
  const request=async(url,init)=>{
    calls.push([url,init.signal]);
    if (url===auth) return authorized();
    return new Response(new ReadableStream({}),{status:202,headers:{'Content-Type':'application/json'}});
  };
  const av=createKwsProvider({clientId,apiKey,request,timeoutMs:25});
  await assert.rejects(av.start(reference,email),redacted);
  assert.deepEqual(calls.map(([url])=>url),[auth,send]);
  assert.equal(calls[1][1].aborted,true);
});

function event() {
  return {name:'age-verified',time:new Date().toISOString(),orgId,productId,
    payload:{email,externalPayload:reference,status:{verified:true,transactionId:randomUUID(),verifiedMinimumAge:18}}};
}
function signed(body,{keys=[secret],time=Date.now(),sent=body,type='application/json'}={}) {
  const hashes=keys.map(key=>'v1='+createHmac('sha256',key).update(time+'.'+body).digest('hex'));
  return new Request('https://hooks.scanborn.invalid/age',{method:'POST',body:sent,
    headers:{'Content-Type':type,'X-KWS-Signature':['t='+time,...hashes].join(',')}});
}
function fixture(options={}) {
  const writes=[];
  const handler=createKwsWebhook({orgId,productId,secrets:[secret],confirmIdPolicy:async()=>true,
    db:{async query(sql,args){writes.push(args);return {rows:[{result:true}]};}},...options});
  async function deliver(req) {
    const res=await handler(req);
    redacted(await res.text());
    return res.status;
  }
  return {writes,deliver};
}
test('KWS signs the exact body and accepts either valid v1 signature during key rotation',async()=>{
  for (const [secrets,keys] of [[[secret],[previous,secret]],[[secret],[secret,previous]],[[secret,previous],[previous]]]) {
    const {writes,deliver}=fixture({secrets});
    const data=event();
    const result=await deliver(signed(JSON.stringify(data,null,2),{keys}));
    assert.ok(result>=200 && result<300);
    const hash=value=>createHash('sha256').update(value).digest('hex');
    assert.deepEqual(writes,[[reference,hash(reference+':'+email),hash(data.payload.status.transactionId),data.time]]);
  }
});

test('tampered, stale, unsigned or malformed KWS deliveries have no database effect',async()=>{
  const {writes,deliver}=fixture();
  const body=JSON.stringify(event());
  const ambiguous=signed(body);
  ambiguous.headers.append('x-kws-signature','t='+Date.now());
  for (const req of [ambiguous,signed(body,{sent:body+' '}),signed(body,{keys:[previous]}),signed(body,{keys:[]}),
    signed(body,{time:Date.now()-310000}),signed(body,{time:Date.now()+310000}),
    signed(body,{type:'text/plain'}),signed('{'),signed('null'),signed('[]'),signed('x'.repeat(65537))])
    assert.ok(await deliver(req)>=400);
  assert.equal(writes.length,0);
});

test('a valid KWS signature cannot substitute for the correct product, event, subject and 18+ status',async()=>{
  const {writes,deliver}=fixture();
  const base=event(),p=base.payload;
  for (const change of [{orgId:randomUUID()},{productId:randomUUID()},{productId:null},
    {name:'parent-verified'},{name:'adult-verified'},{time:'bad'},{payload:null},
    {time:new Date(Date.now()-920000).toISOString()},{time:new Date(Date.now()+60000).toISOString()},
    {payload:{...p,email:null}},{payload:{...p,externalPayload:'not-an-attempt'}}])
    assert.ok(await deliver(signed(JSON.stringify({...base,...change})))>=400);
  for (const change of [{verified:false},{verified:'true'},{transactionId:''},{verifiedMinimumAge:17},
    {verifiedMinimumAge:'18'},{verifiedMinimumAge:null},{method:'FACE_SCAN'},{method:'CREDIT_CARD'}]) {
    const bad=event();
    Object.assign(bad.payload.status,change);
    assert.ok(await deliver(signed(JSON.stringify(bad)))>=400);
  }
  assert.equal(writes.length,0);
});

test('KWS approval needs independent confirmation of ID policy and an available database',async()=>{
  for (const confirmIdPolicy of [undefined,async()=>false,async()=>'true',async()=>{throw Error(secret);}]) {
    const {writes,deliver}=fixture({confirmIdPolicy});
    assert.equal(await deliver(signed(JSON.stringify(event()))),503);
    assert.equal(writes.length,0);
  }
  const {deliver}=fixture({db:{query:async()=>{throw Error(email);}}});
  assert.ok(await deliver(signed(JSON.stringify(event())))>=500);
});
