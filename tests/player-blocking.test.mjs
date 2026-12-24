import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {blockOptions,requestBlocks} from '../player-blocking.mjs';
const id='00000000-0000-4000-8000-000000000001',own='00000000-0000-4000-8000-000000000002',other='00000000-0000-4000-8000-000000000003';
const base={id,mode:'casual',channel:'friend',time:'2026-12-23T12:00:00Z'};
const response={choices:[{...base,phase:'active',name:'untrusted-name',uid:other}],blocked:[{...base,id:other,blockedAt:'2026-12-23T12:01:00Z'}]};
test('only labels and opaque IDs pass to controls; no unsafe names or user IDs',()=>{
 const output=blockOptions(response);
 assert.equal(output.choices[0].id,id);assert.match(output.choices[0].label,/Current battle · Casual friend/);
 assert.deepEqual(Object.keys(output.choices[0]).sort(),['id','label']);
 assert.ok(!JSON.stringify(output).includes('untrusted-name'));
 assert.match(output.blocked[0].label,/Blocked/);
});
test('invalid rows, duplicate IDs, invalid dates and oversized lists fail closed',()=>{
 for(const data of [null,{...response,choices:[{...base,phase:'waiting'}]},{...response,choices:[response.choices[0],response.choices[0]]},{...response,blocked:[{...base,blockedAt:'bad'}]},{...response,choices:Array(21).fill(response.choices[0])}])
   assert.throws(()=>blockOptions(data));
});
test('request requires explicit confirmation, own account and a server-selected context',async()=>{
 const calls=[],client={rpc:async(...args)=>{calls.push(args);return {data:response}}};
 const options=blockOptions(response);
 await assert.rejects(requestBlocks({client,userId:own,action:'block',id,options}));
 await assert.rejects(requestBlocks({client,userId:own,action:'block',id:other,options,confirmed:true}));
 await assert.rejects(requestBlocks({client,userId:own,action:'unblock',id,options,confirmed:true}));
 assert.equal(calls.length,0);
 await requestBlocks({client,userId:own,action:'block',id,options,confirmed:true});
 assert.deepEqual(calls[0],['scanborn_player_blocks',{p_action:'block',p_context:id,p_expected:own}]);
 await requestBlocks({client,userId:own,action:'unblock',id:other,options,confirmed:true});
 await assert.rejects(requestBlocks({client:{rpc:async()=>({error:Error('Unable to confirm')})},userId:own,action:'list'}));
});
test('page confirms both actions and accurately describes the combined block scope',()=>{
 const page=readFileSync(new URL('../player-blocking.html',import.meta.url),'utf8');
 assert.match(page,/id="blockConfirm" type="checkbox" required/);
 assert.match(page,/id="unblockConfirm" type="checkbox" required/);
 assert.match(page,/does not end a match already in progress/);
 assert.match(page,/prevents new shared club access and new developer gifts between the two accounts/);
 assert.match(page,/affect a saved collection, make a report, or remove an issued gift/);
 assert.match(page,/either member may leave without losing their personal progress/);
 assert.match(page,/href="club-blocking.html"/);
 assert.match(page,/These controls require the reviewed server protections to be available/);
 assert.doesNotMatch(page,/or restrict club and gifting interactions/);
 const safety=readFileSync(new URL('../player-safety.html',import.meta.url),'utf8');
 assert.match(safety,/href="player-blocking.html"/);
 assert.match(safety,/href="club-blocking.html"/);
});
