import {improvements,validProgress} from "./club-progress.mjs?v=20261228-war1";
import {crest} from "./club-art.mjs?v=20261227-club2";
import {sites,gestures,createWorld,arrivalSpots} from "./club-hq-world.mjs?v=20261228-war1";
import {drawWarTable} from "./club-hq-land.mjs?v=20261228-war1";

const el=(type,cls,...children)=>{
  const node=document.createElement(type);node.className=cls;
  node.append(...children.filter(c=>c!=null&&c!==false));return node;
};
const btn=(cls,text,run,label)=>{
  const b=el("button",cls,text);b.type="button";b.onclick=run;
  if(label)b.setAttribute("aria-label",label);
  return b;
};
const line=(...items)=>el("div","hq-row",...items);
const stack=(...items)=>el("div","hq-stack",...items);
const sub=t=>el("small","",t);
const title=t=>el("strong","",t);
const note=t=>el("p","",t);
const glyph=(path)=>{
  const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");
  const p=document.createElementNS(svg.namespaceURI,"path");
  p.setAttribute("d",path);svg.append(p);return svg;
};
const cross=() => glyph("M6 6L18 18M18 6L6 18");
const atlas=() => glyph("M3 5L9 3L15 6L21 4V19L15 21L9 18L3 20ZM9 3V18M15 6V21");
const home=() => glyph("M2 11L12 3L22 11M5 10V21H10V14H14V21H19V10");
const reactions={wave:"Wave",heart:"Love",cheer:"Cheer",ready:"Ready"};
const styles={social:"Social",competitive:"Competitive",collectors:"Collector",raids:"Raider",casual:"Casual",beginner:"Beginner friendly"};
const validTile=v=>Number.isInteger(v)&&v>=0&&v<35;
function face(p){
  const icon=el("span","hq-face");
  if(p.favourite&&Object.hasOwn(window.ScanbornMonsterPortraits||{},p.favourite)){
    const src=window.ScanbornArtwork?.portrait(p.favourite,false)?.src;
    if(src){const img=el("img","");img.alt=p.favourite;img.src=src;icon.append(img)}
  }
  if(!icon.firstChild)icon.textContent=p.name.slice(0,1);
  return icon;
}
function identity(p){
  return line(face(p),stack(title(p.name+(p.you?" · You":"")),sub(p.favourite||styles[p.style]||"Seeker")));
}
const directions={ArrowUp:"up",ArrowDown:"down",ArrowLeft:"left",ArrowRight:"right",w:"up",a:"left",s:"down",d:"right"};
const lost="The visit ended because the connection was interrupted. Tap Enter Club HQ to rejoin.";
export function openHeadquarters({shell,club,self,request,snapshot,find,onClose,destination}){
  const session=crypto.randomUUID();
  const [x,y]=arrivalSpots[Math.max(0,snapshot().members.findIndex(m=>m.you))%arrivalSpots.length];
  const spawn={x,y,facing:"down"};
  const root=el("dialog","hq-view");root.id="clubHQ";
  root.setAttribute("aria-label","Club Headquarters");
  const badge=el("span","hq-badge");badge.innerHTML=crest(club.emblem);
  const count=btn("hq-count","Joining…",visitors,"Seekers here");
  const exit=btn("hq-close",cross(),()=>close(),"Leave HQ");
  const level=validProgress(snapshot().progress)?snapshot().progress.level:1;
  const kicker=el("span","hq-kicker",validProgress(snapshot().progress)?"CLUB HQ · LV "+level:"CLUB HQ");
  const header=el("header","hq-header",badge,stack(kicker,title(club.name)),count,exit);
  const canvas=el("canvas","hq-canvas");
  canvas.setAttribute("aria-label","Club island. Tap to walk or drag to move. Use the map to visit a building.");
  const hint=el("span","hq-hint","Tap to walk  ·  Drag to steer");hint.setAttribute("role","status");
  const map=btn("hq-map",line(atlas(),"Map"),directory,"HQ map");
  const stage=el("div","hq-stage",canvas,map,hint);
  const site=title("Club Plaza"),caption=sub("Meeting point");
  const enter=btn("hq-action","Enter",()=>world.activate(),"Enter destination");
  const here=line(home(),stack(caption,site),enter);
  site.setAttribute("aria-live","polite");
  const gesturesBar=el("div","hq-gestures");
  for(const [key,symbol] of Object.entries(gestures)){
    gesturesBar.append(btn("hq-emote",line(el("span","",symbol),sub(reactions[key])),()=>sendGesture(key),reactions[key]));
  }
  const controls=el("footer","hq-controls",here,gesturesBar);
  const sheet=el("section","hq-sheet"),veil=el("div","hq-veil",sheet);
  const loader=el("div","hq-loading",badge.cloneNode(true),title("Joining Club Plaza…"));
  root.append(header,stage,controls,veil,loader);
  veil.hidden=true;
  document.body.append(root);
  let stopped=false,joined=false,seq=0,channel=[],focus=null,panel="",person=null;
  let timer,nextSync=Infinity,expire,hideHint,lastActivity=Date.now(),lastSent=0,queued=null,busy=false,dirty=false,arrival=false;
  let world;
  const abort=new AbortController();
  const listen=(obj,name,f)=>obj.addEventListener(name,f,{signal:abort.signal});
  const visitor=id=>channel.find(p=>p.id===id);
  const hqMember=id=>snapshot()?.members.find(m=>m.id===id&&!m.muted);
  const doIt=(label,action,arg)=>btn("hq-action",label,()=>close(action,arg));
  const second=(label,action,arg)=>btn("",label,()=>close(action,arg));
  function alert(msg,ms=3500){
    clearTimeout(hideHint);hint.hidden=false;hint.textContent=msg;
    hideHint=setTimeout(()=>{hint.hidden=true},ms);
  }
  function back(){
    if(veil.hidden)return;
    panel="";person=null;veil.hidden=true;sheet.replaceChildren();
    header.inert=stage.inert=controls.inert=false;
    if(focus?.isConnected)focus.focus({preventScroll:true});
    else map.focus({preventScroll:true});
    focus=null;
  }
  function show(type,name,...items){
    if(!joined||stopped)return;
    if(veil.hidden)focus=document.activeElement;
    if(type!=="site")world.cancelRoute();
    world.release();
    panel=type;person=null;
    const h=el("h2","",name);h.id="hqDialogHeading";sheet.setAttribute("aria-labelledby",h.id);
    const cancel=btn("hq-close",cross(),back,"Close panel");
    sheet.replaceChildren(line(h,cancel),...items.filter(Boolean));
    sheet.scrollTop=0;
    header.inert=stage.inert=controls.inert=true;
    veil.hidden=false;cancel.focus({preventScroll:true});
  }
  function directory(){
    if(!joined)return;
    const island=el("div","hq-island"),thumb=el("canvas","");
    thumb.width=thumb.height=420;
    thumb.getContext("2d").drawImage(world.ground,0,0,420,420);
    island.append(thumb);
    const list=el("div","hq-locations");
    const pos=world.position();
    const pin=(n,p)=>{n.style.left=(p.x+.5)/.35+"%";n.style.top=(p.y+.5)/.35+"%";island.append(n)};
    for(const s of sites){
      const go=()=>{back();world.walk(s)};
      pin(btn("hq-number",String(s.index),go,"Map pin · "+s.name),s);
      list.append(btn("",line(el("b","",String(s.index)),s.name),go,"Walk to "+s.name));
    }
    pin(el("span","hq-you"),pos);
    show("map","Club island",el("div","hq-map-layout",island,list));
  }
  function memberCard(id){
    const p=visitor(id);
    if(!p)return;
    show("seeker",p.you?"Your Seeker":"In the plaza",identity(p),
      note(p.you?"Your favourite Scanborn follows you here. Change your companion in your club profile.":
        "Wave here or leave a translated message on the club board."),
      !p.you&&btn("hq-action","Wave to the plaza",()=>{back();sendGesture("wave")}),
      hqMember(id)&&second(p.you?"Edit my club profile":"View profile & safety options","profile",id));
    person=id;
  }
  function fillVisitors(){
    const list=sheet.querySelector(".hq-visitors");
    if(!list)return;
    const focused=document.activeElement?.dataset.person,scroll=sheet.scrollTop;
    list.replaceChildren(...channel.map(p=>{
      const row=btn("",identity(p),()=>memberCard(p.id),"View "+p.name);
      row.dataset.person=p.id;
      row.append(el("span","",gestures[p.emote]||"›"));
      return row;
    }));
    sheet.scrollTop=scroll;
    if(focused)Array.from(list.children).find(b=>b.dataset.person===focused)?.focus({preventScroll:true});
  }
  function visitors(){
    if(!joined)return;
    show("people","Seekers here",sub("Only members visiting HQ appear here. Leaving HQ ends your visit."),
      el("div","hq-visitors"),second("All club members","members"));
    fillVisitors();
  }
  function place(s){
    if(!joined||!veil.hidden)return;
    const state=snapshot(),mine=hqMember(self.id);
    if(!mine||state?.club?.id!==club.id){close("restricted");return}
    const goal=find("hunterClubProgress"),weekly=find("hunterClubGoalText").textContent;
    const progress=()=>{const p=el("progress","");p.max=goal.max;p.value=goal.value;p.setAttribute("aria-label",weekly);return p};
    const awards=validProgress(state.progress)&&improvements.filter(u=>u.site===s.id);
    const built=awards&&awards.filter(u=>u.level<=state.progress.level).at(-1);
    const siteInfo=built?sub("Level "+built.level+" · "+built.name+" unlocked"):null;
    const shortcut={trophy:"Records",expedition:"Missions",workshop:"Upgrades",plaza:"Missions"}[s.id];
    const view=(...children)=>show("site",s.name,siteInfo,...children,
      awards&&shortcut&&second({Records:"Club records",Upgrades:"HQ upgrades",Missions:"Weekly missions"}[shortcut],"progress",shortcut));
    switch(s.id){
      case "plaza":
        view(note("Meet your club by the fountain. Wave, catch up on the board or plan a time to play."),
          btn("hq-action","See who’s here",visitors),second("Open club board","board"),second("Post a message","post"));
        break;
      case "arena":
        view(title("Club Cup"),note("Register a squad, play your round or challenge a teammate’s squad offline."),
          doIt("Open Club Cup","cup"),note("Choose Casual in the Live Seeker Arena for a level 50 friendly battle. Share your invitation code privately."),
          doIt("Open Live Seeker Arena","arena"),second("Plan a friendly battle","schedule","battle"));
        break;
      case "war":{
        const table=el("canvas","hq-war-table");
        table.setAttribute("aria-hidden","true");
        drawWarTable(table);
        view(table,title("Club vs Club Championships"),
          note("Register a squad on Monday or Tuesday UTC. Scout the rival club and use up to three attacks a day from Wednesday to Sunday."),
          doIt("Open War Room","war"),
          club.warChampion===true&&second("View our championship banners","war","Honours"));
        break;
      }
      case "raid":{
        const boss=find("clubBossArena"),health=find("clubBossHealthLabel").textContent;
        view(title("Radiant Lavathan"),note("Weekend raid · Share attacks and defences with your club."),
          doIt("Open weekend raid","raid"),
          line(face({name:"Abyssalord",favourite:"Abyssalord"}),stack(title("Abyssalord"),sub(boss.hidden?"Weekly club hunt":health))),
          note("Fight with Blazetail. Each member gets one attempt of up to six turns per day."),
          second("View boss hunt","boss"),second("Plan a hunt","schedule","hunt"));break;
      }
      case "training":
        view(identity(mine),note("Practise at level 50 with a borrowed Scanborn. Try a series or gauntlet without changing EXP or rating."),
          doIt("Choose practice fighter","practice",mine.favourite),second("Arrange a practice match","schedule","battle"));
        break;
      case "trophy":{
        const rows=state.members.filter(m=>m.count&&!m.muted).sort((a,b)=>b.count-a.count).slice(0,3);
        view(doIt("Club Cup trophies","cup","Trophies"),doIt("Championship banners","war","Honours"),
          title(goal.value>=goal.max?"🏆  Weekly goal complete":"Weekly discoveries"),sub(weekly),progress(),
          ...rows.map(p=>line(identity(p),title(p.count+" scans"))),
          !rows.length&&note("Your club’s discoveries this week will appear here."),
          doIt("See contributions","members"));break;
      }
      case "expedition":
        view(title("This week’s expedition"),sub(weekly),progress(),note(find("hunterClubRemaining").textContent),
          doIt("View weekly hunt","weekly"),second("Plan a group scan","schedule","scan"));break;
      case "workshop":
        view(line(badge.cloneNode(true),stack(title(state.club.name),sub("Club crest · "+state.club.emblem))),
          note("Members can contribute a banner in the Seeker Token shop. The club leader chooses the crest and equipped banner."),
          mine.leader&&doIt("Choose a crest","settings"),second("Browse club banners","shop"));break;
      case "post":{
        const favourites=new Set(state.members.filter(m=>!m.muted&&m.favourite).map(m=>m.favourite));
        const names=[...favourites].sort();
        const deck=el("div","hq-gallery",...names.map(name=>stack(face({name,favourite:name}),sub(name))));
        view(title("Collectors’ showcase"),names.length?deck:note("Choose a favourite Scanborn to put it on display."),
          note("These are club favourites. Trading is closed and everything stays in your collection."),
          doIt("Pick my favourite","profile",mine.id),second("Organise a scan","schedule","scan"));break;
      }
    }
  }
  const visibility=()=>{if(document.hidden||!shell.getClientRects().length)close()};
  const watcher=new MutationObserver(visibility);
  function event(action,emote=null){
    return {session,action,seq:seq++,...(world?.position()||spawn),emote};
  }
  function leave(){
    try{void Promise.resolve(request(event("leave"))).catch(()=>{})}catch{}
  }
  function close(action,arg){
    if(stopped)return;
    stopped=true;abort.abort();watcher.disconnect();
    clearTimeout(timer);clearTimeout(expire);clearTimeout(hideHint);
    if(joined||busy)leave();
    world?.stop();channel=[];
    if(root.open)root.close();
    root.remove();
    onClose(action,arg);
  }
  function queue(ms){
    if(!joined||stopped||busy)return;
    // Steering produces an arrival on every tile. It may bring a visit
    // update forward but must never postpone an earlier one.
    const now=performance.now(),due=Math.max(now+ms,lastSent+550);
    if(due>=nextSync)return;
    clearTimeout(timer);
    nextSync=due;
    timer=setTimeout(()=>{nextSync=Infinity;void sync("sync")},due-now);
  }
  function sendGesture(kind){
    if(!joined||!Object.hasOwn(gestures,kind))return;
    queued=kind;queue(0);
  }
  async function sync(action){
    if(stopped||busy)return;
    if(document.hidden||!shell.getClientRects().length){close();return}
    if(Date.now()-lastActivity>180000){close("error","You left HQ after three minutes away. You can rejoin anytime.");return}
    busy=true;dirty=false;arrival=false;
    const outgoing=event(action,queued);
    queued=null;
    let throttled=false;
    lastSent=performance.now();
    try{
      const {players}=await request(outgoing);
      if(stopped)return;
      if(!Array.isArray(players)||players.length>30||!players.some(p=>p.you&&p.id===self.id)||
        players.some(p=>!p.id||typeof p.name!=="string"||!validTile(p.x)||!validTile(p.y)||
          !["up","left","down","right"].includes(p.facing)))throw Error("Visit unavailable");
      const changed=channel.length!==players.length||channel.some((m,i)=>m.id!==players[i].id||
        m.name!==players[i].name||m.favourite!==players[i].favourite||m.emote!==players[i].emote);
      channel=players;
      world.sync(channel);
      if(!joined){
        joined=true;loader.remove();controls.inert=false;stage.inert=false;
        const stop=sites.find(s=>s.id===destination);
        if(stop)world.walk(stop);
        else alert("Tap to walk  ·  Drag to steer",5600);
      }
      count.textContent=channel.length+" here";
      count.setAttribute("aria-description",channel.length+" visiting HQ");
      if(panel==="people"&&changed)fillVisitors();
      if(person&&!visitor(person))back();
      if(outgoing.emote)alert(gestures[outgoing.emote]+"  "+reactions[outgoing.emote]+" sent",1600);
      clearTimeout(expire);expire=setTimeout(()=>close("error",lost),14000);
    }catch(e){
      if(stopped)return;
      if(e?.code==="P0001"&&joined){throttled=true}
      else if(e?.code==="42501")close("restricted");
      else if(e?.code==="P0002")close("error","This visit expired or HQ opened on another device. Rejoin when ready.");
      else if(e?.code==="P0001")close("error","Please wait a moment before entering HQ again.");
      else close("error",lost);
    }finally{
      busy=false;
      if(!stopped)queue(throttled?1800:queued?0:arrival?700:dirty?2050:4200);
    }
  }
  try{
    root.showModal();
    stage.inert=controls.inert=true;
    world=createWorld({canvas,club,spawn,level,onPlace:place,onPerson:memberCard,
      onMove(done){
        if(!dirty||done){dirty=true;arrival=done;queue(done?500:1800)}
      },
      onLocation(s,near,target){
        site.textContent=(target||s).name;
        caption.textContent=target?"On the way":near?"You’re here":"Nearest stop";
        enter.disabled=!!target;
        enter.textContent=target?"Walking…":near?"Enter":"Walk here";
      }
    });
    watcher.observe(shell,{attributes:true,attributeFilter:["hidden","style"]});
    listen(root,"cancel",e=>{e.preventDefault();if(veil.hidden)close();else back()});
    listen(root,"close",()=>close());
    listen(veil,"click",e=>{if(e.target===veil)back()});
    listen(window,"offline",()=>close("error",lost));
    listen(window,"pagehide",()=>close());
    listen(window,"blur",world.release);
    listen(document,"visibilitychange",visibility);
    listen(root,"pointerdown",()=>{lastActivity=Date.now()});
    listen(root,"keydown",e=>{
      lastActivity=Date.now();
      e.stopPropagation();
      if(!veil.hidden||!joined||e.altKey||e.ctrlKey||e.metaKey)return;
      const dir=directions[e.key];
      if(dir){e.preventDefault();if(!e.repeat)world.move(dir)}
      if(e.key==="e")world.activate();
      if(e.key==="m")directory();
    });
    listen(root,"keyup",e=>{if(directions[e.key])world.release()});
    expire=setTimeout(()=>close("error",lost),12000);
    void sync("enter");
  }catch(e){
    abort.abort();watcher.disconnect();world?.stop();root.remove();throw e;
  }
  return {close,updateLevel(value){
    if(stopped)return;
    world.updateLevel(value);
    kicker.textContent=validProgress(snapshot().progress)?"CLUB HQ · LV "+value:"CLUB HQ";
  }};
}
