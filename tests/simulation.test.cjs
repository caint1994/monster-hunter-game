const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const engine=require("../balance/engine.cjs");
const run=require("../balance/run.cjs");

test("all permanent species load at every benchmark level",()=>{
  const e=engine();
  assert.equal(e.roster.length,52);
  assert.equal(new Set(e.roster.map(m=>m.type)).size,12);
  assert.equal(new Set(e.roster.flatMap(m=>m.types)).size,13);
  assert.equal(e.roster.filter(m=>m.types.length===2).length,24);
  assert.ok(e.roster.every(m=>m.types[0]===m.type));
  for(const [i,m] of e.roster.entries())for(const level of [1,10,25,50,75,100]){
    const a=e.build(i,level,0);
    assert.equal(a.name,m.name);
    assert.ok(a.max>0&&a.passive.id&&Object.isFrozen(a));
  }
});
test("seeds replay without changing global randomness or combatants",()=>{
  const random=Math.random,e=engine(),p=e.build(1,50,1),a=e.build(6,50,1);
  const before=JSON.stringify([p,a]);
  const r=e.fight(p,a,923);
  for(let i=0;i<100;i++){
    const result=e.fight(a,p,i);
    assert.ok(result.turn>=1&&result.turn<=60);
    if(result.winner==="player")assert.equal(result.playerDamage,p.max+result.enemyHeal);
    if(result.winner==="enemy")assert.equal(result.enemyDamage,a.max+result.playerHeal);
  }
  assert.deepEqual(e.fight(p,a,923),r);
  assert.equal(Math.random,random);
  assert.equal(JSON.stringify([p,a]),before);
});
test("all directions replay identically and a different seed changes outcomes",()=>{
  const opts={level:50,trials:1,seed:9001};
  const rows=run(opts);
  assert.deepEqual(rows,run(opts));
  const alt=run({...opts,seed:9002});
  assert.ok(rows.some((r,i)=>r.playerWins!==alt[i].playerWins));
  for(const key of ["conditions","abilities","surge","enemyHeal","playerHeal"])
    assert.ok(rows.some(r=>r[key]>0),key);
});
test("baseline has exactly 100 results per ordered pair and level",()=>{
  let total=0;
  for(const level of [1,10,25,50,75,100]){
    const [header,...lines]=fs.readFileSync(require.resolve("../balance/baseline/level-"+level+".csv"),"utf8").trim().split("\n");
    const fields=header.split(",");
    // Historical baseline may predate the current roster; validate its complete
    // 52-species matchup matrix rather than pretending the names are current.
    const playerColumn=fields.indexOf("player"),enemyColumn=fields.indexOf("enemy");
    assert.ok(playerColumn>=0&&enemyColumn>=0);
    const names=new Set(lines.flatMap(line=>{
      const cells=line.split(",");
      return [cells[playerColumn],cells[enemyColumn]];
    }));
    assert.equal(names.size,52);
    const pending=new Set([...names].flatMap(a=>[...names].filter(b=>a!==b).map(b=>a+"/"+b)));
    for(const line of lines){
      const values=line.split(",");
      const r=Object.fromEntries(fields.map((k,i)=>[k,i===1||i===2?values[i]:Number(values[i])]));
      assert.equal(r.level,level);
      assert.ok(pending.delete(r.player+"/"+r.enemy));
      assert.equal(r.trials,100);
      assert.equal(r.playerWins+r.enemyWins+r.draws,r.trials);
      assert.ok(r.turns>=100&&r.turns<=6000&&r.firstWins<=100&&r.surge<=100);
      total+=r.trials;
    }
    assert.equal(pending.size,0);
  }
  assert.equal(total,1591200);
});

test("Phase 9C experiments stay isolated and preserve the default simulation",()=>{
  const opts={level:50,trials:1,seed:9001};
  const reference=run(opts);
  for(const mode of ["neutral","equal","speed","charged","noPassive","noSurge"]){
    const {rows,passives}=run({...opts,mode});
    assert.equal(rows.length,2652);
    assert.ok(rows.some((r,i)=>r.playerWins!==reference[i].playerWins),mode);
    if(mode==="speed")assert.ok(rows.every((r,i)=>r.playerFirst>=reference[i].playerFirst));
    if(mode==="noSurge")assert.ok(rows.every(r=>!r.surge));
    if(mode==="noPassive")assert.equal(Object.values(passives).reduce((s,p)=>s+p.trials,0),2652);
  }
  assert.deepEqual(run(opts),reference);
});
test("diagnostics cover all species, passive rolls and reciprocal primary matchups",()=>{
  function read(name){
    const [head,...lines]=fs.readFileSync(require.resolve("../balance/diagnostics/"+name+".csv"),"utf8").trim().split("\n");
    return lines.map(line=>{
      const cols=line.split(",");
      return Object.fromEntries(head.split(",").map((k,i)=>[k,cols[i]]));
    });
  }
  const species=read("species"),pairs=read("matchups"),passives=read("passives");
  assert.equal(new Set(species.map(r=>r.name)).size,52);
  assert.equal(new Set(species.map(r=>r.surge)).size,52);
  assert.ok(species.every(r=>Number(r.appearances)===10200));
  assert.equal(new Set(pairs.map(r=>r.type+"/"+r.opponent)).size,169);
  assert.equal(pairs.reduce((n,r)=>n+Number(r.appearances),0),530400);
  assert.equal(passives.reduce((n,r)=>n+Number(r.trials),0),265200);
  for(const r of pairs){
    const other=pairs.find(p=>p.type===r.opponent&&p.opponent===r.type);
    assert.equal(r.appearances,other.appearances);
    for(const key of ["win","neutral"])assert.ok(Math.abs(Number(r[key])+Number(other[key])-100)<.011);
  }
});
