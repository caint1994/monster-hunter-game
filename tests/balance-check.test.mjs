import {test} from "node:test";
import assert from "node:assert/strict";
import {fileURLToPath} from "node:url";
import {check,readReports} from "../balance/check.mjs";

const read=readReports(fileURLToPath(new URL("../balance/phase9h/",import.meta.url)));
function altered(file,edit){
  return check(name=>{
    const rows=read(name);
    if(name===file)edit(rows);
    return rows;
  });
}
test("Phase 9H passes, counting reused lead-order battles only once",()=>{
  const {failures,battles}=check(read);
  assert.deepEqual(failures,[]);
  assert.equal(battles,2146648);
});
test("both overpowered and weak species are visible at one level",()=>{
  const {failures}=altered("level-50",rows=>{
    for(const r of rows){
      if(r.player==="Emberfang"||r.enemy==="Blazetail")r.playerWins=100;
      if(r.enemy==="Emberfang"||r.player==="Blazetail")r.playerWins=0;
      r.enemyWins=100-r.playerWins;
    }
  });
  for(const name of ["Emberfang","Blazetail"]){
    assert.ok(failures.some(f=>f.startsWith("Level 50 "+name)));
    assert.ok(failures.some(f=>f.startsWith("Overall "+name)));
  }
});
test("a dominant rechecked trio is named in the report",()=>{
  const {failures}=altered("validation",rows=>Object.assign(rows[1],{wins:760,losses:240,draws:0}));
  assert.ok(failures.some(f=>f.includes("Dominant trio Gearmantis/Tremormaw/Oaklord")));
});
test("a harder opening for beginner squads is caught despite an easy ladder average",()=>{
  const {failures}=altered("campaign",rows=>{
    for(const r of rows)if(r.mode==="standard"&&r.size===3&&r.style==="beginner"&&r.number<=25){
      r.wins-=9;r.losses+=9;
    }
  });
  assert.ok(failures.some(f=>f.startsWith("standard squad beginner block 1 ")));
});
test("missing or duplicated results fail the check",()=>{
  assert.throws(()=>altered("level-1",rows=>rows.pop()),/level-1/);
  assert.throws(()=>altered("campaign",rows=>rows[0]=rows[1]),/Duplicate/);
});

test("historical species aliases compare without suppressing balance regressions",()=>{
  const aliases={Voltbit:"Voltrix",Sparkstrike:"Stormvex",Finbit:"Razorfinn",Pebblit:"Gravolith",Burrowbit:"Terravex"};
  const renamed=readName=>read(readName).map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>
    [key,["player","enemy","lead","second","third"].includes(key)?aliases[value]||value:value])));
  const result=check(renamed);
  assert.deepEqual(result.failures,[]);
  const changed=check(name=>{
    const rows=renamed(name);
    if(name==="level-50")for(const row of rows){
      if(row.player==="Voltrix"){row.playerWins=100;row.enemyWins=0;row.draws=0;}
      else if(row.enemy==="Voltrix"){row.enemyWins=100;row.playerWins=0;row.draws=0;}
    }
    return rows;
  });
  assert.ok(changed.failures.some(f=>f.startsWith("Level 50 Voltrix")));
});
test("the fixed regression sample contains all 250 historical squads under current names",async()=>{
  const {default:engine}=await import("../balance/engine.cjs");
  const {default:squads}=await import("../balance/squads.cjs");
  const game=engine();
  const pool=squads.referenceCandidates(fileURLToPath(new URL("../balance/phase9h/teams.csv",import.meta.url)));
  assert.equal(pool.length,250);
  const key=names=>names.map(n=>game.legacySpeciesNames[n]||n).join("/");
  assert.deepEqual(pool.map(({team})=>team.map(i=>game.roster[i].name).join("/")).sort(),
    read("teams").map(r=>key([r.lead,r.second,r.third])).sort());
});
