const fs=require("node:fs");
const path=require("node:path");
const {Worker,isMainThread,workerData,parentPort}=require("node:worker_threads");
const engine=require("./engine.cjs");
const levels=[1,10,25,50,75,100];
function simulateLevel({level,trials,seed,raw,mode}){
  const {roster,build,fight}=engine(mode);
  const builds=roster.map((_,i)=>Array.from({length:trials},(_,t)=>build(i,level,t)));
  const rows=[],passives={};
  const fd=raw?fs.openSync(path.join(raw,"level-"+level+".jsonl"),"w"):null;
  for(const [i,a] of roster.entries())for(const [j,b] of roster.entries()){
    if(i===j)continue;
    const row={level,player:a.name,enemy:b.name,trials,playerWins:0,enemyWins:0,draws:0,turns:0,
      playerFirst:0,firstWins:0,turnOneKOs:0,playerDamage:0,enemyDamage:0,playerHeal:0,enemyHeal:0,
      conditions:0,abilities:0,surge:0};
    let lines="";
    for(let t=0;t<trials;t++){
      // The two orientations share builds and initial random stream.
      const initial=(seed^Math.imul(((level*52+Math.min(i,j))*52+Math.max(i,j))*10000+t,0x9e3779b1))>>>0;
      const p=builds[i][t],e=builds[j][t];
      const r=fight(p,e,initial);
      if(mode==="baseline"||mode==="noPassive"){
        const id=p.passive.id;
        const group=passives[id]??={name:p.passive.name,trials:0,wins:0};
        group.trials++;
        group.wins+=Number(r.winner==="player");
      }
      if(fd!==null)lines+=JSON.stringify({level,player:a.name,enemy:b.name,trial:t,initial,
        playerPassive:p.passive.id,enemyPassive:e.passive.id,...r})+"\n";
      row[r.winner==="draw"?"draws":r.winner+"Wins"]++;
      row.turns+=r.turn;
      row.playerFirst+=Number(r.first==="player");
      row.firstWins+=Number(r.first===r.winner);
      row.turnOneKOs+=Number(r.turn===1&&r.winner!=="draw");
      for(const key of ["playerDamage","enemyDamage","playerHeal","enemyHeal","conditions","abilities","surge"])row[key]+=r[key];
    }
    if(fd!==null)fs.writeSync(fd,lines);
    rows.push(row);
  }
  if(fd!==null)fs.closeSync(fd);
  return mode?{rows,passives}:rows;
}
async function main(){
  const trials=Number(process.env.TRIALS||100),seed=Number(process.env.SEED||9001);
  if(!Number.isInteger(trials)||trials<1||trials>10000||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error("Invalid TRIALS or SEED");
  const out=path.resolve(process.argv[2]||"simulation-output");
  const raw=process.env.RAW==="1"?out:null;
  fs.mkdirSync(out,{recursive:true});
  const batches=await Promise.all(levels.map(level=>new Promise((resolve,reject)=>{
    const worker=new Worker(__filename,{workerData:{level,trials,seed,raw}});
    worker.once("message",rows=>{console.log("Level",level,rows.length*trials,"battles");resolve(rows);});
    worker.once("error",reject);
    worker.once("exit",code=>{if(code)reject(Error("Worker exit "+code));});
  })));
  const rows=batches.flat();
  const keys=Object.keys(rows[0]);
  for(const batch of batches)fs.writeFileSync(path.join(out,"level-"+batch[0].level+".csv"),[keys,...batch.map(r=>keys.map(k=>r[k]))].map(a=>a.join(",")).join("\n")+"\n");
  require("./report.cjs")(out,rows,engine().roster,seed,trials);
}
if(!isMainThread&&require.main===module)parentPort.postMessage(simulateLevel(workerData));
else if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports=simulateLevel;
