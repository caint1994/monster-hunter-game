import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {stripTypeScriptTypes} from 'node:module';
import vm from 'node:vm';

let handler, lastRpc;
const source = readFileSync(new URL('../supabase/functions/scanborn-wild-battle/index.ts', import.meta.url),'utf8');
vm.runInNewContext(stripTypeScriptTypes(source), {
  Deno: {serve(fn){handler = fn}, env:{get:()=> 'mock'}},
  Response, TextDecoder, console,
  fetch:async (url,options) => {
    if(url.endsWith('/auth/v1/user'))return Response.json({id:'aaaaaaaa-1111-4111-8111-111111111111', email_confirmed_at:'2026-12-01'});
    lastRpc={url,body:JSON.parse(options.body)};
    return Response.json({allowed:true});
  }
});
function request(origin,method='OPTIONS',auth=false,body={operation:'status'}) {
  const headers = new Headers();
  if (origin !== undefined) headers.set('Origin',origin);
  if (auth) headers.set('Authorization','Bearer mock');
  if (method === 'OPTIONS') headers.set('Access-Control-Request-Method','POST');
  return handler(new Request('https://example.invalid/',{method,headers,
    body:method==='POST'?JSON.stringify(body):undefined}));
}
test('Run sends only a verified account and an encounter ID to its own server function',async()=>{
  const origin='https://scanbornmonsters.com',encounterId='bbbbbbbb-1111-4111-8111-111111111111';
  const body={operation:'flee',encounterId};
  assert.equal((await request(origin,'POST',false,body)).status,401);
  for(const invalid of [{operation:'flee'},{...body,encounterId:'bad'},{...body,userId:encounterId},{...body,revision:2}])
    assert.equal((await request(origin,'POST',true,invalid)).status,400);
  assert.equal((await request(origin,'POST',true,body)).status,200);
  assert.deepEqual(lastRpc,{url:'mock/rest/v1/rpc/scanborn_flee_wild',body:{p_user:'aaaaaaaa-1111-4111-8111-111111111111',p_encounter:encounterId}});
  await request(origin,'POST',true);
  assert.match(lastRpc.url,/scanborn_wild_gateway$/);
});
for(const origin of ['https://scanbornmonsters.com','https://caint1994.github.io']){
  test('First Hunt status and authentication on '+origin,async()=>{
    const preflight=await request(origin);
    assert.equal(preflight.status,204);
    assert.match(preflight.headers.get('access-control-allow-methods'),/POST/);
    for(const header of ['authorization','apikey','content-type','x-client-info'])
      assert.ok(preflight.headers.get('access-control-allow-headers').split(/, */).includes(header));
    const unauth=await request(origin,'POST');
    assert.equal(unauth.status,401);
    const status=await request(origin,'POST',true);
    assert.equal(status.status,200);
    assert.equal((await status.json()).allowed,true);
    for(const response of [preflight,unauth,status]){
      assert.equal(response.headers.get('access-control-allow-origin'),origin);
      assert.equal(response.headers.get('vary'),'Origin');
    }
  });
}
for(const origin of ['null','http://scanbornmonsters.com','https://scanbornmonsters.com.example.invalid','https://scanbornmonsters.com:444','https://other.example.invalid']){
  test('Reject '+origin,async()=>{
    for(const method of ['OPTIONS','POST']){
      const res=await request(origin,method,true);
      assert.equal(res.status,403);
      assert.equal(res.headers.has('access-control-allow-origin'),false);
    }
  });
}
test('Requests without Origin still require authentication',async()=>{
  assert.equal((await request(undefined,'POST')).status,401);
});
