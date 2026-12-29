import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
// Include the native result and progression checks in the Live Arena CI run.
import './progression-hooks.test.cjs';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const source=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function renderArenaMatch'));
assert.ok(source);
function harness(){
 const elements=new Map(),calls=[];
 const make=()=>({disabled:false,hidden:false,value:'',textContent:'',children:[],options:[],listeners:{},
  addEventListener(type,listener){this.listeners[type]=listener;},replaceChildren(...children){this.children=[...children];this.options=[...children];this.value=children[0]?.value||'';},
  style:{setProperty(name,value){this[name]=value;}},
  append(...children){this.children.push(...children);},add(option){this.options.push(option);},showModal(){this.open=true;}});
 const moves=['Quick Strike','Guard','Elemental Strike'].map(move=>({...make(),dataset:{arenaMove:move}}));
 const mock={user:{id:'a',email_confirmed_at:'2026-12-11'},response:{mode:'casual',rating:1000,leaders:[],match:null},save:{payload:{data:{monsterCollection:JSON.stringify([{barcode:'a',familyId:'fire',name:'Emberfang',level:15},{barcode:'b',familyId:'electric',name:'Stormvex',level:83},{barcode:'c',familyId:'water',reserved:true},{barcode:'d',familyId:'water',donated:true},{barcode:'e',familyId:'water'}]),monsterDiscoveryExpansion:JSON.stringify({expedition:{barcode:'e'}})}}}};
 const client={auth:{getUser:async()=>({data:{user:mock.user},error:null})},rpc:async(name,args)=>{calls.push({name,args});if(mock.failure)throw mock.failure;return {data:mock.response,error:null};}};
 const context=vm.createContext({document:{addEventListener(){},getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)},querySelectorAll(){return moves},createElement:make},
  setInterval(){},setTimeout(){},Date,Math,Number,Option:function(text,value){return{textContent:text,value};},confirm:()=>true,mockConnection:{client,transport:{read:async()=>mock.save}}});
 vm.runInContext(source,context);vm.runInContext('arenaConnection=mockConnection',context);
 return {elements,moves,calls,mock,run:s=>vm.runInContext(s,context),get:id=>elements.get(id)};
}
const active={id:'room',mode:'competitive',channel:'online',phase:'active',turn:1,hp:100,maxHp:200,enemyHp:80,enemyMaxHp:160,team:[{name:'Emberfang',hp:100,maxHp:200},{name:'Stormvex',hp:150,maxHp:150}],enemyTeam:[],active:0};
test('Founders standings refresh from the server on return to the competitive lobby',()=>{
 const h=harness();
 const before={tier:'Gold',rating:1189,rank:12}, after={tier:'Platinum',rating:1201,rank:9};
 const season={mode:'competitive',rankingEnabled:true,season:'Founders',standing:before,match:null};
 const render=changes=>h.run('renderArenaResponse('+JSON.stringify({...season,...changes})+')');
 render({});
 assert.equal(h.get('foundersSummary').hidden,false);
 assert.equal(h.get('arenaLeaderboard').hidden,false);
 assert.equal(h.get('foundersPosition').textContent,'Global #12');
 assert.equal(h.get('foundersRating').textContent,'1,189');

 const match={...active,ranked:true,season:'Founders'};
 const done={...match,phase:'done',result:'Victory',...after,ratingDelta:12};
 for(const snapshot of [match,done,done]){
  render({standing:after,match:snapshot});
  assert.equal(h.get('foundersPosition').textContent,'Global #12');
  assert.equal(h.get('foundersRating').textContent,'1,189');
 }
 render({standing:after});
 assert.equal(h.get('foundersPosition').textContent,'Global #9');
 assert.equal(h.get('foundersRating').textContent,'1,201');
 assert.equal(h.get('foundersTier').textContent,'Platinum');
 assert.equal(h.get('foundersProgress').textContent,'199 to Diamond');
 const tierCount=h.get('foundersTiers').children.length;
 assert.equal(tierCount,16); // Eight tier names and their rating thresholds.
 render({standing:after});
 assert.equal(h.get('foundersTiers').children.length,tierCount);

 for(const changes of [{mode:'casual'},{rankingEnabled:false}]){
  render(changes);
  assert.ok(h.get('foundersSummary').hidden);
  assert.ok(h.get('arenaLeaderboard').hidden);
 }
});
test('opening automatically loads eligible owned monsters and enables invitation',async()=>{const h=harness();assert.ok(h.get('arenaFriend').disabled);await h.run("run('open')");assert.equal(h.get('arenaMonster').value,'a');assert.equal(h.get('arenaMonster').options.length,3);assert.match(h.get('arenaMonster').options[1].textContent,/Lv. 50/);assert.equal(h.get('arenaFriend').disabled,false);assert.equal(h.calls[0].name,'seeker_squad_arena')});
test('competitive shows actual levels and duplicate team members are disabled',async()=>{const h=harness();await h.run("run('open')");h.run("arenaMode='competitive';renderArenaMode();renderCollection();arenaControls()");assert.match(h.get('arenaMonster').options[1].textContent,/Lv. 15/);h.get('arenaMonster2').value='a';h.run('arenaControls()');assert.ok(h.get('arenaFriend').disabled);h.get('arenaMonster2').value='b';h.run('arenaControls()');assert.equal(h.get('arenaFriend').disabled,false)});
for(const mode of ['casual','competitive'])for(const action of ['friend','join','online'])test(mode+' '+action+' sends mode and owned team only',async()=>{const h=harness();h.mock.response.mode=mode;await h.run("run('open')");h.get('arenaMonster2').value='b';h.get('arenaCode').value='ABCDEF123456';await h.run("run('"+action+"')");const {name,args}=h.calls.at(-1);assert.equal(name,'seeker_squad_arena');assert.equal(args.p_action,action);assert.equal(args.p_arg.mode,mode);assert.deepEqual([...args.p_arg.team],['a','b']);assert.equal(args.p_arg.stats,undefined);assert.equal(args.p_arg.level,undefined)});
test('invitation code is visible and setup hidden while waiting',()=>{const h=harness();h.run("renderArenaMatch({id:'r',phase:'waiting',mode:'casual',channel:'friend',code:'ABCDEF123456'})");assert.equal(h.get('arenaInviteCode').value,'ABCDEF123456');assert.equal(h.get('arenaInvitePanel').hidden,false);assert.equal(h.get('arenaLobbySetup').hidden,true);assert.ok(h.get('arenaRanked').disabled)});
test('active battle displays server HP and healthy reserves; locked turn blocks actions',()=>{const h=harness();h.run('renderArenaMatch('+JSON.stringify(active)+')');assert.equal(h.get('arenaOwnHP').max,200);assert.equal(h.get('arenaEnemyHP').value,80);assert.equal(h.get('arenaSwitches').children[0].textContent,'Switch to Stormvex');assert.ok(h.moves.every(m=>!m.disabled));h.run('renderArenaMatch('+JSON.stringify({...active,locked:true})+')');assert.ok(h.moves.every(m=>m.disabled));assert.ok(h.get('arenaSwitches').children.every(m=>m.disabled))});
test('switch and cancellation send server turn and phase',async()=>{const h=harness();h.run('renderArenaMatch('+JSON.stringify(active)+')');await h.run("run('move','Switch:1')");assert.equal(h.calls[0].args.p_arg.turn,1);assert.equal(h.calls[0].args.p_arg.move,'Switch:1');h.run("renderArenaMatch({id:'r',phase:'waiting',mode:'casual',channel:'friend'})");await h.run("run('exit')");assert.equal(h.calls.at(-1).args.p_arg.phase,'waiting')});
test('verified-account failure clears collection and explains next action',async()=>{const h=harness();await h.run("run('open')");h.mock.user=null;await h.run("run('open')");assert.ok(h.get('arenaFriend').disabled);assert.match(h.get('arenaOnlineStatus').textContent,/verified/);});
test('connection recovery retains the server lock and blocks replay',async()=>{const h=harness();h.run('renderArenaMatch('+JSON.stringify(active)+')');h.mock.failure=Error('offline');await h.run("run('read')");assert.ok(h.moves.every(m=>m.disabled));await h.run("run('move','Guard')");assert.equal(h.calls.length,1);h.mock.failure=null;h.mock.response={mode:'competitive',match:{...active,locked:true}};await h.run("run('read')");assert.ok(h.moves.every(m=>m.disabled));assert.equal(h.get('arenaExit').disabled,false)});
test('explicit account resume guard stays in place',()=>assert.match(source,/entry\.get\('account'\)==='1'&&entry\.get\('guest'\)!=='1'&&entry\.get\('test'\)!=='1'/));
test('account switch never sends the previous match move or an unsupported open RPC',async()=>{const h=harness();await h.run("run('open')");h.run('renderArenaMatch('+JSON.stringify(active)+')');h.mock.user.id='b';await h.run("run('move','Quick Strike')");const call=h.calls.at(-1);assert.equal(call.args.p_action,'read');assert.equal(call.args.p_arg.id,undefined);assert.equal(h.get('arenaMatch').hidden,true)});
