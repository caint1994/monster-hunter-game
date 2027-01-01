const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {createMusic,battleTrack,paths,keys}=require("../game-music.js");
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(initial={},manual=false){
 const values=new Map(Object.entries(initial)),calls=[],sources=[],pending=[],gains=[],contexts=[];
 const element=()=>Object.assign(new EventTarget(),{value:"",textContent:"",setAttribute(k,v){this[k]=v;}});
 const els=Object.fromEntries(["musicToggle","musicVolume","musicStatus","musicVolumeValue"].map(k=>[k,element()]));
 const doc=Object.assign(new EventTarget(),{hidden:false,getElementById:k=>els[k]});
 const param=()=>({value:1,setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;},setTargetAtTime(v){this.value=v;},cancelScheduledValues(){}});
 class Audio{
  constructor(){this.state="suspended";this.currentTime=0;this.destination={};calls.push("context");contexts.push(this);}
  createGain(){const node={gain:param(),connect(){},disconnect(){}};gains.push(node);return node;}
  createBufferSource(){const source={loop:false,started:false,stopped:false,connect(){},disconnect(){},start(at,offset,length){this.started=true;this.startAt=at;this.offset=offset;this.length=length;},stop(at){this.stopped=true;this.stopAt=at;if(at===undefined)this.onended?.();}};sources.push(source);return source;}
  async decodeAudioData(data){return {data,duration:60};}
  async resume(){this.state="running";this.onstatechange?.();}
  async suspend(){this.state="suspended";}
  async close(){this.state="closed";}
 }
 const win=Object.assign(new EventTarget(),{AudioContext:Audio});
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)};
 const fetcher=(url,{signal})=>{calls.push(url);if(!manual)return Promise.resolve({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});
  return new Promise((resolve,reject)=>{const p={url,resolve:()=>resolve({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}),reject,signal};pending.push(p);signal.addEventListener("abort",()=>reject(Error("aborted")));});};
 const player=createMusic({win,doc,storage,fetcher});
 return {player,doc,win,els,values,calls,sources,pending,gains,contexts};
}
test("music defaults on, starts on first gesture and saves only device preferences",async()=>{
 const {player,doc,values,calls,sources,els}=fixture();
 player.scene("scanner");await tick();
 assert.equal(calls.length,0);assert.equal(els.musicToggle["aria-pressed"],"true");
 assert.match(els.musicStatus.textContent,/first tap/);
 doc.dispatchEvent(new Event("touchend"));await tick();assert.equal(player.status().playing,"scanner");
 assert.match(calls[1],/score-scanner\.mp3/);assert.equal(sources[0].loop,true);
 player.setVolume(70);assert.equal(values.get(keys.volume),"70");assert.equal(values.get(keys.enabled),"on");
 assert.deepEqual([...values.keys()].sort(),Object.values(keys).sort());
 player.setEnabled(false);await tick();assert.equal(player.status().playing,null);assert.ok(sources.every(s=>s.stopped));player.destroy();
});
test("explicit off remains off across refresh and all gestures; enabling starts current track",async()=>{
 const {player,doc,values,calls,els}=fixture({[keys.enabled]:"off",[keys.volume]:"45"});
 assert.equal(els.musicToggle["aria-pressed"],"false");
 for(const type of ["pointerdown","touchend","keydown","click"])doc.dispatchEvent(new Event(type));await tick();
 assert.deepEqual(calls,[]);assert.equal(player.status().enabled,false);
 player.scene("scanner");els.musicToggle.dispatchEvent(new Event("click"));await tick();
 assert.equal(player.status().playing,"scanner");assert.equal(player.status().volume,45);assert.equal(values.get(keys.enabled),"on");player.destroy();
});
test("remembered music requires a gesture and retires the previous loop on transition",async()=>{
 const {player,doc,calls,sources}=fixture({[keys.enabled]:"on",[keys.volume]:"50"});
 player.scene("home");await tick();assert.deepEqual(calls,[]);
 doc.dispatchEvent(new Event("pointerdown"));await tick();assert.equal(player.status().playing,"home");
 player.scene("scanner");await tick();assert.equal(player.status().playing,"scanner");assert.equal(sources[0].stopped,true);
 const count=calls.length;player.scene("scanner",true);await tick();assert.equal(calls.length,count);
 player.destroy();
});
test("discovery/result cues interrupt the loop once and return to the correct scene",async()=>{
 const {player,sources,calls}=fixture();player.setEnabled(true);await tick();
 player.scene("scanner");await tick();player.cue("discovery","scan-a","scanner");await tick();
 assert.equal(player.status().playing,"discovery");assert.equal(sources.at(-1).loop,false);
 const count=calls.length;player.cue("discovery","scan-a","scanner");await tick();assert.equal(calls.length,count);
 sources.at(-1).onended();await tick();assert.equal(player.status().playing,"scanner");assert.equal(calls.length,count,"return to decoded loop without a new download");
 player.scene("wild");await tick();player.cue("victory","secure-1","home");await tick();assert.equal(player.status().playing,"victory");
 player.scene("arena",true);await tick();assert.equal(player.status().playing,"arena");
 player.destroy();
});
test("fast navigation and hiding cancel pending fetches and resume the correct loop",async()=>{
 const {player,pending,doc,calls}=fixture({},true);player.setEnabled(true);await tick();
 assert.equal(pending.length,1);player.scene("wild");await tick();assert.equal(pending[0].signal.aborted,true);
 pending[1].resolve();await tick();assert.equal(player.status().playing,"wild");
 player.scene("scanner");await tick();doc.hidden=true;doc.dispatchEvent(new Event("visibilitychange"));await tick();
 assert.equal(pending.at(-1).signal.aborted,true);assert.equal(player.status().playing,null);
 doc.hidden=false;doc.dispatchEvent(new Event("visibilitychange"));await tick();assert.match(pending.at(-1).url,/score-scanner\.mp3/);
 pending.at(-1).resolve();await tick();assert.equal(player.status().playing,"scanner");
 player.destroy();
});
test("failed audio is isolated, retries on next gesture, and battle routing is distinct",async()=>{
 const {player,pending,doc}=fixture({},true);player.setEnabled(true);await tick();
 pending[0].reject(Error("network"));await tick();assert.equal(player.status().failed,true);
 doc.dispatchEvent(new Event("pointerdown"));await tick();pending.at(-1).resolve();await tick();assert.equal(player.status().playing,"home");player.destroy();
 for(const b of [{secretCode:"x"},{championship:true}])assert.equal(battleTrack(b),"boss");
 for(const b of [{towerFloor:1},{rivalLadder:true},{rivalNumber:4},{regionIndex:0},{storyTrial:0}])assert.equal(battleTrack(b),"rival");
 assert.equal(battleTrack({wildEncounter:true,regionIndex:null,storyTrial:null}),"wild");
 assert.equal(battleTrack({standardNumber:1,regionIndex:null,storyTrial:null}),"arena");
 for(const file of Object.values(paths)){const p=path.join(__dirname,"../assets/music",file);assert.ok(fs.statSync(p).size>10000);}
});

test("slow downloads keep the current loop playing, then schedule a bounded crossfade",async()=>{
 const {player,pending,sources,contexts,doc}=fixture({},true);
 player.setEnabled(true);await tick();pending[0].resolve();await tick();
 assert.equal(player.status().playing,"home");
 contexts[0].currentTime=4;
 player.scene("scanner");await tick();
 assert.equal(player.status().playing,"home");assert.equal(player.status().loading,true);assert.equal(sources[0].stopped,false);
 pending[1].resolve();await tick();assert.equal(player.status().playing,"scanner");
 assert.ok(sources[0].stopAt>4&&sources[0].stopAt<5);assert.equal(sources[1].started,true);
 player.scene("wild");await tick();const stale=pending.at(-1);
 player.scene("scanner");await tick();assert.equal(stale.signal.aborted,true);
 assert.equal(player.status().playing,"scanner");assert.equal(sources.length,2);
 player.scene("arena");await tick();pending.at(-1).reject(Error("network"));await tick();
 assert.equal(player.status().playing,"scanner");assert.equal(player.status().failed,true);
 doc.dispatchEvent(new Event("pointerdown"));await tick();pending.at(-1).resolve();await tick();
 assert.equal(player.status().playing,"arena");assert.equal(sources[0].stopAt,undefined,"older fading voice is stopped immediately");
 player.setEnabled(false);assert.ok(sources.every(source=>source.stopped));assert.equal(player.status().playing,null);
 player.destroy();
});
test("discovery cue returns to the same decoded loop at its previous playback position",async()=>{
 const {player,sources,contexts,calls}=fixture();player.setEnabled(true);await tick();
 player.scene("scanner");await tick();contexts[0].currentTime=13;
 player.cue("discovery","new-barcode","scanner");await tick();const downloads=calls.length;
 assert.equal(player.status().playing,"discovery");
 contexts[0].currentTime=16;sources.at(-1).onended();await tick();
 assert.equal(player.status().playing,"scanner");assert.equal(calls.length,downloads);
 assert.equal(sources.at(-1).offset,13);
 player.destroy();
});

const {createPlayer,layers,clips}=require("../battle-audio.js");
test("battle sounds have separate elemental samples, distinguish contact and never hit on a miss",()=>{
 const files=fs.statSync(path.join(__dirname,"../assets/sfx/battle-v2.mp3"));
 assert.ok(files.size>0&&files.size<700000);
 let previousEnd=0;
 for(const [start,length] of Object.values(clips)){
  assert.ok(length>0&&start>previousEnd);
  previousEnd=start+length;
 }
 const offsets=new Set();
 for(const type of "fire water earth electric frost leaf shadow light wind toxic metal psychic undead".split(" ")){
  const event={kind:"hit",side:"enemy",type,delay:340,critical:true};
  const [windup,element,impact]=layers(event);
  assert.equal(element.name,type);offsets.add(clips[type][0]);
  assert.ok(windup.time<element.time&&element.time<impact.time);
  assert.ok(windup.pan<0&&impact.pan>0);
  assert.equal(impact.time,.34);assert.equal(impact.name,"critical");
 }
 assert.equal(offsets.size,13);
 assert.deepEqual(layers({kind:"miss"}).map(p=>p.name),["miss"]);
 assert.equal(layers({kind:"hit",move:"Ember Bite"})[0].name,"bite");
 assert.equal(layers({kind:"hit",move:"Rift Breaker"})[0].name,"slam");
 assert.ok(layers({kind:"hit",resisted:true})[0].gain<layers({kind:"hit"})[0].gain);
 for(const delay of [1918,2050,2100]){
  const surge=layers({kind:"surge",type:"fire",delay});
  assert.equal(surge.find(p=>p.name==="burst").time,delay/1000);
 }
});
test("battle sounds share one download and the effects mixer, release skipped cues and stay silent when muted",async()=>{
 const rig=fixture(),ctx=new rig.win.AudioContext(),master=ctx.createGain();
 let enabled=false,volume=80,requests=0;
 rig.win.ScanbornSound={context:()=>enabled?ctx:null,output:()=>master,status:()=>({volume})};
 rig.win.document=rig.doc;
 rig.win.fetch=async()=>{requests++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}};
 const player=createPlayer(rig.win),event={kind:"surge",side:"enemy",type:"fire",delay:2100};
 await player.prepare();assert.equal(requests,0);
 enabled=true;await Promise.all([player.prepare(),player.prepare()]);
 assert.equal(requests,1);
 assert.equal(player.play(event),null);
 await ctx.resume();
 const oldCreate=ctx.createBufferSource.bind(ctx);
 ctx.createBufferSource=()=>Object.assign(oldCreate(),{playbackRate:{value:1}});
 const gain=ctx.createGain.bind(ctx),outputs=[];
 ctx.createGain=()=>Object.assign(gain(),{connect:dest=>outputs.push(dest)});
 const clip=player.play(event);
 assert.equal(rig.sources.length,6);assert.ok(outputs.every(dest=>dest===master));
 assert.equal(rig.sources.at(-1).startAt,2.1);
 player.play(event);assert.equal(rig.sources.length,6);
 clip.stop();assert.ok(rig.sources.every(s=>s.stopped));
 ctx.currentTime=1;
 volume=0;assert.equal(player.play(event),null);
 volume=50;rig.doc.hidden=true;assert.equal(player.play(event),null);
 rig.doc.hidden=false;enabled=false;assert.equal(player.play(event),null);
 assert.equal(rig.sources.length,6);
 enabled=true;player.play(event);player.stop();
 assert.equal(rig.sources.length,12);assert.ok(rig.sources.every(s=>s.stopped));
 assert.equal(requests,1);
});
test("an unavailable battle sound bank cannot hold up a turn or queue a late hit",async()=>{
 const ctx={state:"running"},win={document:{},ScanbornSound:{context:()=>ctx,output:()=>({}),status:()=>({volume:60})}};
 let calls=0;
 win.fetch=async()=>{calls++;return {ok:false}};
 const player=createPlayer(win);
 assert.equal(player.play({kind:"hit"}),null);
 await player.prepare();
 assert.equal(player.play({kind:"hit"}),null);
 assert.equal(calls,1);
});

const battleAudio=require("../battle-audio.js");
const gameplay=fs.readFileSync(path.join(__dirname,"../script.js"),"utf8");
function gameTable(id){
 const literal=gameplay.match(new RegExp("const "+id+"\\s*=\\s*(.*?);","s"));
 assert.ok(literal,"Missing game table "+id);
 return require("node:vm").runInNewContext("("+literal[1]+")",{},{timeout:1000});
}
function verifiedLayers(event){
 const parts=layers(event);
 assert.ok(parts.length>0&&parts.length<=16,JSON.stringify(event));
 for(const part of parts){
  assert.ok(Object.hasOwn(clips,part.name),"Unknown sample "+part.name);
  assert.ok(part.gain>0&&part.gain<=1&&part.rate>0&&part.rate<3&&part.time>=0&&Math.abs(part.pan)<=1,part.name);
 }
 return parts;
}
test("Insect and Warrior use different accents from the same bank without moving contact",()=>{
 const secondary=gameTable("secondaryTypes");
 for(const [monster,type,parts] of [
  ["Prismwing","insect",["wing","wing","snap"]],
  ["Gearmantis","insect",["wing","wing","snap"]],
  ["Knockturn","warrior",["swipe","strike","crack"]]
 ]){
  assert.equal(secondary[monster],type);
  for(const key of ["energy","wave","rush","burst"])for(const delay of [0,340]){
   const cue={kind:"hit",key,monster,type,delay,side:"enemy",critical:true};
   const voiced=verifiedLayers(cue),quiet=verifiedLayers({...cue,resisted:true});
   const offset=delay?1:0;
   assert.deepEqual(voiced.slice(offset,offset+3).map(p=>p.name),parts);
   assert.equal(voiced.find(p=>p.name==="critical").time,delay/1000);
   assert.ok(quiet.every((p,i)=>p.gain<voiced[i].gain));
   assert.deepEqual(verifiedLayers({...cue,kind:"miss"}).map(p=>p.name),["miss"]);
  }
 }
});
test("every registered Signature Surge has its own entrance, contact and reduced motion sequence",()=>{
 const {surges}=battleAudio,book=gameTable("surgeBook");
 for(const [monster,[move]]of Object.entries(book))assert.equal(surges[monster]?.[0],move,monster);
 const openings=new Set(),endings=new Set(),compactScores=new Set();
 for(const [monster,[move,type,...score]]of Object.entries(surges)){
  assert.ok(score.length>=4,move);
  openings.add(score.slice(0,2).map(c=>c[0]).join("/"));
  endings.add(score.slice(-2).map(c=>c[0]).join("/"));
  for(const delay of [340,1918,2050,2100]){
   const compact=delay===340;
   const event={kind:"surge",monster,move,type,delay,compact,side:"enemy"};
   const parts=verifiedLayers(event);
   assert.ok(parts.some(c=>c.time===delay/1000),move);
   assert.ok(parts.every(c=>c.time<=delay/1000),move);
   assert.deepEqual(parts,layers({...event,monster:undefined}),"name lookup "+move);
   assert.ok(parts[0].time<.3&&parts[0].pan<=0,move);
   if(compact){assert.equal(parts.length,3);compactScores.add(JSON.stringify(parts));}
  }
 }
 for(const set of [openings,endings,compactScores])assert.equal(set.size,Object.keys(surges).length);
 assert.equal(layers({kind:"hit",key:"surge"}).length,0);
});
test("move slots, all variants, family specials, tactics, field and conditions resolve to valid samples",()=>{
 const {field,passive,tactics,conditions,specials}=battleAudio;
 for(const [name,move] of Object.entries(gameTable("coreMoves"))){
  verifiedLayers({kind:"hit",key:name,move:move.name,type:move.energy?"electric":"neutral",delay:340});
 }
 for(const table of ["speciesMoveSpecializations","speciesTacticalMoves"]){
  for(const [monster,{key,name}]of Object.entries(gameTable(table)))
   verifiedLayers({kind:"hit",monster,key,move:name,delay:340});
 }
 for(const {name}of Object.values(gameTable("specialAbilities"))){
  assert.ok(specials[name],name);
  for(const kind of ["hit","heal","special"])verifiedLayers({kind,key:"special",move:name,delay:340});
 }
 const patterns=(kind,keys)=>{
  const seqs=keys.map(key=>JSON.stringify(verifiedLayers({kind,key})));
  assert.equal(new Set(seqs).size,keys.length,"Duplicate "+kind);
 };
 assert.deepEqual(Object.keys(tactics).sort(),Object.keys(gameTable("plans")).sort());
 assert.deepEqual(Object.keys(field).sort(),[...Object.keys(gameTable("weatherRules")),...Object.keys(gameTable("hazardRules")),"clear"].sort());
 patterns("field",Object.keys(field));patterns("tactic",Object.keys(tactics));
 patterns("hazard-trigger",Object.keys(gameTable("hazardRules")));
 patterns("status",Object.keys(gameTable("conditionRules")));
 patterns("passive",Object.keys(passive));
 assert.equal(Object.keys(conditions).length,Object.keys(gameTable("conditionRules")).length);
 for(const key of ["burn","bleeding","poison"])verifiedLayers({kind:"hurt",key});
});

const cries=require("../monster-cries.js");
test("every species has a Standard and a Radiant call with separate, non-overlapping audio",()=>{
 const profiles=gameTable("speciesProfiles");
 assert.deepEqual(Object.keys(cries.clips).sort(),Object.keys(profiles).sort());
 for(const [bank,file] of cries.files.entries()){
  const bytes=fs.statSync(path.join(__dirname,"..",file)).size;
  assert.ok(bytes<1600000);
  let last=0;
  for(const [name,pair] of Object.entries(cries.clips))for(const [form,[start,length]] of pair.entries()){
   if(cries.bankFor(name,form)!==bank)continue;
   const extended=form===1&&({Orcaldera:2.25,Pangavolt:2.36})[name];
   assert.ok(start-last>.15&&length>.75);
   if(extended)assert.equal(length,extended);
   else assert.ok(length<2.1);
   last=start+length;
  }
  assert.ok(last>0&&last<bytes*8/112000);
 }
});
function cryRig(){
 const {win,doc,sources}=fixture();
 const ctx=new win.AudioContext(),master=ctx.createGain(),requests=[];
 ctx.decodeAudioData=async data=>({data,duration:106});
 win.document=doc;
 win.ScanbornSound={context:()=>ctx,output:()=>master,status:()=>({volume:85})};
 win.fetch=async file=>{
  requests.push(file);
  return {ok:true,arrayBuffer:async()=>file};
 };
 return {win,ctx,doc,sources,requests,player:cries.createCries(win)};
}
test("cries share both downloads, play the selected form, stagger entrances and replace only the switching side",async()=>{
 const {ctx,requests,player,sources}=cryRig();
 await ctx.resume();
 await Promise.all([player.prepare(),player.prepare()]);
 assert.deepEqual(requests,[cries.files[0]]);
 assert.equal(await player.discovery("constructor"),false);
 assert.equal(await player.discovery({name:"Emberfang"}),true);
 assert.deepEqual(await player.entrance("Tideclaw",{name:"Hypnook",radiant:true}),[true,true]);
 assert.equal(sources[0].stopped,true);
 assert.equal(sources[1].offset,cries.clips.Tideclaw[0][0]);
 assert.equal(sources[2].buffer.data,cries.files[1]);
 assert.equal(sources[2].offset,cries.clips.Hypnook[1][0]);
 assert.ok(sources[2].startAt>=sources[1].startAt+sources[1].length);
 assert.equal(await player.switchIn("Blazetail","player"),true);
 assert.ok(sources[1].stopped&&!sources[2].stopped);
 player.stop("battle");
 assert.ok(sources.every(x=>x.stopped));
 assert.equal(await player.dex({name:"Rimebell",radiant:true}),true);
 assert.deepEqual(requests,cries.files.slice(0,2));
 player.stop("discovery");
 assert.ok(!sources.at(-1).stopped);
 player.stop("dex");
 assert.ok(sources.at(-1).stopped);
});
test("every form finishes its call before the other side, including wild-first entrances",async()=>{
 const {ctx,player,sources}=cryRig();
 await ctx.resume();
 for(const [name,forms] of Object.entries(cries.clips))for(const [i,[offset,duration]] of forms.entries()){
  const lead={name,radiant:i===1};
  for(const wildFirst of [false,true]){
   const [left,right]=wildFirst?['Gustrel',lead]:[lead,'Gustrel'];
   assert.deepEqual(await player.entrance(left,right,{wildFirst}),[true,true]);
   const [first,second]=sources.slice(-2);
   assert.deepEqual([first.offset,first.length],[offset,duration]);
   assert.equal(first.startAt,ctx.currentTime);
   assert.equal(second.offset,cries.clips.Gustrel[0][0]);
   assert.ok(second.startAt>=first.startAt+first.length,name);
   assert.ok(second.startAt-first.startAt-first.length<.1);
   player.stop('battle');
   assert.ok(first.stopped&&second.stopped);
  }
 }
});
test("a cold wild bank plays before a cached partner and late loads cannot revive cancelled calls",async()=>{
 for(const mode of ['slow','cancelled','failed','hidden','replacement']){
  const {win,ctx,player,sources,doc}=cryRig();
  await ctx.resume();await player.prepare('Tideclaw');
  let finish;
  win.fetch=file=>new Promise(resolve=>{finish=()=>resolve({ok:mode!=='failed',arrayBuffer:async()=>file})});
  const start=player.entrance('Tideclaw',{name:'Pangavolt',radiant:true},{wildFirst:true});
  await tick();assert.equal(sources.length,0);
  ctx.currentTime=.9;
  if(mode==='cancelled')player.stop('battle');
  if(mode==='hidden')doc.hidden=true;
  if(mode==='replacement')await player.entrance('Emberfang','Abyssalord');
  finish();
  if(mode==='slow'){
   assert.deepEqual(await start,[true,true]);
   assert.equal(sources[0].startAt,.9);
   assert.equal(sources[0].offset,cries.clips.Pangavolt[1][0]);
   assert.ok(sources[1].startAt>=.9+cries.clips.Pangavolt[1][1]);
   await player.switchIn('Emberfang','player');
   assert.ok(!sources[0].stopped&&sources[1].stopped);
  }else if(mode==='failed'){
   assert.deepEqual(await start,[true,false]);
   assert.equal(sources.length,1);assert.equal(sources[0].startAt,.9);
  }else{
   assert.deepEqual(await start,[false,false]);
   assert.equal(sources.length,mode==='replacement'?2:0);
  }
 }
});
test("missing, hidden, muted and dismissed monster calls cannot leak into a later screen",async()=>{
 const {ctx,win,doc,sources,requests,player}=cryRig();
 await ctx.resume();
 doc.hidden=true;
 assert.equal(await player.dex("Tideclaw"),false);
 doc.hidden=false;
 win.ScanbornSound.status=()=>({volume:0});
 await player.prepare();
 assert.equal(await player.discovery("Emberfang"),false);
 assert.deepEqual(requests,[]);
 win.ScanbornSound.status=()=>({volume:60});
 let finish;
 win.fetch=()=>new Promise(resolve=>{finish=()=>resolve({ok:true,arrayBuffer:async()=>new ArrayBuffer(8)});});
 const waiting=player.dex("Emberfang");
 player.stop("dex");
 finish();
 assert.equal(await waiting,false);
 win.fetch=async()=>{throw Error("offline");};
 assert.equal(await player.switchIn({name:"Emberfang",radiant:true},"player"),false);
 assert.equal(sources.length,0);
 assert.equal(await player.discovery("Emberfang"),true);
});

test("soundtrack inventory matches the fourteen loops and three one-shot cues",async()=>{
 const expectedLoops="home town coast grove forge sky deep vault scanner wild arena rival online boss".split(" ");
 const events=["discovery","victory","defeat"];
 const dir=path.join(__dirname,"../assets/music");
 assert.deepEqual(Object.keys(paths).sort(),[...expectedLoops,...events].sort());
 assert.equal(new Set(Object.values(paths)).size,17);
 assert.deepEqual(fs.readdirSync(dir).filter(x=>x.endsWith(".mp3")).sort(),Object.values(paths).sort());
 const {player,sources}=fixture();
 player.unlock();await tick();
 for(const track of expectedLoops){
  player.scene(track,true);await tick();
  assert.equal(player.status().playing,track);assert.equal(sources.at(-1).loop,true);
 }
 for(const track of events){
  player.cue(track,null,"town");await tick();
  assert.equal(player.status().playing,track);assert.equal(sources.at(-1).loop,false);
  sources.at(-1).onended();await tick();
  assert.equal(player.status().playing,"town");
 }
 player.destroy();
});
test("guardians, training, Riven, online matches and mid-fight bosses get the right theme",()=>{
 for(const [arenaEncounter,track] of [
  [{training:true},"wild"],[{id:"escape:5"},"wild"],[{id:"riven"},"rival"],
  [{id:"duel:nella"},"rival"],[{id:"route:2:2",trainer:"Rumi"},"rival"],
  [{id:"duel:sovereign",boss:true},"boss"],[{id:"finale",boss:true},"boss"],
  [{legendaryTrial:{}},"boss"],[{drill:{}},"arena"]
 ])assert.equal(battleTrack({arenaEncounter}),track);
 const b={rivalLadder:true,rivalSquad:[{}, {boss:true}],activeRivalIndex:0};
 assert.equal(battleTrack(b),"rival");b.activeRivalIndex=1;
 assert.equal(battleTrack(b),"boss");assert.equal(battleTrack({online:true}),"online");
});
test("overlapping calls duck the music once without changing the saved volume",async()=>{
 const {player,gains,contexts,values}=fixture();player.unlock();await tick();player.setVolume(67);
 const changes=[];gains[1].gain.setTargetAtTime=(value,time)=>changes.push([value,time]);
 player.duck(1);contexts[0].currentTime=.2;player.duck(.4);player.duck(2);
 assert.deepEqual(changes,[[.54,0],[1,1],[.54,.2],[1,2.2]]);
 assert.equal(values.get(keys.volume),"67");assert.equal(gains[0].gain.value,.67);
 player.destroy();
});
test("a missed fanfare returns to the intended scene and never replays on a later tap",async()=>{
 const {player,pending,doc}=fixture({},true);
 player.scene("boss");player.unlock();await tick();pending[0].resolve();await tick();
 player.cue("victory","result","town");await tick();pending[1].reject(Error("offline"));await tick();
 assert.match(pending[2].url,/score-town/);pending[2].resolve();await tick();
 doc.dispatchEvent(new Event("pointerdown"));await tick();assert.equal(pending.length,3);
 assert.equal(player.status().playing,"town");player.destroy();
});


const batch68=["Spirlock","Skirmusk","Aureign","Orcaldera","Pangavolt"];
const batch63=["Tundrum","Maplance","Galemur","Solotl","Brontide"];
for(const [bank,roster] of [[2,["Sicklecap","Phantarc","Spartant","Ginkata","Wickid"]],[3,batch63],[4,batch68]])
test("cry bank "+bank+" selects the correct form on discovery, entry, switches and BornDex taps without loading other banks",async()=>{
 const {ctx,requests,player,sources}=cryRig();
 await ctx.resume();
 await Promise.all(roster.map(name=>player.prepare({name,radiant:true})));
 assert.deepEqual(requests,[cries.files[bank]]);
 for(const name of roster){
  const radiant={name,radiant:true};
  assert.equal(await player.discovery(name),true);
  assert.equal(sources.at(-1).offset,cries.clips[name][0][0]);
  assert.deepEqual(await player.entrance(name,radiant),[true,true]);
  assert.equal(sources.at(-2).offset,cries.clips[name][0][0]);
  assert.equal(sources.at(-1).offset,cries.clips[name][1][0]);
  assert.ok(await player.switchIn(radiant,"player"));
  assert.equal(sources.at(-1).offset,cries.clips[name][1][0]);
  assert.ok(await player.dex(radiant));
  assert.equal(sources.at(-1).offset,cries.clips[name][1][0]);
 }
 assert.equal(requests.length,1);
 assert.ok(sources.every(s=>s.buffer.data===cries.files[bank]));
 player.stop();
});
test("every new move recording covers its own form, shared battle slots and individual special and Surge",async()=>{
 const {performances,performancePath,recordedMove}=battleAudio;
 const moves=gameTable("speciesMoves"),specials=gameTable("specialAbilities");
 const {ctx,win,sources,requests}=cryRig();
 const player=createPlayer(win);
 const orig=ctx.createBufferSource.bind(ctx);
 ctx.createBufferSource=()=>Object.assign(orig(),{playbackRate:{value:1}});
 await ctx.resume();
 await player.prepare();
 assert.equal(requests.length,1);
 await player.prepareVoice("Knockturn",true);
 assert.equal(requests.length,1);
 const paths=new Set();
 for(const monster of [...batch63,...batch68])assert.ok(performances[monster]?.reactions,monster);
 for(const [monster,{slots,split,reactions}] of Object.entries(performances)){
  const mythical=monster==="Aureign",id=mythical?"mythaureign":monster.toLowerCase();
  assert.equal(slots.physical[0],moves[id][mythical?2:0]);
  assert.equal(slots.energy[0],moves[id][mythical?5:3]);
  assert.equal(slots.special[0],specials[id].name);
  assert.equal(slots.surge[0],battleAudio.surges[monster][0]);
  for(const table of ["speciesMoveSpecializations","speciesTacticalMoves"]){
   const {key,name}=gameTable(table)[monster];
   assert.equal(slots[key][0],name,monster+" "+key);
  }
  assert.equal(Object.keys(slots).length,17);
  assert.equal(split,["Spartant","Ginkata","Wickid",...batch63,...batch68].includes(monster));
  if(reactions)assert.deepEqual(Object.keys(reactions),["0","17","18","19","20"]);
  for(const radiant of [false,true]){
   const file=performancePath(monster,radiant);
   assert.equal(file.includes("-radiant-"),radiant&&split);
   paths.add(file);
   const bytes=fs.statSync(path.join(__dirname,"..",file)).size;
   // Keep the original 320 KB move budget. The five additional reaction
   // clips share this request and bring its total budget to 400 KB.
   assert.ok(bytes<(reactions?400000:320000)&&bytes>240000);
   await Promise.all([player.prepareVoice(monster,radiant),player.prepareVoice(monster,radiant)]);
   let end=0;
   for(const [key,[move,start,length]] of Object.entries(slots)){
    assert.ok(start-end>.14&&length>.4&&start+length<bytes*8/96000);
    end=start+length;
    const kind=key==="surge"?"surge":key==="guard"||move==="Fortify"?"guard":
      ["Healing Winds","Shield Lock","Icebound Heart","Kindled Chorus","Vault Seal","Plate Reset","Team Heal"].includes(move)?"heal":"hit";
    const event={monster,radiant,move,key,kind,delay:key==="surge"?2050:340};
    assert.equal(recordedMove(event),slots[key]);
    assert.equal(recordedMove({...event,kind:"miss"}),undefined);
    assert.equal(recordedMove({...event,compact:true}),undefined);
    assert.equal(recordedMove({...event,delay:0}),undefined);
    ctx.currentTime+=4;
    const group=player.play(event),source=sources.at(-1);
    assert.equal(group.recording,true);
    assert.equal(source.buffer.data,file);
    assert.equal(source.offset,start);
    assert.equal(source.startAt,ctx.currentTime);
    group.stop();
    assert.ok(source.stopped);
   }
   assert.ok(end*96000/8<320000,monster+" move budget");
   for(const [id,[name,start,length]] of Object.entries(reactions||{})){
    assert.ok(start-end>.14&&length>.4&&start+length<bytes*8/96000,name);
    end=start+length;
    ctx.currentTime+=4;
    const group=player.reaction(monster,radiant,Number(id),"player"),source=sources.at(-1);
    assert.equal(group.recording,true);
    assert.equal(source.buffer.data,file);
    assert.equal(source.offset,start);
    assert.equal(source.startAt,ctx.currentTime);
    group.stop();
    assert.ok(source.stopped);
   }
  }
 }
 assert.equal(paths.size,28);
 assert.equal(requests.length,29);
 assert.equal(recordedMove({monster:"Wickid",kind:"guard",move:"Wing Rattle",key:"cleave",delay:340}),undefined);
});
test("reaction cues use the mounted voice only and skip muted or missed reactions",async()=>{
 const {ctx,win,doc,sources,requests}=cryRig(),player=createPlayer(win);
 const orig=ctx.createBufferSource.bind(ctx);
 ctx.createBufferSource=()=>Object.assign(orig(),{playbackRate:{value:1}});
 await ctx.resume();await player.prepare();
 player.reaction("Tundrum",true,17,"enemy");
 assert.equal(requests.length,1);
 await player.prepareVoice("Tundrum",true);
 player.reaction("Wickid",true,17,"player");
 player.reaction("Tundrum",false,17,"enemy");
 player.reaction("Tundrum",true,15,"enemy");
 doc.hidden=true;player.reaction("Tundrum",true,17,"enemy");
 doc.hidden=false;
 assert.equal(sources.length,0);
 assert.equal(requests.length,2);
 assert.ok(player.reaction("Tundrum",true,17,"enemy").recording);
 player.reaction("Tundrum",true,17,"enemy");
 assert.equal(sources.length,1);
 player.stop();
 assert.ok(sources[0].stopped);
});
test("slow form downloads play existing fallback sounds once and never start a late recording",async()=>{
 const {ctx,win,sources}=cryRig(),player=createPlayer(win),orig=ctx.createBufferSource.bind(ctx);
 ctx.createBufferSource=()=>Object.assign(orig(),{playbackRate:{value:1}});
 await ctx.resume();await player.prepare();
 let finish;
 win.fetch=file=>new Promise(resolve=>{finish=()=>resolve({ok:true,arrayBuffer:async()=>file});});
 const cue={monster:"Wickid",kind:"hit",move:"Wing Rattle",key:"cleave",delay:340};
 const pending=player.prepareVoice(cue.monster);
 const first=player.play(cue);
 assert.ok(first&&!first.recording);
 const count=sources.length;
 assert.ok(count>0&&sources.every(s=>s.buffer.data==="assets/sfx/battle-v2.mp3"));
 finish();await pending;
 assert.equal(sources.length,count);
 ctx.currentTime=4;
 assert.equal(player.play(cue).recording,true);
 assert.equal(sources.length,count+1);
 player.stop();
 assert.ok(sources.every(s=>s.stopped));
});
