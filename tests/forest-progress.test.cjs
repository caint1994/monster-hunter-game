'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../chart/forest');
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const source=Array.from(html.matchAll(/<script src="([^?"]+)/g),m=>fs.readFileSync(path.join(dir,m[1]),'utf8')).join('\n');

// Run the scripts in the order declared by the real frame. Each reload
// receives only the same chart seed and whatever checkpoint the frame wrote.
function journey(page,options={}){
 const calls=[],slot={page,seed:12345,won:[],standard:{won:[],perfect:[]},expert:{won:[],perfect:[]},practice:false,...options,
  ready(){slot.readyCount=(slot.readyCount||0)+1},
  update(raw){assert.ok(!slot.practice);assert.ok(raw.length<=4096);slot.saved=raw},
  finish(flag){calls.push(['finish',{...flag}])},back(){calls.push(['back'])},
  setTargets(v){slot.targets=v},credit(...args){calls.push(['credit',...args])}};
 function reload(){
  const elements=new Map();
  function node(){
   return {getContext(){return null},dataset:{},setAttribute(){},removeAttribute(){},focus(){},classList:{toggle(){},add(){}},
    querySelector:()=>null,addEventListener(name,fn){this['on'+name]=fn},
    showModal(){this.open=true},close(){this.open=false}}
  }
  const document={body:node(),addEventListener(){},getElementById(id){
   if(!elements.has(id))elements.set(id,node());
   return elements.get(id)
  }};
  const api=vm.runInNewContext(source+`
   ({by,here,solved,exit,undo,retry,openBoard,menu,
    get mode(){return mode},get page(){return page}, get used(){return used(here())},
    get state(){return JSON.stringify(here().s)},
    click(k){by('board').onclick({target:{closest:()=>({dataset:{k}})}})},
    choose(k){by('content').onclick({target:{closest:()=>({dataset:{k}})}})},
    path(){return game().solve(here().c,here().s)},
    solve(){for(const k of this.path())this.click(k);return solved()}
   })`,{document,window:{frameElement:{forestSession:slot}}});
  assert.ok(slot.readyCount);
  assert.ok(fs.existsSync(path.resolve(dir,api.by('portrait').src)));
  return api
 }
 return {slot,calls,reload}
}

test('each story interaction resumes both boards, allows Undo and credits each mode once',()=>{
 for(let i=0;i<7;i++){
  const {slot,calls,reload}=journey(i);
  let g=reload();
  assert.equal(g.mode,'standard');
  g.openBoard((i+1)%7);g.retry(true);
  assert.equal(g.page,i);assert.equal(g.here().seed,slot.seed);
  const start=g.state;
  g.by('hint').onclick();g.choose('light');g.click(g.path()[0]);
  const standard=g.state;
  g.by('expert').onclick();g.click(g.path()[0]);
  const expert=g.state;
  g.by('list').onclick();
  assert.deepEqual(calls,[['back']]);
  g=reload();assert.equal(g.mode,'expert');assert.equal(g.state,expert);
  g.by('standard').onclick();assert.equal(g.state,standard);g.undo();assert.equal(g.state,start);
  assert.ok(g.solve());assert.equal(g.used,g.here().target);
  assert.match(g.by('content').innerHTML,/result perfect/);
  assert.doesNotMatch(g.by('content').innerHTML,/data-k="(shuffle|menu|go[0-6])"/);
  g.choose('retry');g.choose('solve');g.choose('retry');g=reload();
  assert.ok(g.here().perfect);assert.equal(g.used,0);
  g.choose('expert');assert.equal(g.state,expert);assert.ok(!g.here().won);
  assert.ok(g.solve());assert.ok(g.here().perfect);
  g=reload();g.choose('return');g.exit();
  assert.deepEqual(calls,[['back'],['finish',{standard:true,expert:true}]])
 }
});

test('guided moves follow their own difficulty across Undo, mode changes and reloads',()=>{
 for(let i=0;i<7;i++){
  const {slot,calls,reload}=journey(i);
  let g=reload();
  g.choose('expert');g.choose('toggle');assert.equal(slot.targets,false);
  g.choose('step');g.undo();g.choose('standard');assert.ok(!g.here().guided);
  g.choose('expert');g=reload();assert.ok(g.here().guided);
  assert.doesNotMatch(g.by('target').innerHTML,/Target/);
  g.solve();assert.ok(!g.here().perfect);g.choose('standard');
  g=reload();g.by('list').onclick();
  assert.deepEqual(calls,[['finish',{expert:false}]])
 }
});

test('practice can replay any board and only gives permanent credit after a story clear',()=>{
 for(const won of [[],[3]]){
  const {slot,calls,reload}=journey(0,{practice:true,won,standard:{won,perfect:[]}});
  const g=reload();
  assert.equal(g.by('pop').dataset.kind,'menu');
  g.choose('expert');g.choose('go3');assert.ok(g.solve());
  assert.equal(g.mode,'expert');
  const before=JSON.stringify(g.here().c);
  g.choose('shuffle');assert.notEqual(JSON.stringify(g.here().c),before);
  g.choose('standard');assert.equal(g.here().won,!!won.length);
  assert.equal(g.here().perfect,false);
  g.choose('menu');g.choose('return');g.exit();
  assert.equal(slot.saved,undefined);
  assert.deepEqual(calls,won.length?[['credit',3,'expert',true],['back']]:[['back']])
 }
});

test('malformed checkpoints cannot supply a new layout, clear or flag',()=>{
 const {slot,reload}=journey(2);
 reload().solve();
 const data=JSON.parse(slot.saved);
 for(const raw of ['{','{}',slot.saved.padEnd(4097),JSON.stringify({...data,id:5}),
   JSON.stringify({...data,seed:0}),...['o','@',data.standard.run.moves+'0'].map(moves=>JSON.stringify({...data,
    standard:{run:{...data.standard.run,moves},prior:{won:true},perfect:true}}))]){
  slot.saved=raw;
  const g=reload();
  assert.equal(g.used,0);assert.ok(!g.here().won);assert.ok(!g.here().perfect)
 }
});

test('extended attempts stay within the save limit and retain move count and Undo',()=>{
 const {slot,reload}=journey(3);
 let g=reload();
 const start=g.state;
 for(const mode of ['standard','expert']){
  g.choose(mode);
  for(let j=0;j<870;j++)g.click('t0');
  assert.equal(g.state,start)
 }
 g=reload();assert.equal(g.used,870);
 g.undo();assert.equal(g.used,869);
 g.choose('standard');assert.equal(g.used,870);
 assert.ok(g.solve());assert.ok(!g.here().perfect);assert.ok(slot.saved.length<=4096)
});
