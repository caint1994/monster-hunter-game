/* Scanborn interface animation layer. Display-only: all events originate in existing game renders or confirmed transactions. */
(function(){
'use strict';
const w=window,d=document;
const C={cyan:'#79e4fb',green:'#83efa9',gold:'#ffd37b',purple:'#c89aff',amber:'#ffc780',red:'#f6a681'};
const traits={Fierce:'#ff7771',Resilient:'#83bafc',Gifted:C.gold,Adaptable:'#76dfb3',Energetic:'#f5d76f',Mutated:C.purple};
const stats={hp:C.green,attack:'#ff7771',defence:'#83bafc',specialAttack:'#ffae67',specialDefence:C.purple,speed:C.gold};
const media=w.matchMedia?.('(prefers-reduced-motion: reduce)');
const reduced=()=>d.hidden||media?.matches||d.documentElement.classList.contains('scanborn-reduced-motion');
const camera=()=>d.getElementById('scannerSection')?.classList.contains('scanner-fullscreen');
const get=id=>d.getElementById(id);
const present=n=>!!n?.isConnected&&!n.closest('[hidden]')&&n.getClientRects().length>0;
const visible=n=>{if(!present(n))return false;const r=n.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<w.innerHeight&&r.right>0&&r.left<w.innerWidth};
const layers=new Map(), animations=new Map(), pending=new Map(), registered=new Set(), items=new Map(), gear=new Map(), mastery=new Map(), geneSeen=new WeakSet(), healthSeen=new WeakMap(), badges=new WeakMap(), ranks=new Map(), arenaRows=new Map();
let cleanupQueued=false;let inventoryPrior=null, energyPrior=null, activityPrior=null, giftPrior=null, squadPrior=null, inviteShown=false;
function removeLayer(host){const e=layers.get(host);if(!e)return;clearTimeout(e.timer);e.layer.remove();if(e.positioned)host.classList.remove('interface-fx-host');layers.delete(host)}
function reset(){for(const host of layers.keys())removeLayer(host);for(const a of animations.values())a.cancel();animations.clear();for(const n of pending.keys())observer?.unobserve(n);pending.clear()}
function motion(node,frames,duration=620){if(reduced()||camera()||!visible(node)||!node.animate)return;animations.get(node)?.cancel();let a=node.animate(frames,{duration,easing:'cubic-bezier(.22,.7,.24,1)',fill:'none'});animations.set(node,a);a.onfinish=a.oncancel=()=>{if(animations.get(node)===a)animations.delete(node)}}
function pulse(node,color=C.cyan){motion(node,[{filter:'none'},{filter:'drop-shadow(0 0 7px '+color+')',opacity:.86},{filter:'none',opacity:1}],730)}
function effect(host,kind,color=C.cyan,opts={}){
 if(reduced()||camera()||!visible(host))return false;
 removeLayer(host);const layer=d.createElement('span');layer.className='interface-fx-layer';layer.dataset.effect=kind;layer.setAttribute('aria-hidden','true');layer.style.setProperty('--ifx-color',color);
 // Decorative effects are always clipped within the existing card, never intercept clicks.
 const positioned=w.getComputedStyle(host).position==='static';if(positioned)host.classList.add('interface-fx-host');
 const ring=d.createElement('i');ring.className='interface-fx-ring';layer.append(ring);
 if(kind==='gene'){
  const helix=d.createElement('span');helix.className='interface-fx-helix';
  for(let i=0;i<9;i++){let row=d.createElement('i');row.style.setProperty('--i',i);helix.append(row)}layer.append(helix);
 }else if(kind==='equipment'||kind==='training'){
  const mark=d.createElement('i');mark.className='interface-fx-crystal';mark.textContent=kind==='equipment'?'◆':'◇';if(opts.reverse)mark.classList.add('reverse');layer.append(mark);
 }
 for(let i=0;i<(kind==='heal'?8:10);i++){const p=d.createElement('i');p.className='interface-fx-particle';p.textContent=kind==='heal'?'+':'✦';p.style.setProperty('--dx',Math.round(Math.cos(i*2.399)*75)+'%');p.style.setProperty('--dy',Math.round(Math.sin(i*2.399)*85-35)+'%');p.style.setProperty('--i',i);layer.append(p)}
 host.append(layer);const timer=w.setTimeout(()=>removeLayer(host),1100);layers.set(host,{layer,timer,positioned});return true;
}
function watch(node,fn){if(!node||reduced())return false;if(!cleanupQueued){cleanupQueued=true;queueMicrotask(()=>{cleanupQueued=false;for(const n of pending.keys())if(!n.isConnected){pending.delete(n);observer?.unobserve(n)}})}if(visible(node)&&!camera()){fn();return true;}if(observer){pending.set(node,fn);observer.observe(node)}return false}
const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries){if(!e.isIntersecting||!visible(e.target)||camera()||reduced())continue;let fn=pending.get(e.target);pending.delete(e.target);observer.unobserve(e.target);fn?.()}}):null;
function cleanup(){for(const [n] of layers)if(!present(n)||camera())removeLayer(n);for(const [n,a] of animations)if(!present(n)||camera())a.cancel();for(const n of pending.keys())if(!n.isConnected){pending.delete(n);observer?.unobserve(n)}}
function section(){cleanup();if(camera())return;for(const [n,fn] of pending)if(visible(n)&&!reduced()){pending.delete(n);observer?.unobserve(n);fn()}}
function scanner(kind){const card=get('scannerRewardFeedback');if(kind==='success')effect(card,'scan',C.green);else if(kind==='warning'||kind==='info')pulse(card,C.amber)}
function energy(state){if(!state||state.developer||!Number.isFinite(state.energy)||!Number.isFinite(state.capacity)){energyPrior=null;return}const old=energyPrior;energyPrior={value:state.energy,capacity:state.capacity};if(old&&old.capacity===state.capacity&&old.value!==state.energy){const bar=get('scannerEnergyProgress');pulse(bar,state.energy<old.value?C.amber:C.cyan)}}
function activity(node,state){if(activityPrior===state)return;activityPrior=state;if(state==='busy'&&!camera())pulse(node,C.cyan)}
function registeredSpecies(names){for(const name of names||[])if(typeof name==='string'&&registered.size<100)registered.add(name)}
function bestiary(card,name,revealed){if(revealed&&registered.has(name))watch(card,()=>{if(effect(card,'register',C.purple)){registered.delete(name);pulse(get('bestiaryCount'),C.purple)}});else if(!revealed){const silhouette=card.querySelector('.bestiary-silhouette');watch(silhouette,()=>pulse(silhouette,C.cyan))}}
function gene(node,trait){if(!traits[trait]||geneSeen.has(node))return;geneSeen.add(node);watch(node,()=>effect(node,'gene',traits[trait]))}
function inventorySnapshot(next){if(inventoryPrior){for(const [id,count] of Object.entries(next)){let old=inventoryPrior[id];if(Number.isFinite(old)&&old!==count)items.set(id,count-old);}}inventoryPrior={...next}}
function inventoryCard(node,id){if(!items.has(id))return;watch(node,()=>{if(!items.has(id))return;const delta=items.get(id);if(effect(node,'inventory',delta>0?C.green:C.cyan)){items.delete(id);pulse(node.querySelector('.inventory-symbol'),delta>0?C.green:C.cyan)}})}
function inventorySelection(node){pulse(node,C.cyan)}
function equipmentSaved(code,kind){gear.set(code,kind)}
function equipmentCard(node,code){if(!gear.has(code))return;watch(node,()=>{const kind=gear.get(code);if(kind&&effect(node,'equipment',C.gold,{reverse:kind==='remove'})){gear.delete(code);pulse(node.querySelector('.equipment-owner'),C.gold)}})}
function trainingSaved(monster,key){const panel=get('trainingCentreContent');const art=panel?.querySelector('.creature-artwork');if(art&&visible(art))effect(art,'training',stats[key]||C.cyan)}
function masterySaved(monsters){for(const m of monsters||[])mastery.set(m.barcode,m.masteryWins)}
function masteryCard(node,monster){if(mastery.get(monster.barcode)!==monster.masteryWins)return;watch(node,()=>{if(mastery.get(monster.barcode)===monster.masteryWins&&effect(node,'mastery',C.gold))mastery.delete(monster.barcode)})}
function xpSaved(host){if(!host)return;effect(host,'training',C.cyan)}
function squad(root,monsters){if(!root)return;const next=monsters.map(m=>m.barcode),old=squadPrior;squadPrior=next;if(!old||!visible(root)||reduced()||camera())return;const rows=[...root.children];next.forEach((id,i)=>{let from=old.indexOf(id);if(from===i)return;const row=rows[i];if(!row)return;if(from<0){effect(row,'squad',i===0?C.gold:C.cyan);motion(row,[{opacity:.55},{opacity:1}],430)}else{const height=row.getBoundingClientRect().height;motion(row,[{transform:'translateY('+((from-i)*Math.min(height,64))+'px)',opacity:.65},{transform:'translateY(0)',opacity:1}],400);if(i===0)effect(row,'squad',C.gold)}})}
function heal(bar,identity,battle,hp,max,host){if(!bar||!identity||!battle||!Number.isFinite(hp)||!Number.isFinite(max))return;const prior=healthSeen.get(bar);healthSeen.set(bar,{identity,battle,hp,max});if(prior?.identity!==identity||prior.battle!==battle||prior.max!==max||hp<=prior.hp||prior.hp<=0)return;effect(host,'heal',C.green);pulse(bar,C.green)}
function arenaReset(){ranks.clear();arenaRows.clear()}
function rank(mode,rank,rating,list,rows){if(!mode)return;let old=ranks.get(mode);if(Number.isFinite(rating)&&Number.isSafeInteger(rank)&&rank>0)ranks.set(mode,{rank,rating});else ranks.delete(mode);if(old&&Number.isSafeInteger(rank)&&rank>0&&(old.rank!==rank||old.rating!==rating)){pulse(get('arenaRating'),rank<old.rank||rank===old.rank&&rating>old.rating?C.gold:C.red)}const before=arenaRows.get(mode)||[];const next=Array.isArray(rows)?rows.map(r=>String(r.name)):[];arenaRows.set(mode,next);if(!list||!visible(list))return;next.forEach((name,i)=>{const j=before.indexOf(name);if(j>=0&&j!==i&&before.lastIndexOf(name)===j&&next.lastIndexOf(name)===i){const row=list.children[i];if(row)motion(row,[{transform:'translateY('+Math.max(-100,Math.min(100,(j-i)*row.getBoundingClientRect().height))+'px)',opacity:.6},{transform:'translateY(0)',opacity:1}],500)}})}
function notification(target,badge,label){const previous=badges.get(target);badges.set(target,label);if(label===null||label===previous)return;watch(badge,()=>motion(badge,[{scale:.65},{scale:1.2,filter:'drop-shadow(0 0 6px #ff9999)'},{scale:1,filter:'none'}],470))}
function gift(count){if(!Number.isSafeInteger(count))return;const before=giftPrior;giftPrior=count;if(count>0&&(before===null||count>before)){const node=get('giftNotice');watch(node,()=>effect(node,'notification',C.purple))}}
function invitation(form){if(inviteShown||!form)return;watch(form,()=>{if(effect(form,'notification',C.cyan))inviteShown=true})}
media?.addEventListener?.('change',()=>{if(reduced())reset()});d.addEventListener('visibilitychange',()=>{if(d.hidden)reset()});w.addEventListener('pagehide',reset);new MutationObserver(()=>{if(reduced())reset()}).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
const safe=fn=>(...a)=>{try{return fn(...a)}catch{/* cosmetic failure never interrupts gameplay */}};
w.ScanbornInterfaceFX=Object.freeze(Object.fromEntries(Object.entries({section,scanner,energy,activity,registeredSpecies,bestiary,gene,inventorySnapshot,inventoryCard,inventorySelection,equipmentSaved,equipmentCard,trainingSaved,masterySaved,masteryCard,xpSaved,squad,heal,rank,arenaReset,notification,gift,invitation}).map(([k,fn])=>[k,safe(fn)])));
})();
