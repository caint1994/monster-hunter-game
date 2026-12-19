// Complete multi-turn matches against disposable PostgreSQL; synthetic identities only.
// Exercise event histories beyond PostgreSQL's inline JSONB storage threshold.
import assert from 'node:assert/strict';
const users=['ffffffff-ffff-4fff-afff-ffffffffffff','abababab-abab-4bab-abab-abababababab'];
const teams=[
 [{barcode:'long-a1',familyId:'mythelectric',name:'Thundoraptor',level:100,rarity:'Mythical'},{barcode:'long-a2',familyId:'fire',name:'Emberfang',level:100,rarity:'Epic'},{barcode:'long-a3',familyId:'water',name:'Tideclaw',level:100,rarity:'Common'}],
 [{barcode:'long-b1',familyId:'mythfire',name:'Lavathan',level:30,rarity:'Mythical'},{barcode:'long-b2',familyId:'water',name:'Tideclaw',level:30,rarity:'Rare'},{barcode:'long-b3',familyId:'electric',name:'Stormvex',level:30,rarity:'Rare'}]
];
const saves=teams.map(monsters=>({data:{monsterCollection:JSON.stringify(monsters),monsterInventory:'{}',monsterDiscoveryExpansion:'{}'}}));
export async function runLongMatches(c,rpc){
 for(let i=0;i<2;i++){
  await c.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[users[i]]);
  await c.query('insert into public.player_saves values($1,$2)',[users[i],saves[i]]);
 }
 await c.query('update seeker_arena.squad_ranked_rollout set enabled=false');
 // Uncompressed external storage forces the same TOAST representation that
 // occurs when real event frames accumulate. No production schema changes.
 await c.query('alter table seeker_arena.squad_rooms alter column events set storage external');
 for(const [mode,channel] of [['casual','friend'],['competitive','online']]){
  const open=await rpc(users[0],channel,{mode,team:teams[0].map(m=>m.barcode)});
  let b=await rpc(users[1],channel==='friend'?'join':'online',{mode,team:teams[1].map(m=>m.barcode),code:open.match.code});
  const id=b.match.id;
  let priorSeq=0;
  for(let turn=1;turn<=60;turn++){
   let a=await rpc(users[0],'read',{mode});
   assert.equal(a.match.turn,turn);
   assert.equal(a.match.phase,'active');
   const action={mode,id,turn,move:'Guard'};
   a=await rpc(users[0],'move',action);
   assert.equal(a.match.locked,true);
   // A read between the two moves must still be able to serialize the stored frames.
   const pending=await rpc(users[1],'read',{mode});
   assert.equal(pending.match.turn,turn);
   try{b=await rpc(users[1],'move',action);}catch(e){console.error('Long match failed',mode,channel,turn,e.where);throw e;}
   assert.equal(b.match.eventSeq,priorSeq+2);
   priorSeq=b.match.eventSeq;
   assert.equal(b.match.events.length,Math.min(priorSeq,16));
   assert.equal(b.match.events.at(-1).seq,priorSeq);
   assert.equal(b.match.events[0].seq,priorSeq-b.match.events.length+1);
   const other=await rpc(users[0],'read',{mode});
   assert.deepEqual(other.match.events,b.match.events);
   assert.equal(other.match.hp,b.match.enemyHp);
   assert.equal(other.match.enemyHp,b.match.hp);
   assert.equal(b.match.phase,turn===60?'done':'active');
   if(turn<60)assert.equal(b.match.turn,turn+1);
  }
  assert.equal(b.match.result,'Draw');
  for(const u of users)await rpc(u,'dismiss',{mode,id});
  console.log('Full 60-turn',mode,channel,'battle with large event history PASS');
 }
 // Restore the fixture's default storage mode, then finish natural attacks.
 await c.query('alter table seeker_arena.squad_rooms alter column events set storage extended');
 for(const [mode,channel] of [['casual','online'],['competitive','friend']]){
  let a=await rpc(users[0],channel,{mode,team:teams[0].map(m=>m.barcode)});
  let b=await rpc(users[1],channel==='friend'?'join':'online',{mode,team:teams[1].map(m=>m.barcode),code:a.match.code});
  const id=b.match.id;
  let knockouts=0,replacements=0,iterations=0;
  while(b.match.phase==='active'&&iterations++<90){
   a=await rpc(users[0],'read',{mode});b=await rpc(users[1],'read',{mode});
   for(const [i,state] of [a,b].entries()){
    if(state.match.replacement){
     knockouts++;
     const action=state.match.actions.find(x=>x.replacement&&x.available);
     assert.ok(action,'healthy reserve available');
     await rpc(users[i],'replace',{mode,id,turn:state.match.turn,move:action.id});replacements++;
    }
   }
   a=await rpc(users[0],'read',{mode});b=await rpc(users[1],'read',{mode});
   if(b.match.phase!=='active')break;
   if(a.match.replacement||b.match.replacement)continue;
   for(const [i,state] of [a,b].entries()){
    const move=state.match.actions.find(x=>x.id==='Signature'&&x.available)||state.match.actions.find(x=>x.id==='energy'&&x.available)||state.match.actions.find(x=>x.id==='physical'&&x.available)||state.match.actions.find(x=>x.id==='Guard'&&x.available);
    assert.ok(move);
    try{await rpc(users[i],'move',{mode,id,turn:state.match.turn,move:move.id});}catch(e){console.error('Combat history failed',mode,channel,state.match.turn,e.where);throw e;}
   }
   b=await rpc(users[1],'read',{mode});
  }
  assert.equal(b.match.phase,'done');
  assert.ok(replacements>0,'battle exercised forced replacement');
  assert.ok(['Victory','Defeat','Draw'].includes(b.match.result));
  a=await rpc(users[0],'read',{mode});
  assert.equal(a.match.result,({Victory:'Defeat',Defeat:'Victory',Draw:'Draw'})[b.match.result]);
  for(const u of users)await rpc(u,'dismiss',{mode,id});
  console.log('Full 3v3 combat',mode,channel,'with',replacements,'forced replacements and both results PASS');
 }
 for(let i=0;i<2;i++)assert.deepEqual((await c.query('select payload from public.player_saves where user_id=$1',[users[i]])).rows[0].payload,saves[i]);
 assert.equal((await c.query('select sum(played)::int played from seeker_arena.squad_players where uid=any($1::uuid[])',[users])).rows[0].played,0);
}
