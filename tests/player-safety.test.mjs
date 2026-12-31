import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reportOptions,sendSafetyReport} from '../player-safety.mjs';
import {cloudTransport} from '../cloud-save.mjs';
const A='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',B='bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb',C='cccccccc-cccc-4ccc-cccc-cccccccccccc';
const source=[{kind:'club',id:B,name:'<img src=x onerror=alert(1)>'},{kind:'battle',id:C,name:'Seeker',mode:'casual',channel:'online',time:'2026-12-24T00:00:00Z'}];
test('only explicitly reviewed server contexts and categories can be sent',async()=>{
 const options=reportOptions(source);let calls=[];
 const transport={submitSafetyReport:async(...args)=>{calls.push(args);return A}};
 const input={transport,userId:A,options,key:options[0].key,category:'inappropriate_name',confirmed:true};
 assert.match(options[0].label,/<img/); // displayed using Option text, never HTML
 for(const extra of [{confirmed:false},{category:'private note'},{key:'club:'+A},{userId:'invalid'}])await assert.rejects(sendSafetyReport({...input,...extra}));
 assert.equal(calls.length,0);
 assert.equal(await sendSafetyReport(input),A);
 assert.deepEqual(calls,[[A,{kind:'club',context:B,category:'inappropriate_name'}]]);
 await assert.rejects(sendSafetyReport({...input,transport:{submitSafetyReport:async()=>null}}));
});
test('reject malformed, duplicate, excessive or unknown contexts',()=>{
 for(const bad of [null,[{}],Array(22).fill(source[0]),[source[0],source[0]],[{...source[1],mode:'unknown'}],[{...source[0],id:'arbitrary'}]])assert.throws(()=>reportOptions(bad));
});
test('safety transport pins the verified account token; no saves and no anonymous access',async()=>{
 const calls=[]; const client={auth:{getSession:async()=>({data:{session:{access_token:'synthetic-token'}}}),getUser:async token=>({data:{user:{id:A,email_confirmed_at:'yes'}},error:null})}};
 const transport=cloudTransport(client,token=>({rpc:async(name,args)=>{calls.push({token,name,args});return {data:name==='scanborn_safety_contexts'?source:B}}}));
 await assert.rejects(transport.safetyContexts(B));
 await assert.rejects(transport.submitSafetyReport(B,{kind:'club',context:C,category:'unsafe_behaviour'}));
 assert.deepEqual(calls,[]);
 assert.deepEqual(await transport.safetyContexts(A),source);
 assert.equal(await transport.submitSafetyReport(A,{kind:'club',context:B,category:'unsafe_behaviour'}),B);
 assert.deepEqual(calls,[{token:'synthetic-token',name:'scanborn_safety_contexts',args:undefined},{token:'synthetic-token',name:'scanborn_safety_report',args:{p_kind:'club',p_context:B,p_category:'unsafe_behaviour'}}]);
});
test('page selects safe text, explicit submission and private fallback; no native form submission fields',()=>{
 const page=readFileSync(new URL('../player-safety.html',import.meta.url),'utf8');
 const js=readFileSync(new URL('../player-safety-page.mjs',import.meta.url),'utf8');
 assert.match(page,/<form id="safetyForm" class="report-form" hidden>/);
 assert.doesNotMatch(page,/<(?:input|textarea|select)\b[^>]*\bname=/i);
 assert.match(page,/mailto:scanbornmonsters@gmail\.com/);
 assert.match(js,/new Option\(row.label,row.key\)/);
 assert.doesNotMatch(js,/innerHTML|localStorage|sessionStorage|setInterval|sendBeacon/);
 assert.match(js,/event.preventDefault\(\)/);
 assert.match(js,/form.hidden=true/);
});

test('Community shows a safety notice before opening the Scanborn Discord invite',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const community=html.match(/<section [^>]*aria-labelledby="menuCommunity"[^>]*>([\s\S]*?)<\/section>/)?.[1];
 const notice=community?.match(/<details class="discord-invite">([\s\S]*?)<\/details>/)?.[1];
 assert.ok(notice,'Discord invitation starts collapsed inside Community');
 assert.match(notice,/<summary>[\s\S]*?Discord[\s\S]*?<\/summary>[\s\S]*?at least 13[\s\S]*?private[\s\S]*?<a /);
 const link=notice.match(/<a [^>]+>/)?.[0];
 assert.equal(link.match(/\shref="([^"]+)"/)?.[1],'https://discord.gg/Hby3d3ftb5');
 assert.match(link,/target="_blank"/);
 assert.match(link,/rel="noopener noreferrer"/);
 assert.match(link,/referrerpolicy="no-referrer"/);
 assert.doesNotMatch(notice,/<(?:iframe|script|img|form)\b|\bon\w+=|\bping=/i);
});
