// A Club Cup match uses the Arena presenter. Only the Cup RPC can change the
// bracket, pick the opposing move or settle a result. Nothing is saved locally.
import {validWeek,validMonster,validBattle,openCompetition,ui} from "./club-competition.mjs?v=20261228-war1";
const {node,row,stack,tag,hint,note,name,title,card,button,main,face,squad,date,who}=ui;
export const formats={
  open:["Open Championship","Any Scanborn at its saved level."],
  underdog:["Underdog Cup","Common and Uncommon Scanborn only."],
  elemental:["Elemental Cup","Bring Pyro, Aqua or Leaf. Either type counts."],
  allstar:["All-Star Championship","All Scanborn battle at level 50."]
};
const weekLabel=w=>new Date(w+"T00:00Z").toLocaleDateString(undefined,{timeZone:"UTC",month:"short",day:"numeric",year:"numeric"});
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
    (!m||validBattle(m)&&!m.clubWar);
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
function medal(){return node("span","cc-medal")}
const tabs=["Cup","Draw","Ranks","Trophies"];
export function openCup(options){
  return openCompetition(options,{
    id:"clubCup",label:"Club Cup",tabs,refresh:"Refresh tournament",rankedPage:"Draw",begin:"challenge",
    validate:validCup,entrants:s=>s.players,normalised:s=>s.format==="allstar",rules:s=>formats[s.format][1],
    register:"Register squad",panels:cupPanels,
    consent:"Eligible club members can see your Seeker name and squad and battle a copy while you’re away. Results and trophies stay in club records."
  });
}
function cupPanels({load,paint,active,startBattle,submit}){
  let s,lifetime=false,shownRound=0;
  const player=id=>s.players.find(p=>p.id===id);
  const me=()=>s.players.find(p=>p.you);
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
  function challenge(p,ranked){
    if(!active())void load({action:"challenge",week:s.week,opponent:p.id,ranked,round:ranked?s.round:0});
  }
  return {
    reset(){shownRound=0},
    render(state,tab){
      s=state;
      return tab==="Draw"?draw():tab==="Ranks"?ranks():tab==="Trophies"?honours():[drawSummary(),...entry(),rivals(),rules()];
    }
  };
}
