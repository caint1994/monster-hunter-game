import test from "node:test";
import assert from "node:assert/strict";
import economy from "../balance/seeker-progression.cjs";
const audit=economy.runAudit();
test("combined scanner and Seeker economy retains deterministic scan rarity and distinct repeat rewards",()=>{
  assert.equal(audit.scan.count,10000);
  assert.equal(Object.values(audit.scan.categories).reduce((a,b)=>a+b,0),10000);
  assert.ok(audit.scan.essenceDropRate>.025&&audit.scan.essenceDropRate<.05);
  assert.ok(audit.scan.averageEssenceXP>2&&audit.scan.averageEssenceXP<9);
  assert.ok(audit.scan.genesis<10);
  assert.equal(audit.activityXP.newScan,25);
  assert.equal(audit.activityXP.repeatScan,5);
  assert.equal(audit.captureXP,50);
  assert.equal(audit.repeatMonsterXP,25);
  assert.equal(audit.maxRepeatMonsterXP,221);
  assert.deepEqual(audit.duplicateTraining.map(x=>x.newXP),[25,43,73,123,173,221,0]);
});
test("rank economy benchmark preserves every milestone and unlimited advancement",()=>{
  assert.equal(audit.plateau,500);
  for(const row of audit.checkpoints){
    assert.ok(row.xp>=0&&row.nextCost>0&&row.nextCost<=500);
    assert.ok(row.activitiesToReach.newScan<row.activitiesToReach.repeatScan);
    assert.ok(row.activitiesToReach.standard>row.activitiesToReach.rival);
  }
  const rank100=audit.checkpoints.find(x=>x.rank===100);
  assert.equal(rank100.rewards.monsters.Legendary,1);
  assert.equal(rank100.rewards.gear,1);
  assert.ok(audit.checkpoints.at(-1).rank>100);
  assert.ok(audit.checkpoints.at(-1).rewards.essenceXP>rank100.rewards.essenceXP);
});
test("successful ladder and mixed activity projections reconcile XP, coins and essence",()=>{
  const standard=audit.scenarios.find(x=>x.name==="400 Standard wins");
  const rival=audit.scenarios.find(x=>x.name==="400 Rival wins");
  const both=audit.scenarios.find(x=>x.name==="Both complete ladders");
  const mixed=audit.scenarios.find(x=>x.name==="Mixed discovery and combat");
  assert.equal(standard.xp,4000);
  assert.equal(rival.xp,10000);
  assert.equal(standard.directCoins,8000);
  assert.equal(rival.directCoins,26000);
  assert.equal(both.xp,standard.xp+rival.xp);
  assert.equal(mixed.xp,both.xp+200*25+200*5);
  assert.ok(mixed.rank>both.rank&&both.rank>rival.rank&&rival.rank>standard.rank);
  assert.ok(standard.rankRewards.essenceXP<audit.xpToLevel100.Common);
});


test("level-scaled duplicate training remains bounded and improves all rarity curves",()=>{
  for(const p of audit.duplicateOnlyProjection){
    assert.ok(p.newDailyScansTo100>300,"Repeated scanning should supplement battles, not replace them");
    assert.ok(p.newDailyScansTo100<p.oldDailyScansTo100);
  }
  assert.ok(audit.duplicateOnlyProjection[1].newDailyScansTo100>audit.duplicateOnlyProjection[0].newDailyScansTo100);
});
