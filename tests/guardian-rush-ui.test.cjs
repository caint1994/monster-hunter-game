'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=name=>fs.readFileSync(path.join(__dirname,'..','chart','3d',name+'.js'),'utf8');

function harness(t){
 const writes=[],battles=[],warnings=[];
 let focus,teamOpens=0,draws=0,availability=true;
 const screenEl={focus(){focus=screenEl}};
 function element(tag){
  const listeners={};
  return {
   tag,children:[],open:false,textContent:'',attributes:{},
   append(el){this.children.push(el)},replaceChildren(){this.children=[]},
   addEventListener(type,fn){listeners[type]=fn},
   setAttribute(key,value){this.attributes[key]=value},
   showModal(){assert.ok(!this.open);this.open=true},
   close(){this.open=false},focus(){focus=this},
   click(){if(!this.disabled)listeners.click()},
   dispatch(type,event){listeners[type](event)}
  }
 }
 const document={body:element('body'),head:element('head'),createElement:element};
 const roster=Object.freeze([
  Object.freeze({code:'one',name:'Tideclaw',hp:3,max:210,radiant:false}),
  Object.freeze({code:'two',name:'Aureign',hp:9,max:221,radiant:true})
 ]);
 let order=Object.freeze(['one']);
 const forbid=name=>()=>{writes.push(name);throw Error('Unexpected write to '+name)};
 const storage={setItem:forbid('storage'),removeItem:forbid('storage'),clear:forbid('storage')};
 const player=new Proxy({x:3,y:4},{set:forbid('player'),deleteProperty:forbid('player')});
 const chartHost={
  world3D:true,beta:false,paused:false,
  party(action){
   if(action!=='view')forbid('party '+action)();
   return Object.freeze({roster,order})
  },
  plan(id){return {level:30+window.GuardianStories.findIndex(s=>s.id===id)}},
  portrait(name){return 'portraits/'+name+'.webp'},
  rush(id,finish){
   assert.equal(ctx.modal,null);
   assert.equal(panel().open,false);
   battles.push({id,finish});
   if(availability==='throw')throw Error('Launch failed');
   return availability
  },
  write:forbid('save'),battle:forbid('story battle'),save:forbid('save')
 };
 const window={localStorage:storage,sessionStorage:storage,chartHost};
 const ctx=vm.createContext({
  window,document,player,chartHost,screenEl,localStorage:storage,sessionStorage:storage,
  console:{warn(...args){warnings.push(args)}},modal:null,previewMode:false,lastTime:99,
  openPanel(type){assert.equal(ctx.modal,null);ctx.modal={type}},
  closePanel(){ctx.modal=null},draw(){draws++},fieldUI:{hide(){}},
  towns:{team(){assert.equal(ctx.modal,null);assert.equal(panel().open,false);teamOpens++}}
 });
 for(const name of ['encounter-director','guardian-rush']){
  vm.runInContext(source(name),ctx,{filename:name+'.js'})
 }
 const panel=()=>document.body.children.find(el=>el.id==='guardianRush');
 const button=id=>panel()?.children.find(el=>el.id==='gr-'+id);
 const click=id=>{const el=button(id);assert.ok(el,'Missing button '+id);el.click()};
 const text=el=>[el.textContent,...el.children.map(text)].join(' ');
 const open=()=>window.GuardianRush.open();
 const checkRound=round=>{
  assert.equal(panel().open,true);
  assert.equal(ctx.modal.type,'guardianRush');
  const bars=panel().children.find(el=>el.className==='markers').children;
  assert.equal(bars.length,14);
  assert.equal(bars.filter(el=>el.className==='done').length,round);
  assert.equal(bars.findIndex(el=>el.className==='next'),round===14?-1:round);
  assert.ok(text(panel()).includes(round+' OF 14 CLEARED'));
  const stage=window.GuardianStories[round];
  if(stage){
   assert.equal(button('start').textContent,'Fight round '+(round+1));
   assert.ok(text(panel()).includes(stage.foe+'  ·  Lv. '+(30+round)+'\n'+stage.place))
  }else assert.equal(button('start'),undefined)
 };
 t.after(()=>{
  assert.deepEqual(writes,[],'The Rush dialog must only read party and player state');
  assert.deepEqual(roster.map(m=>m.hp),[3,9])
 });
 return {ctx,battles,warnings,open,checkRound,button,click,panel,screenEl,text:()=>text(panel()),
  stories:window.GuardianStories,get focus(){return focus},get teamOpens(){return teamOpens},
  get draws(){return draws},setOrder(codes){order=Object.freeze(codes)},allow(value){availability=value}}
}

test('Rush clears the fourteen real guardian encounters once each and ignores repeat clicks and callbacks',t=>{
 const h=harness(t);
 h.open();h.open();
 assert.equal(h.stories.length,14);
 let previous;
 for(const [i,story] of h.stories.entries()){
  h.checkRound(i);
  const start=h.button('start');
  start.click();start.click();h.open();
  assert.equal(h.battles.length,i+1);
  assert.equal(h.panel().open,false);
  const battle=h.battles[i];
  assert.equal(battle.id,story.id);
  previous?.(true);
  assert.equal(h.panel().open,false,'An old result cannot resolve a later fight');
  battle.finish(true);battle.finish(true);battle.finish(false);
  h.checkRound(i+1);
  assert.ok(h.text().includes('Victory over '+story.foe));
  previous=battle.finish
 }
 assert.equal(new Set(h.battles.map(b=>b.id)).size,14);
 assert.match(h.text(),/All guardians defeated/);
 assert.match(h.text(),/14 rounds in 14 attempts/);
 h.click('close');h.open();h.checkRound(14);
 h.click('reset');h.click('confirm');h.checkRound(0);
 assert.equal(h.button('reset'),undefined)
});

test('Unavailable and throwing launches are retryable and never count as attempts',t=>{
 const h=harness(t);h.open();
 for(const failure of [false,'throw']){
  h.allow(failure);h.click('start');
  h.battles.at(-1).finish(true);
  h.checkRound(0);
  assert.match(h.text(),/Battle unavailable/);
  assert.equal(h.button('reset'),undefined)
 }
 assert.equal(h.warnings.length,1);
 h.allow(true);h.click('start');h.battles.at(-1).finish(true);h.checkRound(1)
});

test('Defeat keeps earned wins, retries the same encounter and counts the extra attempt',t=>{
 const h=harness(t);h.open();
 h.click('start');h.battles[0].finish(true);
 h.click('start');h.battles[1].finish(false);
 h.checkRound(1);assert.match(h.text(),/Round incomplete/);
 h.click('reset');assert.equal(h.focus,h.button('keep'));
 h.click('keep');h.checkRound(1);
 for(let round=1;round<14;round++){
  h.click('start');h.battles.at(-1).finish(true)
 }
 assert.equal(h.battles[1].id,h.battles[2].id);
 h.checkRound(14);assert.match(h.text(),/14 rounds in 15 attempts/)
});

test('Closing or cancelling releases the field and the next opening reflects the selected team',t=>{
 const h=harness(t);
 h.setOrder([]);h.open();
 assert.equal(h.button('start').disabled,true);
 h.click('start');assert.equal(h.battles.length,0);
 h.click('team');assert.equal(h.teamOpens,1);
 h.setOrder(['two','missing','one']);h.open();
 assert.match(h.text(),/✦ Aureign  ·  Tideclaw/);
 assert.equal(h.button('start').disabled,false);
 h.click('start');h.battles[0].finish(true);
 h.click('team');h.setOrder(['one']);h.open();h.checkRound(1);
 assert.doesNotMatch(h.text(),/Aureign/);
 const before=h.draws;
 h.click('close');
 assert.equal(h.draws,before+1);
 assert.equal(h.focus,h.screenEl);assert.equal(h.ctx.lastTime,0);assert.equal(h.ctx.modal,null);
 h.open();h.checkRound(1);
 let cancelled=false;
 h.panel().dispatch('cancel',{preventDefault(){cancelled=true}});
 assert.ok(cancelled);assert.equal(h.panel().open,false);assert.equal(h.ctx.modal,null);
 h.open();h.checkRound(1);
 assert.equal(h.ctx.document.body.children.length,1);
 assert.equal(h.ctx.document.head.children.length,1)
});

test('Disabled game modes and existing dialogs cannot enter Guardian Rush',t=>{
 const h=harness(t);
 for(const [obj,key,value] of [[h.ctx,'previewMode',true],[h.ctx.chartHost,'beta',true],
  [h.ctx.chartHost,'world3D',false],[h.ctx.chartHost,'paused',true],[h.ctx,'modal',{type:'team'}]]){
  const initial=obj[key];obj[key]=value;h.open();
  assert.equal(h.panel(),undefined);
  obj[key]=initial
 }
 h.open();h.checkRound(0);assert.equal(h.battles.length,0)
});
