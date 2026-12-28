'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const source=['maps','reef','checkpoint','play'].map(f=>fs.readFileSync(__dirname+'/../chart/reef/'+f+'.js','utf8')).join('\n');

// Supply the same session as the chart. Leave the browser layout to the
// cross-device suite, but run the actual game, checkpoint and exit handlers.
function journey(page,{practice=false,won=[]}={}){
 const calls=[],slot={page,practice,won,seed:12345,perfect:[],
  ready(){},update(raw){assert.ok(raw.length<=4096);slot.saved=raw},
  finish(flag){calls.push(['finish',flag])},back(){calls.push(['back'])},
  setTargets(value){slot.targets=value},flag(id){calls.push(['flag',id])}};
 const reload=()=>{
  const nodes=new Map();
  const node=()=>({dataset:{},classList:{toggle(){}},setAttribute(){},removeAttribute(){},
   querySelectorAll:()=>[],querySelector:()=>null,showModal(){this.open=true},close(){this.open=false}});
  const document={body:node(),addEventListener(){},querySelector:()=>null,getElementById(id){
   if(!nodes.has(id))nodes.set(id,node());
   return nodes.get(id)
  }};
  return vm.runInNewContext(source+`
   ({move,undo,reset,exit,assist,openGame,
    get d(){return current},used:()=>reefCount(page,current),
    get visible(){return targets},
    choose:k=>$('pop').onclick({target:{closest:()=>({dataset:{k},getAttribute:()=>null})}}),
    step:()=>move(guidance(page,current.c,current.s).k),
    solve(){for(let i=0;i<40&&!current.won;i++)this.step()}
   })`,{document,window:{frameElement:{reefSession:slot},scrollTo(){}}})
 };
 return {reload,slot,calls}
}

test('all seven story sessions resume and only a verified solution can finish them once',()=>{
 for(let i=0;i<7;i++){
  const {slot,calls,reload}=journey(i);
  let game=reload();
  game.openGame((i+1)%7);game.reset(true);
  assert.equal(game.d.seed,slot.seed);
  const start=JSON.stringify(game.d.s);
  game.step();
  const moved=JSON.stringify(game.d.s);
  assert.notEqual(moved,start);
  game.exit();
  assert.deepEqual(calls,[['back']]);
  game=reload();
  assert.equal(JSON.stringify(game.d.s),moved);
  game.undo();assert.equal(JSON.stringify(game.d.s),start);
  game.solve();assert.equal(game.d.won,true);assert.equal(game.used(),game.d.target);
  game=reload();assert.equal(game.d.perfect,true);
  game.reset(false);game.step();
  game=reload();game.exit();game.exit();
  assert.deepEqual(calls,[['back'],['finish',true]]);
 }
});

test('turning targets off persists and never prevents an assisted or over-target clear',()=>{
 for(const play of ['auto','step','extra']){
  const {calls,reload}=journey(1);
  let game=reload();game.choose('toggleTargets');game=reload();
  assert.equal(game.visible,false);
  if(play==='auto')game.assist();
  if(play==='step')game.choose('step');
  if(play==='extra'){game.move('cell0');game.move('cell0')}
  game.solve();game=reload();game.exit();
  assert.equal(game.d.best,play==='extra'?game.d.target+2:null);
  assert.deepEqual(calls,[['finish',false]])
 }
});

test('practice can improve a cleared puzzle but cannot advance or checkpoint a quest',()=>{
 for(const won of [[],[3]]){
  const {reload,calls,slot}=journey(0,{practice:true,won});
  const game=reload();game.openGame(3);game.solve();game.reset(true);game.solve();game.exit();
  assert.deepEqual(calls,won.length?[['flag',3],['back']]:[['back']]);
  assert.equal(slot.saved,undefined)
 }
});

test('a wrong dig counts across reloads, a selection does not, and retry can earn the flag',()=>{
 const {reload,calls}=journey(6);
 let g=reload();
 const {target,pins}=g.d.c;
 const miss=Array.from({length:25},(_,i)=>i).find(i=>i!==target&&!pins.includes(i));
 g.move('cell'+miss);assert.equal(g.used(),0);
 g.move('dig');g=reload();g.solve();assert.equal(g.used(),2);assert.equal(g.d.perfect,false);
 g.reset(false);g.solve();g.exit();assert.deepEqual(calls,[['finish',true]])
});

test('stale, malformed or mismatched saves never grant a puzzle clear',()=>{
 const {slot,reload}=journey(4);
 reload().solve();
 const saved=JSON.parse(slot.saved);
 for(const raw of ['{','{}',JSON.stringify({...saved,id:3}),JSON.stringify({...saved,seed:12346}),
   JSON.stringify({...saved,run:{...saved.run,moves:'z'},won:true}),slot.saved.padEnd(4097)]){
  slot.saved=raw;
  const g=reload();
  assert.equal(g.d.medal,false);assert.equal(g.d.perfect,false);assert.equal(g.used(),0)
 }
});

test('long attempts retain the original score, position and recent undo actions',()=>{
 const {reload}=journey(1);
 let g=reload();
 for(let i=0;i<1802;i++)g.move('cell0');
 const position=g.d.s.mask;
 g=reload();
 assert.equal(g.d.s.mask,position);assert.equal(g.used(),1802);
 g.undo();assert.equal(g.used(),1801);
 g.solve();assert.equal(g.d.perfect,false)
});
