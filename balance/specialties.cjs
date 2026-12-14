// Phase 10B: compare each personalized move to its original slot with paired seeds.
// Forced specialty attempts every three turns are a screening policy, not optimal play.
const assert=require("node:assert/strict"),fs=require("node:fs"),engine=require("./engine.cjs");
const score=r=>r.winner==="player"?1:r.winner==="draw"?.5:0;
function benchmark({trials=2,stride=1,seed=24581}={}){
  assert.ok(Number.isInteger(trials)&&trials>=1&&trials<=20);
  assert.ok([1,2,4].includes(stride));
  const game=engine(),{roster,build,specialties,specialtyFight}=game;
  const rows=[];let battles=0;
  for(let i=0;i<roster.length;i++){
    for(const move of specialties(build(i,100,0))){
      for(const [scenario,level,signal] of [["unlock",move.level,null],["max",100,null],["charged",100,80]]){
        let n=0,base=0,variant=0,baseSelections=0,variantSelections=0,baseTurns=0,variantTurns=0;
        const a=build(i,level,0);
        for(let offset=1;offset<roster.length;offset+=stride){
          const j=(i+offset)%roster.length,b=build(j,level,0);
          for(let t=0;t<trials;t++){
            const roll=(seed^Math.imul(i*52+j+1,0x9e3779b1)^Math.imul(level,16777619)^Math.imul(t+1,0x85ebca6b))>>>0;
            const x=specialtyFight(a,b,roll,move.key,false,true,signal),y=specialtyFight(a,b,roll,move.key,true,true,signal);
            n++;battles+=2;base+=score(x);variant+=score(y);
            baseSelections+=x.specialtySelections;variantSelections+=y.specialtySelections;
            baseTurns+=x.turn;variantTurns+=y.turn;
          }
        }
        rows.push({species:roster[i].name,move:move.name,key:move.key,effect:move.tactical||"tradeoff",
          scenario,level,trials:n,base:100*base/n,variant:100*variant/n,delta:100*(variant-base)/n,
          baseSelections,variantSelections,baseTurns:baseTurns/n,variantTurns:variantTurns/n});
      }
    }
  }
  assert.equal(rows.length,312);
  assert.equal(new Set(rows.map(r=>r.move)).size,104);
  assert.ok(rows.every(r=>r.trials>0&&Number.isFinite(r.delta)&&Math.abs(r.delta)<=100));
  assert.ok(rows.filter(r=>r.scenario==="charged").every(r=>r.variantSelections>0),"Charged scenarios must exercise all 104 specialties");
  const summary=Object.fromEntries(["unlock","max","charged"].map(scenario=>{
    const group=rows.filter(r=>r.scenario===scenario),n=group.reduce((a,r)=>a+r.trials,0);
    return [scenario,{pairedTrials:n,meanDelta:group.reduce((a,r)=>a+r.trials*r.delta,0)/n,
      selected:group.filter(r=>r.variantSelections>0).length,flags:group.filter(r=>Math.abs(r.delta)>10).length}];
  }));
  return {seed,trials,stride,battles,rows,summary};
}
function markdown(report){
  const fmt=n=>n.toFixed(2);
  return ["## Phase 10B specialty balance screen",
    report.battles+" simulated fights; paired seeds, common monsters, no equipment.",
    "Specialty attempts are counted at action selection, not successful hits. Charged starts are artificial coverage scenarios.",
    "Flags above 10 percentage points are review signals, not statistical proof or replacements for the full Phase 9H regression gate.",
    "| Scenario | Paired trials | Mean change (pp) | Moves selected | Review flags |","|---|---:|---:|---:|---:|",
    ...Object.entries(report.summary).map(([k,r])=>"| "+k+" | "+r.pairedTrials+" | "+fmt(r.meanDelta)+" | "+r.selected+"/104 | "+r.flags+" |"),
    "### Review flags",
    ...report.rows.filter(r=>Math.abs(r.delta)>10).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta)).map(r=>"- "+r.species+" / "+r.move+" ("+r.scenario+"): "+fmt(r.delta)+" pp; "+r.trials+" paired trials"),
    ""].join("\n");
}
if(require.main===module){
  const report=benchmark({trials:Number(process.env.SPECIALTY_TRIALS||2),stride:Number(process.env.SPECIALTY_STRIDE||1)});
  const output=markdown(report);console.log(output);
  if(process.env.GITHUB_STEP_SUMMARY)fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,output);
  if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2)+"\n");
}
module.exports={benchmark,markdown};
