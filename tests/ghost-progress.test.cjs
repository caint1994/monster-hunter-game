'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../chart/ghost');
const read=file=>fs.readFileSync(path.join(dir,file),'utf8');
const scripts=Array.from(read('index.html').matchAll(/<script src="([^?"]+)/g),
 m=>new vm.Script(read(m[1]),{filename:'ghost/'+m[1]}));
const all=[0,1,2,3,4,5,6],six=all.slice(0,6);
const scores=(won=[],perfect=[])=>({won:[...won],perfect:[...perfect]});

// Run the production host and each puzzle frame in separate contexts. The
// session attached to the iframe is the only connection between them.
function mount(frame){
 const nodes=new Map();
 function node(){
  const attrs={};
  return {getContext(){return null},focus(){},dataset:{},classList:{toggle(){},add(){}},
   setAttribute(k,v){attrs[k]=v},removeAttribute(k){delete attrs[k]},getAttribute(k){return attrs[k]},
   querySelector:()=>null,addEventListener(name,fn){this['on'+name]=fn},
   showModal(){this.open=true},close(){this.open=false}}
 }
 const document={body:node(),addEventListener(){},getElementById(id){
  if(!nodes.has(id))nodes.set(id,node());
  return nodes.get(id)
 }};
 const ctx=vm.createContext({document,window:{frameElement:frame}});
 for(const script of scripts)script.runInContext(ctx);
 assert.equal(frame.hidden,false);
 const ui=vm.runInContext(`({
  by,here,exit,undo,solved,
  get mode(){return mode},get page(){return page},get used(){return used(here())},
  get state(){return JSON.stringify(here().s)},get content(){return by('content').innerHTML},
  click(k){by('board').onclick({target:{closest:()=>({dataset:{k}})}})},
  choose(k){by('content').onclick({target:{closest:()=>({dataset:{k}})}})},
  path(){return game().solve(here().c,here().s)},
  solve(){for(const k of this.path())this.click(k);return solved()}
 })`,ctx);
 assert.ok(fs.existsSync(path.resolve(dir,ui.by('portrait').src)));
 return ui
}
function journey(data={},previewMode=false){
 let frame,writes=0,advances=0,saved;
 const ghost={won:[],standard:scores(),expert:scores(),boards:{},targets:true,...data};
 const panel={showModal(){this.open=true},close(){this.open=false},append(f){frame=f},setAttribute(){}};
 const document={createElement(){return {focus(){},remove(){}}},getElementById(id){
  return id==='harbourPanel'?panel:{querySelector(){return {}}}
 }};
 const ctx={document,progress:{field:{seed:12345},ghost},chartHost:{},screenEl:{focus(){}},previewMode,lastTime:1,modal:null,
  remember(){writes++;saved=JSON.stringify(ghost)},openPanel(type){ctx.modal={type}},closePanel(){ctx.modal=null},draw(){}};
 const host=vm.runInNewContext(read('../harbour.js')+'\nghostPuzzles',ctx);
 return {ghost,host,get writes(){return writes},get advances(){return advances},get session(){return frame.ghostSession},
  load(){return journey(JSON.parse(saved),previewMode)},
  open(n){
   frame=null;
   if(n===undefined)host.practice();else host.open(n,()=>advances++);
   assert.ok(frame?.ghostSession);
   assert.match(frame.src,/^ghost\/index\.html/);
   return mount(frame)
  }}
}

test('Aurora Spine and Frostlock Pass · checkpoints resume both modes and commit the quest only once',()=>{
 for(const i of all){
  const a=journey(),g=a.open(i);
  assert.equal(g.mode,'standard');
  const seed=g.here().seed,start=g.state;
  g.by('master').onclick?.();
  // Even an injected practice selection must not switch a story interaction.
  for(const key of ['st','ex','go'])g.choose(key+((i+1)%7));
  g.choose('shuffle');g.choose('close');
  assert.equal(g.page,i);assert.equal(g.here().seed,seed);assert.equal(g.mode,'standard');
  g.by('hint').onclick();g.choose('light');g.click(g.path()[0]);
  const standard=g.state;
  g.by('expert').onclick();g.click(g.path()[0]);
  const expert=g.state;
  g.by('list').onclick();
  assert.equal(a.advances,0);assert.equal(a.host.done(i),false);
  assert.ok(a.ghost.boards[i].length<=4096);
  const b=a.load(),h=b.open(i);
  assert.equal(h.mode,'expert');assert.equal(h.state,expert);
  h.by('standard').onclick();assert.equal(h.state,standard);h.undo();assert.equal(h.state,start);
  assert.ok(h.solve());assert.equal(h.used,h.here().target);assert.ok(h.here().perfect);
  assert.doesNotMatch(h.content,/data-k="(shuffle|menu|go[0-6])"/);
  h.choose('retry');h.choose('solve');h.choose('retry');
  assert.equal(h.here().seed,seed);
  const c=b.load(),k=c.open(i);
  assert.equal(k.used,0);assert.ok(k.here().perfect);
  k.by('expert').onclick();assert.equal(k.state,expert);assert.ok(!k.here().won);
  assert.ok(k.solve());k.choose('return');k.exit();
  c.session.finish({standard:true,expert:true});
  assert.equal(c.advances,1);assert.equal(c.host.flags(),2);
  assert.deepEqual(c.ghost.won,[i]);assert.equal(c.ghost.boards[i],undefined);
  for(const m of ['standard','expert'])assert.deepEqual(c.ghost[m],scores([i],[i]))
 }
});

test('Ghost Transmission · a guided step remains assisted across undo and reload, without affecting the other mode',()=>{
 for(const i of all){
  const a=journey(),g=a.open(i);
  g.by('expert').onclick();g.by('target').onclick();g.choose('toggle');
  assert.equal(a.ghost.targets,false);
  g.by('hint').onclick();g.choose('step');g.undo();g.by('standard').onclick();
  assert.equal(g.here().guided,false);
  g.by('expert').onclick();g.exit();
  const b=a.load(),h=b.open(i);
  assert.equal(h.here().guided,true);
  assert.doesNotMatch(h.by('target').innerHTML,/Target/);
  assert.ok(h.solve());assert.equal(h.here().perfect,false);
  h.choose('standard');h.by('list').onclick();
  assert.equal(b.advances,1);assert.deepEqual(b.ghost.expert,scores([i]));
  assert.deepEqual(b.ghost.standard,scores());assert.equal(b.host.flags(),0)
 }
});

test('Ghost Transmission · practice opens all 14 challenges without touching story checkpoints',()=>{
 const a=journey({won:[3],standard:scores([3]),boards:{4:'pending'}});
 const g=a.open();
 assert.equal(g.by('pop').dataset.kind,'menu');
 g.choose('close');g.by('master').onclick();
 for(const key of ['st','ex'])for(const i of all)assert.ok(g.content.includes('data-k="'+key+i+'"'));
 g.choose('ex3');assert.equal(g.page,3);assert.equal(g.mode,'expert');
 assert.ok(g.solve());const layout=JSON.stringify(g.here().c);
 g.choose('shuffle');assert.notEqual(JSON.stringify(g.here().c),layout);
 g.by('master').onclick();g.choose('st3');assert.equal(g.page,3);assert.equal(g.mode,'standard');
 assert.ok(!g.here().perfect);assert.ok(g.here().won);
 g.by('list').onclick();g.choose('return');
 assert.equal(a.advances,0);assert.deepEqual(a.ghost.won,[3]);assert.equal(a.host.flags(),1);
 assert.deepEqual(a.ghost.expert,scores([3],[3]));assert.deepEqual(a.ghost.boards,{4:'pending'})
});

test('Ghost Transmission · only the last distinct flag unlocks Gold Mastery, which persists after shuffle and reload',()=>{
 for(const m of ['standard','expert']){
  const a=journey({won:all,standard:scores(all,all),expert:scores(all,all),[m]:scores(six,six)});
  const g=a.open();
  assert.equal(a.host.flags(),13);assert.equal(a.host.mastered(),false);
  assert.match(g.content,/13 \/ 14/);assert.doesNotMatch(g.content,/mastery earned/);
  g.choose(m);g.choose('go6');g.by('hint').onclick();g.choose('solve');
  assert.equal(a.host.flags(),13);assert.doesNotMatch(g.content,/mastery earned/);
  g.choose('retry');g.by('target').onclick();g.choose('toggle');
  assert.ok(g.solve());assert.match(g.content,/mastery earned/);
  assert.equal(a.host.mastered(),true);assert.equal(a.host.flags(),14);
  g.choose('shuffle');g.by('list').onclick();assert.match(g.content,/mastery earned/);
  g.choose('return');assert.equal(a.advances,0);
  const b=a.load(),h=b.open();
  assert.equal(b.host.mastered(),true);assert.match(h.content,/mastery earned/);
  h.choose('close');h.by('master').onclick();
  assert.match(h.content,/14 \/ 14/);assert.match(h.content,/mastery earned/)
 }
});

test('Ghost Transmission · practice before a story clear and chapter previews cannot earn flags',()=>{
 for(const preview of [false,true]){
  const won=preview?all:six;
  const a=journey({won,standard:scores(won,six),expert:scores(won,six)},preview);
  const g=a.open();
  g.choose('go6');assert.ok(g.solve());g.choose('expert');assert.ok(g.solve());g.choose('menu');
  assert.doesNotMatch(g.content,/mastery earned/);assert.match(g.content,/12 \/ 14/);
  a.session.credit(6,'expert',true);a.session.credit(6,'standard',true);
  assert.equal(a.host.flags(),12);assert.equal(a.writes,0);assert.equal(a.advances,0)
 }
});

test('Ghost Transmission · the last story puzzle can unlock Gold Mastery in both modes before returning',()=>{
 const a=journey({won:[...six],standard:scores(six,six),expert:scores(six,six)});
 const g=a.open(6);
 assert.ok(g.solve());assert.match(g.content,/13 \/ 14/);
 g.choose('expert');assert.ok(g.solve());assert.match(g.content,/mastery earned/);
 assert.equal(a.host.mastered(),false);
 const b=a.load(),h=b.open(6);
 assert.match(h.content,/mastery earned/);h.exit();
 assert.equal(b.advances,1);assert.equal(b.load().host.mastered(),true)
});

test('Ghost Transmission · duplicate, invalid and stale replay credits cannot grant mastery',()=>{
 const a=journey({won:all,standard:scores(all,all),expert:scores(all,[...six,5,5,9])});
 assert.equal(a.host.flags(),13);assert.equal(a.host.mastered(),false);
 const g=a.open(),session=a.session;
 session.credit(5,'expert',true);session.credit(6,'other',true);session.credit(6,'expert',false);
 assert.equal(a.writes,0);assert.equal(a.host.mastered(),false);
 g.choose('return');session.credit(6,'expert',true);
 assert.equal(a.writes,0);assert.equal(a.host.mastered(),false);
 a.open();a.session.credit(6,'expert',true);a.session.credit(6,'expert',true);
 assert.equal(a.host.mastered(),true);assert.equal(a.writes,1);assert.equal(a.advances,0)
});

test('Rescue Radio · finishing over target advances the quest, and a later perfect replay improves only the flag',()=>{
 const a=journey(),g=a.open(0);
 const start=g.state;
 g.click('p0');g.click('m0');assert.equal(g.state,start);assert.equal(g.used,2);
 assert.ok(g.solve());assert.equal(g.used,g.here().target+2);
 g.choose('return');assert.equal(a.advances,1);assert.equal(a.host.done(0),true);
 assert.equal(a.host.flags(),0);
 const b=a.load(),h=b.open();
 h.choose('go0');assert.ok(h.solve());h.exit();
 assert.equal(b.advances,0);assert.equal(b.load().host.flags(),1);
 assert.deepEqual(b.ghost.won,[0]);assert.deepEqual(b.ghost.standard,scores([0],[0]))
});
