import test from 'node:test';
import assert from 'node:assert/strict';
import {clubBlockOptions,requestClubBlocks} from '../club-blocking.mjs';
import {createHunterClubs} from '../hunter-clubs.mjs';

const u='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa', id='bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const now='2026-12-24T12:00:00Z';
test('club block choices are opaque, require explicit confirmation, and use the expected account',async()=>{
 const raw={choices:[{id,name:'Moon Raven',joinedAt:now}],blocked:[]};
 const opts=clubBlockOptions(raw);
 assert.equal(opts.choices[0].id,id);
 assert.throws(()=>clubBlockOptions({choices:[{id,name:'Moon Raven',joinedAt:'bad'}],blocked:[]}));
 const calls=[];
 const client={rpc:async(name,args)=>{calls.push([name,args]);return {data:{choices:[],blocked:[{id,joinedAt:now,blockedAt:now}]}}}};
 await assert.rejects(requestClubBlocks({client,userId:u,action:'block',id,options:opts}));
 await assert.rejects(requestClubBlocks({client,userId:u,action:'block',id:u,options:opts,confirmed:true}));
 const result=await requestClubBlocks({client,userId:u,action:'block',id,options:opts,confirmed:true});
 assert.deepEqual(calls,[['scanborn_club_blocks',{p_action:'block',p_context:id,p_expected:u}]]);
 assert.equal(result.blocked[0].id,id);
});
test('restricted/failed reads clear shared details and disable sharing, but member can leave',async()=>{
 const previousDocument=globalThis.document;
 const nodes=new Map();
 function element(){return {hidden:false,value:'',textContent:'',children:[],replaceChildren(...xs){this.children=xs},append(...xs){this.children.push(...xs)},addEventListener(){},setAttribute(){},focus(){},select(){}}}
 globalThis.document={createElement:element};
 const find=k=>{if(!nodes.has(k))nodes.set(k,element());return nodes.get(k)};
 find('clubActivityFilter').value='all';
 let leaveFails=false;
 let result={name:'Moon Club',inviteCode:'SECRET7',count:2,goal:10,endsAt:now,members:[{name:'Moon Raven',you:true,count:2}],activity:[{kind:'member_joined',actor:'Moon Raven',occurredAt:now}]};
 const calls=[],shared=[],memberships=[];
 const api=createHunterClubs({find,request:async action=>{calls.push(action);if(action==='leave'){if(leaveFails)throw Error('Membership change unconfirmed');return null;}if(result instanceof Error)throw result;return result},copy:async v=>shared.push(v),share:async v=>shared.push(v),pageUrl:'https://scanbornmonsters.com/',confirmLeave:()=>true,defaultName:()=> 'Seeker',onMembership:v=>memberships.push(v),onJoin(){}});
 try{
  await api.refresh();
  assert.equal(find('hunterClubCode').value,'SECRET7');assert.equal(find('hunterClubRoster').children.length,1);
  const original=result;
  leaveFails=true;find('hunterClubLeave').onclick();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(find('hunterClubDetails').hidden,true);assert.equal(find('hunterClubCode').value,'');assert.equal(find('hunterClubRestrictedLeave').hidden,false);
  leaveFails=false;result=original;await api.refresh();assert.equal(find('hunterClubCode').value,'SECRET7');
  result={restricted:true,member:true};await api.refresh();
  assert.equal(find('hunterClubCode').value,'');assert.equal(find('hunterClubName').textContent,'');assert.equal(find('hunterClubRoster').children.length,0);assert.equal(find('clubActivityList').children.length,0);assert.equal(find('hunterClubDetails').hidden,true);assert.equal(find('hunterClubRestrictedLeave').hidden,false);
  for(const id of ['hunterClubGoalText','hunterClubEnd','hunterClubRemaining','hunterClubPersonal','hunterClubSnapshot','clubActivityCount'])assert.equal(find(id).textContent,'',id);
  await find('hunterClubShare').onclick();await find('hunterClubCopy').onclick();assert.deepEqual(shared,[]);
  result=new Error('No details');await api.refresh();assert.equal(find('hunterClubRestrictedLeave').hidden,false);
  find('hunterClubRestrictedLeave').onclick();await new Promise(resolve=>setImmediate(resolve));assert.equal(calls.at(-1),'leave');assert.equal(find('hunterClubSetup').hidden,false);assert.equal(memberships.at(-1),false);
 }finally{globalThis.document=previousDocument}
});
