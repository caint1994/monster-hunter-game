'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../chart/ember');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const source=Array.from(html.matchAll(/<script src="([^?"]+)/g),m=>fs.readFileSync(path.join(dir,m[1]),'utf8')).join('\n');

// Run the scripts in the order declared by the real frame. Each reload
// receives only the same chart seed and whatever checkpoint the frame wrote.
function journey(page,options={}){
 const calls=[],slot={page,seed:12345,won:[],perfect:[],practice:false,...options,
  ready(){slot.readyCount=(slot.readyCount||0)+1},
  update(raw){assert.ok(!slot.practice);assert.ok(raw.length<=4096);slot.saved=raw},
  finish(flag){calls.push(['finish',flag])},back(){calls.push(['back'])},
  setTargets(v){slot.targets=v},flag(id){calls.push(['flag',id])}};
 function reload(){
  const elements=new Map();
  function node(){
   return {dataset:{},setAttribute(){},removeAttribute(){},focus(){},classList:{toggle(){},add(){}},
    querySelector:()=>null,addEventListener(name,fn){this['on'+name]=fn},
    showModal(){this.open=true},close(){this.open=false}}
  }
  const document={body:node(),addEventListener(){},getElementById(id){
   if(!elements.has(id))elements.set(id,node());
   return elements.get(id)
  }};
  const api=vm.runInNewContext(source+`
   ({by,here,solved,exit,undo,retry,openBoard,menu,
    get page(){return page}, get used(){return used(here())},
    get state(){return JSON.stringify(here().s)},
    click(k){by('board').onclick({target:{closest:()=>({dataset:{k}})}})},
    choose(k){by('content').onclick({target:{closest:()=>({dataset:{k}})}})},
    path(){return solution(page,here().c,here().s)},
    solve(){for(const k of this.path())this.click(k);return solved()}
   })`,{document,window:{frameElement:{emberSession:slot}}});
  assert.ok(slot.readyCount);
  assert.ok(fs.existsSync(path.resolve(dir,api.by('portrait').src)));
  return api
 }
 return {slot,calls,reload}
}

test('all Ember Line story boards restore moves, allow Undo and retain a Perfect solve across retries',()=>{
 for(let id=0;id<7;id++){
  const {slot,reload,calls}=journey(id);
  let g=reload();
  const start=g.state;
  g.openBoard((id+1)%7);g.retry(true);
  assert.equal(g.page,id);assert.equal(g.here().seed,slot.seed);
  g.by('hint').onclick();g.choose('light');assert.equal(g.used,0);
  g.click(g.path()[0]);
  const moved=g.state;assert.notEqual(moved,start);
  g.by('list').onclick();assert.deepEqual(calls,[['back']]);
  g=reload();assert.equal(g.state,moved);g.by('undo').onclick();assert.equal(g.state,start);
  assert.ok(g.solve());assert.equal(g.used,g.here().target);
  assert.match(g.by('content').innerHTML,/result perfect/);
  assert.doesNotMatch(g.by('content').innerHTML,/data-k="(shuffle|menu|go[0-6])"/);
  g=reload();assert.ok(g.here().perfect);g.choose('retry');
  g.choose('solve');g.choose('retry');g.click(g.path()[0]);
  g=reload();assert.ok(!g.solved());g.exit();g.exit();
  assert.deepEqual(calls,[['back'],['finish',true]])
 }
});

test('automatic moves block flags even after an Undo or reload but still finish each quest',()=>{
 for(let i=0;i<7;i++){
  const {slot,reload,calls}=journey(i);
  let g=reload();
  g.choose('toggle');assert.equal(slot.targets,false);
  g.choose('step');g.undo();g=reload();
  assert.ok(g.here().guided);
  assert.doesNotMatch(g.by('target').innerHTML,/Target/);
  g.solve();g=reload();assert.ok(g.solved());g.choose('return');
  assert.deepEqual(calls,[['finish',false]])
 }
});

test('practice can improve a cleared quest once without ever unlocking a story puzzle',()=>{
 for(const won of [[],[3]]){
  const {slot,reload,calls}=journey(0,{practice:true,won});
  const g=reload();
  assert.equal(g.by('pop').dataset.kind,'menu');
  g.choose('go3');g.choose('solve');assert.deepEqual(calls,[]);
  g.choose('retry');g.solve();
  const before=JSON.stringify(g.here().c);
  g.choose('shuffle');assert.notEqual(JSON.stringify(g.here().c),before);
  g.solve();g.choose('menu');g.choose('return');g.exit();
  assert.equal(slot.saved,undefined);
  assert.deepEqual(calls,won.length?[['flag',3],['back']]:[['back']])
 }
});

test('a brake mistake counts and only a shorter replay receives a flag',()=>{
 const {reload,calls}=journey(4);
 let g=reload();
 g.click(g.path()[1]);g=reload();g.solve();
 assert.equal(g.used,5);assert.equal(g.here().perfect,false);
 g.choose('retry');g.solve();g.choose('return');
 assert.deepEqual(calls,[['finish',true]])
});

test('stale or malformed replays cannot import wins, new boards or Perfect flags',()=>{
 const {reload,slot}=journey(2);
 reload().solve();
 const valid=JSON.parse(slot.saved);
 for(const raw of ['{','{}',slot.saved.padEnd(4097),JSON.stringify({...valid,id:6}),
   JSON.stringify({...valid,seed:0}),JSON.stringify({...valid,run:{...valid.run,moves:'o'},won:true}),
   JSON.stringify({...valid,run:{...valid.run,moves:valid.run.moves+'0'},perfect:true}),
   JSON.stringify({...valid,run:{...valid.run,extra:-1},prior:{won:true}})]){
  slot.saved=raw;
  const g=reload();
  assert.equal(g.used,0);assert.equal(g.here().won,false);assert.equal(g.here().perfect,false)
 }
});

test('long attempts keep the same position, move count and recent Undo history',()=>{
 const {reload}=journey(5);
 let g=reload();
 const k=g.path()[0],start=g.state;
 for(let i=0;i<1802;i++)g.click(k);
 g=reload();assert.equal(g.state,start);assert.equal(g.used,1802);
 g.undo();assert.equal(g.used,1801);
 g.solve();assert.ok(!g.here().perfect);
 g.choose('retry');g=reload();assert.ok(g.here().won);assert.ok(!g.here().perfect)
});

