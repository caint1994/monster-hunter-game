import test from 'node:test';
import assert from 'node:assert/strict';
import {validWar,warLead,attackOrder} from '../club-war.mjs';
import {cloudTransport} from '../cloud-save.mjs';

const team=[{level:50,name:'Tideclaw',elements:['water']}];
const club={division:'Bronze',points:0,size:2,stars:3,name:'Seaside'};
const squad={team,wins:1,attacks:2};
const state={
  home:club,away:{...club,name:'Vanguard A959C0',size:3},season:1,weekNo:1,
  week:'2026-12-28',day:'2026-12-30',now:'2026-12-30T12:45Z',drawAt:'2026-12-30T00:00Z',
  endsAt:'2027-01-04T00:00Z',seasonEnd:'2027-01-25T00:00Z',applied:false,locked:false,
  status:'active',used:2,members:[{...squad,you:true,name:'Seren',stars:3}],
  targets:[{...squad,id:'target',name:'Squad 02'}],roster:[],ladder:[],history:[],trophies:[],match:null
};
test('War Room verifies the response and limits available orders to registered members',()=>{
  assert.ok(validWar(state));
  for(const patch of [{home:null},{members:[null]},{match:{clubCup:true}},{weekNo:5},{used:-1},
    {targets:[{...state.targets[0],team:[{...team[0],level:90}]}]},{away:null}])
    assert.equal(validWar({...state,...patch}),false);
  assert.deepEqual(attackOrder(state,'target'),{action:'attack',opponent:'target',day:state.day,week:state.week,slot:3});
  assert.equal(attackOrder(state,'old-id'),null);
  for(const patch of [{locked:true},{members:[]},{status:'bye'},{used:3},{match:{phase:'active'}}])
    assert.equal(attackOrder({...state,...patch},'target'),null);
});
test('Weekly lead uses exact averages even when both scores display as 0.04',()=>{
  assert.equal(warLead(state),1);
  assert.equal(warLead({home:{stars:1,size:27},away:{stars:1,size:26}}),-1);
  assert.equal(warLead({home:{stars:9,size:6},away:{stars:3,size:2}}),0);
  assert.equal(warLead({home:club}),null);
});
test('The authenticated transport never submits points, private rival data or a client-side formation',async()=>{
  let id='a';
  const calls=[];
  const client={auth:{async getSession(){return {data:{session:{access_token:'bound',user:{id}}}}}}};
  const transport=cloudTransport(client,token=>({rpc(name,args){calls.push([token,name,args]);return {data:state}}}));
  const {week,day}=state;
  for(const [action,payload] of Object.entries({read:{},roster:{},enter:{week,ids:['tide']},
      attack:{week,day,slot:2,opponent:'rival'},move:{week,id:'match',seq:5,move:'physical'}})){
    await transport.clubWar('a','c',{action,...payload,stars:3,points:10,team,bonus:99,winner:'a'});
    assert.deepEqual(calls.pop(),['bound','scanborn_club_war',{p_expected:'a',p_club:'c',p_action:action,p_arg:payload}]);
  }
  id='b';
  await assert.rejects(transport.clubWar('a','c',{action:'read'}),{code:'42501'});
  assert.equal(calls.length,0);
});
