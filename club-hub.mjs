// Membership, club goals, scanning and invitations still belong to hunter-clubs.
// Render only verified club responses. No club data is stored in a game save.
import {improvements,levelCard,progressPage,validProgress} from "./club-progress.mjs?v=20261228-war1";
import {banner,crest} from "./club-art.mjs?v=20261227-club2";
import {languages,phrases} from "./club-talk.mjs?v=20261227-club2";

const styles={social:"Social",competitive:"Competitive",collectors:"Collectors",raids:"Raiders",casual:"Casual",beginner:"Beginner friendly"};
const emblems={sun:"Sun",wave:"Wave",bolt:"Bolt",leaf:"Leaf",moon:"Moon",flame:"Flame"};
const modes={private:"Invite only",open:"Open",request:"By request"};
const reactions={heart:["♥","Love"],fire:["🔥","Fire"],star:["★","Star"],clap:["👏","Clap"]};
const play={battle:"Friendly battles",hunt:"Abyssalord hunt",scan:"Group scan"};
const polls={
  focus:["What should we focus on?",["Weekly goal","Boss hunt","Friendly battles"]],
  hour:["When should we play? (UTC)",["00–08","08–16","16–24"]],
  event:["Pick our next event",["Scanning party","Practice matches","Club hunt"]]
};
const timeFormat=new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
const shortTime=new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"});
const when=date=>timeFormat.format(new Date(date));
function slots(){
  const labels={any:"All hours"};
  for(const h of ["00","06","12","18"]){
    const start=new Date();
    start.setUTCHours(+h,0,0,0);
    labels[h]=shortTime.format(start)+" – "+shortTime.format(+start+21600000);
  }
  return labels;
}
const el=(tag,css,...children)=>{
  const item=document.createElement(tag);
  if(css)item.className=css;
  item.append(...children.filter(v=>v!==undefined&&v!==null&&v!==false));
  return item;
};
const row=(...items)=>el("div","ch-row",...items);
const stack=(...items)=>el("div","ch-stack",...items);
const grid=(...items)=>el("div","ch-grid",...items);
const note=text=>el("p","ch-note",text);
const tag=text=>el("span","ch-tag",text);
const title=text=>el("h3","",text);
const card=(...items)=>el("section","ch-card",...items);
const label=(name,control)=>el("label","ch-label",name,control);
function button(text,fn,css=""){
  const b=el("button",css,text);
  b.type="button";b.onclick=fn;
  return b;
}
const primary=(text,fn)=>button(text,fn,"ch-primary");
function pick(name,values,selected){
  const s=el("select");
  s.setAttribute("aria-label",name);
  for(const [k,v] of Object.entries(values))s.append(new Option(v,k));
  if(Object.hasOwn(values,selected))s.value=selected;
  else if(Object.hasOwn(values,"any"))s.value="any";
  return s;
}
function symbol(key,css="ch-crest"){
  const s=el("span",css);
  s.innerHTML=crest(key); // The art module uses only fixed, local templates.
  return s;
}
function portrait(member,css="ch-face"){
  const s=el("span",css);
  const src=window.ScanbornArtwork?.portrait(member.favourite,false)?.src;
  if(src){
    const image=el("img");
    image.alt="";image.src=src;image.loading="lazy";
    s.append(image);
  }else s.append(member.name.slice(0,1).toUpperCase());
  return s;
}
function link(text,url){
  const a=el("a","",text);a.href=url;return a;
}

export function createHub({find,request,requestHQ,requestRaid,seekerEnding,requestCup,requestWar,typeFactor,validName,onJoined,hideShared,syncing}){
  const shell=find("hunterClubsSection"),hub=find("clubHub"),tabs=find("clubTabs");
  const body=find("clubContent"),dialog=find("clubDialog"),feedback=find("clubFeedback");
  let visit=null,raid=null,competition=null,opening=false;
  let progressView="Missions",previewIndex=0;
  function showProgress(page="Missions"){
    if(!data?.club||!validProgress(data.progress))return;
    progressView=page;
    previewIndex=Math.min(improvements.length-1,data.progress.level-1);
    select("progress");
    const menu=body.querySelector(".cp-tabs [aria-pressed=true]");
    menu.focus({preventScroll:true});
    tabs.scrollIntoView({block:"start"});
  }
  function showUpgrade(index){
    const prev=body.querySelector(".cp-direction:focus")?.getAttribute("aria-label");
    previewIndex=index;paint();
    const focus=Array.from(body.querySelectorAll(".cp-direction")).find(b=>b.getAttribute("aria-label")===prev&&!b.disabled);
    (focus||body.querySelector(".cp-direction:not(:disabled)")).focus({preventScroll:true});
    body.querySelector(".cp-tabs").scrollIntoView({block:"nearest"});
  }
  let data,browsing,tab="",busy=false,version=0,filters={},expanded=false;
  let lang=navigator.language?.split("-")[0];
  if(!Object.hasOwn(languages,lang))lang="en";
  const me=()=>data.members.find(m=>m.you);
  const member=id=>data.members.find(m=>m.id===id);
  const words=()=>phrases(lang);
  function hero(club){
    const key=club?.emblem||"sun",scene=find("clubScene");
    if(scene.dataset.crest!==key){
      scene.innerHTML=banner(key);
      scene.dataset.crest=key;
    }
    find("clubEmblem").replaceChildren(...(club?[symbol(key)]:[]));
    find("clubKicker").textContent=club?"SEEKER CLUBS":"SCANBORN";
    find("hunterClubsHeading").textContent=club?.name||"Seeker Clubs";
    find("clubCaption").textContent=club?
      styles[club.style]+"  ·  "+club.count+"/"+club.capacity+" members":"Find your next team";
  }
  function dismiss(){
    if(dialog.open)dialog.close();
    dialog.replaceChildren();
  }
  function modal(heading,...nodes){
    const close=button("×",dismiss,"ch-close");close.setAttribute("aria-label","Close");
    const h=title(heading);h.id="clubDialogHeading";
    const alert=el("div","ch-error");alert.setAttribute("role","status");
    dialog.replaceChildren(row(h,close),...nodes,alert);
    if(!dialog.open)dialog.showModal();
    dialog.scrollTop=0;
  }
  function notify(message){
    const slot=dialog.open?dialog.querySelector(".ch-error"):feedback;
    slot.textContent=message;
    if(message&&dialog.open)slot.scrollIntoView({block:"nearest"});
  }
  function clear(){
    version++;competition?.close();competition=null;raid?.close();raid=null;visit?.close();visit=null;opening=false;dismiss();data=null;browsing=null;busy=false;tab="";filters={};expanded=false;
    hub.hidden=true;hub.removeAttribute("aria-busy");delete shell.dataset.clubTab;
    tabs.replaceChildren();body.replaceChildren();feedback.textContent="";
    hero(null);
  }
  async function act(action,params={},message="",next){
    if(!data||busy)return;
    if(syncing()){notify("Refreshing the club. Try again in a moment.");return}
    const before=version;
    busy=true;hub.setAttribute("aria-busy","true");
    const control=dialog.open?dialog:hub;
    control.setAttribute("aria-busy","true");
    notify("");
    let joined=false;
    try{
      const payload=data.club?{club:data.club.id,...params}:params;
      const fresh=await request(action,payload);
      if(before!==version)return;
      if(action==="browse"&&!fresh.club){
        filters=params;browsing=fresh;dismiss();select("discover");
      }else if(action==="join"&&fresh.club){
        joined=true;dismiss();filters={};
      }else{
        if(fresh.club?.id!==data.club?.id){hideShared();return}
        if(action==="read")filters=params;
        else if(!fresh.club)filters={};
        dismiss();show(fresh,next);
        notify(message);
      }
    }catch(e){
      if(before!==version)return;
      if(e?.code==="P0001")notify(action==="apply"?
        "Request limit reached. Check your applications or try later this week.":
        e.message==="Meetup limit reached."?"Up to 3 upcoming meetups per member and 12 per club.":"Please wait five seconds between posts.");
      else if(e?.code==="22023")notify("Check the details and try again. If the listing changed, refresh your club.");
      else if(e?.code==="42501"||action==="read"||data.club)hideShared();
      else notify("Couldn’t confirm that change. Refresh before trying again.");
    }finally{
      if(before===version){busy=false;hub.removeAttribute("aria-busy");control.removeAttribute("aria-busy")}
    }
    if(joined&&version===before)await onJoined();
  }

  const browse=(params={})=>act(data.club?"browse":"read",params);
  function browseFilters(){
    const query=el("input");query.type="search";query.placeholder="Club listing name";query.maxLength=48;query.value=filters.query||"";
    const style=pick("Play style",{any:"All styles",...styles},filters.style);
    const language=pick("Club language",{any:"All languages",...languages},filters.language);
    const hours=pick("Active hours",slots(),filters.hours);
    const mode=pick("Membership",{any:"All clubs",open:"Open",request:"By request"},filters.mode);
    const submit=primary("Show clubs",()=>browse({query:query.value.trim(),style:style.value,language:language.value,hours:hours.value,mode:mode.value,page:0}));
    query.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();submit.click()}};
    modal("Find a club",label("Search",query),grid(label("Play style",style),label("Language",language)),label("Active hours · your time",hours),label("Membership",mode),
      grid(button("Reset",()=>browse()),submit));
  }
  function invite(item){
    const approved=item.request==="approved",apply=item.mode==="request"&&!approved;
    const name=el("input");
    name.value=item.requestName||find("hunterClubAlias").value;
    name.minLength=2;name.maxLength=24;name.required=true;name.readOnly=approved;
    name.autocomplete="off";
    const confirm=primary(apply?"Send request":"Join club",()=>{
      if(!name.reportValidity())return;
      if(!validName(name.value,"player"))return notify("Use a game nickname with letters, spaces and up to four digits.");
      act(apply?"apply":"join",{id:item.id,name:name.value.trim()},apply?"Request sent. Return here to check for approval.":"");
    });
    modal(item.name,row(symbol(item.emblem),stack(styles[item.style],item.count+"/"+item.capacity+" members")),
      label("Your Seeker name",name),
      note("Use a fantasy nickname. Never include contact details. "+(apply?"The leader will see this name. You choose whether to join after approval.":"Members can see your nickname, weekly count and club profile. You can belong to one club at a time.")),
      confirm,approved&&button("Withdraw request",()=>act("cancel",{id:item.id},"Request withdrawn.")));
  }
  function directory(){
    const results=data.club?browsing:data;
    if(data.club)body.append(button("‹ Back to my club",()=>select("manage")),note("Browsing only. Your membership stays the same."));
    const filtered=Object.keys(filters).some(k=>k!=="page"&&filters[k]&&filters[k]!=="any");
    body.append(row(title(filtered?"Search results":"Discover clubs"),button("Search & filter",browseFilters,"ch-link")));
    if(filtered)body.append(button("Clear filters ×",()=>browse(),"ch-link"));
    if(!results.directory.length){
      body.append(card(title(filtered?"No matches":"No listed clubs yet"),
        note(filtered?"Try a different language or play style.":"Create a club and choose Open or By request in Club settings. Private groups can still use invite codes."),
        filtered?button("Browse all clubs",()=>browse()):!data.club&&primary("Create a club",()=>select("create"))));
    }
    const list=el("div","ch-directory");
    for(const item of results.directory){
      const pending=item.request==="pending",approved=item.request==="approved";
      const btn=pending?button("Withdraw",()=>act("cancel",{id:item.id},"Request withdrawn.")):
        primary(approved?"Accept":item.mode==="open"?"Join":"Apply",()=>invite(item));
      if(item.count>=item.capacity&&!pending){btn.disabled=true;btn.textContent="Full"}
      btn.setAttribute("aria-label",btn.textContent+" · "+item.name);
      const meta=[styles[item.style],languages[item.language]||"International",slots()[item.hours]].join("  ·  ");
      const status=pending?"Pending":approved?"Approved":modes[item.mode];
      list.append(card(row(symbol(item.emblem),stack(title(item.name),note(meta))),
        row(el("span","ch-flex",tag(status),el("small","",item.count+"/"+item.capacity+" members")),!data.club&&btn)));
    }
    body.append(list);
    const page=filters.page||0;
    if(page||results.more){
      const jump=p=>{void browse({...filters,page:p});tabs.scrollIntoView({block:"nearest"})};
      body.append(row(page?button("Previous",()=>jump(page-1)):null,note("Page "+(page+1)),results.more?button("Next",()=>jump(page+1)):null));
    }
    body.append(note("Active hours are shown in your time zone. Only clubs that opt in appear here."));
  }
  function profile(m){
    const mine=m.you;
    const identity=row(portrait(m,"ch-face ch-large"),stack(tag(m.leader?"Club leader":"Member"),
      title(m.favourite||"No favourite yet"),note(styles[m.style])));
    const controls=[];
    if(mine){
      const names=[...(window.ScanbornArtwork?.names||Object.keys(window.ScanbornMonsterPortraits||{}))].sort();
      const fav=pick("Favourite Scanborn",{"":"No favourite",...Object.fromEntries(names.map(n=>[n,n]))},m.favourite);
      fav.onchange=()=>identity.firstChild.replaceWith(portrait({...m,favourite:fav.value},"ch-face ch-large"));
      const style=pick("Your play style",styles,m.style);
      controls.push(label("Favourite Scanborn",fav),label("Your play style",style),
        note("Only your club can see this card. Picking a favourite doesn’t share your collection."),
        primary("Save profile",()=>act("profile",{favourite:fav.value,style:style.value},"Club profile saved.")));
    }else{
      if(!m.muted)controls.push(primary("Mention on board",()=>compose(m)));
      controls.push(button(m.muted?"Unmute member":"Mute member",()=>act(m.muted?"unmute":"mute",{id:m.id},m.muted?"Member unmuted.":"Messages and reactions muted.")),
        link("Private safety report","player-safety.html"),link("Manage club blocks","club-blocking.html"));
    }
    modal(m.name,identity,m.id===data.championId&&!m.muted?tag("Club Champion"):"",grid(stack(tag("This week"),el("strong","",m.count+" scans")),
      stack(tag("Joined"),el("strong","",new Date(m.joinedAt).toLocaleDateString()))),...controls);
  }
  function roster(){
    if(!data?.club)return false;
    const members=data.members.slice();
    if(find("hunterClubMemberSort").value==="discoveries")members.sort((a,b)=>b.count-a.count);
    const items=members.map(m=>{
      const b=button(portrait(m),()=>profile(m),"ch-person");
      b.append(stack(el("strong","",m.name+(m.you?" · You":"")),el("small","",
        [m.id===data.championId&&!m.muted?"Club Champion":"",m.leader?"Leader":styles[m.style],m.favourite,m.muted?"Muted":""].filter(Boolean).join(" · "))),
        stack(el("strong","ch-count",m.count),el("small","","scans")),el("span","ch-arrow","›"));
      return el("li","",b);
    });
    find("hunterClubRoster").replaceChildren(...items);
    return true;
  }
  function translate(){
    const choice=pick("Message language",languages,lang);
    choice.onchange=()=>{lang=choice.value;dismiss();paint()};
    modal("Translate messages",label("Message language",choice),note("Everyone sees the same preset messages in their chosen language. Club and Seeker names stay the same."));
  }
  function compose(target){
    const submit=phrase=>act("post",{phrase,...(target?{target:target.id}:{})},"Posted to the club.","board");
    const buttons=Object.entries(words()).map(([key,text])=>{
      const b=button(text,()=>submit(key));b.lang=lang;return b;
    });
    modal(target?"Mention "+target.name:"Post to the board",
      note("Tap a phrase to share it with your whole club for seven days. Members can translate it."),
      grid(...buttons),button("Change message language",translate));
  }
  function schedule(kind="hunt"){
    const activity=pick("Activity",play,typeof kind==="string"?kind:"hunt");
    const time=el("input");time.type="datetime-local";time.required=true;
    const local=ms=>{const t=new Date(ms);return new Date(+t-t.getTimezoneOffset()*60000).toISOString().slice(0,16)};
    time.min=local(Date.now()+60000);time.max=local(Date.now()+604800000);
    time.value=local(Math.ceil((Date.now()+3600000)/1800000)*1800000);
    modal("Plan a meetup",label("Activity",activity),label("Your local time",time),
      note("Choose a time in the next seven days. Members will see the invitation in their own time zone."),
      primary("Post meetup",()=>{
        if(!time.reportValidity())return;
        const t=+new Date(time.value);
        if(!Number.isFinite(t)||local(t)!==time.value||t<=Date.now()||t>Date.now()+604800000)return notify("Choose a valid time in the next seven days.");
        act("post",{phrase:activity.value,startsAt:new Date(t).toISOString()},"Meetup posted.","board");
      }));
  }
  function message(post){
    const sender=member(post.author),target=member(post.target);
    if(!sender||sender.muted||!Object.hasOwn(words(),post.phrase))return null;
    const head=button(portrait(sender),()=>profile(sender),"ch-sender");
    head.append(el("strong","",sender.name),sender.you?" · You":"");
    const line=el("p","ch-text",target&&!target.muted?el("strong","","@"+target.name+" "):null,words()[post.phrase]);
    line.lang=lang;
    const item=card(row(head,el("time","",when(post.createdAt))),line);
    if(post.startsAt)item.append(el("strong","ch-time",when(post.startsAt)+" · your time"));
    const reacts=el("div","ch-reactions");
    for(const [key,[symbol,name]] of Object.entries(reactions)){
      const mine=post.mine===key,total=post.reactions[key]||0;
      const b=button(el("span","",symbol),()=>act("react",{id:post.id,reaction:mine?"":key}));
      if(total)b.append(String(total));
      b.setAttribute("aria-pressed",String(mine));b.setAttribute("aria-label",name+" · "+total);
      reacts.append(b);
    }
    if(!sender.you)reacts.append(button("Reply",()=>compose(sender),"ch-link"));
    item.append(reacts);
    return item;
  }
  function vote(poll){
    const [heading,options]=polls[poll.topic];
    const total=poll.counts.reduce((a,b)=>a+b,0);
    const panel=card(row(tag("Club vote"),note(total+(total===1?" vote":" votes"))),title(heading));
    const lines=stack();
    options.forEach((answer,choice)=>{
      const active=poll.mine===choice;
      const b=button((active?"✓ ":"")+answer,()=>act("vote",{id:poll.id,choice},"Vote saved."),"ch-vote");
      b.setAttribute("aria-pressed",String(active));
      b.append(el("strong","",poll.counts[choice]));
      b.style.setProperty("--portion",Math.round(poll.counts[choice]*100/(total||1))+"%");
      lines.append(b);
    });
    panel.append(lines);
    return panel;
  }
  function fromHQ(action,arg){
    if(!data?.club)return;
    const show=key=>{select(key);tabs.scrollIntoView({block:"start"})};
    if(action==="cup"||action==="war")void enterCompetition(action,arg);
    else if(action==="raid")void enterRaid();
    else if(action==="progress")showProgress(arg);
    else if(action==="profile"){
      const m=member(arg);
      if(m&&!m.muted)profile(m);
      else show("members");
    }else if(action==="schedule"){show("board");schedule(arg)}
    else if(action==="post"){show("board");compose()}
    else if(action==="boss"||action==="weekly"){
      select("hunts");
      const arena=find("clubBossArena");
      (action==="boss"&&!arena.hidden?arena:find("clubTabs")).scrollIntoView({block:"start"});
    }else if(action==="arena"||action==="practice"){
      window.showSection("battleSection");
      if(find("battleSection").style.display!=="block")return;
      if(action==="practice"&&arg){
        const s=find("drillPick"),o=Array.from(s.options).find(o=>o.textContent===arg);
        if(o)s.value=o.value;
      }
      find(action==="arena"?"liveSeekerArenaButton":"openDrills").click();
    }else if(action==="shop"){
      window.showSection("marketplaceSection","tokens");
      if(find("marketplaceSection").style.display==="block"){
        find("stShowStyles")?.click();
        find("stClubNote")?.scrollIntoView({block:"center"});
      }
    }
    else if(action==="settings"&&me().leader){show("manage");settings()}
    else if(["board","manage","members"].includes(action))show(action);
  }
  async function enterCompetition(mode,page){
    const war=mode==="war",send=war?requestWar:requestCup;
    const label=war?"War Room":"Club Cup";
    if(visit||raid||competition||opening||!send||!data?.club||busy)return;
    const before=version,club=data.club.id;
    opening=true;
    try{
      notify("Opening the "+label+"…");
      const open=war?(await import("./club-war.mjs?v=20261228-war1")).openWar:
        (await import("./club-cup.mjs?v=20261228-war1")).openCup;
      if(before!==version||data?.club?.id!==club||document.hidden||!shell.getClientRects().length)return;
      notify("");
      competition=open({shell,page,typeFactor,emblem:data.club.emblem,request:(event,signal)=>send(club,event,signal),onClose(reason){
        competition=null;
        if(before!==version||data?.club?.id!==club)return;
        if(reason==="restricted")hideShared();
        else if(reason)notify(reason);
      }});
    }catch{
      if(before===version)notify("The "+label+" couldn’t open. Check your connection and try again.");
    }finally{if(before===version)opening=false}
  }
  function raidGate(){
    const art=el("img","");art.alt="";art.src="assets/radiant/portraits/lavathan.webp?v=1";
    const gate=button(row(art,stack(tag("WEEKEND RAID"),title("Radiant Lavathan"),
      note("Shared battle · Up to 30 Seekers")),el("span","ch-arrow","›")),enterRaid,"cr-gate");
    gate.setAttribute("aria-label","Open weekend raid");
    return gate;
  }
  async function enterRaid(){
    if(visit||competition||raid||opening||!requestRaid||!data?.club||busy)return;
    const before=version,club=data.club.id;
    opening=true;
    try{
      notify("Opening the Raid Portal…");
      const {openRaid}=await import("./club-raid.mjs?v=20261228-ending1");
      if(before!==version||data?.club?.id!==club||document.hidden||!shell.getClientRects().length)return;
      notify("");
      raid=openRaid({shell,seekerEnding,request:(event,signal)=>requestRaid(club,event,signal),onClose(reason){
        raid=null;
        if(before!==version||data?.club?.id!==club)return;
        if(reason==="restricted")hideShared();
        else if(reason)notify(reason);
      }});
    }catch{
      if(before===version)notify("Raid Portal unavailable. Check your connection and try again.");
    }finally{if(before===version)opening=false}
  }
  async function enterHQ(destination){
    if(visit||competition||raid||opening||!requestHQ||!data?.club||busy)return;
    const before=version,club=data.club.id;
    opening=true;
    try{
      notify("Opening headquarters…");
      const {openHeadquarters}=await import("./club-hq.mjs?v=20261228-knockturn1");
      if(version!==before||data?.club?.id!==club||document.hidden||!shell.getClientRects().length)return;
      notify("");
      visit=openHeadquarters({
        shell, club:data.club, self:me(), destination, request:event=>requestHQ(club,event),
        snapshot:()=>data, find, onClose(action,arg){
          visit=null;
          if(version!==before||data?.club?.id!==club)return;
          if(action==="restricted"){hideShared();return}
          if(action==="error"){notify(arg);return}
          if(action)fromHQ(action,arg);
        }
      });
    }catch{
      if(version===before)notify("Headquarters couldn’t open. Check your connection and try again.");
    }finally{if(version===before)opening=false}
  }
  function board(){
    if(requestHQ){
      const gate=button(row(symbol(data.club.emblem),stack(title("Enter Club HQ"),note("Visit the island · Visible to your club while inside")),
        el("span","ch-arrow","›")),()=>enterHQ(),"ch-gate");
      gate.setAttribute("aria-label","Enter Club HQ");
      body.append(gate);
    }
    if(validProgress(data.progress))body.append(levelCard(data.progress,()=>showProgress()));
    if(requestWar){
      const gate=button(row(el("span","cw-flag"),stack(tag("Club vs Club"),title("War Room"),
        note("Seasonal championship · Battle board")),el("span","ch-arrow","›")),()=>enterCompetition("war"),"cc-gate cw-gate");
      gate.setAttribute("aria-label","Open War Room");
      body.append(gate);
    }
    if(requestCup){
      const gate=button(row(el("span","cc-medal"),stack(tag("Weekly tournament"),title("Club Cup"),
        note("Offline challenges · Standings · Trophies")),el("span","ch-arrow","›")),()=>enterCompetition("cup"),"cc-gate");
      gate.setAttribute("aria-label","Open Club Cup");
      body.append(gate);
    }
    if(requestRaid)body.append(raidGate());
    const key=data.announcement;
    if(key&&Object.hasOwn(words(),key)){
      const text=el("strong","",words()[key]);text.lang=lang;
      body.append(el("aside","ch-pin",tag("Pinned by leader"),text));
    }
    const upcoming=data.messages.filter(m=>m.startsAt&&+new Date(m.startsAt)>Date.now()&&!member(m.author)?.muted).sort((a,b)=>Date.parse(a.startsAt)-Date.parse(b.startsAt));
    if(upcoming.length){
      const next=upcoming[0];
      body.append(button(stack(tag("Next meetup"),el("strong","",play[next.phrase]+" · "+when(next.startsAt))),
        ()=>modal("Upcoming meetups",note("All times shown in your time zone."),...upcoming.map(m=>stack(title(play[m.phrase]),note(when(m.startsAt)+" · "+member(m.author)?.name)))),"ch-meet"));
    }
    body.append(grid(primary("＋  Post message",()=>compose()),button("Plan meetup",schedule)));
    if(data.poll)body.append(vote(data.poll));
    const language=button(languages[lang]+" ▾",translate,"ch-link");
    language.setAttribute("aria-label","Message language · "+languages[lang]);
    body.append(row(title("Club board"),language));
    const messages=data.messages.map(message).filter(Boolean);
    if(!messages.length&&me().leader&&data.club.count===1){
      body.append(card(title("Bring your club together"),
        note(data.club.mode!=="private"?"Share a private invitation or let new members find "+data.club.publicName+" in discovery.":
          data.club.canList?"Choose Open or By request in Club settings to appear in discovery, or share a private invite.":"Share a private invite with your group."),
        primary("Invite & manage",()=>select("manage"))));
    }else if(!messages.length)body.append(card(title("Start the conversation"),note("Welcome a new member or set a time for the next hunt."),button(words().hello,()=>compose())));
    else body.append(...messages.slice(0,expanded?40:6));
    if(messages.length>6)body.append(button(expanded?"Show fewer":"Earlier posts",()=>{expanded=!expanded;paint()}));
    body.append(note("Club members only · Updates every 30 seconds · Last 7 days"),link("Report a concern privately","player-safety.html"));
  }

  function settings(){
    const c=data.club;
    const mode=pick("Who can join",modes,c.mode),style=pick("Club style",styles,c.style);
    const hours=pick("Active hours",slots(),c.hours);
    const language=pick("Club language",{any:"International",...languages},c.language);
    let emblem=c.emblem;
    const tiles=el("div","ch-crests");
    function draw(){
      tiles.replaceChildren(...Object.entries(emblems).map(([key,text])=>{
        const b=button(symbol(key),()=>{emblem=key;draw()});
        b.setAttribute("aria-pressed",String(key));b.setAttribute("aria-label",text);return b;
      }));
    }
    draw();
    if(!c.canList&&c.mode==="private")mode.disabled=true;
    const visibility=note("");
    mode.onchange=()=>{
      visibility.textContent=mode.disabled?"Only a new club with just the leader and eligible names can opt into discovery. This group can use private invites.":
        mode.value==="private"?"Hidden from discovery. Use private invite codes. Switching back to private can prevent relisting after others join.":
        "Your public listing uses a generated name. New members see your club name, roster and weekly progress. Existing invite codes still work.";
    };
    mode.onchange();
    modal("Club settings",tiles,label("Who can join",mode),visibility,grid(label("Club style",style),label("Language",language)),
      label("Active hours · your time",hours),
      primary("Save settings",()=>act("settings",{emblem,style:style.value,language:language.value,hours:hours.value,mode:mode.value},"Club settings saved.")));
  }
  function announce(){
    const phrase=pick("Announcement",{"":"No announcement",...words()},data.announcement||"");
    modal("Pin a message",label("Announcement",phrase),primary("Save announcement",()=>act("announce",{phrase:phrase.value},"Announcement updated.")));
  }
  function newPoll(){
    const topic=pick("Question",{"":"Choose a question",...Object.fromEntries(Object.entries(polls).map(([k,v])=>[k,v[0]]))},"");
    const answers=note("");
    topic.onchange=()=>answers.textContent=polls[topic.value]?.[1].join("  /  ")||"";
    modal("Start a poll",label("Question",topic),answers,primary("Open voting",()=>{
      if(!topic.value)return notify("Choose a question first.");
      act("poll",{topic:topic.value},"Poll opened.","board");
    }));
  }
  function manage(){
    const c=data.club;
    body.append(card(row(symbol(c.emblem),stack(title(c.mode==="private"?"Private club":c.publicName),note(
      [modes[c.mode],languages[c.language]||"International",slots()[c.hours]].join(" · ")))),
      c.mode!=="private"&&note("This is how your club appears in discovery.")));
    body.append(button("Browse clubs",()=>browse()));
    if(!me().leader)return;
    const poll=data.poll?button("Close poll",()=>modal("Close voting?",note("This removes the current poll and its results."),primary("Close poll",()=>act("poll",{topic:""},"Voting closed.")))):button("Start poll",newPoll);
    body.append(primary("Club settings",settings),grid(button("Pin message",announce),poll));
    if(data.requests.length){
      body.append(title("Membership requests"));
      for(const req of data.requests)body.append(card(row(el("strong","",req.name),note(when(req.createdAt))),
        grid(button("Decline",()=>act("decline",{id:req.id},"Request declined.")),
          primary("Approve",()=>act("approve",{id:req.id},"Approved. This Seeker can now join.")))));
    }
  }
  function paint(){
    if(tab==="progress"&&!validProgress(data.progress))tab="board";
    body.replaceChildren();shell.dataset.clubTab=tab;
    const choices=data.club?{board:"Board",members:"Members",hunts:"Hunts",manage:"Club"+(data.requests.length?" · "+data.requests.length:"")}:
      {discover:"Discover",invite:"Invite code",create:"Create"};
    tabs.replaceChildren(...Object.entries(choices).map(([key,text])=>{
      const b=button(text,()=>select(key));
      b.setAttribute("aria-pressed",String(tab===key||key==="board"&&tab==="progress"));return b;
    }));
    if(tab==="discover")directory();
    if(tab==="invite")body.append(title("Join by invite code"));
    if(tab==="create")body.append(title("Create a club"),note("Your club starts private. Choose how to list it in Club settings before inviting others."));
    if(tab==="members")body.append(primary("Edit my club profile",()=>profile(me())));
    if(tab==="manage")manage();
    if(tab==="board")board();
    if(tab==="hunts"){
      body.append(title("Team up this week"));
      if(requestRaid)body.append(raidGate());
      if(validProgress(data.progress))body.append(levelCard(data.progress,()=>showProgress()));
    }
    if(tab==="progress")body.append(progressPage(data,progressView,previewIndex,{
      view:page=>showProgress(page),choose:showUpgrade,visit:requestHQ&&enterHQ,
      scanner:()=>window.showSection("scannerSection"),boss:()=>fromHQ("boss")
    }));
  }
  function select(key){
    tab=key;feedback.textContent="";find("hunterClubStatus").textContent="";paint();
  }
  function show(fresh,next){
    const member=!!fresh.club;
    const changed=data?.club?.id!==fresh.club?.id || !data;
    if(changed){competition?.close();competition=null;raid?.close();raid=null;visit?.close();visit=null;dismiss();expanded=false;tab="";browsing=null}
    const same=!changed&&JSON.stringify(data)===JSON.stringify(fresh);
    const levelUp=!changed&&validProgress(data?.progress)&&validProgress(fresh.progress)&&
      fresh.progress.level>data.progress.level;
    data=fresh;
    if(next==="open"){tab="";feedback.textContent=""}
    if(visit)visit.updateLevel(validProgress(data.progress)?data.progress.level:1);
    if(!tab)tab=member?"board":find("hunterClubInvite").value?"invite":"discover";
    if(member&&["board","hunts","members","manage"].includes(next))tab=next;
    hero(data.club);
    hub.hidden=false;
    if(levelUp){
      const upgrade=improvements[data.progress.level-2];
      feedback.textContent="Club level "+upgrade.level+" reached! "+upgrade.name+" is now at "+upgrade.place+".";
    }
    if(!same||next||shell.dataset.clubTab!==tab||tab==="board"&&data.messages.some(m=>m.startsAt))paint();
    roster();
  }
  return {show,clear,roster,busy:()=>busy,filters:()=>filters};
}
