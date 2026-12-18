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
  createBufferSource(){const source={loop:false,started:false,stopped:false,connect(){},disconnect(){},start(at,offset){this.started=true;this.startAt=at;this.offset=offset;},stop(at){this.stopped=true;this.stopAt=at;if(at===undefined)this.onended?.();}};sources.push(source);return source;}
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
 assert.match(calls[1],/V2-02-Scanner/);assert.equal(sources[0].loop,true);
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
 doc.hidden=false;doc.dispatchEvent(new Event("visibilitychange"));await tick();assert.match(pending.at(-1).url,/V2-02-Scanner/);
 pending.at(-1).resolve();await tick();assert.equal(player.status().playing,"scanner");
 player.destroy();
});
test("failed audio is isolated, retries on next gesture, and battle routing is distinct",async()=>{
 const {player,pending,doc}=fixture({},true);player.setEnabled(true);await tick();
 pending[0].reject(Error("network"));await tick();assert.equal(player.status().failed,true);
 doc.dispatchEvent(new Event("pointerdown"));await tick();pending.at(-1).resolve();await tick();assert.equal(player.status().playing,"home");player.destroy();
 for(const b of [{secretCode:"x"},{championship:true},{towerFloor:1},{rivalLadder:true},{rivalNumber:4},{regionIndex:0},{storyTrial:0}])assert.equal(battleTrack(b),"rival");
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
