'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const source=file=>readFileSync(join(__dirname,'..',file),'utf8');
const launcher=source('chart/launcher.js');
const gameScript=source('script.js');
const plan=vm.runInNewContext(gameScript.slice(gameScript.indexOf('const rivalTrainerNames = ['),gameScript.indexOf('// Developer-only practice opponents'))+
  gameScript.slice(gameScript.indexOf('function storyOpponentPlan('),gameScript.indexOf('function practicePartner('))+
  '\nstoryOpponentPlan',{PUBLIC_BETA_CONTENT_LIMITS:false});
const vault={stage:4,area:'skyvault',origin:{done:true},roads:{active:-1,won:Array.from({length:15},(_,n)=>n)},
  finale:{arrived:true,met:true,seals:['hollow','crater','reef'],open:true,knockVersion:1,echoes:5}};

function setup({progress={stage:1,area:'arena'},render,classic=false,reduced=false,available=true,accept=true,lineup=plan}={}){
  const nodes=new Map(),timers=new Map();
  function element(){
    const events={};
    return {style:{},dataset:{},addEventListener(name,fn){events[name]=fn},click(){events.click()},
      focus(){},remove(){this.removed=true},append(child){this.frame=child},
      showModal(){this.open=true},close(){this.open=false}};
  }
  function get(name){
    if(!nodes.has(name))nodes.set(name,element());
    return nodes.get(name);
  }
  const events={};
  function addEventListener(name,fn){events[name]=fn}
  let serial=0,now=0;
  const window={addEventListener,performance:{now:()=>now},localStorage:{getItem:()=>classic?'classic':'3d'}};
  const document={addEventListener,hidden:false,getElementById:get,createElement:element,documentElement:{classList:{add(){},remove(){}}}};
  vm.runInNewContext(launcher,{window,document,console:{warn(){},error(){}},
    setTimeout(fn,ms){timers.set(++serial,{fn,ms});return serial},clearTimeout(id){timers.delete(id)}});
  const data={allowed:true,saved:JSON.stringify(progress),writes:0,returns:0,teardowns:0,
    calls:[],scenes:[],results:[],released:[],draws:[]};
  const roster=[{code:'a',name:'Tideclaw',hp:0,max:22,level:1},
    {code:'b',name:'Gustrel',hp:5,max:30,level:8},
    {code:'c',name:'Knockturn',radiant:true,hp:30,max:30,level:9}];
  const game=window.ScanbornLostChart({beta:false,read:()=>data.saved,
    write:value=>{data.writes++;data.saved=value},reducedMotion:()=>reduced,canPlay:()=>data.allowed,
    plan:lineup,party:()=>({order:['a','c','b'],roster}),visit:()=>true,
    rollTraining(base){
      const drawn={...base,names:[base.pool[3]],rare:true,level:base.rareLevel,title:'Rare wild training · '+base.pool[3]};
      data.draws.push(drawn);return drawn;
    },
    rushBattle(id,finish){
      data.calls.push({id,finish,rush:true});
      if(accept==='throw')throw Error('Could not open Rush');
      return accept;
    },
    battle(id,finish,practice,roadWins,training){
      data.calls.push({id,finish,practice,roadWins,training});
      if(accept==='throw')throw Error('Could not open battle');
      return accept;
    }});
  function start(){
    game.start();
    const frame=get('lostChartViewport').frame;
    if(available)frame.contentWindow={City3:{encounterIntro(spec,done){
      data.scenes.push({spec,done});
      if(render)return render(spec,done);
      return ()=>data.teardowns++;
    }}};
    const host=frame.scanbornChart;
    host.ready();host.onPrepare(op=>data.released.push(op));host.onResume(()=>data.returns++);
    return host;
  }
  const host=start();
  const fight=(id='riven',bridge=host)=>bridge.battle(id,won=>data.results.push(won));
  return {get,game,start,host,data,fight,timers,window,events,
    tick(ms){now+=ms},setHidden(value){document.hidden=value;events.visibilitychange()}};
}

test('3D passes the real Riven lineup and first healthy partner, then parks for the arena only once',()=>{
  const {fight,host,game,data,timers}=setup();
  assert.equal(fight(),true);
  assert.equal(game.away(),false);
  assert.equal(host.paused,true);
  assert.equal(fight(),false);
  assert.equal(host.practice('riven',()=>{}),false);
  assert.equal(host.visit('scanner'),false);
  assert.equal(host.switchView(),false);
  assert.equal(host.party('centre'),null);
  const {done,spec}=data.scenes[0];
  assert.ok(Object.isFrozen(spec));
  assert.deepEqual({...spec},{id:'riven',kind:'riven',trainer:'Riven',foe:'Emberfang',title:'Riven · Emberfang',
    district:0,level:1,partner:'Knockturn',radiant:true});
  assert.equal(data.calls.length,0);
  done();done(false);done();
  assert.equal(data.calls.length,1);assert.equal(data.teardowns,1);assert.equal(timers.size,0);
  assert.equal(game.away(),true);assert.equal(fight(),false);assert.equal(data.results.length,0);
  const battle=data.calls[0];
  assert.equal(battle.id,'riven');assert.equal(battle.practice,false);
  battle.finish(true);battle.finish(false);
  assert.deepEqual(data.results,[true]);assert.equal(data.writes,0);
  game.start();assert.equal(host.paused,false);assert.equal(data.returns,1);
});

test('guardian checkpoint and warning precede the introduction and are checked again before launch',()=>{
  const {data,host,get,fight}=setup({progress:vault});
  assert.equal(fight('finale'),true);
  assert.equal(data.scenes.length,0);assert.equal(get('guardianPrompt').open,true);
  assert.equal(host.paused,true);assert.equal(get('guardianName').textContent,'Krakenor');
  get('guardianTeam').click();
  assert.deepEqual(data.released,['team']);assert.equal(host.paused,false);
  assert.equal(fight('finale'),true);get('guardianFight').click();
  assert.equal(get('guardianPrompt').open,false);
  assert.equal(data.scenes[0].spec.kind,'guardian');assert.equal(data.scenes[0].spec.foe,'Krakenor');
  assert.equal(data.calls.length,0);
  data.scenes[0].done();
  assert.equal(data.calls[0].id,'finale');assert.equal(get('guardianPrompt').open,false);
  const rejected=setup({progress:{...vault,finale:{...vault.finale,echoes:4}}});
  assert.equal(rejected.fight('finale'),false);assert.equal(rejected.data.scenes.length,0);
  const stale=setup({progress:vault});
  assert.equal(stale.fight('finale'),true);
  stale.data.saved='{"stage":1}';stale.get('guardianFight').click();
  assert.equal(stale.data.scenes.length,0);assert.equal(stale.host.paused,false);
  assert.deepEqual(stale.data.released,['back']);
});

test('wild sightings and route trainers use the actual species and trainer',()=>{
  const sighting=setup({progress:{stage:4,area:'coast'}});
  assert.ok(sighting.fight('wild:Gustrel'));const wild=sighting.data.scenes[0];
  assert.equal(wild.spec.kind,'wild');assert.equal(wild.spec.foe,'Gustrel');
  wild.done();assert.equal(sighting.data.calls[0].id,'wild:Gustrel');
  const road=setup({progress:{stage:4,area:'trail',roads:{active:0,won:[]}}});
  assert.ok(road.fight('route:0'));const rival=road.data.scenes[0];
  assert.equal(rival.spec.kind,'trainer');assert.equal(rival.spec.trainer,'Scout Rowan');
  rival.done();assert.equal(road.data.calls[0].id,'route:0');
  const district=setup({progress:{stage:4,area:'trail',roads:{active:1,won:[0]}},
    lineup:id=>({...plan(id),trainer:undefined})});
  assert.ok(district.fight('route:1'));
  assert.equal(district.data.scenes[0].spec.kind,'trainer');
  assert.equal(district.data.scenes[0].spec.trainer,'Captain Mira');
});

test('a single parent-owned training draw reaches the same arena even when a renderer fails',()=>{
  for(const render of [undefined,()=>false,()=>{throw Error('renderer unavailable')}]) {
    const {data,fight}=setup({progress:{stage:4,area:'trail',roads:{active:0,won:[],beaten:[1]}},render});
    assert.equal(fight('train:1'),true);
    const {spec,done}=data.scenes[0];
    assert.equal(spec.foe,'Coralith');assert.equal(spec.level,data.draws[0].rareLevel);
    assert.equal('pool' in spec,false);assert.equal('rareChance' in spec,false);
    done();done();
    assert.equal(data.draws.length,1);assert.equal(data.calls.length,1);
    assert.equal(data.calls[0].roadWins,1);assert.equal(data.calls[0].training,data.draws[0]);
  }
});

test('cancel, stale checkpoints and failed arena launches release the waiting panel without a result',()=>{
  for(const kind of ['cancel','changed','blocked','decline','throw']){
    const {data,fight,game,host}=setup({accept:kind==='throw'?'throw':kind!=='decline'});
    assert.equal(fight(),true);
    if(kind==='changed')data.saved='{"stage":2}';
    if(kind==='blocked')data.allowed=false;
    data.scenes[0].done(kind!=='cancel');data.scenes[0].done();
    assert.equal(data.calls.length,kind==='decline'||kind==='throw'?1:0,kind);
    data.calls[0]?.finish(true);
    assert.equal(data.writes,0);assert.deepEqual(data.results,[]);assert.deepEqual(data.released,['back']);
    assert.equal(host.paused,false);assert.equal(game.away(),false);
  }
});

test('late scene and arena callbacks cannot cross a restart, pause or new battle',()=>{
  const {data,game,fight,start,timers}=setup();
  assert.ok(fight());game.close();assert.equal(timers.size,0);
  const next=start();assert.ok(fight('riven',next));
  data.scenes[0].done();assert.equal(data.calls.length,0);
  game.suspend();data.scenes[1].done();assert.equal(data.calls.length,0);
  game.start();assert.ok(fight('riven',next));data.scenes[2].done();
  game.start();assert.ok(fight('riven',next));data.scenes[3].done();
  data.calls[0].finish(true);data.calls[1].finish(false);assert.deepEqual(data.results,[false]);
});

test('a stalled renderer cannot strand the battle, and a synchronous skip is single-use',()=>{
  const {fight,timers,data}=setup();
  assert.ok(fight());assert.equal(timers.size,1);
  const timeout=[...timers.values()][0];assert.equal(timeout.ms,12000);timeout.fn();
  assert.equal(data.teardowns,1);assert.equal(timers.size,0);
  data.scenes[0].done();assert.equal(data.calls.length,1);
  let stops=0;
  const skipped=setup({render(spec,done){done();done(false);return ()=>stops++}});
  assert.ok(skipped.fight());assert.equal(skipped.data.calls.length,1);assert.equal(stops,1);
});

test('the introduction watchdog counts only visible time across tab switches and page restores',()=>{
  const {fight,data,timers,tick,setHidden,events}=setup();
  assert.ok(fight());
  const initial=[...timers.values()][0];
  tick(2500);setHidden(true);tick(50000);
  assert.equal(timers.size,0);
  initial.fn();
  assert.equal(data.calls.length,0);
  assert.equal(data.teardowns,0);
  setHidden(false);
  const resumed=[...timers.values()][0];
  assert.equal(resumed.ms,9500);
  initial.fn();
  assert.equal(data.calls.length,0);
  tick(1500);events.pagehide();setHidden(true);tick(30000);events.pageshow();
  assert.equal(timers.size,0);
  setHidden(false);
  const final=[...timers.values()][0];
  assert.equal(final.ms,8000);
  resumed.fn();assert.equal(data.calls.length,0);
  tick(8000);final.fn();data.scenes[0].done();
  assert.equal(data.calls.length,1);
  assert.equal(data.teardowns,1);
  assert.equal(timers.size,0);
});

test('a hidden guardian handoff waits for foreground and rechecks the save and frame before proceeding',()=>{
  for(const mode of ['normal','stale','closed']){
    const {fight,host,data,game,get,timers,setHidden}=setup({progress:vault});
    setHidden(true);
    assert.equal(fight('finale'),false);
    assert.equal(host.rush('finale',()=>assert.fail()),false);
    setHidden(false);
    assert.ok(fight('finale'));get('guardianFight').click();
    setHidden(true);
    const {done}=data.scenes[0];
    done();done(false);
    assert.equal(data.calls.length,0);
    assert.equal(timers.size,0);
    if(mode==='stale')data.saved='{"stage":1}';
    if(mode==='closed')game.close();
    setHidden(false);done();
    assert.equal(data.calls.length,mode==='normal'?1:0);
    assert.equal(data.teardowns,1);
    assert.deepEqual(data.released,mode==='stale'?['back']:[]);
    assert.equal(data.writes,0);
  }
});

test('Rush neither launches nor reports a win behind a hidden tab',()=>{
  const {game,host,data,get,timers,tick,setHidden}=setup();
  let ending;
  get('lostChartViewport').frame.contentWindow.playEnding7=(id,done)=>{ending=done;return true};
  assert.ok(host.rush('finale',won=>data.results.push(won)));
  setHidden(true);data.scenes[0].done();
  assert.equal(data.calls.length,0);
  setHidden(false);
  assert.equal(data.calls.length,1);
  data.calls[0].finish(true);game.start();
  const timeout=[...timers.values()][0];
  setHidden(true);tick(60000);timeout.fn();ending();
  assert.equal(data.returns,0);
  assert.deepEqual(data.results,[]);
  assert.equal(timers.size,0);
  setHidden(false);ending();
  assert.equal(data.returns,1);
  assert.deepEqual(data.results,[true]);
  assert.equal(data.writes,0);
});

test('practice, classic, reduced motion and unavailable renderers launch synchronously',()=>{
  for(const choice of [{classic:true},{reduced:true},{available:false},{practice:true}]){
    const {host,data,fight}=setup(choice);
    assert.ok(choice.practice?host.practice('riven',()=>{}):fight());
    assert.equal(data.scenes.length,0);assert.equal(data.calls.length,1);
    assert.equal(data.calls[0].practice,!!choice.practice);assert.equal(data.writes,0);
  }
});

// Exercise the real launcher, game, combat engine and story result path using
// the same in-memory browser and clock as the existing Arena integration tests.
const arenaSource=source('tests/story-arena.test.cjs');
const helpers=arenaSource.slice(0,arenaSource.indexOf('\ntest("'));
const arena=vm.runInNewContext(helpers+'\n({world,fight,returnToWorld,starter,collection})',
  {require,__dirname,URLSearchParams,queueMicrotask});
function enterRealArena(app,id){
  const frame=app.el('lostChartViewport').children.at(-1);
  const results=[];
  let pending;
  frame.contentWindow={City3:{encounterIntro(spec,done){pending={spec,done};return true}}};
  const previous=app.browserWindow.matchMedia;
  app.browserWindow.matchMedia=()=>({matches:false});
  assert.equal(app.bridge.battle(id,won=>results.push(won)),true);
  app.browserWindow.matchMedia=previous;
  assert.ok(pending,'the new scene ran before the arena');
  assert.notEqual(app.el('battleArena').style.display,'block');
  assert.equal(app.bridge.paused,true);
  assert.equal(app.bridge.battle(id,()=>assert.fail('duplicate battle')),false);
  pending.done();pending.done();
  assert.equal(app.el('battleArena').style.display,'block');
  assert.equal(app.el('battleControls').style.display,'grid');
  assert.ok(app.el('battleLog').textContent.includes(pending.spec.foe));
  assert.deepEqual(results,[]);
  return {results,spec:pending.spec};
}

test('real Riven victory and defeat each settle once and return to the same world with the correct HP and rewards',async()=>{
  for(const lose of [false,true]){
    const app=arena.world();
    const {results,spec}=enterRealArena(app,'riven');
    assert.equal(spec.foe,'Emberfang');
    await arena.fight(app,lose);
    assert.deepEqual(results,[!lose]);
    await arena.returnToWorld(app);
    assert.equal(app.read('monsterHunterEconomy')||0,lose?0:20);
    assert.equal(arena.collection(app)[0].xp,lose?50:84);
    assert.equal(app.bridge.party().roster[0].hp===0,lose);
    assert.deepEqual(results,[!lose]);
  }
});

test('the real training launch uses the exact rare or ordinary reveal even if the next RNG draw differs',async()=>{
  for(const rare of [false,true]){
    let value=rare?.04:.55;
    const app=arena.world([{...arena.starter,level:5}],{random:()=>value});
    const saved=JSON.stringify({stage:4,area:'coast',lead:'Tideclaw',roads:{won:[0],active:-1},field:{cleared:[0]}});
    app.bridge.write(saved);
    const frame=app.el('lostChartViewport').children.at(-1);
    let shown,done;
    frame.contentWindow={City3:{encounterIntro(spec,next){shown=spec;done=next;return true}}};
    const initial=app.browserWindow.matchMedia;
    app.browserWindow.matchMedia=()=>({matches:false});
    const results=[];
    assert.ok(app.bridge.battle('train:1',won=>results.push(won)));
    app.browserWindow.matchMedia=initial;
    assert.equal(shown.kind,'wild');assert.equal(shown.foe,rare?'Coralith':'Tideclaw');
    value=rare?.55:.04;
    done();
    assert.match(app.el('battleLog').textContent,rare?/Rare wild training.*Coralith.*Lv. 4/:/Wild training.*Tideclaw.*Lv. 3/);
    value=.55;
    await arena.fight(app);
    assert.deepEqual(results,[true]);
    await arena.returnToWorld(app);
    assert.equal(app.bridge.read(),saved);
  }
});

test('the 3D Riven checkpoint unlocks relays only after a settled arena victory, even before Continue',async()=>{
  for(const lose of [false,true]){
    const app=arena.world();
    const element=()=>({getContext:()=>({}),style:{}});
    const context=vm.createContext({chartHost:app.bridge,chartBeta:false,
      document:{createElement:element,getElementById:element},window:{},draw(){},
      matchMedia:()=>({matches:false}),performance:{now:()=>42000}});
    const run=s=>vm.runInContext(s,context);
    for(const name of ['genesis','reef-and-hollow','storm-and-ice','wind-and-iron','glassfen','roads','hollow','spire',
      'last-ferry','sky-below','dusk-and-starfall','quiet-minute','first-bell','undersea-and-emberdeep','spring-letters',
      'wellspring','awakening','world','rivals','duels']){
      if(name==='world')run('buildTown=()=>({})');
      run(source('chart/'+(name==='rivals'||name==='duels'?'':'3d/')+name+'.js'));
    }
    app.bridge.onResume(()=>run('resumeArenaScene()'));
    let scene;
    const frame=app.el('lostChartViewport').children.at(-1);
    frame.contentWindow={City3:{encounterIntro(spec,done){scene={spec,done};return true}}};
    const initial=app.browserWindow.matchMedia;
    app.browserWindow.matchMedia=()=>({matches:false});
    run("progress=readProgress();scene='arena';practiceWithRiven()");
    app.browserWindow.matchMedia=initial;
    assert.equal(scene.spec.kind,'riven');assert.equal(app.bridge.paused,true);
    assert.equal(app.read('scanbornLostChartV1').stage,1);
    scene.done();
    assert.equal(app.read('scanbornLostChartV1').stage,1);
    await arena.fight(app,lose);
    assert.equal(app.read('scanbornLostChartV1').stage,lose?1:2);
    await arena.returnToWorld(app);
    assert.equal(run('readProgress().stage'),lose?1:2);
    if(lose)assert.equal(run('modal'),null);
    else assert.equal(run('modal.who'),'riven');
  }
});

test('the guardian ending has a single teardown on skip, stall, failure, suspend or close',()=>{
  for(const mode of ['normal','sync','stall','throw','missing','suspend','close','stale']){
    const {game,host,data,timers,get}=setup({progress:vault});
    let stopped=0,ending;
    get('lostChartViewport').frame.contentWindow.playEnding7=(id,done,opts)=>{
      if(mode==='throw')throw Error('renderer failure');
      if(mode==='missing')return false;
      ending={id,done,opts};
      if(mode==='sync'){done();done()}
      return ()=>{stopped++;done(false)};
    };
    assert.ok(host.battle('finale',won=>{data.results.push(won);host.write('{"stage":4}')}));
    get('guardianFight').click();
    data.scenes[0].done();
    data.calls[0].finish(true);data.calls[0].finish(true);
    assert.deepEqual(data.results,[true]);assert.equal(data.writes,1);
    assert.equal(ending,undefined);
    if(mode==='stale')data.saved='{"stage":2}';
    game.start();
    if(ending){
      assert.equal(ending.id,'finale');
      assert.deepEqual({...ending.opts.lead},{name:'Knockturn',radiant:true});
      if(mode!=='sync'){
        assert.equal(host.paused,true);
        assert.equal(data.returns,0);
        assert.equal(host.switchView(),false);
        assert.equal(timers.size,1);
      }
      if(mode==='stall')[...timers.values()][0].fn();
      if(mode==='suspend'){game.suspend();game.start()}
      if(mode==='close')game.close();
      ending.done();ending.done();
      assert.equal(stopped,1);
    }else assert.ok(['missing','throw','stale'].includes(mode));
    assert.equal(timers.size,0);
    assert.equal(host.paused,mode==='close');
    assert.equal(data.returns,mode==='close'?0:1);
    assert.deepEqual(data.results,[true]);assert.equal(data.writes,1);
  }
});

test('Rush can only launch the dedicated practice host and only returns once to its original frame',()=>{
  for(const mode of ['win','loss','decline','throw','stale','cancel','park','exit','replaced']){
    const {game,host,data,timers,get,start}=setup({accept:mode==='throw'?'throw':mode!=='decline'});
    const done=won=>data.results.push(won);
    let ending;
    get('lostChartViewport').frame.contentWindow.playEnding7=(id,next)=>{ending=next;return ()=>next()};
    assert.ok(host.rush('finale',done));
    assert.equal(data.scenes[0].spec.partner,'Tideclaw');
    assert.equal(host.paused,true);
    if(mode==='park')game.suspend();
    if(mode==='cancel')data.scenes[0].done(false);
    data.scenes[0].done();
    if(mode==='park')game.start();
    if(['park','cancel'].includes(mode))assert.equal(data.calls.length,0);
    else{
      assert.equal(data.calls.length,1);
      assert.equal(data.calls[0].rush,true);
      if(mode==='replaced'){game.close();start()}
      data.calls[0].finish(mode!=='loss');data.calls[0].finish(false);
      if(mode==='stale')data.saved='{"stage":4}';
      game.start();
    }
    if(mode==='exit')game.close();
    if(ending){assert.deepEqual(data.results,[]);ending();ending()}
    assert.deepEqual(data.results,['exit','replaced'].includes(mode)?[]:[mode==='win'],mode);
    assert.equal(data.writes,0);assert.equal(timers.size,0);
  }
  const classic=setup({classic:true});
  assert.equal(classic.host.rush('finale',()=>assert.fail()),false);
});

test('wild cries are scoped to valid sightings, and field audio stops when a battle starts or the world closes',()=>{
  const {game,host,get,fight,window,data}=setup();
  const events=[];
  window.ScanbornCries={dex:({name,radiant})=>events.push([name,radiant]),stop:channel=>events.push(channel)};
  get('lostChartViewport').frame.contentWindow.Sfx7={sleep:()=>events.push('sleep')};
  assert.equal(host.wildCry('Gustrel'),true);
  assert.equal(host.wildCry('Krakenor'),false);
  assert.equal(host.wildCry('riven'),false);
  assert.ok(fight());
  assert.equal(host.wildCry('Emberfang'),false);
  data.scenes[0].done();
  assert.equal(host.wildCry('Emberfang'),false);
  data.calls[0].finish(false);game.start();game.close();
  assert.equal(host.wildCry('Gustrel'),false);
  assert.deepEqual(events,[['Gustrel',false],'sleep','dex','sleep','dex']);
});

test('a replaced checkpoint cannot receive a late guardian outcome or a cosmetic ending',()=>{
  const {game,host,data,get}=setup({progress:vault});
  let endings=0;
  get('lostChartViewport').frame.contentWindow.playEnding7=()=>endings++;
  assert.ok(host.battle('finale',()=>assert.fail('stale outcome')));
  get('guardianFight').click();
  data.scenes[0].done();
  data.saved='{"stage":1}';
  data.calls[0].finish(true);
  assert.deepEqual(data.released,[]);
  game.start();
  assert.deepEqual(data.released,['back']);
  assert.equal(data.writes+endings,0);
  assert.equal(data.saved,'{"stage":1}');
});
