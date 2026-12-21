// Battle feedback is cosmetic. Never delay turn resolution or modify sprite facing.
(() => {
  const bars = new WeakMap();
  const impacts = new WeakMap();
  const reduced = () => (document.documentElement?.classList?.contains?.('scanborn-reduced-motion')||window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const safe = fn => (...args) => { try { fn(...args); } catch { /* Static UI remains usable. */ } };
  function animate(node, frames, duration, delay=0, fill='none') {
    if (!node?.animate || reduced()) return;
    return node.animate(frames, { duration, delay, fill, easing:'ease-out' });
  }

  // The real bar and HP text always contain the current value. The amber layer
  // shows the portion lost and is discarded when a squad member changes.
  function health(bar, monster, value) {
    if (!Number.isFinite(value)) return;
    const prev = bars.get(bar);
    const width = Math.min(100, Math.max(0, value));
    bar.style.transition = 'none';
    if (prev?.monster === monster && prev.width === width) return;
    prev?.motion?.cancel();
    prev?.trail?.remove();
    const state = { monster, width };
    bars.set(bar, state);
    if (!prev || prev.monster !== monster || reduced() || !bar.animate) return;
    const lost = prev.width - width;
    const delay = Math.max(0, (impacts.get(bar) || 0) - performance.now());
    state.motion = animate(bar, [{width:prev.width+'%'},{width:width+'%'}],lost>0?195:340,delay,'backwards');
    if (lost <= 0) return;
    const track = bar.parentElement;
    track.style.position = 'relative';
    bar.style.position = 'relative';
    const trail = document.createElement('div');
    trail.setAttribute('aria-hidden','true');
    trail.style.cssText = 'position:absolute;inset:0 auto 0 '+width+'%;width:'+lost+'%;background:linear-gradient(90deg,#ff933e,#ffedaa);transform-origin:left;pointer-events:none';
    track.prepend(trail);
    state.trail = trail;
    const drain = animate(trail,[{transform:'scaleX(1)'},{transform:'scaleX(0)'}],310,delay+165,'forwards');
    if (drain) drain.onfinish = () => trail.remove();
    else trail.remove();
  }

  function badge(container, text, color, delay) {
    const tag = document.createElement('span');
    tag.textContent = text;
    tag.className='battle-feedback-badge';
    tag.setAttribute('aria-hidden','true');
    tag.style.color=color;
    const lane=document.getElementById(container.id==='playerBattleMonster'?'playerBattleFeedback':'enemyBattleFeedback');
    (lane||container).append(tag);
    animate(tag,[{opacity:0,translate:'0 7px'},{opacity:1,translate:'0 0',offset:.12},{opacity:1,offset:.8},{opacity:0,translate:'0 -8px'}],840,delay,'both');
    setTimeout(()=>tag.remove(),delay+900);
  }

  function rays(art,color,delay,win=false) {
    for(let i=0;i<12;i++){
      const spark = document.createElement('span');
      const a = Math.PI*i/6;
      const length = i%2 ? 31 : 46;
      spark.setAttribute('aria-hidden','true');
      spark.style.cssText = 'pointer-events:none;position:absolute;left:50%;top:47%;z-index:5;width:5px;height:'+(win?13:29)+'px;background:linear-gradient(white,'+color+');clip-path:polygon(50% 0,100% 56%,50% 100%,0 56%)';
      art.append(spark);
      const pos = (radius,scale) => 'rotate('+a+'rad) translateY(-'+radius+'px) scale('+scale+')';
      animate(spark,[{transform:pos(13,0),opacity:0},{transform:pos(length,1),opacity:1,offset:.36},{transform:pos(length+30,.12),opacity:0}],win?680:340,delay+(win?i*27:0),'both');
      setTimeout(()=>spark.remove(),delay+1100);
    }
  }

  function hit(container, bar, side, delay, critical, strong, number, resisted=false) {
    const art = container.querySelector('.creature-artwork');
    if (!art) return;
    window.ScanbornStills?.hit(container,Number(delay)||0);
    impacts.set(bar,performance.now()+delay);
    const lane=document.getElementById(side+'BattleFeedback');if(lane&&number)lane.append(number);
    if(critical) {
      number.classList.add('critical');
      number.textContent='CRIT '+number.textContent;
    }
    if(strong) badge(container,'SUPER EFFECTIVE','#6df8ff',delay);
    else if(resisted) badge(container,'RESISTED','#f9cd83',delay);
    if(reduced()) return;
    const still=art.dataset?.emberfangStills==='true'||art.dataset?.battleStills==='true';
    const dir = side==='player'?-1:1;
    const kick = dir*(critical?14:strong?10:6);
    if(!still)animate(art,[
      {translate:'0 0',rotate:'0deg'},
      {translate:kick+'px -4px',rotate:dir*5+'deg',offset:.19},
      {translate:-kick*.24+'px 1px',rotate:-dir+'deg',offset:.62},
      {translate:'0 0',rotate:'0deg'}
    ],330,delay);
    if(strong || critical) {
      rays(art,strong?'#36edff':'#ffa62c',delay);
      if(!still)animate(art,[{filter:'brightness(1)'},{filter:'brightness(1.55) drop-shadow(0 0 7px '+(strong?'#31dafa':'#ffad43')+')',offset:.23},{filter:'brightness(1)'}],270,delay);
    }
    if(critical) {
      for(const visual of container.closest('.battle-stage-3d').querySelectorAll('#playerBattleMonster,#enemyBattleMonster,.battle-versus')){
        animate(visual,[0,-4,4,-3,2,-1,0].map(x=>({translate:x+'px '+(x*.4)+'px'})),220,delay);
      }
    }
  }

  function finish(winner,loser){
    if((!winner&&!loser) || reduced())return;
    // The winner can be re-rendered to show its new level after a knockout.
    window.ScanbornStills?.finish(winner,loser);
    const delay=650;
    if(winner?.dataset?.emberfangStills!=='true'&&!winner?.dataset?.battleStills)animate(winner,[{translate:'0 0'},{translate:'0 -12px',offset:.34},{translate:'0 1px',offset:.68},{translate:'0 0'}],680,delay);
    if(winner?.dataset?.emberfangStills!=='true'&&!winner?.dataset?.battleStills)animate(winner,[{filter:'brightness(1)'},{filter:'brightness(1.25) drop-shadow(0 0 4px #ffd45e)'},{filter:'brightness(1)'}],950,delay);
    if(winner&&winner.dataset?.emberfangStills!=='true')rays(winner,'#ffd43b',delay,true);
    if(loser?.dataset?.emberfangStills!=='true'&&!loser?.dataset?.battleStills)animate(loser,[
      {translate:'0 0',filter:'saturate(1)'},
      {translate:'0 4px',filter:'grayscale(.89) brightness(.63)'}
    ],530,delay,'forwards');
  }

  // A text-only switch button remains functional if artwork is unavailable.
  // Only paint a static thumbnail; no rig or collection aura is loaded.
  function switchCard(button,{title,species,type,summary,detail='',hp,maxHP}) {
    const doc=button.ownerDocument,copy=doc.createElement('span');
    copy.className='battle-switch-copy';
    const add=(parent,tag,text,cls)=>{const node=doc.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node;};
    add(copy,'strong',title,'battle-switch-name');
    if(type)add(copy,'span',type,'battle-switch-type');
    add(copy,'span',summary,'battle-switch-summary');
    const pct=maxHP>0?Math.max(0,Math.min(100,hp/maxHP*100)):0;
    const track=add(copy,'span','','battle-switch-hp');track.setAttribute('aria-hidden','true');
    const fill=add(track,'span','','battle-switch-hp-fill');
    fill.style.width=pct+'%';fill.style.background=pct<=25?'#ef4444':pct<=50?'#fbbf24':'#22c55e';
    if(detail)add(copy,'span',detail,'battle-switch-detail');
    const portrait=window.ScanbornArtwork?.portrait(species==="Luminox"?"Luminala":species,false);
    const thumb=doc.createElement('span');thumb.className='battle-switch-thumb';thumb.setAttribute('aria-hidden','true');
    if(portrait?.src){
      const img=doc.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';img.width=portrait.width;img.height=portrait.height;
      img.onerror=()=>{if(portrait.original&&img.src!==new URL(portrait.original,doc.baseURI).href){img.src=portrait.original;}else{img.remove();thumb.hidden=true;}};
      img.src=portrait.src;thumb.append(img);
    }else thumb.hidden=true;
    button.classList.add('battle-switch-card');
    button.replaceChildren(copy,thumb);
  }
  window.scanbornReactions={hit:safe(hit),health:safe(health),finish:safe(finish),notice:safe((container,text,delay=0)=>badge(container,text,'#e2e8f0',delay)),switchCard:safe(switchCard)};
})();
