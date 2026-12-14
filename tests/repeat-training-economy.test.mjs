import test from "node:test";
import assert from "node:assert/strict";
import training from "../balance/repeat-training.cjs";

const audit=training.runAudit();
const levels=[1,10,25,50,75,100],rarities=["Common","Uncommon","Rare","Epic","Legendary","Mythical"];
const modes=["standard","rival"];
test("audit covers actual replay encounters at every selectable tier and all rarity curves",()=>{
  assert.equal(audit.tiers.length,12);
  for(const mode of modes){
    const rows=audit.tiers.filter(r=>r.mode===mode);
    assert.deepEqual(rows.map(r=>r.level),levels);
    for(const r of rows){
      assert.equal(r.samples,48);
      assert.equal(r.opponents,mode==="rival"?3:1);
      assert.equal(r.stage,r.level*4);
      assert.deepEqual(r.projections.map(p=>p.rarity),rarities);
      for(const p of r.projections){
        for(const path of [p.shared,p.active]){
          const wins=[25,50,75,100].map(level=>path[level]);
          assert.ok(wins.every((n,i)=>Number.isSafeInteger(n)&&n>0&&(!i||n>=wins[i-1])));
        }
        assert.ok(p.shared[100]>=p.active[100],"Shared training must not outpace equivalent active KO rewards");
        assert.ok(p.newLevel50To100>0&&p.newLevel50To100<p.shared[100]);
      }
      for(let i=1;i<r.projections.length;i++){
        assert.ok(r.projections[i].shared[100]>=r.projections[i-1].shared[100],"Rarer monsters take at least as long to train");
      }
    }
  }
});

test("repeat rewards preserve difficulty incentives and level-100 payout",()=>{
  for(const mode of modes){
    const rows=audit.tiers.filter(r=>r.mode===mode);
    assert.deepEqual(rows.map(r=>r.coins),mode==="standard"?[1,2,5,10,15,20]:[1,5,13,30,53,80]);
    assert.deepEqual(rows.map(r=>r.seekerXP),mode==="standard"?[1,1,3,5,8,10]:[1,3,7,13,19,25]);
    for(let i=1;i<rows.length;i++){
      assert.ok(rows[i].projections[0].shared[100]<rows[i-1].projections[0].shared[100],"Harder tiers train faster per win");
      assert.ok(rows[i].winsPerMatureRank<=rows[i-1].winsPerMatureRank);
    }
  }
  assert.equal(audit.ladderBaseline.xp,14000);
  assert.equal(audit.ladderBaseline.rank,35);
  assert.equal(audit.rank100XP,46100);
  assert.deepEqual(audit.duplicateXP.map(r=>r.xp),[25,73,123,173,221,0]);
});
test("report replay projection results for tuning",()=>{
  console.log("Phase 10F.6 repeat training audit:",JSON.stringify(audit));
});
