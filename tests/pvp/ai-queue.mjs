import assert from 'node:assert/strict';

// Disposable accounts only. Rewind the server timestamp rather than making
// CI sleep, then drive the same public RPC used by the online battle screen.
export async function verifyQueue(c,rpc,[a,b,other],ids){
 const call=async(u,action,arg={})=>(await rpc(u,action,{mode:'casual',...arg})).match;
 const enter=(u,n=1)=>call(u,'online',{team:ids.slice(0,n)});
 const ref=({id,phase,turn})=>({id,phase,turn});
 const age=(m,seconds)=>c.query("update seeker_arena.squad_rooms set search_since=clock_timestamp()-$2*interval '1 second' where id=$1",[m.id,seconds]);
 const dismiss=(u,m)=>call(u,'dismiss',ref(m));
 const leave=async(u,m)=>{const res=await call(u,'exit',ref(m));await dismiss(u,res);return res;};
 const save=async()=> (await c.query('select payload from public.player_saves where user_id=$1',[a])).rows[0].payload;
 const initial=await save();
 await c.query('begin');
 try{
  await c.query('set local role authenticated');
  assert.equal((await c.query("select has_table_privilege('authenticated','seeker_arena.ai_records','select') allowed")).rows[0].allowed,false);
  await c.query('reset role');
  for(const [action,mode] of [['friend','casual'],['online','competitive']]){
   const wait=await call(a,action,{mode,team:ids});
   await age(wait,35);
   const m=await call(a,'practice',ref(wait));
   assert.equal(m.phase,'waiting');assert.equal(m.aiOffer,null);assert.equal(m.searchSeconds,null);
   await leave(a,m);
  }
  let m=await enter(a);
  assert.equal(m.phase,'waiting');assert.equal(m.searchSeconds,0);
  const forged=await call(a,'practice',{...ref(m),searchSeconds:55,ai_id:80,skill:5});
  assert.equal(forged.aiOffer,null);assert.equal(forged.phase,'waiting');
  await age(m,15);
  assert.equal((await call(a,'read')).aiOffer,null);
  await age(m,21);
  const offered=await call(a,'read');
  assert.ok(offered.searchSeconds>=21);assert.equal(offered.aiOffer.skill,3);
  assert.equal((await call(other,'practice',ref(m))),null);
  for(const invalid of [{id:'wrong'},{phase:'active'},{turn:2}]){
   const stale=await call(a,'practice',{...ref(m),...invalid});
   assert.equal(stale.phase,'waiting');assert.deepEqual(stale.aiOffer,offered.aiOffer);
  }
  // A real match after the offer invalidates the button and its retries.
  const joined=await enter(b);
  assert.equal(joined.id,m.id);
  const human=await call(a,'practice',ref(m));
  assert.equal(human.phase,'active');assert.equal(human.ai,null);assert.equal(human.aiOffer,null);
  await leave(a,human);await dismiss(b,joined);

  // Two already waiting, differently skilled players meet on the next
  // eligible heartbeat. Squad size is never relaxed.
  await c.query("update seeker_arena.squad_players set casual_form=case when uid=$1 then '{1,1,1,1}'::int[] else '{-1,-1,-1,-1}'::int[] end",[a]);
  const first=await enter(a),second=await enter(b),duo=await enter(other,2);
  assert.equal(second.phase,'waiting');
  await age(duo,31);assert.ok((await call(other,'read')).aiOffer);
  assert.equal((await call(a,'read')).phase,'waiting');
  await age(first,11);
  const wide=await call(a,'read');
  assert.equal(wide.id,second.id);assert.equal(wide.phase,'active');assert.equal(wide.ai,null);
  assert.equal((await call(b,'read')).id,wide.id);
  assert.equal((await call(other,'read')).phase,'waiting');
  await leave(a,wide);await dismiss(b,wide);await leave(other,duo);
  await c.query("update seeker_arena.squad_players set casual_form='{}'");

  const seen=new Set();
  async function practice(n,skill){
   const waiting=await enter(a,n);
   await age(waiting,31);
   const {aiOffer}=await call(a,'read');
   assert.ok(!seen.has(aiOffer.id));seen.add(aiOffer.id);
   const active=await call(a,'practice',{...ref(waiting),ai_id:999,skill:99,team:['bad']});
   assert.equal(active.phase,'active');assert.equal(active.ranked,false);assert.equal(active.aiOffer,null);
   assert.deepEqual(active.ai,aiOffer);assert.equal(active.ai.skill,skill);
   assert.equal(active.opponent,aiOffer.name);assert.deepEqual(active.opponentLook,aiOffer.look);
   assert.equal(active.enemyTeam.length,n);assert.equal(active.enemyName,aiOffer.favourite);
   assert.equal(active.enemyLevel,50);assert.equal(active.level,50);
   assert.deepEqual(await call(a,'practice',ref(waiting)),active);
   assert.equal((await c.query('select b from seeker_arena.squad_rooms where id=$1',[active.id])).rows[0].b,null);
   return active;
  }
  m=await practice(1,3);
  const late=await enter(b);assert.equal(late.phase,'waiting');await leave(b,late);
  assert.equal(await call(other,'move',{...ref(m),move:'physical'}),null);
  const lost=await leave(a,m);assert.equal(lost.result,'Defeat');assert.equal(lost.ai.losses,1);
  m=await practice(2,3);
  await c.query("update seeker_arena.squad_rooms set deadline=now()-interval '1 second' where id=$1",[m.id]);
  const timeout=await call(a,'read');
  assert.equal(timeout.result,'Defeat');assert.equal(timeout.ai.losses,1);
  assert.deepEqual(await call(a,'exit',ref(m)),timeout);
  await dismiss(a,timeout);
  m=await practice(3,2);
  await c.query('savepoint invalid_move');
  await c.query('set local role authenticated');
  await assert.rejects(c.query("select public.seeker_squad_arena('move',$1)",[{...ref(m),move:'not-a-move'}]),/unavailable/);
  await c.query('rollback to invalid_move');
  await c.query(`update seeker_arena.squad_rooms set oa=jsonb_set(oa,'{charge}','100'),
      ob=jsonb_set(ob,'{charge}','100'),tb=jsonb_set(tb,'{0,hp}','1') where id=$1`,[m.id]);
  const boost=await call(a,'boost',{...ref(m),move:'Overload:amplify'});
  assert.equal(boost.overload.used,true);
  assert.deepEqual(await call(a,'boost',{...ref(m),move:'Overload:amplify'}),boost);
  let next=await call(a,'move',{...ref(m),move:'physical'});
  assert.equal(next.turn,2);assert.equal(next.locked,false);
  assert.deepEqual(await call(a,'move',{...ref(m),move:'Guard'}),next);
  assert.ok(next.events.some(e=>e.side==='b'&&e.frame));
  // Continue through a full fight, including both kinds of replacement.
  for(let j=0;j<125&&next.phase==='active';j++){
   assert.equal(next.enemyReplacement,false);
   const legal=next.actions.filter(x=>x.available);
   const move=next.replacement ? legal.find(x=>x.id.startsWith('Switch:')) :
     legal.find(x=>x.id==='physical')||legal.find(x=>!x.id.startsWith('Overload:'));
   assert.ok(move);
   next=await call(a,next.replacement?'replace':'move',{...ref(next),move:move.id});
   assert.equal(next.locked,false);
  }
  assert.equal(next.phase,'done');assert.ok(['Victory','Defeat','Draw'].includes(next.result));
  assert.equal(next.ai.wins+next.ai.losses+next.ai.draws,1);
  assert.deepEqual((await call(a,'read')).ai,next.ai);
  await dismiss(a,next);
  const {rows:[totals]}=await c.query(`select count(*)::int as opponents,sum(wins+losses+draws)::int as battles from seeker_arena.ai_records where uid=$1`,[a]);
  assert.deepEqual(totals,{opponents:3,battles:3});
  assert.deepEqual(await save(),initial);
  assert.equal((await c.query("select count(*)::int n from seeker_arena.squad_players where played<>0 or rating<>1000")).rows[0].n,0);
  console.log('Casual queue, stale offers, human priority, AI choices, adaptive skill, full combat and private records PASS');
 }finally{await c.query('rollback');}
}
