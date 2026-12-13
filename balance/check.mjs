import {execFileSync} from "node:child_process";
import {appendFileSync,mkdtempSync,readFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import assert from "node:assert/strict";
import {parse,solo,levels,win,sum} from "./dashboard-data.mjs";
import engine from "./engine.cjs";

const here=fileURLToPath(new URL(".",import.meta.url));
export const readReports=dir=>name=>parse(readFileSync(join(dir,name+".csv"),"utf8"));
const baseline=readReports(join(here,"phase9h"));
const game=engine();
const canonical=name=>Object.hasOwn(game.legacySpeciesNames,name)?game.legacySpeciesNames[name]:name;
const historicalRoster=readReports(here)("diagnostics/species").map(m=>({...m,name:canonical(m.name)}));
const currentRoster=game.roster.map((m,i)=>({name:m.name,primary:m.type,role:game.profile(game.build(i,50,0)).role}));
assert.deepEqual(historicalRoster.map(m=>m.name).sort(),currentRoster.map(m=>m.name).sort(),"Historical roster must map bijectively to current species");
const canonicalPairs=rows=>rows.map(r=>({...r,player:canonical(r.player),enemy:canonical(r.enemy)}));
const pct=n=>n.toFixed(2)+"%";
const outside=n=>n<45||n>55;
const trio=r=>[r.lead,r.second,r.third].map(canonical).join("/");
const stage=r=>[r.mode,r.size,r.style,r.level,r.number].join("/");
const counts=(values,total)=>values.every(n=>Number.isSafeInteger(n)&&n>=0)&&values.reduce((a,b)=>a+b,0)===total;

export function check(read){
  const failures=[],summary=[];
  let battles=0;
  const flag=(label,now,old)=>failures.push(label+" — "+(old===undefined?"":pct(old)+" → ")+pct(now));
  const sets=[],previous=[];
  for(const level of levels){
    const file="level-"+level, rows=read(file);
    assert.equal(rows.length,2652,file);
    for(const r of rows){
      assert.ok(r.level===level&&r.trials===100&&counts([r.playerWins,r.enemyWins,r.draws],100)
        &&Number.isInteger(r.turns)&&r.turns>=100,"Invalid solo result in "+file);
    }
    sets.push(rows);
    previous.push(baseline(file));
    battles+=sum(rows,"trials");
  }
  function compareSolo(label,rows,old,overall=false){
    const now=solo(canonicalPairs(rows),currentRoster),before=solo(canonicalPairs(old),historicalRoster);
    const prior=new Map(before.monsters.map(m=>[m.name,win(m)]));
    for(const m of now.monsters){
      const rate=win(m),was=prior.get(m.name);
      if(outside(rate)&&(overall||!outside(was)||Math.abs(rate-50)>Math.abs(was-50)+2))
        flag(label+" "+m.name,rate,was);
    }
    const turns=now.turns/now.battles;
    if(Math.abs(turns-before.turns/before.battles)>1)failures.push(label+" mean duration changed by over one turn");
    summary.push(label+" — "+now.monsters.filter(m=>!outside(win(m))).length+"/52 in range, "+turns.toFixed(2)+" turns");
  }
  compareSolo("Overall",sets.flat(),previous.flat(),true);
  levels.forEach((l,i)=>compareSolo("Level "+l,sets[i],previous[i]));

  function checked(file,key,same=true){
    const rows=read(file),old=baseline(file),prior=new Map(old.map(r=>[key(r),r]));
    assert.equal(rows.length,old.length,file);
    assert.equal(new Set(rows.map(key)).size,rows.length,"Duplicate entry in "+file);
    for(const r of rows){
      const n=file==="campaign"?r.trials:r.battles;
      const ref=same?prior.get(key(r)):old[0];
      assert.ok(ref&&n===(ref.trials??ref.battles)&&counts([r.wins,r.losses,r.draws],n),"Invalid "+file+" row "+key(r));
      battles+=n;
    }
    return {rows,prior};
  }
  const {rows:teams,prior}=checked("teams",trio);
  const {rows:validation}=checked("validation",trio,false);
  const {rows:orders}=checked("orders",trio,false);
  const {rows:strategies,prior:oldStrategies}=checked("strategies",r=>r.style);
  const sorted=teams.slice().sort((a,b)=>b.wins-a.wins);
  assert.deepEqual(validation.map(trio).sort(),sorted.slice(0,10).concat(sorted.slice(-10)).map(trio).sort(),"Wrong validation teams");
  // The first ordering reuses the validation sample for the winning trio.
  assert.equal(trio(orders[0]),trio(validation[0]));
  assert.equal(orders[0].wins,validation[0].wins);
  battles-=orders[0].battles;
  const members=r=>trio(r).split("/").sort().join("/");
  assert.ok(orders.every(r=>members(r)===members(sorted[0])),"Wrong lead-order sample");
  for(const r of teams){
    const was=win(prior.get(trio(r)));
    if(win(r)>80||win(r)-was>10)flag("Squad screen "+trio(r),win(r),was);
  }
  for(const r of [...validation,...orders])if(win(r)>75)flag("Dominant trio "+trio(r),win(r));
  for(const r of strategies){
    const was=win(oldStrategies.get(r.style));
    if(Math.abs(win(r)-was)>5)flag("Strategy "+r.style,win(r),was);
  }
  summary.push("Best rechecked squad — "+pct(Math.max(...validation.map(win))));

  const campaign=checked("campaign",stage);
  const groups=new Map();
  for(const r of campaign.rows){
    const old=campaign.prior.get(stage(r));
    const label=[r.mode,r.size===1?"solo":"squad",r.style].join(" ");
    const add=k=>{
      const g=groups.get(k)??{n:0,wins:0,old:0};
      g.n+=r.trials;g.wins+=r.wins;g.old+=old.wins;
      groups.set(k,g);
    };
    add(label);
    if(["standard","rival","tower"].includes(r.mode))add(label+" block "+Math.ceil(r.number/25));
    if(100*(old.wins-r.wins)/r.trials>15)flag(stage(r),100*r.wins/r.trials,100*old.wins/r.trials);
  }
  for(const [label,g] of groups){
    const now=100*g.wins/g.n,was=100*g.old/g.n;
    const block=label.includes(" block "),standard=label.startsWith("standard ");
    const limit=block?5:standard?1:3;
    if(was-now>limit||(!block&&label.startsWith("standard squad ")&&now<95))
      flag(label,now,was);
    if(!block)summary.push(label+" — "+pct(now));
  }
  assert.equal(battles,2146648);
  return {battles,summary,failures};
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const dir=mkdtempSync(join(tmpdir(),"scanborn-"));
  try{
    for(const file of ["run.cjs","squads.cjs","campaign.cjs"])
      execFileSync(process.execPath,[join(here,file),dir],{stdio:"inherit",env:{...process.env,TRIALS:"100",SEED:"9001",RAW:"0",BALANCE_REFERENCE_TEAMS:join(here,"phase9h","teams.csv")}});
    const {battles,summary,failures}=check(readReports(dir));
    const report=["## Scanborn battle balance",battles+" battles compared with Phase 9H",
      "### "+failures.length+" flags",...failures.map(x=>"- "+x),"### Results",...summary.map(x=>"- "+x)].join("\n")+"\n";
    console.log(report);
    if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,report);
    if(failures.length)process.exitCode=1;
  }finally{rmSync(dir,{recursive:true,force:true});}
}
