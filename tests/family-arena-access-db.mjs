import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {Client}=require('pg');
const raw=process.env.SCANBORN_DISPOSABLE_PG_URL;
if(!raw)throw Error('Disposable database required');
const url=new URL(raw);
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname)||raw.includes('supabase'))throw Error('Refuse nonlocal database');
const connect=async()=>{const c=new Client({connectionString:url.href});await c.connect();return c;};
const c=await connect();
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const [A,B,C,D,E,F,G]=['a','b','c','d','e','f','1'].map(x=>x.repeat(8)+'-'+x.repeat(4)+'-4'+x.repeat(3)+'-8'+x.repeat(3)+'-'+x.repeat(12));
const team=['m1'],monster={barcode:'m1',familyId:'fire',name:'Emberfang',level:20,rarity:'Common'};
async function as(user,sql,params=[],role='authenticated',connection=c){
 await connection.query('set role '+role);
 await connection.query("select set_config('request.jwt.claim.sub',$1,false)",[user??'']);
 try{return (await connection.query(sql,params)).rows[0]?.value}
 finally{await connection.query('reset role')}
}
const access=(u,expected=u,role='authenticated')=>as(u,'select public.scanborn_family_access($1) value',[expected],role);
const squad=(u,action,arg={},connection=c)=>as(u,'select public.seeker_squad_arena($1,$2) value',[action,{mode:'casual',team,...arg}],'authenticated',connection);
const legacy=(u,action,arg={})=>as(u,'select public.seeker_arena($1,$2) value',[action,{mode:'balanced',barcode:'m1',...arg}]);
async function end(rpc,host,guest,id,mode){
 await rpc(host,'exit',{id,mode,phase:'active'});
 await rpc(host,'dismiss',{id,mode});await rpc(guest,'dismiss',{id,mode});
}
async function cancel(rpc,user,id,mode){
 await rpc(user,'exit',{id,mode,phase:'waiting'});
 await rpc(user,'dismiss',{id,mode});
}
try{
 await c.query(read('./pvp/auth-fixture.sql'));
 await c.query('create table public.player_saves(user_id uuid primary key,payload jsonb not null)');
 await c.query(read('./arena/legacy-schema.sql'));
 await c.query(read('../supabase/migrations/20261211081135_dual_arena.sql'));
 await c.query(read('../supabase/migrations/20261213001800_balanced_counters.sql'));
 await c.query(read('../supabase/migrations/20261213010500_species_stats.sql'));
 await c.query(read('./pvp/combat-rules-fixture.sql'));
 for(const file of ['20261219160000_squad_pvp.sql','20261219163000_squad_pvp_combat.sql','20261219174500_squad_pvp_event_history.sql','20261222082300_opponent_seeker_appearance.sql'])await c.query(read('../supabase/migrations/'+file));
 const source=read('../supabase/patches/family_arena_access.sql');
 // Malformed admission contract must roll back all database objects.
 const bad=source.replace("and not q.ranked and q.mode=arena_mode$old$","and not q.ranked and q.mode=missing_mode$old$");
 assert.notEqual(bad,source);
 await assert.rejects(c.query(bad),/Family Arena contract changed/);await c.query('rollback');
 assert.equal((await c.query("select to_regnamespace('scanborn_family') as s")).rows[0].s,null);
 await c.query(source);
 const roles=await c.query("select has_function_privilege('authenticated','scanborn_family.pair_allowed(uuid,uuid,text)','execute') as pair,has_table_privilege('authenticated','scanborn_family.arena_reviews','select') as tbl,has_table_privilege('authenticated','scanborn_family.rollout','update') as update,has_function_privilege('anon','public.scanborn_family_access(uuid)','execute') as anon");
 assert.deepEqual(roles.rows[0],{pair:false,tbl:false,update:false,anon:false});
 for(const u of [A,B,C,D,E,F,G]){
  await c.query('insert into auth.users(id,email_confirmed_at,is_anonymous,raw_user_meta_data) values($1,case when $2::boolean then now() else null end,$3,$4)',[u,u!==D,u===E,{adult:true,parentApproved:true,online:true}]);
  await c.query('insert into public.player_saves values($1,$2)',[u,{data:{monsterCollection:JSON.stringify([monster]),monsterInventory:'{}',monsterDiscoveryExpansion:JSON.stringify({profile:{name:'Synthetic Seeker'}})}}]);
 }
 const saves=(await c.query('select * from public.player_saves order by user_id')).rows;
 await assert.rejects(access(A,B),/Verified active/);
 await assert.rejects(access(D));await assert.rejects(access(E));await assert.rejects(access(null));
 await assert.rejects(access(A,A,'anon'));
 await assert.rejects(as(A,'select scanborn_family.pair_allowed($1,$2,$3) value',[A,B,'friend']));
 await assert.rejects(as(G,"insert into scanborn_family.arena_reviews(user_id,allow_online,expires_at) values($1,true,now()+interval '1 day')",[G]));
 assert.deepEqual(await access(G),{enforced:false,friend:true,online:true});
 // Existing closed tester admission has not changed while the switch is off.
 const pre=await squad(A,'friend');const preGuest=await squad(B,'join',{code:pre.match.code});assert.equal(preGuest.match.phase,'active');
 const preQueue=await squad(G,'online');assert.equal(preQueue.match.phase,'waiting');
 for(const [u,online] of [[A,false],[B,false],[C,true],[F,true]])await c.query("insert into scanborn_family.arena_reviews(user_id,allow_online,expires_at) values($1,$2,now()+interval '7 days')",[u,online]);
 await c.query("insert into scanborn_family.known_pairs(a,b,expires_at) values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),now()+interval '7 days'),(least($3::uuid,$4::uuid),greatest($3::uuid,$4::uuid),now()+interval '7 days')",[A,B,C,F]);
 await c.query('update scanborn_family.rollout set enforced=true');
 assert.deepEqual(await access(G),{enforced:true,friend:false,online:false});
 assert.deepEqual(await access(A),{enforced:true,friend:true,online:false});
 assert.deepEqual(await access(C),{enforced:true,friend:true,online:true});
 await assert.rejects(squad(G,'friend'),/needs review/);
 await assert.rejects(squad(G,'online'),/needs review/);
 await assert.rejects(legacy(G,'ranked'),/needs review/);
 // A match already in progress remains finishable and readable; no new entry.
 assert.equal((await squad(A,'read')).match.phase,'active');
 await end(squad,A,B,pre.match.id,'casual');
 // A previously waiting, now unreviewed host cannot be picked by a reviewed tester.
 const queueC=await squad(C,'online'),queueF=await squad(F,'online');
 assert.notEqual(queueC.match.id,preQueue.match.id);assert.equal(queueF.match.id,queueC.match.id);
 await end(squad,C,F,queueC.match.id,'casual');await cancel(squad,G,preQueue.match.id,'casual');
 for(const mode of ['casual','competitive']){
  await assert.rejects(squad(A,'online',{mode}),/needs review/);
  const h=await squad(A,'friend',{mode});
  await assert.rejects(squad(C,'join',{mode,code:h.match.code}),/Invitation unavailable/);
  await assert.rejects(squad(G,'join',{mode,code:h.match.code}),/needs review/);
  const b=await squad(B,'join',{mode,code:h.match.code});assert.equal(b.match.id,h.match.id);
  await end(squad,A,B,h.match.id,mode);
  const q=await squad(F,'online',{mode}),j=await squad(C,'online',{mode});assert.equal(q.match.id,j.match.id);
  assert.equal(j.rankingEnabled,false);assert.deepEqual(j.leaders,[]);
  await end(squad,F,C,q.match.id,mode);
 }
 for(const mode of ['balanced','unlimited']){
  await assert.rejects(legacy(A,'ranked',{mode}),/needs review/);
  const h=await legacy(B,'friend',{mode});
  await assert.rejects(legacy(F,'join',{mode,code:h.match.code}),/Challenge code unavailable/);
  const a=await legacy(A,'join',{mode,code:h.match.code});assert.equal(a.match.id,h.match.id);
  await end(legacy,B,A,h.match.id,mode);
  const q=await legacy(C,'ranked',{mode}),j=await legacy(F,'ranked',{mode});assert.equal(q.match.id,j.match.id);
  await end(legacy,C,F,q.match.id,mode);
  // Legacy rankings may exist, but the gated service must not expose a public name board.
  const state=await legacy(G,'read',{mode});assert.deepEqual(state.leaders,[]);assert.equal(state.rank,null);
 }
 // Revocation is serialized against admission. Even if the user already has
 // an invitation code, after the operator transaction commits it cannot be used.
 const waiting=await squad(A,'friend'),writer=await connect(),joiner=await connect();
 try{
  await writer.query('begin');
  await writer.query("update scanborn_family.known_pairs set reviewed_at=now()-interval '2 days',expires_at=now()-interval '1 day' where a=least($1::uuid,$2::uuid) and b=greatest($1::uuid,$2::uuid)",[A,B]);
  await joiner.query("set statement_timeout='8s'");
  const join=squad(B,'join',{code:waiting.match.code},joiner).then(value=>({value}),error=>({error}));
  let locked=false;
  for(let i=0;i<50;i++){
   const locks=await c.query("select exists(select 1 from pg_locks where locktype='advisory' and classid=271912 and objid=1 and not granted) as waiting");
   if(locks.rows[0].waiting){locked=true;break;}await delay(50);
  }
  assert.equal(locked,true,'join waits for policy update');
  await writer.query('commit');
  assert.match((await join).error?.message??'',/needs review/);
 }finally{await writer.query('rollback').catch(()=>{});await writer.end();await joiner.end();}
 assert.deepEqual(await access(A),{enforced:true,friend:false,online:false});
 await cancel(squad,A,waiting.match.id,'casual');
 // Reviews themselves expire; a missing rollout singleton never grants access.
 await c.query("update scanborn_family.arena_reviews set reviewed_at=now()-interval '2 days',expires_at=now()-interval '1 day' where user_id=$1",[C]);
 assert.deepEqual(await access(C),{enforced:true,friend:false,online:false});
 await assert.rejects(squad(C,'online'),/needs review/);
 await c.query('delete from scanborn_family.rollout');
 assert.deepEqual(await access(G),{enforced:true,friend:false,online:false});
 assert.equal((await c.query('select enabled from seeker_arena.squad_ranked_rollout where singleton')).rows[0].enabled,false);
 assert.deepEqual((await c.query('select * from public.player_saves order by user_id')).rows,saves);
 console.log('PASS: staged rollout, private reviewed permissions, exact known pairs, separate stranger access, both Arena APIs, active match preservation, expiry and concurrent revocation, unchanged player saves');
}finally{await c.end();}
