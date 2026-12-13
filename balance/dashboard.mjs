import {parse,csv,solo,ranks,campaign,levels,types,sum,win,verify} from "./dashboard-data.mjs?v=1";
const by=id=>document.getElementById(id),status=by("status"),root=by("dashboard");
const sections=["Monsters","Type matchups","Squads","Campaign"];
const pct=n=>n.toFixed(1)+"%",number=n=>n.toLocaleString("en-GB"),pp=n=>(n>0?"+":"")+n.toFixed(1)+" pp";
const label=s=>s.charAt(0).toUpperCase()+s.slice(1);
const filters={},cache=new Map();
let active=0,generation=0,account,connection,exportRows=[],checking=false;
const node=(tag,text,cls)=>{
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  if(cls)el.className=cls;
  return el;
};
function lock(message){
  generation++;root.hidden=true;account=null;exportRows=[];cache.clear();
  for(const id of ["metrics","controls","view","alerts","title","description"])by(id).replaceChildren();
  status.textContent=message;
  by("retry").hidden=false;
}
async function authenticate(){
  if(checking)return;
  checking=true;
  const current=++generation;
  by("retry").hidden=true;
  status.textContent="Checking developer access…";
  try{
    if(!connection){
      const {createClient}=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm");
      const {connectCloud}=await import("../cloud-save.mjs?v=138.1.10");
      connection=connectCloud(createClient);
      connection.client.auth.onAuthStateChange((event,session)=>{
        if(event==="SIGNED_OUT"||event==="PASSWORD_RECOVERY"||(account&&session?.user?.id!==account))
          lock("Session ended. Return to Scanborn to sign in.");
      });
    }
    const user=await verify(connection.client,connection.transport);
    if(current!==generation)return;
    if(!user)return lock("A verified developer account is required. Sign in through Scanborn.");
    account=user;root.hidden=false;openTab(active);
  }catch{if(current===generation)lock("Unable to verify access. Check your connection and try again.");}
  finally{checking=false;}
}
window.addEventListener("pagehide",()=>lock(""));
window.addEventListener("pageshow",e=>{if(e.persisted)authenticate();});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden&&account)lock("");
  else if(!document.hidden&&!account&&!status.textContent)authenticate();
});
by("retry").onclick=authenticate;
function read(file){
  if(!cache.has(file))cache.set(file,fetch("balance/"+file+".csv?v=9g1").then(async r=>{
    if(!r.ok)throw Error("Unavailable");
    return parse(await r.text());
  }).catch(e=>{cache.delete(file);throw e;}));
  return cache.get(file);
}
function control(key,title,options,initial){
  const wrapper=node("label",title),input=node(options?"select":"input");
  if(options)for(const opt of options){
    const [value,name]=Array.isArray(opt)?opt:[opt,opt];
    input.add(new Option(name,value));
  }
  else{input.type="search";input.placeholder="Search by name";}
  input.value=filters[key]??initial??input.value;
  filters[key]=input.value;
  input[options?"onchange":"oninput"]=()=>{filters[key]=input.value;render();};
  wrapper.append(input);by("controls").append(wrapper);
}
function metrics(...items){
  by("metrics").replaceChildren(...items.map(([name,value])=>{
    const a=node("article");a.append(node("small",name),node("strong",value));return a;
  }));
}
function alertLine(message,warn=false){
  by("alerts").textContent=message;by("alerts").className=warn?"warn":"";
}
function table(headers,rows,heat=false){
  if(!rows.length){by("view").append(node("p","No matches. Try another filter."));return;}
  const wrap=node("div",null,"scroll"),t=node("table",null,heat?"heat":"");
  wrap.tabIndex=0;wrap.setAttribute("aria-label",by("title").textContent);
  const tr=t.createTHead().insertRow();
  for(const h of headers)tr.append(node("th",h));
  const body=t.createTBody();
  for(const row of rows){
    const line=body.insertRow();
    row.forEach((v,i)=>{
      const cell=node(i?"td":"th");
      if(!i)cell.scope="row";
      if(v instanceof Node)cell.append(v);else cell.textContent=v;
      line.append(cell);
    });
  }
  wrap.append(t);by("view").append(wrap);
  return t;
}
function bar(value,flag=false){
  const span=node("span"),meter=node("span",null,"meter"),fill=node("i");
  fill.style.width=value+"%";span.style.color=flag?"var(--hot)":"var(--a)";
  meter.append(fill);span.append(meter,pct(value));return span;
}
const outside=n=>n<45||n>55;
const match=s=>s.toLowerCase().includes((filters[active===0?"species":"squad"]||"").toLowerCase().trim());
const band=["All levels",...levels.map(l=>[String(l),"Level "+l])];
let report;
async function openTab(i){
  if(!account)return;
  active=i;const ticket=++generation;report=null;
  document.querySelectorAll("nav button").forEach((b,j)=>b.setAttribute("aria-pressed",String(i===j)));
  for(const id of ["metrics","controls","view","alerts","description"])by(id).replaceChildren();
  by("title").textContent=sections[i];by("export").disabled=true;
  status.textContent="Loading simulation reports…";
  try{
    let data;
    if(i<2){
      const roster=await read("diagnostics/species");
      if(ticket!==generation)return;
      const groups=await Promise.all(["phase9h","phase9d"].map(async folder=>{
        const sets=await Promise.all(levels.map(l=>read(folder+"/level-"+l)));
        return Object.fromEntries([["All levels",solo(sets.flat(),roster)],...sets.map((set,k)=>[levels[k],solo(set,roster)])]);
      }));
      data={groups};
      if(i===0)data.arena=await Promise.all(["unlimited","unlimited-quick"].map(key=>read("phase9d/"+key)));
    }else if(i===2){
      data=await Promise.all(["teams","validation","orders","strategies"].map(key=>read("phase9h/"+key)));
    }else data=campaign(...await Promise.all(["phase9h","phase9f1"].map(key=>read(key+"/campaign"))));
    if(ticket!==generation)return;
    report=data;status.textContent="";
    if(i===0){
      control("rules","Format",["Solo","Unlimited","Quick-heavy"]);
      control("level","Solo level",band);
      control("type","Primary type",["All types",...types]);
      control("sort","Rank by",["Highest wins","Lowest wins","Biggest change","Outside target"]);
      control("species","Species");
    }else if(i===1)control("level","Solo level",band);
    else if(i===2){
      control("set","Experiment",["Squad screen","Fresh opponents","Lead order","AI strategies"]);
      control("squad","Species or strategy");
    }else{
      control("mode","Encounter",[["standard3","Standard · squad"],["standard1","Standard · solo"],["rival","Rival Trainer"],["tower","Tower"],["region","Regions"],["championship","Championship"],["tutorial","Tutorial"]]);
      control("style","Player strategy",["tactical","beginner","competitive"].map(s=>[s,label(s)]));
      control("order","Order",["Stage","Hardest","Easiest","Sharpest drops"]);
    }
    render();
  }catch(e){
    if(ticket!==generation)return;
    status.textContent="Report unavailable. Select a section to retry.";
    cache.clear();console.error(e);
  }
}
function render(){
  if(!report||!account)return;
  by("view").replaceChildren();
  exportRows=[monsters,heatmap,squads,stages][active]();
  by("export").disabled=!exportRows.length;
}
function monsters(){
  const [a,b]=report.groups.map(set=>set[filters.level]);
  const isSolo=filters.rules==="Solo";
  const controls=by("controls").querySelectorAll("select");
  controls[1].disabled=!isSolo;
  controls[3].options[2].disabled=!isSolo;
  if(!isSolo&&filters.sort==="Biggest change")filters.sort=controls[3].value="Highest wins";
  let all=ranks(a,b);
  if(!isSolo){
    const set=report.arena[filters.rules==="Unlimited"?0:1];
    all=all.map(({name,type,role})=>{
      const r=set.find(m=>m.species===name);
      return {name,type,role,rate:r.winPercent,battles:r.wins+r.losses+r.draws};
    });
  }
  const flagged=all.filter(m=>outside(m.rate));
  metrics(["Battles",number(sum(all,"battles")/2)],["Within 45–55%",(52-flagged.length)+" / 52"],
    isSolo?["Mean turns",(a.turns/a.battles).toFixed(2)]:["Level","50"],
    isSolo?["First mover wins",pct(100*a.first/a.battles)]:["Quick Strike use",filters.rules==="Unlimited"?"40%":"50%"]);
  by("description").textContent=isSolo?
    "Phase 9H vs 9D · Both sides count equally. Change is in percentage points. Amber marks results outside 45–55%.":
    "Unlimited Arena · Level 50, Common scaling. Both sides use the same move mix. Quick-heavy favours Quick Strike over Elemental.";
  const rows=all.filter(m=>match(m.name)&&(filters.type==="All types"||filters.type===m.type)&&
    (filters.sort!=="Outside target"||outside(m.rate)));
  rows.sort((x,y)=>filters.sort==="Biggest change"?Math.abs(y.change)-Math.abs(x.change):
    filters.sort==="Lowest wins"?x.rate-y.rate:y.rate-x.rate);
  alertLine(rows.length+" shown · "+(flagged.length?flagged.length+" species outside the target across all types.":"All 52 species within the target."),!!flagged.length);
  table(["Species","Win rate",...isSolo?["9D","Change","Turns"]:[],"Type","Role","Fights"],
    rows.map(m=>[m.name,bar(m.rate,outside(m.rate)),...isSolo?[pct(m.prior),pp(m.change),m.turns.toFixed(1)]:[],m.type,label(m.role),number(m.battles)]));
  return rows;
}
function heatmap(){
  const [a,b]=report.groups.map(set=>set[filters.level]);
  const pairs=a.matrix.flat(),top=pairs.reduce((x,y)=>win(x)>win(y)?x:y);
  metrics(["Primary types",13],["Matchups",169],["Battles",number(a.battles)],["Highest rate",pct(win(top))]);
  by("description").textContent="Phase 9H solo · Read across each row against the column type. Secondary types are active. Scroll across and tap a cell for the 9D comparison.";
  alertLine("Teal above 55% · Amber below 45% · Numbers are win percentages");
  const details=node("p",null);details.id="cell";details.setAttribute("role","status");by("view").append(details);
  const exported=[];
  const rows=a.matrix.map((row,i)=>[types[i],...row.map((r,j)=>{
    const rate=win(r),prior=win(b.matrix[i][j]),pair=r.type+" vs "+r.opponent;
    exported.push({...r,rate,prior,change:rate-prior});
    const button=node("button",rate.toFixed(1));
    button.setAttribute("aria-label",pair+" "+pct(rate));
    button.onclick=()=>{details.textContent=pair+" · "+pct(rate)+" · "+number(r.battles)+" appearances · "+pp(rate-prior)+" vs 9D";};
    if(r===top)button.click();
    return button;
  })]);
  const t=table(["Row ↓",...types],rows,true);
  for(const [i,r] of pairs.entries()){
    const rate=win(r),cell=t.rows[1+Math.floor(i/13)].cells[1+i%13];
    if(outside(rate))cell.style.backgroundColor="rgba("+(rate>55?"10,158,134":"189,92,29")+","+Math.min(.7,.2+Math.abs(rate-50)/90)+")";
  }
  return exported;
}
function squads(){
  const index=["Squad screen","Fresh opponents","Lead order","AI strategies"].indexOf(filters.set);
  const ai=index===3;
  const all=report[index].map(r=>({...r,rate:win(r),turnAverage:r.turns/r.battles})).sort((a,b)=>b.rate-a.rate);
  const rows=all.filter(r=>match(ai?r.style:[r.lead,r.second,r.third].join(" ")));
  metrics([ai?"Scenarios":"Lineups",all.length],["Battles",number(sum(all,"battles"))],["Highest",pct(all[0].rate)],["Lowest",pct(all.at(-1).rate)]);
  by("description").textContent=[
    "Phase 9H · Each trio faced 100 opponents from both positions. Tap Fresh opponents to check the top and bottom ten.",
    "Phase 9H · The strongest and weakest trios faced 500 new opponents from both positions.",
    "Phase 9H · Six orders of the leading trio. The first named creature opens the battle.",
    "Phase 9H · Bots play against the rival AI. Campaign uses the older 82% rival HP rule."
  ][index];
  const extremes=rows.filter(r=>r.rate>=65||r.rate<=35).length;
  alertLine(rows.length+" shown · "+extremes+" at or beyond 35% or 65%. These are simulation results.",extremes>0);
  const lineups=rows.map(r=>{
    const name=node("span",r.lead);name.append(node("br"),node("small",r.second+" · "+r.third));return name;
  });
  table([ai?"Policy":"Lead & reserves","Win rate",...ai?[]:["As player","As rival"],...index===1?["Original"]:[],"Turns","Fights"],
    rows.map((r,i)=>[ai?label(r.style):lineups[i],bar(r.rate,r.rate>=65||r.rate<=35),...ai?[]:[pct(200*r.playerWins/r.battles),pct(200*r.rivalWins/r.battles)],
      ...index===1?[pct(r.originalPct)]:[],r.turnAverage.toFixed(1),number(r.battles)]));
  return rows;
}
function stages(){
  const mode=filters.mode;
  const all=report.filter(r=>r.style===filters.style&&(r.mode==="standard"?r.mode+r.size:r.mode)===mode);
  const series=["rival","tower","standard1","standard3"].includes(mode);
  const rows=all.map((r,i)=>({...r,step:i&&series?r.rate-all[i-1].rate:null}));
  const drops=rows.filter(r=>r.step<=-10).length;
  metrics(["Encounters",all.length],["Attempts",number(sum(all,"trials"))],["Wins",pct(100*sum(all,"wins")/sum(all,"trials"))],["Mean turns",(sum(all,"turns")/sum(all,"trials")).toFixed(1)]);
  by("description").textContent="Phase 9H vs 9F.1 · Each row covers 96 attempts. Change compares the same encounter. Step compares the preceding stage. Boss rows show the percentage that reached the boss.";
  alertLine(series?drops+" drops of 10 percentage points or more. Check individual matchups before adjusting difficulty.":"Different levels are tested independently.",!!drops);
  by("controls").querySelectorAll("select")[2].options[3].disabled=!series;
  if(!series&&filters.order==="Sharpest drops")filters.order=by("controls").querySelectorAll("select")[2].value="Stage";
  if(filters.order==="Hardest")rows.sort((a,b)=>a.rate-b.rate);
  if(filters.order==="Easiest")rows.sort((a,b)=>b.rate-a.rate);
  if(filters.order==="Sharpest drops")rows.sort((a,b)=>(a.step??101)-(b.step??101));
  const bosses=rows.some(r=>r.boss);
  table(["Encounter","Win rate",...series?["Step"]:[],"9F.1","Change","Level","Turns",...bosses?["Boss reached"]:[],...series&&mode!=="tower"?["Opponent types"]:[]],
    rows.map(r=>[series?"#"+r.number+(r.boss?" ★":""):label(r.opponents)+" · "+r.level,bar(r.rate,r.step<=-10),
      ...series?[r.step===null?"—":pp(r.step)]:[],pct(r.prior),pp(r.change),r.level,(r.turns/r.trials).toFixed(1),
      ...bosses?[r.boss?pct(100*r.reach/r.trials):"—"]:[],...series&&mode!=="tower"?[r.opponents.split("/").map(t=>label(({fire:"pyro",water:"aqua",electric:"thunder"})[t]||t)).join(" · ")]:[]]));
  return rows;
}
by("export").onclick=()=>{
  if(!account||!exportRows.length)return;
  const context=[{format:filters.rules,level:filters.rules==="Solo"?filters.level:50},{level:filters.level},{experiment:filters.set},{}][active];
  const link=node("a");
  link.href=URL.createObjectURL(new Blob([csv(exportRows.map(row=>({...context,...row})))],{type:"text/csv;charset=utf-8"}));
  link.download="scanborn-"+sections[active].toLowerCase().replace(" ","-")+".csv";
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),10000);
};
sections.forEach((title,i)=>{
  const button=node("button",title);button.onclick=()=>openTab(i);
  document.querySelector("nav").append(button);
});
authenticate();
