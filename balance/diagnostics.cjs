const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const engine=require("./engine.cjs");
module.exports=function diagnostics(data,out){
  fs.mkdirSync(out,{recursive:true});
  const e=engine(),profiles=e.roster.map((m,i)=>({...m,...e.profile(e.build(i,50,0))}));
  const types=[...new Set(profiles.map(p=>p.type))];
  const rate=(n,d)=>100*n/d,fmt=n=>n.toFixed(2);
  const table=(file,rows)=>{
    const csv=[Object.keys(rows[0]),...rows.map(r=>Object.values(r))];
    fs.writeFileSync(path.join(out,file),csv.map(r=>r.join(",")).join("\n")+"\n");
  };
  function group(members,against=profiles){
    const a=new Set(members.map(m=>m.name)),b=new Set(against.map(m=>m.name));
    const totals={};
    for(const [mode,{rows}] of Object.entries(data)){
      let wins=0,games=0,playerWins=0,playerFirst=0,surges=0;
      for(const r of rows){
        if(a.has(r.player)&&b.has(r.enemy)){
          wins+=r.playerWins;playerWins+=r.playerWins;games+=r.trials;
          playerFirst+=r.playerFirst;surges+=r.surge;
        }
        if(a.has(r.enemy)&&b.has(r.player)){wins+=r.enemyWins;games+=r.trials;}
      }
      assert.ok(games>0);
      totals[mode]={games,both:rate(wins,games),player:rate(playerWins,games/2),
        first:rate(playerFirst,games/2),surges:rate(surges,games/2)};
    }
    const {baseline:x,neutral,equal,charged,noPassive,noSurge,speed}=totals;
    return {appearances:x.games,win:fmt(x.both),neutral:fmt(neutral.both),equalStats:fmt(equal.both),
      charged:fmt(charged.both),playerWin:fmt(x.player),speedGain:fmt(speed.player-x.player),
      initiativeGain:fmt(speed.first-x.first),passiveGain:fmt(x.player-noPassive.player),
      surgeGain:fmt(x.player-noSurge.player),surgeUse:fmt(x.surges)};
  }
  const species=profiles.map(p=>({name:p.name,primary:p.type,secondary:p.types[1]||"",role:p.role,
    ...p.stats,surge:p.surge,...group([p])}));
  table("species.csv",species);
  const byType=t=>profiles.filter(p=>p.type===t);
  const typeRows=types.map(type=>({type,...group(byType(type))}));
  table("types.csv",typeRows);
  const pairs=types.flatMap(a=>types.map(b=>{
    const {appearances,win,neutral}=group(byType(a),byType(b));
    return {type:a,opponent:b,appearances,win,neutral};
  }));
  assert.equal(pairs.length,169);
  table("matchups.csv",pairs);
  const passives=Object.entries(data.baseline.passives).map(([id,p])=>{
    const off=data.noPassive.passives[id];
    assert.equal(p.trials,off.trials);
    return {id,name:p.name,trials:p.trials,gain:fmt(rate(p.wins-off.wins,p.trials))};
  }).sort((a,b)=>b.gain-a.gain);
  table("passives.csv",passives);
  const all=group(profiles);
  const summary=["# Phase 9C • Level 50 solo diagnostics","",
    "Seven matched runs of 265,200 fights each. The reference run matched every Phase 9B level 50 row. [Experiment settings and limits](../README.md#phase-9c).","",
    "## Win rates by primary type","",
    "Both sides are weighted equally. Neutral removes elemental damage multipliers. Equal stats replaces the six base stats with roster averages. Charged starts both sides on 35 Signal.","",
    "| Type | Baseline | Neutral | Equal stats | Charged |","|---|---:|---:|---:|---:|",
    ...typeRows.map(r=>"| "+r.type+" | "+[r.win,r.neutral,r.equalStats,r.charged].join("% | ")+"% |"),
    "","## Player-side effects","",
    "With the same opponents and seeds, 20% extra speed changed opening initiative by "+all.initiativeGain+" percentage points and player wins by "+all.speedGain+" points. Having a passive changed wins by "+all.passiveGain+" points. Using Signature Surge when ready changed wins by "+all.surgeGain+" points. Surges fired in "+all.surgeUse+"% of player battles.","",
    "## Primary type matchup matrix","",
    "Each cell shows the row type’s win percentage against the column type. Same-type cells exclude mirror fights. Secondary types remain active.","",
    "| Type | "+types.join(" | ")+" |","|---|"+"---:|".repeat(types.length),
    ...types.map(t=>"| "+t+" | "+pairs.filter(p=>p.type===t).map(p=>p.win).join(" | ")+" |"),
    "","## Passive effects","",
    "Gain measures the player win-rate change in percentage points with each rolled passive enabled versus disabled on the same builds.","",
    "| Passive | Fights | Gain |","|---|---:|---:|",...passives.map(p=>"| "+p.name+" | "+p.trials+" | "+p.gain+" |"),
    "","[52 species and Surges](species.csv) · [Type totals](types.csv) · [169 matchups](matchups.csv) · [Passive breakdown](passives.csv)",""];
  fs.writeFileSync(path.join(out,"README.md"),summary.join("\n"));
};
