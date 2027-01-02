// Practice is entirely local to the open Studio. No account, inventory,
// collection or battle state is ever passed to the rules simulation.
(() => {
  "use strict";
  const node=(tag,cls,text)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!=null)el.textContent=text;
    return el;
  };
  const button=(label,action,cls="ms-btn")=>{
    const el=node("button",cls,label);
    el.type="button";
    el.addEventListener("click",action);
    return el;
  };
  const byKey=(row,key)=>row.moves.find(m=>m.id===key);
  const signal=m=>m.cost?"−"+m.cost:"+"+m.gain;
  const roleNames={tank:"Fortify",attacker:"Power Strike",support:"Team Heal",disruptor:"Signal Jam"};
  const summary=(row,level,rarity,radiant)=>({
    name:row.name,familyId:row.family||row.familyId,level,rarity,radiant
  });
  function meter(mon,hp,max,amount,effect){
    const card=node("div","ms-drill-meter");
    const label=node("b",null,mon.name);
    label.append(node("small",null,hp+" HP"));
    const bar=node("div");
    const fill=node("span");
    fill.style.width=100*hp/max+"%";
    bar.append(fill);
    card.append(label,bar,node("small",null,amount+" Signal"+effect));
    return card;
  }

  function open({root,monster,roster,before,after,mode,sampleKey,onBack,play,onPair}){
    const row=roster.find(r=>r.name===monster.name);
    const review=mode==="review",swap=mode==="swap",sample=mode==="unlock"||mode==="charged";
    const proposed=row.entries.map(m=>m.id);
    const specialties=row.original.moves.filter(m=>m.specialty).map(m=>m.id);
    if(sample&&!proposed.includes(sampleKey))throw Error("Unknown sample move");
    const keys=sample?["physical","breaker","energy",sampleKey]:review?[proposed[0],...specialties,proposed[1]]:before.slice();
    const sets=[keys,swap?after.slice():keys];
    const compare=swap||sets[0].some(k=>proposed.includes(k));
    const labels=swap?["Equipped","With swap"]:["Original","New moves"];
    const level=mode==="unlock"?byKey(row,sampleKey).level:review||sample?100:monster.level;
    const rarity=review||sample?"Common":monster.rarity||"Common";
    const player=summary(row,level,rarity,monster.radiant===true);
    const participant=review||sample?player:{...player,barcode:monster.barcode,
      geneticTrait:monster.geneticTrait,statTraining:monster.statTraining};
    const scores=new Map();
    const panel=node("div","ms-drill");
    root.replaceChildren(panel);
    let foe=roster.find(r=>r.name!==player.name);
    let serial=0,closed=false;
    function close(){closed=true;serial++;panel.remove();}
    function back(){close();onBack();}
    function start(variant){
      const id=++serial;
      const opponent=summary(foe,level,rarity,false);
      const result=scores.get(foe.name)||[];
      scores.set(foe.name,result);
      const selected=sets[variant],original=!swap&&!variant;
      const move=key=>byKey(original?row.original:row,key);
      const match=globalThis.ScanbornMoveRules.create({
        player:participant,opponent,level,rarity,original,keys:selected,charged:mode==="charged",
        seed:90513+roster.indexOf(row)*100+roster.indexOf(foe)
      });
      let busy=false;
      const live=()=>!closed&&id===serial;
      const pair=Promise.resolve(onPair?.({player,opponent})).catch(()=>{});
      const head=node("div","ms-drill-head");
      const exit=button("‹ Back",back,"ms-back");
      exit.dataset.drillBack="";
      const picker=node("select");
      picker.setAttribute("aria-label","Choose a practice opponent and restart");
      for(const r of roster.filter(r=>r!==row).sort((a,b)=>a.name.localeCompare(b.name))){
        const option=node("option",null,"vs "+r.name);
        option.value=r.name;
        option.selected=r===foe;
        picker.append(option);
      }
      picker.addEventListener("change",()=>{
        if(!live())return;
        foe=roster.find(r=>r.name===picker.value);
        start(variant);
      });
      head.append(exit,picker);
      const vitals=node("div","ms-drill-duo");
      const variants=node("div","ms-drill-duo");
      if(compare){
        labels.forEach((label,i)=>{
          const tab=button(label,()=>{if(live()&&i!==variant)start(i);});
          tab.dataset.trial=String(i);
          tab.setAttribute("aria-pressed",String(i===variant));
          variants.append(tab);
        });
      }
      const turn=node("div","ms-drill-turn");
      const log=node("p","ms-drill-log");
      log.setAttribute("aria-live","polite");
      const controls=node("div","ms-drill-controls");
      const rules=node("details");
      rules.append(node("summary",null,"Practice rules and move details"),
        node("p",null,"Both fighters are Lv "+level+" "+rarity+" without gear or prestige. "+foe.name+" is Standard ("+foe.type+"). "+
          (review||sample?"You’re using a sample partner. ":"")+
          "You have four attacks and Guard. Guard builds up to 30 Signal. The limit is 60 turns. Restarting or switching sets uses the same random seed. Changing opponents starts a fresh matchup."));
      for(const key of selected){
        const m=move(key);
        const text=node("p");
        text.append(node("strong",null,m.name), " · ×"+m.power+" · "+m.accuracy+"% hit · "+m.crit+"% crit · "+signal(m)+" Signal");
        if(m.hint)text.append(node("small",null,m.hint));
        rules.append(text);
      }
      panel.replaceChildren(head,vitals);
      if(compare)panel.append(variants);
      panel.append(turn,log,controls,node("p","ms-drill-quiet","Practice only · No XP, rewards or saved changes"),rules);

      function render(v){
        vitals.replaceChildren(
          meter(opponent,v.foe,v.foeMax,v.enemySignal,v.enemyEffect+(v.guard?" · Guard":"")),
          meter(player,v.hp,v.max,v.signal,v.playerEffect)
        );
        const outcome=!v.foe?"Win":!v.hp?"Loss":"Draw";
        turn.replaceChildren(node("b",null,v.over?outcome+" · "+v.turn+" turns":"Turn "+v.turn+" · "+row.name),
          node("span",null,"Lv "+level+" · "+v.signal+" Signal"));
        log.textContent=v.log.replace(/^TURN \d+:\s*/,"")||
          (sample?"Try "+move(sampleKey).name+" with "+v.signal+" starting Signal. Only the highlighted move changes.":
           swap?"Try a turn with either set. Return to confirm any changes.":
           compare?"Try the original and new moves against the same opponent. Switching versions restarts the fight.":
           "Choose an attack or Guard. Restart to try a different strategy.");
        const grid=node("div","ms-drill-duo");
        if(v.over){
          result[variant]=outcome+" · "+v.hp+" HP";
          if(compare){
            labels.forEach((label,i)=>{
              const box=node("div","ms-drill-result",label);
              box.append(node("b",null,result[i]||"Unplayed"));
              grid.append(box);
            });
          }
        }else{
          for(const key of selected){
            const m=move(key),changed=swap?!sets[1-variant].includes(key):proposed.includes(key);
            const action=button("",()=>act(key));
            action.dataset.fight=key;
            action.disabled=m.cost>v.signal;
            action.classList.toggle("ms-drill-change",changed);
            action.append(node("b",null,m.name),node("small",null,signal(m)+" Signal · "+m.accuracy+"% hit"));
            grid.append(action);
          }
        }
        const buttons=node("div","ms-drill-duo");
        buttons.append(button("Restart",()=>{if(live())start(variant);}));
        if(v.over){
          buttons.append(compare?button("Try "+labels[1-variant].toLowerCase(),()=>{if(live())start(1-variant);},"ms-primary"):
            button("Done",back,"ms-primary"));
        }else{
          const guard=button("Guard · +30",()=>act("guard"),"ms-primary");
          guard.dataset.fight="guard";
          buttons.append(guard);
        }
        controls.replaceChildren(grid,buttons);
      }

      async function act(key){
        if(!live()||busy)return;
        busy=true;
        controls.querySelectorAll("button").forEach(b=>b.disabled=true);
        const state=match.act(key);
        await pair;
        for(const action of state.actions){
          if(!live())return;
          const {enemy,key,hit}=action;
          const actor=enemy?opponent:player,target=enemy?player:opponent;
          const attack=enemy?byKey(foe,key):move(key);
          const name=attack?.name||(key==="guard"?"Guard":roleNames[(enemy?foe:row).role]);
          const clip=attack?.clip??(key==="guard"?16:21);
          log.textContent=actor.name+" · "+name;
          try{await play?.({actor,target,key,clip,hit,enemy});}
          catch{/* Missing artwork must not prevent the next practice turn. */}
        }
        if(live()){render(state);busy=false;}
      }
      render(match.state());
    }
    start(1);
    return close;
  }
  globalThis.ScanbornMoveDrill=Object.freeze({open});
})();
