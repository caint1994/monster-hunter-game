import test from 'node:test';
import assert from 'node:assert/strict';
import {validCup,fixture,roundName} from '../club-cup.mjs';
import {cloudTransport} from '../cloud-save.mjs';

test('Cup transport binds the account and never submits scores or a client build',async()=>{
  const sent=[];
  let id='a';
  const client={auth:{async getSession(){return {data:{session:{access_token:'auth',user:{id}}}}}}};
  const cloud=cloudTransport(client,token=>({rpc(name,args){sent.push([name,args,token]);return {data:'ok'}}}));
  for(const [action,payload] of Object.entries({read:{},roster:{},enter:{week:'2026-12-28',ids:['myChoice']},
    challenge:{week:'2026-12-28',opponent:'other',ranked:true,round:1},
    move:{week:'2026-12-28',id:'battle',seq:2,move:'physical'}})){
    await cloud.clubCup('a','club',{action,...payload,winner:'a',team:[],reward:99});
    assert.deepEqual(sent.pop(),['scanborn_club_cup',{p_expected:'a',p_club:'club',p_action:action,p_arg:payload},'auth']);
  }
  id='b';
  await assert.rejects(cloud.clubCup('a','club',{action:'read'}),{code:'42501'});
  assert.equal(sent.length,0);
});

test('The draw offers a single battle and honours byes, hidden players and either seat',()=>{
  const a={id:'one',you:true},b={id:'two',you:false};
  const state={status:'active',round:2,players:[a,b],bracket:[{round:1,a:a.id,b:'old'},{round:2,a:b.id,b:a.id}]};
  assert.equal(fixture(state).opponent,b);
  assert.equal(fixture(state).playable,true);
  for(const mod of [{bye:true},{done:true},{bResult:'Defeat'},{a:null},{a:'unavailable'}]){
    assert.equal(fixture({...state,bracket:[{...state.bracket[1],...mod}]}).playable,false);
  }
  assert.deepEqual([1,2,3,4,5].map(r=>roundName(r,5)),['Round of 32','Round of 16','Quarter-finals','Semi-finals','Final']);
  for(const x of [null,{},state,{week:'2026-12-28',format:'open',players:[]}]){
    assert.equal(validCup(x),false);
  }
});
