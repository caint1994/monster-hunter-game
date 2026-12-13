const {Worker,isMainThread,parentPort,workerData}=require("node:worker_threads");
const fs=require("node:fs"),path=require("node:path");
const game=require("./engine.cjs")();
const styles=["beginner","aggressive","defensive","tactical","disruptor","adaptive","competitive","campaign"];
const roster=game.roster,profiles=roster.map((_,i)=>game.profile(game.build(i,50,0)));
function generator(seed){
  return n=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return Math.floor(seed/4294967296*n);
  };
}
function draw(pick,exclude=[]){
  const team=[];
  while(team.length<3){
    const i=pick(roster.length);
    if(team.includes(i)||exclude.includes(i))continue;
    if(roster[i].familyId.startsWith("myth")&&team.some(k=>roster[k].familyId.startsWith("myth")))continue;
    team.push(i);
  }
  return team;
}
function candidates(pick){
  const seen=new Set(),teams=[];
  for(const group of ["versatile","attackers","tanks","control","mixed"]){
    let n=0;
    while(n<50){
      const team=draw(pick),roles=team.map(i=>profiles[i].role);
      const key=[...team].sort((a,b)=>a-b).join(",");
      if(seen.has(key))continue;
      const types=new Set(team.map(i=>roster[i].type)).size;
      const category=roles.every(r=>r==="attacker")?"attackers":roles.every(r=>r==="tank")?"tanks":
        roles.includes("support")&&roles.includes("disruptor")&&new Set(roles).size===2?"control":
        new Set(roles).size===3&&types===3?"versatile":"mixed";
      if(category!==group)continue;
      seen.add(key);teams.push({group,team});n++;
    }
  }
  return teams;
}
// Regression replays the fixed historical candidate pool, not a newly drawn
// pool whose eligibility may have changed with a species' elemental identity.
// Keep the original sample strata, but resolve every name to its current identity.
function referenceCandidates(file){
  const [header,...lines]=fs.readFileSync(file,"utf8").trim().split(/\r?\n/);
  const fields=header.split(",");
  const at=key=>fields.indexOf(key);
  for(const key of ["group","lead","second","third"])if(at(key)<0)throw Error("Missing reference field "+key);
  const seen=new Set(),groups=new Map();
  const result=lines.map(line=>{
    const cells=line.split(","),group=cells[at("group")];
    const team=["lead","second","third"].map(key=>{
      const name=cells[at(key)];
      const canonical=game.legacySpeciesNames[name]||name;
      return roster.findIndex(m=>m.name===canonical);
    });
    const key=team.slice().sort((a,b)=>a-b).join(",");
    if(team.some(i=>i<0)||new Set(team).size!==3||seen.has(key)||
       team.filter(i=>roster[i].familyId.startsWith("myth")).length>1)
      throw Error("Invalid reference squad: "+line);
    seen.add(key);groups.set(group,(groups.get(group)||0)+1);
    return {group,team};
  });
  if(result.length!==250||groups.size!==5||["versatile","attackers","tanks","control","mixed"].some(g=>groups.get(g)!==50))
    throw Error("Incomplete reference squad sample");
  return result;
}

const builds=Array.from({length:100},(_,t)=>roster.map((_,i)=>game.build(i,50,t)));
const fresh=Array.from({length:100},(_,t)=>roster.map((_,i)=>game.build(i,50,100+t)));
function row(id){
  return {...id,battles:0,wins:0,losses:0,draws:0,playerWins:0,rivalWins:0,turns:0,
    switches:0,rivalSwitches:0,guards:0,roles:0,traps:0,adaptations:0,surges:0};
}
function pair(a,b,trial,style,record,focus=false){
  const pool=(trial>=10000?fresh:builds)[trial%100];
  const team=a.map(i=>pool[i]),other=b.map(i=>pool[i]);
  for(const reverse of [false,true]){
    const result=game.squadFight(reverse?other:team,reverse?team:other,
      style==="campaign"?"competitive":style,9005+trial,style==="campaign");
    record.battles++;record.turns+=result.turn;
    const win=result.winner===(focus&&reverse?"enemy":"player");
    if(win){
      record.wins++;
      if(reverse&&focus)record.rivalWins++;else record.playerWins++;
    }else if(result.winner==="draw")record.draws++;
    else record.losses++;
    for(const key of ["switches","rivalSwitches","guards","roles","traps","adaptations","surges"])record[key]+=result[key];
  }
}
function run(job){
  if(typeof job==="string"){
    const pick=generator(913),record=row({style:job});
    for(let i=0;i<6250;i++){
      const a=draw(pick),b=draw(pick,a);
      pair(a,b,i,job,record);
    }
    return record;
  }
  if(Array.isArray(job)){
    const pick=generator(12347),deck=Array.from({length:500},()=>draw(pick));
    return job.map(({group,lead,second,third,wins})=>{
      const team=[lead,second,third].map(name=>roster.findIndex(m=>m.name===name));
      const record=row({group,lead,second,third,originalPct:wins===undefined?"":wins/2});
      deck.forEach((opponent,i)=>pair(team,opponent,10000+i,"competitive",record,true));
      return record;
    });
  }
  const pick=generator(9487),rivals=Array.from({length:100},()=>draw(pick));
  const pool=process.env.BALANCE_REFERENCE_TEAMS?referenceCandidates(process.env.BALANCE_REFERENCE_TEAMS):candidates(generator(9601));
  return pool.slice(job*50,job*50+50).map(({group,team})=>{
    const [lead,second,third]=team.map(i=>roster[i].name);
    const record=row({group,lead,second,third});
    rivals.forEach((b,i)=>pair(team,b,i,"competitive",record,true));
    return record;
  });
}
async function main(){
  const out=process.argv[2]||"squad-output";
  const queue=[...styles,0,1,2,3,4],results={};
  async function next(){
    while(queue.length){
      const job=queue.shift();
      results[job]=await new Promise((resolve,reject)=>{
        const w=new Worker(__filename,{workerData:job});
        w.once("error",reject);w.once("message",resolve);
        w.once("exit",code=>{if(code)reject(Error("Worker failed "+job));});
      });
    }
  }
  await Promise.all(Array.from({length:6},next));
  fs.mkdirSync(out,{recursive:true});
  const write=(name,rows)=>fs.writeFileSync(path.join(out,name+".csv"),
    [Object.keys(rows[0]),...rows.map(Object.values)].map(cols=>cols.join(",")).join("\n")+"\n");
  const strategies=styles.map(s=>results[s]);
  const teams=[0,1,2,3,4].flatMap(i=>results[i]).sort((a,b)=>b.wins-a.wins);
  write("strategies",strategies);write("teams",teams);
  const validation=run(teams.slice(0,10).concat(teams.slice(-10)));
  write("validation",validation);
  const {lead:a,second:b,third:c,group}=teams[0];
  const permutations=[[a,c,b],[b,a,c],[b,c,a],[c,a,b],[c,b,a]];
  const extra=run(permutations.map(([lead,second,third])=>({group,lead,second,third})));
  const orders=[validation[0],...extra].map(({originalPct,...r})=>r);
  write("orders",orders);
  console.log("Completed",strategies.concat(teams,validation,extra).reduce((n,r)=>n+r.battles,0),"squad fights");
}
if(require.main===module){
  if(isMainThread)main().catch(e=>{console.error(e);process.exitCode=1;});
  else parentPort.postMessage(run(workerData));
}
module.exports={draw,generator,candidates,referenceCandidates,styles,pair,row};
