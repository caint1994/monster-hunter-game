// Field sound is scheduled in the audio clock. Gesture unlock for mobile Safari.
(function(W){
'use strict';
const mix=(a,b,t)=>a+(b-a)*t,clamp=v=>Math.min(1,Math.max(0,v)),rnd=Math.random;
const box=document.getElementById('audio7');
// All nodes belong to this iframe, but the context and volume belong to the game.
const sound=()=>{try{return W.parent?.ScanbornSound}catch{return null}};
let ctx,master,beds,noise,enabled=true,last=-10,serial=0,voice=null,lastStep=-10,nextBird=0,nextCog=0,nextWater=0,locationKey='',territory='',lastCall='';
const cache=new Map(),sources=new Set();
function permitted(){
 const settings=sound()?.status?.();
 return enabled&&settings?.enabled===true&&settings.volume!==0
}
let displayed;
function updateLabel(active=permitted()){
 if(!box||active===displayed)return;
 displayed=active;
 const msg=active?'Mute field sound':'Turn on field sound';
 box.setAttribute('aria-pressed',String(active));box.setAttribute('aria-label',msg);box.title=msg;box.classList.toggle('silent7',!active)
}
function sleep(){
 stopVoice();
 if(!ctx)return;
 for(const node of sources){try{node.stop();node.disconnect()}catch{}}
 sources.clear();master?.disconnect();ctx=master=beds=noise=null;
 lastStep=lastEnv=last=-10;nextBird=nextCog=nextWater=0
}
function unlock(e){
 if(!permitted()||document.hidden||e?.repeat)return;
 try{
  const mixer=sound();
  if(e?.isTrusted)mixer.unlock?.();
  const next=mixer.context();
  if(ctx&&ctx!==next)sleep();
  if(!ctx){
   if(!next||!mixer.output(next))return;
   ctx=next;master=ctx.createGain();master.gain.value=.66;master.connect(mixer.output(ctx));
   noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*2.3),ctx.sampleRate);
   const w=noise.getChannelData(0);
   for(let i=0;i<w.length;i++)w[i]=rnd()*2-1;
   beds=[['lowpass',720,.37],['bandpass',3900,.31],['lowpass',260,.17],['bandpass',170,1.2]].map(([type,hz,q],i)=>{
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();
    src.buffer=noise;src.loop=true;src.playbackRate.value=.65+i*.119;
    filter.type=type;filter.frequency.value=hz;filter.Q.value=q;g.gain.value=0;
    src.connect(filter);filter.connect(g);g.connect(master);sources.add(src);src.start(0,i*.31);return g.gain
   });
   last=-10
  }
 }catch{sleep();enabled=false;updateLabel()}
}
function toggle(event){
 const settings=sound()?.status?.();
 if(!settings?.enabled){updateLabel();toast('Turn on sound in Game settings first.');return}
 if(settings.volume===0){updateLabel();toast('Raise sound volume in Game settings first.');return}
 enabled=!enabled;updateLabel();
 if(!enabled){
  sleep();
  // Companion and sighting calls use the parent's preview channel.
  try{W.parent?.ScanbornCries?.stop?.('dex')}catch{}
 }else{unlock(event);play('on')}
}
function shape(freq,end,amp,d,type='sine',wait=0,q=.82){
 const t=ctx.currentTime+wait,src=type==='air'?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain();
 let f;
 if(type==='air'){
  src.buffer=noise;src.loop=true;src.playbackRate.value=.84+rnd()*.25;
  const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.Q.value=q;f=bp.frequency;src.connect(bp);bp.connect(g)
 }else{src.type=type;f=src.frequency;src.connect(g)}
 f.setValueAtTime(freq,t);f.exponentialRampToValueAtTime(end,t+d);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+Math.min(.056,d*.125));g.gain.exponentialRampToValueAtTime(.0001,t+d);
 sources.add(src);g.connect(master);if(type==='air')src.start(t,rnd());else src.start(t);src.stop(t+d+.02);src.onended=()=>{sources.delete(src);src.disconnect();g.disconnect()}
}
function stopVoice(){
 serial++;if(voice){try{voice.stop()}catch{}voice=null}
}
// A skipped shot or a suspended world must never start a late voice.
async function ending(id){
 const i=W.GuardianStories?.findIndex(o=>o.id===id)??-1;
 if(i<0||i>=14)return;
 stopVoice();const token=serial,context=ctx;
 try{
  if(!cache.has(i)){
   const file='../assets/story/guardian-'+String(i+1).padStart(2,'0')+'.mp3';
   cache.set(i,fetch(file).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()})
     .then(b=>new Promise((ok,fail)=>context.decodeAudioData(b,ok,fail))));
   if(cache.size>3)cache.delete(cache.keys().next().value)
  }
  const buf=await cache.get(i);
  if(token!==serial||!permitted()||document.hidden||ctx!==context)return;
  const src=voice=ctx.createBufferSource();src.buffer=buf;
  const gain=ctx.createGain();gain.gain.value=.72;src.connect(gain);gain.connect(master);src.start();
  src.onended=()=>{src.disconnect();gain.disconnect();if(voice===src)voice=null}
 }catch{cache.delete(i);if(token===serial&&ctx&&permitted())play('win')}
}
function play(cue,name,rad){
 if(!permitted()||document.hidden)return;
 if(!ctx)unlock();
 if(!ctx)return;
 try{
  switch(cue){
   case 'ending':return ending(name);
   case 'cry':
    if(name===lastCall&&ctx.currentTime-last<.36)return;
    lastCall=name;last=ctx.currentTime;return chartHost.wildCry?.(name);
   case 'call':return chartHost.cry?.(name||chartHost.lead?.name,!!rad);
   case 'on':shape(1200,1700,.05,.14);break;
   case 'tap':shape(480,270,.04,.065,'triangle');break;
   case 'scan':shape(680,2170,.08,.53);shape(1800,3300,.062,.33,'air',.24);shape(2110,1910,.07,.16,'sine',.64);break;
   case 'collect':case 'win':case 'arrive':
    shape(720,1420,.105,.41);for(let i=0;i<5;i++)shape(2020+i*387,1930+i*393,.041,.56+i*.08,'sine',.062*i);break;
   case 'switch':case 'interact':shape(1400,370,.18,.1,'air');shape(135,62,.18,.24,'triangle',.078);shape(2890,1310,.15,.12,'air',.13);break;
   case 'guard':shape(484,280,.12,.3,'triangle');shape(1320,1100,.08,.27);shape(2800,800,.22,.16,'air');break;
   case 'surge':shape(140,1170,.095,.38,'triangle');shape(680,4300,.36,.54,'air');shape(151,34,.39,.78,'sine',.22);shape(2100,87,.49,.76,'air',.26);break;
   case 'strike':shape(4100,280,.22,.21,'air');shape(193,51,.21,.23,'sine',.077);shape(2140,514,.22,.13,'air',.086);break;
   case 'horn':shape(148,139,.13,1.64,'triangle');shape(299,279,.047,1.55,'sine',.04);shape(920,217,.19,1.8,'air');break;
   case 'loss':shape(520,75,.22,1.76,'air');shape(120,38,.16,.88);break;
   case 'alert':shape(880,1310,.06,.17);break;
   case 'step':{
    const at=ctx.currentTime;if(at-lastStep<.075)break;lastStep=at;
    const wet=/coast|reef|undersea|fen|cove/.test(locationKey);
    const boot=/spire|city|iron|lab|arena/.test(locationKey);
    shape(120+rnd()*50,49,.074,.12);shape(wet?3700:boot?1450:2600,wet?800:330,.109,.106,'air',.01);
    if(wet)shape(750,2250,.036,.08,'sine',.053);break
   }
  }
 }catch{}
}
let lastEnv=-1;
function tick(){
 if(chartHost.paused||document.hidden)return;
 // Opening Settings releases the field context. Refresh the button even
 // when returning with global sound disabled or the volume at zero.
 const active=permitted();
 updateLabel(active);
 if(!active||ctx&&ctx!==sound()?.context()){
  if(ctx)sleep();return
 }
 if(!ctx){unlock();if(!ctx)return}

 const t=ctx.currentTime;if(t-lastEnv<.19)return;lastEnv=t;
 const hush=modal?.type==='dialogue'?.56:1;
 const k=locationKey=scene==='trail'?(['coast','reef','ember','wood','spire','pass','reach','iron','fen','coast','starfall','undersea','ember','wellspring','ascent'][progress?.roads?.active]||territory):scene,x=player.x,y=player.y;
 const coast=/coast|reef|cove|dusk|starfall|undersea|nightferry|fen|wellspring|shrine|beacon|sea/.test(k);
 const forge=/ember|iron|kiln|crucible|spire|foundry|heart|mine/.test(k);
 const breeze=/pass|reach|ice|ascent|summit|awakening|wind|sky/.test(k);
 const near=(a,b,r)=>clamp(1-Math.hypot(x-a,y-b)/r);
 const rush=k==='city'?Math.max(near(6,17,12),.7*near(22,16,7),clamp((y-26)/10)):coast?.69:0;
 const machine=k==='city'?near(17,17,10):forge?.73:k==='lab'?.5:0;
 const v=[(.018+(breeze?.105:.033))*(.82+.18*Math.sin(.82*t)),.075*rush*(.74+.26*Math.cos(1.36*t)),rush*.17,machine*.087*(.67+.33*Math.sin(5.5*t))];
 beds.forEach((a,i)=>a.setTargetAtTime(v[i]*hush,t,.23));
 if(hush!==1)return;
 if(t>nextBird&&/city|wood|coast|wellspring|reach/.test(k)){
  const h=1900+rnd()*880;shape(h,1.46*h,.02,.17);shape(h*1.28,h*.88,.018,.27,'sine',.135);nextBird=t+6+rnd()*8
 }
 if(t>nextCog&&machine>.21){shape(810,228,.115*machine,.19,'air');shape(226,140,.044*machine,.285,'triangle',.12);nextCog=t+(forge?.66:1.35)}
 if(t>nextWater&&rush>.12){shape(740+rnd()*170,1960,.022*rush,.132);shape(1280,420,.081*rush,.71,'air');nextWater=t+.59+rnd()*2}
}
for(const ev of ['pointerdown','touchend','keydown'])W.addEventListener(ev,unlock,{passive:true,capture:true});
box?.addEventListener('click',toggle);
document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep()});
W.addEventListener('pagehide',()=>{sleep();cache.clear()});
updateLabel();
W.Sfx7={tick,play,sleep,stopVoice,get enabled(){return permitted()},area(k,n){territory=(n>=0?['coast','reef','ember','wood','spire','pass','reach','iron','fen','coast','starfall','undersea','ember','wellspring','ascent'][n]:k)||k}};
})(window);
