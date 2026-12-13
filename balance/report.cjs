const fs=require("node:fs"),path=require("node:path");
const pct=(x,n)=>(100*x/n).toFixed(2)+"%";
module.exports=function report(out,rows,roster,seed,trials){
  const levels=[...new Set(rows.map(r=>r.level))];
  const lines=["# Scanborn solo battle baseline","",
    "Seed "+seed+" · "+trials+" trials per direction · "+(rows.length*trials).toLocaleString("en-US")+" battles. [Method and limits](../README.md).","",
    "## Battle outcomes","",
    "| Level | Battles | Player wins | First mover wins | Turns | Turn 1 KOs | Draws | Surges |",
    "|---|---:|---:|---:|---:|---:|---:|---:|"];
  const sum=(list,k)=>list.reduce((n,r)=>n+r[k],0);
  for(const level of [...levels,"All"]){
    const list=rows.filter(r=>level==="All"||r.level===level),n=sum(list,"trials");
    const label=level==="All"?level:"["+level+"](level-"+level+".csv)";
    lines.push("| "+[label,n,pct(sum(list,"playerWins"),n),pct(sum(list,"firstWins"),n),
      (sum(list,"turns")/n).toFixed(2),sum(list,"turnOneKOs"),sum(list,"draws"),sum(list,"surge")].join(" | ")+" |");
  }
  const stats=roster.map(({name,type})=>{
    const player=rows.filter(r=>r.player===name),enemy=rows.filter(r=>r.enemy===name);
    const wins=list=>sum(list.filter(r=>r.player===name),"playerWins")+sum(list.filter(r=>r.enemy===name),"enemyWins");
    const all=[...player,...enemy],n=sum(all,"trials");
    return {name,type,rate:wins(all)/n,p:sum(player,"playerWins")/(n/2),e:sum(enemy,"enemyWins")/(n/2),
      rates:levels.map(level=>wins(all.filter(r=>r.level===level))*levels.length/n)};
  }).sort((a,b)=>b.rate-a.rate);
  lines.push("","## Species win rates","",
    "Each species appears in "+(trials*102*levels.length).toLocaleString("en-US")+" battles. Both sides carry equal weight. The 45–55% band flags results for investigation.","",
    "| Species | Primary | Overall | Player | Enemy | "+levels.map(l=>"Lv "+l).join(" | ")+" |",
    "|---|---|"+"---:|".repeat(levels.length+3));
  for(const r of stats)lines.push("| "+[r.name,r.type,...[r.rate,r.p,r.e,...r.rates].map(x=>pct(x,1))].join(" | ")+" |");
  lines.push("",stats.filter(r=>r.rate>.55).length+" above target, "+stats.filter(r=>r.rate<.45).length+" below target.","");
  fs.writeFileSync(path.join(out,"README.md"),lines.join("\n"));
};
