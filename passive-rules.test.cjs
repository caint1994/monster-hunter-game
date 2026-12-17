const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const s=fs.readFileSync('script.js','utf8');
function slice(a,b){return s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));}
const src=slice('  const passiveRules=','  function passiveOptions(')+slice('  function activePassive(','  function passiveLabel(')+slice('  function statPassive(','  function individualityPanel(')+slice('  const moveConditions=','  function conditionTurn(')+slice('  function shiftStage(','  function battleSpeed(');
let events=[], ctx=vm.createContext({window:{ScanbornBattleFX:{event:(...a)=>events.push(a)}},Math:Object.create(Math),monsterPersonality:()=>null});
ctx.Math.random=()=>0;
vm.runInContext(src+ '\nfunction monsterPassive(m){let id=m.id;return id?{id,name:passiveRules[id][0],stat:passiveRules[id][2],factor:passiveRules[id][3],condition:passiveRules[id][4]}:null;}\nlet currentBattle;function set(b){currentBattle=b;} ',ctx);
const F=(n,...a)=>ctx[n](...a);
let b={player:{name:'A'},enemy:{name:'B'},playerHP:100,enemyHP:100,playerMaxHP:100,enemyMaxHP:100,turn:1};F('set',b);
function hits(id,side,typed,elemental,hp,expected=true){
 b.player.id=b.enemy.id=null;b[side].id=id;b[side+'HP']=hp;events=[];
 F('soloDamageFactor',b.player,b.enemy,typed,elemental,b);
 assert.equal(events.length,0,'AI projection '+id);
 F('damagePassiveVisuals',b,b.player,b.enemy,typed,elemental);
 assert.equal(events.some(e=>e[0]===side&&e[1]==='passive-'+id),expected,id);
 b[side+'HP']=100;
}
for(const [id,side,typed,el,hp] of [['fang','player',false,true,100],['shell','enemy',false,true,100],['pulse','player',true,true,100],['surge','player',true,true,100],['veil','enemy',true,true,100],['tide','player',true,true,49],['steady','enemy',false,true,49],['blaze','player',false,true,29],['fortress','enemy',false,true,100]])hits(id,side,typed,el,hp);
hits('tide','player',true,true,50,false);hits('steady','enemy',false,true,50,false);hits('blaze','player',true,true,30,false);hits('blaze','player',false,false,29,false);hits('fortress','enemy',true,true,100,false);
b.player.id='charge';b.playerHP=100;assert.equal(F('statPassive',b.player,'speed',b).id,'charge');b.playerHP=99;assert.equal(F('statPassive',b.player,'speed',b),null);b.player.id='fleet';assert.equal(F('statPassive',b.player,'speed',b).id,'fleet');
b.enemy.id=null;b.player.id='fang';b.overload={target:b.player,until:3};events=[];F('damagePassiveVisuals',b,b.player,b.enemy,false,true);assert.equal(events.length,0);b.overload=null;
for(const id of ['phoenix','sturdy']){b.player.id=id;b.playerHP=100;b.savedByPassive=new Set();events=[];assert.equal(F('surviveHit',b,'player',99).damage,99);assert.equal(events.length,0);assert.equal(F('surviveHit',b,'player',100).damage,99);assert.equal(events[0][1],'passive-'+id);assert.equal(F('surviveHit',b,'player',100).damage,100);assert.equal(events.length,1);}
b.player.id='hunt';events=[];for(let i=0;i<4;i++)F('knockoutBonus',b.player);assert.equal(events.filter(e=>e[1]==='passive-hunt').length,3);
b.player.id='chill';F('entryPassive',b,'player');assert.equal(b.passiveEntryFX.size,1);b.passiveEntryFX.clear();F('entryPassive',b,'player');assert.equal(b.passiveEntryFX.size,0);
for(const [family,id] of [['ice','cold'],['wind','clear'],['cosmic','clear']]){b.player.familyId=family;b.enemy.id=id;b.enemyHP=100;events=[];assert.match(F('inflictMoveCondition','player',10),/blocked/);assert.equal(events[0][1],'passive-'+id);}
console.log('PASS: exact passive eligibility, stat and damage calculations silent during projections, HP thresholds, disruption, survival once, stage limit, entry once, immunity blocks.');
