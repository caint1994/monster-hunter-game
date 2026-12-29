
// ── rival-play.js ──
"use strict";
// Scanborn road battles. The route holds a transient fight, with no account or inventory access.
// Copied rules, rig scripts and assets are identified in RIVALS.md.
const {routeTrainers,beginRouteBattle,trainingSurface}=(()=>{
const rivalTrainerNames = [
  "Scout Rowan", "Captain Mira", "Challenger Flint", "Tactician Nova"
];

function makeRivalSquad(leadMonster, leadEnemy) {
  const rivalTypes = [getBattleType(leadEnemy)];
  const roster = [leadEnemy];
  const available = ordinaryFamilies.filter(f => getBattleType(f.id) !== rivalTypes[0]);
  while (roster.length < 3) {
    // Distinct family identity and preferably a different battle type.
    const choices = available.filter(f => !rivalTypes.includes(getBattleType(f.id)));
    const pool = choices.length ? choices : available;
    const family = pool[Math.floor(routeRoll() * pool.length)];
    const monster = generateBattleOpponent(leadMonster);
    monster.familyId = family.id;
    updateMonsterForm(monster);
    roster.push(monster);
    rivalTypes.push(getBattleType(monster));
  }
  return roster.map(monster => {
    // A rival has a whole team, unlike the strong single-monster arena foe.
    // Keep three-on-three matches challenging but realistically winnable.
    monster.attack = Math.max(1, Math.round(monster.attack * 0.76));
    monster.defence = Math.max(1, Math.round(monster.defence * 0.88));
    const maxHP = Math.ceil(getMaxHP(monster) * 0.82);
    return {monster, hp:maxHP, maxHP, signal:20, guard:false};
  });
}

const battleTypeNames = Object.freeze({
    fire:"Pyro", water:"Aqua", earth:"Earth", electric:"Thunder", frost:"Frost",
    leaf:"Leaf", shadow:"Shadow", light:"Light", wind:"Wind", toxic:"Toxic",
    metal:"Metal", psychic:"Psychic", undead:"Undead",
    insect:"Insect", warrior:"Warrior"
  });
  const battleTypeBeats = Object.freeze({
    fire:["leaf","frost"], water:["fire","earth"], earth:["electric","toxic"],
    electric:["water","wind"], frost:["wind","insect"], leaf:["water","earth"],
    shadow:["psychic","metal"], light:["shadow","undead"], wind:["toxic","undead"],
    toxic:["light","insect"], metal:["frost","light"], psychic:["electric","warrior"],
    undead:["fire","warrior"], insect:["leaf","psychic"], warrior:["metal","shadow"]
  });
  const secondaryTypes=Object.freeze({
    Spirlock:"psychic",Skirmusk:"toxic",Aureign:"wind",Orcaldera:"water",Pangavolt:"electric",
    Tundrum:"warrior",Maplance:"leaf",Galemur:"warrior",Solotl:"light",Brontide:"electric",
    Sicklecap:"toxic",Phantarc:"electric",Spartant:"warrior",Ginkata:"leaf",Wickid:"shadow",
    Gearmantis:"insect",Prismwing:"insect",Knockturn:"warrior",
    Rimebell:"psychic",Frillure:"toxic",Wreckhelm:"metal",Hypnook:"psychic",
    Blazetail:"shadow",Infernodrake:"earth",Riptalon:"wind",Abyssalord:"shadow",
    Stormvex:"wind",Thundermaw:"light",Briarhorn:"earth",Elderbloom:"light",
    Glacierfang:"shadow",Frosttitan:"earth",Monolithorn:"metal",
    Tempestalon:"electric",Solmystra:"psychic",Steelarchon:"electric",Scorpionyx:"earth",
    Astralume:"light",Volcanox:"earth",Smokewraith:"shadow",Reefrazor:"metal",
    Tidalume:"light",Lavathan:"undead",Krakenor:"toxic",Oaklord:"leaf",Thundoraptor:"wind"
  });
  function battleElements(m){
    const primary=getBattleType(m);
    const species=legacySpeciesNames[m?.name]||m?.name;
    const second=Object.hasOwn(secondaryTypes,species)?secondaryTypes[species]:null;
    return second&&second!==primary?[primary,second]:[primary];
  }
  function moveElement(m,energy=false){
    const types=battleElements(m);
    return energy&&types[1]||types[0];
  }
  function typeFactor(attack,targets){
    const score=targets.reduce((n,t)=>n+Number(battleTypeBeats[attack].includes(t))-Number(battleTypeBeats[t].includes(attack)),0);
    return score>0?2:score<0?.5:1;
  }
  const weatherRules={
    heat:["Intense Heat",["fire","warrior"],["water"]],
    rain:["Heavy Rain",["water"],["fire"]],
    snow:["Blizzard",["frost","wind"],["leaf","insect"]],
    sand:["Sandstorm",["earth","metal"],["wind"]],
    storm:["Thunderstorm",["electric"],["metal"]],
    growth:["Overgrowth",["leaf","toxic","insect"],["earth"]],
    eclipse:["Eclipse",["shadow","undead"],["light","warrior"]],
    dawn:["Radiant Dawn",["light","psychic"],["shadow"]]
  };
function activeWeather(b){
    return b?.weather?.until>=b?.turn?weatherRules[b.weather.key]:null;
  }
  function weatherFactor(type,b){
    const rule=activeWeather(b);
    return !rule?1:rule[1].includes(type)?1.25:rule[2].includes(type)?.75:1;
  }
function elementMultiplier(attacker,defender,energy=false,battle=null){
  const type=moveElement(attacker,energy);
  return typeFactor(type,battleElements(defender))*weatherFactor(type,battle);
}
const coreMoves={
  jab:{name:"Quick Jab",accuracy:100,crit:5,gain:5,power:.6,priority:1},
  physical:{level:1,accuracy:100,crit:5,gain:20,power:1},
  slam:{level:1,name:"Surge Slam",accuracy:80,crit:12,gain:10,power:1.5,priority:-1},
  energy:{level:1,accuracy:95,crit:5,cost:35,power:1,energy:true,effect:true},
  breaker:{level:1,name:"Rift Breaker",accuracy:90,crit:5,cost:55,power:1.55,pierce:true},
  spark:{level:5,name:"Signal Tap",accuracy:100,crit:5,gain:30,power:.65},
  wave:{level:10,name:"Energy Ripple",accuracy:95,crit:5,gain:10,power:.55,energy:true},
  cleave:{level:15,name:"Razor Arc",accuracy:95,crit:30,cost:15,power:1.15},
  dash:{level:20,name:"Flash Strike",accuracy:95,crit:5,cost:20,power:1.1,priority:1},
  breach:{level:30,name:"Guard Split",accuracy:100,crit:5,cost:25,power:1.05,pierce:true},
  rush:{level:40,name:"Pulse Rush",accuracy:90,crit:5,cost:40,power:.85,energy:true,priority:1},
  burst:{level:60,name:"Resonance Burst",accuracy:85,crit:10,cost:55,power:1.45,energy:true,effect:true},
  crash:{level:80,name:"Titan Crash",accuracy:80,crit:15,cost:65,power:2.4,priority:-1}
};
const startingMoves=["physical","slam","energy","breaker"];
function chargeOverload(b,amount){
  if(!b.overload)return;
  const gain=b.overload.used==="surge"?Math.min(5,Math.floor(amount*0.3)):amount;
  b.overload.charge=Math.min(100,b.overload.charge+gain);
}

const rigMoves={
Solmystra:['Solar Sweep','Sunbeam Nova','Solar Guard','Solar Thread'],
Prismwing:['Prism Wing','Rainbow Ray','Wing Guard','Mirage Cascade'],
Emberfang:['Ember Bite','Fire Spark','Guard','Cinderheart Rush'],
Tideclaw:["Fin Snap", "Bubble Jet", "Crossed Guard", "Tidal Vice"],
Gustrel:["Gust Talon", "Cyclone Burst", "Wing Guard", "Gale Talons"],
Razorfinn:["Fin Jab", "Brine Shot", "Guard", "Wake Cutter"],
Blazetail:["Blazing Slash", "Flame Burst", "Flame Tail Block", "Midnight Howl"],
Briarhorn:["Thorn Charge", "Bramble Burst", "Horn Guard", "Faultline Charge"],
Voltrix:["Static Nip", "Volt Spark", "Static Guard", "Static Spring"],
Frosthorn:["Frost Nip", "Snow Puff", "Horn Guard", "Hoarfrost Stampede"],
Zephyris:["Wing Peck", "Breeze Dart", "Wing Guard", "Slipstream Spiral"],
Ferravex:["Rivet Pinch", "Metal Spark", "Guard", "Magnetic Clamp"],
Virofang:["Nibble Sting", "Toxin Drop", "Guard", "Venom Dart"],
};
const atlases={
krakenor:'../assets/stills/krakenor.webp',
solmystra:'../assets/stills/solmystra.webp',
lavabastion:'../assets/stills/lavabastion.webp',
abyssalord:'../assets/stills/abyssalord.webp',
prismwing:'../assets/stills/prismwing.webp',
riptalon:'../assets/stills/riptalon.webp',
emberfang:'../assets/emberfang/poses.webp',
tideclaw:'../assets/stills/tideclaw.webp',
gustrel:'../assets/stills/gustrel.webp',
razorfinn:'../assets/stills/razorfinn.webp',
blazetail:'../assets/stills/blazetail.webp',
briarhorn:'../assets/stills/briarhorn.webp',
voltrix:'../assets/stills/voltrix.webp',
frosthorn:'../assets/stills/frosthorn.webp',
zephyris:'../assets/stills/zephyris.webp',
ferravex:'../assets/stills/ferravex.webp',
virofang:'../assets/stills/virofang.webp',
bite:'../assets/emberfang/bite.webp',
};

// Keep lead encounters tied to the landscape and generate their two reserves
// with makeRivalSquad. A seeded draw keeps a rematch on the same route fair.
const speciesTypes={Tideclaw:'water',Gustrel:'wind',Razorfinn:'water',Blazetail:'fire',Briarhorn:'leaf',Voltrix:'electric',Frosthorn:'frost',Zephyris:'wind',Ferravex:'metal',Virofang:'toxic'};
const legacySpeciesNames={};
const getBattleType=m=>speciesTypes[typeof m==='string'?m:m.familyId];
const leads=Object.keys(speciesTypes).slice(1);
speciesTypes.Emberfang='fire';
speciesTypes.Riptalon='water';
speciesTypes.Prismwing='light';
speciesTypes.Abyssalord='water';
speciesTypes.Lavabastion='fire';
speciesTypes.Solmystra='light';
speciesTypes.Krakenor='water';
const ordinaryFamilies=leads.map(id=>({id}));
// Keep all earlier route draws intact. Captain Mira leads with Razorfinn
// again on Beacon Strait, with a new seeded pair of reserves.
leads.push('Razorfinn','Blazetail','Ferravex','Emberfang','Prismwing','Solmystra');
const updateMonsterForm=m=>{m.name=m.familyId};
const getMaxHP=m=>m.hp;
function generateBattleOpponent(lead){
 return {level:lead.level,familyId:'',name:'',attack:11+Math.floor(lead.index/3),defence:20,hp:47+lead.index*3}
}
let drawState=11;
function routeRoll(){drawState=(Math.imul(drawState,1664525)+1013904223)>>>0;return drawState/4294967296}
function party(index){
 drawState=(index+5)*4283;
 const lead={index,level:20+index},name=leads[index];
 return makeRivalSquad(lead,{...generateBattleOpponent(lead),name,familyId:name})
}
const routeTrainers=Object.freeze(leads.slice(0,crossings.length).map((name,i)=>Object.freeze({
 name:rivalTrainerNames[i%4],team:Object.freeze(party(i).map(m=>m.monster.name))
})));
function member(m){
 return {...m.monster,hp:m.hp,maxHP:m.maxHP,signal:m.signal,guard:false,attackStage:0,defenceStage:0,speedStage:0};
}
function initFight(i){
 const player=member({monster:{name:'Tideclaw',familyId:'Tideclaw',attack:33,defence:23,level:20+i},hp:108,maxHP:108,signal:20});
 const squad=party(i).map(member);
 return {i,player,squad,enemy:squad[0],index:0,turn:1,overload:{charge:0},phase:'loading',
  hazard:'',weather:null,mode:'moves',line:'Preparing the battle…',result:null}
}
const stageFactor=(n=0)=>n>=0?(3+n)/3:3/(3-n);
const allMoves={...coreMoves,guard:{gain:30,name:'Guard'},ultimate:{name:'Tidal Vice',power:1.9,energy:true,accuracy:100,crit:0}};
const actions=[...startingMoves,'guard','ultimate'];
const aux={
 rain:[20,'Heavy Rain','Aqua +25% for 5 turns'],shards:[15,'Shard Field','Next rival loses 12% HP'],mine:[15,'Signal Mine','Drain next rival’s Signal'],clear:[10,'Clear field','Remove weather'],
 jab:[0,'Quick Jab','First hit · +5 Signal'],focus:[15,'Focus','Both attacks +1'],brace:[15,'Brace','Both defences +1'],haste:[15,'Accelerate','Speed +1'],expose:[15,'Expose','Foe defences −1'],slow:[15,'Slow','Foe speed −1'],
 amplify:[0,'Amplify','Next hit +50%'],heal:[0,'Reconstruct','Restore 40% HP'],firewall:[0,'Phase Shield','Block the next hit'],disrupt:[0,'Disrupt','Suppress Iron Hide'],reboot:[0,'Reboot','Clear negative stages']
};
const tabs={field:['rain','shards','mine','clear'],tactics:['jab','focus','brace','haste','expose','slow'],scanner:['amplify','heal','firewall','disrupt','reboot','ultimate']};
const stages={focus:['player','attackStage',1],brace:['player','defenceStage',1],haste:['player','speedStage',1],expose:['enemy','defenceStage',-1],slow:['enemy','speedStage',-1]};
function available(b,key){
 if(tabs.scanner.includes(key)){
  if(b.overload.charge!==100)return false;
  if(key==='heal')return b.player.hp<b.player.maxHP;
  if(key==='reboot')return Object.values(stages).some(([,k])=>b.player[k]<0);
  if(key==='disrupt')return !(b.enemy.suppressed>=b.turn);
  return !b.overload[key]
 }
 const cost=allMoves[key]?.cost||aux[key]?.[0]||0;
 if(b.player.signal<cost)return false;
 if(key==='clear')return !!activeWeather(b);
 if(key==='rain')return !activeWeather(b);
 if(key==='shards'||key==='mine')return b.index<2&&!b.hazard;
 if(stages[key]){const [side,stat,delta]=stages[key];return b[side][stat]!==delta*3}
 return true
}
function title(m,k){
 return k==='physical'?rigMoves[m.name][0]:k==='energy'?rigMoves[m.name][1]:allMoves[k]?.name||aux[k]?.[1]
}
function suggestion(b){
 const p=b.player,e=b.enemy;
 if(b.overload.charge===100&&elementMultiplier(p,e,true,b)>=1)return 'ultimate';
 if(e.hp<=estimate(b,p,e,'physical'))return 'physical';
 if(p.signal>=55&&(e.guard||elementMultiplier(p,e,false,b)<1||estimate(b,p,e,'energy')<e.hp))return 'breaker';
 if(p.signal>=35&&elementMultiplier(p,e,true,b)>=1&&!e.guard)return 'energy';
 if(e.signal>=35&&p.signal<35&&!p.guard)return 'guard';
 return 'physical'
}
function decision(b,key){
 const e=b.enemy;
 if(e.signal>=55&&key==='guard')return 'breaker';
 if(e.signal>=35)return 'energy';
 if(!e.guard&&b.turn%5===3&&e.hp>=e.maxHP*.55)return 'guard';
 if(b.turn%4===0&&b.i>=2)return 'slam';
 return 'physical'
}
// Level scaling and hit resolution follow the rival system. Route calibration
// compensates for taking on three opponents with a single starter.
function estimate(b,a,d,key){
 const m=allMoves[key];
 const affinity=m.pierce?1:elementMultiplier(a,d,!!m.energy,b);
 const stages=stageFactor(a.attackStage)/stageFactor(d.defenceStage);
 const rise=a===b.player&&m.energy&&a.hp<a.maxHP*.5?1.2:1;
 const iron=d===b.enemy&&!m.energy&&!(d.suppressed>=b.turn)?1.12:1;
 const base=(2+a.level*.35)*a.attack*rise*stages/(d.defence*iron*(m.pierce?.65:1));
 const power=key==='energy'?1.625:m.power;
 return Math.max(1,Math.round(base*power*affinity))
}
function offence(b,user,key,roll=Math.random){
 const a=b[user],d=user==='player'?b.enemy:b.player;
 const m=allMoves[key],ours=user==='player';
 if(key==='guard'){
  a.guard=true;a.signal=Math.min(100,a.signal+30);return {note:a.name+' guards · +30 Signal'}
 }
 if(ours&&key==='ultimate'){b.overload.used='surge';b.overload.charge=0}
 a.signal-=m.cost||0;
 if(m.accuracy<100&&roll()*100>=m.accuracy)return {note:a.name+' missed with '+title(a,key)+'.'};
 a.signal=Math.min(100,a.signal+(m.gain||0));
 const crit=roll()*100<m.crit;
 const guarded=d.guard,advantage=!m.pierce&&elementMultiplier(a,d,!!m.energy,b)>1;
 let damage=Math.round(estimate(b,a,d,key)*(crit?1.5:1)*(ours&&b.overload.amplify?1.5:1));
 if(ours)b.overload.amplify=false;
 if(guarded){damage=Math.ceil(damage*(m.pierce?.8:.5));d.guard=false}
 if(!ours&&b.overload.firewall){b.overload.firewall=false;damage=0}
 damage=Math.min(d.hp,damage);d.hp-=damage;
 let heal=0;
 if(ours&&key==='ultimate'){
  heal=Math.min(a.maxHP-a.hp,Math.ceil(damage*.35));a.hp+=heal
 }else if(damage)chargeOverload(b,ours?10+(advantage?5:0)+(d.hp===0?15:0):8+(guarded?12:0));
 const tag=!damage?'Blocked':crit?'Critical':guarded?'Guard':advantage?'Strong':'';
 return {damage,heal,note:title(a,key)+' · '+(tag?tag+' ':'')+'−'+damage+' HP'+(heal?'   +'+heal+' HP':'')}
}
function support(b,key){
 if(tabs.scanner.includes(key)){
  b.overload.charge=0;b.overload.used=key;
  if(key==='heal')b.player.hp=Math.min(b.player.maxHP,b.player.hp+Math.ceil(b.player.maxHP*.4));
  else if(key==='disrupt')b.enemy.suppressed=b.turn+3;
  else if(key==='reboot')for(const k of ['attackStage','defenceStage','speedStage'])b.player[k]=Math.max(0,b.player[k]);
  else b.overload[key]=true;
  return
 }
 b.player.signal-=aux[key][0];
 if(stages[key]){const [side,stat,delta]=stages[key];b[side][stat]+=delta}
 else if(key==='rain')b.weather={key:'rain',until:b.turn+4};
 else if(key==='clear')b.weather=null;
 else b.hazard=key
}
function replaceOpponent(b){
 const e=b.enemy=b.squad[++b.index];
 if(b.hazard==='shards')e.hp-=Math.ceil(e.maxHP*.12);
 if(b.hazard==='mine')e.signal=Math.max(0,e.signal-25);
 b.hazard=''
}
function playerFirst(b,key,foe){
 const priority=k=>allMoves[k]?.priority??(k==='guard'||!allMoves[k]?2:0);
 const speed=(p,k)=>priority(k)*10+stageFactor(p.speedStage);
 return speed(b.player,key)>=speed(b.enemy,foe)
}


// Presentation. The combat surface is a sibling of the world canvas and owns
// its input until the last defeat pose has settled. Only the result escapes.
let root,active;
const node=id=>root.querySelector('#'+id);
const motionOff=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const moveIDs=['attackButton','surgeButton','elementalButton','breakerButton','defendButton','routeSurge'];
const sideCard=side=>`<section id="${side}Vitals" class="rv-card">
 <div><strong></strong><small></small></div>
 <div class="rv-track"><div id="${side}HealthBar"></div></div>
 <div><span id="${side}HealthText"></span><span id="${side}SignalText"></span></div>
 <div class="rv-track charge"><div id="${side}SignalBar"></div></div></section>`;
function setup(){
 root=document.createElement('section');
 root.id='routeBattle';root.hidden=true;root.setAttribute('role','dialog');
 root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Rival trainer battle');
 root.tabIndex=-1;
 root.innerHTML=`<div id="battleArena">
  <header id="routeHeader"><canvas id="routeHead" width="32" height="34" aria-hidden="true"></canvas>
   <div><small id="battleTurnText"></small><strong id="rivalTrainerName"></strong></div>
   <div id="rivalRoster" aria-label="Rival team"></div>
   <button id="routeFlee" type="button" data-act="leave">Leave</button>
  </header>
  <div id="routeTools" class="rv-tools">
   <button data-tab="scanner"><span>Overload</span> <span id="overloadValue"></span><i id="overloadBar"></i></button>
   <button data-tab="field">Field</button><button data-tab="tactics">Tactics</button>
  </div>
  <div id="battleControls"></div>
  <div id="routeVitals">${sideCard('player')}${sideCard('enemy')}</div>
  <div id="routeStage">
   <canvas id="routeView" aria-hidden="true"></canvas>
   <div class="rv-fighter" id="playerBattleMonster"></div>
   <div class="rv-fighter" id="enemyBattleMonster"></div>
  </div>
  <div id="battleMessageStrip" role="status" aria-live="polite">
   <strong id="battleAnnouncement"></strong>
   <span id="battleMatchup"></span>
  </div>
  <div id="routeFinish" hidden></div>
 </div>`;
 document.body.append(root);installPoses();registerEmberfang();registerRiptalon();registerPrismwing();registerAbyssalord();registerLavabastion();registerSolmystra();registerKrakenor();
 root.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!active||!button||button.disabled)return;
  const {act,tab}=button.dataset;
  if(tab)togglePanel(tab);
  else if(act)command(act)
 });
 root.addEventListener('contextmenu',e=>e.preventDefault());
 window.addEventListener('keydown',keyBattle,true);
 window.addEventListener('resize',()=>{if(active)landscape(active)});
}
function keyBattle(e){
 if(!active||e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 e.stopImmediatePropagation();
 if(k==='tab'){
  const options=[...root.querySelectorAll('button:not(:disabled)')].filter(el=>el.offsetWidth);
  if(!options.length)return;
  const i=options.indexOf(document.activeElement);
  if(e.shiftKey&&i<=0||!e.shiftKey&&(i<0||i===options.length-1)){e.preventDefault();options[e.shiftKey?options.length-1:0].focus()}
  return
 }
 if(e.repeat){e.preventDefault();return}
 if((k==='enter'||k===' ')&&e.target.tagName==='BUTTON')return;
 e.preventDefault();
 if(k==='escape'){command(active.mode!=='moves'?'back':'leave');return}
 if(['enter',' ','e'].includes(k)){
  if(active.phase==='won')command('continue');
  else if(active.phase==='lost')command('retry');
  else if(active.mode==='leave')command('back');
  else if(active.mode==='moves'&&active.phase==='ready')command(suggestion(active));
  return
 }
 if('123456'.includes(k)&&k)([...node('battleControls').querySelectorAll('button')][Number(k)-1])?.click();
 if(k==='f'||k==='t'||k==='o')togglePanel(k==='f'?'field':k==='t'?'tactics':'scanner')
}
function togglePanel(tab){
 if(active.phase!=='ready')return;
 active.mode=active.mode===tab?'moves':tab;refresh(active)
}
function portrait(host,n){
 const art=document.createElement('div'),pic=new Image();
 pic.src=images[n].src;pic.alt=n;art.className='battle-artwork';
 art.append(pic);host.replaceChildren(art)
}
function landscape(b){
 const c=node('routeView'),bounds=c.getBoundingClientRect();
 if(!bounds.width||!bounds.height)return;
 const w=c.width=Math.round(bounds.width),h=c.height=Math.round(bounds.height);
 const ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
 ctx.fillStyle='#15416a';ctx.fillRect(0,0,w,h);
 const painters=[drawShrineArena,drawShrineArena,drawLavaArena,drawGrove,drawSky,drawPolar,drawWindArena,drawIronArena,drawFenArena,drawBeaconStrait,drawMirrorShoals,drawPearlTrench];
 ctx.save();
 if(b.i===14)drawVaultBattle(ctx,w,h,false,!!activeWeather(b));
 else if(b.i===13)drawOriginArena(ctx,w,h,false,!!activeWeather(b));
 else if(b.i===12)drawCrucibleArena(ctx,0,0,w,h,b.i*860,false,!!activeWeather(b));
 else painters[b.i](ctx,0,0,w,h,b.i*860);
 ctx.restore();
 const shade=ctx.createLinearGradient(0,0,0,h);shade.addColorStop(0,b.i>=9?'#07163318':'#071633b0');shade.addColorStop(.4,b.i>=9?'#0b234911':'#0b234945');shade.addColorStop(1,'#0b173b55');
 ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
 const cy=h*.595+Math.min(w*.19,h*.30,133)*.84;
 for(const x of [w*.251,w*.749]){
  ctx.beginPath();ctx.ellipse(x,cy,w*.205,Math.min(h*.055,w*.032),0,0,Math.PI*2);
  ctx.fillStyle='#101e3fa6';ctx.fill();ctx.strokeStyle='#aaeaff60';ctx.lineWidth=1.5;ctx.stroke()
 }
}
function vitals(b,side){
 const m=b[side],box=node(side+'Vitals');
 box.querySelector('strong').textContent=m.name;
 box.querySelector('small').textContent=battleTypeNames[getBattleType(m)];
 node(side+'HealthText').textContent=m.hp+' / '+m.maxHP+' HP';
 node(side+'SignalText').textContent='Signal '+m.signal;
 node(side+'HealthBar').style.width=m.hp/m.maxHP*100+'%';
 node(side+'HealthBar').style.backgroundColor=m.hp<m.maxHP*.25?'#ff8b74':'#5ce5ab';
 node(side+'SignalBar').style.width=m.signal+'%'
}
function controls(b){
 const moves=node('battleControls');
 const k=b.mode==='moves'?actions:tabs[b.mode]||[];
 if(b.phase==='won'||b.phase==='lost'){
  moves.innerHTML='<div id="routeOutcome"><strong>'+(b.result?'Victory':'Defeat')+'</strong><span>'+
  (b.result?'All three rivals defeated':'Tideclaw needs a rest')+'</span></div>';
  return
 }
 if(b.mode==='leave'){
  moves.innerHTML='<div id="routeOutcome"><strong>Leave the battle?</strong><span>Only this fight will restart.</span></div><button data-act="back">Stay</button><button data-act="exit">Leave battle</button>';
  return
 }
 // Keep the current controls mounted between clicks and lock both sides
 // during animations. A move cannot accidentally become the next action.
 if(moves.dataset.mode!==b.mode||!moves.querySelector('button[data-key]')){
  moves.dataset.mode=b.mode;
  moves.innerHTML=k.map(key=>{
   const desc=key==='ultimate'?'Signature Surge':aux[key]?aux[key][0]?'−'+aux[key][0]+' Signal':'Overload':allMoves[key].gain?'+'+allMoves[key].gain+' Signal':'−'+allMoves[key].cost+' Signal';
   const id=moveIDs[actions.indexOf(key)];
   return '<button data-key="'+key+'" data-act="'+key+'" '+(id?'id="'+id+'"':'')+'><strong>'+title(b.player,key)+'</strong><span>'+desc+'</span></button>'
  }).join('')+(b.mode==='moves'?'':'<button class="rv-back" data-act="back">Moves</button>')
 }
 const suggested=suggestion(b);
 for(const btn of moves.querySelectorAll('button[data-key]')){
  const key=btn.dataset.key,usable=available(b,key);
  btn.disabled=b.phase!=='ready'||!usable;
  btn.classList.toggle('rv-choice',!btn.disabled&&key===suggested);
  if(key==='ultimate')btn.lastElementChild.textContent=b.overload.charge===100?'Surge · Heal 35%':'Overload '+b.overload.charge+'%';
  else if(aux[key])btn.lastElementChild.textContent=aux[key][2];
  else if(allMoves[key].cost)btn.lastElementChild.textContent=usable?'−'+allMoves[key].cost+' Signal':'Need '+(allMoves[key].cost-b.player.signal)+' more'
 }
}
function refresh(b){
 if(b!==active)return;
 if((b.i>=12)&&b.raining!==!!activeWeather(b)){
  b.raining=!!activeWeather(b);
  if(b.phase!=='loading')landscape(b)
 }
 root.dataset.state=b.phase;root.dataset.mode=b.mode;root.dataset.turn=b.turn;
 node('battleTurnText').textContent='RIVAL '+String(b.i+1).padStart(2,'0')+'  ·  TURN '+b.turn;
 node('rivalTrainerName').textContent=routeTrainers[b.i].name;
 for(const side of ['player','enemy'])vitals(b,side);
 for(const [i,img] of [...node('rivalRoster').children].entries()){
  img.dataset.status=!b.squad[i].hp?'down':i===b.index?'active':'next';
  img.alt=b.squad[i].name+' '+(b.squad[i].hp?b.squad[i].hp+' HP':'defeated')
 }
 node('overloadBar').style.width=b.overload.charge+'%';
 node('overloadValue').textContent=b.overload.charge+'%';
 for(const el of root.querySelectorAll('button[data-tab]')){
  el.disabled=b.phase!=='ready';el.setAttribute('aria-pressed',String(el.dataset.tab===b.mode))
 }
 controls(b);
 node('battleAnnouncement').textContent=b.line;
 let hint='Wait for the next move…';
 if(b.phase==='ready'){
  const field=activeWeather(b)?'Rain '+(b.weather.until-b.turn+1)+' · ':'';
  const matchup=elementMultiplier(b.player,b.enemy,false,b);
  hint=b.mode==='scanner'?'Use at 100%. Commands are free except Tidal Vice.':
   b.mode==='field'?'Rain costs 20 · Traps 15 · Clear 10 Signal':
   b.mode==='tactics'?'Jab earns 5 · Stat moves cost 15 Signal':
   b.mode==='leave'?'You can challenge this rival again.':
   field+(b.hazard?'Trap set · ':'')+(b.enemy.guard?'Rival guarding':matchup===1?'Your move':'Aqua ×'+matchup)+' · Try '+title(b.player,suggestion(b))
 }
 if(b.result!==null)hint=b.result?'Continue to return to the route.':'Retry with full health or leave.';
 node('battleMatchup').textContent=hint;
 node('routeFlee').disabled=b.phase!=='ready'&&b.result===null;
 node('routeFinish').hidden=b.result===null;
 if(b.result!==null)node('routeFinish').innerHTML=b.result?'<button id="routeContinue" data-act="continue">Continue</button>':'<button id="routeRetry" data-act="retry">Retry</button><button data-act="exit">Back to route</button>'
}
function status(b,phase,line){
 b.phase=phase;b.line=line;refresh(b)
}
function closeFight(b,won){
 if(b!==active)return;
 active=null;root.hidden=true;root.removeAttribute('data-state');
 for(const side of ['player','enemy'])node(side+'BattleMonster').replaceChildren();
 node('rivalRoster').replaceChildren();
 document.getElementById('frame').inert=false;
 document.getElementById('world').focus({preventScroll:true});
 endRouteBattle(b.i,won)
}
async function beginRouteBattle(i){
 if(!Number.isInteger(i)||!routeTrainers[i]||active||modal?.type!=='roadBattle'||modal.i!==i)return;
 if(!root)setup();
 active=initFight(i);const b=active;
 document.getElementById('frame').inert=true;
 root.hidden=false;root.focus({preventScroll:true});
 const trainer=node('routeHead').getContext('2d');
 trainer.clearRect(0,0,32,34);drawActor(trainer,['rowan','mira','flint','nova'][i%4],16,34,'down',0,0);
 const roster=node('rivalRoster');
 roster.replaceChildren(...b.squad.map(m=>{const el=new Image();el.src=images[m.name].src;return el}));
 for(const side of ['player','enemy'])portrait(node(side+'BattleMonster'),b[side].name);
 refresh(b);landscape(b);await window.ScanbornStills.ready();
 if(active===b)status(b,'ready','Tideclaw faces '+b.enemy.name+'.')
}
function command(act){
 const b=active;if(!b)return;
 if(act==='retry'&&b.phase==='lost'){active=null;beginRouteBattle(b.i);return}
 if(act==='continue'&&b.phase==='won'){closeFight(b,true);return}
 if(act==='leave'&&b.result!==null){closeFight(b,b.result);return}
 if(act==='exit'&&(b.phase==='lost'||b.mode==='leave')){closeFight(b,b.result);return}
 if(b.phase!=='ready')return;
 if(act==='leave'||act==='back'){b.mode=act==='leave'?'leave':'moves';refresh(b);return}
 if(!(b.mode==='moves'?actions:tabs[b.mode]||[]).includes(act)||!available(b,act))return;
 b.mode='moves';root.focus({preventScroll:true});resolveRound(b,act)
}

// Keep a separate beat for action, impact, forced replacement and result.
// The previous canvas stays mounted until its defeat pose finishes.
const delay=ms=>new Promise(resolve=>setTimeout(resolve,motionOff()?Math.min(ms,50):ms));
async function perform(b,side,key){
 const ours=side==='player',other=ours?'enemy':'player',m=b[side];
 const fx=window.ScanbornStills,src=node(side+'BattleMonster'),dst=node(other+'BattleMonster');
 const name=title(m,key),self=key==='guard'||!allMoves[key];
 status(b,'acting',m.name+' · '+name);
 const impact=key==='ultimate'?2050:340;
 if(key==='ultimate')fx.surge(m.name,src);
 else fx.move(self?src:dst,src,self?key==='heal'?'Reconstruct':key==='disrupt'?'Focus':name:name);
 await delay(impact);
 if(active!==b)return;
 if(!allMoves[key]){
  support(b,key);b.line=name+' · '+aux[key][2];refresh(b);
  await delay(1080);
  return
 }
 const result=offence(b,side,key);
 if(result.damage)fx.hit(dst,0);
 status(b,'acting',result.note);
 if(!b[other].hp){
  const final=!ours||b.index===b.squad.length-1;
  if(final){
   fx.finish(src.firstElementChild,dst.firstElementChild);
   await delay(3320);
   b.result=ours;status(b,ours?'won':'lost',ours?routeTrainers[b.i].name+' yields the path.':'Guard to build Signal between attacks.');
   return
  }
  await delay(760);fx.retire(dst);await delay(2540);
  replaceOpponent(b);portrait(dst,b.enemy.name);
  status(b,'acting',routeTrainers[b.i].name+' sends '+b.enemy.name+'.');
  await fx.ready();await delay(800);
  return 'switch'
 }
 await delay(key==='ultimate'?1660:1460)
}
async function resolveRound(b,key){
 if(tabs.scanner.includes(key)&&key!=='ultimate'){
  await perform(b,'player',key);if(active===b)status(b,'ready',title(b.player,key)+' active. Choose a move.');return
 }
 const enemyMove=decision(b,key);
 for(const side of playerFirst(b,key,enemyMove)?['player','enemy']:['enemy','player']){
  const swapped=await perform(b,side,side==='player'?key:enemyMove);
  if(active!==b||b.result!==null)return;
  if(swapped)break
 }
 b.turn++;status(b,'ready',b.line)
}


// Install the live animation player lazily after its DOM mounts exist.
function installPoses(){
// One player per battle slot. Sprite sheets are requested only for selected fighters.
// Coordinates come from the approved 1080 by 680 previews. The battle owns all stats,
// feedback numbers and outcomes. This renderer only paints poses and move effects.
(() => {
'use strict';
const w=window, d=document;
const hosts=['player','enemy'].map(side=>d.getElementById(side+'BattleMonster'));
if(!hosts.every(Boolean))return;
const media=w.matchMedia('(prefers-reduced-motion: reduce)');
const reduced=()=>media.matches||d.documentElement.classList.contains('scanborn-reduced-motion');
// Let CSS reveal the portrait immediately, even between frames or on a settled result.
const style=d.createElement('style');
style.textContent=`
@media (prefers-reduced-motion: reduce){
 [data-battle-stills] > .battle-still-layer{display:none!important}
 [data-battle-stills] > img{visibility:visible!important}
}
.scanborn-reduced-motion [data-battle-stills] > .battle-still-layer{display:none!important}
.scanborn-reduced-motion [data-battle-stills] > img{visibility:visible!important}`;
d.head.append(style);
const registry=new Map(), slots=new Map(), sheets=new Map();
const norm=s=>String(s||'').trim().toLowerCase().replace(/’/g,"'");
const now=()=>performance.now();
let raf=0, bite;
const C=x=>Math.min(1,Math.max(0,x)),lerp=(a,b,f)=>a+(b-a)*f;
function E(x){x=C(x);return x*x*(3-2*x)}
const R=(t,a,b)=>E((t-a)/(b-a)),P=(t,a,b,c,d)=>R(t,a,b)*(1-R(t,c,d));
const rand=i=>((Math.sin(i*36.153+4.78)*43232.2)%1+1)%1;
function drawing(g,dims){
 function path(data,fill,stroke,width=1){
  const p=new Path2D(data);
  if(fill){g.fillStyle=fill;g.fill(p)}
  if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
 }
 function ellipse(x,y,rx,ry,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.fill()}
 function ring(x,y,rx,ry,col,width=2){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.ellipse(x,y,rx,ry,0,0,2*Math.PI);g.stroke()}
 function glow(x,y,r,col){const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)}
 function line(x,y,X,Y,col,width){g.strokeStyle=col;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function fangs(t,x,y,start=1.17,size=1){
  const i=Math.floor((t-start)*20+1e-6);
  if(bite?.naturalWidth&&i>=0&&i<32)g.drawImage(bite,i%8*250,(i>>3)*210,250,210,x-250*size,y-210*size,500*size,420*size);
 }
 return {C,E,lerp,R,P,rand,TAU:2*Math.PI,path,ellipse,ring,glow,line,fangs,dims};
}
function load(name){
 if(sheets.has(name))return sheets.get(name);
 const img=new Image();
 img.decoding='async';
 img.onload=wake;
 img.onerror=()=>{sheets.delete(name);wake()};
 sheets.set(name,img);
 img.src=atlases[name.toLowerCase()];
 if(!bite&&['Emberfang','Blazetail','Infernodrake','Thundermaw','Frosttitan','Tremormaw','Frosthorn','Glacierfang'].includes(name)){
  bite=new Image();bite.src=atlases.bite;
 }
 return img;
}
function restore(p){
 p.img.style.visibility='';p.layer.style.visibility='hidden';
 p.host.style.zIndex=p.baseZ;
}
function mount(host){
 if(!hosts.includes(host))return;
 const art=host.querySelector('.battle-artwork'),img=art?.querySelector('img'),rig=registry.get(img?.alt),old=slots.get(host);
 if(old&&old.img===img&&old.rig===rig&&old.layer.isConnected)return old;
 if(old){restore(old);old.layer.remove();delete old.art.dataset.battleStills;slots.delete(host)}
 if(!rig)return;
 const layer=d.createElement('canvas'),g=layer.getContext('2d');
 if(!g)return;
 const side=host===hosts[0]?1:-1;
 layer.className='battle-still-layer';layer.setAttribute('aria-hidden','true');
 layer.style.cssText='display:block;position:absolute;pointer-events:none;visibility:hidden;max-width:none!important;max-height:none!important;z-index:2;top:50%;left:50%';
 layer.style.setProperty('transform','translate(-50%,-50%) scaleX('+(-side)+')','important');
 art.append(layer);
 const p={host,art,img,layer,g,side,rig,baseZ:host.style.zIndex,draw:drawing(g,rig.dims),at:now(),index:0,guardUntil:0,signatureUntil:0};
 slots.set(host,p);
 if(!reduced())p.sheet=load(rig.name);
 return p;
}
function refresh(){
 for(const host of hosts)mount(host);
 // Release references to decoded atlases after team changes.
 for(const name of sheets.keys())if(!Array.from(slots.values()).some(p=>p.rig.name===name))sheets.delete(name);
 wake();
}
function register(name,moves,names,dims,frame){
 const lookup=new Map(moves.map((m,i)=>[norm(m.name),i]));
 for(const [i,m] of moves.entries())for(const alias of m.aliases||[])if(!lookup.has(norm(alias)))lookup.set(norm(alias),i);
 registry.set(name,{name,moves,names,dims,frame,lookup});
 refresh();
}
function start(p,index,delay=0,from=0,cinema=false){
 if(!p||p.terminal||reduced()||d.hidden)return false;
 const at=now()+Math.max(0,delay),job={index,at,from,cinema};
 if(delay)p.pending=job;
 else {p.pending=null;Object.assign(p,job)}
 if(index>=19)p.terminal=true;
 p.settled=false;p.next=0;wake();return true;
}
// Align the first contact to the game's 340ms impact, retaining anticipation and recovery.
function sample(p,ms){
 const {index:i,rig:r,from}=p, spec=r.moves[i],end=spec.duration;
 let t;
 if(i===0)t=(ms/1000)%end;
 else if(i===17)t=.88+ms/500;
 else if(i===20)t=.68+ms/850;
 else if(i===19)t=ms/800;
 else if(i===16||i===18||spec.self===true||/^(Healing Wave|Nature's Guard|Starfall Shift)$/.test(spec.name)){
  t=from+ms/505;
  if(i===12&&t>=1.98)t=end;
 }else{
  const contact=spec.contact,impact=p.cinema?2050:340;
  t=ms<impact?contact*ms/impact:contact+(ms-impact)/(p.cinema?740:410);
 }
 if(t>=end){
  if(i>=19){p.settled=true;t=end-.01}
  else{p.index=0;p.at=now();p.from=0;p.cinema=false;t=0}
 }
 return r.frame(r.moves[p.index],t,p.g,p.draw);
}
function paint(p,clock){
 if(p.pending&&clock>=p.pending.at){Object.assign(p,p.pending);p.pending=null}
 const {layer,g,art,rig,side}=p;
 if(!p.sheet?.naturalWidth||p.failed)return;
 const box=art.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const other=hosts[side===1?1:0].querySelector('.battle-artwork')?.getBoundingClientRect();
 const scale=Math.min(box.width/339,box.height/321,.83);
 const distance=other?.width?Math.abs(other.left+other.width/2-box.left-box.width/2):box.width;
 const gap=Math.min(distance,scale*700),pad=Math.min(box.width*.53,scale*216);
 const width=gap+2*pad,height=scale*494;
 const density=Math.min(3,w.devicePixelRatio||1);
 const cw=Math.ceil(width*density),ch=Math.ceil(height*density);
 if(cw!==layer.width||ch!==layer.height){layer.width=cw;layer.height=ch}
 layer.style.setProperty('width',width+'px','important');
 layer.style.setProperty('height',height+'px','important');
 layer.style.left='calc(50% + '+(side*gap/2)+'px)';
 const frame=sample(p,Math.max(0,clock-p.at)),{k,x,y,ghost,fx,under}=frame;
 const [sw,sh]=rig.dims[k],dw=frame.width,dh=dw*sh/sw;
 g.resetTransform();g.clearRect(0,0,cw,ch);
 // Source poses face left. Mirror the entire player canvas, including attack trails.
 const sx=Math.max(1,gap)/517;
 g.setTransform(-density*sx,0,0,density*scale,(width-pad+300*sx)*density,(height/2-362*scale)*density);
 for(const f of under)f();
 g.save();g.beginPath();g.rect(-300,-200,1800,726);g.clip();
 const xx=p.index===19?300:x;
 function stamp(offset,alpha){
  g.save();g.translate(xx+offset,y+146);g.scale(-scale/sx,1);g.globalAlpha=alpha;
  // Keep the base of Tremormaw’s coils planted as its jaw extends.
  const ember=rig.name==='Emberfang';
  g.drawImage(p.sheet,ember?k%5*560:k%5*448+3,ember?Math.floor(k/5)*427:Math.floor(k/5)*448+3,sw,sh,(frame.rightInset??dw/2)-dw,-dh,dw,dh);g.restore();
 }
 if(ghost>0){stamp(-54,ghost*.16);stamp(-27,ghost*.24)}
 stamp(0,1);g.restore();
 // Hit and defeat previews include a demonstration attacker. Live battles already have one.
 if(p.index!==17&&p.index!==20)for(const f of fx)f();
 p.host.style.zIndex=p.index>0&&p.index<16?'4':p.baseZ;
 layer.dataset.pose=rig.names[k];layer.dataset.move=rig.moves[p.index].name;
 layer.style.visibility='visible';p.img.style.visibility='hidden';art.dataset.battleStills='true';
 p.next=clock+(p.index===0?90:32);
}
function tick(t){
 raf=0;
 if(d.hidden||reduced())return;
 let running=false;
 for(const p of slots.values()){
  if(!p.art.isConnected||!p.host.offsetWidth||!p.sheet?.naturalWidth||p.failed||p.settled)continue;
  try{if(!p.next||t>=p.next||p.pending?.at<=t)paint(p,t);running=true}
  catch(error){p.failed=true;restore(p);delete p.art.dataset.battleStills;console.warn('Battle pose fallback',p.rig.name,error)}
 }
 if(running)wake();
}
function wake(){if(!raf&&!d.hidden&&!reduced()&&slots.size)raf=requestAnimationFrame(tick)}
function preference(){
 for(const p of slots.values()){
  if(d.hidden||reduced())restore(p);
  else{p.sheet=load(p.rig.name);p.next=0;p.settled=false}
 }
 wake();
}
function move(target,source,title){
 const p=mount(source);
 if(!p||reduced()||d.hidden||!p.sheet?.naturalWidth||p.failed)return false;
 const key=norm(title),own=target===source;
 let i=p.rig.lookup.get(key);
 if(key==='soul drain')i=12;
 if(own){
  if(i===12&&p.rig.moves[i].self===true){if(p.rig.moves[i].guard)p.guardUntil=now()+3100}
  else if(i===12&&/guard|healing|^starfall shift$/.test(key)){if(key.includes('guard'))p.guardUntil=now()+3100}
  else if(/guard|block|brace|shield|fortify|firewall/.test(key)){i=16;p.guardUntil=now()+3100}
  else if(/heal|reconstruct|renewal|reboot|focus|amplify|battery|accelerate/.test(key)){
   if(p.index>0&&p.index<16&&now()-p.at<1250)return false;
   i=18;
  }else return false;
 }else{
  if(i===15&&now()<p.signatureUntil)return true;
  if(i===undefined)i=/heavy attack/.test(key)?4:/attack|quick strike|physical/.test(key)?1:/energy|special/.test(key)?2:undefined;
  if(i===undefined)return false;
  p.guardUntil=0;
 }
 return start(p,i);
}
function hit(host,delay){
 const p=mount(host);if(!p)return;
 const guarded=now()+delay<p.guardUntil;
 p.guardUntil=0;
 start(p,guarded?16:17,delay,guarded?.99:0);
}
function finish(winner,loser){
 for(const [art,i] of [[winner,19],[loser,20]]){
  const p=mount(art?.parentElement);
  if(p&&art===p.art)start(p,i,650);
 }
}
function surge(name,source,done){
 const p=mount(source);
 if(!p||p.rig.name!==name||!p.sheet?.naturalWidth||p.failed||!start(p,15,0,0,true))return false;
 p.signatureUntil=now()+3600;
 let ended=false;
 function end(){
  if(ended)return;
  ended=true;clearTimeout(timer);d.removeEventListener('visibilitychange',end);done?.();
 }
 const timer=setTimeout(end,2700);
 d.addEventListener('visibilitychange',end);
 return true;
}
const originalSurge=w.scanbornSurges?.play;
if(originalSurge)w.scanbornSurges.play=function(name,title,source,target,audio,done){
 if(!registry.has(name))return originalSurge.apply(this,arguments);
 return surge(name,source,done);
};
// Wait for mounted sheets before accepting the first move. Retire one defender
// without forcing the attacker into its terminal pose before the last KO.
async function ready(){
 refresh();
 // Some embedded browsers suspend decode() while the page is in the
 // background. Keep the static portraits usable until onload wakes the rig.
 if(!reduced()){
  const pictures=[...sheets.values(),...(bite?[bite]:[])];
  let timer;
  const decoded=Promise.allSettled(pictures.map(async img=>img.decode?.()));
  const fallback=new Promise(resolve=>{timer=setTimeout(resolve,1900)});
  try{await Promise.race([decoded,fallback])}finally{clearTimeout(timer)}
 }
 wake()
}
function retire(host){const p=mount(host);if(p)start(p,20)}
w.ScanbornStills=Object.freeze({register,move,hit,finish,surge,ready,retire});
for(const host of hosts)new MutationObserver(refresh).observe(host,{childList:true});
new MutationObserver(preference).observe(d.documentElement,{attributes:true,attributeFilter:['class']});
media.addEventListener?.('change',preference);
d.addEventListener('visibilitychange',preference);
w.addEventListener('resize',preference);
if(w.IntersectionObserver){const io=new IntersectionObserver(wake);for(const h of hosts)io.observe(h)}
})();

// Tideclaw • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Tideclaw',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Fin Snap","kind":"melee","duration":2.4,"mode":"slash","contact":1.15},
 {"name":"Bubble Jet","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.91},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.26},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.15},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.91},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Tidal Bastion","kind":"multi","duration":3,"mode":"rake","contact":1.35},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.76},
 {"name":"Tidal Pincer","kind":"melee","duration":2.5,"mode":"split","contact":1.15},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":1.02},
 {"name":"Healing Wave","kind":"ranged","duration":3.35,"mode":"inferno"},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.74},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.26},
 {"name":"Tidal Vice","kind":"howl","duration":3.8,"mode":"signature","contact":1.71},
 {"name":"Crossed Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","cheer","rest","charge","release","jump","landing","spread","clap","ready"],[[442,438],[442,275],[442,328],[442,300],[442,300],[442,308],[442,397],[442,417],[442,439],[411,442],[416,442],[442,161],[376,442],[442,359],[342,442],[442,340],[442,409],[442,431],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function embers(x,y,t,power=1,hue='water'){let a=C(power);if(!a)return;g.save();g.globalAlpha=a;let isWater=hue==='water',isHeal=hue==='heal';let co=isWater?'#67d9ff':isHeal?'#74f4a7':'#ff8b3b',cc=isWater?'#d5f8ff':isHeal?'#e0ffb0':'#ffedb1';glow(x,y,65*a,isHeal?'#45fa7544':isWater?'#51bcff44':'#ff651d44');
 for(let i=0;i<32;i++){let f=(t*1.2+rand(i+5))%1,ang=TAU*rand(i+40)+t*2.2,rr=68*(1-f)+8;let sx=x+Math.cos(ang)*rr,sy=y+Math.sin(ang)*rr*.70;g.globalAlpha=a*Math.sin(Math.PI*f);line(sx,sy,sx+Math.cos(ang)*10,sy+Math.sin(ang)*10,i%3?co:cc,1.9);ellipse(sx,sy,2,2,cc)}g.restore();}
function streaks(x,y,t,a,color='#3fe1ff'){if(!a)return;g.save();g.globalAlpha=a;for(let i=0;i<22;i++){let px=x-60-rand(i+4)*270,py=y-100+rand(i+53)*190,l=35+rand(i+80)*150;let d=g.createLinearGradient(px-l,py,px,py);d.addColorStop(0,'transparent');d.addColorStop(1,i%4===0?'#fff4c4':color);line(px-l,py,px,py,d,1+rand(i+11)*3)}g.restore()}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#70dcff':guard?'#ffd3a0':'#ff9b45',hi=water?'#defaff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'70,195,255':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'190,240,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#007afa88');d.addColorStop(.55,'#22dafa');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#76efff',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function fireball(x,y,t,a,size=1,kind='water',dir=1){
 if(a<=0)return;g.save();g.translate(x,y);g.scale(dir*size,size);g.globalAlpha=C(a);g.globalCompositeOperation='screen';let water=kind==='water';let color=water?'#36aee7':'#ff651f',hot=water?'#b5eeff':'#ffd56f',white=water?'#ecfdff':'#fff9db';glow(0,0,75,color+'66');
 let d=g.createLinearGradient(-130,0,32,0);d.addColorStop(0,'transparent');d.addColorStop(.4,color+'75');d.addColorStop(.77,hot);d.addColorStop(1,white);
 path('M-130 1 Q-77 -26 -43 -15 Q-61 -38 -13 -22 Q28 -39 43 0 Q28 35 -13 23 Q-55 42 -41 13 Q-82 31 -130 1Z',d);
 let r=g.createRadialGradient(14,-5,0,7,0,29);r.addColorStop(0,white);r.addColorStop(.48,hot);r.addColorStop(1,color);ellipse(6,0,33,24,r);
 for(let i=0;i<14;i++){let f=(t*4+rand(i))%1;let tx=-15-f*(55+rand(i+13)*65),ty=(rand(i+22)-.5)*52*f;g.globalAlpha=a*(1-f);line(tx,ty,tx-10-rand(i)*12,ty+2,i%3?hot:white,2.4)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#abffff':'#28c4f5',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#ff6a2333');g.restore()}
function flameJet(x1,y1,x2,y2,t,a,size=1){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const len=x2-x1,dy=y2-y1;
 for(let j=0;j<4;j++){let w=(40-j*9)*size,d=g.createLinearGradient(x1,y1,x2,y2);d.addColorStop(0,j===3?'#ffffe3':'#ffdd6f');d.addColorStop(.42,j===3?'#fff3b8':'#ff6825');d.addColorStop(1,'transparent');
 let phase=Math.sin(t*29+j*1.5),k=Math.cos(t*19+j*.7);
 path(`M${x1} ${y1-6} Q${x1+len*.35} ${y1-w*(.7+.15*phase)} ${x1+len*.63} ${y1+dy*.6-w*(.5+.12*k)} Q${x1+len*.91} ${y2-w*.65} ${x2+15} ${y2} Q${x1+len*.66} ${y1+dy*.62+w*.8} ${x1+len*.36} ${y1+w*.62}Z`,d);}
 for(let i=0;i<30;i++){let f=(t*2.3+rand(i))%1;let sx=x1+f*len,sy=y1+f*dy+(rand(i+36)-.5)*70*f*size;g.globalAlpha=a*(1-f*.7);line(sx,sy,sx-9-rand(i+3)*20,sy+3,'#ffe8a0',2.3)}g.restore();}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function surf(x,y,t,h,k=1){
 let u=(t-h)/.82;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=1-u;
 ring(0,0,44+188*u,8+32*u,'#96ffff',4);ring(0,2,20+145*u,5+26*u,'#34c7ff',5);
 for(let i=0;i<48;i++){let a=rand(i+10)*2-1,l=(120+rand(i)*500)*u-560*u*u;if(l>0){let z=(33+u*190)*a;ellipse(z,-l,2+rand(i)*4,3+rand(i)*7,i%3?'#5adaff':'#d3ffff')}}
 g.restore()
}
function vice(x,y,t,h,scale=1,vertical=false){
 let u=t-h;if(u<-.7||u>.55)return;
 let a=P(u,-.70,-.41,.14,.53),gap=170-158*R(u,-.29,0);
 g.save();g.translate(x,y);g.scale(scale,scale);if(vertical)g.rotate(Math.PI/2);g.globalAlpha=a;
 for(let d of [-1,1]){g.save();g.scale(d,1);g.translate(gap,0);let grad=g.createLinearGradient(0,-130,80,130);grad.addColorStop(0,'#ccffff');grad.addColorStop(.4,'#36dcf5');grad.addColorStop(1,'#1267c2');
 path('M0 -130 Q160 0 0 130 L27 58 5 30 48 0 5 -30 27 -58Z',grad,'#d8ffff',3);
 path('M34 -82 Q104 0 30 91 Q123 0 34 -82','#e5ffff');for(let j=0;j<10;j++){let f=(t*1.55+rand(j))%1;ring(38+rand(j+3)*74,145-f*290,2+j*.52,2+j*.52,'#96eaff',1.8)}g.restore()}
 g.restore()
}


let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'&&spec.mode!=='inferno'){
  let mode=spec.mode,heavy=mode==='inferno'||mode==='resonance',prep=heavy?.9:.70,release=prep+.12,arrive=heavy?prep+.84:prep+.57,finish=arrive+.38;
  if(mode==='pulse'){prep=.46;release=.57;arrive=1.02;finish=1.33}
  if(t>=.28&&t<prep)pose=t<prep*.72?'wind-up':'heat';
  if(t>=prep&&t<finish)pose='ranged';if(t>=finish&&t<finish+.19)pose='return-flap';
  let a=P(t,.24,.48,prep,release+.10);x-=18*a;y+=0;
  let move=R(t,release,arrive),active=t>=release&&t<=arrive;
  fx.push(()=>embers(x+51,y-49,t,a,'water'));
  if(mode==='fire'){for(let i=0;i<6;i++){let u=(t-release+.045*i)/.6;if(u>0&&u<1)fx.push(()=>{let xx=lerp(x+151,tx-64,u),yy=336+32*u+16*Math.sin(i*3+u*4);ring(xx,yy,9+i*2,9+i*2,'#aefaff',2);ellipse(xx-4,yy-6,3,3,'#fff')})}if(active)fx.push(()=>fireball(lerp(x+162,tx-64,move),329+36*move,t,1,.8,'water'))}else if(mode==='inferno'){let z=P(t,release,release+.14,arrive+.10,arrive+.40);fx.push(()=>flameJet(x+157,y+2,tx-65,ty-10,t,z,1.4));}
  else if(mode==='resonance'||mode==='ripple'){if(active)fx.push(()=>energyRings(lerp(x+157,tx-60,move),y-36,t,1,mode==='resonance'?1.4:.85,mode));}
  else if(active)fx.push(()=>fireball(lerp(x+157,tx-63,move),lerp(y-36,ty-12,move),t,1,mode==='pulse'?.78:1.0));
  hit=arrive;fx.push(()=>sparkBurst(tx-48,ty-20,t,hit,'water',heavy?1.35:.9));if(heavy)fx.push(()=>sparkBurst(tx-48,ty-20,t,hit+.15,'water',1.03));
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=mode==='slam'||mode==='crash',fast=mode==='quick'||mode==='dash'||mode==='tap';
  let a=fast?.58:heavy?.96:.80,contact=fast?.91:heavy?1.26:1.15,ret=contact+.22,done=ret+.52;
  if(mode==='dash'){a=.49;contact=.76;ret=.91;done=1.44}
  let f=R(t,a,contact)*(1-R(t,ret,done)),p=P(t,.26,.52,a,a+.08);
  let amount=mode==='slash'?340:mode==='quick'||mode==='tap'?308:heavy?290:283;x=300-22*p+amount*f;
  y=378-(heavy?(mode==='crash'?110:86):47)*Math.sin(Math.PI*R(t,a,contact))*(1-R(t,ret,done));
  if(t>=.28&&t<a)pose='wind-up';if(t>=a&&t<contact)pose=mode==='quick'||mode==='tap'?'rush':(heavy?'lunge-down':'rush');if(t>=contact&&t<ret)pose=mode==='quick'?'bite-closed':heavy?'braced':mode==='dash'?'rake':'rake';if(t>=ret&&t<done)pose='return-flap';
  ghost=P(t,a,a+.09,contact,contact+.16)*.7;hit=contact;
  if(mode==='slash'){if(t>=a&&t<contact)pose='launch';if(t>=contact&&t<ret+.05)pose='bite-closed';fx.push(()=>{sparkBurst(tx-67,ty-31,t,hit,'water',.58);surf(tx-90,498,t,hit,.52)})}
  if(mode==='dash')fx.push(()=>{g.save();g.globalAlpha=P(t,.34,.50,.77,1.13);glow(x-61,y,155,'#2cbff1aa');streaks(x,y,t,ghost,'#98ffff');g.restore()});
  if(mode==='quick'||mode==='tap'){if(t>=contact-.12&&t<ret)pose='rake'}
  if(mode==='split'){
   if(t>=a-.18&&t<contact)pose='spread';if(t>=contact&&t<ret+.12)pose='clap';fx.push(()=>vice(tx-72,ty-15,t,hit,.65,true))
  }
  if(heavy){
   const crash=mode==='crash',lift=crash?.55:.64,peak=crash?1.02:.88;
   if(t>=lift&&t<peak)pose=crash?'air':'rear';
   if(t>=peak&&t<contact)pose=crash?'dive':'rush';
   if(t>=contact&&t<ret+.10)pose='impact';
   y=378-(crash?101:59)*R(t,lift,peak)*(1-R(t,peak+.03,contact));
   x=300+283*R(t,lift,contact)*(1-R(t,ret+.03,done));ghost=0;
   if(crash)fx.push(()=>surf(tx-75,510,t,contact,1.02));
  }
  if(mode==='tap'){fx.push(()=>sparkBurst(tx-65,ty-15,t,hit,'water',.65));}
  else if(mode==='breaker'){fx.push(()=>slash(tx-50,ty-16,t,hit,'normal',mode==='breaker'?1.20:1));fx.push(()=>fracture(tx-40,ty-10,t,hit,mode==='breaker'?1.12:.85));}
  else if(heavy){fx.push(()=>sparkBurst(tx-35,515,t,hit,'water',mode==='crash'?1.5:1.2));fx.push(()=>sparkBurst(tx-45,ty-12,t,hit,'water',1.0));}
  else if(mode==='dash')fx.push(()=>slash(tx-55,ty-16,t,hit,'normal',1.1));
  fx.push(()=>sparkBurst(tx-50,ty-15,t,hit,'water',fast?.65:1));if(heavy)fx.push(()=>{let u=C((t-hit)/.48);if(t>=hit&&u<1){g.save();g.globalAlpha=1-u;ring(tx-35,515,12+180*u,4+45*u,'#78dff5',4*(1-u)+1);g.restore()}});
 }
 else if(spec.kind==='multi'){
  pose=t<.25?'idle-mid':t<.47?'braced':t<1.07?'shield':t<1.35?'rush':t<1.71?'ranged':t<2.13?'braced':'idle-mid';
  hit=1.35;x+=252*P(t,1.07,hit,1.69,2.2);
  fx.push(()=>{g.save();g.globalAlpha=P(t,.31,.56,1.42,1.9);glow(x+71,367,160,'#2cdafa58');for(let i=0;i<3;i++)ring(x+82+i*10,366,52+i*8,113+i*10,'#7beaff',3-i*.6);g.restore();sparkBurst(tx-97,ty,t,hit,'water',.88);surf(x,520,t,hit,.56)});
 }
 else if(spec.kind==='howl'){
  hit=1.71;pose=t<.29?'idle-mid':t<.72?'heat':t<hit?'spread':t<2.22?'clap':t<2.85?'heat':'idle-mid';

  fx.push(()=>{embers(x+68,329,t,P(t,.20,.55,1.1,1.5),'water');vice(tx-26,ty-27,t,hit,1.1);surf(tx-16,520,t,hit,1.04);sparkBurst(tx-26,ty-27,t,hit,'water',.89);
   for(let i=0;i<9;i++){let u=(t-hit-.22-i*.049)/.8;if(u>0&&u<1){let xx=lerp(tx-38,x+65,u),yy=lerp(371,322,u)-Math.sin(Math.PI*u)*(80+35*rand(i));glow(xx,yy,22,'#28d9ffc9');ellipse(xx,yy,5,5,'#bfffff')}}
  });
 }
 else if(spec.mode==='inferno'){
   pose=t<.28?'idle-mid':t<.66?'heat':t<1.95?'victory-settle':t<2.26?'braced':t<2.57?'flinch':'idle-mid';


   fx.push(()=>{let a=P(t,.3,.64,1.65,2.0);g.save();g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.87+i*.25)%1;ring(300,520-272*f,160-f*50,26,'#7ff5fe',3)}g.restore();risingParticles(t,x,y,a,true);void 0;if(t>=1.95&&t<2.26)fireball(lerp(707,388,R(t,1.95,2.26)),355,t,1,.9,'fire',-1);sparkBurst(385,350,t,2.26,'fire',.8);void 0});
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;

  fx.push(()=>sparkBurst(390,350,t,1.12,'guard',.70));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  x=300;y=378;
  pose=t<.34?idle(t):t<.66?'idle-up':t<1.65?'victory':t<1.90?'victory-settle':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-sag';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:2,impact:15,rear:14,spread:16,clap:17,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===18?5:0),width:[316,370,380,395,395,390,334,314,315,298,292,358,264,368,220,340,331,321,330][k],hit,ghost,fx,under};
});

// Gustrel • pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Gustrel',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Gust Talon","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Cyclone Burst","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Gale Ambush","kind":"melee","duration":2.35,"mode":"ambush","contact":0.78},
 {"name":"Cyclone Feint","kind":"protect","duration":3.35,"mode":"siphon","contact":1.48},
 {"name":"Gale Ascendant","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Gale Talons","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Wing Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[442,267],[442,275],[442,185],[412,442],[442,409],[442,387],[442,436],[442,412],[442,422],[436,442],[442,419],[442,149],[442,376],[442,429],[442,430],[442,438],[442,431],[442,385],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#76ffcc':guard?'#ffd3a0':'#ff9b45',hi=water?'#efffff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'50,240,183':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'200,252,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#54ffd4':'#eefcff',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#27ebbb44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function gust(x,y,t,a,k){
 if(a<=0)return;g.save();g.translate(x,y);g.rotate(-.19);g.scale(k,k);g.globalAlpha=a;
 for(let i=0;i<8;i++){let u=(i/8+t*1.31)%1,r=59+111*u,ang=t*12+i*1.6;g.globalAlpha=a*Math.sin(Math.PI*u);g.beginPath();g.ellipse(0,119-244*u,r,25+16*u,0,ang,ang+4.9);g.lineWidth=2+7*u;g.strokeStyle=i%3?'#66feda':'#fbffd1';g.stroke()}
 for(let i=0;i<22;i++){let f=(rand(i)+t*.87)%1,ang=t*8+i*2;g.save();g.translate((86+94*f)*Math.cos(ang),125-f*250+26*Math.sin(ang));g.rotate(ang*.5);g.globalAlpha=a*Math.sin(f*Math.PI);path('M-14 0 Q0 -8 14 0 Q-2 6 -14 0',i%2?'#fff5b0':'#92ffe1');g.restore()}g.restore()
}
function boost(x,t,h){g.save();g.globalAlpha=P(t,h,h+.15,h+.48,h+.74);for(let i=0;i<3;i++){let yy=445-i*27-72*R(t,h,h+.76);line(x-180,yy,x-160,yy-17,'#82ffdd',5);line(x-160,yy-17,x-140,yy,'#82ffdd',5)}g.restore()}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.68||t>1.73?'braced':'shield'}
function pebble(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);path('M-1 -.45 L-.05 -1 .9 -.5 .81 .4 -.2 .84 -1 .36Z','#10b89a','#aaffda',.13);path('M-1 -.45 L-.05 -1 .9 -.5 .2 -.16Z','#ffffff');g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.65;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<21;j++){let a=j*TAU/21,r=k*(22+u*(90+rand(j)*109));pebble(x+Math.cos(a)*r,y+Math.sin(a)*r*.61-78*Math.sin(u*3)+48*u, k*(3+rand(j)*8),a+u*6)}g.restore()}
function bolt(x,y,X,Y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<24;j++){let u=(t*1.85+j/24)%1;pebble(lerp(x,X,u),lerp(y,Y,u)+Math.sin(u*12+j)*15,2+rand(j)*4,j+t*9)}g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#cfeeff');g.restore()}
function rakeMarks(x,y,t,h,reverse=false){let u=(t-h+.075)/.39;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(1,reverse?-1:1);g.globalAlpha=Math.sin(Math.PI*u);for(let j=-1;j<2;j++){g.save();g.translate(j*28,j*-9);g.rotate(-.12+.24*u);path('M-89 -100 Q-5 -3 79 96 Q-45 6 -89 -100Z','#ffd288','#fff6ce',3);g.restore()}g.restore()}

let pose=idle(t),x=300,y=378,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){y-=14*P(t,.15,.75,.9,1.56);pose=t<.23||t>1.46?'idle-mid':t<.54||t>1.13?'idle-up':'air'}
 else if(spec.kind==='ranged'){
 let m=spec.mode,res=m==='resonance',p=m==='pulse',a=p?.39:.67;hit=res?1.54:p?.86:1.29;let u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.18);
 pose=t<.2?'idle-mid':t<a?'heat':t<hit+.17?'ranged':t<hit+.39?'braced':'idle-up';
 fx.push(()=>{let xx=lerp(426,773,u),yy=lerp(333,370,u);if(f>0){g.save();g.globalAlpha=f;
 if(m==='fire'){gust(xx,yy,t,1,.62);energyRings(xx,yy,t,1,.58)}
 else if(p){glow(xx,yy,64,'#5adfffee');ellipse(xx,yy,14,14,'#e7fbff');bolt(452,344,xx,yy,t,f)}
 else{energyRings(xx,yy,t,f,res?1.31:.84);if(res)bolt(451,343,xx,yy,t,f)}
 g.restore()}if(res)boost(x,t,1.97);burst(762,384,t,hit,res?1.22:.83);sparkBurst(763,376,t,hit,'water',res?1.1:.65)})
 }


 else if(spec.kind==='protect'){
 hit=1.48;let fake=P(t,.33,.72,.75,1.06),dash=P(t,1.03,1.48,1.68,2.49);x+=145*fake+308*dash;y-=42*fake+19*dash;
 pose=t<.2?'idle-mid':t<.36?'wind-up':t<.79?'rush':t<1.05?'braced':t<1.38?'rush':t<1.85?'strike':t<2.31?'launch':t<2.57?'impact':t<2.96?'heat':'idle-mid';
 ghost=.75*P(t,.39,.5,1.29,1.5);
 fx.push(()=>{gust(458,390,t,P(t,.4,.7,1,1.47),.68);gust(790,394,t,P(t,1.27,1.48,1.74,2.13),.81);sparkBurst(770,370,t,hit,'water',.85);})
 }
 else if(spec.kind==='howl'){
 hit=1.85;let lift=P(t,.36,.95,1.13,1.88),u=P(t,.87,1.85,2.14,3.04);
 x+=310*u-33*P(t,.2,.57,.66,1.07);y-=lift*99+Math.sin(u*Math.PI)*19;
 pose=t<.2?'idle-mid':t<.46?'wind-up':t<.62?'air':t<1.34?'air':t<1.81?'dive':t<1.99?'strike':t<2.14?'rake':t<2.48?'launch':t<2.87?'rush':t<3.15?'impact':t<3.57?'victory':'idle-mid';

 ghost=.84*P(t,.65,.88,1.58,1.86);
 under.push(()=>{gust(x,385-lift*70,t,P(t,.24,.67,1.42,1.88),.97);for(let i=0;i<4;i++){let h=.97+i*.19;gust(318+128*i,308+i*29,t,P(t,h,h+.18,h+.29,h+.65),.47)}});
 fx.push(()=>{gust(800,381,t,P(t,1.53,1.9,2.28,2.91),1.2);rakeMarks(761,365,t,hit);sparkBurst(773,368,t,hit,'water',1.04);fracture(768,390,t,hit);})
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
 let m=spec.mode,fast=['ambush','dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',a=fast?.27:heavy?.5:.43;
 hit=m==='dash'?.66:fast?.78:heavy?1.38:arc?1.24:1.09;
 let u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.97)),z=(t-a)/(hit-a);
 x+=314*(u-v)-22*P(t,.1,a-.02,a,a+.17);y-=Math.sin(u*Math.PI)*(heavy?(m==='crash'?77:53):m==='ambush'?86:m==='dash'?29:20)+Math.sin(v*Math.PI)*18;
 let contact=m==='ambush'?'strike':heavy?'impact':arc||m==='dash'?'rake':m==='split'||m==='breaker'?'strike':m==='slash'?'rake':'bite-closed';
 pose=t<.12?'idle-mid':t<a?'wind-up':t<hit?(heavy?(z<.19?'air':z<.8?'rush':'dive'):z<.31?'launch':'rush'):t<hit+.23?contact:v<.3?'launch':v<.72?'rush':v<.97?'impact':arc&&t<2.68?'victory':'idle-mid';
 ghost=P(t,a,a+.09,hit-.12,hit)*(m==='dash'?1:.38);

 fx.push(()=>{if(m==='ambush')gust(745,380,t,P(t,.6,.77,.97,1.48),.7);if(m==='dash'||arc)rakeMarks(769,371,t,hit,arc);if(m==='slash')rakeMarks(760,374,t,hit);if(m==='breaker'||m==='split')fracture(759,376,t,hit);if(heavy){gust(726,420,t,P(t,hit-.08,hit+.12,hit+.31,hit+.79),m==='crash'?1:.7);dust(725,t,hit)}sparkBurst(768,heavy?445:370,t,hit,'water',fast?.57:.86)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;ring(x+133,397,20,91,'#84ffda44',3);g.restore();bolt(x+98,459,x+143,318,t,b,1.8);burst(457,398,t,1.12,.54)})

  fx.push(()=>sparkBurst(448,397,t,1.12,'fire',.74));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose=t<h+.18?'pain':'hurt';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  y=378-6*P(t,.39,.88,1.1,1.65);
  pose=t<.34?idle(t):t<.52?'idle-up':t<.79?'idle-mid':t<1.93?'victory':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose=t<1.29?'hurt':'cover';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#a1eaff');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,blink:9,hurt:12,pain:8,cover:17,shield:7,braced:6})[pose];
return {k,x,y:y-(k===2?66:0),width:[380,325,403,261,285,307,264,265,275,268,268,427,282,278,313,285,274,269,275][k],hit,ghost,fx,under};
});

// Razorfinn: 19 visually audited bipedal shark battle poses, two blade-fin arms and one forked tail.
// Original neutral portrait retained. All water effects are cosmetic only.
window.ScanbornStills?.register('Razorfinn',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Fin Jab","kind":"melee","duration":2.4,"mode":"impact","contact":1.09},
 {"name":"Brine Shot","kind":"ranged","duration":2.6,"mode":"brine","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"wave","contact":1.29},
 {"name":"Reef Pursuit","kind":"sweep","duration":3,"mode":"pursuit","contact":1.24,"aliases":["Razor Arc"]},
 {"name":"Reef Flash","kind":"melee","duration":2.1,"mode":"dash","contact":0.66,"aliases":["Flash Strike"]},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Coral Rush","kind":"melee","duration":2.4,"mode":"coral","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Wake Cutter","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[442,396],[442,408],[442,368],[442,351],[442,372],[435,437],[442,442],[442,414],[442,428],[442,425],[410,441],[442,440],[442,413],[393,411],[442,409],[442,340],[442,340],[442,388],[442,423]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const aqua=['#edfcff','#b9f5ff','#55dcff','#28aee5','#197fb9','#124777'];
 const idle=t=>t%1.7<1.37?0:5;
 let k=idle(t),x=300,y=378-1.8*Math.sin(t*TAU/1.7),hit=99,fx=[],under=[];
 const {mode:m}=spec;
 function drop(X,Y,r,a=1,angle=0,c=aqua[1]){
  if(a<=0||r<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
  path('M0 -1 Q.8 -.05 .66 .43 Q.41 .91 0 .91 Q-.43 .91 -.65 .43 Q-.8 -.04 0 -1Z',c,aqua[0],.07);g.restore();
 }
 function splash(X,Y,time,at,size=1){
  const u=(time-at)/.65;if(u<0||u>=1)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;
  glow(0,0,92+28*u,'#42d2f7a0');ring(0,0,20+103*u,13+69*u,'#c1f8ff',3.3);
  for(let j=0;j<18;j++){const th=j*TAU/18+rand(j),r=12+(70+65*rand(j+4))*u;drop(Math.cos(th)*r,Math.sin(th)*r*.72,4+9*rand(j+17)*(1-u),.90,th+Math.PI/2,aqua[j%4]);}
  g.restore();
 }
 function current(X,Y,time,a,rad=70){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.6,'#53dafa70');
  for(let j=0;j<3;j++){g.save();g.rotate(time*.75+j*TAU/3);g.scale(rad/70,rad/70);path('M-72 -10 Q-45 -51 0 -20 Q36 3 73 -28 Q53 19 3 7 Q-41 -25 -72 -10Z','#249adf6b','#b2f4ffbc',2.1);g.restore();}
  for(let j=0;j<10;j++){const th=time*2+j*TAU/10;drop(Math.cos(th)*rad,Math.sin(th)*rad*.56,4+j%4,.86,th,aqua[j%3]);}g.restore();
 }
 function bubble(X,Y,time,a,rad=38){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.7,'#13d2fc92');
  ellipse(0,0,rad*.8,rad*.62,'#239cd9b5');ring(0,0,rad,rad*.77,'#a5f3ff',3);
  for(let j=0;j<5;j++){const th=time*2.1+j*TAU/5;ellipse(Math.cos(th)*rad*.65,Math.sin(th)*rad*.44,4+j%3,3+j%3,aqua[j%3]);}
  ellipse(-rad*.22,-rad*.2,rad*.23,rad*.10,'#e6fdffdb');g.restore();
 }
 function wake(X,Y,time,a,rad=112){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;g.scale(rad/112,rad/112);
  const d='M-116 10 Q-50 -94 95 -24 Q109 -16 128 19 Q42 -21 -15 8 Q-81 37 -116 10Z';
  glow(12,-5,112,'#1badefa3');path(d,'#22b6ec8d','#d7faff',3.3);
  path('M-97 2 Q-41 -56 91 -16 Q35 -40 -20 -13 Q-67 13 -97 2Z','#baf6ffba');
  for(let j=0;j<12;j++){const th=j*.46+time;drop(-101+j*19,-17+30*Math.sin(th),3+j%5,.9,th,aqua[j%4]);}
  g.restore();
 }
 function shield(X,Y,time,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,125,'#2b94c66f');
  path('M22 -115 Q125 -82 134 -15 Q139 77 29 132 Q71 52 50 -12 Q16 -63 22 -115Z','#1d83c77a','#c5faff',3.6);
  for(let j=0;j<8;j++){const th=time*1.6+j*TAU/8;drop(75+Math.cos(th)*42,Math.sin(th)*91,5+j%3,1,th,aqua[j%4]);}g.restore();
 }
 function renew(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;glow(0,0,106,'#64d6f875');
  for(let j=0;j<16;j++){const u=(time*.65+rand(j+50))%1,th=j*TAU/16+time*.65;drop(Math.cos(th)*(52+43*rand(j+4)),91-u*185,3+8*Math.sin(Math.PI*u),Math.sin(Math.PI*u),th,aqua[j%4]);}g.restore();
 }
 function speedLines(X,Y,t,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  for(let j=0;j<9;j++){const th=rand(j+30),yy=lerp(-70,70,th),xx=-52-75*rand(j+23);line(xx,yy,xx-35-100*rand(j+3),yy,'#9bf4ff',1.4+j%3);}
  g.restore();
 }
 if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;const heavy=m==='slam'||m==='crash'||m==='coral',quick=m==='quick'||m==='dash'||m==='pursuit',start=quick?.17:.35,u=R(t,start,hit),v=R(t,hit+.18,spec.duration-.18);
  x+=(heavy?322:298)*(u-v);y-=(heavy?22:12)*Math.sin(Math.PI*u)+8*Math.sin(Math.PI*v);
  k=t<.13?0:t<start?(m==='dash'?15:1):t<hit-.23?(heavy?14:quick?3:2):t<hit+.16?(heavy?17:4):t<hit+.37?18:v<.74?3:18;
  if(m==='coral'&&t>=.15&&t<start)k=16;
  fx.push(()=>{
   const q=P(t,hit-.13,hit+.05,hit+.18,hit+.48);
   if(q>0){g.save();g.translate(764,385);g.rotate(-.75+R(t,hit-.12,hit+.4)*1.45);g.globalAlpha=q;path('M-99 -43 Q-18 -108 99 44 Q-3 -13 -99 -43Z','#21b8e7','#dbfbff',2.8);g.restore();}
   if(m==='pursuit'||m==='dash')speedLines(x,351,t,P(t,start,start+.13,hit+.02,hit+.20));
   if(m==='coral')current(767,385,t,P(t,hit-.16,hit,hit+.18,hit+.54),85);
   splash(766,386,t,hit,heavy?1.35:.86);
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;const start=m==='rush'?.24:.43,u=R(t,start,hit),a=P(t,start-.12,start+.14,hit+.02,hit+.24);
  k=t<.13?0:t<start?12:t<hit+.18?13:t<hit+.42?5:18;
  under.push(()=>current(x-26,329,t,P(t,.12,.32,start,hit),59));
  fx.push(()=>{
   const X=lerp(425,767,u),Y=lerp(325,385,u);
   if(m==='resonance'||m==='wave'){
    for(let j=0;j<3;j++)current(X-j*43,Y+j*10,t+j*.18,a,38+j*12);
   }else bubble(X,Y,t,a,m==='rush'?26:42);
   splash(767,385,t,hit,m==='resonance'?1.22:.84);
  });
 }else if(spec.kind==='signature'){
  // Wake Cutter: surge forward on a fast aquatic slash and cut a crescent wake, then recover.
  hit=spec.contact;const u=R(t,.83,hit),v=R(t,hit+.20,3.28);
  x+=310*(u-v);y-=18*Math.sin(Math.PI*u)+12*Math.sin(Math.PI*v);
  k=t<.23?0:t<.67?5:t<.86?12:t<hit-.30?3:t<hit+.18?17:t<2.51?4:t<3.13?3:18;
  under.push(()=>current(x-26,350,t,P(t,.25,.65,1.82,2.30),87));
  fx.push(()=>{
   wake(lerp(435,767,u),lerp(338,385,u),t,P(t,.76,1.24,hit+.12,hit+.5),112);
   speedLines(x,356,t,P(t,1.0,1.31,hit+.2,2.7));
   current(768,385,t,P(t,hit-.22,hit,hit+.24,hit+.74),102);
   splash(766,385,t,hit,1.48);
  });
 }else if(spec.kind==='guard'){
  k=t<.25||t>2.13?0:6;x-=10*P(t,.95,1.12,1.26,1.48);
  fx.push(()=>{shield(x+24,349,t,P(t,.22,.55,1.78,2.07));splash(453,382,t,1.12,.48);});
 }else if(spec.kind==='hit'){
  const u=P(t,.88,.98,1.12,1.48);x-=41*u;y-=10*u;
  if(t>=.88&&t<1.18)k=7;else if(t>=1.18&&t<1.48)k=8;
 }else if(spec.kind==='heal'){
  k=t>=.22&&t<.65?5:t<1.55&&t>=.65?12:t>=1.55&&t<1.9?9:idle(t);
  fx.push(()=>renew(x,349,t,P(t,.14,.48,1.56,1.98),.82));
 }else if(spec.kind==='win'){
  y-=12*P(t,.39,.79,1.02,1.59);k=t<.27?0:t<.75?9:t<1.55?10:9;
  fx.push(()=>renew(x,339,t,P(t,.42,.73,1.66,2.48),.84));
 }else if(spec.kind==='lose'){
  if(t>=.68&&t<.98){k=7;x-=20*P(t,.68,.8,.91,1.04);}
  else if(t>=.98&&t<1.48)k=8;
  else if(t>=1.48){k=11;y=378+12*R(t,1.48,2.4);}
 }
 // Draw a single full sprite in each frame: no duplicate blade fins or legs.
 return {k,x,y,width:[340,325,328,335,340,305,309,331,314,323,287,298,321,275,335,318,330,340,316][k],rightInset:[170,163,164,168,170,153,155,166,157,162,144,149,161,138,168,159,165,170,158][k],hit,ghost:0,fx,under};
});

// Blazetail • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Blazetail',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Blazing Slash","kind":"melee","duration":2.4,"mode":"slash","contact":1.15},
 {"name":"Flame Burst","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.91},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.26},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.15},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.91},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Midnight Rake","kind":"multi","duration":3,"mode":"rake","contact":1.55},
 {"name":"Shadow Pounce","kind":"melee","duration":2.1,"mode":"dash","contact":0.76},
 {"name":"Guard Split","kind":"melee","duration":2.5,"mode":"split","contact":1.15},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":1.02},
 {"name":"Inferno Burst","kind":"ranged","duration":3.35,"mode":"inferno","contact":1.74},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.74},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.26},
 {"name":"Midnight Howl","kind":"howl","duration":3.8,"mode":"signature","contact":1.86},
 {"name":"Flame Tail Block","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","howl","rest","ready"],[[442,422],[442,329],[442,310],[442,319],[442,313],[442,352],[442,372],[442,298],[442,370],[442,407],[442,407],[442,157],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function embers(x,y,t,power=1,hue='fire'){let a=C(power);if(!a)return;g.save();g.globalAlpha=a;let isWater=hue==='water',isHeal=hue==='heal';let co=isWater?'#67d9ff':isHeal?'#74f4a7':'#ff8b3b',cc=isWater?'#d5f8ff':isHeal?'#e0ffb0':'#ffedb1';glow(x,y,65*a,isHeal?'#45fa7544':isWater?'#51bcff44':'#ff651d44');
 for(let i=0;i<32;i++){let f=(t*1.2+rand(i+5))%1,ang=TAU*rand(i+40)+t*2.2,rr=68*(1-f)+8;let sx=x+Math.cos(ang)*rr,sy=y+Math.sin(ang)*rr*.70;g.globalAlpha=a*Math.sin(Math.PI*f);line(sx,sy,sx+Math.cos(ang)*10,sy+Math.sin(ang)*10,i%3?co:cc,1.9);ellipse(sx,sy,2,2,cc)}g.restore();}
function streaks(x,y,t,a,color='#ff8d44'){if(!a)return;g.save();g.globalAlpha=a;for(let i=0;i<22;i++){let px=x-60-rand(i+4)*270,py=y-100+rand(i+53)*190,l=35+rand(i+80)*150;let d=g.createLinearGradient(px-l,py,px,py);d.addColorStop(0,'transparent');d.addColorStop(1,i%4===0?'#fff4c4':color);line(px-l,py,px,py,d,1+rand(i+11)*3)}g.restore()}
function sparkBurst(x,y,t,hit,kind='fire',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#70dcff':guard?'#ffd3a0':'#ff9b45',hi=water?'#defaff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'70,195,255':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'190,240,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#ff4e1b88');d.addColorStop(.55,'#ffb04d');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#ffbc6b',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#ffd1a1',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function fireball(x,y,t,a,size=1,kind='fire',dir=1){
 if(a<=0)return;g.save();g.translate(x,y);g.scale(dir*size,size);g.globalAlpha=C(a);g.globalCompositeOperation='screen';let water=kind==='water';let color=water?'#36aee7':'#ff651f',hot=water?'#b5eeff':'#ffd56f',white=water?'#ecfdff':'#fff9db';glow(0,0,75,color+'66');
 let d=g.createLinearGradient(-130,0,32,0);d.addColorStop(0,'transparent');d.addColorStop(.4,color+'75');d.addColorStop(.77,hot);d.addColorStop(1,white);
 path('M-130 1 Q-77 -26 -43 -15 Q-61 -38 -13 -22 Q28 -39 43 0 Q28 35 -13 23 Q-55 42 -41 13 Q-82 31 -130 1Z',d);
 let r=g.createRadialGradient(14,-5,0,7,0,29);r.addColorStop(0,white);r.addColorStop(.48,hot);r.addColorStop(1,color);ellipse(6,0,33,24,r);
 for(let i=0;i<14;i++){let f=(t*4+rand(i))%1;let tx=-15-f*(55+rand(i+13)*65),ty=(rand(i+22)-.5)*52*f;g.globalAlpha=a*(1-f);line(tx,ty,tx-10-rand(i)*12,ty+2,i%3?hot:white,2.4)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#ffbe70':'#ff7834',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#ff6a2333');g.restore()}
function flameJet(x1,y1,x2,y2,t,a,size=1){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const len=x2-x1,dy=y2-y1;
 for(let j=0;j<4;j++){let w=(40-j*9)*size,d=g.createLinearGradient(x1,y1,x2,y2);d.addColorStop(0,j===3?'#ffffe3':'#ffdd6f');d.addColorStop(.42,j===3?'#fff3b8':'#ff6825');d.addColorStop(1,'transparent');
 let phase=Math.sin(t*29+j*1.5),k=Math.cos(t*19+j*.7);
 path(`M${x1} ${y1-6} Q${x1+len*.35} ${y1-w*(.7+.15*phase)} ${x1+len*.63} ${y1+dy*.6-w*(.5+.12*k)} Q${x1+len*.91} ${y2-w*.65} ${x2+15} ${y2} Q${x1+len*.66} ${y1+dy*.62+w*.8} ${x1+len*.36} ${y1+w*.62}Z`,d);}
 for(let i=0;i<30;i++){let f=(t*2.3+rand(i))%1;let sx=x1+f*len,sy=y1+f*dy+(rand(i+36)-.5)*70*f*size;g.globalAlpha=a*(1-f*.7);line(sx,sy,sx-9-rand(i+3)*20,sy+3,'#ffe8a0',2.3)}g.restore();}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}

let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'){
  let mode=spec.mode,heavy=mode==='inferno'||mode==='resonance',prep=heavy?.9:.70,release=prep+.12,arrive=heavy?prep+.84:prep+.57,finish=arrive+.38;
  if(mode==='pulse'){prep=.46;release=.57;arrive=1.02;finish=1.33}
  if(t>=.28&&t<prep)pose=t<prep*.72?'wind-up':'charge';
  if(t>=prep&&t<finish)pose='ranged';if(t>=finish&&t<finish+.19)pose='return-flap';
  let a=P(t,.24,.48,prep,release+.10);x-=18*a;y+=0;
  let move=R(t,release,arrive),active=t>=release&&t<=arrive;
  fx.push(()=>embers(x+111,y-25,t,a,'fire'));
  if(mode==='inferno'){let z=P(t,release,release+.14,arrive+.10,arrive+.40);fx.push(()=>flameJet(x+160,y+10,tx-65,ty-10,t,z,1.4));}
  else if(mode==='resonance'||mode==='ripple'){if(active)fx.push(()=>energyRings(lerp(x+160,tx-60,move),y+10,t,1,mode==='resonance'?1.4:.85,mode));}
  else if(active)fx.push(()=>fireball(lerp(x+160,tx-63,move),lerp(y+10,ty-12,move),t,1,mode==='pulse'?.78:1.0));
  hit=arrive;fx.push(()=>sparkBurst(tx-48,ty-20,t,hit,'fire',heavy?1.35:.9));if(heavy)fx.push(()=>sparkBurst(tx-48,ty-20,t,hit+.15,'fire',1.03));
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=mode==='slam'||mode==='crash',fast=mode==='quick'||mode==='dash'||mode==='tap';
  let a=fast?.58:heavy?.96:.80,contact=fast?.91:heavy?1.26:1.15,ret=contact+.22,done=ret+.52;
  if(mode==='dash'){a=.49;contact=.76;ret=.91;done=1.44}
  let f=R(t,a,contact)*(1-R(t,ret,done)),p=P(t,.26,.52,a,a+.08);
  let amount=mode==='quick'||mode==='tap'?308:heavy?290:283;x=300-22*p+amount*f;
  y=378-(heavy?(mode==='crash'?110:86):47)*Math.sin(Math.PI*R(t,a,contact))*(1-R(t,ret,done));
  if(t>=.28&&t<a)pose='wind-up';if(t>=a&&t<contact)pose=mode==='quick'||mode==='tap'?'launch':(heavy?'lunge-down':'rush');if(t>=contact&&t<ret)pose=mode==='quick'?'bite-closed':heavy?'braced':mode==='dash'?'bite-closed':'rake';if(t>=ret&&t<done)pose='return-flap';
  ghost=P(t,a,a+.09,contact,contact+.16)*.7;hit=contact;
  if(mode==='slash')fx.push(()=>slash(tx-72,ty-18,t,hit,'normal',1.3));
  if(mode==='dash')fx.push(()=>{g.save();g.globalAlpha=P(t,.34,.50,.77,1.13);glow(x-61,y,155,'#8b37f8aa');streaks(x,y,t,ghost,'#bc66ff');g.restore()});
  if(mode==='quick')fx.push(()=>fangs(t,tx-45,ty-16,hit-.30,.62));
  if(mode==='tap'){fx.push(()=>sparkBurst(tx-65,ty-15,t,hit,'fire',.65));}
  else if(mode==='split'||mode==='breaker'){fx.push(()=>slash(tx-50,ty-16,t,hit,'normal',mode==='breaker'?1.20:1));fx.push(()=>fracture(tx-40,ty-10,t,hit,mode==='breaker'?1.12:.85));}
  else if(heavy){fx.push(()=>sparkBurst(tx-35,515,t,hit,'fire',mode==='crash'?1.5:1.2));fx.push(()=>sparkBurst(tx-45,ty-12,t,hit,'fire',1.0));}
  else if(mode==='dash')fx.push(()=>slash(tx-55,ty-16,t,hit,'normal',1.1));
  fx.push(()=>sparkBurst(tx-50,ty-15,t,hit,'fire',fast?.65:1));if(heavy)fx.push(()=>{let u=C((t-hit)/.48);if(t>=hit&&u<1){g.save();g.globalAlpha=1-u;ring(tx-35,515,12+180*u,4+45*u,'#ffb870',4*(1-u)+1);g.restore()}});
 }
 else if(spec.kind==='multi'){
  const sig=spec.mode==='signature',start=sig?.80:.52,h1=sig?1.18:.90,h2=sig?1.93:1.55,end=sig?2.67:2.20;
  let f1=R(t,start,h1)*(1-R(t,h1+.15,h1+.42)),f2=R(t,h1+.42,h2)*(1-R(t,h2+.18,end));
  x=300+255*Math.max(f1,f2)+(sig?65*P(t,h2-.10,h2,h2+.19,h2+.45):46*P(t,h2-.10,h2,h2+.19,h2+.45));y=378-42*Math.sin(Math.PI*Math.max(f1,f2))-10*P(t,.26,.50,start,start+.15);
  if(t>=.26&&t<start)pose='charge';if(t>=start&&t<h1+.20)pose='rush';if(t>=h1+.20&&t<h1+.42)pose='return-flap';if(t>=h1+.42&&t<h2)pose='rush';if(t>=h2&&t<h2+.26)pose=sig?'bite-closed':'lunge-down';if(t>=h2+.26&&t<end)pose='return-flap';
  if(t>=h1-.09&&t<h1+.2||t>=h2-.1&&t<h2+.26)pose='rake';
  fx.push(()=>{for(let h of [h1,h2]){let u=(t-h+.04)/.4;if(u>=0&&u<1){g.save();g.globalAlpha=Math.sin(u*Math.PI);glow(tx-64,ty-20,148,'#9931ffcc');for(let i=-1;i<=1;i++){g.save();g.translate(tx-60+i*24,ty-10);g.scale(h===h1?1:-1,1);path('M-96 -110 Q-18 -6 79 82 Q-38 7 -96 -110','#edcaff','#9e51fa',3);g.restore()}g.restore()}}});
  ghost=.78*Math.max(f1,f2);
  fx.push(()=>embers(x+90,y-15,t,P(t,.24,.50,start,start+.12),'fire'));
  fx.push(()=>slash(tx-48,ty-15,t,h1,'normal',sig?1.35:1));fx.push(()=>sparkBurst(tx-44,ty-15,t,h1,'fire',.85));
  if(sig){fx.push(()=>fangs(t,tx-20,ty-17,h2-.36,1.08));fx.push(()=>sparkBurst(tx-24,ty-12,t,h2,'fire',1.4));}
  else{fx.push(()=>slash(tx-40,ty-14,t,h2,'reverse',1.15));fx.push(()=>sparkBurst(tx-42,ty-15,t,h2,'fire',1));}
  const r1=P(t,h1,h1+.09,h1+.13,h1+.35),r2=P(t,h2,h2+.09,h2+.16,h2+.40);tx+=25*r1+37*r2;ty-=10*Math.max(r1,r2);
  hit=h2;
 }
 else if(spec.kind==='howl'){
  pose=t<.32?'idle-mid':t<.67?'charge':t<.91?'victory-settle':t<2.72?'victory':'victory-settle';
  hit=1.86;
  fx.push(()=>{g.save();let a=P(t,.38,.94,2.25,2.8);g.globalAlpha=a;glow(355,280,185,'#9238f099');for(let i=0;i<4;i++){let u=(t-.94-i*.16)/1.08;if(u<0||u>1)continue;let xx=408+420*u,yy=232+147*u;g.globalAlpha=Math.sin(Math.PI*u);ring(xx,yy,10+54*u,30+146*u,'#ce85ff',5);ring(xx+9,yy,8+48*u,26+138*u,'#fff3cc',2)}g.restore();sparkBurst(tx-42,ty,t,hit,'fire',1.32);risingParticles(t,x,405,a,false)});
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;

  fx.push(()=>sparkBurst(390,350,t,1.12,'guard',.70));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'water',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  x=300;y=378;
  pose=t<.34?idle(t):t<.66?'idle-up':t<1.65?'victory':t<1.90?'victory-settle':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'water',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-sag';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':12,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:5,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===12?13:0),width:[324,354,396,394,394,372,348,340,336,323,324,366,336][k],hit,ghost,fx,under};
});

// Briarhorn • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Briarhorn',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Thorn Charge","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Bramble Burst","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.86},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.3},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.86},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.14},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.87},
 {"name":"Root Rampart","kind":"armour","duration":2.8,"mode":"split","contact":1.02},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.93},
 {"name":"Nature's Guard","kind":"protect","duration":3.35,"mode":"guard"},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.52},
 {"name":"Rooted Stampede","kind":"stampede","duration":3.1,"mode":"crash","contact":1.5},
 {"name":"Faultline Charge","kind":"howl","duration":3.8,"mode":"signature","contact":1.84},
 {"name":"Horn Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","charge-run","thrust","uppercut","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","swipe","landing","ready"],[[442,369],[442,251],[442,277],[442,263],[442,249],[442,401],[442,366],[442,316],[426,442],[409,442],[409,442],[442,234],[442,359],[442,341],[406,442],[442,336],[442,335],[442,337],[442,404]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#bdff76':guard?'#ffd3a0':'#ff9b45',hi=water?'#fffed7':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'145,232,62':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'255,252,165':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#37bc5088');d.addColorStop(.55,'#8adc46');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#e3ffad',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#deff94':'#7cd16c',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function leaf(x,y,a,k=1){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);path('M-18 0 Q-4 -17 18 0 Q1 17 -18 0Z','#88ce31','#deff8c',1.3);line(-16,0,12,0,'#426f1f',1.7);g.restore()}
function bolt(x,y,X,Y,t,a,w=2,j=0){if(a<=0)return;g.save();g.globalAlpha=a;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((X+x)/2,(Y+y)/2-45,X,Y);g.strokeStyle='#9de573';g.lineWidth=w;g.stroke();for(let k=0;k<4;k++){let v=(k/4+t*1.8)%1;leaf(lerp(x,X,v),lerp(y,Y,v)-90*v*(1-v),v*4+j,.54)}g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.68;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<14;j++){let a=j*TAU/14,r=k*(27+u*(110+rand(j)*108));leaf(x+Math.cos(a)*r,y+Math.sin(a)*r*.75-45*Math.sin(u*3),a+u*6,k*(.55+rand(j)*.5))}g.restore()}
function charge(x,y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;glow(x,y,58,'#a1ff6688');for(let j=0;j<5;j++){let w=t*4+j*TAU/5;leaf(x+Math.cos(w)*41,y+Math.sin(w)*24,w+1,.56)}g.restore()}
function hedge(x,y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<13;j++){let w=-1.36+j*.225;leaf(x+163*Math.cos(w),y+142*Math.sin(w),w+1.3,.96)}g.restore()}
function roots(x,y,t,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(1,a);g.globalAlpha=a;for(let j=-1;j<=1;j++){g.save();g.translate(24*j,0);g.rotate(j*.15);path('M-20 0 Q24 -62 -5 -129 Q-24 -183 9 -235 Q-2 -169 16 -134 Q39 -69 15 0Z','#88512d','#e3aa5f',3);path('M-12 -9 Q21 -83 5 -118 Q-11 -151 5 -201',null,'#a0cf40',5);for(let i=0;i<4;i++)leaf(i%2?21:-10,-47*i-54,i%2?-.72:.65,.96);g.restore()}g.restore()}
function rock(x,y,k,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(k,k*a);g.globalAlpha=a;path('M-34 0 L-18 -62 23 -124 33 -46 22 0Z','#af643a','#ffc173',2.3);path('M-34 0 L-18 -62 23 -124 1 -42 -6 0Z','#ed9955');path('M-6 0 L1 -42 23 -124 16 -36 22 0Z','#79422d');g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#d6ae80');g.restore()}


let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'){
  const mode=spec.mode,big=mode==='inferno',pulse=mode==='pulse',res=mode==='resonance',release=big?1.04:pulse?.55:.79;hit=big?1.49:pulse?.93:res?1.52:1.27;
  let m=R(t,release,hit),a=P(t,.22,.45,release,release+.13),f=P(t,release-.04,release+.09,hit,hit+.2);
  pose=t<.22?'idle-mid':t<release?'heat':t<hit+.23?'ranged':t<hit+.45?'braced':'idle-mid';
  x-=10*a;
  fx.push(()=>{charge(x+102,432,t,a);charge(x-85,319,t,a*.7);let xx=lerp(x+141,tx-63,m),yy=lerp(345,365,m);
  if(big){for(let j=-1;j<2;j++)bolt(x+140,345,xx,yy+j*27,t,f,3.1,21*j);bolt(tx-49,165,tx-49,400,t,P(t,hit-.03,hit+.015,hit+.12,hit+.36),6,13);fracture(tx-50,ty,t,hit,1.1)}
  else if(mode==='ripple'||res){energyRings(xx,yy,t,f,res?1.35:.79);if(res){bolt(x+133,345,xx,yy,t,f,2);burst(tx-55,ty,t,hit,1.18)}}
  else if(mode==='fire'&&f>0){g.save();g.globalAlpha=f;glow(xx,yy,75,'#b2ed4aba');g.translate(xx,yy);g.rotate(t*11);for(let j=0;j<9;j++){g.rotate(TAU/9);path('M-10 -16 L0 -46 11 -15Z','#b6dd46','#f3ffac',1.4)}ellipse(0,0,22,22,'#955627');ring(0,0,20,20,'#f7c677',3);g.restore()}
  else if(f>0){bolt(x+138,345,xx,yy,t,f,pulse?1.8:2.8);g.save();g.globalAlpha=f;glow(xx,yy,pulse?44:76,'#b4ec62ed');ellipse(xx,yy,pulse?9:17,pulse?9:17,'#fffdd9');g.restore();charge(xx,yy,t,f*.76)}
  sparkBurst(tx-58,ty-28,t,hit,'water',big?1.26:.75);if(!res)burst(tx-57,ty-25,t,hit,big?1.23:.65)})
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=['slam','crash'].includes(mode),fast=['dash','quick','tap'].includes(mode),a=fast?.48:heavy?.67:.68;hit=mode==='dash'?.87:fast?.86:heavy?1.3:1.09;
  let u=R(t,a,hit),r=R(t,hit+.16,hit+(fast?.58:.78)),h=Math.sin(Math.PI*u),m=u-r;
  x=300+(mode==='slash'?312:319)*m-26*P(t,.23,.4,a,a+.14);
  y=378-h*(mode==='crash'?157:heavy?107:mode==='dash'?106:mode==='slash'?23:55)-Math.sin(r*Math.PI)*57;
  pose=t<.22?'idle-mid':t<a?'wind-up':t<hit?(heavy?(u<.48?'air':'dive'):mode==='slash'?(u<.48?'rush':'launch'):mode==='dash'?(u<.52?'rush':'dive'):'leap'):t<hit+.19?(mode==='slash'?'bite-closed':heavy?'impact':mode==='dash'?'strike':'rake'):r<.82?'leap':r<1?'impact':'idle-mid';
  if(pose==='leap')pose='rush';
  if(pose==='strike')y-=25;if(mode==='slash'&&t>=hit&&t<hit+.19)y-=9;
  ghost=P(t,a,a+.07,hit-.04,hit+.02)*(mode==='dash'?1:.4);
  fx.push(()=>{if(mode==='dash')for(let j=-1;j<=1;j++)bolt(182,370+30*j,x-66,y+j*18,t,ghost,2,12*j);
   if(mode==='split')slash(tx-69,386,t,hit,'normal',1.29);if(mode==='split'||mode==='breaker'){fracture(tx-55,ty,t,hit,mode==='breaker'?1.22:.9);bolt(tx-111,277,tx-11,462,t,P(t,hit-.04,hit,hit+.13,hit+.36),4)}
   if(heavy){burst(tx-98,491,t,hit,1.05);let v=(t-hit)/.55;if(v>=0&&v<1){g.save();g.globalAlpha=1-v;ring(tx-90,516,30+v*202,5+v*44,'#b4ec62',4);g.restore()}}
   sparkBurst(tx-(mode==='slash'?12:58),heavy?443:393,t,hit,'water',mode==='tap'?.45:mode==='slash'?.52:.84);
   if(!heavy)burst(tx-(mode==='slash'?16:52),399,t,hit,mode==='tap'?.37:mode==='slash'?.59:.85)})
 }
 else if(spec.kind==='sweep'){
 hit=1.14;let u=P(t,.5,hit,1.33,2.13);x+=309*u;y-=26*Math.sin(u*Math.PI);pose=t<.25?'idle-up':t<.5?'wind-up':t<.87?'launch':t<1.14?'strike':t<1.52?'rake':t<2.12?'rush':'idle-up';fx.push(()=>{slash(760,358,t,hit,'reverse',1.38);burst(764,348,t,hit,.88)})
 }
 else if(spec.kind==='armour'){
 hit=1.02;let f=P(t,.52,hit,1.19,1.69);x+=314*f;y-=36*Math.sin(f*Math.PI);pose=t<.28?'idle-mid':t<.52?'wind-up':t<1?'launch':t<1.25?'bite-closed':t<1.69?'rush':t<2.65?'shield':'idle-up';fx.push(()=>{burst(tx-64,398,t,hit,.97);roots(x+155,520,t,P(t,1.57,1.87,2.43,2.76))})
 }
 else if(spec.kind==='protect'){
 let h=2.09;pose=t<.23?'idle-mid':t<1.13?'victory-settle':t<1.37?'braced':t<2.7?'shield':'idle-up';x-=10*P(t,h,2.16,2.23,2.48);
 fx.push(()=>{risingParticles(t,x,y,P(t,.26,.47,.97,1.42),true);void 0;hedge(x,382,t,P(t,1.11,1.48,2.36,2.77));sparkBurst(455,385,t,h,'fire',.73);burst(445,384,t,h,.6);void 0})
 }
 else if(spec.kind==='howl'||spec.kind==='stampede'){
 let sig=spec.kind==='howl',a=sig?.82:.57;hit=sig?1.84:1.5;let u=C((t-a)/(hit-a)),v=R(t,hit+.28,hit+1.13),cycle=(u*3)%1;
 x+=320*(u*u*.45+u*.55-v)-42*P(t,.21,a,a,a+.2);y-=30*Math.sin(Math.PI*cycle)+44*Math.sin(Math.PI*v);
 pose=t<.23?'idle-mid':t<a?(sig?'heat':'wind-up'):t<hit?(cycle<.24?'launch':cycle<.65?'rush':'dive'):t<hit+.24?'bite-closed':t<hit+.47?(sig?'rake':'impact'):v<.84?'rush':v<1?'braced':'idle-up';

 if(sig)under.push(()=>{for(let j=0;j<8;j++){let h=hit-.55+j*.079;rock(350+69*j,527,.43+j*.115,P(t,h,h+.13,h+.48,h+.89))}});fx.push(()=>{for(let i=0;i<4;i++){let e=i/3,xx=287+320*(.45*e*e+.55*e);dust(xx,t,a+e*(hit-a));if(!sig)roots(xx-92,520,t,P(t,a+e*.93,a+e*.93+.15,a+e*.93+.26,a+e*.93+.59)*.63)}
 if(sig){fracture(810,362,t,hit,1.17);let f=P(t,2.35,2.53,3.15,3.48);g.save();g.globalAlpha=f;for(let j=0;j<3;j++){let yy=285+j*23+40*R(t,2.35,3.48);line(949,yy,966,yy+13,'#ffa467',5);line(966,yy+13,983,yy,'#ffa467',5)}g.restore()}
 else {for(let j=0;j<4;j++)rock(717+j*44,522,.55+rand(j)*.6,P(t,hit,hit+.12,hit+.22,hit+.5))}
 burst(791,393,t,hit,1.1);sparkBurst(795,390,t,hit,'water',1.03)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;ring(x+133,397,20,91,'#bbff7244',3);g.restore();bolt(x+98,459,x+143,318,t,b,1.8);burst(457,398,t,1.12,.54)})

  fx.push(()=>sparkBurst(448,397,t,1.12,'fire',.74));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  x=300;y=378-24*P(t,.39,.88,1.1,1.65);
  pose=t<.34?idle(t):t<.52?'impact':t<1.12?'air':t<1.65?'victory':t<1.90?'victory-settle':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-sag';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===18?15:0),width:Math.min([344,355,378,347,385,331,342,290,321,308,354,372,343,342,310,292,343,349,353][k],(k===14||k===15?280:k===16?245:325)*dims[k][0]/dims[k][1]),hit,ghost,fx,under};
});

// Voltrix • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Voltrix',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Static Nip","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Volt Spark","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.86},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.3},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.86},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Arc Pursuit","kind":"multi","duration":3,"mode":"rake","contact":1.63},
 {"name":"Static Dash","kind":"melee","duration":2.1,"mode":"dash","contact":0.72},
 {"name":"Guard Split","kind":"melee","duration":2.5,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.93},
 {"name":"Lightning Surge","kind":"ranged","duration":3.35,"mode":"inferno","contact":1.49},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.52},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.3},
 {"name":"Static Spring","kind":"howl","duration":3.8,"mode":"signature","contact":1.68},
 {"name":"Static Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","strike","landing","ready"],[[405,442],[427,442],[442,442],[426,442],[420,442],[415,442],[437,442],[442,439],[417,442],[405,442],[438,442],[442,380],[388,442],[442,371],[420,442],[403,442],[442,312],[442,425],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#ffe13b':guard?'#ffd3a0':'#ff9b45',hi=water?'#fffed7':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'255,212,35':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'255,252,165':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#fff597':'#ffb822',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function bolt(x,y,X,Y,t,a=1,w=3,seed=0){
 if(a<=0)return;g.save();g.globalAlpha=C(a);g.lineJoin='round';let d=Math.hypot(X-x,Y-y),n=Math.max(4,Math.floor(d/22));g.beginPath();g.moveTo(x,y);for(let j=1;j<n;j++){let u=j/n,z=(rand(seed+Math.floor(t*22)*37+j*17)-.5)*Math.min(62,d*.43);g.lineTo(lerp(x,X,u)-(Y-y)*z/d,lerp(y,Y,u)+(X-x)*z/d)}g.lineTo(X,Y);for(let [v,c] of [[4,'#ffac213c'],[1.9,'#ffd62b'],[.75,'#fffde3']]){g.strokeStyle=c;g.lineWidth=w*v;g.stroke()}g.restore()
}
function burst(x,y,t,h,k=1){let u=(t-h)/.52;if(u<0||u>1)return;for(let j=0;j<9;j++){let a=j*TAU/9,r=k*(53+u*107);bolt(x+Math.cos(a)*r*.38,y+Math.sin(a)*r*.38,x+Math.cos(a)*r,y+Math.sin(a)*r,t,1-u,2,17*j)}}
function charge(x,y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;glow(x,y,72,'#ffe12a94');for(let j=0;j<4;j++){let w=t*5+j*TAU/4;bolt(x,y,x+Math.cos(w)*52,y+Math.sin(w)*52,t,a,1.4,j*53)}g.restore()}


let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'){
  const mode=spec.mode,big=mode==='inferno',pulse=mode==='pulse',res=mode==='resonance',release=big?1.04:pulse?.55:.79;hit=big?1.49:pulse?.93:res?1.52:1.27;
  let m=R(t,release,hit),a=P(t,.22,.45,release,release+.13),f=P(t,release-.04,release+.09,hit,hit+.2);
  pose=t<.22?'idle-mid':t<release?'heat':t<hit+.23?'ranged':t<hit+.45?'braced':'idle-mid';
  x-=10*a;
  fx.push(()=>{charge(x+102,432,t,a);charge(x-85,319,t,a*.7);let xx=lerp(x+141,tx-63,m),yy=lerp(401,365,m);
  if(big){for(let j=-1;j<2;j++)bolt(x+140,398,xx,yy+j*27,t,f,3.1,21*j);bolt(tx-49,165,tx-49,400,t,P(t,hit-.03,hit+.015,hit+.12,hit+.36),6,13);fracture(tx-50,ty,t,hit,1.1)}
  else if(mode==='ripple'||res){energyRings(xx,yy,t,f,res?1.35:.79);if(res){bolt(x+133,398,xx,yy,t,f,2);burst(tx-55,ty,t,hit,1.18)}}
  else if(f>0){bolt(x+138,399,xx,yy,t,f,pulse?1.8:2.8);g.save();g.globalAlpha=f;glow(xx,yy,pulse?44:76,'#ffcd00ed');ellipse(xx,yy,pulse?9:17,pulse?9:17,'#fffdd9');g.restore();charge(xx,yy,t,f*.76)}
  sparkBurst(tx-58,ty-28,t,hit,'water',big?1.26:.75);if(!res)burst(tx-57,ty-25,t,hit,big?1.23:.65)})
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=['slam','crash'].includes(mode),fast=['dash','quick','tap'].includes(mode),a=fast?.48:heavy?.67:.68;hit=mode==='dash'?.72:fast?.86:heavy?1.3:1.09;
  let u=R(t,a,hit),r=R(t,hit+.16,hit+(fast?.58:.78)),h=Math.sin(Math.PI*u),m=u-r;
  x=300+(mode==='slash'?346:319)*m-26*P(t,.23,.4,a,a+.14);
  y=378-h*(mode==='crash'?157:heavy?107:mode==='dash'?19:55)-Math.sin(r*Math.PI)*57;
  pose=t<.22?'idle-mid':t<a?'impact':t<hit?(heavy?(u<.48?'air':'dive'):mode==='slash'?'launch':mode==='dash'?'ranged':'leap'):t<hit+.19?(mode==='slash'?'bite-closed':heavy?'impact':mode==='tap'?'rake':'strike'):r<.82?'leap':r<1?'impact':'idle-mid';
  if(pose==='leap')pose='rush';
  if(pose==='strike')y-=53;if(mode==='slash'&&t>=hit&&t<hit+.19)y-=9;
  ghost=P(t,a,a+.07,hit-.04,hit+.02)*(mode==='dash'?1:.4);
  fx.push(()=>{if(mode==='dash')for(let j=-1;j<=1;j++)bolt(182,370+30*j,x-66,y+j*18,t,ghost,2,12*j);
   if(mode==='split'||mode==='breaker'){fracture(tx-55,ty,t,hit,mode==='breaker'?1.22:.9);bolt(tx-111,277,tx-11,462,t,P(t,hit-.04,hit,hit+.13,hit+.36),4)}
   if(heavy){burst(tx-98,491,t,hit,1.05);let v=(t-hit)/.55;if(v>=0&&v<1){g.save();g.globalAlpha=1-v;ring(tx-90,516,30+v*202,5+v*44,'#ffe875',4);g.restore()}}
   sparkBurst(tx-(mode==='slash'?12:58),heavy?443:393,t,hit,'water',mode==='tap'?.45:mode==='slash'?.52:.84);
   if(!heavy)burst(tx-(mode==='slash'?16:52),399,t,hit,mode==='tap'?.37:mode==='slash'?.59:.85)})
 }
 else if(spec.kind==='multi'){
  const h1=.87;hit=1.63;let m=P(t,.46,h1,1.01,1.34),n=P(t,1.27,hit,1.79,2.37);
  x+=310*m+329*n;y-=Math.sin(m*Math.PI)*65+Math.sin(n*Math.PI)*85+42*(m+n);
  pose=t<.24?'idle-mid':t<.46?'impact':t<.76?'rush':t<1.04?'strike':t<1.34?'air':t<1.6?'dive':t<1.82?'strike':t<2.23?'rush':t<2.43?'impact':'idle-mid';

  fx.push(()=>{for(let h of [h1,hit]){sparkBurst(tx-65,395,t,h,'water',.73);burst(tx-76,399,t,h,.7)}bolt(373,401,x-50,y,t,.63*Math.max(m,n),2.1)});
 }
 else if(spec.kind==='howl'){
  hit=1.68;let u=R(t,.63,hit),v=R(t,1.94,2.76),f=P(t,.58,1.01,hit,2.11);
  x=300+335*(u-v);y=378-191*Math.sin(Math.PI*u)-87*Math.sin(Math.PI*v);

  pose=t<.27?'idle-mid':t<.63?'impact':t<1.04?'air':t<1.28?'strike':t<hit?'dive':t<1.94?'impact':t<2.45?'air':t<2.76?'impact':'idle-up';
  fx.push(()=>{g.save();g.globalAlpha=f;for(let j=0;j<27;j++){let k=j/26;if(k>u)break;let xx=292+k*345,yy=449-190*Math.sin(k*Math.PI);ring(xx,yy,19+5*Math.sin(k*12),8+3*Math.cos(k*16),j%3?'#ffe362':'#fffbea',2)}g.restore();
   burst(291,501,t,.64,.62);burst(tx-78,453,t,hit,1.13);sparkBurst(tx-69,429,t,hit,'water',1.11);
   let b=P(t,2.68,2.92,3.38,3.72);charge(218,327,t,b);
   g.save();g.globalAlpha=b;for(let j=0;j<3;j++){let yy=439-j*30-36*R(t,2.68,3.72);line(451,yy,469,yy-15,'#ffec79',5);line(469,yy-15,487,yy,'#ffec79',5)}g.restore()})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;g.translate(x+122,397);g.scale(b,b);path('M0 -108 L66 -55 L66 55 L0 108 L-66 55 L-66 -55 Z','#ffcf2236','#ffe479',4);path('M17 -68 L-37 9 H-4 L-16 68 L38 -12 H4 Z','#fff8be','#ffc327',2);g.restore();bolt(x+48,381,x+117,305,t,b,1.3);burst(487,398,t,1.12,.54)})

  fx.push(()=>sparkBurst(481,397,t,1.12,'fire',.74));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  x=300;y=378-103*P(t,.39,.88,1.1,1.65);
  pose=t<.34?idle(t):t<.52?'impact':t<1.12?'air':t<1.65?'victory':t<1.90?'victory-settle':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-rest';y=378;}
  else if(t>=1.63){pose='impact';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:17,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:17,braced:6})[pose];
return {k,x,y:y+(k===18?3:0),width:[270,279,270,273,273,273,270,268,266,272,269,272,247,313,225,248,325,268,271][k],hit,ghost,fx,under};
});

// Frosthorn • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Frosthorn',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Frost Nip","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Snow Puff","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Frost Armour","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Rime Break","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Frozen Fang","kind":"protect","duration":3.35,"mode":"siphon","contact":1.24},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Hoarfrost Stampede","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Horn Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","clamp","snap","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","rise","landing","ready"],[[378,442],[442,412],[442,316],[413,442],[442,328],[442,328],[442,364],[442,339],[418,442],[388,442],[361,442],[442,221],[397,442],[442,435],[395,442],[442,406],[351,442],[442,320],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#56d8ff':guard?'#ffd3a0':'#ff9b45',hi=water?'#efffff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'57,198,255':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'200,252,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#8beaff':'#eefcff',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function pebble(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);path('M-1 -.45 L-.05 -1 .9 -.5 .81 .4 -.2 .84 -1 .36Z','#328fe4','#bcfaff',.13);path('M-1 -.45 L-.05 -1 .9 -.5 .2 -.16Z','#ffffff');g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.65;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<21;j++){let a=j*TAU/21,r=k*(22+u*(90+rand(j)*109));pebble(x+Math.cos(a)*r,y+Math.sin(a)*r*.61-78*Math.sin(u*3)+48*u, k*(3+rand(j)*8),a+u*6)}g.restore()}
function bolt(x,y,X,Y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<24;j++){let u=(t*1.85+j/24)%1;pebble(lerp(x,X,u),lerp(y,Y,u)+Math.sin(u*12+j)*15,2+rand(j)*4,j+t*9)}g.restore()}
function rock(x,y,k,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(k,k*a);g.globalAlpha=a;path('M-34 0 L-18 -62 23 -124 33 -46 22 0Z','#26b9f5','#cbfaff',2.3);path('M-34 0 L-18 -62 23 -124 1 -42 -6 0Z','#a9f6ff');path('M-6 0 L1 -42 23 -124 16 -36 22 0Z','#265cc7');g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#cfeeff');g.restore()}
function rakeMarks(x,y,t,h,reverse=false){let u=(t-h+.075)/.39;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(1,reverse?-1:1);g.globalAlpha=Math.sin(Math.PI*u);for(let j=-1;j<2;j++){g.save();g.translate(j*28,j*-9);g.rotate(-.12+.24*u);path('M-89 -100 Q-5 -3 79 96 Q-45 6 -89 -100Z','#ffd288','#fff6ce',3);g.restore()}g.restore()}

let pose=idle(t),x=300,y=378,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=t<.38||t>1.31?'idle-mid':t<.81?'idle-up':'heat'}
 else if(spec.kind==='ranged'){
 let m=spec.mode,res=m==='resonance',p=m==='pulse',a=p?.39:.67;hit=res?1.54:p?.86:1.29;let u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.18);
 pose=t<.2?'idle-mid':t<a?'heat':t<hit+.17?'ranged':t<hit+.39?'braced':'idle-up';
 fx.push(()=>{let xx=lerp(426,773,u),yy=lerp(333,370,u);if(f>0){g.save();g.globalAlpha=f;
 if(m==='fire'){for(let q=0;q<72;q++){let r=rand(q),v=C(u*1.32-r*.32),X=lerp(421,785,v),Y=lerp(333,374,v)+(rand(q+56)-.5)*122*v+9*Math.sin(q+t*9);g.globalAlpha=f*.20;ellipse(X,Y,13+15*r,11+10*r,'#c8f6ff');g.globalAlpha=f;ellipse(X,Y,2+r*2,2+r*2,'white')}}
 else if(p){glow(xx,yy,64,'#5adfffee');ellipse(xx,yy,14,14,'#e7fbff');bolt(452,344,xx,yy,t,f)}
 else{energyRings(xx,yy,t,f,res?1.31:.84);if(res)bolt(451,343,xx,yy,t,f)}
 g.restore()}burst(762,384,t,hit,res?1.22:.83);sparkBurst(763,376,t,hit,'water',res?1.1:.65)})
 }

 else if(spec.kind==='protect'){
 hit=1.24;let u=R(t,.49,hit),v=R(t,1.63,2.44);x+=310*(u-v);y-=32*Math.sin(u*Math.PI)+17*Math.sin(v*Math.PI);
 pose=t<.25?'idle-mid':t<.49?'wind-up':t<.68?'launch':t<.97?'rush':t<hit?'rake':t<1.71?'bite-closed':t<1.96?'braced':t<2.34?'launch':'idle-mid';

 fx.push(()=>{fangs(t,766,414,hit-.22,.63);sparkBurst(763,412,t,hit,'water',.75);for(let i=0;i<6;i++){let a=P(t,1.32+i*.057,1.65+i*.062,2.66+i*.035,3.13);rock(695+i*47,522,1.16+.48*Math.sin(i*.63),a)}burst(834,410,t,2.87,.8)});
 }
 else if(spec.kind==='howl'){
 hit=1.85;let u=R(t,.65,1.84),v=R(t,2.15,3.06),run=t-.65;x+=312*(u-v)-32*P(t,.22,.62,.66,1.12);
 let stride=(run*2.65)%1;
 pose=t<.25?'idle-mid':t<.65?'wind-up':t<1.58?(stride<.28?'launch':stride<.74?'rush':'dive'):t<1.81?'dive':t<2.14?'impact':t<2.35?'braced':t<2.73?'rush':t<3.04?'launch':t<3.52?'shield':'idle-mid';
 y-=t>.65&&t<1.58?34*Math.pow(Math.sin(stride*Math.PI),2):26*Math.sin(v*Math.PI);

 under.push(()=>{for(let i=0;i<10;i++){let h=.76+i*.112;rock(155+i*54,514,.52+.58*rand(i+2),P(t,h,h+.2,h+.4,h+.76))}});
 fx.push(()=>{for(let i=0;i<3;i++)dust(204+i*112,t,.7+i*.38);burst(759,416,t,hit,1.32);sparkBurst(770,410,t,hit,'water',1.14);for(let i=0;i<6;i++){let h=1.81+i*.036;rock(681+i*49,525,1+rand(i)*.6,P(t,h,h+.18,h+.31,h+.69))}let a=P(t,2.87,3.12,3.48,3.72);g.save();g.globalAlpha=a;ring(x,399,179,144,'#aef7ff',4);g.restore()});
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
 let m=spec.mode,fast=['dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',fury=m==='split',a=fast?.29:heavy?.56:.47;hit=m==='dash'?.66:fast?.78:heavy?1.38:arc?1.24:1.09;
 let u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.96)),z=(t-a)/(hit-a),nip=m==='slash';
 x+=308*(u-v)-21*P(t,.08,a-.04,a,a+.16);y-=Math.sin(u*Math.PI)*(heavy?33:fast?14:22)+Math.sin(v*Math.PI)*17;
 let contact=heavy?'impact':arc?'strike':nip?'bite-closed':fury?'braced':'impact';
 pose=t<.13?'idle-mid':t<a?'wind-up':t<hit?(heavy?(u<.53?'air':'dive'):z<.32?'launch':z<.73?'rush':nip?'rake':'dive'):t<hit+.23?contact:v<.23?'braced':v<.68?'rush':v<.99?'launch':arc&&t<2.68?'shield':'idle-mid';
 ghost=P(t,a,a+.08,hit-.13,hit-.03)*(m==='dash'?.63:.12);
 fx.push(()=>{dust(240,t,a);dust(595,t,hit);if(nip)fangs(t,757,407,hit-.22,.53);if(fury||m==='breaker')fracture(760,407,t,hit);if(arc){rakeMarks(756,375,t,hit,true);g.save();g.globalAlpha=P(t,2.04,2.29,2.59,2.92);ring(x,394,174,145,'#86eeff',4);g.restore()}if(heavy)for(let j=0;j<6;j++)rock(649+j*51,525,(m==='crash'?1.45:.78)*(.62+rand(j)*.56),P(t,hit+j*.028,hit+.24,hit+.31,hit+.61));
 burst(765,heavy?448:398,t,hit,fast?.51:.88);sparkBurst(762,heavy?450:400,t,hit,'water',fast?.43:.71)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;ring(x+133,397,20,91,'#95efff44',3);g.restore();bolt(x+98,459,x+143,318,t,b,1.8);burst(457,398,t,1.12,.54)})

  fx.push(()=>sparkBurst(448,397,t,1.12,'fire',.74));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  y=378-6*P(t,.39,.88,1.1,1.65);
  pose=t<.34?idle(t):t<.52?'wind-up':t<.79?'strike':t<1.93?'victory':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose=t<1.29?'defeat-sag':'shield';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#a1eaff');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(0),width:[269,302,375,297,341,341,326,320,284,267,285,413,286,303,298,328,279,345,315][k],hit,ghost,fx,under};
});

// Zephyris • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Zephyris',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Wing Peck","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Breeze Dart","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Slipstream Cut","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Crosswind Flash","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Cyclone Feint","kind":"protect","duration":3.35,"mode":"siphon","contact":1.48},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Slipstream Spiral","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Wing Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[439,442],[442,418],[442,255],[408,442],[442,394],[442,380],[442,431],[382,442],[393,442],[390,442],[403,442],[442,184],[346,442],[420,442],[409,442],[442,431],[442,416],[442,418],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#76ffcc':guard?'#ffd3a0':'#ff9b45',hi=water?'#efffff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'50,240,183':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'200,252,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#54ffd4':'#eefcff',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#27ebbb44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function gust(x,y,t,a,k){
 if(a<=0)return;g.save();g.translate(x,y);g.rotate(-.19);g.scale(k,k);g.globalAlpha=a;
 for(let i=0;i<8;i++){let u=(i/8+t*1.31)%1,r=59+111*u,ang=t*12+i*1.6;g.globalAlpha=a*Math.sin(Math.PI*u);g.beginPath();g.ellipse(0,119-244*u,r,25+16*u,0,ang,ang+4.9);g.lineWidth=2+7*u;g.strokeStyle=i%3?'#66feda':'#fbffd1';g.stroke()}
 for(let i=0;i<22;i++){let f=(rand(i)+t*.87)%1,ang=t*8+i*2;g.save();g.translate((86+94*f)*Math.cos(ang),125-f*250+26*Math.sin(ang));g.rotate(ang*.5);g.globalAlpha=a*Math.sin(f*Math.PI);path('M-14 0 Q0 -8 14 0 Q-2 6 -14 0',i%2?'#fff5b0':'#92ffe1');g.restore()}g.restore()
}
function boost(x,t,h){g.save();g.globalAlpha=P(t,h,h+.15,h+.48,h+.74);for(let i=0;i<3;i++){let yy=445-i*27-72*R(t,h,h+.76);line(x-180,yy,x-160,yy-17,'#82ffdd',5);line(x-160,yy-17,x-140,yy,'#82ffdd',5)}g.restore()}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.68||t>1.73?'braced':'shield'}
function pebble(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);path('M-1 -.45 L-.05 -1 .9 -.5 .81 .4 -.2 .84 -1 .36Z','#10b89a','#aaffda',.13);path('M-1 -.45 L-.05 -1 .9 -.5 .2 -.16Z','#ffffff');g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.65;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<21;j++){let a=j*TAU/21,r=k*(22+u*(90+rand(j)*109));pebble(x+Math.cos(a)*r,y+Math.sin(a)*r*.61-78*Math.sin(u*3)+48*u, k*(3+rand(j)*8),a+u*6)}g.restore()}
function bolt(x,y,X,Y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<24;j++){let u=(t*1.85+j/24)%1;pebble(lerp(x,X,u),lerp(y,Y,u)+Math.sin(u*12+j)*15,2+rand(j)*4,j+t*9)}g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#cfeeff');g.restore()}
function rakeMarks(x,y,t,h,reverse=false){let u=(t-h+.075)/.39;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(1,reverse?-1:1);g.globalAlpha=Math.sin(Math.PI*u);for(let j=-1;j<2;j++){g.save();g.translate(j*28,j*-9);g.rotate(-.12+.24*u);path('M-89 -100 Q-5 -3 79 96 Q-45 6 -89 -100Z','#ffd288','#fff6ce',3);g.restore()}g.restore()}

let pose=idle(t),x=300,y=378,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){y-=14*P(t,.15,.75,.9,1.56);pose=t<.23||t>1.46?'idle-mid':t<.54||t>1.13?'idle-up':'air'}
 else if(spec.kind==='ranged'){
 let m=spec.mode,res=m==='resonance',p=m==='pulse',a=p?.39:.67;hit=res?1.54:p?.86:1.29;let u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.18);
 pose=t<.2?'idle-mid':t<a?'heat':t<hit+.17?'ranged':t<hit+.39?'braced':'idle-up';
 fx.push(()=>{let xx=lerp(426,773,u),yy=lerp(333,370,u);if(f>0){g.save();g.globalAlpha=f;
 if(m==='fire'){g.save();g.translate(xx,yy);g.rotate(.13);glow(0,0,65,'#40edceaa');path('M-118 -35 Q-22 -25 68 0 Q-22 12 -99 39 L-27 0Z','#65ffdb','#f3ffdb',3);line(-131,0,43,0,'white',3);g.restore()}
 else if(p){glow(xx,yy,64,'#5adfffee');ellipse(xx,yy,14,14,'#e7fbff');bolt(452,344,xx,yy,t,f)}
 else{energyRings(xx,yy,t,f,res?1.31:.84);if(res)bolt(451,343,xx,yy,t,f)}
 g.restore()}burst(762,384,t,hit,res?1.22:.83);sparkBurst(763,376,t,hit,'water',res?1.1:.65)})
 }


 else if(spec.kind==='protect'){
 hit=1.48;let fake=P(t,.33,.72,.75,1.06),dash=P(t,1.03,1.48,1.68,2.49);x+=145*fake+308*dash;y-=42*fake+19*dash;
 pose=t<.2?'idle-mid':t<.36?'wind-up':t<.79?'rush':t<1.05?'braced':t<1.38?'rush':t<1.85?'strike':t<2.31?'launch':t<2.57?'impact':t<2.96?'heat':'idle-mid';
 ghost=.75*P(t,.39,.5,1.29,1.5);
 fx.push(()=>{gust(458,390,t,P(t,.4,.7,1,1.47),.68);gust(790,394,t,P(t,1.27,1.48,1.74,2.13),.81);sparkBurst(770,370,t,hit,'water',.85);})
 }
 else if(spec.kind==='howl'){
 hit=1.85;let lift=P(t,.36,.95,1.13,1.88),u=P(t,.87,1.85,2.14,3.04);
 x+=310*u-33*P(t,.2,.57,.66,1.07);y-=lift*71+Math.sin(u*Math.PI)*19;
 pose=t<.2?'idle-mid':t<.46?'wind-up':t<.62?'air':t<1.66?'rush':t<1.83?'dive':t<2.14?'rake':t<2.48?'launch':t<2.87?'rush':t<3.15?'impact':t<3.57?'victory':'idle-mid';

 ghost=.84*P(t,.65,.88,1.58,1.86);
 under.push(()=>{gust(x,385-lift*70,t,P(t,.24,.67,1.42,1.88),.97);for(let i=0;i<4;i++){let h=.97+i*.19;gust(318+128*i,308+i*29,t,P(t,h,h+.18,h+.29,h+.65),.47)}});
 fx.push(()=>{gust(800,381,t,P(t,1.53,1.9,2.28,2.91),1.2);rakeMarks(761,365,t,hit);sparkBurst(773,368,t,hit,'water',1.04);boost(x,t,2.92);})
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
 let m=spec.mode,fast=['dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',a=fast?.27:heavy?.5:.43;
 hit=m==='dash'?.66:fast?.78:heavy?1.38:arc?1.24:1.09;
 let u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.97)),z=(t-a)/(hit-a);
 x+=314*(u-v)-22*P(t,.1,a-.02,a,a+.17);y-=Math.sin(u*Math.PI)*(heavy?(m==='crash'?77:53):m==='dash'?29:20)+Math.sin(v*Math.PI)*18;
 let contact=heavy?'impact':arc||m==='dash'?'rake':m==='split'||m==='breaker'?'strike':m==='slash'?'rush':'bite-closed';
 pose=t<.12?'idle-mid':t<a?'wind-up':t<hit?(heavy?(z<.19?'air':z<.8?'rush':'dive'):z<.31?'launch':'rush'):t<hit+.23?contact:v<.3?'launch':v<.72?'rush':v<.97?'impact':arc&&t<2.68?'victory':'idle-mid';
 ghost=P(t,a,a+.09,hit-.12,hit)*(m==='dash'?1:.38);

 fx.push(()=>{if(m==='dash'||arc)rakeMarks(769,371,t,hit,arc);if(arc)boost(x,t,2.04);if(m==='breaker'||m==='split')fracture(759,376,t,hit);if(heavy){gust(726,420,t,P(t,hit-.08,hit+.12,hit+.31,hit+.79),m==='crash'?1:.7);dust(725,t,hit)}sparkBurst(768,heavy?445:370,t,hit,'water',fast?.57:.86)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;ring(x+133,397,20,91,'#84ffda44',3);g.restore();bolt(x+98,459,x+143,318,t,b,1.8);burst(457,398,t,1.12,.54)})

  fx.push(()=>sparkBurst(448,397,t,1.12,'fire',.74));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose=t<h+.18?'pain':'hurt';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  y=378-6*P(t,.39,.88,1.1,1.65);
  pose=t<.34?idle(t):t<.52?'idle-up':t<.79?'idle-mid':t<1.93?'victory':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose=t<1.29?'hurt':'cover';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#a1eaff');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,blink:9,hurt:12,pain:8,cover:17,shield:7,braced:6})[pose];
return {k,x,y:y+(0),width:[334,297,394,291,344,351,299,268,269,274,280,421,264,304,319,344,356,298,316][k],hit,ghost,fx,under};
});

// Ferravex: 18 articulated battle illustrations plus the original still portrait.
// Metal shards and magnetic clamp effects are visual; battle rules remain unchanged.
window.ScanbornStills?.register('Ferravex',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Rivet Pinch","kind":"melee","duration":2.4,"mode":"pinch","contact":1.09},
 {"name":"Metal Spark","kind":"ranged","duration":2.6,"mode":"spark","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Alloy Cutter","kind":"sweep","duration":3,"mode":"slash","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Steel Fury","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Magnetic Break","kind":"ranged","duration":3.35,"mode":"magnetic","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Magnetic Clamp","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[442,228],[442,203],[425,244],[442,232],[442,270],[442,212],[442,170],[442,220],[442,255],[442,261],[423,263],[442,168],[442,225],[442,335],[423,229],[442,174],[442,209],[442,226],[442,254]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const hues=['#e6f4ff','#98bbd5','#ffbf54','#ff435e','#8adfff'];
 const idle=t=>t%1.7<1.15?0:18;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 function sparks(X,Y,t,h,size=1){
  const u=(t-h)/.48;if(u<0||u>1)return;
  g.save();g.globalAlpha=1-u;g.globalCompositeOperation='screen';
  glow(X,Y,95*size,'#ffe5b477');
  for(let j=0;j<19;j++){
   const a=j*TAU/19+rand(j)*.5,r=(18+u*(105+rand(j+13)*45))*size;
   const px=X+Math.cos(a)*r,py=Y+Math.sin(a)*r*.74;
   line(px,py,px+Math.cos(a)*(9+14*(1-u))*size,py+Math.sin(a)*15*size,hues[j%5],2.5*size);
  }
  for(let j=0;j<3;j++)ring(X,Y,(13+u*(90+j*14))*size,(9+u*(67+j*9))*size,hues[j],2.3*size);
  g.restore();
 }
 function blade(X,Y,t,h,size=1){
  const u=(t-h+.08)/.40;if(u<0||u>1)return;
  g.save();g.translate(X,Y);g.rotate(-.6+u*1.2);g.scale(size,size);g.globalAlpha=Math.sin(u*Math.PI);
  path('M-120 -87 Q20 -105 95 82 Q15 -18 -120 -87Z','#c3e0f2','#fff',2);
  path('M-108 -70 Q14 -69 74 64 Q2 -15 -108 -70Z','#e94165','#ffbf54',1);
  g.restore();
 }
 function field(X,Y,t,a,size=1){
  if(a<=0)return;g.save();g.globalAlpha=a;g.translate(X,Y);g.scale(size,size);
  for(let j=0;j<5;j++){
   const v=t*1.9+j*TAU/5;g.save();g.rotate(v);ring(0,0,85+j*3,29+j*3,hues[j],2);
   ellipse(85+j*3,0,4,4,hues[j]);g.restore();
  }
  g.restore();
 }
 function recover(X,Y,t,a){
  if(a<=0)return;g.save();
  for(let j=0;j<15;j++){
   const u=(t*.8+rand(j))%1;g.globalAlpha=a*Math.sin(u*Math.PI);
   ellipse(X+(rand(j+30)-.5)*180,Y+45-u*140,3+rand(j+5)*3,4,hues[j%5]);
  }
  g.restore();
 }
 if(spec.kind==='ranged'){
  const m=spec.mode,a=m==='pulse'?.31:.58;
  hit=spec.contact;const u=R(t,a,hit),f=P(t,a-.11,a+.13,hit,hit+.20);
  k=t<.18?0:t<a?12:t<hit+.18?13:t<hit+.38?6:18;
  fx.push(()=>{
   const X=lerp(433,770,u),Y=lerp(373,387,u);
   if(f>0){
    g.save();g.globalCompositeOperation='screen';g.globalAlpha=f;
    glow(X,Y,43,'#b8edff99');
    const n=m==='ripple'?3:m==='resonance'?7:5;
    for(let j=0;j<n;j++){
     const v=t*6+j*TAU/n,xx=X-28-j*12,yy=Y+Math.sin(v)*27;
     path('M'+xx+' '+(yy-8)+' l19 8 -21 6 -8 -5Z',hues[j%5],'#effaff',1.3);
     line(xx-28,yy,xx,yy,hues[j%5],2);
    }
    if(m==='magnetic')field(X,Y,t,f,.69);
    g.restore();
   }
   sparks(770,387,t,hit,m==='resonance'?1.2:.7);
  });
 }
 else if(spec.kind==='signature'){
  hit=spec.contact;k=t<.24?0:t<.95?12:t<1.36?14:t<2.12?13:t<2.55?6:t<3.46?9:0;
  under.push(()=>field(x,405,t,P(t,.25,.74,1.49,1.92),1.05));
  fx.push(()=>{
   const u=R(t,1.08,1.77),a=P(t,.99,1.25,2.08,2.47),X=lerp(444,770,u);
   if(a>0){
    g.save();g.globalAlpha=a;
    // Opposing magnetic jaws close around the rival at the impact frame.
    const gap=lerp(125,48,R(t,1.42,hit));
    for(const sign of [-1,1]){
     const cx=X+sign*gap;
     g.save();g.translate(cx,380);g.scale(sign,1);
     path('M-26 -66 L19 -66 43 -41 43 41 19 66 -26 66 -26 37 6 37 14 27 14 -27 6 -37 -26 -37Z',sign<0?'#e63a59':'#61bce7','#e8f5ff',3);
     path('M-26 -66 L19 -66 43 -41 15 -41 5 -48 -26 -48Z','#e4eaff',null);g.restore();
    }
    for(let j=0;j<5;j++){
     const yy=380+(j-2)*20;
     path('M'+(X-gap)+' '+yy+' Q'+X+' '+(yy+Math.sin(t*14+j)*94)+' '+(X+gap)+' '+yy,null,hues[j],2.5);
    }
    g.restore();
   }
   sparks(770,380,t,hit,1.35);
   const v=R(t,2.12,2.94),fade=P(t,2.06,2.26,2.73,3.15);
   if(fade>0){
    g.save();g.globalAlpha=fade;
    for(let j=0;j<7;j++){
     const xx=lerp(770,410,v)-j*12,yy=380+Math.sin(t*9+j*.8)*28;
     line(xx+18,yy,xx,yy,hues[j%5],3);ellipse(xx,yy,5,4,hues[j%5]);
    }
    g.restore();
   }
   recover(x,390,t,P(t,2.66,2.88,3.26,3.57));
  });
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
  const m=spec.mode,fast=['quick','tap','dash'].includes(m),heavy=['slam','crash'].includes(m),slash=['slash','arc','dash'].includes(m),a=fast?.25:heavy?.52:.42;
  hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.17,hit+(fast?.62:.98)),z=(t-a)/(hit-a);
  x+=314*(u-v)-25*P(t,.10,a-.03,a,a+.13);
  y-=Math.sin(u*Math.PI)*(heavy?61:slash?24:16)+Math.sin(v*Math.PI)*10;
  const contact=heavy?15:slash?5:m==='breaker'||m==='split'?16:4;
  k=t<.13?0:t<a?1:t<hit?(heavy?(z<.22?14:z<.82?2:15):z<.35?18:3):t<hit+.21?contact:v<.32?18:v<.70?3:v<.98?17:idle(t);
  ghost=P(t,a,a+.08,hit-.1,hit)*(m==='dash'?1:.23);
  fx.push(()=>{
   if(slash||m==='split')blade(764,379,t,hit);
   sparks(768,heavy?447:384,t,hit,fast?.58:heavy?1.13:.85);
   if(m==='split')field(x,397,t,P(t,hit,hit+.18,hit+.45,hit+.75),.75);
  });
 }
 else if(spec.kind==='guard'){
  k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;x-=12*P(t,1.1,1.18,1.24,1.51);
  fx.push(()=>{
   const a=P(t,.37,.62,1.72,2.02);
   if(a>0){
    g.save();g.globalAlpha=a;g.translate(x+120,384);
    path('M-44 -92 L36 -65 49 2 27 67 -44 93 -64 42 -64 -38Z','#7a9db444','#e9f6ff',4);
    path('M-44 -67 L18 -47 27 0 11 45 -44 67Z','#df485b34','#ffc94b',2.5);g.restore();
   }
   sparks(450,403,t,1.12,.53);
  });
 }
 else if(spec.kind==='hit'){
  const h=.88,u=P(t,h,h+.11,h+.20,h+.56);x-=44*u;y-=11*u;
  if(t>=h&&t<h+.32)k=8;else if(t>=h+.32&&t<h+.55)k=6;
 }
 else if(spec.kind==='heal'){
  k=t>=.42&&t<1.75?9:idle(t);fx.push(()=>recover(x,390,t,P(t,.30,.62,1.55,1.98)));
 }
 else if(spec.kind==='win'){
  y-=34*P(t,.40,.88,1.09,1.65);k=t<.34?idle(t):t<.79?18:t<1.65?10:9;
  fx.push(()=>recover(x,390,t,P(t,.38,.70,1.70,2.5)));
 }
 else if(spec.kind==='lose'){
  const h=.68;
  if(t>=h&&t<.98){k=8;x-=24*P(t,h,h+.12,.91,1.04)}
  else if(t>=.98&&t<1.59)k=t<1.28?6:17;
  else if(t>=1.59){k=11;y=378+12*R(t,1.59,2.45)}
 }
 return {k,x,y,width:[325,309,298,333,326,337,346,351,323,331,296,316,332,314,296,350,351,322,323][k],rightInset:[148,124,116,132,136,139,148,145,125,148,114,113,135,136,117,142,150,138,134][k],hit,ghost,fx,under};
});

// Virofang: 18 illustrated action poses plus the original neutral portrait.
// Toxic darts and fang effects are visual; battle rules remain unchanged.
window.ScanbornStills?.register('Virofang',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Nibble Sting","kind":"melee","duration":2.4,"mode":"bite","contact":1.09},
 {"name":"Toxin Drop","kind":"ranged","duration":2.6,"mode":"dart","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Toxin Blitz","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Venom Pursuit","kind":"ranged","duration":2.35,"mode":"pursuit","contact":0.86},
 {"name":"Toxic Sting","kind":"ranged","duration":3.35,"mode":"toxic","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Venom Dart","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[442,401],[442,403],[442,385],[442,322],[442,380],[442,338],[442,389],[391,336],[442,377],[442,432],[442,351],[442,221],[442,365],[442,360],[442,372],[440,442],[442,331],[442,327],[442,377]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const hues=['#edffad','#c8ff36','#9ee222','#cb69e1','#832397'];
 const idle=t=>t%1.7<1.17?0:18;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 function burst(X,Y,time,h,size=1){
  const u=(time-h)/.58;if(u<0||u>1)return;
  g.save();g.globalAlpha=1-u;g.globalCompositeOperation='screen';
  glow(X,Y,78*size,'#b1f52599');
  for(let j=0;j<24;j++){
   const a=j*TAU/24+rand(j)*.5,r=(16+u*(96+rand(j+13)*51))*size;
   const xx=X+Math.cos(a)*r,yy=Y+Math.sin(a)*r*.76;
   ellipse(xx,yy,(3+rand(j+7)*5)*size*(1-.4*u),(3+rand(j+4)*5)*size,hues[j%5]);
   if(j%3===0)line(xx,yy,xx+Math.cos(a)*12*size,yy+Math.sin(a)*12*size,hues[j%5],2.5*size);
  }
  for(let j=0;j<3;j++)ring(X,Y,(12+u*(86+j*13))*size,(8+u*(62+j*8))*size,hues[j],2.2*size);
  g.restore();
 }
 function dart(X,Y,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  glow(0,0,39,'#c6ff3988');
  path('M-43 -6 Q-9 -24 35 0 Q-9 24 -43 6 L-23 0Z','#932fb0','#e1ffac',2);
  path('M-20 -5 Q2 -13 29 0 Q2 11 -20 5Z','#c2ff35','#edffd9',1.5);
  for(let i=0;i<5;i++)ellipse(-40-i*11,Math.sin(i*2)*10,5-i*.65,3.3-i*.3,hues[i%5]);
  g.restore();
 }
 function rakes(X,Y,time,h,size=1){
  const u=(time-h+.08)/.42;if(u<0||u>1)return;
  g.save();g.translate(X,Y);g.rotate(-.45+u*.6);g.scale(size,size);g.globalAlpha=Math.sin(u*Math.PI);
  for(let j=0;j<3;j++){g.translate(0,j?15:0);path('M-98 -67 Q-28 -86 80 65 Q17 -16 -98 -67Z',hues[j+1],'#f6ffd3',1.8);}
  g.restore();
 }
 function mist(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<18;j++){
   const u=(time*.62+rand(j))%1,theta=t*2+j*TAU/18,r=(35+u*65)*size;
   const xx=X+Math.cos(theta)*r,yy=Y+Math.sin(theta)*r*.44-u*45;
   ellipse(xx,yy,(5+rand(j+7)*6)*size,(3+rand(j+4)*4)*size,hues[j%5]);
  }
  for(let j=0;j<3;j++)ring(X,Y+(j-1)*13,(48+j*25)*size,(28+j*12)*size,hues[j+1],2);
  g.restore();
 }
 function guard(X,Y,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  path('M0 -104 Q76 -82 86 -32 L76 25 Q61 70 0 101 Q-61 70 -76 25 L-86 -32 Q-76 -82 0 -104Z','#8add2939','#d7ff8a',4.5);
  path('M0 -82 Q61 -68 66 -25 L60 21 Q47 56 0 81 Q-47 56 -60 21 L-66 -25 Q-61 -68 0 -82Z','#803aa63d','#c178e5',3);
  path('M-38 -64 L-12 -17 0 -41 12 -17 38 -64 25 6 0 55 -25 6Z',null,'#d1ff8e',3);
  g.restore();
 }
 function recover(X,Y,time,a){
  if(a<=0)return;g.save();
  for(let j=0;j<15;j++){
   const u=(time*.8+rand(j))%1;g.globalAlpha=a*Math.sin(u*Math.PI);
   ellipse(X+(rand(j+30)-.5)*180,Y+45-u*140,3+rand(j+5)*3,4,hues[j%5]);
  }
  g.restore();
 }
 if(spec.kind==='ranged'){
  const m=spec.mode,a=m==='pursuit'?.29:.54;hit=spec.contact;
  const u=R(t,a,hit),f=P(t,a-.11,a+.11,hit,hit+.20);
  k=t<.18?0:t<a?12:t<hit+.19?13:t<hit+.38?6:18;
  if(m==='pursuit'){x+=75*P(t,a,a+.21,hit,hit+.43);y-=18*P(t,a,a+.17,hit-.08,hit+.2);}
  under.push(()=>mist(x,395,t,P(t,.13,a,a+.04,hit),.65));
  fx.push(()=>{
   const X=lerp(435,774,u),Y=lerp(372,387,u);
   const n=m==='resonance'?5:m==='ripple'?3:1;
   for(let j=0;j<n;j++)dart(X-29*j,Y+Math.sin(j*2+t*5)*13,f,m==='toxic'?1.4:1);
   burst(770,387,t,hit,m==='resonance'?1.25:m==='toxic'?1.15:.78);
   if(m==='toxic')mist(770,408,t,P(t,hit,hit+.15,hit+.52,hit+.82),.85);
  });
 }else if(spec.kind==='signature'){
  // Venom Dart: coil, leap, then fire a volley of toxic darts in midair.
  // Projectile timing follows the existing cinematic contact; no rule edits.
  hit=spec.contact;const u=R(t,.96,hit),v=R(t,hit+.25,3.15);
  k=t<.22?0:t<.66?12:t<.96?1:t<hit-.44?14:t<hit+.25?13:t<hit+.55?15:v<.62?17:v<.96?3:18;
  x+=104*(u-v);y-=62*Math.sin(Math.PI*u)+25*Math.sin(Math.PI*v);
  ghost=P(t,.96,1.30,hit-.1,hit+.2)*.45;
  under.push(()=>mist(x,392,t,P(t,.28,.68,1.5,1.98),1.2));
  fx.push(()=>{
   const a=P(t,.25,.65,1.27,1.74);if(a>0){g.save();g.globalAlpha=a;glow(x+90,y-10,80,'#caff327c');g.restore();}
   for(let j=0;j<4;j++){const start=1.29+j*.075,z=R(t,start,hit),f=P(t,start-.03,start+.09,hit,hit+.19);dart(lerp(x+100,771,z),lerp(y-8,380+(j-1.5)*20,z),f,1.13-j*.11);}
   burst(770,385,t,hit,1.6);mist(770,407,t,P(t,hit,hit+.18,hit+.71,hit+1.02),1.35);
  });
 }else if(spec.kind==='melee'||spec.kind==='sweep'){
  const m=spec.mode,fast=['quick','tap','dash'].includes(m),heavy=['slam','crash'].includes(m),slash=['slash','arc','dash','split'].includes(m),a=fast?.20:heavy?.48:.38;
  hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.17,hit+(fast?.62:.98)),z=(t-a)/(hit-a);
  x+=314*(u-v)-26*P(t,.10,a-.03,a,a+.13);
  y-=Math.sin(u*Math.PI)*(heavy?66:slash?19:26)+Math.sin(v*Math.PI)*13;
  const contact=heavy?15:slash?5:m==='bite'?16:4;
  k=t<.11?0:t<a?1:t<hit?(heavy?(z<.22?14:z<.82?2:15):z<.34?18:3):t<hit+.21?contact:v<.32?18:v<.69?3:v<.97?17:idle(t);
  ghost=P(t,a,a+.075,hit-.07,hit)*(m==='dash'?1:.24);
  fx.push(()=>{
   if(slash||m==='split')rakes(764,379,t,hit);
   if(m==='bite'){
    const q=P(t,hit-.10,hit+.04,hit+.18,hit+.40);
    if(q>0){g.save();g.translate(765,384);g.globalAlpha=q;
     for(let j=0;j<2;j++){g.translate(j*42-21,0);path('M-9 -54 Q19 -43 8 -9 Q-1 -32 -9 -54Z','#b755d2','#f1c7ff',2);path('M-8 54 Q19 43 8 9 Q-1 32 -8 54Z','#d2ff72','#f4ffd1',2);}g.restore();}
   }
   if(heavy){const q=(t-hit)/.55;if(q>0&&q<1){g.save();g.globalAlpha=1-q;for(let j=0;j<3;j++)ring(770,444,20+q*(100+j*18),7+q*(38+j*8),hues[j],2.5);g.restore();}}
   burst(768,heavy?444:384,t,hit,fast?.58:heavy?1.22:.82);
   if(m==='split')rakes(764,379,t,hit+.13,.75);
  });
 }else if(spec.kind==='guard'){
  k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;x-=12*P(t,1.1,1.18,1.24,1.51);
  fx.push(()=>{guard(x+120,382,P(t,.37,.62,1.72,2.02)*.86);burst(450,403,t,1.12,.48);});
 }else if(spec.kind==='hit'){
  const h=.88,u=P(t,h,h+.11,h+.20,h+.56);x-=44*u;y-=11*u;
  if(t>=h&&t<h+.32)k=8;else if(t>=h+.32&&t<h+.55)k=6;
 }else if(spec.kind==='heal'){
  k=t>=.42&&t<1.75?9:idle(t);fx.push(()=>recover(x,390,t,P(t,.30,.62,1.55,1.98)));
 }else if(spec.kind==='win'){
  y-=43*P(t,.40,.88,1.09,1.65);k=t<.34?idle(t):t<.79?18:t<1.65?10:9;
  fx.push(()=>recover(x,390,t,P(t,.38,.70,1.70,2.5)));
 }else if(spec.kind==='lose'){
  const h=.68;if(t>=h&&t<.98){k=8;x-=24*P(t,h,h+.12,.91,1.04)}
  else if(t>=.98&&t<1.59)k=t<1.28?6:17;
  else if(t>=1.59){k=11;y=378+12*R(t,1.59,2.45)}
 }
 return {k,x,y,width:[331,323,323,365,355,387,327,285,356,333,347,369,347,360,326,337,348,343,356][k],rightInset:[183,197,178,197,185,207,174,130,199,175,158,192,180,182,167,172,185,204,206][k],hit,ghost,fx,under};
});

}
// Share a single pair of animation hosts with the online practice view.
// Register the original pose clip sets once, regardless of which fight opens first.
function trainingSurface(){
 if(active)return null;
 if(!root)setup();
 return {root,node,portrait,vitals}
}
return {routeTrainers,beginRouteBattle,trainingSurface};
})();
;
