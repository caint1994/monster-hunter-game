const test=require("node:test");
require("./riven-starters.test.cjs");
const assert=require("node:assert/strict");
const engine=require("../balance/engine.cjs")();
const levels=[5,10,25,35,50,65];
for(let i=0;i<levels.length;i++)test("Story encounter "+(i+1)+" seeded combat audit",()=>{
 const level=levels[i],stage={mode:"story",number:i+1};
 const totals={beginner:0,tactical:0,competitive:0};
 for(let seed=1;seed<=60;seed++){
  const team=[0,13,29].map((offset)=>engine.build((seed+offset)%48,level,seed,"Common"));
  const battle=engine.campaignSetup(team,stage,seed);
  assert.equal(battle.rivalSquad.length,i<2?1:3);
  assert.ok(battle.rivalSquad.every(m=>m.monster.level===level));
  if(i===5)assert.equal(battle.rivalSquad[2].boss,true);
  for(const style of Object.keys(totals)){
   const result=engine.squadFight(team,null,style,seed,stage);
   assert.ok(["player","enemy","draw"].includes(result.winner));
   totals[style]+=Number(result.winner==="player");
  }
 }
 console.log("Story "+(i+1)+" wins out of 60 per policy: "+JSON.stringify(totals));
});
