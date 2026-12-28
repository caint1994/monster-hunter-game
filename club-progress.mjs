// The member-only hub supplies the scores and unlocks. Nothing is claimed
// from the client, and these views never write to a player's save.
export const thresholds=[0,25,75,150,250,375,525,700,900,1150];
export const improvements=[
  ["plaza","Club Plaza","Plaza inlay","Turquoise and gold rays brighten the compass plaza.",420,441],
  ["training","Training Grounds","Festival lanterns","Red and gold lanterns hang from the dojo roof.",132,387],
  ["expedition","Expedition Centre","Sky sails","A survey balloon flies above the Expedition Centre.",660,351],
  ["workshop","Club Workshop","Crystal forge","A crystal turbine powers the workshop.",246,595],
  ["post","Trading Post","Harbour lights","Twin beacons shine beside the harbour.",420,712],
  ["arena","Battle Arena","Victory flames","Two ceremonial braziers light the arena.",190,157],
  ["raid","Raid Portal","Star gate","A constellation crowns the Raid Portal.",660,154],
  ["trophy","Trophy Room","Golden gallery","Winged golden arches frame the Trophy Room.",420,100],
  ["plaza","Club Plaza","Crown fountain","A golden crown and crystal wings surround the fountain.",420,330]
].map(([site,place,name,detail,x,y],i)=>({site,place,name,detail,x,y,level:i+2,xp:thresholds[i+1]}));
const missions=[["scans",3],["scans",10],["scans",25],["damage",180],["damage",600]];
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const validDate=value=>typeof value==="string"&&Number.isFinite(Date.parse(value));
const validWeek=w=>w&&validDate(w.endsAt)&&[w.scans,w.damage,w.xp].every(natural)&&w.damage<=600;
// Old servers, interrupted deployments or incomplete responses must leave
// the rest of the board and HQ available without invented club progress.
export function validProgress(p){
  return !!(validWeek(p)&&[p.weeks,p.wins,p.goals,p.bestScans,p.weekXp].every(natural)&&
    p.weekXp<=200&&p.weekXp<=p.xp&&p.level===thresholds.filter(x=>p.xp>=x).length&&
    Array.isArray(p.missions)&&p.missions.length===5&&p.missions.every((m,i)=>
      m&&m.kind===missions[i][0]&&m.target===missions[i][1]&&natural(m.bonus)&&m.complete===(p[m.kind]>=m.target))&&
    Array.isArray(p.history)&&p.history.length<=6&&p.history.every(validWeek));
}
const make=(name,cls,...items)=>{
  const node=document.createElement(name);node.className=cls;
  node.append(...items.filter(n=>n!=null&&n!==false));return node;
};
const block=(...items)=>make("div","ch-stack",...items);
const row=(...items)=>make("div","ch-row",...items);
const strong=t=>make("strong","",t);
const info=t=>make("small","",t);
const label=t=>make("span","cp-label",t);
const button=(t,action,cls="",name)=>{
  const node=make("button",cls,t);node.type="button";node.onclick=action;
  if(name)node.setAttribute("aria-label",name);
  return node;
};
const stamp=(date,time=false)=>new Intl.DateTimeFormat(undefined,
  {day:"numeric",month:"short",...(time?{hour:"numeric",minute:"2-digit"}:{year:"numeric"})}).format(new Date(date));
function meter(current,goal,name){
  const progress=make("progress","cp-meter");
  progress.max=goal;progress.value=Math.min(goal,current);
  progress.setAttribute("aria-label",name);
  return progress;
}
function emblem(level){
  const badge=make("span","cp-badge",strong(level));
  badge.setAttribute("aria-hidden","true");
  return badge;
}
export function levelCard(p,open){
  const next=improvements[p.level-1],low=thresholds[p.level-1];
  const count=p.missions.filter(m=>m.complete).length;
  const title=open?"Club progress":"Club level "+p.level;
  const text=next?next.xp-p.xp+" XP to "+next.name:"All nine HQ upgrades unlocked";
  const body=block(row(strong(title),label(open?"Lv. "+p.level:p.xp+" XP")),
    meter(p.xp-low,next?next.xp-low:1,"Progress to the next club level"),info(text));
  if(!next){const bar=body.querySelector("progress");bar.value=1;bar.setAttribute("aria-label","Maximum club level")}
  const line=make("div","cp-summary",emblem(p.level),body,open&&make("span","ch-arrow","›"));
  if(!open)return line;
  const card=button(line,open,"cp-open","Club progress");
  card.append(make("span","cp-teaser",count===5?"All missions complete":count+" of 5 missions complete",strong("+"+p.weekXp+" XP this week")));
  return card;
}
function weekly(p,mine,actions){
  const count=p.missions.filter(m=>m.complete).length;
  const summary=block(row(make("h3","","Weekly missions"),label(count+" / 5")),
    info("Resets "+stamp(p.endsAt,true)+" · Club levels stay unlocked"));
  const group=kind=>{
    const scan=kind==="scans",title=scan?"Club discoveries":"Abyssalord damage";
    const value=p[kind],tasks=p.missions.filter(m=>m.kind===kind),goal=tasks.at(-1).target;
    const next=tasks.find(m=>!m.complete);
    const hint=scan?"Scan a barcode that rewards a Scanborn. Each barcode counts once per club each week, even if two members scan it.":"Every member can fight once a day.";
    const marker=make("span","cp-symbol "+(scan?"cp-scan":"cp-raid"));
    marker.setAttribute("aria-hidden","true");
    const src=!scan&&window.ScanbornArtwork?.portrait("Abyssalord",false)?.src;
    if(src){const img=make("img","");img.alt="";img.src=src;marker.append(img)}
    else if(!scan)marker.textContent="◆";
    const head=make("div","cp-heading",marker,block(strong(title),
      info(scan?value+" scanned · "+mine.count+" from you":value+" of 600 damage dealt")));
    const steps=make("div","cp-steps");
    for(const m of tasks){
      const name=scan?m.target+" discoveries":m.target===600?"Defeat Abyssalord":"Deal "+m.target+" damage";
      const status=make("span","cp-check",m.complete?"✓":"");
      status.setAttribute("role","img");status.setAttribute("aria-label",m.complete?"Complete":"In progress");
      const item=make("div","cp-step",status,make("span","",name),strong("+"+m.bonus+" XP"));
      if(m.complete)item.classList.add("cp-done");
      steps.append(item);
    }
    const line=next?(next.target-value)+(scan?" more to scan":" damage to go"):"All bonuses earned";
    const action=next&&button(scan?"Open scanner":"View boss hunt",scan?actions.scanner:actions.boss,"cp-action");
    const progress=block(row(label(line),info("+"+(scan?2*Math.min(value,goal):Math.floor(value/10))+" base XP")),
      meter(value,next?.target||goal,title));
    return make("section","ch-card cp-group",head,progress,steps,info(hint),action);
  };
  const details=make("details","cp-rules",make("summary","","How Club XP works"),
    info("Earn 2 XP for each of the first 25 club discoveries and 1 XP for every 10 damage. Mission bonuses add up to another 90 XP, for a total of 200 XP a week. Everyone’s progress counts automatically."),
    info("Earlier weeks count too. XP stays with your club and never changes a Scanborn’s battle stats."));
  return [summary,group("scans"),group("damage"),details];
}
function records(p){
  const stat=(value,name)=>block(strong(value),info(name));
  const stats=make("div","cp-stats",stat(p.weeks,"Active weeks"),stat(p.goals,"Scan goals met"),
    stat(p.wins,"Boss victories"),stat(p.bestScans,"Best scan week"));
  const list=make("div","ch-card cp-history",make("h3","","Weekly results"));
  for(const [i,w] of [p,...p.history].entries()){
    const name=i===0?"This week":"Ended "+stamp(w.endsAt),xp=i===0?p.weekXp:w.xp;
    list.append(block(row(strong(name),label("+"+xp+" XP")),meter(xp,200,name+" · Club XP"),
      info(w.scans+" scans · "+(w.damage===600?"Abyssalord defeated":w.damage+" damage"))));
  }
  list.append(info(p.history.length?"Shows up to six previous weeks with club activity.":"Your first week will appear here after the reset."));
  return [stats,list];
}
async function preview(canvas,upgrade,club){
  try{
    const {drawGround}=await import("./club-hq-land.mjs?v=20261228-war1");
    if(!canvas.isConnected)return;
    const island=document.createElement("canvas");
    island.width=island.height=840;
    drawGround(island.getContext("2d"),{emblem:club.emblem,banner:document.documentElement.dataset.stBanner,level:upgrade.level,warChampion:club.warChampion===true});
    // The harbour spans both sides of the pier.
    const width=upgrade.site==="post"?510:canvas.width,height=width/2;
    const x=Math.min(840-width,Math.max(0,upgrade.x-width/2));
    const y=Math.min(840-height,Math.max(0,upgrade.y-height/2));
    canvas.getContext("2d").drawImage(island,x,y,width,height,0,0,canvas.width,canvas.height);
  }catch{canvas.hidden=true}
}
function upgrades(p,club,index,actions){
  const u=improvements[index],unlocked=p.level>=u.level;
  const art=make("canvas","cp-art");art.width=336;art.height=168;
  art.setAttribute("role","img");art.setAttribute("aria-label",u.place+" at level "+u.level);
  void preview(art,u,club);
  const previous=button("‹",()=>actions.choose(index-1),"cp-direction","Previous upgrade");
  const next=button("›",()=>actions.choose(index+1),"cp-direction","Next upgrade");
  previous.disabled=index===0;next.disabled=index===improvements.length-1;
  const name=block(label("LEVEL "+u.level+" · "+u.place),make("h3","",u.name));
  const card=make("section","ch-card cp-feature",row(previous,name,next),
    make("div","cp-window",art,make("span","cp-stamp",unlocked?"✓ Unlocked":"Preview")),
    info(u.detail),
    unlocked&&actions.visit?button("Enter HQ and visit",()=>actions.visit(u.site),"ch-primary"):
      !unlocked&&row(strong(u.xp-p.xp+" XP to go"),label(u.xp+" XP")),
    unlocked&&actions.visit&&info("Members in HQ can see you while you visit."));
  const trail=make("div","cp-trail");
  for(const [i,entry] of improvements.entries()){
    const node=button(row(make("span","cp-rank",entry.level),strong(entry.name),
      label(p.level>=entry.level?"✓ Built":entry.xp+" XP")),()=>actions.choose(i));
    node.setAttribute("aria-label","Level "+entry.level+" · "+entry.name);
    node.setAttribute("aria-pressed",String(i===index));
    trail.append(node);
  }
  return [card,info("Your club builds each upgrade automatically when it levels up."),trail];
}
export function progressPage({progress:p,club,members},page,index,actions){
  const nav=make("nav","cp-tabs");nav.setAttribute("aria-label","Club progress");
  for(const name of ["Missions","Upgrades","Records"]){
    const b=button(name,()=>actions.view(name));
    b.setAttribute("aria-pressed",String(name===page));nav.append(b);
  }
  const section=make("section","cp-page",levelCard(p),nav);
  section.setAttribute("aria-label","Club level and missions");
  const items=page==="Missions"?weekly(p,members.find(m=>m.you),actions):
    page==="Records"?records(p):upgrades(p,club,index,actions);
  section.append(...items);
  return section;
}
