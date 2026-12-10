import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const source=[...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function renderArenaMatch'));
assert.ok(source,'Arena module exists');
test('arena module parses',()=>{new vm.Script(source,{importModuleDynamically:()=>{throw Error('network disabled')}})});
function harness(){
 const elements=new Map();
 const make=()=>({disabled:false,hidden:false,value:'',textContent:'',addEventListener(){},replaceChildren(){}});
 const moves=['Quick Strike','Guard','Elemental Strike'].map(move=>({...make(),dataset:{arenaMove:move}}));
 const context=vm.createContext({document:{getElementById(id){if(!elements.has(id))elements.set(id,make());return elements.get(id)},querySelectorAll(){return moves}},setInterval(){},Date,Math,Number});
 vm.runInContext(source,context);
 return {elements,moves,run:s=>vm.runInContext(s,context)};
}
test('admission requires monster selection',()=>{const h=harness();assert.equal(h.elements.get('arenaRanked').disabled,true);h.elements.get('arenaMonster').value='123';h.run('arenaControls()');assert.equal(h.elements.get('arenaRanked').disabled,false);assert.equal(h.elements.get('arenaFriend').disabled,false)});
test('active match enables moves and blocks admission',()=>{const h=harness();h.run("renderArenaMatch({phase:'active',hp:75,enemyHp:50,turn:1,deadline:new Date(Date.now()+90000).toISOString()})");assert.equal(h.elements.get('arenaOwnHP').value,75);assert.equal(h.elements.get('arenaEnemyHP').value,50);assert.ok(h.moves.every(m=>!m.disabled));assert.equal(h.elements.get('arenaFriend').disabled,true)});
test('locked and completed turns disable moves',()=>{const h=harness();h.run("renderArenaMatch({phase:'active',locked:true})");assert.ok(h.moves.every(m=>m.disabled));h.run("renderArenaMatch({phase:'done',result:'Victory'})");assert.ok(h.moves.every(m=>m.disabled));assert.equal(h.elements.get('arenaExit').textContent,'Dismiss result')});
test('clearing match hides combat and disables exit',()=>{const h=harness();h.run('renderArenaMatch(null)');assert.equal(h.elements.get('arenaMatch').hidden,true);assert.equal(h.elements.get('arenaExit').disabled,true)});
