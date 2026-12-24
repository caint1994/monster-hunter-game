import {createWildBattleVisuals} from '../wild-battle-visuals.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';

function setup(reduce=false){
 const calls=[],timers=[],nodes={};
 const node=()=>({isConnected:true,style:{},dataset:{},classList:{add(){},remove(){}},append(n){n.parentNode=this},replaceChildren(){},insertBefore(){},querySelector(){return true;},getClientRects(){return [1]}});
 const stage=node(),panel=node();stage.parentNode=node();
 const doc={getElementById:id=>nodes[id]??={...node(),closest:()=>stage},createElement:node};
 const win={matchMedia:()=>({matches:reduce}),setTimeout:(fn,ms)=>timers.push({fn,ms})};
 const presentation=createWildBattleVisuals({document:doc,win,revealResult:n=>calls.push(n),types:()=>['fire'],artwork:node});
 const state={playerCombat:{name:'P'},enemyCombat:{name:'E'}};
 const view={encounter:{id:'game'},battle:{status:'active',state}};
 const draw=()=>{presentation.render(panel,view);presentation.finish(view,panel)};
 const result=(paid=false)=>{const n=node();n.querySelector=()=>paid;panel.querySelector=()=>n;return n};
 return {timers,calls,stage,view,draw,panel,doc,presentation,result};
}
test('no reveal until original pose window completes and only current receipt is used',()=>{
 const {calls,timers,stage,view,draw,result}=setup();draw();assert.equal(calls.length,0);
 view.battle.status='won';result();draw();
 view.receipt={outcome:'won'};const fresh=result(true);draw();
 assert.equal(calls.length,0);assert.equal(timers.length,1);assert.equal(timers[0].ms,3600);assert.equal(stage.dataset.wildFinalMotion,"true");
 timers[0].fn();assert.equal(calls.length,1);assert.equal(calls[0],fresh);assert.equal(stage.dataset.wildFinalMotion,undefined);
 result(true);draw();assert.equal(calls.length,1);
});
test('motion reduced settles immediately, receipt after pending settlement',()=>{
 const {calls,timers,view,draw,result}=setup(true);draw();view.battle.status='lost';result();draw();
 assert.equal(calls.length,1);assert.equal(timers.length,0);view.receipt={outcome:'lost'};result(true);draw();draw();assert.equal(calls.length,2);
});
test('historical receipt and detached receipt require no new timers',()=>{
 for(const attached of [true,false]){
  const {calls,timers,view,draw,result,presentation,panel}=setup();
  view.receipt={outcome:'won'};view.battle.status='won';result(true);
  if(attached)draw();else{view.battle=null;presentation.finish(view,panel)}
  assert.equal(timers.length,0);assert.equal(calls.length,1);
 }
});
test('stale or hidden controls do not draw attention',()=>{
 for(const stale of [a=>a.panel.hidden=true,a=>a.panel.isConnected=false,a=>a.doc.hidden=true,a=>a.presentation.restore(),a=>a.view.encounter.id='other']){
  const a=setup();a.draw();a.view.battle.status='won';a.result();a.draw();stale(a);
  if(a.view.encounter.id==='other'){a.view.battle.status='active';a.draw()}
  a.timers[0].fn();assert.equal(a.calls.length,0);
 }
});
