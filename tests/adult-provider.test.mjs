// Synthetic provider responses only. No live configuration or external network.
import './kws-provider.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createAdultProvider} from '../supabase/functions/_shared/adult-provider.mjs';

const apiKey='fixture-'+randomUUID(),sdkId=randomUUID(),session=randomUUID(),reference=randomUUID();
const endpoint='https://age.yoti.com/api/v1/sessions';
const callback='https://scanbornmonsters.com/age-return';
const link='https://age.yoti.com/yoti?sessionId='+session+'&sdkId='+sdkId;
const expiry=()=>new Date(Date.now()+899000).toISOString();
const failure={message:'Age check unavailable'};
const created=()=>({id:session,expires_at:expiry(),status:'PENDING'});
const complete=()=>({
  id:session,sdk_id:sdkId,reference_id:reference,expires_at:expiry(),status:'COMPLETE',
  type:'OVER',method:'DIGITAL_ID',age:18,digital_id:{allowed:true,threshold:18},
  age_estimation:{allowed:false},doc_scan:{allowed:false},rule_id:'',
  retry_enabled:false,resume_enabled:false
});
const provider=(request,options={})=>createAdultProvider({sdkId,apiKey,request,...options});
const answer=data=>provider(async()=>Response.json(data));
const read=data=>answer(data).result(session,reference);

test('an opaque reference is the only local input to the hosted 18+ Digital ID check',async()=>{
  const calls=[];
  const transport=provider(async(url,init)=>{
    calls.push([url,init]);
    return Response.json(init.method==='POST'?{...created(),url:'https://untrusted.invalid'}:complete());
  });
  assert.deepEqual(await transport.start(reference),{sessionId:session,url:link});
  assert.equal(transport.url(session),link);
  assert.equal(await transport.result(session,reference),'approved');
  assert.deepEqual(calls.map(([url,init])=>[url,init.method]),[
    [endpoint,'POST'],[endpoint+'/'+session+'/result','GET']
  ]);
  for (const [,init] of calls) {
    assert.equal(init.headers.Authorization,'Bearer '+apiKey);
    assert.equal(init.headers['Yoti-Sdk-Id'],sdkId);
    assert.equal(init.redirect,'error');
    assert.equal(init.cache,'no-store');
    assert.ok(init.signal instanceof AbortSignal);
  }
  assert.deepEqual(JSON.parse(calls[0][1].body),{
    type:'OVER',ttl:900,reference_id:reference,
    digital_id:{allowed:true,threshold:18,age_estimation_allowed:false},
    callback:{auto:true,url:callback},cancel_url:callback,
    retry_enabled:false,resume_enabled:false
  });
  assert.equal(calls[1][1].body,undefined);
});

test('malformed credentials, session IDs and references never reach the network',async()=>{
  let calls=0;
  const request=async()=>{calls++;return Response.json({});};
  for (const config of [{sdkId:'invalid'},{apiKey:''},{apiKey:apiKey+'\r\nX-Foo: value'},
    {apiKey:'Bearer '+apiKey},{timeoutMs:0},{timeoutMs:8001}])
    assert.throws(()=>provider(request,config),failure);
  const av=provider(request);
  for (const id of [null,42,[session],session+'/result',session+'#x',session+'&sdkId=other','person@example.invalid']) {
    assert.throws(()=>av.url(id),failure);
    await assert.rejects(av.start(id),failure);
    await assert.rejects(av.result(id,reference),failure);
    await assert.rejects(av.result(session,id),failure);
  }
  assert.equal(calls,0);
});

test('creation refuses a malformed, mismatched, non-pending or expired session',async()=>{
  for (const override of [{id:'../other'},{id:null},{status:'COMPLETE'},{expires_at:'invalid'},
    {expires_at:new Date(Date.now()-1000).toISOString()},{expires_at:new Date(Date.now()+86400000).toISOString()},
    {sdk_id:randomUUID()},{reference_id:randomUUID()},{sandbox:true}]) {
    await assert.rejects(answer({...created(),...override}).start(reference),failure);
  }
  assert.deepEqual(await answer({id:session,expires_at:expiry()}).start(reference),{sessionId:session,url:link});
});

test('only the correct session, reference, SDK, threshold and verified method can approve',async()=>{
  for (const override of [{id:randomUUID()},{reference_id:randomUUID()},{sdk_id:randomUUID()},
    {reference_id:null},{sdk_id:null},{sandbox:true},{test_mode:true},{type:'AGE'},{type:'UNDER'},
    {age:17},{age:24},{age:'18'},{age:null},{method:'AGE_ESTIMATION'},{method:'DOC_SCAN'},
    {method:'CREDIT_CARD'},{method:null},{digital_id:null},{digital_id:{allowed:true,threshold:17}},
    {digital_id:{allowed:false,threshold:18}},{digital_id:{allowed:true,threshold:18,age_estimation_allowed:true}},
    {digital_id:{allowed:true,threshold:18,age_estimation_threshold:21}},
    {age_estimation:{allowed:true}},{doc_scan:{allowed:true}},{rule_id:randomUUID()},
    {retry_enabled:true},{resume_enabled:true}]) {
    await assert.rejects(read({...complete(),...override}),failure);
  }
  assert.equal(await read({...complete(),digital_id:{allowed:true,threshold:18,age_estimation_allowed:false}}),'approved');
  assert.equal(await read({...complete(),expires_at:new Date(Date.now()-10000).toISOString()}),'error');
});

test('cancellation, refusal, unknown, unfinished and unavailable results cannot approve',async()=>{
  for (const [status,expected] of [['PENDING','pending'],['IN_PROGRESS','waiting'],['PROCESSING','waiting'],
    ['EXPIRED','cancelled'],['CANCELLED','cancelled'],['ERROR','error'],['FAIL','declined'],
    ['PASSED','error'],['complete','error'],[null,'error']]) {
    assert.equal(await read({...complete(),status,method:undefined,age:undefined}),expected);
  }
});

test('bound transport rejects redirects and unsafe responses without leaking provider details',async()=>{
  for (const request of [
    async()=>{throw Error(apiKey);},
    async()=>Response.redirect('https://untrusted.invalid'),
    async()=>Response.json({message:apiKey},{status:403}),
    async()=>new Response(JSON.stringify(complete())),
    async()=>Response.json(complete(),{headers:{'content-length':'999999'}}),
    async()=>Response.json({...complete(),extra:'x'.repeat(65536)}),
    async()=>new Response(new Uint8Array([255]),{headers:{'Content-Type':'application/json'}}),
    async()=>new Response('{'+apiKey,{headers:{'Content-Type':'application/json'}}),
    async()=>Response.json(null),async()=>Response.json([])
  ]) await assert.rejects(provider(request).result(session,reference),failure);

  let signal;
  const stalled=provider(async(_,init)=>{
    signal=init.signal;
    return new Response(new ReadableStream({}),{headers:{'Content-Type':'application/json'}});
  },{timeoutMs:20});
  await assert.rejects(stalled.result(session,reference),failure);
  assert.equal(signal.aborted,true);
});
