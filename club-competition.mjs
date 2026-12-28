// Shared battle presenter, squad picker and network lifecycle for club events.
// Each event provides its own rules, board, RPC and response checks.
const elements={fire:"Pyro",water:"Aqua",electric:"Thunder",leaf:"Leaf"};
const typeText=m=>(m.elements||[]).map(k=>elements[k]||k.charAt(0).toUpperCase()+k.slice(1)).join(" / ");
const date=iso=>new Date(iso).toLocaleString(undefined,{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
const validWeek=w=>typeof w==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(w)&&Number.isFinite(Date.parse(w));
const validMonster=m=>typeof m?.name==="string"&&Number.isInteger(m.level)&&m.level>0&&m.level<=100&&
  Array.isArray(m.elements)&&m.elements.every(x=>typeof x==="string");
export {validWeek,validMonster};
export function validBattle(m){
  return !!(m&&m.clubCup===true&&m.mode==="casual"&&m.channel==="club"&&typeof m.id==="string"&&
      ["active","done"].includes(m.phase)&&m.team?.[m.active]?.familyId&&m.enemyTeam?.[m.enemyActive]?.familyId&&
      Number.isInteger(m.eventSeq)&&Array.isArray(m.events)&&Array.isArray(m.actions));
}
const node=(tag,css,...items)=>{
  const n=document.createElement(tag);
  if(css)n.className=css;
  n.append(...items.filter(x=>x!==false&&x!=null));
  return n;
};
const row=(...xs)=>node("div","cc-row",...xs),stack=(...xs)=>node("div","cc-stack",...xs);
const tag=x=>node("span","cc-tag",x),hint=x=>node("small","",x),note=x=>node("p","",x);
const name=x=>node("strong","",x),title=x=>node("h3","",x),card=(...xs)=>node("section","cc-card",...xs);
function button(text,fn,style="",label){
  const b=node("button",style,text);b.type="button";b.onclick=fn;
  if(label)b.setAttribute("aria-label",label);
  return b;
}
const main=(label,fn)=>button(label,fn,"cc-main");
const who=p=>p.name+(p.you?" · You":"");
function face(m){
  const spec=window.ScanbornArtwork?.portrait(m.name,false,false,!!m.radiant);
  if(!spec?.src)return node("span","cc-face",m.name[0]);
  const img=node("img","cc-face");img.alt="";img.loading="lazy";img.src=spec.src;
  return img;
}
function squad(team){
  return node("div","cc-team",...team.map(m=>stack(face(m),name(m.name),hint("Lv "+m.level+" · "+typeText(m)))));
}
export const ui={node,row,stack,tag,hint,note,name,title,card,button,main,face,squad,date,who};
// Share one set of native capture listeners across repeat visits to the club.
let arena=null,send=null;
function battleView(){
  return arena??=window.ScanbornOnlineBattleView.create(window.ScanbornNativePvP,(action,move)=>send?.(action,move));
}
export function openCompetition({shell,page,request,onClose},config){
  const {label,tabs,panels,validate,entrants}=config;
  const home=tabs[0];
  let tab=tabs.includes(page)?page:home,s=null,selected=[],picking=false,review=false;
  let closed=false,pending=null,timer,playing=false,busy=false,lastInput=Date.now(),cutoff=0;
  const root=node("dialog");root.id=config.id;root.setAttribute("aria-label",label);
  const back=button("‹",()=>close(),"cc-icon","Leave "+label);
  const refresh=button("↻",()=>load(),"cc-icon",config.refresh);
  const header=node("header","",back,stack(tag(config.eyebrow||"SEEKER CLUBS"),node("h2","",label)),refresh);
  const status=node("div","cc-status");status.setAttribute("role","status");
  const nav=node("nav");nav.setAttribute("aria-label",label+" pages");
  const body=node("div","cc-body");
  const events=new AbortController();
  const listen=(el,key,fn)=>el.addEventListener(key,fn,{signal:events.signal});
  const observer=new MutationObserver(()=>{if(!playing&&!shell.getClientRects().length)close()});
  root.append(header,nav,status,body);
  document.body.append(root);
  const me=()=>entrants(s).find(p=>p.you);
  const board=panels({load,paint,choose,active,startBattle,submit});
  function active(){return s?.match?.phase==="active"}
  function enable(){
    root.setAttribute("aria-busy",String(busy));
    refresh.disabled=busy||picking;
    nav.inert=busy;body.inert=busy;
  }
  function close(reason){
    if(closed)return;
    closed=true;clearTimeout(timer);pending?.abort();events.abort();observer.disconnect();
    if(playing)stopBattle();
    root.close();root.remove();
    s=null;selected=[];onClose(reason);
  }
  function choose(next){
    if(closed||busy)return;
    tab=next;picking=false;review=false;selected=[];board.reset();
    status.textContent="";paint(true);
  }
  function picker(){
    const chosen=selected.map(id=>s.roster.find(r=>r.id===id));
    const goBack=button("Back",()=>{if(review){review=false;paint(true)}else choose(home)},"cc-small");
    if(review)return [card(row(title("Confirm your entry"),goBack),squad(chosen.map(m=>config.normalised(s)?{...m,level:50}:m)),
      note("Your first pick leads. This squad locks for the week, even if you leave the club."),
      note(config.consent),
      main(config.register,()=>load({action:"enter",week:s.week,ids:selected.slice()})))];
    const next=main("Review squad",()=>{review=true;paint(true)});
    next.disabled=!chosen.length;
    const head=node("section","cc-card cc-picker",row(title("Pick your squad"),goBack),hint(config.rules(s)),
      row(name(chosen.length+" / 3"),hint(chosen.map(m=>m.name).join(" · ")||"Pick your lead first"),next));
    const choices=[head];
    if(!s.roster.some(m=>m.eligible))choices.push(card(note("No eligible Scanborn in your cloud save. Check the format, finish any expeditions and sync your collection.")));
    for(const m of [...s.roster].sort((a,b)=>Number(b.eligible)-Number(a.eligible))){
      const pos=selected.indexOf(m.id);
      const b=button(row(face(m),stack(name(m.name+" · Lv "+(config.normalised(s)?50:m.level)),hint(m.rarity+" · "+typeText(m))),
        tag(pos>=0?String(pos+1):m.eligible?"+":"Ineligible")),()=>{
          if(pos>=0)selected.splice(pos,1);else if(selected.length<3)selected.push(m.id);
          const i=Array.from(body.querySelectorAll(".cc-choice")).indexOf(b);
          paint();body.querySelectorAll(".cc-choice")[i]?.focus({preventScroll:true});
        },"cc-choice");
      b.setAttribute("aria-pressed",String(pos>=0));
      b.disabled=!m.eligible||pos<0&&selected.length===3;
      choices.push(b);
    }
    return choices;
  }
  function paint(reset=false){
    if(closed||playing)return;
    const pos=reset?0:body.scrollTop;
    nav.replaceChildren(...tabs.map(label=>{
      const b=button(label,()=>choose(label));
      b.setAttribute("aria-pressed",String(label===tab));
      return b;
    }));
    nav.hidden=!s;
    const parts=!s?[card(note("Couldn’t confirm the latest standings."),main("Reconnect",()=>load()))]:
      picking?picker():board.render(s,tab);
    body.replaceChildren(...parts.filter(Boolean));body.scrollTop=pos;
    enable();
  }
  function schedule(){
    clearTimeout(timer);
    if(!closed&&!playing&&s)timer=setTimeout(()=>{
      if(Date.now()-lastInput>=180000){close(label+" paused. Open it again to continue.");return}
      // A silent refresh should not destroy a draft or let someone enter
      // after the server deadline. Recheck on rollover and on submission.
      if(picking&&Date.now()<cutoff){schedule();return}
      void load({action:"read"},true);
    },30000);
  }
  async function exchange(event){
    const ctl=new AbortController();pending=ctl;
    const limit=setTimeout(()=>ctl.abort(),15000);
    try{
      const result=await request(event,ctl.signal);
      if(ctl.signal.aborted||!validate(result))throw Error("Competition unavailable");
      return result;
    }finally{clearTimeout(limit);if(pending===ctl)pending=null}
  }
  function stopBattle(){
    if(!playing)return;
    send=null;
    arena.stop();playing=false;lastInput=Date.now();
    if(!closed){
      window.showSection("hunterClubsSection","board");
      root.showModal();
    }
  }
  function startBattle(){
    if(closed||playing||!active())return;
    clearTimeout(timer);
    try{
      const v=battleView();
      v.setBusy(false,false);send=submit;
      playing=true;root.close();
      if(v.present(s.match))return;
    }catch{/* A pending encounter or unavailable renderer still leaves the leg resumable. */}
    stopBattle();
    status.textContent="Battle unavailable. Finish any pending encounter or reload to resume.";
    paint(true);schedule();
  }
  function submit(action,move){
    if(closed||busy)return;
    if(action==="dismiss"||action==="pause"){
      const ranked=s.match.ranked;
      stopBattle();
      if(action==="dismiss"){
        board.reset();board.finished?.(s);
        s.match=null;tab=ranked?config.rankedPage:home;
      }
      else tab=home; // Pause always returns to the resume controls.
      paint(true);void load();return;
    }
    if(active())void load({action:"move",week:s.week,id:s.match.id,seq:s.match.eventSeq,move:action==="exit"?"concede":move});
  }
  async function load(event={action:"read"},silent=false){
    if(closed||busy)return;
    busy=true;clearTimeout(timer);
    if(playing)arena.setBusy(true,false);
    if(!silent)status.textContent=event.action==="enter"?"Registering squad…":event.action===config.begin?"Setting up battle…":!s?"Connecting…":"";
    enable();
    try{
      const old=s;
      const next=await exchange(event);
      if(closed)return;
      s=next;cutoff=Date.now()+Date.parse(s.drawAt)-Date.parse(s.now);
      if(silent&&old&&JSON.stringify({...old,now:s.now,applied:s.applied})===JSON.stringify(s))return;
      const rollover=old&&old.week!==s.week;
      if(rollover){board.reset();tab=home}
      if(old?.day&&old.day!==s.day)board.reset();
      picking=event.action==="roster"&&s.status==="signup"&&!s.locked&&!me()&&!rollover;
      selected=[];review=false;
      status.textContent=rollover?"A new week has started.":event.action==="enter"?
        (s.applied?"Squad registered.":me()?"Already registered.":"Registration unavailable."):"";
      if(playing){
        if(s.match&&s.match.id===event.id&&arena.present(s.match))return;
        stopBattle();status.textContent="Your battle has ended. Check the board for results.";
      }
      if(event.action===config.begin&&!s.applied&&!rollover)status.textContent="Board updated. Check your available battles.";
      if(event.move==="concede"&&s.applied)status.textContent="Battle conceded. This counts as a defeat.";
      paint(!silent);
      if(event.action===config.begin&&active()&&s.applied)startBattle();
    }catch(e){
      if(closed)return;
      if(e?.code==="42501"||e?.code==="PGRST301"){
        if(playing)stopBattle();
        close("restricted");return;
      }
      if(playing)stopBattle();
      s=null;picking=false;review=false;selected=[];board.reset();
      status.textContent=e?.code==="22023"?"This selection is unavailable. Refresh and check your saved squad.":"Connection interrupted. Reconnect to check your last action.";
      paint(true);
    }finally{
      busy=false;
      if(!closed){
        enable();if(playing)arena.setBusy(false,false);else schedule();
      }
    }
  }
  try{
    listen(root,"cancel",e=>{e.preventDefault();if(picking)choose(home);else close()});
    listen(root,"keydown",e=>{lastInput=Date.now();e.stopPropagation()});
    listen(root,"pointerdown",()=>{lastInput=Date.now()});
    listen(window,"pagehide",()=>close());
    listen(document,"visibilitychange",()=>{
      if(document.hidden){
        if(playing)stopBattle();
        close();
      }
    });
    observer.observe(shell,{attributes:true,attributeFilter:["style","hidden"]});
    root.showModal();void load();
  }catch(e){close();throw e}
  return {close};
}
