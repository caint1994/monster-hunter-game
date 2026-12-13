const fs=require("node:fs"),path=require("node:path");
const {stages,styles,batch,write}=require("./campaign.cjs");
const csv=(dir,name)=>fs.readFileSync(path.join(dir,name+".csv"),"utf8").trim().split("\n").slice(1).map(line=>{
  const [mode,n,size,level,opponents,boss,style,trials,wins,losses,draws,turns,reach,awaken,sweeps]=line.split(",");
  return {mode,number:+n,size:+size,level:+level,opponents,boss:boss==="true",style,trials:+trials,wins:+wins,losses:+losses,
    draws:+draws,turns:+turns,reach:+reach,awaken:+awaken,sweeps:+sweeps};
});
const groups=[["standard",1,"Standard solo"],["standard",3,"Standard squad"],["rival",3,"Rival"],["tower",3,"Tower"]];
const sum=(rows,k)=>rows.reduce((n,r)=>n+r[k],0);
const pct=(rows,key="wins")=>(100*sum(rows,key)/sum(rows,"trials")).toFixed(1)+"%";
const select=(rows,mode,size)=>rows.filter(r=>r.mode===mode&&r.size===size&&r.style==="tactical");
function drops(rows){
  return groups.flatMap(([mode,size,label])=>{
    const series=select(rows,mode,size);
    return series.slice(1).map((r,i)=>({mode,size,label,number:r.number,drop:series[i].wins-r.wins}))
      .filter(d=>d.drop>=10).sort((a,b)=>b.drop-a.drop).slice(0,3);
  });
}
async function report(out){
  const rows=csv(out,"campaign"),cases=drops(rows);
  // Include the original spikes so both versions see identical follow-up seeds.
  const previous=drops(csv(path.join(__dirname,"phase9f"),"campaign"));
  const jobs=stages.filter(s=>[...cases,...previous].some(d=>s.mode===d.mode&&d.size===s.size&&(d.number===s.number||d.number-1===s.number)));
  const fresh=await batch(jobs,10,50000);
  if(fresh.length)write(out,"recheck",fresh);
  const controls=await batch(jobs.filter(s=>s.mode==="tower"&&s.boss&&jobs.some(t=>t.mode==="tower"&&t.number===s.number+1)).map(s=>({...s,noCheckpoint:true})),10,50000);
  if(controls.length)write(out,"controls",controls.map(({noCheckpoint,...r})=>r));
  const lines=["# Phase 9F.1 • Campaign retest","",
    "The main run covers "+sum(rows,"trials").toLocaleString("en-US")+" battles. The follow-up covers "+sum(fresh,"trials").toLocaleString("en-US")+" more. [Method and limitations](../README.md#phase-9f).","",
    "## Player win rates","",
    "| Encounter | Beginner | Tactical | Competitive | Tactical turns | Tactical wins with all members alive |",
    "|---|---:|---:|---:|---:|---:|"];
  function entry(name,subset){
    const t=subset.filter(r=>r.style==="tactical");
    lines.push("| "+[name,...styles.map(s=>pct(subset.filter(r=>r.style===s))),(sum(t,"turns")/sum(t,"trials")).toFixed(1),pct(t,"sweeps")].join(" | ")+" |");
  }
  entry("Tutorial",rows.filter(r=>r.mode==="tutorial"));
  for(const [mode,size,label] of groups){
    const list=rows.filter(r=>r.mode===mode&&r.size===size);
    entry(label,list);
    let start=1;
    for(const end of mode==="tower"?[10,25,50,75,100]:[25,100,200,300,400]){
      entry(label+" "+start+"–"+end,list.filter(r=>r.number>=start&&r.number<=end));start=end+1;
    }
  }
  lines.push("","## Largest tactical win-rate drops","",
    "Up to three adjacent drops of at least 10 wins out of 96 per series. Fresh trials use 480 new builds per stage and policy. A negative change means the next battle was harder.","",
    "| Series | Battle | Initial change (pp) | Fresh before | Fresh after | Fresh change (pp) |",
    "|---|---:|---:|---:|---:|---:|");
  for(const d of cases){
    const s=select(fresh,d.mode,d.size),before=s.find(r=>r.number===d.number-1),after=s.find(r=>r.number===d.number);
    lines.push("| "+[d.label,d.number,(-100*d.drop/96).toFixed(1),pct([before]),pct([after]),(100*(after.wins-before.wins)/480).toFixed(1)].join(" | ")+" |");
  }
  const prior=csv(path.join(__dirname,"phase9f"),"recheck");
  lines.push("","## Previous difficulty spikes","","Tactical wins on the same 480 builds per stage.","",
    "| Series | Battle | Before, previous | Before, next | Now, previous | Now, next |","|---|---:|---:|---:|---:|---:|");
  for(const d of previous){
    const pair=list=>[d.number-1,d.number].map(n=>pct(select(list,d.mode,d.size).filter(r=>r.number===n)));
    lines.push("| "+[d.label,d.number,...pair(prior),...pair(fresh)].join(" | ")+" |");
  }
  lines.push("","## Guardian recovery test","",
    "A further "+sum(controls,"trials").toLocaleString("en-US")+" matched fights skip the 10% recovery when a boss enters. Only the simulation changes. The tactical results below use 480 trials per condition.","",
    "| Floor | Normal | Without recovery | Following floor |","|---|---:|---:|---:|");
  for(const r of controls.filter(s=>s.style==="tactical")){
    const floor=n=>pct(select(fresh,"tower",3).filter(s=>s.number===n));
    lines.push("| "+[r.number,floor(r.number),pct([r]),floor(r.number+1)].join(" | ")+" |");
  }
  lines.push("","## Boss encounters","","Reach and awakening percentages use all tactical attempts as denominator.","",
    "| Encounter | Level | Beginner | Tactical | Competitive | Reached boss | Boss awakened |","|---|---:|---:|---:|---:|---:|---:|");
  for(const r of rows.filter(r=>r.boss&&r.style==="tactical")){
    const group=rows.filter(s=>s.mode===r.mode&&s.number===r.number&&s.level===r.level);
    lines.push("| "+[r.mode==="tower"?"Floor "+r.number:r.opponents,r.level,...styles.map(s=>pct(group.filter(t=>t.style===s))),pct([r],"reach"),pct([r],"awaken")].join(" | ")+" |");
  }
  lines.push("","[All encounters](campaign.csv) · [Fresh trials](recheck.csv) · [Recovery controls](controls.csv)","","Draws at the 100-turn limit across all runs numbered "+sum(rows.concat(fresh,controls),"draws")+".","");
  fs.writeFileSync(path.join(out,"README.md"),lines.join("\n"));
}
if(require.main===module)report(process.argv[2]||"campaign-output").catch(e=>{console.error(e);process.exitCode=1;});
module.exports={csv,drops};
