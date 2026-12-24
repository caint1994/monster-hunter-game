import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {familyAccessMessage,readFamilyAccess} from '../family-access.mjs';
const id='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa';
test('status never presents staged mode as a verified family safety policy',()=>{
 assert.match(familyAccessMessage({enforced:false,friend:true,online:true}),/not active yet/);
 assert.match(familyAccessMessage({enforced:true,friend:false,online:false}),/New Arena matches need review/);
 assert.match(familyAccessMessage({enforced:true,friend:true,online:false}),/reviewed contact pairs only.*Online matchmaking: not approved/);
 assert.match(familyAccessMessage({enforced:true,friend:false,online:true}),/Friend invitations: not approved.*reviewed tester access/);
 for(const x of [null,{}, {enforced:'false',friend:true,online:true},{enforced:true,friend:1,online:true}])assert.throws(()=>familyAccessMessage(x));
});
test('only the signed-in caller is requested and no permissions are written',async()=>{
 const calls=[],client={rpc:async(...args)=>{calls.push(args);return {data:{enforced:true,friend:false,online:false}}}};
 await assert.rejects(readFamilyAccess(client,'bad'));
 assert.equal(calls.length,0);await readFamilyAccess(client,id);
 assert.deepEqual(calls,[['scanborn_family_access',{p_expected:id}]]);
 await assert.rejects(readFamilyAccess({rpc:async()=>({error:Error('missing RPC')})},id));
});
test('families page has guest path and candid guidance; never requests a child data form',()=>{
 const page=readFileSync(new URL('../families.html',import.meta.url),'utf8');
 assert.match(page,/href="\.\/\?guest=1"/);
 assert.match(page,/Do not create an independent child account/);
 assert.match(page,/Email confirmation does not verify age or parental responsibility/);
 assert.match(page,/We are preparing restricted Arena access/);
 assert.match(page,/We are also preparing club access for reviewed members who have approved known relationships with every other current member/);
 assert.match(page,/When the family policy is active, new developer gifts are paused; previously issued gifts can still be claimed/);
 assert.match(page,/When the blocking protections are available/);
 assert.match(page,/Previously saved progress is not removed/);
 assert.match(page,/href="player-blocking.html"/);
 assert.match(page,/href="club-blocking.html"/);
 assert.doesNotMatch(page,/<(?:form|input|textarea|select)\b/i);
 for(const name of ['account.html','beta.html'])assert.match(readFileSync(new URL('../'+name,import.meta.url),'utf8'),/href="families.html"/);
});
