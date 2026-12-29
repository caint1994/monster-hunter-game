const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const engine=require("../balance/engine.cjs");
const run=require("../balance/run.cjs");

test("all Phase 9H species load at every historical benchmark level",()=>{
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

// Run the longer, paired pre/post-release benchmark locally with
// SCANBORN_FULL_CHART=1 node --test --test-name-pattern="15-type" tests/simulation.test.cjs
// The routine check still plays every ordered pairing, on both forms and at all six levels.
test("15-type solo balance across the full roster and both forms",t=>{
  const extended=process.env.SCANBORN_FULL_CHART==="1";
  // Sample 12 builds per pairing, or 24 in the longer chart comparison.
  // Rotate through a larger pool so the same few passive rolls don't decide
  // every matchup for one species. Both screens use the same 45–55% limits.
  const trials=extended?24:12,levels=[1,10,25,50,75,100];
  const game=engine(null,{fullRoster:true}),names=game.roster.map(m=>m.name),size=names.length;
  assert.equal(size,72);
  assert.equal(new Set(game.roster.flatMap(m=>m.types)).size,15);
  assert.equal(game.roster.filter(m=>m.types.length===2).length,46);
  const types=name=>game.roster.find(m=>m.name===name).types;
  assert.deepEqual(types("Gearmantis"),["Metal","Insect"]);
  assert.deepEqual(types("Prismwing"),["Light","Insect"]);
  assert.deepEqual(types("Knockturn"),["Shadow","Warrior"]);
  function screen(sim,size=names.length){
    const entrants=names.slice(0,size);
    assert.deepEqual(sim.roster.slice(0,size).map(m=>m.name),entrants);
    let battles=0;
    const points=entrants.map(()=>[0,0]);
    for(const level of levels)for(const form of [0,1]){
      const pool=Array.from({length:120},(_,trial)=>
        entrants.map((_,i)=>sim.build(i,level,trial,"Common",null,{radiant:!!form})));
      const stride=pool.length/trials;
      assert.ok(Number.isInteger(stride));
      for(let i=0;i<size;i++)for(let j=i+1;j<size;j++)for(let round=0;round<trials;round++){
        const trial=(i+j+level+round*stride)%pool.length;
        const builds=pool[trial];
        // Swap player and enemy with identical initial rolls to cancel AI side bias.
        const seed=(9001^Math.imul(((level*size+i)*size+j)*10000+trial,0x9e3779b1))>>>0;
        for(const [p,e] of [[i,j],[j,i]]){
          const {winner}=sim.fight(builds[p],builds[e],seed);
          assert.ok(["player","enemy","draw"].includes(winner));
          const won=winner==="player"?1:winner==="draw"?0.5:0;
          points[p][form]+=won;
          points[e][form]+=1-won;
          battles++;
        }
      }
    }
    assert.equal(battles,size*(size-1)*levels.length*2*trials);
    const matchesPerForm=2*(size-1)*levels.length*trials;
    return points.map(([a,b])=>[a,b,(a+b)/2].map(n=>100*n/matchesPerForm));
  }
  const live=screen(game);
  const previous=engine(null,{fullRoster:true,priorChart:true});
  assert.deepEqual(previous.roster.map(m=>m.name),names.slice(0,57));
  assert.equal(new Set(previous.roster.flatMap(m=>m.types)).size,13);
  // Compare the same 57 opponents and seeds on each chart, then report the
  // live 72-species result separately. The fifteen newcomers have no old typing.
  const before=extended?screen(previous,57):null;
  const after=extended?screen(game,57):null;
  for(const [i,[standard,radiant,average]] of live.entries()){
    if(extended||types(names[i]).some(type=>type==="Insect"||type==="Warrior")){
      const old=before?.[i]?"(57 species "+before[i][2].toFixed(2)+"% → "+after[i][2].toFixed(2)+"%)  ":"";
      t.diagnostic(names[i]+" "+old+average.toFixed(2)+"% (Standard "+standard.toFixed(2)+"%, Radiant "+radiant.toFixed(2)+"%)");
    }
    for(const rate of [standard,radiant])
      assert.ok(Math.abs(rate-50)<=5,names[i]+" outside 45–55% at "+rate+"%");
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

test("specialty experiments replay with paired seeds and do not change the default simulator",()=>{
 const e=engine(),p=e.build(0,100,0),a=e.build(6,100,0);
 const original=e.fight(p,a,923),before=JSON.stringify([p,a]);
 for(const move of e.specialties(p)){
  const generic=e.specialtyFight(p,a,923,move.key,false,true,80);
  const variant=e.specialtyFight(p,a,923,move.key,true,true,80);
  assert.ok(generic.specialtySelections>0&&variant.specialtySelections>0);
  assert.deepEqual(e.specialtyFight(p,a,923,move.key,true,true,80),variant);
  assert.throws(()=>e.specialtyFight(p,a,923,move.key,true,true,101),/Invalid starting Signal/);
  assert.throws(()=>e.specialtyFight(e.build(0,1,0),a,923,move.key),/Unavailable specialty/);
 }
 assert.deepEqual(e.fight(p,a,923),original);
 assert.equal(JSON.stringify([p,a]),before);
});
test("specialty benchmark covers 104 moves at unlock, maximum level and charged Signal",()=>{
 const {benchmark}=require("../balance/specialties.cjs");
 const report=benchmark({trials:1,stride:4});
 assert.equal(report.rows.length,312);
 assert.equal(report.battles,8112);
 assert.equal(report.summary.charged.selected,104);
 assert.equal(new Set(report.rows.map(r=>r.move)).size,104);
 assert.ok(report.rows.every(r=>r.trials===13&&Math.abs(r.delta)<=100));
});
