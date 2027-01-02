// Move Studio. All editable player data stays behind the current game session's save functions.
(() => {
'use strict';
const Moves=(()=>{
 const base=['physical','slam','energy','breaker'];
 const tiers=[5,10,15,20,30,40,50,60,80];
 const available=(mon,level)=>mon.moves.filter(m=>m.level<=level);
 const legal=(mon,level,kit)=>Array.isArray(kit)&&kit.length===4&&new Set(kit).size===4&&kit.every(id=>mon.moves.some(m=>m.level<=level&&m.id===id));
 const crossed=(mon,a,b)=>mon.moves.filter(m=>m.level>a&&m.level<=b).map(m=>m.id);
 const next=lv=>tiers.find(n=>n>lv);
 const at=(mon,lv=1)=>({level:lv,kit:base.slice(),pending:[],presets:[null,null,null],form:0,history:[]});
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>b[i]===x);
 function advance(mon,s,level){
  if(!Number.isInteger(level)||level<=s.level||level>100)return false;
  const from=s.level,fresh=crossed(mon,from,level),special=from<50&&level>=50;
  s.level=level;s.pending.push(...fresh);
  const gain={from,level,fresh,special};s.history.push(gain);return gain
 }
 function dismiss(s,id){s.pending=s.pending.filter(x=>x!==id)}
 function equip(mon,s,kit){
  if(!legal(mon,s.level,kit)||same(kit,s.kit))return null;
  const old={kit:s.kit.slice(),pending:s.pending.slice(),level:s.level};
  s.kit=kit.slice();s.pending=s.pending.filter(k=>!s.kit.includes(k));
  return old
 }
 function undo(mon,s,original){
  if(!original||s.level!==original.level||!legal(mon,s.level,original.kit))return false;
  s.kit=original.kit.slice();s.pending=original.pending.slice();return true
 }
 function preset(mon,s,idx){
  if(!Number.isInteger(idx)||idx<0||idx>2||!legal(mon,s.level,s.kit))return false;
  s.presets[idx]=s.kit.slice();return true
 }
 return {base,tiers,available,legal,crossed,next,at,same,advance,dismiss,equip,undo,preset}
})();
// The selectors read base move definitions, never player state.
// Compare attributes in priority order. There is no enemy or simulated HP damage here.
const Styles=(()=>{
  const free=m=>!m.cost&&m.gain>0, paid=m=>m.cost>0, fast=m=>m.priority>0;
  const kind=m=>m.pierce?'pierce':m.energy?'energy':'physical';
  const coverage=m=>m.energy||m.pierce;
  const identity={attacker:'Power Strike',support:'Team Heal',tank:'Fortify',disruptor:'Signal Jam'};
  const fits=(mon,m)=>({
    attacker:['attack','speed'],support:['mend'],tank:['defence'],disruptor:['drain']
  }[mon.role]||[]).includes(m.tactical);
  const baseOutput=m=>m.power*(m.accuracy/100)*(1+0.5*m.crit/100);
  const gain=m=>(m.gain||0)*m.accuracy/100;
  const explainEffect={
    attack:'can raise Attack',defence:'can raise Defence',speed:'can raise Speed',
    mend:'can heal a wounded ally',drain:'can drain opposing Signal'
  };
  // First differing attribute wins. Original definition order breaks an exact tie.
  function stronger(a,b){
    if(!b)return true;
    for(let i=0;i<a.length;i++)if(+a[i]!==+b[i])return +a[i]>+b[i];
    return false;
  }
  function best(list,score){
    let winner=null,prev=null;
    for(const m of list){
      const now=score(m);
      if(stronger(now,prev)){winner=m;prev=now}
    }
    return winner
  }
  function reason(mon,chosen,style,count){
    const generator=best(chosen.filter(free),m=>[gain(m)]);
    const cheapest=best(chosen.filter(paid),m=>[-m.cost,m.accuracy]);
    const big=best(chosen.filter(paid),m=>[m.power]);
    const tact=chosen.find(m=>m.tactical),status=chosen.find(m=>m.effect);
    const pierce=chosen.find(m=>m.pierce),first=chosen.find(fast);
    const roleMove=identity[mon.role];
    if(count===4)return 'Only four moves are learned so far. '+generator.name+' builds Signal for '+cheapest.name+'.';
    if(style==='signal')return generator.name+' builds '+generator.gain+' Signal on a hit. '+cheapest.name+' costs '+cheapest.cost+'. Save spare Signal for '+roleMove+'.';
    if(style==='aggressive')return generator.name+' builds Signal for '+big.name+' (×'+big.power+' power). '+(big.priority<0?'It has low priority.':big.accuracy<100?'Its base accuracy is '+big.accuracy+'%.':'Keep a free hit ready between attacks.');
    if(style==='tactical'){
      const effects=[
        tact&&tact.name+' '+explainEffect[tact.tactical]+'.',
        status&&status!==tact&&status.name+' has a '+status.hint.split(' · ').find(x=>x.includes('chance to '))+'.',
        first&&first!==tact&&first.name+' has priority.',
        pierce&&pierce!==tact&&pierce.name+' ignores elemental resistance.',
        generator.name+' builds Signal for '+roleMove+'.'
      ].filter(Boolean);
      return effects.slice(0,2).join(' ')
    }
    if(tact&&fits(mon,tact))return tact.name+' '+explainEffect[tact.tactical]+'. Keep '+pierce.name+' for opponents that resist your element.';
    return generator.name+' builds Signal for '+roleMove+'. '+pierce.name+' gives you a neutral option alongside physical and energy attacks.'
  }
  function recommend(mon,level,style='balanced'){
    const pool=mon.moves.filter(m=>m.level<=level), chosen=[];
    if(!Number.isInteger(level)||level<1||level>100||pool.length<4)throw new RangeError('Select a monster level from 1 to 100.');
    const add=(filter,rank)=>{
      if(chosen.length>=4)return;
      const m=best(pool.filter(x=>!chosen.includes(x)&&filter(x)),rank);
      if(m)chosen.push(m);
    };
    const control=mon.role==='disruptor';
    const roleMatch=m=>fits(mon,m);
    const damage=m=>[baseOutput(m),m.accuracy];
    const save=m=>[gain(m),m.accuracy,baseOutput(m)];
    const cheap=m=>[-m.cost,roleMatch(m),m.accuracy,fast(m),baseOutput(m)];
    if(pool.length===4){
      chosen.push(...pool);
    }else if(style==='signal'){
      // A fast charger and a second free attack plus two low-cost outlets.
      add(free,save);
      add(m=>free(m)&&m.energy,save);
      add(paid,cheap);
      // Before a low-cost attack unlocks, keep three ways to build Signal.
      if(!chosen.some(m=>paid(m)&&m.cost<=20)){add(free,save);add(free,save)}
      add(paid,cheap);
    }else if(style==='aggressive'){
      // Keep an accurate free attack. Use the accuracy-adjusted power multiplier
      // within each category, never compare it against actual damage or win odds.
      add(m=>free(m)&&m.accuracy===100,damage);
      add(paid,damage);
      if(!chosen.some(m=>m.pierce))add(m=>m.pierce,damage);
      add(m=>m.energy&&paid(m),damage);
      if(!chosen.some(m=>m.tactical==='attack'))add(m=>m.tactical==='attack',damage);
      add(m=>!coverage(m),damage);
    }else if(style==='tactical'){
      add(free,save);
      add(m=>!!m.tactical,m=>[roleMatch(m),fast(m),m.accuracy]);
      add(m=>m.effect&&!m.tactical,m=>[m.accuracy,-m.cost]);
      if(!chosen.some(fast))add(fast,m=>[control&&m.energy,m.accuracy,-m.cost]);
      if(!chosen.some(m=>m.crit>=20))add(m=>m.crit>=20,m=>[m.crit,m.accuracy]);
      if(chosen.some(m=>m.crit>=20)){if(chosen.some(m=>m.tactical)&&chosen.some(m=>free(m)&&m.energy))add(m=>m.pierce,cheap);else if(pool.length<=6)add(free,m=>[m.crit,baseOutput(m)]);else add(m=>free(m)&&m.accuracy===100,damage);}
      add(m=>m.energy&&free(m),save);
      if(!chosen.some(m=>m.pierce))add(m=>m.pierce,cheap);
      add(free,damage);
    }else{
      // One builder and both energy and neutral coverage. A monster's role
      // decides whether the remaining choice emphasises power or support.
      add(m=>free(m)&&!m.energy,pool.some(m=>m.pierce&&m.tactical)?m=>[m.accuracy,baseOutput(m)]:save);
      add(m=>m.pierce,m=>[roleMatch(m),m.accuracy,-m.cost,baseOutput(m)]);
      add(m=>m.energy,m=>[roleMatch(m),control&&m.effect,!!m.effect,m.accuracy,baseOutput(m)]);
      add(m=>!!m.tactical,m=>[roleMatch(m),fast(m),m.accuracy]);
      add(m=>m.specialty&&!m.pierce&&paid(m),m=>[fast(m),m.accuracy]);
      add(m=>paid(m)&&!coverage(m),m=>[fast(m),baseOutput(m)]);
      add(free,m=>[m.accuracy,baseOutput(m)]);
    }
    while(chosen.length<4)add(()=>true,damage);
    return {keys:chosen.map(m=>m.id),why:reason(mon,chosen,style,pool.length)}
  }
  function suggest(mon,level,kit,newKey){
    const moves=new Map(mon.moves.filter(m=>m.level<=level).map(m=>[m.id,m]));
    const next=moves.get(newKey);
    if(!next||kit.length!==4||new Set(kit).size!==4||!kit.every(id=>moves.has(id)))return -1;
    if(kit.includes(newKey))return kit.indexOf(newKey);
    const current=kit.map(id=>moves.get(id));
    const drop=best(current,m=>{
      const after=current.filter(x=>x!==m).concat(next);
      return [
        after.some(free),after.some(paid),
        free(m)===free(next),kind(m)===kind(next),
        !fits(mon,m),new Set(after.map(kind)).size,
        !!m.effect===!!next.effect,fast(m)===fast(next),
        -Math.abs((m.cost||m.gain)-(next.cost||next.gain)),
        -baseOutput(m)
      ];
    });
    return kit.indexOf(drop.id)
  }
  return Object.freeze({recommend,suggest})
})();
const Art=(()=>{
 async function load(name,radiant){
   const r=await window.ScanbornRemakes.prepare(name,Boolean(radiant));
   if(!r)throw Error('Missing battle artwork');
   return {name:r.name,f:r.radiant,m:r.remake,moves:r.moves}
 }
const views=new WeakMap();
function framing(m,i,ms){
 if(!views.has(m))views.set(m,new Map());
 const table=views.get(m), step=40;
 if(!table.has(i)){
  const a=m.actions[i],last=Math.ceil(a.ms/step),zoom=new Float32Array(last+1);
  for(let j=0;j<=last;j++){
   let span=1;
   for(const rad of [false,true]){
    const s=m.sample(i,Math.min(a.ms-1,j*step),rad);
    const up=s.p.edge?-s.p.edge[1]:s.p.height;
    if(!s.burrow&&Number.isFinite(up))span=Math.max(span,m.ground-s.y+up);
   }
   zoom[j]=Math.min(1,124/span);
  }
  const rate=.052;
  for(let j=last-1;j>=0;j--)zoom[j]=Math.min(zoom[j],zoom[j+1]+rate);
  for(let j=1;j<=last;j++)zoom[j]=Math.min(zoom[j],zoom[j-1]+rate);
  if(i===0)zoom.fill(Math.min(...zoom));
  table.set(i,zoom);
 }
 const z=table.get(i),f=ms/step,k=Math.floor(f);
 return z[k]+((z[k+1]??z[k])-z[k])*(f-k);
}
 function frame(r,i,t,hold=false){
  const m=r.m,a=m.actions[i];t=i===0&&!hold?t%a.ms:Math.max(0,Math.min(t,a.ms-1));
  const s=m.sample(i,t,r.f,25);
  let z=framing(m,i,t);
  if(r.name==='Thundoraptor'&&i===15){
   const c=Math.max(0,Math.min(1,(s.t-321)/709,(3629-s.t)/519));z=Math.min(z,1-.48*c*c*(3-2*c))
  }
  return {s,z,m,i}
 }
 function stage(canvas){
  const k=Math.min(2,devicePixelRatio||1),w=Math.floor(canvas.clientWidth*k),h=Math.floor(canvas.clientHeight*k);
  if(w<2||h<2)return;
  if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h;
  const g=canvas.getContext('2d');g.resetTransform();g.clearRect(0,0,w,h);g.imageSmoothingEnabled=true;
  return {g,w,h}
 }
 function draw(canvas,rig,i,t,foe,j=0,u=0,enemy=false,one=false){
  const v=stage(canvas);if(!v||!rig)return;
  const {g,w,h}=v,lead=frame(rig,i,t,true),other=foe&&frame(foe,j,u),focus=enemy&&other?other:lead;
  const zoom=Math.min(w/360,h*.767/166),floor=h*.733;
  function base(f,reverse){
   const z=zoom*(reverse?-1:1);
   g.translate(w*.5-180*z,floor-zoom*f.m.ground);g.scale(z,zoom)
  }
  function actor(f,mirror,part){
   const {s,z,i,m}=f;
   g.save();base(f,mirror);
   const dx=one?180-m.X:0;g.translate(dx,0);
   if(part===0){
    if(i===15&&m.scenery){
     const z=Math.max(w/360,h/200);
     g.save();g.setTransform(z,0,0,z,(w-360*z)/2,(h-200*z)*.734);m.scenery(g,s);g.restore()
    }
    m.effects(g,s,true)
   }else if(part===1){
    g.translate(s.x,m.ground);g.scale(z,z);g.translate(-s.x,-m.ground);
    m.drawBody(g,s,false)
   }else m.effects(g,s,false);
   g.restore()
  }
  actor(focus,!!enemy,0);
  if(other)actor(enemy?lead:other,!enemy,1);
  actor(focus,!!enemy,1);actor(focus,!!enemy,2);
  return focus.s.pose
 }
 return {load,draw};
})();

// Species, family, types, role, ability, pairing advice, new clip text and display hints.
// Combat attributes are resolved through script.js, including the original values in Review.
const catalogue=[
["Emberfang","fire","Pyro","attacker",{"name":"Inferno Burst","description":"A powerful fire attack that deals extra damage.","clip":12,"damages":true},"I like a little risk from Emberfang’s first snap. Ember Pursuit builds on that critical chance theme, and Meteor Bite bets the whole dive on landing hard.",[["spark","Emberfang flares its wings and snaps at the target on the way past."],["crash","Emberfang folds into a headlong dive with its jaws wide open."]],[["Ember Bite","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Fire Spark","Pyro",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Pyro",false,"Builds 10 Signal on hit",""],["","Pyro",true,"30% critical chance · Raises Speed once per battle",""],["","Pyro",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",false,"High priority",""],["","Pyro",false,"10% critical chance · 25% chance to burn",""],["","Pyro",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Blazetail","fire","Pyro / Shadow","attacker",{"name":"Inferno Burst","description":"A powerful fire attack that deals extra damage.","clip":12,"damages":true},"Foxfire Spit gives up a little Signal for a sharper opening. Blackwick Howl carries Midnight Rake’s taste for critical hits over to a Shadow attack.",[["wave","Blazetail crouches low and spits a spark from between its teeth."],["burst","Blazetail curls its blazing tail high and howls a dark flame into the air."]],[["Blazing Slash","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Flame Burst","Shadow",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",false,"Builds 30 Signal on hit",""],["","Shadow",true,"Builds 5 Signal on hit","Builds 10 Signal on hit"],["","Pyro",true,"20% critical chance",""],["","Pyro",true,"High priority · Raises Speed once per battle",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Shadow",false,"High priority",""],["","Shadow",true,"25% chance to burn · 30% crit","10% critical chance · 25% chance to burn"],["","Pyro",false,"Low priority · 15% critical chance",""]]],
["Infernodrake","fire","Pyro / Earth","attacker",{"name":"Inferno Burst","description":"A powerful fire attack that deals extra damage.","clip":12,"damages":true},"Both moves suit a dragon that likes to take risks. Lava Salvo hits a little harder at the cost of accuracy when Obsidian Descent feels too slow.",[["wave","Infernodrake draws a huge breath and belches a rolling ball of fire."],["rush","Infernodrake thrusts its great jaws forward in a volley of molten rock."]],[["Flame Claw","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Inferno Blast","Earth",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",false,"Builds 30 Signal on hit",""],["","Earth",true,"Builds 10 Signal on hit",""],["","Pyro",false,"30% critical chance",""],["","Pyro",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Attack once per battle",""],["","Earth",true,"High priority",""],["","Earth",false,"10% critical chance · 25% chance to burn",""],["","Pyro",true,"Low priority · 15% critical chance",""]]],
["Tideclaw","water","Aqua","tank",{"name":"Healing Wave","description":"Restore 35% of maximum HP, then face a counterattack.","clip":12,"damages":false},"One clean Foam Knuckle builds 35 Signal, exactly enough for Skipjack Volley. The cheaper volley leaves more in reserve for Fortify in the full game.",[["spark","Tideclaw flicks a foam-tipped jab from behind its raised paw."],["rush","Tideclaw fires a skipping stream of water jets from alternating palms."]],[["Fin Snap","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Bubble Jet","Aqua",false,"30% chance to heal for 25% of damage dealt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Aqua",false,"Builds 10 Signal on hit",""],["","Aqua",true,"30% critical chance · Raises Defence once per battle",""],["","Aqua",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Aqua",true,"High priority",""],["","Aqua",false,"10% critical chance · 30% chance to heal for 25% of damage dealt",""],["","Aqua",false,"Low priority · 15% critical chance",""]]],
["Riptalon","water","Aqua / Wind","tank",{"name":"Healing Wave","description":"Restore 35% of maximum HP, then face a counterattack.","clip":12,"damages":false},"Spiral Current already builds Signal at range. I’d put more bite in the close swipe and trade some diving power for a more reliable landing.",[["spark","Riptalon sweeps the sharp leading edge of a fin across the target."],["crash","Riptalon tucks its sailing fins tight and plunges straight down."]],[["Riptide Bite","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Tidal Surge","Wind",false,"30% chance to heal for 25% of damage dealt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Wind",true,"Builds 15 Signal on hit",""],["","Aqua",false,"30% critical chance",""],["","Aqua",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",false,"High priority",""],["","Wind",true,"10% crit · 30% chance to drain life · Raises Defence once per battle",""],["","Aqua",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Abyssalord","water","Aqua / Shadow","tank",{"name":"Healing Wave","description":"Restore 35% of maximum HP, then face a counterattack.","clip":12,"damages":false},"A patient hunter can afford to aim. I’d pay extra Signal for a better chance to land that draining Shadow bellow after setting up Trench Armour.",[["wave","Abyssalord dips its lure and sends a glimmer through the water."],["burst","Abyssalord throws its lantern back and bellows from the depths."]],[["Abyssal Crush","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Ocean Maelstrom","Shadow",false,"30% chance to heal for 25% of damage dealt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",false,"Builds 30 Signal on hit",""],["","Shadow",true,"Builds 10 Signal on hit",""],["","Aqua",true,"30% critical chance · Raises Defence once per battle",""],["","Aqua",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Shadow",false,"High priority",""],["","Shadow",true,"30% chance to heal for 25% of damage dealt · 10% crit","10% critical chance · 30% chance to heal for 25% of damage dealt"],["","Aqua",false,"Low priority · 15% critical chance",""]]],
["Voltrix","electric","Thunder","attacker",{"name":"Lightning Surge","description":"Bypass Defence and deal up to 30% of the target’s maximum HP.","clip":12,"damages":true},"I’d use the little spark to save up for Static Dash. Jackrabbit Drop gives this sprinter a slower gamble with a better shot at a critical hit.",[["wave","Voltrix pricks up its long ears and pops a tiny spark into the air."],["crash","Voltrix springs high on its hind legs and drops heels first."]],[["Static Nip","Thunder",false,"Builds 20 Signal on hit",""],["","Thunder",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Volt Spark","Thunder",false,"20% chance to paralyse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",false,"Builds 30 Signal on hit",""],["","Thunder",true,"Builds 15 Signal on hit","Builds 10 Signal on hit"],["","Thunder",true,"30% critical chance · Raises Speed once per battle",""],["","Thunder",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",false,"High priority",""],["","Thunder",false,"10% critical chance · 20% chance to paralyse",""],["","Thunder",true,"Low priority · 35% crit","Low priority · 15% critical chance"]]],
["Stormvex","electric","Thunder / Wind","attacker",{"name":"Lightning Surge","description":"Bypass Defence and deal up to 30% of the target’s maximum HP.","clip":12,"damages":true},"The wide swipe hits hard when it connects. With Storm Chase and Tempest Step competing for Signal, I’d trim the cost and power of the Wind burst.",[["spark","Stormvex beats its wings and lunges with a wide sweep of one claw."],["burst","Stormvex spreads its storm-cloud wings and lets a sheet of sparks fly."]],[["Spark Pounce","Thunder",false,"Builds 20 Signal on hit",""],["","Thunder",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Arc Flash","Wind",false,"20% chance to paralyse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",true,"Builds 30 Signal on hit",""],["","Wind",false,"Builds 10 Signal on hit",""],["","Thunder",false,"30% critical chance",""],["","Thunder",true,"High priority · Raises Speed once per battle",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",true,"High priority",""],["","Wind",true,"20% chance to paralyse · 10% crit","10% critical chance · 20% chance to paralyse"],["","Thunder",false,"Low priority · 15% critical chance",""]]],
["Thundermaw","electric","Thunder / Light","attacker",{"name":"Lightning Surge","description":"Bypass Defence and deal up to 30% of the target’s maximum HP.","clip":12,"damages":true},"I’d give Thundermaw a punchy roar that earns less Signal. Saving enough for a heavier landing after Thunder Pounce raises Attack is the payoff.",[["wave","Thundermaw shakes its crackling mane with a short, sharp roar."],["crash","Thundermaw rears up and lands with both forepaws outstretched."]],[["Thunder Fang","Thunder",false,"Builds 20 Signal on hit",""],["","Thunder",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Lightning Roar","Light",false,"20% chance to paralyse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",false,"Builds 30 Signal on hit",""],["","Light",true,"Builds 5 Signal on hit","Builds 10 Signal on hit"],["","Thunder",true,"20% critical chance",""],["","Thunder",true,"High priority · Raises Attack once per battle",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",false,"High priority",""],["","Light",false,"10% critical chance · 20% chance to paralyse",""],["","Thunder",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Mossback","nature","Leaf","support",{"name":"Nature's Guard","description":"Restore up to 20% of your maximum HP and guard the next hit.","clip":12,"damages":false},"Mossback needs Signal for Team Heal. I’d keep its jab light and give the root attack a better chance to land when the team can spare a turn.",[["spark","Mossback peeks out from under its fronds and jabs with a muddy paw."],["burst","Mossback digs in with its foreclaws and stamps a tangle of roots loose."]],[["Moss Bash","Leaf",false,"Builds 20 Signal on hit",""],["","Leaf",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Seed Shot","Leaf",false,"30% chance to root",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Leaf",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Leaf",false,"Builds 10 Signal on hit",""],["","Leaf",true,"30% critical chance · Raises Defence once per battle",""],["","Leaf",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Leaf",false,"High priority",""],["","Leaf",true,"30% chance to root · 10% crit","10% critical chance · 30% chance to root"],["","Leaf",false,"Low priority · 15% critical chance",""]]],
["Briarhorn","nature","Leaf / Earth","support",{"name":"Nature's Guard","description":"Restore up to 20% of your maximum HP and guard the next hit.","clip":12,"damages":false},"I’d start with a reliable little burr. A pricier Earth volley lets Briarhorn hit hard with priority while Rooted Stampede covers slower turns.",[["wave","Briarhorn lowers its branching horn and flings a burr from the tip."],["rush","Briarhorn dips its thorny crown and hurls a spray of gravel."]],[["Thorn Charge","Leaf",false,"Builds 20 Signal on hit",""],["","Leaf",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Bramble Burst","Earth",false,"30% chance to root",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Leaf",false,"Builds 30 Signal on hit",""],["","Earth",true,"Builds 10 Signal on hit",""],["","Leaf",false,"30% critical chance",""],["","Leaf",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Defence once per battle",""],["","Earth",true,"High priority",""],["","Earth",false,"10% critical chance · 30% chance to root",""],["","Leaf",true,"Low priority · 15% critical chance",""]]],
["Elderbloom","nature","Leaf / Light","support",{"name":"Nature's Guard","description":"Restore up to 20% of your maximum HP and guard the next hit.","clip":12,"damages":false},"Verdant Renewal is the move I want to save for. A gentle tap earns extra Signal and a cheap Light volley keeps the wait short.",[["spark","Elderbloom reaches through its trailing leaves for a gentle tap."],["rush","Elderbloom gathers pinpricks of light and scatters them from its hands."]],[["Ancient Hammer","Leaf",false,"Builds 20 Signal on hit",""],["","Leaf",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Forest Fury","Light",false,"30% chance to root",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Leaf",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Light",true,"Builds 15 Signal on hit",""],["","Leaf",false,"30% critical chance",""],["","Leaf",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",true,"High priority",""],["","Light",true,"10% critical chance · 30% chance to root · Heals the weakest ally by up to 8% HP",""],["","Leaf",false,"Low priority · 15% critical chance",""]]],
["Terravex","shadow","Earth","attacker",{"name":"Earth Siphon","description":"Strike and recover HP equal to half the damage dealt.","clip":12,"damages":true},"I’d echo Sand Pursuit’s critical hits in the little whistle. On a big dive, I’d spend extra Signal to make those long legs land where I aimed.",[["wave","Terravex stretches its long neck and whistles out a dart of grit."],["crash","Terravex coils its long legs and dives feet first into the ground."]],[["Burrow Scratch","Earth",false,"Builds 20 Signal on hit",""],["","Earth",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Dust Spout","Earth",false,"25% chance to blind",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",false,"Builds 30 Signal on hit",""],["","Earth",true,"25% crit · Builds 10 Signal on hit","Builds 10 Signal on hit"],["","Earth",true,"30% critical chance · Raises Speed once per battle",""],["","Earth",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",false,"High priority",""],["","Earth",false,"10% critical chance · 25% chance to blind",""],["","Earth",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Cragclaw","shadow","Earth","attacker",{"name":"Earth Siphon","description":"Strike and recover HP equal to half the damage dealt.","clip":12,"damages":true},"Crag Fury already rewards physical attacks. I’d give this digger a costly energy blast worth saving for, even with a harder hook that earns less Signal.",[["spark","Cragclaw digs a hooked claw into the dirt and scoops upward."],["burst","Cragclaw roars and brings its enormous digging claws down in a cloud of grit."]],[["Crag Rend","Earth",false,"Builds 20 Signal on hit",""],["","Earth",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Fault Pulse","Earth",false,"25% chance to blind",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Earth",false,"Builds 10 Signal on hit",""],["","Earth",true,"20% critical chance",""],["","Earth",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Attack once per battle",""],["","Earth",false,"High priority",""],["","Earth",true,"25% chance to blind · 10% crit","10% critical chance · 25% chance to blind"],["","Earth",false,"Low priority · 15% critical chance",""]]],
["Tremormaw","shadow","Earth","attacker",{"name":"Earth Siphon","description":"Strike and recover HP equal to half the damage dealt.","clip":12,"damages":true},"I like the chance of a critical hit on the lash. A risky priority volley suits a coiled ambush and gives Seismic Collapse a quick partner.",[["spark","Tremormaw uncoils in a whip-fast lash of its stone-plated body."],["rush","Tremormaw draws its coils tight and hisses out a volley of grit."]],[["Tremor Claw","Earth",false,"Builds 20 Signal on hit",""],["","Earth",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Seismic Wave","Earth",false,"25% chance to blind",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Earth",false,"Builds 10 Signal on hit",""],["","Earth",true,"30% critical chance · Raises Attack once per battle",""],["","Earth",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",true,"High priority",""],["","Earth",false,"10% critical chance · 25% chance to blind",""],["","Earth",true,"Low priority · 15% critical chance",""]]],
["Frosthorn","ice","Frost","disruptor",{"name":"Frozen Fang","description":"Strike and prevent the immediate counterattack.","clip":12,"damages":true},"I’d start with a quieter call that rarely misses. Cutting the next call’s cost and power leaves Frosthorn more Signal for Signal Jam.",[["wave","Frosthorn tips its curled horns forward and calls out a puff of sleet."],["burst","Frosthorn paws the ground and lets out a long, icy call."]],[["Frost Nip","Frost",false,"Builds 20 Signal on hit",""],["","Frost",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Snow Puff","Frost",false,"10% chance to freeze",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Frost",false,"Builds 30 Signal on hit",""],["","Frost",true,"Builds 10 Signal on hit",""],["","Frost",true,"30% critical chance · Raises Defence once per battle",""],["","Frost",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Frost",false,"High priority",""],["","Frost",true,"10% chance to freeze · 10% crit","10% critical chance · 10% chance to freeze"],["","Frost",false,"Low priority · 15% critical chance",""]]],
["Glacierfang","ice","Frost / Shadow","disruptor",{"name":"Frozen Fang","description":"Strike and prevent the immediate counterattack.","clip":12,"damages":true},"I’d bring Glacial Rake’s critical hit theme to a short Shadow attack. When it’s time to strike first, I’d spend extra Signal for a surer Shadow hit.",[["wave","Glacierfang lifts its muzzle and yips a dark shard of ice into the air."],["rush","Glacierfang crouches behind its icy ruff and spits a flurry of shadows."]],[["Glacier Bite","Frost",false,"Builds 20 Signal on hit",""],["","Frost",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Ice Lance","Shadow",false,"10% chance to freeze",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Frost",false,"Builds 30 Signal on hit",""],["","Shadow",true,"25% crit · Builds 10 Signal on hit","Builds 10 Signal on hit"],["","Frost",true,"20% critical chance",""],["","Frost",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Defence once per battle",""],["","Shadow",true,"High priority",""],["","Shadow",false,"10% critical chance · 10% chance to freeze",""],["","Frost",false,"Low priority · 15% critical chance",""]]],
["Frosttitan","ice","Frost / Earth","disruptor",{"name":"Frozen Fang","description":"Strike and prevent the immediate counterattack.","clip":12,"damages":true},"The big fist can swing wide. Alongside Permafrost Crush, I’d give this giant a lighter, accurate Earth attack with priority for tight finishes.",[["spark","Frosttitan leans into a sweeping jab with one icebound fist."],["rush","Frosttitan thrusts its huge hands forward in a shower of frozen stones."]],[["Glacier Crush","Frost",false,"Builds 20 Signal on hit",""],["","Frost",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Frozen Tempest","Earth",false,"10% chance to freeze",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Frost",true,"Builds 30 Signal on hit",""],["","Earth",false,"Builds 10 Signal on hit",""],["","Frost",false,"30% critical chance",""],["","Frost",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Defence once per battle",""],["","Earth",true,"High priority",""],["","Earth",false,"10% critical chance · 10% chance to freeze",""],["","Frost",true,"Low priority · 15% critical chance",""]]],
["Gravolith","stone","Earth","tank",{"name":"Fortress Slam","description":"Strike and brace for the next incoming attack.","clip":12,"damages":true},"A small push banks Signal for Stone Bulwark. I’d give the big kick a martial artist’s precision, trading raw power for more critical hits.",[["wave","Gravolith pushes a floating pebble away with an open palm."],["crash","Gravolith leaps from its fighting stance and drives a stone heel down."]],[["Pebble Tap","Earth",false,"Builds 20 Signal on hit",""],["","Earth",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Grit Shot","Earth",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",false,"Builds 30 Signal on hit",""],["","Earth",true,"Builds 15 Signal on hit","Builds 10 Signal on hit"],["","Earth",true,"30% critical chance · Raises Defence once per battle",""],["","Earth",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Earth",false,"High priority",""],["","Earth",false,"10% critical chance · 25% chance to break armour",""],["","Earth",true,"Low priority · 35% crit","Low priority · 15% critical chance"]]],
["Bouldrake","stone","Earth","tank",{"name":"Fortress Slam","description":"Strike and brace for the next incoming attack.","clip":12,"damages":true},"I’d put extra force into the scrape. If I’m saving up to break armour with the roar, I’m happy to pay a little more for accuracy alongside Bedrock Split.",[["spark","Bouldrake hunkers under its plates and scrapes forward with a claw."],["burst","Bouldrake plants its feet and roars out a wave of loose stone."]],[["Boulder Roll","Earth",false,"Builds 20 Signal on hit",""],["","Earth",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Rock Volley","Earth",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Earth",false,"Builds 10 Signal on hit",""],["","Earth",true,"30% critical chance · Raises Defence once per battle",""],["","Earth",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Earth",false,"High priority",""],["","Earth",true,"25% chance to break armour · 10% crit","10% critical chance · 25% chance to break armour"],["","Earth",false,"Low priority · 15% critical chance",""]]],
["Monolithorn","stone","Earth / Metal","tank",{"name":"Fortress Slam","description":"Strike and brace for the next incoming attack.","clip":12,"damages":true},"I’d let that booming trumpet stray off target for extra power. A lighter, accurate Metal call brings priority to a kit built around Continental Crush.",[["wave","Monolithorn raises its trunk and trumpets a broad blast of dust."],["rush","Monolithorn curls its trunk skyward and sounds a ringing metal call."]],[["Monolith Smash","Earth",false,"Builds 20 Signal on hit",""],["","Earth",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Mountain Quake","Metal",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",false,"Builds 30 Signal on hit",""],["","Metal",true,"Builds 10 Signal on hit",""],["","Earth",false,"30% critical chance",""],["","Earth",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Defence once per battle",""],["","Metal",true,"High priority",""],["","Metal",false,"10% critical chance · 25% chance to break armour",""],["","Earth",true,"Low priority · 15% critical chance",""]]],
["Zephyris","wind","Wind","tank",{"name":"Cyclone Feint","description":"Strike and generate an extra 20 Signal.","clip":12,"damages":true},"Quill Point shares Slipstream Cut’s eye for a critical hit. I’d take a risk on a stronger gust when Crosswind Flash won’t finish the job.",[["spark","Zephyris holds a hover and darts forward with a pointed strike."],["burst","Zephyris tucks its wings and calls a tight spiral of wind into flight."]],[["Wing Peck","Wind",false,"Builds 20 Signal on hit",""],["","Wind",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Breeze Dart","Wind",false,"25% chance to confuse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Wind",false,"Builds 10 Signal on hit",""],["","Wind",true,"30% critical chance · Raises Speed once per battle",""],["","Wind",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",false,"High priority",""],["","Wind",true,"25% chance to confuse · 10% crit","10% critical chance · 25% chance to confuse"],["","Wind",false,"Low priority · 15% critical chance",""]]],
["Gustrel","wind","Wind","tank",{"name":"Cyclone Feint","description":"Strike and generate an extra 20 Signal.","clip":12,"damages":true},"I’d skim past for extra Signal to fund Gale Ambush. On a slower physical dive, spending more for a cleaner landing feels worth it.",[["spark","Gustrel banks low and brushes the target with the tips of its talons."],["crash","Gustrel climbs high, folds its wings and drops talons first."]],[["Gust Talon","Wind",false,"Builds 20 Signal on hit",""],["","Wind",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Cyclone Burst","Wind",false,"25% chance to confuse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Wind",false,"Builds 10 Signal on hit",""],["","Wind",false,"30% critical chance",""],["","Wind",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",true,"High priority",""],["","Wind",true,"10% critical chance · 25% chance to confuse · Raises Speed once per battle",""],["","Wind",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Tempestalon","wind","Wind / Thunder","tank",{"name":"Cyclone Feint","description":"Strike and generate an extra 20 Signal.","clip":12,"damages":true},"I’d pair a reliable early gust with a dive that risks a miss for sheer force. Stormfront Rush gives Tempestalon a fast option if the dive can wait.",[["wave","Tempestalon levels its wings and sends a narrow gust across the field."],["crash","Tempestalon banks at the top of its climb and plummets with talons spread."]],[["Tempest Dive","Wind",false,"Builds 20 Signal on hit",""],["","Wind",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Sky Vortex","Thunder",false,"25% chance to confuse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",false,"Builds 30 Signal on hit",""],["","Thunder",true,"Builds 10 Signal on hit",""],["","Wind",false,"30% critical chance",""],["","Wind",true,"High priority · Raises Speed once per battle",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",true,"High priority",""],["","Thunder",false,"10% critical chance · 25% chance to confuse",""],["","Wind",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Luminala","light","Light","support",{"name":"Solar Flare","description":"Strike and recover up to 15% of your maximum HP.","clip":12,"damages":true},"A gentle tap builds extra Signal for Radiant Dash. I’d give this sure-footed runner a softer landing that hits more reliably.",[["spark","Luminala strikes a spark of light from the ground with a delicate hoof tap."],["crash","Luminala folds its forelegs into a high leap and lands hooves first."]],[["Glow Tap","Light",false,"Builds 20 Signal on hit",""],["","Light",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Light Flicker","Light",false,"25% chance to disrupt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Light",false,"Builds 10 Signal on hit",""],["","Light",false,"30% critical chance",""],["","Light",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",true,"High priority",""],["","Light",true,"10% critical chance · 25% chance to disrupt · Raises Speed once per battle",""],["","Light",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Prismwing","light","Light / Insect","support",{"name":"Solar Flare","description":"Strike and recover up to 15% of your maximum HP.","clip":12,"damages":true},"A lighter, accurate wingbeat helps Prismwing build towards Prism Disruption. The dive trades some power for the thrill of a critical hit.",[["wave","Prismwing beats its patterned wings to send a ripple through the air."],["crash","Prismwing sweeps its wings back into a streak of colour as it dives."]],[["Prism Wing","Light",false,"Builds 20 Signal on hit",""],["","Light",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Rainbow Ray","Insect",false,"25% chance to disrupt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",false,"Builds 30 Signal on hit",""],["","Insect",true,"Builds 10 Signal on hit",""],["","Light",false,"30% critical chance",""],["","Light",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Insect",true,"High priority · Drains up to 12 enemy Signal",""],["","Insect",true,"10% critical chance · 25% chance to disrupt",""],["","Light",true,"Low priority · 35% crit","Low priority · 15% critical chance"]]],
["Solmystra","light","Light / Psychic","support",{"name":"Solar Flare","description":"Strike and recover up to 15% of your maximum HP.","clip":12,"damages":true},"Solar Echo already builds Signal. A harder petal strike earns less, and a lighter pulse keeps more in reserve for Solar Renewal.",[["spark","Solmystra spins its petals open with a sharp flick of its body."],["rush","Solmystra tips its crown forward to launch a tight fan of psychic light."]],[["Solar Sweep","Light",false,"Builds 20 Signal on hit",""],["","Light",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Sunbeam Nova","Psychic",false,"25% chance to disrupt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Psychic",true,"Builds 15 Signal on hit",""],["","Light",false,"30% critical chance",""],["","Light",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Psychic",true,"High priority",""],["","Psychic",true,"10% critical chance · 25% chance to disrupt · Heals the weakest ally by up to 8% HP",""],["","Light",false,"Low priority · 15% critical chance",""]]],
["Ferravex","metal","Metal","disruptor",{"name":"Magnetic Break","description":"A shield-piercing metal strike.","clip":12,"damages":true},"The narrow jab risks a miss for extra force. After Steel Fury raises Attack, I’d let Ferravex spend extra Signal on one huge physical hit.",[["spark","Ferravex thrusts its long horn forward in a low lunge."],["crash","Ferravex rolls its armoured back over its head in a plunging strike."]],[["Rivet Pinch","Metal",false,"Builds 20 Signal on hit",""],["","Metal",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Metal Spark","Metal",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Metal",true,"Builds 30 Signal on hit",""],["","Metal",false,"Builds 10 Signal on hit",""],["","Metal",true,"20% critical chance",""],["","Metal",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Attack once per battle",""],["","Metal",false,"High priority",""],["","Metal",false,"10% critical chance · 25% chance to break armour",""],["","Metal",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Gearmantis","metal","Metal / Insect","disruptor",{"name":"Magnetic Break","description":"A shield-piercing metal strike.","clip":12,"damages":true},"Soft taps build extra Signal for Gear Bulwark. The chime gives this precise fighter a lighter, more accurate shot at breaking armour.",[["wave","Gearmantis raps a hooked blade on the ground to send out a tremor."],["burst","Gearmantis lifts its sickles to spin a ringing pattern into the air."]],[["Gear Slash","Metal",false,"Builds 20 Signal on hit",""],["","Metal",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Gear Pulse","Insect",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Metal",false,"Builds 30 Signal on hit",""],["","Insect",true,"Builds 15 Signal on hit","Builds 10 Signal on hit"],["","Metal",true,"30% critical chance · Raises Defence once per battle",""],["","Metal",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Insect",false,"High priority",""],["","Insect",true,"25% chance to break armour · 10% crit","10% critical chance · 25% chance to break armour"],["","Metal",false,"Low priority · 15% critical chance",""]]],
["Steelarchon","metal","Metal / Thunder","disruptor",{"name":"Magnetic Break","description":"A shield-piercing metal strike.","clip":12,"damages":true},"I’d soften the pulse for a more reliable hit. A cheaper lightning jab lets this armoured giant act early while saving Signal for Ironfall.",[["wave","Steelarchon braces behind its arm plates and pulses rings of charge."],["rush","Steelarchon drives a fist forward with a bolt of lightning at its tip."]],[["Steel Cleave","Metal",false,"Builds 20 Signal on hit",""],["","Metal",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Iron Barrage","Thunder",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Metal",false,"Builds 30 Signal on hit",""],["","Thunder",true,"Builds 10 Signal on hit",""],["","Metal",false,"30% critical chance",""],["","Metal",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Defence once per battle",""],["","Thunder",true,"High priority",""],["","Thunder",false,"10% critical chance · 25% chance to break armour",""],["","Metal",true,"Low priority · 15% critical chance",""]]],
["Virofang","venom","Toxic","disruptor",{"name":"Toxic Sting","description":"Attack and drain 30 enemy Signal.","clip":12,"damages":true},"The nip trades bite strength for more critical hits. After Venom Pursuit raises Speed, an accurate howl is worth extra Signal for a chance to poison.",[["spark","Virofang darts in with a quick nip from the tips of its fangs."],["burst","Virofang throws its jaws wide to howl a stream of venom."]],[["Nibble Sting","Toxic",false,"Builds 20 Signal on hit",""],["","Toxic",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Toxin Drop","Toxic",false,"25% chance to poison",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Toxic",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Toxic",false,"Builds 10 Signal on hit",""],["","Toxic",false,"30% critical chance",""],["","Toxic",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Toxic",true,"High priority · Raises Speed once per battle",""],["","Toxic",true,"25% chance to poison · 10% crit","10% critical chance · 25% chance to poison"],["","Toxic",false,"Low priority · 15% critical chance",""]]],
["Venomcoil","venom","Toxic","disruptor",{"name":"Toxic Sting","description":"Attack and drain 30 enemy Signal.","clip":12,"damages":true},"The wide sweep hits harder at the risk of a miss. After draining Signal with Toxic Disruption, Venomcoil can spend its own on a more accurate dive.",[["wave","Venomcoil whips its rattle over its head to send a ripple forward."],["crash","Venomcoil springs from a tight coil into a headfirst dive."]],[["Coil Strike","Toxic",false,"Builds 20 Signal on hit",""],["","Toxic",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Venom Spray","Toxic",false,"25% chance to poison",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Toxic",false,"Builds 30 Signal on hit",""],["","Toxic",true,"Builds 10 Signal on hit",""],["","Toxic",false,"30% critical chance",""],["","Toxic",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Toxic",true,"High priority · Drains up to 12 enemy Signal",""],["","Toxic",true,"10% critical chance · 25% chance to poison",""],["","Toxic",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Scorpionyx","venom","Toxic / Earth","disruptor",{"name":"Toxic Sting","description":"Attack and drain 30 enemy Signal.","clip":12,"damages":true},"A light pinch builds extra Signal for Barbed Disruption. Like Barbed Rend, the fast tail shot favours critical hits over raw power.",[["spark","Scorpionyx snaps a pincer shut in a low jab."],["rush","Scorpionyx flicks a glowing shot from the barb arched over its back."]],[["Scorpion Pincer","Toxic",false,"Builds 20 Signal on hit",""],["","Toxic",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Poison Nova","Earth",false,"25% chance to poison",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Toxic",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Earth",false,"Builds 10 Signal on hit",""],["","Toxic",true,"20% critical chance",""],["","Toxic",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Drains up to 12 enemy Signal",""],["","Earth",true,"High priority · 25% crit","High priority"],["","Earth",false,"10% critical chance · 25% chance to poison",""],["","Toxic",false,"Low priority · 15% critical chance",""]]],
["Psionyx","cosmic","Psychic","support",{"name":"Starfall Shift","description":"Restore 15% HP and gain 40 Signal.","clip":12,"damages":false},"A soft, accurate cast helps fund Mindflash. The pounce gives this quick support fighter a reason to act late and risk a miss for a harder hit.",[["wave","Psionyx pricks up its ears to cast a flutter of psychic sparks."],["crash","Psionyx curls its tail high and dives with its front paws outstretched."]],[["Orb Bump","Psychic",false,"Builds 20 Signal on hit",""],["","Psychic",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Star Flicker","Psychic",false,"15% chance to cause sleep",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Psychic",false,"Builds 30 Signal on hit",""],["","Psychic",true,"Builds 10 Signal on hit",""],["","Psychic",false,"30% critical chance",""],["","Psychic",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Psychic",true,"High priority",""],["","Psychic",true,"10% critical chance · 15% chance to cause sleep · Raises Speed once per battle",""],["","Psychic",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Nebuloom","cosmic","Psychic","support",{"name":"Starfall Shift","description":"Restore 15% HP and gain 40 Signal.","clip":12,"damages":false},"Nebula Echo builds Signal, so Orbit Paw can earn less and hit harder. Crescent Sling gives up some force for a more accurate priority hit.",[["spark","Nebuloom rocks its shell back to swipe with a front paw."],["rush","Nebuloom springs forward behind a crescent of psychic light."]],[["Nebula Swipe","Psychic",false,"Builds 20 Signal on hit",""],["","Psychic",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Nebula Ray","Psychic",false,"15% chance to cause sleep",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Psychic",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Psychic",true,"Builds 15 Signal on hit",""],["","Psychic",false,"30% critical chance",""],["","Psychic",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Psychic",true,"High priority",""],["","Psychic",true,"10% critical chance · 15% chance to cause sleep · Raises Defence once per battle",""],["","Psychic",false,"Low priority · 15% critical chance",""]]],
["Astralume","cosmic","Psychic / Light","support",{"name":"Starfall Shift","description":"Restore 15% HP and gain 40 Signal.","clip":12,"damages":false},"Moonlit Brush can miss, but a hit builds extra Signal. Astralume can save it for Astral Renewal or spend more on a hard, fast hit when the team is healthy.",[["spark","Astralume sweeps a paw forward with its ribbon tail curled high."],["rush","Astralume skims ahead in the curve of a shining crescent."]],[["Astral Impact","Psychic",false,"Builds 20 Signal on hit",""],["","Psychic",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Cosmic Collapse","Light",false,"15% chance to cause sleep",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Psychic",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Light",true,"Builds 15 Signal on hit",""],["","Psychic",false,"30% critical chance",""],["","Psychic",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",true,"High priority",""],["","Light",true,"10% crit · 15% chance to cause sleep · Heals weakest ally up to 8% HP",""],["","Psychic",false,"Low priority · 15% critical chance",""]]],
["Cindercub","magma","Pyro","tank",{"name":"Volcanic Guard","description":"Strike and guard against the next attack.","clip":12,"damages":true},"Ember Pounce builds plenty of Signal, so the punch can earn less and hit harder. I’d spend big on a smash after Cinder Fury raises Attack.",[["wave","Cindercub punches a ring of heat from a smouldering fist."],["crash","Cindercub leaps with both fists raised for a two-handed smash."]],[["Cinder Paw","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Coal Shot","Pyro",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",true,"Builds 35 Signal on hit",""],["","Pyro",true,"Builds 5 Signal on hit","Builds 10 Signal on hit"],["","Pyro",true,"30% critical chance · Raises Attack once per battle",""],["","Pyro",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",false,"High priority",""],["","Pyro",false,"10% critical chance · 25% chance to burn",""],["","Pyro",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Lavabastion","magma","Pyro","tank",{"name":"Volcanic Guard","description":"Strike and guard against the next attack.","clip":12,"damages":true},"The snap echoes Lava Rampart’s critical hit potential at lower power. A gentler, steadier jet gives Lavabastion a reliable hit with a chance to burn.",[["spark","Lavabastion scuttles in with a sharp snap of its massive claw."],["burst","Lavabastion vents a blazing jet from beneath the rim of its shell."]],[["Lava Maul","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Magma Burst","Pyro",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Pyro",false,"Builds 10 Signal on hit",""],["","Pyro",true,"30% critical chance · Raises Defence once per battle",""],["","Pyro",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Pyro",false,"High priority",""],["","Pyro",true,"25% chance to burn · 10% crit","10% critical chance · 25% chance to burn"],["","Pyro",false,"Low priority · 15% critical chance",""]]],
["Volcanox","magma","Pyro / Earth","tank",{"name":"Volcanic Guard","description":"Strike and guard against the next attack.","clip":12,"damages":true},"I’d let this patient tank build extra Signal with a softer bellow. A cheap, light shot keeps Caldera Collapse within reach.",[["wave","Volcanox lowers its curling horns to bellow a rumble along the ground."],["rush","Volcanox jerks its head up to fling a sharp shard forward."]],[["Volcanic Slam","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Eruption","Earth",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",false,"Builds 30 Signal on hit",""],["","Earth",true,"Builds 15 Signal on hit","Builds 10 Signal on hit"],["","Pyro",false,"30% critical chance",""],["","Pyro",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Defence once per battle",""],["","Earth",true,"High priority",""],["","Earth",false,"10% critical chance · 25% chance to burn",""],["","Pyro",true,"Low priority · 15% critical chance",""]]],
["Cindergeist","smoke","Undead","disruptor",{"name":"Ash Lock","description":"Strike and drain 40 enemy Signal.","clip":12,"damages":true},"A hungry snap earns less Signal for a harder hit. Alongside the quick Spectral Flicker, I’d give the skull a reckless dive with more power and less accuracy.",[["spark","Cindergeist streaks forward with its grinning jaws agape."],["crash","Cindergeist plunges skull first with its flames trailing straight up."]],[["Soot Swipe","Undead",false,"Builds 20 Signal on hit",""],["","Undead",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Smoke Puff","Undead",false,"30% chance to cause bleeding",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Undead",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Undead",false,"Builds 10 Signal on hit",""],["","Undead",false,"30% critical chance",""],["","Undead",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Undead",true,"High priority",""],["","Undead",true,"10% critical chance · 30% chance to cause bleeding · Raises Speed once per battle",""],["","Undead",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Mourveil","smoke","Undead","disruptor",{"name":"Ash Lock","description":"Strike and drain 40 enemy Signal.","clip":12,"damages":true},"A soft, accurate toll helps fund Veil Disruption. A lighter plunge leaves more Signal for another chance to cause bleeding with Veil Rupture.",[["wave","Mourveil casts a series of pale rings from beneath its flowing veil."],["crash","Mourveil gathers its trailing shroud close for a plunging strike."]],[["Ash Lash","Undead",false,"Builds 20 Signal on hit",""],["","Undead",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Ash Veil","Undead",false,"30% chance to cause bleeding",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Undead",false,"Builds 30 Signal on hit",""],["","Undead",true,"Builds 10 Signal on hit",""],["","Undead",false,"30% critical chance",""],["","Undead",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Undead",true,"High priority · Drains up to 12 enemy Signal",""],["","Undead",true,"10% critical chance · 30% chance to cause bleeding",""],["","Undead",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Smokewraith","smoke","Undead / Shadow","disruptor",{"name":"Ash Lock","description":"Strike and drain 40 enemy Signal.","clip":12,"damages":true},"Ash Siphon gives this trickster a dependable opener, so the rings can risk a miss for power. The rosette spends extra Signal to land more reliably.",[["wave","Smokewraith thrusts a smoky hand through a ripple of shadow."],["burst","Smokewraith spreads its fingers to trace a dark rosette in the air."]],[["Wraith Rend","Undead",false,"Builds 20 Signal on hit",""],["","Undead",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Smolder Storm","Shadow",false,"30% chance to cause bleeding",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Undead",true,"Builds 35 Signal on hit",""],["","Shadow",true,"Builds 10 Signal on hit",""],["","Undead",false,"30% critical chance",""],["","Undead",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Shadow",true,"High priority · Drains up to 12 enemy Signal",""],["","Shadow",true,"30% chance to cause bleeding · 10% crit","10% critical chance · 30% chance to cause bleeding"],["","Undead",false,"Low priority · 15% critical chance",""]]],
["Razorfinn","reef","Aqua","attacker",{"name":"Coral Rush","description":"A powerful reef attack.","clip":12,"damages":true},"A light cut rewards critical hits like Reef Pursuit. I’d pair Reef Flash’s quick strike with a slow dive that risks missing for a bigger payoff.",[["spark","Razorfinn skates low across the ground with a blade fin extended."],["crash","Razorfinn drops onto the edge of its sweeping fin in a steep dive."]],[["Fin Jab","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Brine Shot","Aqua",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Aqua",false,"Builds 10 Signal on hit",""],["","Aqua",true,"30% critical chance · Raises Speed once per battle",""],["","Aqua",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",false,"High priority",""],["","Aqua",false,"10% critical chance · 25% chance to break armour",""],["","Aqua",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Coralith","reef","Aqua","attacker",{"name":"Coral Rush","description":"A powerful reef attack.","clip":12,"damages":true},"A wide hook sacrifices accuracy for force. Once Coral Bastion raises Defence, I’d let this brawler spend more Signal on a harder volley.",[["spark","Coralith winds up a broad hook with a knobbly coral fist."],["burst","Coralith punches a stream of seawater from its hollow coral knuckles."]],[["Coral Cut","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Coral Spray","Aqua",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"Builds 30 Signal on hit",""],["","Aqua",false,"Builds 10 Signal on hit",""],["","Aqua",true,"20% critical chance",""],["","Aqua",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Defence once per battle",""],["","Aqua",false,"High priority",""],["","Aqua",true,"25% chance to break armour · 10% crit","10% critical chance · 25% chance to break armour"],["","Aqua",false,"Low priority · 15% critical chance",""]]],
["Reefrazor","reef","Aqua / Metal","attacker",{"name":"Coral Rush","description":"A powerful reef attack.","clip":12,"damages":true},"A strong spray earns less Signal, which suits the low cost of Armoured Undertow. I’d give this hunter a lighter, accurate shot to finish a close fight.",[["wave","Reefrazor levels its serrated snout to fire ripples of metallic light."],["rush","Reefrazor flips its saw up to launch a spinning metal star."]],[["Reef Razor","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Reef Tsunami","Metal",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",false,"Builds 30 Signal on hit",""],["","Metal",true,"Builds 5 Signal on hit","Builds 10 Signal on hit"],["","Aqua",true,"30% critical chance · Raises Defence once per battle",""],["","Aqua",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Metal",true,"High priority",""],["","Metal",false,"10% critical chance · 25% chance to break armour",""],["","Aqua",false,"Low priority · 15% critical chance",""]]],
["Aquavelle","tide","Aqua","support",{"name":"Pearl Renewal","description":"Restore 30% HP to surviving squad members.","clip":12,"damages":false},"A gentle skim earns extra Signal for Aqua Renewal. I’d give the softer song a higher critical chance for turns when Aquavelle needs to fight back.",[["spark","Aquavelle glides into a light strike with its bill just ahead of its fins."],["burst","Aquavelle lifts its bill to sing a twisting stream of water."]],[["Bubble Tail","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Foam Bolt","Aqua",false,"30% chance to heal for 25% of damage dealt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Aqua",true,"Builds 15 Signal on hit",""],["","Aqua",false,"30% critical chance",""],["","Aqua",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"High priority · Heals the weakest ally by up to 8% HP",""],["","Aqua",true,"30% chance to heal for 25% of damage dealt · 30% crit","10% critical chance · 30% chance to heal for 25% of damage dealt"],["","Aqua",false,"Low priority · 15% critical chance",""]]],
["Pearlora","tide","Aqua","support",{"name":"Pearl Renewal","description":"Restore 30% HP to surviving squad members.","clip":12,"damages":false},"The soft ripple gives this defensive fighter a better chance of a critical hit. After Pearl Barrier, I’d favour a controlled dive with less force and better aim.",[["wave","Pearlora fans a ripple of seawater from an open shell."],["crash","Pearlora draws its shell fans in close as it dives."]],[["Pearl Sweep","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Pearl Wave","Aqua",false,"30% chance to heal for 25% of damage dealt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",false,"Builds 30 Signal on hit",""],["","Aqua",true,"25% crit · Builds 10 Signal on hit","Builds 10 Signal on hit"],["","Aqua",false,"30% critical chance",""],["","Aqua",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"High priority · Raises Defence once per battle",""],["","Aqua",true,"10% critical chance · 30% chance to heal for 25% of damage dealt",""],["","Aqua",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Tidalume","tide","Aqua / Light","support",{"name":"Pearl Renewal","description":"Restore 30% HP to surviving squad members.","clip":12,"damages":false},"With Luminous Current to build Signal, Tidalume can risk a miss for a heavier hoofbeat. A lighter, cheaper gallop saves Signal for Luminous Renewal.",[["spark","Tidalume stamps a forehoof as its glowing bell dips forward."],["rush","Tidalume surges ahead in a fan of light with its tendrils streaming back."]],[["Tidal Spin","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Luminous Tide","Light",false,"30% chance to heal for 25% of damage dealt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"Builds 30 Signal on hit",""],["","Light",true,"Builds 15 Signal on hit",""],["","Aqua",false,"30% critical chance",""],["","Aqua",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",true,"High priority",""],["","Light",true,"10% crit · 30% chance to drain life · Heals weakest ally up to 8% HP",""],["","Aqua",false,"Low priority · 15% critical chance",""]]],
["Lavathan","mythfire","Pyro / Undead","attacker",{"name":"Solar Cataclysm","description":"Powerful elemental strike.","clip":12,"damages":true},"Molten Wrath rewards physical attacks. I’d offer an energy route with a sharper first breath that leaves less Signal for the expensive finish.",[["wave","Lavathan draws a breath through glowing ribs and exhales a ribbon of ash."],["burst","Lavathan flares its ribs until the fire shines through its spine."]],[["Titan Smash","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Solar Blaze","Undead",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",false,"Builds 30 Signal on hit",""],["","Undead",true,"Builds 5 Signal on hit","Builds 10 Signal on hit"],["","Pyro",false,"30% critical chance",""],["","Pyro",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Attack once per battle",""],["","Undead",false,"High priority",""],["","Undead",true,"25% chance to burn · 10% crit","10% critical chance · 25% chance to burn"],["","Pyro",true,"Low priority · 15% critical chance",""]]],
["Krakenor","mythwater","Aqua / Toxic","tank",{"name":"Ocean Aegis","description":"Restore up to 25% of your maximum HP and guard the next hit.","clip":12,"damages":false},"Coil Grip saves up for Trench Disruption. A tighter dive gives this tank a better chance of landing its slowest blow.",[["spark","Krakenor swims in close and curls a tentacle around its mark."],["crash","Krakenor tucks its arms into a tight spiral and dives point first."]],[["Abyssal Grapple","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Ocean Crush","Toxic",false,"30% chance to heal for 25% of damage dealt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Toxic",false,"Builds 10 Signal on hit",""],["","Aqua",false,"30% critical chance",""],["","Aqua",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Toxic",true,"High priority · Drains up to 12 enemy Signal",""],["","Toxic",true,"10% critical chance · 30% chance to heal for 25% of damage dealt",""],["","Aqua",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Oaklord","mythearth","Earth / Leaf","support",{"name":"Ancient Renewal","description":"Restore up to 35% of each living squad member’s maximum HP.","clip":12,"damages":false},"I’d keep Signal handy for Ancient Renewal Strike. A light jab builds it quickly and a cheap priority move leaves more for healing.",[["spark","Oaklord steps over its roots and nudges forward with a wooden fist."],["rush","Oaklord sends a shiver through the leaves at the top of its crown."]],[["Root Colossus","Earth",false,"Builds 20 Signal on hit",""],["","Earth",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Ancient Roots","Leaf",false,"30% chance to heal for 25% of damage dealt",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Leaf",true,"Builds 15 Signal on hit",""],["","Earth",false,"30% critical chance",""],["","Earth",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Leaf",true,"High priority",""],["","Leaf",true,"10% crit · 30% chance to drain life · Heals weakest ally up to 8% HP",""],["","Earth",false,"Low priority · 15% critical chance",""]]],
["Thundoraptor","mythelectric","Thunder / Wind","disruptor",{"name":"Storm Silence","description":"Strike and remove up to 50 enemy Signal.","clip":12,"damages":true},"Storm Ascendant makes Thundoraptor faster. I’d spend extra Signal on a more accurate gust for a better shot at paralysis.",[["wave","Thundoraptor tips its wings and flicks a gust from the spinning fans."],["burst","Thundoraptor spreads its fans wide for a single sweeping downbeat."]],[["Raptor Slash","Thunder",false,"Builds 20 Signal on hit",""],["","Thunder",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Thunder Barrage","Wind",false,"20% chance to paralyse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",false,"Builds 30 Signal on hit",""],["","Wind",true,"Builds 10 Signal on hit",""],["","Thunder",false,"30% critical chance",""],["","Thunder",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",true,"High priority · Raises Speed once per battle",""],["","Wind",true,"20% chance to paralyse · 10% crit","10% critical chance · 20% chance to paralyse"],["","Thunder",false,"Low priority · 15% critical chance",""]]],
["Knockturn","knockturn","Shadow / Warrior","attacker",{"name":"Bell Ringer","description":"Strike and gain 20 Signal.","clip":12,"damages":true},"I’d follow a precise body shot with Rising Uppercut. Its Attack boost makes the gamble on a wild finishing punch tempting.",[["spark","Knockturn dips under a guard and drives its glove into a body shot."],["crash","Knockturn brings an overhand punch down from the top of its leap."]],[["Shade Jab","Shadow",false,"Builds 20 Signal on hit",""],["","Shadow",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Shadow Pulse","Warrior",false,"25% chance to blind",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Shadow",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Warrior",false,"Builds 10 Signal on hit",""],["","Shadow",true,"20% critical chance",""],["","Shadow",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Attack once per battle",""],["","Warrior",false,"High priority",""],["","Warrior",false,"10% critical chance · 25% chance to blind",""],["","Shadow",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Rimebell","rimebell","Frost / Psychic","tank",{"name":"Psychic Bastion","description":"Restore 20% max HP and guard the next hit.","clip":12,"damages":false},"Mind Prism helps Rimebell take a hit while it winds up. I’d pay extra Signal to give that heavy bell a better chance to land.",[["wave","Rimebell tips its icy rim upwards to sound a clear high note."],["crash","Rimebell winds back on its swing and drops the full weight of its bell."]],[["Ice Claw","Frost",false,"Builds 20 Signal on hit",""],["","Frost",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Echo Chime","Psychic",false,"10% chance to freeze",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Frost",false,"Builds 30 Signal on hit",""],["","Psychic",true,"Builds 10 Signal on hit",""],["","Frost",true,"20% critical chance",""],["","Frost",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Defence once per battle",""],["","Psychic",false,"High priority",""],["","Psychic",false,"10% critical chance · 10% chance to freeze",""],["","Frost",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Frillure","frillure","Leaf / Toxic","disruptor",{"name":"Nectar Fang","description":"Strike and remove up to 30 enemy Signal.","clip":12,"damages":true},"Briar Snare drains enemy Signal. A cheap follow-up lets Frillure press the advantage and keep saving for Venom Bite.",[["spark","Frillure slips a hooked leaf out from under its open petals."],["rush","Frillure spits a seed through a fan of pollen."]],[["Leaf Slash","Leaf",false,"Builds 20 Signal on hit",""],["","Leaf",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Poison Pollen","Toxic",false,"25% chance to poison",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Leaf",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Toxic",false,"Builds 10 Signal on hit",""],["","Leaf",false,"30% critical chance",""],["","Leaf",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Drains up to 12 enemy Signal",""],["","Toxic",true,"High priority",""],["","Toxic",true,"10% critical chance · 25% chance to poison",""],["","Leaf",false,"Low priority · 15% critical chance",""]]],
["Wreckhelm","wreckhelm","Undead / Metal","support",{"name":"Harbour Guard","description":"Restore 20% max HP and guard the next hit.","clip":12,"damages":false},"I’d give this rescue diver a firmer opening hit and a reliable priority call for turns when Lifeline can wait.",[["spark","Wreckhelm plants a heavy boot and drives an open palm forward."],["rush","Wreckhelm thrusts a palm forward like a captain giving an order."]],[["Anchor Strike","Undead",false,"Builds 20 Signal on hit",""],["","Undead",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Phantom Pulse","Metal",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Undead",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Metal",false,"Builds 10 Signal on hit",""],["","Undead",true,"20% critical chance",""],["","Undead",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Metal",true,"High priority",""],["","Metal",true,"10% crit · 25% chance to break armour · Heals weakest ally up to 8% HP",""],["","Undead",false,"Low priority · 15% critical chance",""]]],
["Hypnook","hypnook","Shadow / Psychic","attacker",{"name":"Spiral Stare","description":"Strike and stop the immediate counterattack.","clip":12,"damages":true},"Echo Yawn builds towards Backecho. Blink Thief gives up some power for more chances to land a critical hit on a priority attack.",[["wave","Hypnook tips back its ears and lets out a long, sleepy howl."],["rush","Hypnook draws its head back and fixes both spiral eyes on its mark."]],[["Skip Strike","Shadow",false,"Builds 20 Signal on hit",""],["","Shadow",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Mind Burst","Psychic",false,"15% chance to cause sleep",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Shadow",false,"Builds 30 Signal on hit",""],["","Psychic",true,"Builds 15 Signal on hit","Builds 10 Signal on hit"],["","Shadow",true,"20% critical chance",""],["","Shadow",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Psychic",true,"High priority · 25% crit","High priority"],["","Psychic",true,"10% critical chance · 15% chance to cause sleep · Drains up to 12 enemy Signal",""],["","Shadow",false,"Low priority · 15% critical chance",""]]],
["Sicklecap","sicklecap","Frost / Toxic","attacker",{"name":"Switchback","description":"Strike and gain 20 Signal.","clip":12,"damages":true},"Crosscut already rewards critical hits. I’d carry that into the diving cut and give the opening jab an extra kick if it lands.",[["spark","Sicklecap springs out from under its brim with a wide swing of its claw."],["crash","Sicklecap dives with both icy sickles raised over its cap."]],[["Frost Carve","Frost",false,"Builds 20 Signal on hit",""],["","Frost",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Spore Burst","Toxic",false,"25% chance to poison",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Frost",true,"Builds 30 Signal on hit",""],["","Toxic",false,"Builds 10 Signal on hit",""],["","Frost",true,"20% critical chance",""],["","Frost",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Toxic",false,"High priority",""],["","Toxic",true,"10% critical chance · 25% chance to poison · Drains up to 12 enemy Signal",""],["","Frost",true,"Low priority · 35% crit","Low priority · 15% critical chance"]]],
["Phantarc","phantarc","Undead / Thunder","attacker",{"name":"Grave Dive","description":"Strike and gain 20 Signal.","clip":12,"damages":true},"Chain Lightning drains the foe’s Signal. I’d risk a miss with Live Wire when a hard priority hit could end the fight.",[["wave","Phantarc opens its wings as a spark leaps between its ribs."],["rush","Phantarc thrusts its glowing heart forward and recoils in midair."]],[["Wraith Lash","Undead",false,"Builds 20 Signal on hit",""],["","Undead",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Heartbolt","Thunder",false,"20% chance to paralyse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Undead",false,"Builds 30 Signal on hit",""],["","Thunder",true,"25% crit · Builds 10 Signal on hit","Builds 10 Signal on hit"],["","Undead",true,"20% critical chance",""],["","Undead",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",true,"High priority",""],["","Thunder",true,"10% critical chance · 20% chance to paralyse · Drains up to 12 enemy Signal",""],["","Undead",false,"Low priority · 15% critical chance",""]]],
["Spartant","spartant","Insect / Warrior","tank",{"name":"Shield Lock","description":"Restore 20% max HP and guard the next hit.","clip":12,"damages":false},"Breach Call can crack armour. I’d let Spartant spend a big reserve of Signal to drive both shields into that opening.",[["spark","Spartant marches forward and bumps the foe with its shield rim."],["crash","Spartant locks its shields together and vaults into a shield-first landing."]],[["Shield Bash","Insect",false,"Builds 20 Signal on hit",""],["","Insect",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Chitin Pulse","Warrior",false,"25% chance to break armour",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Insect",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Warrior",false,"Builds 10 Signal on hit",""],["","Insect",true,"20% critical chance",""],["","Insect",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Warrior",false,"High priority",""],["","Warrior",true,"10% critical chance · 25% chance to break armour · Drains up to 12 enemy Signal",""],["","Insect",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Ginkata","ginkata","Warrior / Leaf","support",{"name":"Healing Winds","description":"Restore up to 30% of each living squad member’s maximum HP.","clip":12,"damages":false},"Fan Flurry can help a hurt ally. Ginkgo Breeze saves up for it and Silk Draft gives the dancer a precise final flourish.",[["wave","Ginkata unfurls both leaf fans and scatters a handful of petals."],["rush","Ginkata flicks its second fan through the wake of the first."]],[["Fan Slash","Warrior",false,"Builds 20 Signal on hit",""],["","Warrior",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Razor Leaves","Leaf",false,"30% chance to root",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Warrior",false,"Builds 30 Signal on hit",""],["","Leaf",true,"Builds 15 Signal on hit","Builds 10 Signal on hit"],["","Warrior",true,"20% critical chance",""],["","Warrior",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Leaf",true,"High priority",""],["","Leaf",true,"10% critical chance · 30% chance to root · Heals the weakest ally by up to 8% HP",""],["","Warrior",false,"Low priority · 15% critical chance",""]]],
["Wickid","wickid","Insect / Shadow","disruptor",{"name":"False Beacon","description":"Strike and remove up to 30 enemy Signal.","clip":12,"damages":true},"Wickid loves a trick. I’d risk a wild lantern swing for extra power, especially if Shadow Snare has already blinded the foe.",[["wave","Wickid snaps its wings so hard its little lantern swings sideways."],["crash","Wickid climbs high and swings its lantern down in a steep arc."]],[["Hook Slash","Insect",false,"Builds 20 Signal on hit",""],["","Insect",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Lantern Flash","Shadow",false,"25% chance to blind",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Insect",false,"Builds 30 Signal on hit",""],["","Shadow",true,"Builds 10 Signal on hit",""],["","Insect",true,"20% critical chance",""],["","Insect",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Shadow",false,"High priority",""],["","Shadow",true,"10% critical chance · 25% chance to blind · Drains up to 12 enemy Signal",""],["","Insect",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Tundrum","tundrum","Frost / Warrior","tank",{"name":"Icebound Heart","description":"Restore 20% max HP and guard the next hit.","clip":12,"damages":false},"A steady beat makes it easier to build up to Glacier Roll. Double Time gives this tank a quick answer when Signal runs low.",[["wave","Tundrum taps the centre of its belly drum with one icy fist."],["rush","Tundrum drums a quick reply with alternating fists."]],[["Rime Knuckle","Frost",false,"Builds 20 Signal on hit",""],["","Frost",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["War Drum","Warrior",false,"10% chance to freeze",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Frost",false,"Builds 30 Signal on hit",""],["","Warrior",true,"Builds 10 Signal on hit",""],["","Frost",true,"20% critical chance",""],["","Frost",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Warrior",true,"High priority",""],["","Warrior",true,"10% critical chance · 10% chance to freeze · Raises Defence once per battle",""],["","Frost",false,"Low priority · 15% critical chance",""]]],
["Maplance","maplance","Insect / Leaf","attacker",{"name":"Snap Turn","description":"Strike and gain 20 Signal.","clip":12,"damages":true},"Slipstream sets up a stronger physical attack. I’d build Signal with precise thrusts and spend it on one big diving pass.",[["spark","Maplance levels out and jabs with the tip of a foreclaw."],["crash","Maplance banks sharply, trailing its long lance into a headlong dive."]],[["Needle Pass","Insect",false,"Builds 20 Signal on hit",""],["","Insect",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Maple Volley","Leaf",false,"30% chance to root",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Insect",true,"25% crit · Builds 30 Signal on hit","Builds 30 Signal on hit"],["","Leaf",false,"Builds 10 Signal on hit",""],["","Insect",true,"20% critical chance",""],["","Insect",true,"High priority · Raises Attack once per battle",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Leaf",false,"High priority",""],["","Leaf",false,"10% critical chance · 30% chance to root",""],["","Insect",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Galemur","galemur","Wind / Warrior","disruptor",{"name":"Vanishing Act","description":"Strike and remove up to 30 enemy Signal.","clip":12,"damages":true},"False Step gives Galemur a quick opener. I’d also offer a riskier lunge and a palm strike that can score more critical hits.",[["spark","Galemur throws its tail back for balance and lunges with a long jab."],["burst","Galemur pushes both palms forward with its striped tail held high."]],[["Gale Heel","Wind",false,"Builds 20 Signal on hit",""],["","Wind",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Echo Palm","Warrior",false,"25% chance to confuse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",true,"Builds 30 Signal on hit",""],["","Warrior",false,"Builds 10 Signal on hit",""],["","Wind",false,"30% critical chance",""],["","Wind",true,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Drains up to 12 enemy Signal",""],["","Warrior",false,"High priority",""],["","Warrior",true,"25% chance to confuse · 30% crit","10% critical chance · 25% chance to confuse"],["","Wind",false,"Low priority · 15% critical chance",""]]],
["Solotl","solotl","Pyro / Light","support",{"name":"Kindled Chorus","description":"Restore up to 30% of each living squad member’s maximum HP.","clip":12,"damages":false},"I’d let Solotl build towards Beacon Rush with a gentle paw tap. When the team is healthy, its accurate call offers a chance to burn.",[["spark","Solotl bounds forward with one warm paw outstretched."],["burst","Solotl raises its chest towards the sky and lets out a bright call."]],[["Cinder Tap","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Halo Flare","Light",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",true,"Builds 35 Signal on hit","Builds 30 Signal on hit"],["","Light",true,"Builds 15 Signal on hit",""],["","Pyro",false,"30% critical chance",""],["","Pyro",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",true,"High priority · Heals the weakest ally by up to 8% HP",""],["","Light",true,"25% chance to burn · 10% crit","10% critical chance · 25% chance to burn"],["","Pyro",false,"Low priority · 15% critical chance",""]]],
["Brontide","brontide","Aqua / Thunder","attacker",{"name":"Breaker Roll","description":"Strike and gain 20 Signal.","clip":12,"damages":true},"Surface Spark gives up a little Signal for power. When Crest Dash won’t finish the job, a broad landing helps the slower belly flop connect.",[["wave","Brontide skims the water and flicks a spark from its tail."],["crash","Brontide breaches high and lands flat on its belly in a sheet of spray."]],[["Wake Slice","Aqua",false,"Builds 20 Signal on hit",""],["","Aqua",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Volt Whistle","Thunder",false,"20% chance to paralyse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Aqua",false,"Builds 30 Signal on hit",""],["","Thunder",true,"Builds 5 Signal on hit","Builds 10 Signal on hit"],["","Aqua",false,"30% critical chance",""],["","Aqua",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",true,"High priority",""],["","Thunder",true,"10% critical chance · 20% chance to paralyse · Drains up to 12 enemy Signal",""],["","Aqua",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Spirlock","spirlock","Metal / Psychic","tank",{"name":"Vault Seal","description":"Restore 20% max HP and guard the next hit.","clip":12,"damages":false},"Recall Pulse raises Defence at a steep cost. A cheaper roll gives Spirlock a way to hit hard while keeping some Signal in reserve.",[["wave","Spirlock tilts an antenna towards the faint click of its dial."],["crash","Spirlock ducks into its shell and rolls straight through on the rim."]],[["Bolt Ram","Metal",false,"Builds 20 Signal on hit",""],["","Metal",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Mind Tumbler","Psychic",false,"25% chance to confuse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Metal",false,"Builds 30 Signal on hit",""],["","Psychic",true,"Builds 10 Signal on hit",""],["","Metal",false,"30% critical chance",""],["","Metal",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence",""],["","Psychic",false,"High priority",""],["","Psychic",true,"10% critical chance · 25% chance to confuse · Raises Defence once per battle",""],["","Metal",true,"Low priority · 15% crit","Low priority · 15% critical chance"]]],
["Skirmusk","skirmusk","Warrior / Toxic","disruptor",{"name":"Parting Shot","description":"Strike and remove up to 30 enemy Signal.","clip":12,"damages":true},"Southpaw Switch favours damage. After Heel Hook drains the foe’s Signal, I’d pay extra for a more accurate shot at poisoning them.",[["spark","Skirmusk swaps its lead paw mid-stride and jabs with a grin."],["burst","Skirmusk bristles and lashes its tail through a cloud of spray."]],[["Paw Clout","Warrior",false,"Builds 20 Signal on hit",""],["","Warrior",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Musk Spray","Toxic",false,"25% chance to poison",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Warrior",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Toxic",false,"Builds 10 Signal on hit",""],["","Warrior",false,"30% critical chance",""],["","Warrior",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Toxic",true,"High priority · Drains up to 12 enemy Signal",""],["","Toxic",true,"25% chance to poison · 10% crit","10% critical chance · 25% chance to poison"],["","Warrior",false,"Low priority · 15% critical chance",""]]],
["Orcaldera","orcaldera","Pyro / Aqua","attacker",{"name":"Pressure Roll","description":"Strike and gain 20 Signal.","clip":12,"damages":true},"A firm fin slap builds just enough Signal for Faultline Bite. I’d spend extra on a priority jet when Trenchfall feels too slow.",[["spark","Orcaldera lifts a hot fin out of the water and slaps it down."],["rush","Orcaldera arches its back and fires a jet of steaming water."]],[["Furnace Fang","Pyro",false,"Builds 20 Signal on hit",""],["","Pyro",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Scalding Jet","Aqua",false,"25% chance to burn",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Pyro",true,"Builds 25 Signal on hit","Builds 30 Signal on hit"],["","Aqua",false,"Builds 10 Signal on hit",""],["","Pyro",false,"30% critical chance",""],["","Pyro",false,"High priority",""],["","Neutral",true,"Ignores 35% of Defence · Raises Attack once per battle",""],["","Aqua",true,"High priority",""],["","Aqua",false,"10% critical chance · 25% chance to burn",""],["","Pyro",true,"Low priority · 15% critical chance",""]]],
["Pangavolt","pangavolt","Earth / Thunder","tank",{"name":"Plate Reset","description":"Restore 20% max HP and guard the next hit.","clip":12,"damages":false},"Dynamo Tap builds Signal with a physical hit. I’d give Pangavolt an energy option to help pay for a powerful discharge.",[["wave","Pangavolt sinks low as a charge runs down the scales of its tail."],["burst","Pangavolt raises its plates and releases a charge that rocks it backwards."]],[["Quarry Claw","Earth",false,"Builds 20 Signal on hit",""],["","Earth",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Arc Lash","Thunder",false,"20% chance to paralyse",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Earth",true,"Builds 35 Signal on hit",""],["","Thunder",true,"Builds 15 Signal on hit","Builds 10 Signal on hit"],["","Earth",false,"30% critical chance",""],["","Earth",false,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Thunder",true,"High priority · Raises Defence once per battle",""],["","Thunder",true,"20% chance to paralyse · 10% crit","10% critical chance · 20% chance to paralyse"],["","Earth",false,"Low priority · 15% critical chance",""]]],
["Aureign","mythaureign","Light / Wind","support",{"name":"First Light","description":"Strike and gain 20 Signal.","clip":12,"damages":true},"Aureign has a team to look after. A cheaper attempt to blind a foe leaves more Signal for Sky Relay’s rescue flight.",[["wave","Aureign sweeps its horn low as light gathers around its mane."],["burst","Aureign raises its horn above its crest and casts a sweep of light."]],[["Crown Strike","Light",false,"Builds 20 Signal on hit",""],["","Light",false,"Low priority · 12% critical chance · Builds 10 Signal on hit",""],["Sunstream","Wind",false,"25% chance to blind",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Light",false,"Builds 30 Signal on hit",""],["","Wind",true,"Builds 10 Signal on hit",""],["","Light",false,"30% critical chance",""],["","Light",true,"High priority",""],["","Neutral",false,"Ignores 35% of Defence",""],["","Wind",true,"High priority · Heals the weakest ally by up to 8% HP",""],["","Wind",true,"25% chance to blind · 10% crit","10% critical chance · 25% chance to blind"],["","Light",false,"Low priority · 15% critical chance",""]]]
];
const slots={physical:1,slam:4,energy:2,breaker:5,spark:6,wave:7,cleave:8,dash:9,breach:10,rush:11,burst:13,crash:14};
function buildRoster(api){
 return catalogue.map(([name,family,type,role,ability,reason,entries,notes])=>{
  const subject={name,familyId:family};
  const definitions=legacy=>Object.keys(slots).map((id,index)=>{
   const [baseTitle,element,specialty,hint,previous]=notes[index];
   const rule=(legacy?api.original:api.definition)(subject,id);
   const text=entries.find(x=>x[0]===id)?.[1];
   return {id,...rule,name:baseTitle||rule.name,element,clip:slots[id],hint:legacy&&previous||hint,
     specialty:specialty&&!(legacy&&text),flavour:text};
  });
  const moves=definitions(false);
  return {name,family,type,role,ability,reason,moves,original:{moves:definitions(true)},entries:entries.map(([id])=>moves.find(m=>m.id===id))};
 });
}
// Frozen offline study of the released moves, two forms at unlock and again at level 100.
const report={"overall":{"pairs":327168,"base":64.73,"after":64.98,"avg":0.25,"max":7.22,"alerts":2,"higher":7426,"lower":6611},"ranked":[{"species":"Astralume","idx":35,"pos":0,"id":"spark","move":"Moonlit Brush","scenario":"unlock","lv":5,"signal":20,"form":false,"count":568,"before":331,"after":372,"pickedOld":1787,"pickedNew":1845,"benefit":72,"loss":31,"delta":7.21830985915493},{"species":"Wreckhelm","idx":55,"pos":1,"id":"rush","move":"All Hands","scenario":"charged","lv":100,"signal":80,"form":true,"count":568,"before":389,"after":419,"pickedOld":1090,"pickedNew":1099,"benefit":51,"loss":21,"delta":5.28169014084507},{"species":"Nebuloom","idx":34,"pos":0,"id":"spark","move":"Orbit Paw","scenario":"unlock","lv":5,"signal":20,"form":false,"count":568,"before":401,"after":374,"pickedOld":1884,"pickedNew":1920,"benefit":7,"loss":34,"delta":-4.753521126760563},{"species":"Glacierfang","idx":16,"pos":1,"id":"rush","move":"Moonless Hunt","scenario":"unlock","lv":40,"signal":20,"form":false,"count":568,"before":355,"after":381,"pickedOld":1184,"pickedNew":575,"benefit":45,"loss":19,"delta":4.577464788732394},{"species":"Gustrel","idx":22,"pos":0,"id":"spark","move":"Kite Tap","scenario":"unlock","lv":5,"signal":20,"form":false,"count":568,"before":338,"after":364,"pickedOld":1782,"pickedNew":1771,"benefit":51,"loss":25,"delta":4.577464788732394},{"species":"Astralume","idx":35,"pos":0,"id":"spark","move":"Moonlit Brush","scenario":"unlock","lv":5,"signal":20,"form":true,"count":568,"before":396,"after":422,"pickedOld":1784,"pickedNew":1825,"benefit":41,"loss":15,"delta":4.577464788732394}],"followup":[{"idx":2,"pos":1,"move":"Lava Salvo","species":"Infernodrake","rows":[{"scenario":"unlock","lv":40,"signal":20,"form":false,"count":2272,"before":1237,"after":1222,"pickedOld":4101,"pickedNew":4107,"benefit":7,"loss":22,"delta":-0.6602112676056338},{"scenario":"unlock","lv":40,"signal":20,"form":true,"count":2272,"before":1441,"after":1436,"pickedOld":4179,"pickedNew":4183,"benefit":19,"loss":24,"delta":-0.22007042253521128},{"scenario":"charged","lv":100,"signal":80,"form":false,"count":2272,"before":1249,"after":1243,"pickedOld":3495,"pickedNew":3497,"benefit":12,"loss":18,"delta":-0.2640845070422535},{"scenario":"charged","lv":100,"signal":80,"form":true,"count":2272,"before":1409,"after":1413,"pickedOld":3573,"pickedNew":3589,"benefit":18,"loss":14,"delta":0.176056338028169}],"top":{"scenario":"unlock","lv":40,"signal":20,"form":false,"count":2272,"before":1237,"after":1222,"pickedOld":4101,"pickedNew":4107,"benefit":7,"loss":22,"delta":-0.6602112676056338}},{"idx":35,"pos":0,"move":"Moonlit Brush","species":"Astralume","rows":[{"scenario":"unlock","lv":5,"signal":20,"form":false,"count":2272,"before":1386,"after":1460,"pickedOld":7256,"pickedNew":7478,"benefit":219,"loss":145,"delta":3.257042253521127},{"scenario":"unlock","lv":5,"signal":20,"form":true,"count":2272,"before":1585,"after":1646,"pickedOld":7219,"pickedNew":7378,"benefit":141,"loss":80,"delta":2.6848591549295775},{"scenario":"charged","lv":100,"signal":80,"form":false,"count":2272,"before":1571,"after":1563,"pickedOld":5062,"pickedNew":5085,"benefit":135,"loss":143,"delta":-0.352112676056338},{"scenario":"charged","lv":100,"signal":80,"form":true,"count":2272,"before":1707,"after":1701,"pickedOld":5052,"pickedNew":5090,"benefit":100,"loss":106,"delta":-0.2640845070422535}],"top":{"scenario":"unlock","lv":5,"signal":20,"form":false,"count":2272,"before":1386,"after":1460,"pickedOld":7256,"pickedNew":7478,"benefit":219,"loss":145,"delta":3.257042253521127}},{"idx":55,"pos":1,"move":"All Hands","species":"Wreckhelm","rows":[{"scenario":"unlock","lv":40,"signal":20,"form":false,"count":2272,"before":1539,"after":1560,"pickedOld":5223,"pickedNew":5208,"benefit":181,"loss":160,"delta":0.9242957746478874},{"scenario":"unlock","lv":40,"signal":20,"form":true,"count":2272,"before":1748,"after":1761,"pickedOld":5170,"pickedNew":5121,"benefit":92,"loss":79,"delta":0.5721830985915493},{"scenario":"charged","lv":100,"signal":80,"form":false,"count":2272,"before":1439,"after":1477,"pickedOld":4404,"pickedNew":4414,"benefit":169,"loss":131,"delta":1.6725352112676057},{"scenario":"charged","lv":100,"signal":80,"form":true,"count":2272,"before":1612,"after":1645,"pickedOld":4373,"pickedNew":4364,"benefit":144,"loss":111,"delta":1.4524647887323943}],"top":{"scenario":"charged","lv":100,"signal":80,"form":false,"count":2272,"before":1439,"after":1477,"pickedOld":4404,"pickedNew":4414,"benefit":169,"loss":131,"delta":1.6725352112676057}}]};
const samples=[[[[367,372,1356,1345],[398,399,1351,1346],[302,292,1124,1130],[350,351,1134,1140]],[[365,365,4,4],[401,401,6,6],[339,334,569,569],[387,385,569,569]]],[[[327,334,1285,1274],[366,362,1294,1281],[339,354,1121,1116],[371,393,1122,1110]],[[333,333,125,125],[365,365,126,126],[355,345,672,673],[377,382,670,672]]],[[[341,337,1363,1373],[385,378,1379,1388],[312,315,1133,1149],[349,349,1147,1159]],[[294,292,1017,1016],[343,341,1041,1041],[308,308,879,880],[352,349,906,908]]],[[[338,356,2183,2224],[407,412,2188,2232],[345,341,1484,1489],[391,392,1488,1491]],[[367,356,1358,1367],[422,409,1343,1366],[345,336,1190,1186],[400,400,1209,1208]]],[[[347,343,1939,1943],[399,387,1946,1945],[343,349,1381,1370],[384,384,1378,1371]],[[378,378,15,15],[408,408,15,15],[354,360,569,569],[392,398,569,569]]],[[[289,300,2062,2040],[332,347,2083,2079],[330,323,1480,1475],[369,371,1487,1480]],[[353,355,338,208],[388,390,340,218],[347,348,717,699],[379,375,731,711]]],[[[277,264,1305,1291],[349,343,1316,1322],[314,305,1081,1082],[365,359,1086,1098]],[[364,364,7,7],[397,397,6,6],[328,328,568,568],[367,370,568,568]]],[[[287,291,1258,1275],[316,315,1282,1279],[306,304,1036,1049],[332,329,1038,1045]],[[328,329,107,118],[349,350,108,121],[334,329,652,677],[357,349,649,677]]],[[[286,291,1244,1239],[319,322,1260,1254],[289,302,1103,1099],[319,334,1093,1099]],[[330,334,17,0],[356,367,25,0],[315,308,570,588],[331,325,571,590]]],[[[290,289,1824,1869],[377,375,1823,1879],[336,332,1261,1264],[400,398,1277,1279]],[[381,381,0,0],[429,429,0,0],[361,358,570,570],[412,411,571,571]]],[[[327,332,1664,1652],[376,384,1640,1628],[359,373,1241,1226],[402,407,1257,1237]],[[328,345,1175,549],[376,381,1193,549],[357,362,981,616],[388,406,984,617]]],[[[324,314,2060,2154],[375,381,2063,2155],[331,327,1405,1410],[376,378,1403,1412]],[[335,330,1271,1262],[368,363,1299,1285],[338,326,1132,1122],[367,360,1136,1140]]],[[[240,247,1498,1496],[312,323,1548,1539],[283,282,1216,1213],[339,343,1233,1232]],[[357,372,56,0],[399,409,60,0],[340,341,583,689],[388,386,580,687]]],[[[307,316,1503,1500],[386,390,1520,1512],[287,301,1191,1181],[353,361,1192,1184]],[[333,335,119,118],[384,384,119,120],[319,326,659,660],[366,364,660,659]]],[[[334,332,1637,1640],[409,410,1612,1609],[341,339,1254,1257],[394,395,1263,1257]],[[326,316,1060,1066],[378,373,1063,1069],[276,268,926,924],[349,343,927,927]]],[[[291,301,1872,1913],[382,393,1897,1923],[364,376,1390,1386],[416,409,1397,1384]],[[413,413,32,143],[435,435,40,153],[369,373,599,709],[418,420,607,704]]],[[[321,338,1699,1690],[381,386,1703,1691],[376,371,1302,1296],[419,421,1293,1294]],[[355,381,1184,575],[392,417,1184,579],[358,364,1049,638],[387,395,1055,643]]],[[[325,324,1836,1852],[364,370,1835,1847],[363,350,1296,1317],[394,382,1308,1318]],[[310,325,1215,1199],[335,347,1222,1208],[319,339,1054,1059],[367,358,1075,1058]]],[[[358,355,2301,2307],[399,398,2319,2321],[392,390,1600,1606],[424,426,1608,1610]],[[413,413,124,124],[439,439,123,123],[410,409,632,632],[434,435,633,633]]],[[[383,373,2156,2164],[414,411,2183,2166],[398,402,1485,1492],[438,440,1484,1487]],[[427,427,153,146],[434,435,159,150],[411,410,737,727],[434,432,738,729]]],[[[283,279,2320,2315],[342,334,2349,2358],[365,363,1677,1684],[411,413,1656,1667]],[[316,326,1625,1648],[367,364,1630,1627],[350,351,1403,1404],[382,386,1414,1397]]],[[[338,328,1847,1851],[402,396,1831,1833],[379,379,1295,1296],[413,412,1297,1296]],[[425,425,8,8],[447,447,9,9],[414,406,576,576],[437,430,577,577]]],[[[338,364,1782,1771],[410,422,1782,1759],[386,387,1255,1256],[414,414,1260,1260]],[[425,425,0,0],[440,440,0,0],[391,388,568,568],[423,428,568,568]]],[[[312,307,1472,1499],[339,338,1478,1506],[326,334,1169,1182],[360,362,1183,1194]],[[345,345,55,55],[362,362,48,48],[331,333,582,584],[360,365,585,587]]],[[[403,421,1841,1813],[432,444,1850,1796],[395,396,1276,1275],[426,426,1275,1269]],[[398,398,0,0],[431,431,0,0],[383,390,568,568],[423,423,568,568]]],[[[411,418,1469,1441],[443,441,1449,1431],[441,445,1177,1175],[463,467,1162,1154]],[[400,400,5,5],[436,436,7,7],[371,369,568,568],[416,416,568,568]]],[[[349,342,1835,1838],[410,410,1818,1830],[390,391,1238,1240],[440,442,1240,1245]],[[329,313,1184,1198],[396,388,1179,1199],[383,380,1045,1033],[426,424,1038,1030]]],[[[359,351,1802,1824],[424,420,1799,1824],[371,361,1355,1372],[410,414,1347,1376]],[[412,418,114,27],[456,460,117,29],[361,363,624,764],[417,414,626,770]]],[[[253,269,1677,1658],[342,349,1686,1689],[330,323,1302,1347],[375,375,1318,1367]],[[387,392,221,217],[442,442,228,222],[350,351,764,763],[392,399,770,769]]],[[[290,288,1666,1638],[331,333,1697,1660],[302,311,1270,1265],[326,338,1285,1277]],[[317,314,1167,1169],[342,341,1178,1180],[286,288,943,947],[313,310,960,964]]],[[[305,306,1400,1402],[345,346,1414,1409],[317,321,1120,1122],[363,363,1119,1120]],[[360,360,0,0],[392,392,0,0],[345,350,568,568],[371,377,568,568]]],[[[357,351,1340,1361],[393,389,1346,1377],[345,346,1119,1126],[381,377,1118,1119]],[[349,349,0,0],[385,385,0,0],[319,313,568,568],[364,365,568,568]]],[[[328,346,1347,1372],[374,376,1361,1373],[309,308,1108,1108],[349,348,1122,1125]],[[278,282,1013,1010],[315,315,1021,1028],[296,298,830,830],[332,329,837,849]]],[[[415,430,1576,1563],[459,461,1554,1532],[452,455,1193,1196],[475,479,1198,1180]],[[418,418,0,0],[451,451,0,0],[378,371,568,568],[418,419,568,568]]],[[[401,374,1884,1920],[450,439,1882,1925],[413,410,1246,1233],[453,455,1244,1230]],[[323,330,1139,1141],[398,405,1127,1135],[416,431,1069,1071],[443,449,1058,1048]]],[[[331,372,1787,1845],[396,422,1784,1825],[388,393,1253,1247],[427,421,1266,1269]],[[339,364,1201,617],[389,414,1196,605],[395,400,1056,640],[420,424,1048,644]]],[[[350,357,1647,1617],[389,390,1659,1633],[354,353,1300,1294],[393,391,1310,1303]],[[397,397,42,2],[423,424,41,2],[396,397,580,693],[417,411,585,699]]],[[[361,344,1886,1909],[397,387,1900,1926],[354,353,1367,1361],[387,389,1377,1374]],[[396,397,22,23],[415,415,30,31],[355,361,597,597],[391,398,603,602]]],[[[333,349,1771,1773],[382,391,1771,1755],[349,345,1315,1341],[393,388,1327,1357]],[[357,353,1249,1252],[392,392,1266,1267],[343,333,1095,1068],[378,376,1106,1090]]],[[[350,334,1589,1591],[405,395,1600,1610],[372,373,1183,1178],[407,414,1178,1175]],[[383,383,0,0],[416,416,0,0],[360,355,568,568],[406,405,568,568]]],[[[389,407,1384,1367],[421,434,1379,1359],[416,418,1122,1122],[435,430,1103,1102]],[[385,386,28,33],[412,412,27,29],[345,343,570,571],[392,386,571,572]]],[[[350,340,1485,1492],[410,404,1494,1507],[391,383,1215,1225],[438,433,1214,1215]],[[388,388,53,53],[425,425,49,48],[392,392,608,606],[432,436,608,605]]],[[[313,312,1407,1406],[355,360,1442,1441],[326,331,1173,1170],[388,390,1168,1164]],[[362,362,79,79],[406,406,82,82],[342,339,585,585],[383,378,587,587]]],[[[302,317,1506,1534],[382,394,1538,1553],[303,309,1176,1188],[354,365,1170,1193]],[[351,352,159,159],[397,399,167,167],[302,306,709,708],[342,343,721,722]]],[[[286,293,1478,1463],[319,326,1481,1465],[259,258,1206,1199],[309,315,1231,1224]],[[259,259,1048,1049],[293,299,1058,1055],[245,246,834,830],[280,283,870,864]]],[[[371,396,1935,1920],[426,433,1936,1910],[386,386,1262,1258],[434,435,1266,1263]],[[398,398,0,0],[438,438,0,0],[398,398,568,568],[432,433,568,568]]],[[[408,416,1731,1729],[449,447,1715,1698],[417,411,1234,1229],[451,449,1247,1241]],[[399,399,0,0],[436,436,0,0],[357,358,568,568],[412,413,568,568]]],[[[321,317,1933,1941],[378,360,1938,1942],[344,340,1308,1297],[375,375,1315,1311]],[[326,318,1222,1239],[369,360,1242,1257],[338,329,1077,1071],[373,372,1099,1089]]],[[[293,307,1378,1370],[333,338,1382,1362],[286,294,1183,1180],[326,326,1188,1183]],[[314,315,260,259],[343,344,267,267],[285,286,745,744],[322,325,747,745]]],[[[360,384,1830,1857],[406,422,1834,1840],[401,401,1276,1276],[429,426,1279,1278]],[[408,408,15,15],[433,433,20,20],[393,393,582,584],[422,422,585,587]]],[[[329,331,2614,2680],[362,371,2605,2669],[353,352,1693,1704],[394,389,1703,1728]],[[326,329,1725,1617],[381,386,1751,1640],[359,349,1479,1484],[398,397,1491,1499]]],[[[307,301,1240,1229],[331,329,1250,1239],[297,300,1084,1061],[332,324,1085,1068]],[[334,336,128,127],[358,360,137,136],[328,338,670,666],[351,359,674,670]]],[[[260,267,1544,1538],[329,341,1593,1584],[305,297,1194,1189],[371,369,1205,1199]],[[330,329,46,46],[390,390,54,54],[346,337,574,574],[385,376,572,572]]],[[[369,383,2064,2076],[418,406,2040,2077],[406,408,1424,1436],[442,438,1425,1420]],[[409,408,11,2],[438,436,14,5],[396,398,580,609],[432,431,581,608]]],[[[325,324,1595,1611],[375,372,1585,1601],[324,330,1177,1167],[369,368,1192,1190]],[[252,256,1114,1106],[320,323,1110,1110],[299,294,902,919],[357,356,932,939]]],[[[390,390,2017,2037],[432,434,2002,2004],[388,383,1323,1332],[432,437,1320,1314]],[[376,384,1287,1271],[422,442,1288,1254],[355,376,1089,1105],[389,419,1090,1099]]],[[[358,362,1390,1414],[408,413,1399,1414],[416,409,1161,1164],[447,435,1146,1152]],[[298,291,983,979],[359,353,973,984],[360,360,930,930],[399,395,927,928]]],[[[296,282,1293,1304],[348,338,1320,1326],[293,272,1063,1050],[333,330,1057,1061]],[[307,307,44,44],[354,354,43,43],[304,307,572,572],[334,339,572,572]]],[[[350,349,1209,1211],[384,385,1205,1207],[372,369,1032,1034],[389,389,1032,1029]],[[328,329,934,931],[362,359,937,936],[339,333,788,797],[366,366,798,810]]],[[[333,332,2112,2105],[394,392,2075,2086],[360,370,1460,1464],[406,418,1467,1473]],[[418,417,66,3],[453,453,59,3],[394,388,591,710],[424,426,592,705]]],[[[317,320,1588,1586],[352,360,1597,1592],[309,309,1150,1155],[344,344,1180,1190]],[[312,311,1054,1056],[344,346,1068,1060],[309,314,931,929],[337,337,948,931]]],[[[355,341,1463,1484],[395,391,1458,1489],[379,373,1199,1197],[408,406,1190,1193]],[[359,360,25,25],[404,403,32,32],[360,361,573,572],[399,400,572,570]]],[[[285,295,2072,2056],[355,352,2074,2069],[356,347,1516,1494],[392,392,1500,1486]],[[326,316,1396,1399],[384,374,1374,1383],[341,335,1201,1212],[384,385,1192,1181]]],[[[288,290,1309,1309],[325,326,1296,1303],[299,300,1059,1051],[335,333,1048,1048]],[[328,331,29,0],[358,366,31,0],[335,334,570,610],[372,365,571,612]]],[[[306,305,1586,1622],[375,373,1619,1634],[338,354,1205,1204],[402,407,1208,1208]],[[387,388,167,170],[424,423,158,160],[374,375,677,675],[417,413,683,684]]],[[[353,367,1873,1923],[391,401,1866,1914],[359,357,1260,1262],[408,408,1276,1273]],[[353,352,42,42],[396,396,47,45],[387,387,600,601],[409,420,600,601]]],[[[313,327,1305,1278],[359,372,1331,1301],[382,388,1081,1094],[423,429,1082,1098]],[[355,357,19,19],[391,392,18,18],[328,335,568,568],[386,392,569,569]]],[[[354,372,2158,2126],[417,433,2159,2131],[424,429,1585,1543],[452,467,1554,1529]],[[434,438,47,114],[471,472,48,116],[432,432,586,663],[464,463,585,656]]],[[[314,322,1404,1390],[360,357,1437,1412],[321,326,1160,1154],[373,382,1165,1160]],[[342,342,189,189],[380,380,190,190],[329,340,690,693],[360,367,698,699]]],[[[310,311,1347,1337],[348,351,1364,1355],[287,286,1087,1076],[317,316,1098,1094]],[[292,296,986,520],[319,333,989,515],[250,265,796,606],[283,285,814,603]]],[[[328,344,1902,1891],[365,373,1926,1894],[355,353,1305,1356],[383,377,1312,1368]],[[362,362,137,136],[392,393,142,142],[364,366,659,658],[389,389,660,657]]],[[[371,377,1726,1730],[411,412,1710,1722],[391,399,1278,1300],[419,430,1288,1304]],[[396,393,23,148],[420,420,23,149],[405,403,578,602],[433,437,581,603]]]];
const template=`<div id="wrap">
<header><img src="artwork/scanborn-wordmark.webp" alt="Scanborn"><b>Move studio</b><span id="status"></span><button id="help" aria-label="Move Studio help">?</button><button id="exit" aria-label="Close Move Studio">×</button></header>
<main><section id="monster">
<div id="arena"><canvas id="screen" aria-label="Move animation"></canvas>
<button id="choose" aria-label="Choose a monster"></button><button id="form"></button>
<div id="busy" role="status">Loading monsters…</div>
<div id="vitals"></div><div id="transport"><button id="replay"></button><button id="slow" aria-label="Playback speed">1×</button></div></div>
<div id="identity"><button id="copy"></button><span id="species"></span><button id="level"></button></div>
<div id="info"></div>
</section>
<section id="manager" aria-label="Manage moves">
<nav><button data-go="review">Review</button><button data-go="moves">Moves <i id="badge"></i></button><button data-go="styles">Suggestions</button><button data-go="presets">Presets</button></nav>
<div id="content"></div>
</section></main>
<footer><span id="footerNote"></span></footer>
</div><dialog id="sheet" aria-labelledby="modalTitle"><div class="modalHead"><h2 id="modalTitle"></h2><button id="close" aria-label="Close">×</button></div><div id="body"></div></dialog>
<div role="status" id="announce" class="sr"></div>
`;
async function open(api){
 if(document.querySelector('dialog.sbStudio'))return;
 const host=document.createElement('dialog');
 host.className='sbStudio';
 host.setAttribute('aria-label','Move Studio');
 const mount=document.createElement('div');
 const root=mount.attachShadow({mode:'open'});
 const shell=document.createElement('div');shell.className='sbStudio';
 shell.innerHTML=template;
 host.append(mount);document.body.append(host);
 const $=id=>root.getElementById(id);
 const roster=buildRoster(api),original=roster.map(r=>r.original);
 const liveIndex=roster.findIndex(r=>r.name===api.monster.name);
 const css=file=>new Promise((resolve,reject)=>{
   const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href=file+'?v=20270102-studio1';
   sheet.onload=resolve;sheet.onerror=reject;root.append(sheet)
 });
 try{await css('move-studio.css')}catch(e){host.remove();throw e}
 if(liveIndex<0||!api.available()||!api.button.isConnected){host.remove();return}
 root.append(shell);
 const panel=$('content'),dlg=$('sheet'),modal=$('body'),canvas=$('screen');
 const byDefault=liveIndex,names=['Balanced','Aggressive','Tactical','Signal'],styles=['balanced','aggressive','tactical','signal'];
const paths={
 play:'M6 4l13 8-13 8Z',chev:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',up:'M6 12l6-6 6 6m-12 7 6-6 6 6',swap:'M3 7h17l-4-4M21 17H4l4 4',
 star:'M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10C9 11 11 9 12 2Z',
 mark:'M3 13l5 5L21 5',back:'M20 12H4m7-7-7 7 7 7',lock:'M6 10h12v11H6ZM8 10V7a4 4 0 018 0v3',
 mid:'M12 2l8 4v6c0 5-5 8-8 10-3-2-8-5-8-10V6Z',ring:'M12 2a10 10 0 100 20 10 10 0 000-20M12 9a3 3 0 100 6 3 3 0 000-6',
 bolt:'M13 2 3 14h8l-1 8 11-13h-9Z',reset:'M5 5v6h6M5 10a8 8 0 118 10',close:'M6 6l12 12M18 6 6 18'
};
const ico=key=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(key==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';

 let index=liveIndex,group=0,owner,s,mon,mode,pick,slot,style=0,proposed,undo=null,notice='',chosenPreset=-1,tab=0,foeIndex=0;
 let live=true,disposed=false,duelActive=false,frameId,cleanup,drillStyles,playStep;
 const states=new Map(),member=api.monster;
 const owned={...Moves.at(roster[index],member.level),...api.read(),pending:api.pending(),form:+(member.radiant===true)};
 owned.pending=owned.pending.filter(id=>!owned.kit.includes(id));

 const label=()=>live?'':'· Practice';
 function openRecord(i,form,real=false){
   index=i;live=real;mon=roster[i];owner=2*i+form;
   if(!real&&!states.has(owner))states.set(owner,{...Moves.at(mon,100),form});
   s=live?owned:states.get(owner);undo=null;notice='';chosenPreset=-1;
   foeIndex=i===0?3:0;
 }
 const cap=x=>x[0].toUpperCase()+x.slice(1),get=id=>id==='ability'?{...mon.ability,id,level:50}:mon.moves.find(m=>m.id===id);
 const cost=m=>m.gain?'+'+m.gain:'−'+m.cost,part=m=>m.element+' '+(m.pierce?'piercing':m.energy?'energy':'physical'),sig=m=>cost(m)+' Signal';
 const announce=t=>$('announce').textContent=t,reduce=api.reduce();
 function stopStep(){
   if(playStep){playStep.resolve();playStep=null}
 }
 function shutdown(){
   if(disposed)return;
   disposed=true;cancelAnimationFrame(frameId);loading++;
   stopStep();cleanup?.();host.remove();
   if(api.button.isConnected)api.button.focus({preventScroll:true})
 }
 host.addEventListener('close',e=>{if(e.target===host)shutdown()});
 $('exit').onclick=()=>host.close();
 host.addEventListener('cancel',e=>{if(dlg.open){e.preventDefault();dlg.close()}});
let rig,enemy,loading=0,clip,elapsed=0,moving=false,last=0,rate=1,painted=false;
function play(id,auto=false){
 clip=typeof id==='object'?id:get(id);moving=!auto||!reduce;elapsed=0;last=0;painted=false;
 $('replay').innerHTML=ico('play')+'<span>'+clip.name+'</span>';$('replay').setAttribute('aria-label','Replay '+clip.name);
 if(!auto){host.scrollTo({top:0,behavior:'instant'});announce('Playing '+clip.name)}
}

 async function loadArt(other=roster[foeIndex].name){
  const ticket=++loading;
  const who=mon.name,form=s.form;
  stopStep();rig=enemy=null;canvas.style.visibility='hidden';
  $('busy').hidden=false;$('busy').textContent='Loading '+who+'…';
  try{
   const [r,o]=await Promise.all([Art.load(who,form),Art.load(other,0)]);
   if(ticket!==loading)return;
   rig=r;enemy=o;elapsed=0;last=0;painted=false;$('busy').hidden=true;
  }catch{
   if(ticket===loading)$('busy').textContent='Artwork offline. Moves still work.';
  }
 }
 function animateAction(action){
   if(reduce||!rig||disposed||!duelActive||document.hidden)return;
   stopStep();last=0;host.scrollTo(0,0);
   return new Promise(resolve=>{playStep={...action,elapsed:0,resolve}})
 }
 function paintDuel(dt){
   const a=playStep;
   if(!a){Art.draw(canvas,rig,0,reduce?0:elapsed%rig.moves[0].ms,enemy,0,reduce?0:elapsed);return}
   a.elapsed+=dt;
   const who=a.enemy?enemy:rig,other=a.enemy?rig:enemy,m=who.moves[a.clip];
   if(!m){stopStep();return}
   const t=Math.min(m.ms-1,a.elapsed*1.9+Math.max(0,m.pre-90)),hit=a.hit&&t>=m.impact;
   const j=hit?17:0,u=hit?Math.min(other.moves[17].ms-1,other.moves[17].impact+t-m.impact):t%other.moves[0].ms;
   if(a.enemy)Art.draw(canvas,rig,j,u,enemy,a.clip,t,true);else Art.draw(canvas,rig,a.clip,t,enemy,j,u);
   if(t>=m.ms-1)stopStep();
 }
let lastWidth=0;
function paint(now){
 if(disposed)return;
 frameId=requestAnimationFrame(paint);
 if(!host.isConnected){shutdown();return}
 if(document.hidden||dlg.open||!rig||!clip){last=0;return}
 if(reduce&&!moving&&painted&&!duelActive&&canvas.clientWidth===lastWidth)return;
 lastWidth=canvas.clientWidth;
 if(last&&now-last<32)return;
 const dt=last?Math.min(110,now-last):0;last=now;elapsed+=dt*rate;
 if(duelActive){paintDuel(dt);canvas.style.visibility='visible';return}
 const m=rig.moves[clip.clip];
 if(moving&&elapsed>=m.ms){elapsed=0;moving=false}
 const t=moving?elapsed:reduce?0:elapsed%rig.moves[0].ms;
 const hit=moving&&clip.damages!==false&&t>=m.impact&&t<m.impact+490;
 Art.draw(canvas,rig,moving?clip.clip:0,t,enemy,hit?17:0,hit?enemy.moves[17].impact+t-m.impact:t);canvas.style.visibility='visible';painted=true
}
$('slow').onclick=()=>{rate=rate===1?.5:1;$('slow').textContent=rate+'×';play(clip)};
$('replay').onclick=()=>play(clip);
function modalOpen(title,markup){
 $('modalTitle').textContent=title;modal.innerHTML=markup;if(!dlg.open)dlg.showModal();modal.scrollTop=0
}
function close(){dlg.close()}
$('close').onclick=close;dlg.addEventListener('click',e=>{if(e.target===dlg)close()});

 function setRecord(i,c,form,real=false){
   close();openRecord(i,form,real);loadArt();
   if(live&&s.pending.length)compare(s.pending[0]);else if(live){library();play(s.kit[0],true)}else review(0)
 }
 $('copy').onclick=()=>live?$('choose').click():setRecord(liveIndex,0,owned.form,true);
 $('choose').onclick=()=>{
  modalOpen('Practice partners','<p>Try any species here. Only your own monster can save changes.</p><button class="text wide" id="owned">Return to '+member.name+' · Lv '+member.level+'</button><div class="options" id="forms"></div><input id="filter" type="search" aria-label="Search monsters" placeholder="Search by name, type or role"><div id="count"></div><div id="roster"></div>');
  $('owned').onclick=()=>setRecord(liveIndex,0,owned.form,true);
  let form=s.form;
  function list(){
   $('forms').innerHTML=['Standard','Radiant'].map((x,j)=>'<button data-f="'+j+'" aria-pressed="'+(j===form)+'">'+ico(j?'star':'ring')+x+'</button>').join('');
   const q=$('filter').value.toLowerCase().trim();
   const ids=roster.map((m,i)=>i).filter(i=>[roster[i].name,roster[i].type,roster[i].role].join(' ').toLowerCase().includes(q));
   $('count').textContent=ids.length+' of '+roster.length+' species';
   $('roster').innerHTML=ids.map(i=>{
    const m=roster[i],portrait=window.ScanbornArtwork?.portrait(m.name,false,false,!!form);
    return '<button data-choose="'+i+'" aria-pressed="'+(i===index&&s.form===form)+'">'+(portrait?.src?'<img loading="lazy" src="'+portrait.src+'" alt="">':'')+'<b>'+m.name+'</b><span>'+m.type+'</span></button>'
   }).join('')||'<p>No matches. Try a different name.</p>'
  }
  $('forms').onclick=e=>{const b=e.target.closest('[data-f]');if(b){form=+b.dataset.f;list()}};
  $('filter').oninput=list;
  $('roster').onclick=e=>{const b=e.target.closest('[data-choose]');if(b)setRecord(+b.dataset.choose,0,form)};list()
 };
 $('form').onclick=()=>setRecord(index,0,1-s.form);
 $('help').onclick=()=>modalOpen('Using Move Studio','<div class="guide"><b>Choose a move</b><p>Tap a learned move, compare its power and Signal use, then pick a slot. Test the swap in battle or replace it now. You can always equip the old move again for free.</p><b>Level rewards</b><p>New moves stay marked on this device until you equip or dismiss them. Later keeps the reminder. Level 50 abilities get a separate button.</p><b>Saved sets</b><p>Each monster has three presets. Changes to your four moves save immediately and leave held items alone. Online Arena has separate loadout rules.</p><b>Practice</b><p>Tap the name or form to try any species. Practice copies can change levels and try new sets here. They disappear when you close Move Studio. Practice grants no XP or rewards.</p></div>');
function levelPanel(){
 if(live){
   modalOpen('Moves by level','<p>'+mon.name+' is level '+s.level+'. Select a practice copy to try higher levels without changing your save.</p><div id="what">'+[...mon.moves,{...mon.ability,level:50,id:'ability'}].sort((a,b)=>a.level-b.level).map(m=>'<div class="unlock"><span>Lv '+m.level+'</span><b>'+m.name+'</b><small>'+(m.id==='ability'?'Ability':m.level<=s.level?'Learned':'Locked')+'</small></div>').join('')+'</div><button id="practiceCopy" class="primary wide">Try a practice copy</button>');
   $('practiceCopy').onclick=()=>setRecord(index,0,s.form);
   return
 }
 const next=Moves.next(s.level),lv=s.level;
 modalOpen('Test a level-up','<p>'+mon.name+' '+label()+' · Level '+lv+' · '+Moves.available(mon,lv).length+' of 12 moves learned</p>'+
 (lv<100?'<div class="options jump">'+[1,10,30].map(x=>'<button data-step="'+x+'" '+(lv+x>100?'disabled':'')+'>+'+x+' Lv</button>').join('')+'</div><label class="range">Advance to <strong id="num"></strong><input type="range" id="slider" min="'+(lv+1)+'" max="100" value="'+(next||100)+'"></label><div id="what"></div><button class="primary wide" id="go"></button>':'<h3>Maximum level reached</h3>')+
 '<div class="rule"></div><button class="secondary wide" id="start">'+ico('reset')+'Restart this partner at level 1</button><p class="foot">Only this preview partner will change.</p>');
 if(lv<100){
  const update=()=>{const n=+$('slider').value,ids=Moves.crossed(mon,lv,n);if(lv<50&&n>=50)ids.push('ability');
   $('num').textContent='Level '+n;
   $('what').innerHTML=ids.sort((a,b)=>get(a).level-get(b).level).map(id=>'<div class="unlock"><span>Lv '+get(id).level+'</span><b>'+get(id).name+'</b><small>'+(id==='ability'?'Ability':'Move')+'</small></div>').join('')||'<p>No new moves at these levels.</p>';
   $('go').textContent='Level up to '+n
  };
  $('slider').oninput=update;modal.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{$('slider').value=lv+Number(b.dataset.step);update()});update();
  $('go').onclick=()=>{
   const gain=Moves.advance(mon,s,+$('slider').value);if(!gain)return;
   close();undo=null;notice='';
   if(gain.fresh.length)compare(gain.fresh[0]);
   else{notice=gain.special?mon.ability.name+' unlocked at level 50. No slot needed.':'Reached level '+s.level+'. Your four moves are unchanged.';play(gain.special?'ability':s.kit[0],true);library()}
  }
 }
 $('start').onclick=()=>{
  modalOpen('Restart '+mon.name+' '+label()+'?','<p>Clear this partner’s preview presets, level and four selections. Your other partners stay as they are.</p><div class="actions"><button id="cancel" class="secondary">Cancel</button><button id="yes" class="primary">Restart at Lv 1</button></div>');
  $('cancel').onclick=levelPanel;$('yes').onclick=()=>{const f=s.form;s=Moves.at(mon);s.form=f;states.set(owner,s);notice='Level 1 · Ready for your first new move.';undo=null;close();play(s.kit[0],true);library()}
 }
}
$('level').onclick=levelPanel;
function top(){
 $('choose').innerHTML=mon.name+ico('down');$('form').innerHTML=ico(s.form?'star':'ring')+(s.form?'Radiant':'Standard');$('form').className=s.form?'gold':'';
 $('copy').innerHTML=(live?'Practice':'My monster')+ico('swap');
 $('status').textContent=live?'Owned':'Practice';
 $('footerNote').textContent=live?'Saved to this monster · Held item unchanged':'Practice copy · Changes disappear when Studio closes';
 $('form').setAttribute('aria-label','Try the other form in practice');
 $('species').textContent=mon.type+' · '+cap(mon.role);
 $('level').innerHTML='Lv '+s.level+ico('up');$('level').setAttribute('aria-label','Level '+s.level+' · Moves by level');
 $('badge').textContent=s.pending.length||'';$('badge').hidden=!s.pending.length;
 root.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String((mode==='compare'?'moves':mode==='preset'?'presets':mode)===b.dataset.go)));
 const n=Moves.available(mon,s.level).length,next=Moves.next(s.level);
 $('info').innerHTML='<div class="between"><strong>Move progress</strong><span>'+n+' / 12</span></div><div class="track"><i style="width:'+n/12*100+'%"></i></div><p>'+(next?'Next at level '+next+' · '+(next===50?mon.ability.name:mon.moves.find(m=>m.level===next).name):'All moves learned')+'</p><button class="secondary wide" id="gain">'+ico('up')+(live?'Moves by level':s.level===100?'Test another level':'Simulate a level-up')+'</button><button class="text wide" id="steps">How it works</button>';
 $('gain').onclick=levelPanel;$('steps').onclick=$('help').onclick
}

 function go(t,scroll=true){
   mode=t;top();if(scroll)host.scrollTo(0,0)
 }
 function fail(){
   modalOpen('Changes not saved','<p>Close Move Studio and reopen this monster. Check your save access and finish any active battle or expedition first.</p>')
 }
 function remember(){if(live)api.remember(s.pending)}
 function equip(keys){
   if(live&&(!api.available()||member.level!==s.level||!api.equip(s.kit,keys)))return false;
   return true
 }
function feedback(){
 if(!notice)return '';
 return '<div class="flash" role="status"><span>'+notice+'</span>'+(undo?'<button data-undo>Undo</button>':'')+'</div>'
}
function pending(choices=true){
 const gains=s.history.filter(e=>e.special).at(-1);
 const special=gains&&s.history.at(-1)===gains&&gains.fresh.some(id=>s.pending.includes(id));
 return (choices&&s.pending.length?'<div class="pending">'+s.pending.map(id=>'<button data-pick="'+id+'" aria-pressed="'+(mode==='compare'&&pick===id)+'">'+get(id).name+'</button>').join('')+'</div>':'')+(special?'<button class="abilityNotice" data-watch="ability">'+ico('play')+mon.ability.name+' · Lv 50 ability added separately</button>':'')
}
function tiles(keys,select=false){
 return '<div class="grid">'+keys.map((k,i)=>'<button '+(select?'data-slot="'+i+'" aria-pressed="'+(i===slot)+'"':'data-watch="'+k+'"')+'><i>'+(i+1)+'</i><span>'+get(k).name+'<small>'+sig(get(k))+'</small></span>'+(!select?ico('play'):'')+'</button>').join('')+'</div>'
}
function signalWarning(keys){
 return keys.some(k=>get(k).gain)?'':'<p class="caution">All four moves cost Signal. Keep a free attack if you want to build Signal by attacking.</p>'
}
function modeWarning(keys){
 return keys.some(k=>get(k).level>50)?'<p class="caution">Level 50 formats may limit this set. Above the cap · '+keys.filter(k=>get(k).level>50).map(k=>get(k).name).join(', ')+'.</p>':''
}
function detail(m){
 return '<strong>'+part(m)+'</strong> · '+m.hint
}
function trade(a,b,items){
 const d=(a.cost||0)-(b.cost||0),acc=b.accuracy-a.accuracy;
 if(!items.some(k=>get(k).gain))return '<b>No free attack left.</b> All four slots would cost Signal. Use Guard to build Signal in practice.';
 if(a.pierce&&b.pierce&&d>0&&acc>0&&b.power<a.power)return 'Both pierce. Save '+d+' Signal and gain '+acc+' points of accuracy in exchange for lower power.';
 if(a.gain&&b.cost)return 'You trade a free attack for one costing '+b.cost+' Signal. '+get(items.find(k=>get(k).gain)).name+' still builds Signal.';
 if(a.cost&&b.gain)return 'Build '+b.gain+' Signal on hit instead of spending '+a.cost+'. You can switch back to '+a.name+' for free.';
 if(a.gain&&a.gain===b.gain)return 'Both build '+a.gain+' Signal per hit. Compare priority, power and accuracy before swapping.';
 if(a.gain&&b.gain)return 'Both build Signal on hit. '+(a.gain>b.gain?a.name:b.name)+' builds more per successful hit.';
 const msg=d===0?'Both moves cost the same. ':d>0?'Save '+d+' Signal per use. ':'Spend '+(-d)+' more Signal per use. ';
 return msg+(a.pierce&&!b.pierce?'You give up piercing.':b.pierce&&!a.pierce?'You gain piercing.':a.power===b.power?'Both moves have the same power multiplier.':a.power>b.power?'The new move has a lower power multiplier.':'The new move has a higher power multiplier.')
}
function row(m,fresh=false){
 return '<button class="measure '+(fresh?'fresh':'')+'" data-watch="'+m.id+'"><span>'+ico('play')+m.name+'</span><span>×'+m.power+'</span><span>'+m.accuracy+'%</span><span>'+cost(m)+'</span><span>'+m.crit+'%</span></button>'
}
function compare(id,manual=-1,scroll=true){
 if(!get(id)||get(id).level>s.level||s.kit.includes(id)||id==='ability')return;
 pick=id;
 const suggestion=Styles.suggest(mon,s.level,s.kit,id);
 slot=manual<0?suggestion:manual;
 const a=get(s.kit[slot]),b=get(id),queue=s.pending.includes(id),items=s.kit.slice();items[slot]=id;
 go('compare',scroll);
 const desc=queue?'Move learned · Lv '+b.level:'Learned · Lv '+b.level;
 panel.innerHTML='<div class="between"><span class="eyebrow">'+desc+'</span><button class="text" data-list>All moves '+ico('chev')+'</button></div>'+
 pending(s.pending.length>1)+'<h1>'+b.name+'</h1><p class="detailed">'+detail(b)+'</p>'+
 '<div class="compare"><div class="measure top"><span>Tap to watch</span><span>Power</span><span>Hit</span><span>Signal</span><span>Crit</span></div>'+row(a)+row(b,true)+'</div>'+
 '<p class="why">'+trade(a,b,items)+'</p>'+
 '<div class="between label"><b>Replace which move?</b>'+(slot===suggestion?'<span class="mini">Suggested · '+(slot+1)+'</span>':'<button class="text" data-suggest>Use suggestion</button>')+'</div>'+
 tiles(s.kit,true)+'<button class="text wide auditionSwap" data-drill>'+ico('bolt')+'Try this swap in battle</button><div class="actions"><button class="secondary" data-later>'+(queue?'Later':'Cancel')+'</button><button class="primary" data-apply>Replace '+a.name+'</button></div>'+
 '<div class="foot">'+(queue?'<button class="text" data-keep>Keep my four &amp; dismiss</button>':'Swap back for free at any time.')+'</div>';
 const selected=panel.querySelector('.pending [aria-pressed=true]');if(selected)selected.parentElement.scrollLeft=selected.offsetLeft-selected.parentElement.offsetLeft-16;
 if(scroll)play(id,true)
}
function library(scroll=true){
 go('moves',scroll);
 const waiting=s.pending.length;
 const rows=mon.moves.filter(m=>m.level<=s.level&&!s.kit.includes(m.id)),future=mon.moves.filter(m=>m.level>s.level);
 const line=m=>{
  const lock=m.level>s.level;
  return '<button class="line" '+(lock?'disabled':'data-pick="'+m.id+'"')+'><span class="name">'+m.name+(s.pending.includes(m.id)?' <i class="new">New</i>':'')+'<small>'+m.hint+'</small></span><b>'+(lock?'Lv '+m.level:sig(m))+'</b>'+ico(lock?'lock':'chev')+'</button>'
 };
 const can=s.level>=50;
 panel.innerHTML=feedback()+'<div class="between label"><span class="eyebrow">Battle moves</span><button class="text" data-custom>Test my four '+ico('chev')+'</button></div>'+(waiting?'<div class="between label"><b>New moves · '+waiting+'</b><button class="text" data-review>Review '+ico('chev')+'</button></div>'+pending():'')+
 '<div class="between label"><b>Equipped</b><span class="minor">Tap to watch</span></div>'+tiles(s.kit)+signalWarning(s.kit)+modeWarning(s.kit)+
 '<div class="between label"><b>Learned · '+rows.length+'</b><span class="minor">Tap to equip</span></div><div class="stack">'+(rows.map(line).join('')||'<p>All four learned moves are equipped.</p>')+'</div>'+
 '<div class="between label"><b>Level 50 ability</b><span class="minor">Separate button</span></div><button class="line ability" '+(can?'data-watch="ability"':'disabled')+'><span>'+mon.ability.name+'<small>'+mon.ability.description+'</small></span>'+ico(can?'play':'lock')+'</button>'+
 (future.length?'<div class="label"><b>Coming up</b></div><div class="stack">'+future.map(line).join('')+'</div>':'')+
 '<button class="text wide" data-level>'+ico('up')+'Moves by level</button>'
}
function setCard(keys){
 const changes=keys.filter(k=>!s.kit.includes(k)),out=s.kit.filter(x=>!keys.includes(x));
 const summary=out.length?'<div class="swapList">'+out.map((k,i)=>'<div><span>'+get(k).name+'</span>'+ico('chev')+'<strong>'+get(changes[i]).name+'</strong></div>').join('')+'</div>':Moves.same(keys,s.kit)?'<p class="foot">Already equipped</p>':'<p class="foot">Only the slot order changes.</p>';
 return '<div class="label between"><b>Proposed moves</b><span class="minor">Tap to watch</span></div>'+tiles(keys)+
 '<div class="label"><b>Changes</b></div>'+summary+signalWarning(keys)+modeWarning(keys)
}
function recommendations(){
 go('styles');const result=Styles.recommend(mon,s.level,styles[style]);
 const keep=s.kit.filter(k=>result.keys.includes(k)),rest=result.keys.filter(k=>!keep.includes(k));
 proposed=s.kit.map(k=>keep.includes(k)?k:rest.shift());
 const same=Moves.same(s.kit,proposed);
 panel.innerHTML='<div class="label between"><b>Choose a fighting style</b><span class="minor">Lv '+s.level+'</span></div><div class="options strategies">'+names.map((n,i)=>'<button data-style="'+i+'" aria-pressed="'+(style===i)+'">'+ico(['mid','up','star','bolt'][i])+(i===3?'Signal efficiency':n)+'</button>').join('')+'</div>'+
 '<div class="explain">'+result.why+'</div>'+setCard(proposed)+
 '<div class="actions"><button data-list class="secondary">Back</button><button data-use class="primary" '+(same?'disabled':'')+'>'+(same?'Already equipped':'Equip this set')+'</button></div>'+
 '<p class="foot">Uses your monster’s role and learned moves. Gear and opponent bonuses are excluded.</p>'
}
function presets(){
 go('presets');chosenPreset=-1;
 panel.innerHTML=feedback()+'<div class="label between"><b>Equipped</b><span class="minor">Tap to watch</span></div>'+tiles(s.kit)+
 '<div class="label"><b>Saved sets</b></div><p>Save these four moves to one of three presets for '+mon.name+' '+label()+'. Held items stay unchanged.</p>'+
 '<div class="stack saved">'+s.presets.map((p,i)=>'<div class="preset"><div class="between"><b>Preset '+(i+1)+'</b><span class="minor">'+(!p?'Empty':Moves.same(p,s.kit)?'Equipped':'Saved')+'</span></div>'+(p?'<p>'+p.map(k=>get(k).name).join(' · ')+'</p>':'')+'<div class="actions">'+(p?'<button class="text" data-delete="'+i+'">Delete</button>':'')+'<button class="secondary" data-save="'+i+'">'+(p?'Overwrite':'Save current moves')+'</button>'+(p?'<button class="primary" data-preview="'+i+'">Review</button>':'')+'</div></div>').join('')+'</div>'
}
function reviewPreset(n){
 chosenPreset=n;proposed=s.presets[n].slice();
 go('preset');
 panel.innerHTML='<div class="between"><span class="eyebrow">Preset '+(n+1)+'</span><button class="text" data-presets>All presets '+ico('chev')+'</button></div>'+setCard(proposed)+
 '<div class="actions"><button class="secondary" data-presets>Back</button><button class="primary" data-use '+(Moves.same(s.kit,proposed)?'disabled':'')+'>Equip preset</button></div>'
}
function updatePreset(n,del){
 const record=s;
 function run(){
  if(s!==record)return;
  if(live&&!api.preset(s.presets[n],n,del?null:s.kit.slice())){fail();return}
  if(del)s.presets[n]=null;else if(!Moves.preset(mon,s,n))return;
  close();undo=null;notice='Preset '+(n+1)+(del?' deleted.':' saved.')+' Equipped moves unchanged.';presets()
 }
 if(!s.presets[n])return run();
 modalOpen((del?'Delete':'Replace')+' preset '+(n+1)+'?','<p>'+s.presets[n].map(k=>get(k).name).join(' · ')+'</p><p>'+(del?'Your equipped moves stay the same.':'This will save the four moves you have equipped now.')+'</p><div class="actions"><button class="secondary" id="no">Cancel</button><button class="primary" id="yes">'+(del?'Delete':'Replace')+'</button></div>');
 $('no').onclick=close;$('yes').onclick=run
}
function commit(keys,text){
 if(!Moves.legal(mon,s.level,keys)||Moves.same(s.kit,keys))return;
 if(live&&api.hasDraft()&&!confirm('Replace the unsaved move draft in the manual editor? Your held item choice will stay the same.'))return;
 if(!equip(keys)){fail();return}
 const before=Moves.equip(mon,s,keys);remember();
 undo=before;notice=text;const newId=keys.find(k=>!before.kit.includes(k))||keys[0];play(newId,true);library();announce(text)
}
root.querySelector('nav').onclick=e=>{
 const el=e.target.closest('[data-go]');if(!el)return;
 notice='';undo=null;
 ({review:()=>review(tab),moves:library,styles:recommendations,presets})[el.dataset.go]()
};
panel.onclick=e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const d=b.dataset;
 if(studioAction(b,d))return;
 if(d.watch)return play(d.watch);
 if(d.pick)return compare(d.pick);
 if(d.slot!==undefined){
  compare(pick,+d.slot,false);
  panel.querySelector('[data-slot="'+slot+'"]').focus({preventScroll:true});return
 }
 if(d.suggest!==undefined)return compare(pick,-1,false);
 if(d.list!==undefined){notice='';undo=null;return library()}
 if(d.later!==undefined){undo=null;notice=s.pending.includes(pick)?get(pick).name+' stays marked as new until you review it.':'';return library()}
 if(d.review!==undefined)return compare(s.pending[0]);
 if(d.keep!==undefined){Moves.dismiss(s,pick);remember();undo=null;notice='Kept your four moves. '+get(pick).name+' is still available.';return s.pending.length?compare(s.pending[0]):library()}
 if(d.apply!==undefined&&mode==='compare'){
  const keys=s.kit.slice();keys[slot]=pick;
  return commit(keys,get(pick).name+' replaced '+get(s.kit[slot]).name+' in slot '+(slot+1)+'.')
 }
 if(d.level!==undefined)return levelPanel();
 if(d.style!==undefined){style=+d.style;return recommendations()}
 if(d.use!==undefined&&(mode==='styles'||mode==='preset'))return commit(proposed,(mode==='styles'?(style===3?'Signal efficiency':names[style])+' set':'Preset '+(chosenPreset+1))+' equipped.');
 if(d.save!==undefined)return updatePreset(+d.save,false);
 if(d.delete!==undefined)return updatePreset(+d.delete,true);
 if(d.preview!==undefined)return reviewPreset(+d.preview);
 if(d.presets!==undefined){notice='';undo=null;return presets()}
 if(d.undo!==undefined&&undo&&undo.level===s.level){
   if(!equip(undo.kit)){fail();return}
   Moves.undo(mon,s,undo);remember();undo=null;notice='Swap undone. Your previous four moves are back.';play(s.kit[0],true);library()}
};
const change=(n,digits=1)=>Number(n.toFixed(digits))===0?'0':(n>0?'+':'−')+Math.abs(n).toFixed(digits);
const prev=m=>original[index].moves.find(k=>k.id===m.id);
const codeOf=m=>m.id==='rush'?'Energy · High priority':m.id==='crash'?'Physical · Low priority':m.energy?'Energy':'Physical';
const movement=m=>m.gain?'Builds '+m.gain+' Signal':'Costs '+m.cost+' Signal';
const runInfo=()=>samples[index][tab].map(([before,after,pickedOld,pickedNew],i)=>({
    before,after,pickedOld,pickedNew,count:568,delta:100*(after-before)/568,
    form:Boolean(i%2),scenario:i<2?'unlock':'charged',lv:i<2?mon.entries[tab].level:100,signal:i<2?20:80
 })).filter(r=>r.form===!!s.form);
const lookUp=(mon,id)=>mon.moves.find(k=>k.id===id);
const small=(num)=>num.toLocaleString('en-GB');
const pct=(n,total)=>(100*n/total).toFixed(1)+'%';
function shortRow(m,isNew){
 return '<button data-audition="'+(isNew?1:0)+'" class="measure '+(isNew?'fresh':'')+'"><span>'+ico('play')+m.name+'</span><span>×'+m.power+'</span><span>'+m.accuracy+'%</span><span>'+cost(m)+'</span><span>'+m.crit+'%</span></button>'
}
function review(no=0){
 tab=no;go('review');
 const m=mon.entries[no],base=prev(m),notes=runInfo();
 const label=tab===0?'Early':'Late',available=s.level>=m.level;
 const spent=m.cost?(m.cost<base.cost?'Costs '+(base.cost-m.cost)+' less Signal':'Costs '+(m.cost-base.cost)+' more Signal'):(m.gain>base.gain?'Builds '+(m.gain-base.gain)+' more Signal':'Builds '+(base.gain-m.gain)+' less Signal');
 const explain=['power','accuracy','crit','cost','gain'].filter(k=>m[k]!==base[k]).sort((a,b)=>Number(b==='cost'?m[b]<base[b]:m[b]>base[b])-Number(a==='cost'?m[a]<base[a]:m[a]>base[a])).map(k=>{
  if(['cost','gain'].includes(k))return spent;
  const up=m[k]>base[k];if(k==='power')return (up?'More':'Less')+' power';
  return (up?'Higher':'Lower')+(k==='crit'?' crit chance':' accuracy')
 });
 const active=s.kit.includes(m.id),score=notes.find(x=>Math.abs(x.delta)>=5);
 panel.innerHTML='<div class="between reviewTitle"><span class="eyebrow">'+mon.name+' · '+cap(mon.role)+'</span><button class="text" data-report>Battle tests '+ico('chev')+'</button></div>'+
 '<div class="options duo">'+mon.entries.map((a,i)=>'<button data-variant="'+i+'" aria-pressed="'+(no===i)+'"><small>Lv '+a.level+' · '+(i===0?'Early':'Late')+'</small><strong>'+a.name+'</strong></button>').join('')+'</div>'+
 '<p class="flavour">'+m.flavour+'</p>'+
 '<div class="compare original"><div class="measure top"><span>Original → New</span><span>Power</span><span>Hit</span><span>Signal</span><span>Crit</span></div>'+shortRow(base,false)+shortRow(m,true)+'</div>'+
 '<div class="deltas"><b>'+explain[0]+'</b><span>'+explain[1]+'</span></div>'+
 '<div class="hint">'+m.element+' · '+codeOf(m)+(m.effect?' · '+m.hint.split(' · ').find(t=>t.includes('chance to ')):'')+'</div>'+
 '<div class="thinking"><b>Why these two?</b><p>'+mon.reason+'</p></div>'+
 '<div class="actions"><button class="secondary" '+(available?(active?'data-list':'data-pick="'+m.id+'"'):'data-level')+'>'+(available?(active?'Equipped':'Equip move'):'Lv '+m.level+' needed')+'</button><button class="primary" data-spar>'+ico('bolt')+(s.level===100?'Test in battle':'Try at Lv 100')+'</button></div>'+
 '<div class="foot">'+(score?'<button class="text" data-report>View battle tests '+ico('chev')+'</button>':'Free swaps · Both moves keep their original slots.')+'</div>';
 play(m,true)
}
function battleTests(){
 const m=mon.entries[tab],stats=runInfo();
 const followup=report.followup.find(x=>x.move===m.name);
 const second=followup?followup.rows.filter(r=>r.form===!!s.form):[];
 const retest=x=>second.length?'<small class="recheck">32 more seeds · '+change(second.find(r=>r.scenario===x.scenario).delta,2)+' pp</small>':'';
 modalOpen('Battle tests','<div class="guide"><span class="eyebrow">'+mon.name+' · '+(s.form?'Radiant':'Standard')+'</span><h3>'+m.name+'</h3><p>We changed one move at a time. Each row compares '+stats[0].count+' matched pairs against the same 71 other species, with eight battle seeds per opponent.</p></div>'+
 '<div class="results">'+stats.map(x=>'<div><small>Lv '+x.lv+' · '+x.signal+' starting Signal</small><span class="shift">'+change(x.delta)+' pp</span><p>'+pct(x.before,x.count)+' original → '+pct(x.after,x.count)+' new</p><small>Move selections · '+x.pickedOld+' original / '+x.pickedNew+' new</small>'+retest(x)+'<button data-case="'+x.scenario+'" class="text">Try at level '+x.lv+ico('chev')+'</button></div>').join('')+'</div>'+
 '<p>Scores count wins plus half a point for a draw. The difference is in percentage points (pp). A zero selection count means the test could not measure the move in that scenario.</p>'+
 '<div class="rule"></div><h3>Across all 72 species</h3><div class="reportNumbers"><div>'+small(report.overall.pairs*2)+'<small>Simulated fights</small></div><div>'+change(report.overall.avg,2)+' pp<small>Mean shift</small></div></div>'+
 '<p>Both forms were tested against Standard opponents at equal levels, Common rarity and no gear. The test player tried the move up to once every three turns when affordable, unless the opponent guarded or Surge took priority. The level 100 test started at 80 Signal to give expensive moves a chance to fire.</p>'+
 '<p>In a separate level 100 drill, we tested both moves together. We used the early move first, then Guard if needed to pay for the late move. The new pairs won 3,861 of 10,224 fights. The original pairs won 3,864.</p><p>The practice buttons let you try the same levels and starting Signal with your own choices. These are scripted offline tests. They can highlight a problem, but they do not predict player win rates or online balance.</p>'+
 '<div class="rule"></div><h3>Follow-up tests</h3><p>Three moves stood out during development. We tested the final versions again with 32 fresh seeds per opponent, adding 54,528 fights. Each button shows that move’s largest shift in this retest. Tap it to inspect the matchup.</p>'+
 '<div class="stack topShifts">'+report.followup.map(t=>'<button class="line" data-sample="'+t.idx+'" data-pos="'+t.pos+'" data-f="'+(+t.top.form)+'"><span>'+t.move+'<small>'+t.species+' · '+(t.top.form?'Radiant':'Standard')+' · Lv '+t.top.lv+'</small></span><b>'+change(t.top.delta,2)+' pp</b></button>').join('')+'</div>'+
 '<div class="rule"></div><h3>Largest shifts in the main test</h3><p>These are the eight-seed results with the final moves. A star marks a shift of at least five percentage points in either direction.</p>'+
 '<div class="stack topShifts">'+report.ranked.map(t=>'<button class="line" data-sample="'+t.idx+'" data-pos="'+t.pos+'" data-f="'+(+t.form)+'"><span>'+t.move+'<small>'+t.species+' · '+(t.form?'Radiant':'Standard')+' · Lv '+t.lv+'</small></span><b>'+change(t.delta)+' pp'+(Math.abs(t.delta)>=5?' *':'')+'</b></button>').join('')+'</div>');
 modal.querySelectorAll('[data-case]').forEach(b=>b.onclick=()=>{close();practice(b.dataset.case)});
 modal.querySelectorAll('[data-sample]').forEach(b=>b.onclick=()=>{setRecord(+b.dataset.sample,group,+b.dataset.f);review(+b.dataset.pos)})
}

 async function practice(type){
  const before=s.kit.slice(),after=s.kit.slice();
  const was=mode,oldPick=pick,oldSlot=slot;
  if(type==='swap')after[slot]=pick;
  const who=live?member:{name:mon.name,level:s.level,rarity:'Common',radiant:!!s.form};
  if(duelActive)return;
  duelActive=true;
  shell.classList.add('duelling');
  $('footerNote').textContent='Practice battle · No changes saved';
  const back=()=>{
    if(disposed)return;
    stopStep();cleanup?.();cleanup=null;duelActive=false;
    shell.classList.remove('duelling');loadArt();
    if(was==='compare')compare(oldPick,oldSlot);
    else if(was==='moves'){library();play(s.kit[0],true)}
    else review(tab)
  };
  $('info').innerHTML='<h3>Practice battle</h3><p class="def">Both versions use the same opponent and starting conditions. A practice battle never affects your progress.</p><button id="leave" class="secondary wide">Back</button>';
  $('leave').onclick=back;
  panel.innerHTML='<p class="def">Preparing practice battle…</p><button class="secondary wide" id="cancelPractice">Back</button>';
  $('cancelPractice').onclick=back;host.scrollTo(0,0);
  const ticket=++practiceTicket;
  try{
   await Promise.all([api.load('move-studio-rules.js'),api.load('move-studio-drill.js'),
     drillStyles??=css('move-studio-drill.css').catch(e=>{drillStyles=null;throw e})]);
   if(disposed||!duelActive||ticket!==practiceTicket)return;
   cleanup=window.ScanbornMoveDrill.open({root:panel,monster:who,roster,before,after,mode:type,
     sampleKey:mon.entries[tab].id,onBack:back,play:animateAction,onPair:({opponent})=>loadArt(opponent.name)});
  }catch(error){
   if(disposed||!duelActive||ticket!==practiceTicket)return;
   back();modalOpen('Practice unavailable','<p>Try again when the battle files are available. Your moves are unchanged.</p>');
   console.warn('Move Studio drill',error)
  }
 }
 let practiceTicket=0;
 function studioAction(b,d){
  if('variant'in d)review(+d.variant);
  else if('audition'in d)play(+d.audition?mon.entries[tab]:prev(mon.entries[tab]));
  else if('report'in d)battleTests();
  else if('spar'in d)practice('review');
  else if('custom'in d)practice('set');
  else if('drill'in d)practice('swap');
  else return false;
  return true
 }
 openRecord(liveIndex,owned.form,true);
 host.showModal();loadArt();
 if(s.pending.length)compare(s.pending[0]);else{library();play(s.kit[0],true)}
 frameId=requestAnimationFrame(paint);
}
window.ScanbornStudioPanel=Object.freeze({open});
})();
