'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../chart/voltage');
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
   })`,{document,window:{frameElement:{voltageSession:slot}}});
  assert.ok(slot.readyCount);
  assert.ok(fs.existsSync(path.resolve(dir,api.by('portrait').src)));
  return api
 }
 return {slot,calls,reload}
}

test('Copper Heights and Stormspire · each story interaction resumes both boards, allows Undo and credits each mode once',()=>{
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

test('Copper Heights and Stormspire · guided moves follow their own difficulty across Undo, mode changes and reloads',()=>{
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

test('Copper Heights and Stormspire · practice can replay any board and only gives permanent credit after a story clear',()=>{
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

const all=[0,1,2,3,4,5,6];
const full={won:all,perfect:all};
const almost={won:all,perfect:all.slice(0,6)};
test('The 14th flag unlocks Gold Mastery, including when targets are hidden',()=>{
 for(const m of ['standard','expert']){
  const {reload,calls}=journey(6,{won:all,practice:true,standard:full,expert:full,[m]:almost});
  const g=reload();
  const content=()=>g.by('content').innerHTML;
  assert.match(content(),/13 \/ 14 flags/);
  assert.doesNotMatch(content(),/medal earned/);
  g.choose(m);g.choose('go6');g.choose('solve');
  assert.doesNotMatch(content(),/medal earned/);
  g.choose('retry');g.choose('toggle');
  g.solve();assert.match(content(),/medal earned/);
  assert.match(content(),/All 14 Perfect Move flags earned/);
  g.choose('shuffle');g.choose('menu');assert.match(content(),/medal earned/);
  assert.deepEqual(calls,[['credit',6,m,false],['credit',6,m,true]])
 }
});
test('Practice before a quest clear and chapter previews cannot supply missing flags',()=>{
 for(const opts of [{won:all.slice(0,6)},{won:all,canEarn:false}]){
  const {reload,calls}=journey(6,{practice:true,standard:almost,expert:almost,...opts});
  const g=reload();g.choose('go6');g.solve();g.choose('expert');g.solve();g.choose('menu');
  assert.doesNotMatch(g.by('content').innerHTML,/medal earned/);
  assert.match(g.by('content').innerHTML,/12 \/ 14 flags/);
  assert.deepEqual(calls,[])
 }
});
test('Both modes on the last quest can earn mastery before returning, including after a reload',()=>{
 const {reload,calls}=journey(6,{won:all.slice(0,6),standard:almost,expert:almost});
 let g=reload();g.solve();assert.match(g.by('content').innerHTML,/13 \/ 14/);
 g.choose('expert');g.solve();assert.match(g.by('content').innerHTML,/medal earned/);
 g=reload();assert.match(g.by('content').innerHTML,/medal earned/);
 g.exit();assert.deepEqual(calls,[['finish',{standard:true,expert:true}]])
});
test('The puzzle host counts distinct permanent flags only and grants no repeated quest progress',()=>{
 const progress={voltage:{won:all,standard:full,expert:{won:all,perfect:[...almost.perfect,5,5,9]}}};
 let frame,writes=0;
 const panel={showModal(){this.open=true},close(){this.open=false},append(f){frame=f},setAttribute(){}};
 const document={createElement(){return {remove(){}}},getElementById(id){
  return id==='harbourPanel'?panel:{querySelector(){return {}}}
 }};
 const ctx={document,progress,chartHost:{},screenEl:{focus(){}},previewMode:false,lastTime:1,modal:null,
  remember(){writes++},openPanel(type){ctx.modal={type}},closePanel(){ctx.modal=null},draw(){}};
 const api=vm.runInNewContext(fs.readFileSync(path.join(dir,'../harbour.js'),'utf8')+'\nvoltagePuzzles',ctx);
 assert.equal(api.flags(),13);assert.equal(api.mastered(),false);
 api.practice();const session=frame.voltageSession;
 session.credit(5,'expert',true);session.credit(6,'other',true);session.credit(6,'expert',false);
 assert.equal(writes,0);assert.equal(api.mastered(),false);
 session.credit(6,'expert',true);session.credit(6,'expert',true);
 assert.equal(api.mastered(),true);assert.equal(writes,1);
 session.back();progress.voltage.expert.perfect=[];
 session.credit(6,'expert',true);assert.equal(writes,1);assert.equal(api.flags(),7);
 progress.voltage.expert.perfect=all;progress.voltage.won=all.slice(0,6);
 assert.equal(api.flags(),12);assert.equal(api.mastered(),false)
});
