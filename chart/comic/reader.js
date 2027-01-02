// The Lost Chart · story cutscenes and Journal replays.
// Each call owns ONLY its inclusive span of the raw screenplay. Gameplay and
// reward callbacks are deliberately outside this module.
import {story,chapters,partners,createScene,pageSizes,poster,printPage,panelDraw,paint,notesFor,getArtKeys,sounds,balloons} from './ink.js?v=20270102-chart16';

import {artURL,portrait,fonts as fontURLs,mediaBytes} from './media.js?v=20270102-chart16';
export {lyraURL,coverURL} from './media.js?v=20270102-chart16';

const makeCanvas=(w,h)=>{const c=document.createElement('canvas'); c.width=w;c.height=h;return c};
const two=n=>('0'+n).slice(-2);
async function image(key){
 const local=portrait(key,partners);
 const url=local||await artURL(key);
 return new Promise((resolve,reject)=>{
  const el=new Image();
  el.onload=()=>resolve(el);
  el.onerror=()=>reject(new Error('Could not open '+key));
  el.src=url
 })
}
// All controls remain available while the network is slow. A timeout also
// lets autoplay continue in caption-only mode if part of the art is offline.
function within(promise,ms){
 let timeout;
 const limit=new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Comic asset timeout')),ms)});
 return Promise.race([promise,limit]).finally(()=>clearTimeout(timeout))
}
let fontLoad;
function fonts(){
 if(!fontLoad)fontLoad=Promise.all(fontURLs.map(async ([key,url])=>{
  try {
   const f=new FontFace('Signal'+key,'url("'+url+'")');
   await within(f.load(),3500);document.fonts.add(f)
  }catch{}
 }));
 return fontLoad
}

// A page boundary and a story trigger are independent. Regroup later strips
// around the exact hand-off to the scan, either battle, or the 3D map.
export function segment({scene=0,from=0,to=Infinity,state:saved={},first=saved.first,form=saved.form,partner=saved.partner,partnerForm=saved.partnerForm}={}){
 scene=Number(scene);
 if(!story.scenes[scene])throw RangeError('Unknown comic scene '+scene);
 const known=v=>Object.keys(partners).find(k=>k.toLowerCase()===String(v).toLowerCase());
 // The Journal and live readers use a private branch snapshot. In particular,
 // a change during replay cannot mutate the game's choices or current party.
 first=known(first)||'Emberfang';
 const state={first,partner:known(partner)||first,form:+(Number(form)===1),partnerForm:+(Number(partnerForm??saved.form??form)===1)};
 for(const k of ['history','help','chart','tag',...Object.keys(story.choices)]){
  const initial=k==='help'||k==='chart'||k==='tag'?1:0;
  state[k]=+(Number(saved[k]??initial)===1)
 }
 const list=createScene(scene,state).filter(b=>b.refs.some(([i,j])=>i===scene&&j>=from&&j<=to));
 const pages=[];
 if(scene<2){
  for(const b of list){
   if(!pages.length||Math.floor(pages.at(-1)[0].o/5)!==Math.floor(b.o/5))pages.push([]);
   pages.at(-1).push(b)
  }
 }else if(list.length){
  // Use the approved spreads for intact scenes. Short sections on either
  // side of an exploration or battle handoff may need a one-panel spread.
  const sizes=scene>=5?pageSizes(list):[];
  if(!sizes.length){
   const count=Math.max(1,Math.round(list.length/4.15),Math.ceil(list.length/5));
   for(let n=0;n<count;n++)sizes.push(Math.floor((n+1)*list.length/count)-Math.floor(n*list.length/count))
  }
  let offset=0;
  for(const length of sizes){
   const pg=list.slice(offset,offset+length);
   offset+=length;
   if(!pg[0].cues.some(q=>q[1]==='paper'))pg[0].cues=[[0,'paper',.27],...pg[0].cues];
   pages.push(pg)
  }
 }
 pages.forEach((pg,n)=>pg.forEach((b,m)=>{b.page=n;b.scenePage=n;b.pos=m}));
 return {state,list,pages,scene,info:story.scenes[scene]}
}

let context;
const samples=new Map();
export function soundContext(){
 if(!window.AudioContext&&!window.webkitAudioContext)return;
 try {
  if(!context||context.state==='closed'){context=new (window.AudioContext||window.webkitAudioContext)();samples.clear()}
  if(context.state!=='running')context.resume().catch(()=>{});
  return context
 }catch{}
}
function sample(ac,name){
 if(!samples.has(name))samples.set(name,
  mediaBytes('sound/'+sounds[name]).then(a=>ac.decodeAudioData(a)).catch(()=>{samples.delete(name);return null})
 );
 // Long sessions should not keep decoded audio for every chapter alive.
 if(samples.size>18)samples.delete(samples.keys().next().value);
 return samples.get(name)
}
function soundBank(){
 const voices=new Set();
 let serial=0,ambience=null;
 function stop(voice,delay=.05){
  if(!voice)return;
  const {src,g}=voice;
  try{
   const now=g.context.currentTime;
   g.gain.cancelScheduledValues(now);g.gain.setValueAtTime(g.gain.value,now);
   g.gain.linearRampToValueAtTime(.00001,now+delay);src.stop(now+delay+.01)
  }catch{}
 }
 function clear(all=true){
  ++serial;
  voices.forEach(v=>stop(v));voices.clear();
  if(all){stop(ambience,.12);ambience=null}
 }
 function cue(b,elapsed){
  clear(false);
  const ac=soundContext();
  if(!ac)return;
  const ticket=serial;
  const play=async(name,gain,offset,loop)=>{
   const buf=await sample(ac,name);
   if(ticket!==serial||!buf||ac.state==='closed')return;
   const lateness=elapsed()-offset;
   if(!loop&&lateness>Math.max(.35,buf.duration))return;
   const src=ac.createBufferSource(),g=ac.createGain(),time=ac.currentTime;
   src.buffer=buf;src.loop=loop;src.connect(g);g.connect(ac.destination);
   const voice={src,g,name};
   if(loop){
    stop(ambience,.22);ambience=voice;
    g.gain.setValueAtTime(.00001,time);g.gain.linearRampToValueAtTime(gain,time+.35)
   }else{g.gain.value=gain;voices.add(voice)}
   src.onended=()=>{voices.delete(voice);src.disconnect();g.disconnect()};
   src.start(time+Math.max(0,-lateness),!loop&&lateness>.3?Math.min(lateness,buf.duration*.95):0)
  };
  if(ambience?.name!==b.bed[0])play(...b.bed,0,true);
  // A knock belongs to the player. Never play it as a timed sound cue.
  for(const [at,k,v] of b.cues)if(k!==b.knock)play(k,v,at,false)
 }
 return {cue,clear}
}

const css=`
:host{all:initial;position:fixed;inset:0;z-index:2147483600;display:block;isolation:isolate;color-scheme:dark;overscroll-behavior:none;touch-action:none}
*{box-sizing:border-box}
[hidden]{display:none!important}
#issue{position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr) min(40vw,458px);grid-template-rows:minmax(0,1fr);align-items:center;justify-content:center;column-gap:clamp(24px,5.3vw,84px);font:16px/1.4 SignalBody,sans-serif;
 --gold:#ffce54;--sea:#6be6d9;--milk:#fff9e9;--edge:#446477;--pad:clamp(10px,2vw,32px);color:var(--milk);
 padding:max(env(safe-area-inset-top),var(--pad)) max(env(safe-area-inset-right),calc((100vw - 1320px)/2),var(--pad)) max(env(safe-area-inset-bottom),var(--pad)) max(env(safe-area-inset-left),calc((100vw - 1320px)/2),var(--pad));
 background:radial-gradient(circle at 33% 44%,#194765,#091e31 49%,#051423);-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none}
#issue:before{content:"";position:absolute;inset:0;background:radial-gradient(#3d637955 1px,transparent 1.55px) 0 0/7px 7px;pointer-events:none;mask-image:linear-gradient(110deg,#0004,black 33%,transparent 71%)}
svg{display:block;flex:none;width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linejoin:round;stroke-linecap:round}
button,canvas{cursor:pointer;touch-action:manipulation;color:inherit}
button{background:none;border:0;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;min-width:44px;border-radius:7px;padding:0 8px;font:16px/1.2 SignalBold,sans-serif}
button:hover{background-color:#294459}button:disabled{opacity:.43;cursor:default}button:active{transform:translateY(1px)}
button:focus-visible,canvas:focus-visible{outline:3px solid var(--sea);outline-offset:-3px}
#view{position:relative;display:flex;justify-content:flex-end;align-items:center;width:100%;height:100%;min-width:0;min-height:0;container-type:size}
canvas{display:block;height:100%;width:auto;aspect-ratio:2/3;max-width:100%;max-height:100%;object-fit:contain;box-shadow:0 12px 68px #0007}
@supports(width:1cqh){canvas{height:auto;width:min(100%,66.64cqh)}}
#loading{position:absolute;inset:0;display:grid;place-items:center;text-align:center;color:var(--gold);letter-spacing:1.2px;text-transform:uppercase;font:26px SignalComic,sans-serif;pointer-events:none}
#loading.read{font:clamp(16px,2.7vmin,24px)/1.45 SignalBody,sans-serif;color:var(--milk);text-transform:none;letter-spacing:normal;white-space:pre-line;overflow:auto;display:grid;align-items:safe center;padding:12px;background:#0b2236;pointer-events:auto;touch-action:pan-y}
aside{display:flex;align-items:stretch;margin-right:9%;position:relative;flex-direction:column;gap:clamp(13px,3vh,32px);min-width:0}
#tools,#steps,#walk,#bar{display:flex;align-items:center;gap:8px}
#tools{color:#c6dfeb;margin-inline:-6px}
#menu{margin-right:auto}#skip{border:1px solid #456375;padding:0 13px;background-color:#0d23365c}
#tools button{font-size:15px}#audio[aria-pressed=true],#auto[aria-pressed=true]{color:var(--sea)}
#scene{font:13px/1.4 SignalBold,sans-serif;color:var(--gold);letter-spacing:1.45px;text-transform:uppercase}
h2{margin:9px 0 0;font:clamp(40px,5vw,74px)/.98 SignalComic,sans-serif;text-transform:uppercase;letter-spacing:-.7px}
#position{color:var(--sea);font:12px SignalBold,sans-serif;letter-spacing:1.2px;text-transform:uppercase}
#caption{font:clamp(18px,1.65vw,24px)/1.38 SignalBody,sans-serif;min-height:8em;overflow-wrap:anywhere}
#who{display:block;font:23px/1.2 SignalComic,sans-serif;color:var(--sea);text-transform:uppercase;margin-bottom:7px}
#actions{display:flex;align-items:stretch;gap:8px;margin-top:10px}
#actions button{flex:1;border:1px solid var(--sea);background:#103347;font-size:clamp(14px,1.4vw,17px);padding:8px;min-height:48px;line-height:1.18}
#actions button:hover,#actions button:focus-visible{background:#195163}
#actions button:active,#actions button:disabled{color:#081d2d;background:var(--sea);opacity:1}
#steps{justify-content:space-between}
#bar{flex:1;gap:3px}
#bar i{height:5px;flex:1;background:#355165;position:relative;border-radius:1px}
#bar .past{background:var(--sea)}
#bar .here{background:var(--gold)}
#bar .here:after{content:"";position:absolute;inset:auto 0 -4px;height:2px;background:var(--gold);transform-origin:left;transform:scaleX(var(--ratio,0))}
#walk button{height:52px;border:1px solid var(--edge);background-color:#0d2336}
#walk button:hover{background-color:#16475d}
#prev{width:56px}
#auto{min-width:98px}
#walk #next{flex:1;background-color:var(--gold);color:#081d2d;border-color:transparent}
#walk #next:hover{background:#ffe298}
@media(orientation:landscape) and (max-height:715px){
 aside{margin-right:0;gap:12px}#issue{padding-block:max(8px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-bottom));grid-template-columns:minmax(0,1fr) 43vw}
 #caption{min-height:7.25em;font-size:18px}
 h2{font-size:40px}#walk button{height:46px}
}
@media(orientation:landscape) and (max-height:500px){
 #issue{grid-template-columns:minmax(0,1fr) min(51vw,423px);column-gap:4vw}
 aside{gap:8px}#caption{min-height:6em;font-size:16px}#who{display:inline;color:var(--gold);font-size:18px;margin-right:4px}
 h2{font-size:28px;margin-top:0}#scene{display:none}
 #tools button,#walk button{font-size:14px}#tools{gap:3px}#skip{padding:0 10px}
 #prev{width:44px}#auto{min-width:80px}
}
@media(orientation:landscape) and (max-height:360px){
 #title{display:none}#caption{min-height:5.5em;font-size:15px}
 #walk button,#tools button{min-height:40px;height:40px}aside{gap:7px}
}
@media(orientation:portrait),(max-aspect-ratio:11/10) and (min-height:536px){
 #issue{grid-template-columns:minmax(0,1fr);grid-template-rows:44px minmax(0,1fr) auto auto auto;gap:10px;
 padding:max(3px,env(safe-area-inset-top)) max(11px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(11px,env(safe-area-inset-left))}
 aside{display:contents}#tools{position:relative;grid-row:1;margin:0;gap:4px}#view{grid-row:2;justify-content:center}
 #title{display:none}#caption{position:relative;grid-row:3;font-size:clamp(16px,4.25vw,21px);min-height:4.55em;line-height:1.31;margin:0 4px}
 #who{display:inline;margin-right:5px;color:var(--gold);font-size:1.1em}
 #steps{grid-row:4;position:relative}#walk{grid-row:5;position:relative}
 #menu{font-size:14px}#walk button{font-size:15px;height:50px}#auto{min-width:88px}#prev{width:48px}
 #position{font-size:11px}#bar i{height:4px}
}
@media (max-width:375px),(orientation:portrait) and (max-height:694px){
 #issue{gap:6px}#caption{font-size:15px;min-height:4.5em}
 #walk button,#tools button{font-size:14px;height:45px}
 #walk{gap:6px}#auto{min-width:72px}#prev{width:44px}
}
@media (prefers-reduced-motion:no-preference){
 #issue{animation:in .17s ease-out both}
 @keyframes in{from{opacity:0}to{opacity:1}}
}
`;

const icon=(d)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const menuIcon=icon('M3 6h18M3 12h18M3 18h18'),backIcon=icon('M4 12h16M11 5l-7 7 7 7'),nextIcon=icon('M4 12h16M13 5l7 7-7 7');
const soundIcon=on=>icon('M3 9v6h4l5 4V5L7 9H3Z'+(on?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6M22 9l-6 6'));
const markup=`<style>${css}</style><section id="issue" role="dialog" aria-modal="true" aria-labelledby="heading" tabindex="-1">
 <div id="view"><canvas width="1024" height="1536" id="art" tabindex="0" role="button" aria-label="Read on"></canvas><div id="loading">Loading the comic…</div></div>
 <aside>
  <div id="tools">
   <button id="menu" aria-label="Chapter menu">${menuIcon} Menu</button>
   <button id="audio"></button>
   <button id="skip">Skip ${icon('M5 5v14l11-7L5 5ZM19 5v14')}</button>
  </div>
  <div id="title"><div id="scene"></div><h2 id="heading"></h2></div>
  <div id="caption"><div aria-live="polite" aria-atomic="true"><span id="who"></span><span id="words"></span></div><div id="actions" role="group" hidden></div></div>
  <div id="steps"><div id="bar" aria-hidden="true"></div><span id="position"></span></div>
  <div id="walk"><button id="prev" aria-label="Previous panel">${backIcon}</button><button id="auto">Auto-play</button><button id="next"><span>Next</span>${nextIcon}</button></div>
 </aside>
</section>`;

let active;
export function playScene(options={}){
 active?.();
 let {state,list,pages,info,scene}=segment(options);
 const {onDone,onMenu,onSettings,onChoice,replay=false,action='Continue'}=options;
 const canSound=options.canSound!==false;
 let sound=canSound&&options.sound!==false,auto=!!options.auto;
 if(!list.length){queueMicrotask(()=>onDone?.());return ()=>{}}
 const host=document.createElement('div');host.id='scanborn-comic';host.dataset.scene=String(scene);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML=markup;document.body.append(host);
 const $=id=>root.getElementById(id),now=()=>performance.now();
 const art=$('art'),ctx=art.getContext('2d',{alpha:false});
 const reduced=!!options.reduced||!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const bank=soundBank(),pictures={issues:[],plates:[]},pending=new Map();
 let ix=0,opened=0,suspended=null,disposed=false,rendered,plate,loading=true,artError=false,raf=0,serial=0,last=0,waiting;
 let knocks=0,knockTimer;
 const elapsed=()=>suspended??Math.max(0,(now()-opened)/1000);
 const b=()=>list[ix];
 const hotKeys=['ArrowLeft','ArrowRight','Escape',' ','Enter','Tab'];
 const puts=(id,v)=>{if($(id).textContent!==v)$(id).textContent=v};
 const menus=!!onMenu;
 $('menu').hidden=!menus;
 $('audio').hidden=!canSound;
 $('heading').textContent=info.t;
 $('scene').textContent=two(info.c)+' / '+story.chapters[info.c-1]+'  ·  '+two(info.k)+' of '+two(story.counts[info.c]);
 $('skip').title='Skip to '+action;
 $('skip').setAttribute('aria-label','Skip this part · '+action);
 function progressBar(){
  $('bar').replaceChildren(...list.map(()=>document.createElement('i')))
 }
 progressBar();
 $('issue').focus({preventScroll:true});
 function freePage(){
  if(rendered){
   for(const c of [rendered.under,rendered.art,rendered.text])c.width=c.height=1;
   rendered=null
  }
  if(plate!=null){
   const c=pictures.plates[plate];if(c)c.width=c.height=1;
   pictures.plates[plate]=null;plate=null;
  }
 }
 function dispose(){
  if(disposed)return;
  disposed=true;clearTimeout(waiting);clearTimeout(knockTimer);cancelAnimationFrame(raf);
  document.removeEventListener('visibilitychange',visibility);
  window.removeEventListener('keydown',key,{capture:true});
  window.removeEventListener('keyup',keyUp,{capture:true});
  window.removeEventListener('pagehide',silence);
  bank.clear();freePage();host.remove();
  art.width=art.height=1;
  pending.clear();if(active===dispose)active=null;
 }
 function finish(callback){
  if(disposed)return;
  dispose();
  callback?.()
 }
 function status(){
  $('audio').innerHTML=soundIcon(sound);
  $('audio').title=sound?'Mute':'Enable sound';
  $('audio').setAttribute('aria-label',$('audio').title);
  $('audio').setAttribute('aria-pressed',String(sound));
  $('auto').setAttribute('aria-pressed',String(auto));
  $('auto').textContent=auto?'Pause':suspended!==null?'Resume':'Auto-play';
  $('auto').setAttribute('aria-label',auto?'Pause auto-play':'Start auto-play');
  $('prev').disabled=ix===0;
  $('next').disabled=!!(b().options||b().knock);
  $('next').firstElementChild.textContent=b().options?'Choose':b().knock?'Knock':ix===list.length-1?action:'Next';
  $('position').textContent=two(info.c)+'.'+two(info.k)+' / '+two(ix+1)+' of '+two(list.length);
  $('position').setAttribute('aria-label','Chapter '+info.c+', scene '+info.k+', panel '+(ix+1)+' of '+list.length);
  Array.from($('bar').children).forEach((p,n)=>p.className=n<ix?'past':n===ix?'here':'');
  host.dataset.panel=b().id;
  art.setAttribute('aria-label','Read on. '+info.t+'. '+b().text);
 }
 function captions(t){
  const [speaker,words]=notesFor(b(),t,state);
  puts('who',speaker);puts('words',words)
 }
 function actions(){
  const box=$('actions'),beat=b();
  box.replaceChildren();
  box.hidden=!(beat.options||beat.knock);
  if(box.hidden)return;
  box.setAttribute('aria-label',beat.text);
  if(beat.options){
   const [key,...labels]=beat.options;
   labels.forEach((label,value)=>{
    const btn=document.createElement('button');
    btn.textContent=label;
    btn.dataset.choice=key;btn.dataset.value=String(value);
    btn.onclick=()=>{
     if(disposed||b()!==beat)return;
     // This may switch to a branch with more or fewer panels. Keep the
     // original script anchor and recalculate only this scene's spreads.
     const branch=segment({...options,state:{...state,[key]:value}});
     const nextIndex=branch.list.findIndex(item=>item.id===beat.id)+1;
     state=branch.state;list=branch.list;pages=branch.pages;
     progressBar();
     if(!replay)onChoice?.(key,value);
     show(nextIndex)
    };
    box.append(btn)
   })
  }else{
   const btn=document.createElement('button'),three=beat.knock==='three';
   btn.dataset.knock=beat.knock;
   btn.textContent=three?'Knock  ·  0 / 3':'Give the fourth knock';
   btn.onclick=()=>{
    if(disposed||b()!==beat||btn.disabled)return;
    const total=three?3:1;
    knocks++;
    if(sound)bank.cue({bed:beat.bed,cues:[[0,three?'tap':beat.knock,.76]]},()=>0);
    btn.textContent=knocks===total?'✓  '+knocks+' / '+total:'Knock  ·  '+knocks+' / '+total;
    if(knocks===total){
     btn.disabled=true;
     knockTimer=setTimeout(()=>{if(!disposed&&b()===beat)show(ix+1)},three?460:820)
    }
   };
   box.append(btn)
  }
 }
 function draw(t){
  if(artError||loading||disposed)return;
  const beat=b();
  try{
   if(!ctx)throw Error('Canvas unavailable');
   if(beat.o!=null)paint(ctx,pictures,beat.o,t,reduced,pages[beat.page][0].o%5);
   else panelDraw(ctx,rendered,beat.pos,t,reduced)
  }catch(err){fallback(err)}
 }
 function fallback(err){
  artError=true;art.style.visibility='hidden';
  // Include all speakers, even where an opening panel combines several lines.
  const beat=b(),notes=beat.o!=null?chapters[beat.o][1]:[[beat.label,beat.text]];
  const box=$('loading');
  box.className='read';box.hidden=false;
  box.dataset.reason=String(err?.message||'Artwork unavailable').slice(0,200);
  box.textContent=notes.map(([speaker,text])=>speaker+' · '+text).join('\n\n');
  console.warn('Cutscene using captions.',err?.message)
 }
 function wanted(page){
  if(!page)return [];
  if(page[0].o==null)return getArtKeys(page,state);
  const n=Math.floor(page[0].o/5);
  return ['opening'+n,['cover','Lyra','Tide'][n]]
 }
 function get(key){
  if(pictures[key])return Promise.resolve();
  if(!pending.has(key))pending.set(key,image(key).then(el=>{if(!disposed)pictures[key]=el}).finally(()=>pending.delete(key)));
  return pending.get(key)
 }
 async function show(n){
  if(disposed)return;
  if(n>=list.length){finish(onDone);return}
  const ticket=++serial;
  ix=Math.max(0,n);
  suspended=null;loading=true;artError=false;knocks=0;clearTimeout(knockTimer);
  bank.clear(false);clearTimeout(waiting);
  const beat=b(),page=pages[beat.page],assets=wanted(page);
  status();captions(0);actions();$('bar').style.setProperty('--ratio','0');
  waiting=setTimeout(()=>{
   if(disposed||ticket!==serial)return;
   const box=$('loading');box.className='';box.textContent='Loading the comic…';
   box.hidden=false;art.style.visibility='hidden'
  },110);
  try{
   await within(Promise.all([fonts(),...assets.map(get)]),8500);
   if(disposed||ticket!==serial)return;
   if(beat.o!=null){
    const no=Math.floor(beat.o/5);
    if(plate!==no){
     freePage();
     pictures.issues[no]=pictures['opening'+no];
     pictures.lyra=pictures.Lyra;
     pictures.tide=pictures.Tide;
     pictures.plates[no]=poster(no,pictures,makeCanvas);
     plate=no
    }
   }else if(rendered?.page!==page){
    freePage();
    rendered=printPage(pictures,page,state,makeCanvas)
   }
   $('loading').hidden=true;art.style.visibility='visible'
  }catch(err){
   if(disposed||ticket!==serial)return;
   fallback(err)
  }
  clearTimeout(waiting);loading=false;opened=now();last=0;
  draw(0);
  if(sound&&!document.hidden)bank.cue(beat,elapsed);
  const nextPage=pages[beat.page+1];
  if(nextPage)wanted(nextPage).forEach(k=>get(k).catch(()=>{}));
  if(sound&&context)for(const x of list.slice(ix+1,ix+3))for(const [,name] of x.cues)sample(context,name)
 }
 function next(){
  if(disposed)return;
  if(sound)soundContext();
  if(b().options)return $('actions').firstElementChild.focus({preventScroll:true});
  if(b().knock)return $('actions').firstElementChild.click();
  show(ix+1)
 }
 function prev(){if(ix>0)show(ix-1)}
 function toggle(){
  if(disposed)return;
  if(auto){
   suspended=elapsed();auto=false;bank.clear()
  }else{
   auto=true;
   const time=elapsed();
   suspended=null;opened=now()-(time>b().dur-.2?0:time*1000);
   if(sound&&!loading)bank.cue(b(),elapsed)
  }
  status();onSettings?.({sound,auto})
 }
 function visibility(){
  if(document.hidden){
   if(auto)toggle();
   bank.clear()
  }else if(sound&&!loading&&suspended===null)bank.cue(b(),elapsed)
 }
 const silence=()=>bank.clear();
 function tick(t){
  if(disposed)return;
  raf=requestAnimationFrame(tick);
  if(document.hidden||loading||suspended!==null)return;
  const time=elapsed(),beat=b();
  if(auto&&!beat.options&&!beat.knock&&time>=beat.dur){show(ix+1);return}
  if(t-last<1000/25||time>Math.max(beat.dur,9)+.2)return;
  last=t;
  if(!reduced)draw(time);
  captions(time);$('bar').style.setProperty('--ratio',Math.min(1,time/beat.dur))
 }
 function keyUp(e){if(!e.altKey&&!e.ctrlKey&&!e.metaKey)e.stopImmediatePropagation()}
 function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  e.stopImmediatePropagation();
  if(!hotKeys.includes(e.key))return;
  if(e.key==='Tab'){
   const items=[...root.querySelectorAll('button:not([disabled]):not([hidden]),canvas')];
   const current=items.indexOf(root.activeElement);
   const target=current===-1?0:(current+(e.shiftKey?-1:1)+items.length)%items.length;
   e.preventDefault();items[target].focus({preventScroll:true});return
  }
  if((e.key===' '||e.key==='Enter')&&root.activeElement?.tagName==='BUTTON')return;
  e.preventDefault();if(e.repeat)return;
  if(e.key==='ArrowLeft')prev();
  else if(e.key==='Escape'&&menus)finish(onMenu);
  else if(e.key===' '&&auto)toggle();
  else if(e.key!=='Escape')next()
 }
 $('prev').onclick=prev;$('next').onclick=next;
 $('menu').onclick=()=>finish(onMenu);
 $('skip').onclick=()=>finish(onDone);
 $('auto').onclick=toggle;
 $('audio').onclick=()=>{
  if(!canSound)return;
  sound=!sound;
  if(sound){soundContext();if(!loading&&suspended===null)bank.cue(b(),elapsed)}
  else bank.clear();
  status();onSettings?.({sound,auto})
 };
 let touch,ignore=0;
 art.addEventListener('touchstart',e=>{touch=e.touches[0]},{passive:true});
 art.addEventListener('touchend',e=>{
  if(!touch||!e.changedTouches[0])return;
  const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;touch=null;
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)){
   ignore=now()+440;
   if(dx>0)prev();else next()
  }
 },{passive:true});
 art.onclick=()=>{
  if(now()<ignore)return;
  if(b().knock||b().options){next();return}
  if(auto){toggle();return}
  const beat=b();
  if(beat.o!=null&&!loading&&!reduced&&elapsed()<Math.max(0,...balloons[beat.o].map(a=>a[4]+.3))){
   opened=now()-beat.dur*1000;suspended=null;
   bank.clear(false);captions(beat.dur);draw(beat.dur);return
  }
  next()
 };
 for(const event of ['pointerdown','pointerup','touchstart','touchend','wheel','click'])host.addEventListener(event,e=>e.stopPropagation(),{passive:true});
 window.addEventListener('keydown',key,{capture:true});window.addEventListener('keyup',keyUp,{capture:true});
 document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',silence);
 if(sound)soundContext();
 active=dispose;show(0);raf=requestAnimationFrame(tick);
 return dispose
}
