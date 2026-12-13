const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const engine=require("../balance/engine.cjs");
const run=require("../balance/run.cjs");

test("all permanent species load at every benchmark level",()=>{
  const e=engine();
  assert.equal(new Set(e.roster.map(m=>m.type)).size,13);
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
  const names=engine().roster.map(m=>m.name);
  let total=0;
  for(const level of [1,10,25,50,75,100]){
    const pending=new Set(names.flatMap(a=>names.filter(b=>a!==b).map(b=>a+"/"+b)));
    const [header,...lines]=fs.readFileSync(require.resolve("../balance/baseline/level-"+level+".csv"),"utf8").trim().split("\n");
    const fields=header.split(",");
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
