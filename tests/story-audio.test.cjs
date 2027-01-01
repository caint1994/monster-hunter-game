'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync,statSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const source=name=>readFileSync(join(__dirname,'../chart/3d',name),'utf8');
const script=source('encounter-director.js')+'\n'+source('field-audio.js')+'\n'+source('entrance-player.js');

// Observe the shared mix bus and Web Audio scheduling, without a device or a
// network. Fetch and decode can finish independently of the user's skip.
function fixture({enabled=true}={}){
  const state={enabled,unlocks:0,sharedStops:0,cries:[],tips:[],sources:[],gainTargets:[],files:[],decodes:[]};
  function target(){
    const listeners={};
    return {addEventListener(kind,fn){listeners[kind]=fn},emit(kind,extra){listeners[kind]?.({isTrusted:true,...extra})}};
  }
  const param=()=>({value:0,setValueAtTime(){},exponentialRampToValueAtTime(){},
    setTargetAtTime(value){state.gainTargets.push(value)}});
  const node=()=>({connect(next){this.next=next},disconnect(){this.disconnected=true}});
  const source=kind=>{
    const s={...node(),kind,frequency:param(),playbackRate:param(),starts:0,stops:[],
      start(){this.starts++;state.sources.push(this)},stop(at){this.stops.push(at)}};
    return s;
  };
  const bus=node();
  const clock={sampleRate:1000,currentTime:0,
    createGain:()=>({...node(),gain:param()}),
    createBuffer:(_,size)=>({getChannelData:()=>new Float32Array(size)}),
    createBufferSource:()=>source('sample'),createOscillator:()=>source('tone'),
    createBiquadFilter:()=>({...node(),Q:param(),frequency:param()}),
    suspend(){state.sharedStops++},close(){state.sharedStops++},
    decodeAudioData(bytes,ok,fail){state.decodes.push({bytes,ok,fail})}};
  const mixer={status:()=>({enabled:state.enabled,volume:state.volume??100}),context:()=>state.enabled?clock:null,
    output:c=>c===clock?bus:null,unlock:()=>state.unlocks++};
  const window={...target(),parent:{ScanbornSound:mixer}};
  const box={...target(),setAttribute(k,v){this[k]=v},classList:{toggle(){}}};
  const document={...target(),hidden:false,getElementById:id=>id==='audio7'?box:null};
  const chartHost={paused:false,wildCry:name=>state.cries.push([name,false]),cry:(name,rad)=>state.cries.push([name,rad])};
  const scope={window,document,chartHost,player:{x:6,y:17},scene:'city',progress:{roads:{active:0}},modal:null,
    toast:message=>state.tips.push(message),fetch:path=>new Promise(resolve=>state.files.push({path,resolve}))};
  vm.runInNewContext(script,scope);
  function returned(i=0,ok=true){
    state.files[i].resolve({ok,arrayBuffer:()=>Promise.resolve(new ArrayBuffer(8))});
    return new Promise(resolve=>setImmediate(resolve));
  }
  return {scope,clock,window,box,document,chartHost,state,bus,sfx:window.Sfx7,returned};
}

test('the game sound switch takes priority and a disabled field cannot wake, fetch or call a monster',()=>{
  const {state,sfx,box,window}=fixture({enabled:false});
  assert.equal(sfx.enabled,false);assert.equal(box['aria-pressed'],'false');
  window.emit('pointerdown');sfx.tick();sfx.play('step');sfx.play('cry','Gustrel');sfx.play('ending','finale');
  box.emit('click');
  assert.equal(state.tips.length,1);
  assert.equal(state.unlocks+state.sources.length+state.files.length+state.cries.length,0);
  state.enabled=true;window.emit('keydown',{repeat:true});assert.equal(state.unlocks,0);
  window.emit('touchend');assert.equal(state.unlocks,1);
  assert.equal(state.sources.length,4);
  box.emit('click');assert.equal(sfx.enabled,false);sfx.tick();sfx.play('step');
  assert.equal(state.sources.length,4);
  box.emit('click');assert.equal(sfx.enabled,true);assert.equal(state.sources.length,9);
  state.enabled=false;sfx.tick();
  assert.equal(state.sources.filter(s=>s.disconnected).length,9);
  assert.equal(state.sharedStops,0);
});

test('field sound follows settings after a suspended visit and mutes both manual and automatic calls',()=>{
  const {window,state,chartHost,box,sfx}=fixture();
  const THREE=require('../chart/3d/three.js');
  window.THREE=THREE;
  new Function('window','THREE','chartHost',source('world-3d-coast.js'))(window,THREE,chartHost);
  const stops=[];
  const bridge=source('../launcher.js');
  const method=bridge.slice(bridge.indexOf("      cry(name,radiant=false){"),bridge.indexOf("      // Only the active world can submit"));
  const frame={contentWindow:window};
  const context={frame,active:frame,world3D:true,ready:true,parked:false,decision:null,
    party:()=>({roster:[{name:'Tideclaw'},{name:'Knockturn',radiant:true}]}),
    window:{ScanbornCries:{dex:({name,radiant})=>state.cries.push([name,radiant])}}};
  chartHost.cry=vm.runInNewContext('({'+method+'}).cry',context);
  window.parent.ScanbornCries={stop:key=>stops.push(key)};
  function check(on){
    sfx.tick();
    assert.equal(sfx.enabled,on);
    assert.equal(box['aria-pressed'],String(on));
    assert.equal(box['aria-label'],on?'Mute field sound':'Turn on field sound');
  }
  check(true);
  for(const [key,off,on] of [['enabled',false,true],['volume',0,70]]){
    chartHost.paused=true;sfx.sleep();state[key]=off;chartHost.paused=false;
    check(false);
    box.emit('click');window.GenPartners.cry('Tideclaw',false);
    state[key]=on;check(true);
  }
  window.GenPartners.cry('Knockturn',true);
  box.emit('click');check(false);
  assert.deepEqual(stops,['dex']);
  window.GenPartners.cry('Tideclaw',false);sfx.play('cry','Gustrel');
  assert.deepEqual(state.cries,[['Knockturn',true]]);
  sfx.sleep();state.enabled=false;check(false);state.enabled=true;check(false);
  box.emit('click');check(true);
  window.GenPartners.cry('Tideclaw',false);
  assert.deepEqual(state.cries.at(-1),['Tideclaw',false]);
});

test('chapter ambience updates in place, footsteps respond to the ground and sightings debounce',()=>{
  const {state,window,sfx,scope,clock,chartHost,bus}=fixture();
  window.emit('pointerdown');window.emit('touchend');sfx.tick();
  assert.equal(state.sources.length,4);
  assert.ok(state.sources.every(s=>s.loop&&s.next.next.next.next===bus));
  assert.equal(state.gainTargets.length,4);
  sfx.play('step');sfx.play('step');assert.equal(state.sources.length,6);
  clock.currentTime=.21;scope.scene='trail';scope.progress.roads.active=0;sfx.tick();
  assert.equal(state.gainTargets.length,8);
  assert.notDeepEqual(state.gainTargets.slice(-4),state.gainTargets.slice(0,4));
  const count=state.sources.length;
  sfx.play('step');assert.equal(state.sources.length,count+3);
  sfx.play('cry','Gustrel');sfx.play('cry','Gustrel');sfx.play('call','Knockturn',true);
  assert.deepEqual(state.cries,[['Gustrel',false],['Knockturn',true]]);
  chartHost.paused=true;clock.currentTime=2;sfx.tick();
  assert.equal(state.gainTargets.length,8);
  sfx.sleep();assert.ok(state.sources.every(s=>s.disconnected));
  assert.equal(state.sharedStops,0);assert.equal(bus.disconnected,undefined);
});

test('visibility loss and page exit stop only the field, and can resume on the existing game context',()=>{
  const {state,bus,sfx,document,window}=fixture();
  sfx.tick();assert.equal(state.sources.length,4);
  document.hidden=true;document.emit('visibilitychange');
  assert.ok(state.sources.every(s=>s.stops.length&&s.disconnected));
  window.emit('keydown');sfx.tick();sfx.play('ending','finale');
  assert.equal(state.sources.length,4);assert.equal(state.files.length,0);
  document.hidden=false;sfx.tick();assert.equal(state.sources.length,8);
  window.emit('pagehide');
  assert.ok(state.sources.every(s=>s.disconnected));
  assert.equal(state.sharedStops,0);assert.equal(bus.disconnected,undefined);
});

test('the fourteen actual guardian endings load distinct clips, stop on skip and keep a bounded cache',async()=>{
  const {state,sfx,window,returned}=fixture();
  const {isPublicFile}=await import('../.github/ci/cloudflare.mjs');
  assert.equal(window.GuardianStories.length,14);
  for(const [i,story] of window.GuardianStories.entries()){
    const play=sfx.play('ending',story.id);
    const file='assets/story/guardian-'+String(i+1).padStart(2,'0')+'.mp3';
    assert.equal(state.files[i].path,'../'+file);
    assert.ok(isPublicFile(file),'Pages must include '+file);
    assert.ok(statSync(join(__dirname,'../chart',state.files[i].path)).size>0);
    await returned(i);const buffer={i};state.decodes[i].ok(buffer);await play;
    assert.equal(state.sources.at(-1).buffer,buffer);
    sfx.stopVoice();assert.equal(state.sources.at(-1).stops.length,1);
  }
  await sfx.play('ending','finale');
  assert.equal(state.files.length,14);
  const replay=sfx.play('ending','duel:sovereign');assert.equal(state.files.length,15);
  sfx.sleep();await returned(14,false);await replay;
  assert.equal(state.sharedStops,0);
});

test('skip, mute, sleep and failed loading cannot produce a late voice or a late fallback',async()=>{
  for(const event of ['skip','sleep','hidden','mute','missing','decode-error']){
    const {state,document,window,scope,sfx,returned}=fixture();
    let onSkip,completions=0;
    scope.City3={encounterIntro(spec,done){onSkip=done;return ()=>done(false)}};
    const stop=window.playEnding7('finale',()=>completions++);
    assert.equal(state.files.length,1);
    if(event==='sleep')sfx.sleep();
    if(event==='hidden'){document.hidden=true;document.emit('visibilitychange')}
    if(event==='mute')state.enabled=false;
    if(event==='skip'||event==='missing'||event==='decode-error')stop();
    await returned(0,event!=='missing');
    if(event==='decode-error')state.decodes[0].fail(Error('decode failure'));
    else if(event!=='missing')state.decodes[0].ok({});
    await new Promise(resolve=>setImmediate(resolve));
    assert.equal(state.sources.length,4,event);
    onSkip();stop();
    assert.equal(completions,1,event);assert.equal(state.sharedStops,0);
  }
});
