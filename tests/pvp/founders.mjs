import assert from 'node:assert/strict';

// Exercise the public RPC as verified synthetic users. Only this local owner
// can move timestamps, set up score boundaries or control the last turn.
export async function verifyFounders(c,rpc,[a,b,third],ids){
 const arg={mode:'competitive',season:'Founders'};
 const call=(u,action='read',opts={})=>rpc(u,action,{...arg,...opts});
 const enter=(u,team=ids)=>call(u,'online',{team});
 const ref=m=>({id:m.id,phase:m.phase,turn:m.turn});
 const dismiss=(u,m)=>call(u,'dismiss',ref(m));
 const leave=(u,m)=>call(u,'exit',ref(m));
 const age=(m,t)=>c.query("update seeker_arena.squad_rooms set search_since=clock_timestamp()-$2*interval '1 second' where id=$1",[m.id,t]);
 const read=async(sql,values=[])=> (await c.query(sql,values)).rows;
 const snapshots=()=>read('select * from public.player_saves order by user_id');
 const original=await snapshots();
 assert.deepEqual((await read('select seeker_arena.founders_tier(i) as tier from unnest(array[0,799,800,999,1000,1200,1400,1600,1800,2000]) i')).map(x=>x.tier),
  ['Bronze','Bronze','Silver','Silver','Gold','Platinum','Diamond','Master','Grandmaster','Scanborn Champion']);
 for(const role of ['anon','authenticated','service_role']){
  const [check]=await read(`select bool_or(has_function_privilege($1,p.oid,'execute')) as exposed
    from pg_proc p where p.pronamespace='seeker_arena'::regnamespace and starts_with(p.proname,'founders_')`,[role]);
  assert.equal(check.exposed,false);
  for(const t of ['founders_results','founders_players']){
   assert.equal((await read("select has_table_privilege($1,$2,'select,insert,update,delete') exposed",[role,'seeker_arena.'+t]))[0].exposed,false);
  }
 }
 const welcome=await call(a,'read',{board:true});
 assert.equal(welcome.season,'Founders');assert.equal(welcome.rankingEnabled,true);
 assert.equal(welcome.rating,1000);assert.equal(welcome.standing.tier,'Gold');
 assert.equal(welcome.rank,null);assert.deepEqual(welcome.leaders,[]);
 await assert.rejects(rpc(a,'online',{mode:'competitive',team:ids}),/Refresh Scanborn/);
 await assert.rejects(enter(a,['forged']),/available/);
 assert.equal((await call(a)).match,null);

 const invitation=(await call(a,'friend',{team:ids})).match;
 await age(invitation,61);
 const noOffer=(await call(a,'practice',ref(invitation))).match;
 assert.equal(noOffer.aiOffer,null);assert.equal(noOffer.ranked,false);
 await call(b,'join',{team:ids,code:invitation.code});
 await leave(a,{...invitation,phase:'active'});
 await dismiss(a,invitation);await dismiss(b,invitation);
 assert.equal((await call(a)).standing.played,0);
 const casual=(await call(a,'online',{mode:'casual',team:ids})).match;
 assert.equal(casual.ranked,false);await age(casual,22);
 assert.equal((await call(a,'practice',ref(casual))).match.ranked,false);
 await leave(a,{...casual,phase:'active'});await dismiss(a,casual);
 assert.equal((await call(a)).standing.played,0);

 // A queue offer is not a reservation. Only a valid, current waiting
 // reference can accept it. A real pairing wins over a stale accept.
 let m=(await enter(a)).match;
 assert.ok(m.ranked);assert.equal(m.aiAfterSeconds,20);assert.equal(m.level,15);
 assert.equal((await call(a,'practice',{...ref(m),searchSeconds:99})).match.phase,'waiting');
 await age(m,21);
 let preview=(await call(a)).match;
 assert.equal(preview.aiOffer.rating>=850,true);
 assert.equal((await call(third,'practice',ref(m))).match,null);
 assert.equal((await call(a,'practice',{...ref(m),turn:2})).match.phase,'waiting');
 const joined=(await enter(b)).match;
 assert.equal(joined.id,m.id);assert.equal(joined.phase,'active');
 m=(await call(a,'practice',ref(m))).match;
 assert.equal(m.ai,null);assert.equal(m.opponentRating,1000);
 const loss=await leave(b,m);
 assert.equal(loss.match.ratingDelta,-25);assert.equal(loss.rating,975);
 assert.equal((await call(a)).match.ratingDelta,0);
 assert.equal((await call(a)).standing.wins,0);
 await dismiss(a,m);await dismiss(b,m);
 // The winner receives a normal gain once, half on a repeat, then zero.
 // Use an isolated pair for three contested human matches with no walkover.
 const pair=async()=>{
  const h=(await enter(a)).match;await age(h,11);
  const g=(await enter(third)).match;assert.equal(g.id,h.id);
  const turn={id:g.id,turn:1,move:'Guard',rating:99999,winner:a,score:900};
  assert.equal((await call(a,'move',turn)).match.locked,true);
  return (await call(third,'move',turn)).match;
 };
 for(const i of [0,1,2]){
  const g=await pair();assert.equal(g.turn,2);
  await leave(third,g);
  const won=await call(a);const delta=won.match.ratingDelta;
  assert.equal(won.match.result,'Victory');
  if(i===0)assert.equal(delta,25);
  if(i===1){assert.ok(delta>=7&&delta<=17);assert.match(won.match.ratingNote,/Half/);}
  if(i===2){assert.equal(delta,0);assert.match(won.match.ratingNote,/limit/);}
  assert.equal(won.standing.streak,Math.min(i+1,2));
  assert.equal(won.standing.bestRating,won.rating);
  assert.equal((await leave(third,g)).match.ratingDelta,(await call(third)).match.ratingDelta);
  await dismiss(a,g);await dismiss(third,g);
 }
 assert.equal((await call(a)).standing.wins,2);
 // Test a draw on a tied turn limit and rejection of an outdated move.
 const g=await pair();
 await c.query("update seeker_arena.squad_rooms set turn=60 where id=$1",[g.id]);
 assert.equal((await call(a,'move',{...ref(g),move:'physical'})).match.locked,false);
 for(const u of [a,third])await call(u,'move',{id:g.id,turn:60,move:'Guard'});
 const tied=await call(a);assert.equal(tied.match.result,'Draw');assert.equal(tied.match.ratingDelta,0);
 assert.equal(tied.standing.draws,1);assert.equal(tied.standing.streak,0);
 await dismiss(a,g);await dismiss(third,g);

 // Existing waiters are reconsidered, including across the 10-second boundary.
 await c.query('update seeker_arena.founders_players set rating=1250,best=1250 where uid=$1',[b]);
 const h=(await enter(a)).match;
 const far=(await enter(b)).match;
 assert.equal(far.phase,'waiting');assert.notEqual(far.id,h.id);
 const small=(await enter(third,ids.slice(0,1))).match;
 await age(small,21);assert.ok((await call(third)).match.aiOffer);
 await age(h,11);const widened=(await call(a)).match;
 assert.equal(widened.id,far.id);assert.equal(widened.phase,'active');
 assert.equal(widened.opponentRating,1250);assert.equal((await call(third)).match.phase,'waiting');
 await leave(a,widened);await dismiss(a,widened);await dismiss(b,widened);
 await leave(third,small);await dismiss(third,small);

 // Same roster identity on a cancelled search. Forged difficulty and
 // team are ignored. A full AI match must finish through real legal moves.
 m=(await enter(a)).match;await age(m,23);preview=(await call(a)).match;
 await leave(a,m);await dismiss(a,m);m=(await enter(a)).match;await age(m,21);
 const ai=(await call(a,'practice',{...ref(m),skill:99,rating:0,ai_id:999,team:['forged']})).match;
 assert.deepEqual(ai.ai,preview.aiOffer);assert.deepEqual(ai.opponentLook,ai.ai.look);
 assert.equal(ai.opponentRating,ai.ai.rating);assert.equal(ai.enemyTeam.length,3);
 assert.deepEqual(ai.enemyTeam.map(x=>x.level),ai.team.map(x=>x.level));
 assert.equal(ai.ai.wins+ai.ai.losses+ai.ai.draws,0);
 assert.deepEqual((await call(a,'practice',ref(m))).match,ai);
 let turn=ai;
 for(let i=0;turn.phase==='active'&&i<128;i++){
  const legal=turn.actions.filter(x=>x.available);
  const move=turn.replacement?legal.find(x=>x.replacement):
    legal.find(x=>x.id==='physical')||legal.find(x=>!x.id.startsWith('Overload:'));
  assert.ok(move);assert.equal(turn.enemyReplacement,false);
  const action=turn.replacement?'replace':'move';
  const args={...ref(turn),move:move.id};
  turn=(await call(a,action,args)).match;
  assert.equal(turn.locked,false);
  if(!i)assert.deepEqual((await call(a,action,args)).match,turn);
 }
 assert.equal(turn.phase,'done');
 assert.equal(turn.ai.wins+turn.ai.losses+turn.ai.draws,1);
 if(turn.result==='Draw')assert.equal(turn.ratingDelta,0);
 else assert.ok(Math.abs(turn.ratingDelta)>=10&&Math.abs(turn.ratingDelta)<=20);
 assert.equal(turn.rating,ai.rating+turn.ratingDelta);
 assert.deepEqual((await call(a)).match,turn);
 await dismiss(a,turn);
 const q=(await enter(a)).match;await age(q,25);
 const clock=(await call(a,'practice',ref(q))).match;
 assert.notEqual(clock.ai.id,turn.ai.id);
 await c.query("update seeker_arena.squad_rooms set deadline=clock_timestamp()-interval '1 second' where id=$1",[clock.id]);
 const ended=await call(a);assert.equal(ended.match.result,'Defeat');assert.ok(ended.match.ratingDelta<=-10);
 assert.equal((await leave(a,clock)).rating,ended.rating);
 await dismiss(a,clock);
 assert.equal((await read('select count(*)::int n from seeker_arena.founders_results where uid=$1 and ai_id is not null',[a]))[0].n,2);
 assert.deepEqual(await snapshots(),original);

 // Verify private projection, ties and leaderboard pagination with a populated board.
 await c.query('begin');
 try{
  if(!(await read("select to_regclass('hunter_clubs.members') present"))[0].present)
   await c.query('create schema hunter_clubs; create table hunter_clubs.clubs(id uuid primary key,name text);create table hunter_clubs.members(hunter_id uuid,club_id uuid,display_name text)');
  await c.query(`with club as (insert into hunter_clubs.clubs(id,name) values(gen_random_uuid(),'Cloudwalk Patrol') returning id)
    insert into hunter_clubs.members(hunter_id,club_id,display_name) select $1,id,'Host' from club`,[a]);
  await c.query("update seeker_arena.founders_players set alias='unsafe@example.invalid' where uid=$1",[third]);
  const ranked=(await call(a,'read',{board:true})).leaders;
  assert.equal(ranked.length,3);assert.equal(ranked[0].rank,1);
  assert.ok(ranked.some(x=>x.name==='Host'&&x.club==='Cloudwalk Patrol'&&x.look.avatarV4));
  assert.ok(ranked.some(x=>x.name==='Seeker'));
  for(const id of [a,b,third,'unsafe@','private-value','barcode','claims'])assert.ok(!JSON.stringify(ranked).includes(id));
  assert.deepEqual((await call(a)).leaders,[]);
  await c.query(`with batch as (insert into auth.users(id,email_confirmed_at) select gen_random_uuid(),now() from generate_series(1,60) returning id)
     insert into seeker_arena.founders_players(uid,rating,best,wins) select id,2010,2010,1 from batch`);
  const page=await call(a,'read',{board:true});
  assert.equal(page.leaders.length,50);assert.ok(page.leaders.every(x=>x.rank===1&&x.tier==='Scanborn Champion'));
  assert.ok(page.rank>50);
  // Isolate the rolling human match-rate calculation from earlier games.
  await c.query("update seeker_arena.squad_rooms set search_since=now()-interval '2 days' where founders");
  await c.query(`insert into seeker_arena.squad_rooms(mode,channel,a,ta,deadline,rated,founders,start_a,search_since)
    select 'competitive','online',id,'[]',now()+interval '1 minute',true,true,1000,now()-interval '30 seconds'
    from auth.users where id<>$1 limit 50`,[b]);
  for(const [count,delay] of [[24,20],[25,35],[38,60],[45,60],[46,null]]){
   await c.query(`update seeker_arena.squad_rooms set b=$1,phase='active',paired_at=search_since+interval '19 seconds'
      where id in (select id from seeker_arena.squad_rooms where founders and search_since>now()-interval '1 hour' order by id limit $2)`,[b,count]);
   assert.equal((await read('select seeker_arena.founders_wait() wait'))[0].wait,delay);
  }
 }finally{await c.query('rollback');}
 console.log('Founders season: rating, live queue, private standings, AI and human settlements, repeat controls and zero rewards PASS');
}
