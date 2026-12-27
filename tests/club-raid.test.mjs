import test from 'node:test';
import assert from 'node:assert/strict';
import {practiceFight,practiceMove,validRaid,honours} from '../club-raid.mjs';
import {cloudTransport} from '../cloud-save.mjs';

test('Practice lets a Seeker learn all three phases without touching a live turn',()=>{
  let s=practiceFight();
  assert.equal(practiceMove(s,'surge'),s);
  const live={...s,practice:false};
  assert.equal(practiceMove(live,'aqua'),live);
  for(const move of ['aqua','ward','surge','earth','frost','surge'])s=practiceMove(s,move);
  assert.deepEqual([s.hp,s.phase,s.me.damage,s.me.support],[0,3,18000,1]);
  assert.equal(practiceMove(s,'frost'),s);
  const t=practiceMove(practiceMove(practiceFight(),'rally'),'aqua');
  assert.deepEqual([t.rally,t.me.health,t.me.damage],[2,84,5300]);
  const full=practiceMove(practiceMove(practiceFight(),'ward'),'ward');
  assert.equal(practiceMove(full,'ward'),full);
  const exhausted=['rally','ward','rally','ward','frost','ward'].reduce(practiceMove,practiceFight());
  assert.equal(exhausted.me.attempt,10);
  assert.equal(practiceMove(exhausted,'surge'),exhausted);
});
test('Raid honours recognise support as well as damage and require actual participation',()=>{
  const earned=(m,won)=>honours(m,won).filter(r=>r[3]).map(r=>r[1]);
  assert.deepEqual(earned({step:0,damage:0,support:0},true),[]);
  assert.deepEqual(earned({step:6,damage:0,support:6},true),['First signal','Lifeline','Flamebreaker']);
  assert.deepEqual(earned({step:6,damage:20000,support:0},false),['First signal','Vanguard']);
  for(const x of [null,{},practiceFight(),{me:{step:1}}])assert.equal(validRaid(x),false);
});
test('Raid transport binds the current account and sends only an action with its event and personal turn',async()=>{
  let current='alice';
  const sent=[];
  const client={auth:{async getSession(){return {data:{session:{access_token:'token',user:{id:current}}}}}}};
  const cloud=cloudTransport(client,token=>({rpc(name,args){sent.push({name,args,token});return {data:'read'}}}));
  const event={action:'move',event:'2026-12-25',step:12,move:'aqua',hp:0,damage:1e6,club:'other'};
  await cloud.clubRaid('alice','hall',event);
  assert.deepEqual(sent,[{name:'scanborn_club_raid',token:'token',args:{p_expected:'alice',p_club:'hall',
    p_action:'move',p_event:'2026-12-25',p_step:12,p_move:'aqua'}}]);
  current='bob';
  await assert.rejects(cloud.clubRaid('alice','hall',event),{code:'42501'});
  assert.equal(sent.length,1);
});
