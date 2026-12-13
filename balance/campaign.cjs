const fs=require("node:fs"),path=require("node:path");
const {Worker,isMainThread,parentPort,workerData}=require("node:worker_threads");
const engine=require("./engine.cjs"),game=engine(),withoutHeal=engine("noCheckpoint");
const styles=["beginner","tactical","competitive"];
const ordinary=game.roster.filter(m=>!m.familyId.startsWith("myth")).length;
const stages=[];
function series(mode,count,size,level){
  for(let number=1;number<=count;number++){
    const ladder=mode==="standard"?game.standardStage(number):mode==="rival"?game.rivalStage(number):null;
    stages.push({mode,number,size,level:ladder?.level??level,
      opponents:ladder?.type||ladder?.types.join("/")||game.regions[mode==="region"?number-1:-1]?.name||mode,
      boss:mode==="region"||mode==="championship"||(mode==="tower"&&number%5===0)});
  }
}
series("tutorial",1,1,1);
series("standard",400,1);
series("standard",400,3);
series("rival",400,3);
for(const level of [10,25,50,100]){
  series("region",game.regions.length,3,level);
  series("championship",1,3,level);
}
series("tower",100,3,50);

// The same 48 ordinary leads, teammates, builds and random streams at every stage.
function panel(repeats,offset=0){
  const picks=[];
  let state=9617+offset;
  for(let n=0;n<ordinary*repeats;n++){
    const ids=[n%ordinary];
    while(ids.length<3){
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      const id=Math.floor(state/4294967296*ordinary);
      if(!ids.includes(id))ids.push(id);
    }
    picks.push({ids,trial:n+offset,seed:(Math.imul(n+offset,0x9e3779b1)+9061)>>>0});
  }
  return picks;
}
function measure(stage,style,picks){
  const r={...stage,style,trials:picks.length,wins:0,losses:0,draws:0,turns:0,reach:0,awaken:0,sweeps:0};
  for(const {ids,trial,seed} of picks){
    const team=ids.slice(0,stage.size).map(i=>game.build(i,stage.level,trial*3+i));
    const result=(stage.noCheckpoint?withoutHeal:game).squadFight(team,null,style,seed,stage);
    r.turns+=result.turn;
    r.reach+=Number(result.bossReached);
    r.awaken+=Number(result.awakened);
    r.sweeps+=Number(result.winner==="player"&&result.allies===stage.size);
    r[result.winner==="player"?"wins":result.winner==="enemy"?"losses":"draws"]++;
  }
  return r;
}
function compute(jobs,picks){
  return jobs.flatMap(stage=>styles.map(style=>measure(stage,style,picks)));
}
async function batch(jobs,repeats,offset){
  const workers=6;
  const results=await Promise.all(Array.from({length:workers},(_,i)=>new Promise((resolve,reject)=>{
    const selected=jobs.filter((_,j)=>j%workers===i);
    const w=new Worker(__filename,{workerData:{selected,repeats,offset}});
    w.once("message",resolve);w.once("error",reject);
    w.once("exit",code=>{if(code)reject(Error("Worker exited "+code));});
  })));
  return jobs.flatMap((_,j)=>{
    const start=Math.floor(j/workers)*styles.length;
    return results[j%workers].slice(start,start+styles.length);
  });
}
function write(out,name,rows){
  const csv=[Object.keys(rows[0]),...rows.map(r=>Object.values(r))];
  fs.writeFileSync(path.join(out,name+".csv"),csv.map(r=>r.join(",")).join("\n")+"\n");
  console.log(name,rows.length,"rows",rows.reduce((n,r)=>n+r.trials,0),"battles");
}
async function main(){
  const out=process.argv[2]||"campaign-output";
  fs.mkdirSync(out,{recursive:true});
  const rows=await batch(stages,2,0);
  write(out,"campaign",rows);
}
if(require.main===module){
  if(isMainThread)main().catch(e=>{console.error(e);process.exitCode=1;});
  else parentPort.postMessage(compute(workerData.selected,panel(workerData.repeats,workerData.offset)));
}
module.exports={stages,styles,panel,measure,batch,write};
