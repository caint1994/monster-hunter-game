// Raid progress lives on the server. Only the explicitly labelled practice
// arena below runs locally. It cannot submit moves, honours or contributions.
import {createRaidStage} from "./club-raid-stage.mjs?v=20261228-sfx2";

const moves={
  aqua:["Aqua","Riptalon","M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13ZM8 15q0 3 3 3"],
  earth:["Earth","Tremormaw","m2 19 6-12 3 6 4-10 7 16H2Zm10-8 3 2 3-2"],
  frost:["Frost","Frosthorn","M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3M3 10l4-1-1-4m12 0-1 4 4 1M3 14l4 1-1 4m12 0-1-4 4-1"],
  rally:["Rally","Boost 3 hits","M5 22V3m0 1c6-5 9 5 15 0v10c-6 5-9-5-15 0"],
  ward:["Ward","Block 3 hits","M12 2 3 6v5c0 6 5 9 9 11 4-2 9-5 9-11V6l-9-4Zm0 5v10M7 12h10"],
  surge:["Surge","6,500 power","M14 2 4 14h7l-1 8 10-13h-7l1-7Z"]
};
const types=["aqua","earth","frost"];
const icons={
  back:"m15 5-7 7 7 7",sync:"M20 5v6h-6M4 19v-6h6M4 8a8 8 0 0 1 15 1l1 2M4 13l1 2a8 8 0 0 0 15 1",
  star:"m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z",
  crown:"M3 6l5 5 4-8 4 8 5-5-2 11H5L3 6Zm3 15h12",
  team:"M4 21v-3a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v3M6 6a4 4 0 1 0 8 0 4 4 0 1 0-8 0M17 4a4 4 0 0 1 0 7m1 3q4 1 3 7"
};
const fmt=n=>n.toLocaleString("en-GB");
const local=t=>new Date(t).toLocaleString(undefined,{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
const integer=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const date=x=>typeof x==="string"&&Number.isFinite(Date.parse(x));
const event=x=>date(x)&&/^\d{4}-\d{2}-\d{2}$/.test(x);
const tally=x=>x&&integer(x.step,0,54)&&integer(x.damage)&&integer(x.support,0,x.step);
export function validRaid(s){
  return !!(s&&event(s.event)&&[s.now,s.startsAt,s.endsAt,s.nextAt].every(date)&&
    [s.open,s.locked,s.applied].every(x=>typeof x==="boolean")&&
    integer(s.maxHp,1,1000000)&&integer(s.hp,0,s.maxHp)&&integer(s.phase,1,3)&&s.weak===types[s.phase-1]&&
    integer(s.rally,0,6)&&integer(s.ward,0,6)&&integer(s.participants)&&integer(s.hit)&&integer(s.taken,0,100)&&
    tally(s.me)&&integer(s.me.attempt,1,10)&&integer(s.me.turn,1,6)&&integer(s.me.charge,0,2)&&integer(s.me.health,0,100)&&
    Array.isArray(s.members)&&s.members.length<=30&&s.members.every(m=>tally(m)&&
      typeof m.id==="string"&&typeof m.name==="string"&&typeof m.you==="boolean"&&Object.hasOwn(moves,m.lastMove))&&
    Array.isArray(s.history)&&s.history.length<=6&&s.history.every(r=>tally(r)&&event(r.event)&&typeof r.won==="boolean"));
}
export const honours=(r,won)=>[
  ["star","First signal","Use a move",r.step>0],
  ["surge","Vanguard","Deal 20,000 damage",r.damage>=20000],
  ["ward","Lifeline","Use Rally or Ward 6 times",r.support>=6],
  ["crown","Flamebreaker","Take part in a club victory",won&&r.step>0]
];
const incoming=s=>(12+4*s.phase)*(s.me.turn%3===0?2:1);
const active=s=>s.open&&!s.locked&&s.hp>0&&s.me.attempt<=9;
const support=k=>k==="ward"||k==="rally";
const allowed=(s,k)=>active(s)&&Object.hasOwn(moves,k)&&
  (k==="surge"?s.me.charge===2:!support(k)||s[k]<6);
const power=(s,k)=>(k==="surge"?6500:s.weak===k?3800:2200)+(s.rally?1500:0);
export function practiceFight(){
  return {practice:true,maxHp:18000,hp:18000,phase:1,weak:"aqua",ward:0,rally:0,open:true,
    me:{attempt:1,health:100,turn:1,damage:0,support:0,charge:0,step:0}};
}
export function practiceMove(s,k){
  if(!s?.practice||!allowed(s,k))return s;
  const me={...s.me,step:s.me.step+1};
  const next={...s,me,hit:0,taken:0,applied:true};
  me.charge=k==="surge"?0:Math.min(2,me.charge+1);
  if(support(k)){
    next[k]=Math.min(6,s[k]+3);me.support++;
  }else{
    next.hit=Math.min(s.hp,power(s,k));next.hp-=next.hit;me.damage+=next.hit;
    if(s.rally)next.rally--;
    if(next.hp){
      if(s.ward)next.ward--;
      else{next.taken=Math.min(me.health,incoming(s));me.health-=next.taken}
    }
  }
  next.phase=next.hp>12000?1:next.hp>6000?2:3;next.weak=types[next.phase-1];
  if(me.turn===6||me.health===0)me.attempt=10;
  else me.turn++;
  return next;
}
function el(tag,cls,...children){
  const e=document.createElement(tag);
  if(cls)e.className="cr-"+cls;
  e.append(...children.filter(x=>x!=null&&x!==false));
  return e;
}
function icon(key){
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  const path=document.createElementNS(svg.namespaceURI,"path");
  path.setAttribute("d",icons[key]||moves[key][2]);
  svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.append(path);
  return svg;
}
function button(label,fn,cls,...children){
  const b=el("button",cls,...(children.length?children:[label]));
  b.type="button";b.setAttribute("aria-label",label);b.onclick=fn;
  return b;
}
const block=(...c)=>el("div","block",...c);
const row=(...c)=>el("div","row",...c);
const strong=t=>el("strong","",t),hint=t=>el("small","",t),label=t=>el("span","label",t);
const card=(...c)=>el("section","card",...c);
const title=t=>el("h3","",t),note=t=>el("p","",t);
function meter(value,max,description){
  const m=el("div","meter",el("div","fill"));
  m.setAttribute("role","progressbar");m.setAttribute("aria-label",description);
  m.setAttribute("aria-valuenow",value);m.setAttribute("aria-valuemax",max);
  m.firstChild.style.width=100*value/max+"%";
  return m;
}
const stat=(n,text)=>block(strong(fmt(n)),hint(text));
function stats(r){
  return el("div","stats",stat(r.damage,"Damage"),stat(r.support,"Support"),stat(r.step,"Turns"));
}
function awards(s){
  const won=s.hp===0,medals=honours(s.me,won);
  const here=card(row(title("Your raid honours"),label(medals.filter(m=>m[3]).length+" / 4")),
    stats(s.me),...medals.map(([glyph,name,rule,earned])=>el("div",earned?"medal":"locked",
      icon(glyph),block(strong(name),hint(rule)),hint(earned?"Earned":"Locked"))));
  const past=card(title("Previous raids"),hint("Your last six weekends with this club."));
  for(const r of s.history){
    const date=new Date(r.event+"T00:00Z").toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"});
    past.append(block(row(strong(date),label(r.won?"Victory":"Ended")),
      hint(fmt(r.damage)+" damage · "+r.support+" support"),
      note(honours(r,r.won).filter(m=>m[3]).map(m=>m[1]).join(" · "))));
  }
  if(!s.history.length)past.append(note("Take a turn to add this raid to your record next Friday."));
  return [here,past];
}
function crew(s){
  const players=s.members;
  const list=card(title("Latest contributions"),hint("Shared attacks and support from current teammates."));
  if(!players.length)list.append(note("No contributions to show yet."));
  for(const p of players){
    list.append(el("div","player",icon(p.lastMove),block(strong(p.name+(p.you?" · You":"")),
      hint("Last move · "+moves[p.lastMove][0])),block(strong(fmt(p.damage)+" dmg"),hint(p.support+" support"))));
  }
  return [card(row(title("Your contribution"),label(s.participants+" joined")),stats(s.me),
    hint("Each Rally or Ward adds one support. Teammates can use the effects even after you leave.")),list];
}
function guide(s,startPractice){
  return [card(title("How to raid"),note("Take up to nine attempts each weekend. Your first move starts an attempt. It ends after six turns or at zero HP. Leave and resume between turns."),
    note("Fight for one club per weekend. Your first move shares your Seeker name, last move and totals with teammates. Boss HP scales to the club size when the first move lands."),
    button("Practice fight",startPractice,"primary"),
    label("Your local time"),hint("Raid opens "+local(s.startsAt)+" · Ends "+local(s.endsAt)),
    hint("Next raid "+local(s.nextAt)+" · Every Friday at 00:00 UTC.")),
    card(title("Read the three phases"),note("The club lends you three Scanborn with one shared HP bar. Choose an element to send that fighter. Match the weakness for 3,800 damage instead of 2,200."),
      ...types.map((k,i)=>row(strong((i+1)+" · "+moves[k][1]),label(moves[k][0]+" · "+[16,20,24][i]+" incoming"))),
      note("The weakness changes at two-thirds and one-third HP. Lavathan hits twice as hard on turns 3 and 6.")),
    card(title("Fight as a club"),note("Rally adds 1,500 damage to the next three shared attacks. Ward blocks the next three counterattacks. Both protect you on the turn you use them. Each effect holds up to six uses."),
      note("Gain a charge on each normal attack or support move. Spend two charges on Surge for 6,500 damage."),
      hint("The raid awards honours. Your collection and weekly Abyssalord hunt stay separate."))];
}

export function openRaid({shell,request,onClose,seekerEnding}){
  const root=el("dialog","portal");root.id="clubRaid";root.setAttribute("aria-label","Weekend raid");
  const closeButton=button("Leave raid",()=>close(),"square",icon("back"));
  const timer=hint("Connecting…"),kicker=label("WEEKEND RAID");
  const sync=button("Refresh raid",()=>void update(),"square",icon("sync"));
  const nav=el("nav","nav");nav.setAttribute("aria-label","Raid views");
  const content=el("div","content"),tabs=new Map();
  const head=el("header","head",closeButton,block(kicker,timer),sync);
  const stageBox=el("div","stage"),bar=el("div","bar"),actions=el("div","actions");
  const comment=el("div","comment");comment.setAttribute("role","status");
  const controls=el("div","controls"),boss=el("div","boss"),foot=el("div","foot");
  const squad=el("div","squad",...types.map(k=>{
    const name=moves[k][1],art=el("img","");art.alt="";art.src="artwork/roster-thumbs/"+name+".webp";
    return el("div","ally",art,block(strong(name),hint(moves[k][0])));
  }));
  const battle=el("div","battle",boss,stageBox,bar,comment,actions,controls,squad,foot);
  let view="Battle",element="aqua",live=null,practice=null,lastAction="",closed=false;
  let serial=0,showingSeeker=false,enteredRaid=null;
  let score="";
  let sending=false,reading=false,offline=false,interval,pending,lastActive=Date.now();
  const entries=new Map(),abort=new AbortController();
  const signal=abort.signal;
  const listen=(node,name,fn)=>node.addEventListener(name,fn,{signal});
  const observer=new MutationObserver(()=>{if(!shell.getClientRects().length)close()});
  for(const key of ["Battle","Team","Honours","Guide"]){
    const b=button(key,()=>choose(key),"tab");tabs.set(key,b);nav.append(b);
  }
  for(const [key,[name]] of Object.entries(moves)){
    const b=button(name,()=>void play(key),"move",row(icon(key),strong(name)),hint(""));
    b.dataset.move=key;entries.set(key,b);actions.append(b);
  }
  root.append(head,nav,content);
  document.body.append(root);
  let stage;
  function syncMusic(keepResult=true){
    const inBattle=!closed&&root.open&&view==="Battle"&&!offline&&live;
    // Keep the result cue through redraws. A new fight or leaving Battle ends it.
    const playing=inBattle&&active(practice||live);
    if(keepResult&&inBattle&&!playing&&score==="result")return;
    const next=playing?"boss":"";
    if(score===next)return;
    score=next;
    try{
      if(shell.getClientRects().length)window.ScanbornMusic?.scene?.(next||"home",true);
    }catch{/* Audio is optional. */}
  }
  function close(reason){
    if(closed)return;
    closed=true;
    syncMusic();
    shell.removeAttribute("data-club-raid");
    stopCries();
    if(showingSeeker)seekerEnding.cancel();
    clearTimeout(interval);pending?.abort();abort.abort();observer.disconnect();stage?.destroy();
    if(root.open)root.close();
    root.remove();onClose(reason);
  }
  function choose(key){
    if(sending||offline)return;
    if(view==="Battle"&&key!=="Battle"&&!practice)stopCries();
    if(practice&&key!=="Battle")endPractice(false);
    view=key;render();content.scrollTop=0;
  }
  function startPractice(){
    if(sending||offline)return;
    practice=practiceFight();element="aqua";lastAction="Practice only · Six turns. No club progress.";
    view="Battle";render();content.scrollTop=0;
    entrance();
  }
  function entrance(){
    if(!root.open||document.hidden)return;
    try{
      window.ScanbornCries?.entrance?.(moves[element][1],{name:"Lavathan",radiant:true});
    }catch{/* Audio is optional. */}
  }
  function stopCries(){
    try{window.ScanbornCries?.stop?.("battle")}catch{/* Audio is optional. */}
  }
  function endPractice(paint=true){
    stopCries();
    practice=null;lastAction="";element=live.weak;
    if(paint)syncMusic(false);
    if(paint){render();content.scrollTop=0;void update()}
  }
  function enable(){
    root.setAttribute("aria-busy",String(sending||reading));
    foot.inert=sending;
    sync.disabled=sending||reading;
    for(const b of tabs.values())b.disabled=sending||!live||offline;
    for(const [key,b] of entries)b.disabled=sending||offline||!live||!allowed(practice||live,key);
  }
  function clock(){
    if(!live||offline)return;
    kicker.textContent=practice?"PRACTICE · NO REWARDS":live.hp===0?"CLUB VICTORY":live.open?"WEEKEND RAID":"RAID CLOSED";
    timer.textContent=practice?"Training arena":live.open&&live.hp?"Ends "+local(live.endsAt):"Next raid "+local(live.nextAt);
  }
  function render(){
    if(closed)return;
    syncMusic();
    enable();clock();
    for(const [tab,b] of tabs)b.setAttribute("aria-pressed",String(tab===view));
    if(!live||offline){
      const line=offline?"Connection interrupted. Refresh to check your last turn.":"Finding your club’s raid…";
      content.replaceChildren(card(title("Raid Portal"),note(line),
        offline&&button("Reconnect",()=>void update(),"primary")));
      return;
    }
    if(view!=="Battle"){
      const top=content.scrollTop;
      content.replaceChildren(...(view==="Team"?crew(live):view==="Honours"?awards(live):guide(live,startPractice)));
      content.scrollTop=top;
      return;
    }
    const s=practice||live,m=s.me,won=!s.hp,ready=active(s),weak=moves[s.weak][0];
    if(!battle.isConnected)content.replaceChildren(battle);
    const phase=el("span","phase",won?"DEFEATED":"PHASE "+s.phase+" / 3");
    boss.replaceChildren(row(el("h2","","Radiant Lavathan"),phase),
      meter(s.hp,s.maxHp,"Shared raid health"),
      row(strong(fmt(s.hp)+" / "+fmt(s.maxHp)+" HP"),label(won?"Victory":"Weak to "+weak)));
    stage.show({element,phase:s.phase,won});
    // The same live raid can be redrawn by polls, tab changes or reconnects.
    if(ready&&!practice&&enteredRaid!==s.event){
      enteredRaid=s.event;
      entrance();
    }
    const buffs=row(el("span","buff",icon("rally"),"Rally ×"+s.rally),
      el("span","buff",icon("ward"),"Ward ×"+s.ward));
    bar.replaceChildren(buffs,practice?label("Practice"):row(icon("team"),strong(String(s.participants))));
    bar.setAttribute("aria-label","Shared effects"+(practice?"":" and "+s.participants+" contributors"));
    actions.hidden=squad.hidden=!ready;
    for(const [i,node] of [...squad.children].entries())node.classList.toggle("cr-lead",types[i]===element);
    if(ready){
      const counter=s.ward?"Ward ready":(m.turn%3===0?"Heavy hit":"Incoming")+" −"+incoming(s);
      comment.textContent=lastAction||"Match the weakness or help your club with Rally and Ward.";
      for(const [key,b] of entries){
        b.classList.toggle("cr-best",key===s.weak||key==="surge"&&m.charge===2);
        b.lastChild.textContent=support(key)?s[key]===6?"Full":moves[key][1]:
          key==="surge"&&m.charge<2?m.charge+" / 2 charged":fmt(power(s,key))+" dmg";
        b.title=moves[key][1];
      }
      controls.replaceChildren(row(strong(moves[element][1]+" · "+m.health+" HP"),label(counter)),
        meter(m.health,100,"Squad health"),row(hint((practice?"Practice":"Attempt "+m.attempt+" / 9")+" · Turn "+m.turn+" / 6"),
          el("span","charge","Surge ",...[1,2].map(n=>el("i",m.charge>=n?"lit":"pip")))));
      foot.replaceChildren(practice?button("End practice",()=>endPractice(),"plain"):
        block(hint(m.step?"Your raid · "+fmt(m.damage)+" damage · "+m.support+" support":
          "Your first move joins this club’s raid and shares your contribution with teammates."),
          hint("The three loaners share one HP bar.")));
    }else{
      const headline=practice?(won?"Practice victory":"Practice complete"):won?"Lavathan defeated!":
        !s.open?"This weekend’s raid has ended":s.locked?"You joined another club’s raid":"All nine attempts used";
      const detail=practice?"Practice does not affect your club.":!s.open||won||s.locked?
        "Next raid opens "+local(live.nextAt)+".":"Your teammates can keep fighting. Check Team for updates.";
      comment.textContent=lastAction||detail;
      controls.replaceChildren(title(headline),stats(m),lastAction&&note(detail)||"");
      foot.replaceChildren(practice?row(button("End practice",()=>endPractice(),"plain"),button("Practise again",startPractice,"primary")):
        row(button("View honours",()=>choose("Honours"),"plain"),button("Practice fight",startPractice,"primary")));
    }
    enable();
  }
  function schedule(){
    clearTimeout(interval);
    if(closed||offline||!live)return;
    // Poll only while the portal is visible. Slow down once the raid is over.
    const delay=live.open&&live.hp&&!practice?5000:30000;
    interval=setTimeout(()=>void update(),delay);
  }
  async function exchange(payload){
    const controller=new AbortController();
    pending=controller;
    const timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const reply=await request(payload,controller.signal);
      if(controller.signal.aborted||!validRaid(reply))throw Error("Raid response unavailable");
      return reply;
    }finally{clearTimeout(timeout);if(pending===controller)pending=null}
  }
  function fail(e){
    if(closed)return;
    if(e?.code==="42501"||e?.code==="PGRST301"){close("restricted");return}
    live=null;offline=true;practice=null;lastAction="";timer.textContent="Offline";render();
  }
  async function present(prior,s,key){
    // The server resets health for the next attempt on a knockout. A turn
    // limit or a completed contribution alone is not a loss for the club.
    const won=s.hp===0,lost=!won&&s.taken>=prior.me.health&&s.taken>0;
    const current=()=>!closed&&root.open&&view==="Battle"&&!document.hidden;
    if((won||lost)&&current()){
      try{seekerEnding?.prepare(won)}catch{/* Optional art. */}
    }
    try{
      await stage.play({move:key,element,phase:prior.phase,hit:s.hit,taken:s.taken,won,lost});
    }catch{/* The confirmed turn still stands if the animation is interrupted. */}
    if(!(won||lost)||!current())return;
    // A knockout can roll directly into a fresh attempt. Keep the boss loop
    // queued in that case, even if the server redraws us during the cue.
    const resume=active(s);
    score=resume?"boss":"result";
    try{
      window.ScanbornMusic?.cue?.(won?"victory":"defeat",s.practice?null:"raid-"+s.event+"-"+s.me.step,resume?"boss":"home");
    }catch{/* Audio is optional. */}
    if(seekerEnding){
      try{
        showingSeeker=true;
        await seekerEnding.play(won,current);
      }catch{/* Optional art. */}
      finally{showingSeeker=false}
    }
  }
  async function update(){
    if(closed||sending||reading)return;
    if(document.hidden||!shell.getClientRects().length){close();return}
    if(Date.now()-lastActive>=180000){close("Raid paused after three minutes away. Reopen to resume.");return}
    const ticket=++serial;
    clearTimeout(interval);reading=true;enable();
    try{
      const fresh=await exchange({action:"read"});
      if(closed||ticket!==serial)return;
      const prev=live;
      live=fresh;offline=false;
      if(!prev||prev.event!==fresh.event){
        practice=null;lastAction="";element=fresh.weak;
      }else if(!practice){
        if(!fresh.hp&&prev.hp){
          lastAction="Your club landed the finishing blow!";
          // A teammate can win while we are in battle. Never replay a
          // historical victory or credit a specific move to this player.
          if(view==="Battle"&&prev.me.step>0&&prev.me.step===fresh.me.step){
            sending=true;enable();
            try{await present(prev,fresh)}
            finally{sending=false}
            if(closed)return;
          }
        }
        else if(!fresh.open&&prev.open||prev.me.step!==fresh.me.step)lastAction="";
        else if(fresh.phase!==prev.phase)lastAction="Phase "+fresh.phase+" · Use "+moves[fresh.weak][0]+" attacks.";
        else if(fresh.members[0]&&!fresh.members[0].you&&
            (prev.members[0]?.id!==fresh.members[0].id||prev.members[0]?.step!==fresh.members[0].step)){
          const p=fresh.members[0];lastAction=p.name+" used "+moves[p.lastMove][0]+".";
        }
      }
      // Keep focus and the current animation intact between identical polls.
      if(!prev||JSON.stringify({...prev,now:fresh.now})!==JSON.stringify(fresh))render();
    }catch(e){if(ticket===serial)fail(e)}
    finally{if(ticket===serial&&!closed){reading=false;enable();schedule()}}
  }
  async function play(key){
    const prior=practice||live;
    if(sending||offline||!prior||!allowed(prior,key))return;
    // A move supersedes a background read. A late or aborted response
    // must not replace a newer turn, even when reduced motion is enabled.
    serial++;reading=false;sending=true;clearTimeout(interval);pending?.abort();enable();
    comment.textContent="Resolving "+moves[key][0]+"…";
    try{
      const s=practice?practiceMove(prior,key):await exchange({
        action:"move",event:prior.event,step:prior.me.step,move:key
      });
      if(closed)return;
      if(!s.applied){
        lastAction="Raid refreshed. Your move was not repeated.";
        if(s.event!==prior.event)element=s.weak;
      }else{
        if(types.includes(key)&&key!==element){
          element=key;
          if(root.open&&!document.hidden){
            try{window.ScanbornCries?.switchIn?.(moves[element][1],"player")}catch{/* Keep the confirmed turn. */}
          }
        }
        await present(prior,s,key);
        if(closed)return;
        const move=moves[key][0];
        lastAction=support(key)?move+" available for "+s[key]+" shared hits. You blocked this turn.":
          move+" dealt "+fmt(s.hit)+"."+(s.taken?" You took "+s.taken+".":s.hp?" Ward blocked the counter.":"");
        if(!s.hp)lastAction=fmt(s.hit)+" damage · Finishing blow!";
        else if(s.me.attempt!==prior.me.attempt&&!practice&&s.me.attempt<=9)
          lastAction+=" New attempt ready.";
      }
      if(s.practice)practice=s;else live=s;
      render();
    }catch(e){fail(e)}
    finally{sending=false;if(!closed){enable();schedule()}}
  }
  try{
    root.showModal();
    shell.setAttribute("data-club-raid","");
    stage=createRaidStage(stageBox);
    render();
    observer.observe(shell,{attributes:true,attributeFilter:["style","hidden"]});
    listen(root,"cancel",e=>{e.preventDefault();close()});
    listen(root,"close",()=>close());
    listen(root,"keydown",e=>{lastActive=Date.now();e.stopPropagation()});
    listen(root,"pointerdown",()=>{lastActive=Date.now()});
    listen(window,"pagehide",()=>close());
    listen(document,"visibilitychange",()=>{if(document.hidden)close()});
    void update();
  }catch(e){close();throw e}
  return {close};
}
