// Phase 10A equipment experiments: paired seeds, production combat, no saves or rewards.
const {appendFileSync,writeFileSync}=require("node:fs");
const assert=require("node:assert/strict");
const engine=require("./engine.cjs");
const soloGear=["fang","armour","core","amplifier","charm","lens","scope"];
const teamGear={amulet:"support",orb:"disruptor"};
const score=r=>r.winner==="player"?1:r.winner==="draw"?.5:0;
function benchmark({trials=4,teamTrials=4,seed=9001}={}){
  assert.ok(Number.isInteger(trials)&&trials>=1&&trials<=100);
  assert.ok(Number.isInteger(teamTrials)&&teamTrials>=1&&teamTrials<=100);
  const game=engine(),{roster,build,fight,squadFight,profile}=game;
  assert.equal(roster.length,52);
  const level=50,base=roster.map((_,i)=>build(i,level,0)),rows=[];
  let battles=0;
  const roll=(i,j,t)=>(seed^Math.imul((i*52+j)*1000+t,0x9e3779b1))>>>0;
  function record(index,kind,tier,mode,baseline,equipped){
    assert.equal(baseline.n,equipped.n);
    rows.push({species:roster[index].name,role:profile(base[index]).role,kind,tier,mode,
      trials:baseline.n,baseScore:baseline.score,equippedScore:equipped.score,
      delta:100*(equipped.score-baseline.score)/baseline.n,
      baseRoles:baseline.roles,equippedRoles:equipped.roles});
  }
  function totals(){return {n:0,score:0,roles:0};}
  function add(sum,r){sum.n++;sum.score+=score(r);sum.roles+=r.roles||0;battles++;}
  for(let i=0;i<roster.length;i++){
    const baseline=totals();
    for(let j=0;j<roster.length;j++)if(i!==j)for(let t=0;t<trials;t++)
      add(baseline,fight(base[i],base[j],roll(i,j,t)));
    for(const kind of soloGear)for(let tier=0;tier<5;tier++){
      const equipped=build(i,level,0,"Common",{kind,tier}),result=totals();
      for(let j=0;j<roster.length;j++)if(i!==j)for(let t=0;t<trials;t++)
        add(result,fight(equipped,base[j],roll(i,j,t)));
      record(i,kind,tier,"solo",baseline,result);
    }
  }
  // Squad-only effects use their actual role actions under the competitive policy.
  // Legal squads, one Mythical at most; only the lead's item is changed.
  function team(lead,offset,excluded=[]){
    const ids=[lead];
    for(let step=0;ids.length<3&&step<52;step++){
      const j=(lead+offset+step)%52;
      if(ids.includes(j)||excluded.includes(j))continue;
      if(roster[j].familyId.startsWith("myth")&&ids.some(k=>roster[k].familyId.startsWith("myth")))continue;
      ids.push(j);
    }
    assert.equal(ids.length,3);return ids.map(j=>base[j]);
  }
  for(let i=0;i<roster.length;i++)for(const [kind,role] of Object.entries(teamGear)){
    if(profile(base[i]).role!==role)continue;
    const left=team(i,7);
    const scenarios=[];
    for(let j=0;j<52;j++)if(j!==i)for(let t=0;t<teamTrials;t++)
      scenarios.push({right:team(j,13+t),seed:roll(i,j,t+500)});
    const baseline=totals();
    for(const s of scenarios)add(baseline,squadFight(left,s.right,"competitive",s.seed));
    for(let tier=0;tier<5;tier++){
      const equipped=[build(i,level,0,"Common",{kind,tier}),...left.slice(1)],result=totals();
      for(const s of scenarios)add(result,squadFight(equipped,s.right,"competitive",s.seed));
      record(i,kind,tier,"squad",baseline,result);
    }
  }
  assert.equal(rows.filter(r=>r.mode==="solo").length,52*7*5);
  assert.ok(rows.every(r=>Number.isFinite(r.delta)&&Math.abs(r.delta)<=100));
  const summary=[];
  for(const kind of [...soloGear,...Object.keys(teamGear)])for(let tier=0;tier<5;tier++){
    const group=rows.filter(r=>r.kind===kind&&r.tier===tier);
    assert.ok(group.length);
    const n=group.reduce((a,r)=>a+r.trials,0),base=group.reduce((a,r)=>a+r.baseScore,0),gear=group.reduce((a,r)=>a+r.equippedScore,0);
    summary.push({kind,tier,species:group.length,trials:n,base:100*base/n,equipped:100*gear/n,
      delta:100*(gear-base)/n,min:Math.min(...group.map(r=>r.delta)),max:Math.max(...group.map(r=>r.delta))});
  }
  return {level,trials,teamTrials,seed,battles,rows,summary};
}
function markdown(report){
  const f=n=>n.toFixed(2);
  return ["## Phase 10A equipment experiments",
    report.battles+" actual offline battles at level "+report.level+"; paired seeds, common monsters.",
    "Win score = wins + half draws. Delta is in percentage points. Only the player lead is equipped.",
    "Solo policy covers seven gear types. Amulet and orb use eligible support/disruptor leads in competitive squads. Relic is progression-only and excluded.",
    "These are screening results, not proof of optimal competitive builds.",
    "| Equipment | Tier | Species | Trials | Baseline | Equipped | Delta | Species range |",
    "|---|---:|---:|---:|---:|---:|---:|---:|",
    ...report.summary.map(r=>"| "+r.kind+" | "+(r.tier+1)+" | "+r.species+" | "+r.trials+" | "+f(r.base)+"% | "+f(r.equipped)+"% | "+f(r.delta)+" | "+f(r.min)+" to "+f(r.max)+" |"),
    "### Review flags (screening thresholds, not pass/fail gates)",
    ...report.summary.filter(r=>r.delta>10||r.delta< -3||r.max>20).map(r=>"- "+r.kind+" tier "+(r.tier+1)+": "+f(r.delta)+" pp overall; highest species uplift "+f(r.max)+" pp"),
    ""].join("\n");
}
if(require.main===module){
  const report=benchmark({trials:Number(process.env.GEAR_TRIALS||4),teamTrials:Number(process.env.GEAR_TEAM_TRIALS||4)});
  const output=markdown(report);console.log(output);
  if(process.env.GITHUB_STEP_SUMMARY)appendFileSync(process.env.GITHUB_STEP_SUMMARY,output);
  if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(report,null,2)+"\n");
}
module.exports={benchmark,markdown};
