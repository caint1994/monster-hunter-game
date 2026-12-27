// A Club Cup match uses the Arena presenter. Only the Cup RPC can change the
// bracket, pick the opposing move or settle a result. Nothing is saved locally.
export const formats={
  open:["Open Championship","Any Scanborn at its saved level."],
  underdog:["Underdog Cup","Common and Uncommon Scanborn only."],
  elemental:["Elemental Cup","Bring Pyro, Aqua or Leaf. Either type counts."],
  allstar:["All-Star Championship","All Scanborn battle at level 50."]
};
const elements={fire:"Pyro",water:"Aqua",electric:"Thunder",leaf:"Leaf"};
const typeText=m=>(m.elements||[]).map(k=>elements[k]||k.charAt(0).toUpperCase()+k.slice(1)).join(" / ");
const date=iso=>new Date(iso).toLocaleString(undefined,{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"});
const weekLabel=w=>new Date(w+"T00:00Z").toLocaleDateString(undefined,{timeZone:"UTC",month:"short",day:"numeric",year:"numeric"});
const validWeek=w=>typeof w==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(w)&&Number.isFinite(Date.parse(w));
const validMonster=m=>typeof m?.name==="string"&&Number.isInteger(m.level)&&m.level>0&&m.level<=100&&
  Array.isArray(m.elements)&&m.elements.every(x=>typeof x==="string");
export function validCup(s){
  const m=s?.match;
  return !!s&&validWeek(s.week)&&Object.hasOwn(formats,s.format)&&
    ["signup","active","finished","insufficient"].includes(s.status)&&
    [s.now,s.drawAt,s.endsAt].every(t=>Number.isFinite(Date.parse(t)))&&
    Number.isInteger(s.round)&&s.round>=0&&s.round<=5&&Number.isInteger(s.rounds)&&s.rounds>=0&&s.rounds<=5&&
    typeof s.locked==="boolean"&&["players","roster","bracket","allTime","trophies","history"].every(k=>Array.isArray(s[k]))&&
    s.players.length<=30&&s.players.filter(p=>p?.you).length<=1&&s.players.every(p=>typeof p?.id==="string"&&
      typeof p.name==="string"&&Array.isArray(p.team)&&p.team.length>0&&p.team.length<=3&&p.team.every(validMonster))&&
    s.roster.every(r=>validMonster(r)&&typeof r.id==="string"&&typeof r.eligible==="boolean")&&
    s.trophies.every(t=>validWeek(t?.week)&&Object.hasOwn(formats,t.format))&&
    (!m||m.clubCup===true&&m.mode==="casual"&&m.channel==="club"&&typeof m.id==="string"&&
      ["active","done"].includes(m.phase)&&m.team?.[m.active]?.familyId&&m.enemyTeam?.[m.enemyActive]?.familyId&&
      Number.isInteger(m.eventSeq)&&Array.isArray(m.events)&&Array.isArray(m.actions));
}
export const roundName=(round,total)=>["Final","Semi-finals","Quarter-finals","Round of 16","Round of 32"][total-round]||"Round "+round;
export function fixture(s){
  const me=s.players.find(p=>p.you);
  if(!me||s.status!=="active")return null;
  const tie=s.bracket.find(t=>t.round===s.round&&(t.a===me.id||t.b===me.id));
  if(!tie)return null;
  const first=tie.a===me.id;
  const opponent=s.players.find(p=>p.id===(first?tie.b:tie.a));
  const result=first?tie.aResult:tie.bResult;
  return {tie,opponent,result,playable:!!opponent&&!opponent.you&&!result&&!tie.bye&&!tie.done&&!s.locked&&!me.eliminated};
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
function medal(){return node("span","cc-medal")}
const tabs=["Cup","Draw","Ranks","Trophies"];
// Share one set of native capture listeners across repeat visits to the club.
let arena=null,send=null;
function battleView(){
  return arena??=window.ScanbornOnlineBattleView.create(window.ScanbornNativePvP,(action,move)=>send?.(action,move));
}
export function openCup({shell,page,request,onClose}){
  let tab=tabs.includes(page)?page:"Cup",s=null,selected=[],picking=false,review=false,lifetime=false;
  let closed=false,pending=null,timer,playing=false,busy=false,lastInput=Date.now(),shownRound=0,cutoff=0;
  const root=node("dialog");root.id="clubCup";root.setAttribute("aria-label","Club Cup");
  const back=button("‹",()=>close(),"cc-icon","Leave Club Cup");
  const refresh=button("↻",()=>load(),"cc-icon","Refresh tournament");
  const header=node("header","",back,stack(tag("SEEKER CLUBS"),node("h2","","Club Cup")),refresh);
  const status=node("div","cc-status");status.setAttribute("role","status");
  const nav=node("nav");nav.setAttribute("aria-label","Tournament pages");
  const body=node("div","cc-body");
  const events=new AbortController();
  const listen=(el,key,fn)=>el.addEventListener(key,fn,{signal:events.signal});
  const observer=new MutationObserver(()=>{if(!playing&&!shell.getClientRects().length)close()});
  root.append(header,nav,status,body);
  document.body.append(root);
  const player=id=>s.players.find(p=>p.id===id);
  const me=()=>s.players.find(p=>p.you);
  function active(){return s?.match?.phase==="active"}
  function enable(){
    root.setAttribute("aria-busy",String(busy));
    refresh.disabled=busy;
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
    tab=next;picking=false;review=false;selected=[];shownRound=0;
    status.textContent="";paint(true);
  }
  function drawSummary(){
    const [titleText,rules]=formats[s.format];
    const head={signup:"Registration open",active:roundName(s.round,s.rounds),finished:"Cup complete",insufficient:"Draw cancelled"}[s.status];
    const line=s.status==="signup"?"Draw · "+date(s.drawAt):s.status==="active"&&s.roundEndsAt?
      "Round ends · "+date(s.roundEndsAt):"Next cup · "+date(s.endsAt);
    return node("section","cc-hero",stack(tag(head),node("h2","",titleText),note(rules),hint(line)),medal());
  }
  function entry(){
    const mine=me(),f=fixture(s);
    const win=s.trophies.find(t=>t.week===s.week);
    const content=[];
    if(active()){
      const m=s.match;
      content.push(card(tag(m.ranked?"Knockout match":"Friendly"),title("Turn "+m.turn+" · "+m.opponent),
        main("Resume battle",startBattle),button("Concede",()=>{if(window.confirm("Concede this battle? This counts as a defeat."))void submit("exit")})));
    }
    if(win)content.push(node("section","cc-hero cc-winner",stack(tag("Club Champion"),title(who(win)),note(win.you?"You won the cup!":"Winner of this week’s final.")),medal()));
    if(s.locked)content.push(card(title("Already registered"),note("You can enter with one club per week. Join the next cup here on "+date(s.endsAt)+".")));
    else if(!mine&&s.status==="signup")content.push(card(row(title("Enter the draw"),tag(s.players.length+" / 30")),
      note("Pick up to three Scanborn. Your teammates can face your squad even while you’re away."),
      main("Choose your squad",()=>load({action:"roster"})),hint("One entry per week · At least two Seekers needed")));
    else if(s.status==="insufficient")content.push(card(title("Waiting for more Seekers"),note("The draw needed two entrants. Registration reopens "+date(s.endsAt)+".")));
    else if(s.status==="finished"&&!win)content.push(card(title("Tournament ended"),note("See the draw for the final results.")));
    else if(!mine&&!win)content.push(card(title("Registration closed"),note("Follow the draw now. Enter the next cup on "+date(s.endsAt)+".")));
    else if(mine&&!active()&&f){
      const isWinner=f.tie.winner===mine.id;
      if(f.tie.bye)content.push(card(title("Through to the next round"),note("You drew a bye. No battle is needed this round.")));
      else if(f.tie.done)content.push(card(title(isWinner?"You advance":"Knocked out"),note(isWinner?"Your next pairing opens after this round.":"You can still play friendlies this week.")));
      else if(f.result)content.push(card(tag("Your result"),title(f.result+" · "+(f.opponent?.name||"Other Seeker")),
        note("Your battle is recorded. Check the draw after both sides finish or the round ends.")));
      else if(f.playable)content.push(card(tag("Your opponent"),title(f.opponent.name),squad(f.opponent.team),
        main("Play tournament match",()=>challenge(f.opponent,true)),hint("One attempt · Your opponent’s squad is AI-controlled.")));
      else content.push(card(title("Opponent unavailable"),note("Check the draw after this round.")));
    }else if(mine?.eliminated&&s.status==="active")content.push(card(title("Knocked out"),note("Keep practising in friendly battles below.")));
    if(mine)content.push(card(row(title("Your squad"),tag("Registered")),squad(mine.team),
      s.status==="signup"&&hint("Your line-up is locked for this week’s draw.")));
    return content;
  }
  function rivals(){
    const rows=s.players.filter(p=>!p.you);
    const out=card(row(title("Offline challenges"),tag("Friendly")),note("Play against a registered squad without changing the draw, rankings or rewards."));
    if(!rows.length)out.append(hint("Your clubmates will appear here when they register."));
    if(!me()&&rows.length)out.append(hint("Register a squad to play friendlies."));
    for(const p of rows){
      const item=row(stack(name(who(p)),hint(p.team.map(m=>m.name+" Lv "+m.level).join(" · "))),face(p.team[0]));
      if(me()&&!active())item.append(button("Battle",()=>challenge(p,false),"cc-small","Challenge "+p.name));
      out.append(item);
    }
    return out;
  }
  function rules(){
    const next=Object.keys(formats),start=next.indexOf(s.format);
    return node("details","cc-card",node("summary","","Rules & rotation"),
      note("Register Monday or Tuesday UTC. From Wednesday, each round lasts one day. You and your opponent each get one battle against the other’s saved squad. You need a connection, but you don’t need to play together."),
      note("A completed battle beats a missed one. Victory beats a draw, then defeat. Ties use the difference in remaining HP percentages, then fewer turns, then the random draw. A bye advances without a win."),
      note("No equipment or items. Pause and resume until the round closes. Conceding forfeits your attempt. You must complete a tournament battle to earn the trophy and title. Friendlies never count."),
      ...next.map((_,i)=>{const [label,info]=formats[next[(start+i)%4]];return stack(name((i?"In "+i+" wk":"Now")+" · "+label),hint(info))}));
  }
  function picker(){
    const chosen=selected.map(id=>s.roster.find(r=>r.id===id));
    const goBack=button("Back",()=>{if(review){review=false;paint(true)}else choose("Cup")},"cc-small");
    if(review)return [card(row(title("Confirm your entry"),goBack),squad(chosen),
      note("Your first pick leads. This line-up locks for the week, even if you leave the club."),
      note("Eligible club members can see your Seeker name and squad and battle a copy while you’re away. Results and trophies stay in club records."),
      main("Register squad",()=>load({action:"enter",week:s.week,ids:selected.slice()})))];
    const next=main("Review squad",()=>{review=true;paint(true)});
    next.disabled=!chosen.length;
    const head=node("section","cc-card cc-picker",row(title("Pick your squad"),goBack),hint(formats[s.format][1]),
      row(name(chosen.length+" / 3"),hint(chosen.map(m=>m.name).join(" · ")||"Pick your lead first"),next));
    const choices=[head];
    if(!s.roster.some(m=>m.eligible))choices.push(card(note("No eligible Scanborn in your cloud save. Check the format, finish any expeditions and sync your collection.")));
    for(const m of [...s.roster].sort((a,b)=>Number(b.eligible)-Number(a.eligible))){
      const pos=selected.indexOf(m.id);
      const b=button(row(face(m),stack(name(m.name+" · Lv "+(s.format==="allstar"?50:m.level)),hint(m.rarity+" · "+typeText(m))),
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
  function draw(){
    if(!s.bracket.length)return [drawSummary(),card(title("Knockout draw"),
      note(s.status==="signup"?"The draw takes place on "+date(s.drawAt)+". Two or more entrants are needed.":"There weren’t enough entrants this week.")),rules()];
    const round=shownRound||s.round||1;
    const bar=node("div","cc-rail");
    for(let i=1;i<=s.rounds;i++){
      const b=button(roundName(i,s.rounds),()=>{shownRound=i;paint(true)},"cc-small");
      b.setAttribute("aria-pressed",String(i===round));bar.append(b);
    }
    const rows=s.bracket.filter(t=>t.round===round).map(t=>{
      const side=(id,result)=>row(name(id?player(id)?who(player(id)):"Seeker":t.bye?"Bye":"Unavailable"),
        hint(result||""),id&&id===t.winner&&tag(t.bye||t.reason==="idle"?"Advanced":"Winner"));
      return node("section","cc-card cc-tie",row(tag("Match "+t.slot),hint(t.bye?"Bye":t.done?t.reason==="idle"?"No battle finished":"Complete":"In play")),
        side(t.a,t.aResult),side(t.b,t.bResult),
        t.decider&&hint({margin:"Tie-break · Better remaining HP difference",turns:"Tie-break · Fewer turns",
          seed:"Tie-break · Original draw order",concession:"Decided by concession"}[t.decider]));
    });
    const f=fixture(s);
    const winner=s.trophies.find(t=>t.week===s.week);
    const banner=winner?node("section","cc-hero cc-winner",stack(tag("Club Champion"),title(who(winner)),
      hint(formats[s.format][0])),medal()):drawSummary();
    const action=active()?main("Resume battle",startBattle):
      f?.playable&&round===s.round&&main("Play tournament match",()=>challenge(f.opponent,true));
    return [banner,bar,action,
      ...rows,!rows.length&&card(note("Pairings appear when this round opens.")),rules()];
  }
  function ranks(){
    const toggle=node("div","cc-rail");
    for(const [label,choice] of [["This week",false],["All time",true]]){
      const b=button(label,()=>{lifetime=choice;paint(true)});
      b.setAttribute("aria-pressed",String(choice===lifetime));toggle.append(b);
    }
    const list=lifetime?s.allTime:s.players;
    const board=card(title(lifetime?"All-time standings":"Weekly standings"),
      hint(lifetime?"Ranked by trophies, then wins.":"Tournament wins only. Byes and friendlies don’t count."));
    list.forEach((p,i)=>board.append(node("div","cc-row cc-rank"+(p.you?" cc-you":""),node("b","",String(i+1)),
      stack(name(who(p)),p.champion&&tag("Club Champion")),stack(name(p.wins+(p.wins===1?" win":" wins")),
        lifetime&&hint(p.titles+(p.titles===1?" trophy":" trophies"))))));
    if(!list.length)board.append(note(lifetime?"Standings appear after your club competes.":"No entrants yet."));
    return [toggle,board];
  }
  function honours(){
    const winner=s.allTime.find(p=>p.champion);
    const hall=card(title("Trophy Room"));
    for(const t of s.trophies)hall.append(row(medal(),stack(name(who(t)),hint(formats[t.format][0]+" · "+weekLabel(t.week)))));
    if(!s.trophies.length)hall.append(note("Your club’s first champion will be recorded here."));
    const history=card(title("Your recent battles"));
    for(const h of s.history)history.append(row(stack(name(h.opponent),hint((h.round?"Round "+h.round:"Friendly")+" · "+weekLabel(h.week))),
      stack(tag(h.result),hint(h.turns+(h.turns===1?" turn":" turns")))));
    if(!s.history.length)history.append(note("Your tournament and friendly results will appear here."));
    return [winner&&node("section","cc-hero",stack(tag("Club Champion"),title(who(winner)),note("Reigning title holder")),medal()),hall,history];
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
    const parts=!s?[card(note("Tournament data couldn’t be confirmed."),main("Reconnect",()=>load()))]:
      picking?picker():tab==="Draw"?draw():tab==="Ranks"?ranks():tab==="Trophies"?honours():[drawSummary(),...entry(),rivals(),rules()];
    body.replaceChildren(...parts.filter(Boolean));body.scrollTop=pos;
    enable();
  }
  function schedule(){
    clearTimeout(timer);
    if(!closed&&!playing&&s)timer=setTimeout(()=>{
      if(Date.now()-lastInput>=180000){close("Club Cup paused. Open it again to continue.");return}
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
      if(ctl.signal.aborted||!validCup(result))throw Error("Cup unavailable");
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
  function challenge(p,ranked){
    if(!active())void load({action:"challenge",week:s.week,opponent:p.id,ranked,round:ranked?s.round:0});
  }
  function submit(action,move){
    if(closed||busy)return;
    if(action==="dismiss"||action==="pause"){
      const ranked=s.match.ranked;
      stopBattle();
      if(action==="dismiss"){s.match=null;tab=ranked?"Draw":"Cup";shownRound=0}
      else tab="Cup"; // Return to Resume and Concede even when launched from Draw.
      paint(true);void load();return;
    }
    if(active())void load({action:"move",week:s.week,id:s.match.id,seq:s.match.eventSeq,move:action==="exit"?"concede":move});
  }
  async function load(event={action:"read"},silent=false){
    if(closed||busy)return;
    busy=true;clearTimeout(timer);
    if(playing)arena.setBusy(true,false);
    if(!silent)status.textContent=event.action==="enter"?"Registering squad…":event.action==="challenge"?"Setting up battle…":!s?"Connecting…":"";
    enable();
    try{
      const old=s;
      const next=await exchange(event);
      if(closed)return;
      s=next;cutoff=Date.now()+Date.parse(s.drawAt)-Date.parse(s.now);
      if(silent&&old&&JSON.stringify({...old,now:s.now,applied:s.applied})===JSON.stringify(s))return;
      const rollover=old&&old.week!==s.week;
      if(rollover){shownRound=0;tab="Cup"}
      picking=event.action==="roster"&&s.status==="signup"&&!s.locked&&!me()&&!rollover;
      selected=[];review=false;
      status.textContent=rollover?"A new cup has opened.":event.action==="enter"?
        (s.applied?"Squad registered.":me()?"Already registered.":"Registration unavailable."):"";
      if(playing){
        if(s.match&&s.match.id===event.id&&arena.present(s.match))return;
        stopBattle();status.textContent="Your battle has ended. Check the draw for results.";
      }
      if(event.move==="concede"&&s.applied)status.textContent="Battle conceded. See Trophies for your results.";
      paint(!silent);
      if(event.action==="challenge"&&active()&&s.applied)startBattle();
    }catch(e){
      if(closed)return;
      if(e?.code==="42501"||e?.code==="PGRST301"){
        if(playing)stopBattle();
        close("restricted");return;
      }
      if(playing)stopBattle();
      s=null;picking=false;review=false;selected=[];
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
    listen(root,"cancel",e=>{e.preventDefault();if(picking)choose("Cup");else close()});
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
