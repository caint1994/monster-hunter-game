// The server supplies only weekly squad aliases for rivals. The board has
// no profile lookup, direct messages or trusted client-side scoring.
import {validWeek,validMonster,validBattle,openCompetition,ui} from "./club-competition.mjs?v=20261228-war1";
import {crest} from "./club-art.mjs?v=20261227-club2";
const {node,row,stack,tag,hint,note,name,title,card,button,main,face,squad,date}=ui;
const divisions=["Bronze","Silver","Gold","Diamond","Master"];
const count=n=>Number.isInteger(n)&&n>=0;
const named=p=>typeof p?.name==="string"&&p.name.length>0;
const side=p=>named(p)&&divisions.includes(p.division)&&count(p.points);
const club=p=>side(p)&&count(p.size)&&p.size<=30&&count(p.stars);
const team=p=>named(p)&&count(p.wins)&&count(p.attacks)&&p.wins<=p.attacks&&
  Array.isArray(p.team)&&p.team.length>=1&&p.team.length<=3&&p.team.every(m=>validMonster(m)&&m.level===50);
export function validWar(s){
  return !!s&&validWeek(s.week)&&validWeek(s.day)&&count(s.season)&&s.season>=1&&
    count(s.weekNo)&&s.weekNo>=1&&s.weekNo<=4&&count(s.used)&&s.used<=3&&
    [s.now,s.drawAt,s.endsAt,s.seasonEnd].every(v=>typeof v==="string"&&Number.isFinite(Date.parse(v)))&&
    typeof s.applied==="boolean"&&typeof s.locked==="boolean"&&
    ["signup","active","bye","inactive"].includes(s.status)&&club(s.home)&&
    (s.status==="active"?club(s.away)&&s.home.size>0&&s.away.size>0:s.away===null)&&
    ["members","targets","ladder","roster","trophies","history"].every(k=>Array.isArray(s[k]))&&
    s.members.length<=30&&s.members.filter(m=>m?.you).length<=1&&
    s.members.every(m=>team(m)&&typeof m.you==="boolean"&&count(m.stars))&&
    s.targets.length<=30&&s.targets.every(p=>team(p)&&typeof p.id==="string")&&
    s.roster.every(m=>validMonster(m)&&typeof m.id==="string"&&typeof m.eligible==="boolean")&&
    s.ladder.every(p=>side(p)&&typeof p.you==="boolean"&&[p.rank,p.wins,p.draws,p.losses].every(count))&&
    s.trophies.every(t=>named(t)&&count(t.season)&&typeof t.you==="boolean"&&divisions.includes(t.division))&&
    s.history.every(h=>count(h?.season)&&count(h.weekNo)&&["Victory","Defeat","Draw","Idle","Bye"].includes(h.result))&&
    (s.match===null||validBattle(s.match)&&s.match.clubWar===true&&s.match.ranked===false);
}

const avg=(stars,size)=>size?(stars/size).toFixed(2):"0.00";
const plural=(n,what)=>n+" "+what+(n===1?"":"s");
const mine=s=>s.members.find(p=>p.you);
export function warLead({home,away}){
  if(!away)return null;
  // Compare the actual fractions. Rounded display averages can hide a lead.
  return Math.sign(home.stars*away.size-away.stars*home.size);
}
export function attackOrder(s,target){
  if(!s||!target||s.status!=="active"||!mine(s)||s.locked||s.match?.phase==="active"||
     s.used>=3||!s.targets.some(p=>p.id===target))return null;
  return {action:"attack",week:s.week,day:s.day,opponent:target,slot:s.used+1};
}
function badge(emblem){
  const art=node("span","cw-badge");
  // crest() chooses from the site's fixed emblem palette.
  art.innerHTML=crest(emblem);
  return art;
}
function pennant(){
  const flag=node("span","cw-flag");flag.setAttribute("aria-hidden","true");return flag;
}
function division(label){return node("span","cw-tier cw-"+label,label)}
function season(s){return "Season "+s.season+" · Week "+s.weekNo+" of 4"}
function rulebook(){
  return node("details","cc-card",node("summary","","How Club Wars work"),
    note("Register each Monday or Tuesday UTC. Even one squad can represent a club. We match clubs by turnout and past results, favouring new rivals. An unpaired club gets a bye and no points."),
    note("Wednesday to Sunday, use your registered squad to attack an AI copy of any visible rival. You need a connection. The other Seeker can be offline. You can face the same squad again."),
    note("Starting an attack spends one of three daily attempts. Finish before midnight UTC. A win earns 3 stars, a draw 1. A loss, concession or unfinished attack earns none."),
    note("The club with more stars per registered Seeker wins 3 league points. A scoring tie earns 1 point each. Two clubs on zero get none."),
    note("Wars never award items, currency or XP. Your collection, Club Cup and Founders rating stay unchanged."));
}
function warPanels({load,paint,active,startBattle,submit},emblem,typeFactor){
  let chosen=null,lastBattle=null;
  function field(s){
    const {home,away}=s;
    const lead=warLead(s);
    const symbol=away?.name.split(" ")[0].toLowerCase();
    const flag=(p,own)=>stack(own?badge(emblem):p?badge(symbol==="vanguard"?"moon":symbol):node("span","cw-unknown","?"),
      name(p?.name||"Rival pending"),p?division(p.division):hint(s.status==="signup"?"Draw on Wednesday":"Next week"));
    const centre=away?stack(node("b","cw-versus","VS"),tag(lead===0?"Level":lead>0?"Ahead":"Behind")):pennant();
    const stage=node("section","cw-field",tag(season(s)),node("div","cw-pair",flag(home,true),centre,flag(away,false)));
    if(away){
      const score=p=>stack(node("b","cw-score",avg(p.stars,p.size)),hint(p.stars+" ★ / "+plural(p.size,"Seeker")));
      stage.append(node("div","cw-pair cw-totals",score(home),tag("★ per\nSeeker"),score(away)));
      const bar=node("div","cw-line");
      bar.style.setProperty("--lead",((home.stars+away.stars)?100*home.stars*away.size/(home.stars*away.size+away.stars*home.size):50)+"%");
      stage.append(bar);
    }else stage.append(hint(s.status==="signup"?"Draw · "+date(s.drawAt):"Next registration · "+date(s.endsAt)));
    return stage;
  }
  function lineUp(s){
    const me=mine(s),out=[];
    if(s.locked)out.push(card(title("Already registered"),note("Your entry stays with your original club. Register here from "+date(s.endsAt)+".")));
    else if(s.status==="signup"&&!me)out.push(card(row(title("Defend your club"),tag(s.home.size+" / 30")),
      note("Pick up to three Scanborn for attack and defence. Everyone battles at level 50 without items or equipment."),
      main("Choose defence squad",()=>load({action:"roster"})),hint("Open to every eligible member · One squad per week")));
    if(s.status==="bye"||s.status==="inactive")out.push(card(title(s.status==="bye"?"A bye this week":"No squad entered"),
      note(s.status==="bye"?"There was no opponent for your club. No league points are awarded for a bye.":"Registration closed before your club fielded a squad."),hint("Next registration · "+date(s.endsAt))));
    if(me)out.push(card(row(title("Your squad"),tag("Locked · Lv 50")),squad(me.team),
      hint(s.status==="signup"?"Your first Scanborn leads. Come back after the draw to choose a rival.":"This squad attacks and defends until the week ends.")));
    return out;
  }
  function scout(me,rival){
    if(!me||!typeFactor)return null;
    const lead=rival.team[0];
    const counter=me.team.find(m=>m.elements.some(t=>typeFactor(t,lead.elements)>1));
    return hint(counter?counter.name+" has a type advantage against "+lead.name+".":"No type advantage against "+lead.name+". Check another squad or plan around its lead.");
  }
  function warTable(s){
    const me=mine(s);
    const cards=[];
    if(lastBattle&&!active()&&s.used===lastBattle.used){
      cards.push(node("div","cw-report",name(lastBattle.opponent+" · "+lastBattle.result),
        tag(lastBattle.result==="Victory"?"+3 stars":lastBattle.result==="Draw"?"+1 star":"0 stars")));
    }
    if(active()){
      cards.push(card(tag("Attack in progress"),title(s.match.opponent+" · Turn "+s.match.turn),
        main("Resume attack",startBattle),hint("Finish before 00:00 UTC. This attack is already counted."),
        button("Concede attack",()=>{if(window.confirm("End this attack with zero stars? Your attempt will stay used."))void submit("exit")})));
    }
    const reset=Date.parse(s.day+"T00:00:00Z")+86400000;
    const info=!me?"Spectating · Register next week to attack":s.used===3?"No attacks left today":plural(3-s.used,"attack")+" left";
    const table=card(row(title("Rival squads"),tag(info)),
      hint((reset===Date.parse(s.endsAt)?"War ends · ":"Attacks reset · ")+date(reset)));
    if(!s.targets.length){
      table.append(note("No opposing squads are available to you right now."));
      return [...cards,table];
    }
    const selected=s.targets.find(p=>p.id===chosen)||s.targets[0];
    const index=s.targets.indexOf(selected);
    const rail=node("div","cw-targets");
    const select=p=>{
      chosen=p.id;paint();
      const pin=document.querySelector("#clubWar .cw-targets [aria-pressed=true]");
      pin?.focus({preventScroll:true});
    };
    const base=Math.floor(index/4)*4;
    for(const p of s.targets.slice(base,base+4)){
      const b=button(stack(face(p.team[0]),name(p.name)),()=>select(p),"cw-pin","Inspect "+p.name);
      b.setAttribute("aria-pressed",String(p===selected));rail.append(b);
    }
    if(s.targets.length>4){
      const prev=button("‹",()=>select(s.targets[base-4]),"cc-icon","Previous squads");
      const next=button("›",()=>select(s.targets[base+4]),"cc-icon","Next squads");
      prev.disabled=base===0;next.disabled=base+4>=s.targets.length;
      table.append(row(prev,hint((base+1)+"–"+Math.min(base+4,s.targets.length)+" of "+s.targets.length+" squads"),next));
    }
    table.append(rail,row(name(selected.name),hint("Your club · "+plural(selected.wins,"win")+" in "+plural(selected.attacks,"attack"))),
      squad(selected.team));
    const tip=scout(me,selected);
    if(tip)table.append(tip);
    const order=attackOrder(s,selected.id);
    if(order)table.append(main("Attack "+selected.name+" · "+order.slot+"/3",()=>load(order)),
      hint("Uses one attack now · AI defence · Finish by 00:00 UTC"));
    cards.push(table);
    return cards;
  }
  function teamRanks(s){
    const board=card(row(title("Contributions"),tag("Week "+s.weekNo)),hint("Ranked by stars, then wins and fewest attacks. Only visible clubmates are shown."));
    s.members.forEach((p,i)=>{
      const stats=stack(name(p.name+(p.you?" · You":"")),hint(plural(p.wins,"win")+" · "+plural(p.attacks,"attack")));
      const line=node("div","cc-row cc-rank"+(p.you?" cc-you":""),node("b","",String(i+1)),stats,
        node("b","",p.stars+" ★"));
      board.append(node("details","cw-detail",node("summary","",line),squad(p.team)));
    });
    if(!s.members.length)board.append(note("Registered squads will appear here."));
    return [card(tag(season(s)),title(s.home.name),row(name(plural(s.home.size,"Seeker")),name(s.home.stars+" ★"),division(s.home.division))),board];
  }
  function standings(s){
    const current=s.ladder.find(p=>p.you);
    const idx=divisions.indexOf(s.home.division);
    const own=card(row(title("Season "+s.season),division(s.home.division)),
      row(name(current?"Your club · #"+current.rank:"No rank yet"),name(plural(s.home.points,"point"))),
      node("div","cw-steps",...divisions.map((d,i)=>node("span",idx===i?"cw-current":"",d))),
      note((idx<4?"6+ points moves you up to "+divisions[idx+1]+". ":"6+ points keeps you in Master. ")+
        (idx?"0–2 points drops you to "+divisions[idx-1]+" after a paired war.":"Bronze is the starting division.")),hint("Season ends · "+date(s.seasonEnd)));
    const board=card(row(title("Global ladder"),tag("Top 50")),hint("Weekly wins · Draws · Losses"));
    for(const p of s.ladder){
      board.append(node("div","cc-row cc-rank"+(p.you?" cc-you":""),node("b","",String(p.rank)),
        stack(name(p.name+(p.you?" · Your club":"")),hint(p.division+" · "+[p.wins,p.draws,p.losses].join(" / "))),name(p.points+" pts")));
    }
    if(!s.ladder.length)board.append(note("Clubs join the ladder when their squads register."));
    return [own,board,card(title("Winning the season"),note("League points come first, then wars won, then the sum of weekly stars per Seeker. A random draw breaks any remaining tie. The leading club needs at least one point to lift the trophy."))];
  }
  function honours(s){
    const trophies=s.trophies.map(t=>node("section","cw-honour"+(t.you?" cw-own":""),node("span","cc-medal"),
      stack(tag("Season "+t.season+" champion"),title(t.you?s.home.name:t.name),hint(t.division+(t.you?" · Your club":"")))));
    const recent=card(title("Past wars"),hint("Scores show stars per Seeker."));
    for(const h of s.history)recent.append(row(stack(tag("Season "+h.season+" · Week "+h.weekNo),name(h.result==="Bye"?"No pairing":h.opponent)),
      stack(name(h.result),h.rivals>0&&hint(avg(h.stars,h.size)+" – "+avg(h.against,h.rivals)))));
    if(!s.history.length)recent.append(note("Results appear here when the week closes."));
    return [title("Championship banners"),...trophies,!trophies.length&&node("section","cw-honour",pennant(),
      stack(tag("Season "+s.season),title("Title up for grabs"),hint("The winning club flies champion colours at HQ."))),recent];
  }
  return {
    reset(){chosen=null;lastBattle=null},
    finished(s){
      const {opponent,result}=s.match;
      lastBattle={opponent,result,used:s.used};
      chosen=s.targets.find(p=>p.name===opponent)?.id||null;
    },
    render(s,tab){
      if(tab==="Club")return teamRanks(s);
      if(tab==="League")return standings(s);
      if(tab==="Honours")return honours(s);
      return [field(s),...(s.status==="active"?warTable(s):[]),...lineUp(s),rulebook(),
        hint("Board updates every 30 seconds while open. Times are local unless marked UTC.")];
    }
  };
}
export function openWar(options){
  return openCompetition(options,{
    id:"clubWar",label:"War Room",eyebrow:"Club Championships",tabs:["Battle","Club","League","Honours"],
    refresh:"Refresh championship",begin:"attack",validate:validWar,entrants:s=>s.members,normalised:()=>true,
    rules:()=>"Level 50 · Pick your lead first · No equipment",register:"Register defence",
    consent:"Clubmates see your name, squad and contributions. Rival clubs see numbered squads and can battle a copy while you’re away. Generated club titles and results appear on the league table and in championship history.",
    panels:actions=>warPanels(actions,options.emblem,options.typeFactor)
  });
}
