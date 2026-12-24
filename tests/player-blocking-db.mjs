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
const A='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',B='bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb',C='cccccccc-cccc-4ccc-cccc-cccccccccccc',D='dddddddd-dddd-4ddd-dddd-dddddddddddd',E='eeeeeeee-eeee-4eee-eeee-eeeeeeeeeeee';
const team=['m1'],monster={barcode:'m1',familyId:'fire',name:'Emberfang',level:20,rarity:'Common'};
async function as(user,sql,params=[],role='authenticated',connection=c){
 await connection.query('set role '+role);
 await connection.query("select set_config('request.jwt.claim.sub',$1,false)",[user??'']);
 try{return (await connection.query(sql,params)).rows[0]?.value}
 finally{await connection.query('reset role')}
}
const blocks=(u,action='list',id=null,expected=u,connection=c)=>as(u,'select public.scanborn_player_blocks($1,$2,$3) value',[action,id,expected],'authenticated',connection);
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
 await c.query('create schema hunter_clubs; create table hunter_clubs.clubs(id uuid primary key,name text); create table hunter_clubs.members(hunter_id uuid primary key,club_id uuid);');
 await c.query(read('../supabase/patches/player_safety.sql'));
 const source=read('../supabase/patches/player_blocking.sql');
 // A changed expected query must abort the whole patch. No table, RPC or
 // partial modification is left behind when the contract check fails.
 const bad=source.replace("where q.ranked and q.phase=''waiting'' and q.mode=arena_mode and q.a<>u'","where q.ranked and q.phase=''missing'' and q.mode=arena_mode and q.a<>u'");
 assert.notEqual(bad,source);
 await assert.rejects(c.query(bad),/Admission query contract changed/);await c.query('rollback');
 assert.equal((await c.query("select to_regclass('scanborn_safety.player_blocks') as t")).rows[0].t,null);
 await c.query(source);
 const grants=await c.query("select has_function_privilege('authenticated','scanborn_safety.pair_blocked(uuid,uuid)','execute') as pair,has_table_privilege('authenticated','scanborn_safety.player_blocks','select') as tbl,has_function_privilege('anon','public.scanborn_player_blocks(text,uuid,uuid)','execute') as anon");
 assert.deepEqual(grants.rows[0],{pair:false,tbl:false,anon:false});
 for(const u of [A,B,C,D,E]){
   await c.query('insert into auth.users(id,email_confirmed_at,is_anonymous) values($1,case when $2::boolean then now() else null end,$3)',[u,u!==D,u===E]);
   await c.query('insert into public.player_saves values($1,$2)',[u,{data:{monsterCollection:JSON.stringify([monster]),monsterInventory:'{}',monsterDiscoveryExpansion:JSON.stringify({profile:{name:'Synthetic private alias'}})}}]);
 }
 const saves=(await c.query('select * from public.player_saves order by user_id')).rows;
 await assert.rejects(blocks(A,'list',null,B),/Verified active/);
 await assert.rejects(blocks(D));await assert.rejects(blocks(E));await assert.rejects(blocks(null));
 await assert.rejects(as(A,'select public.scanborn_player_blocks($1,$2,$3) value',['list',null,A],'anon'));
 await assert.rejects(as(A,'select scanborn_safety.pair_blocked($1,$2) value',[A,B]));
 await assert.rejects(as(A,'select * from scanborn_safety.player_blocks'));
 await assert.rejects(blocks(A,'block',B),/Battle unavailable/);
 assert.deepEqual(await blocks(A),{choices:[],blocked:[]});
 // Actual squad battle, block an active opponent; no interruption to that room.
 const h=await squad(A,'friend');
 await assert.rejects(blocks(A,'block',h.match.id),/Battle unavailable/);
 const g=await squad(B,'join',{code:h.match.code});
 assert.equal(g.match.phase,'active');const context=h.match.id;
 await assert.rejects(blocks(C,'block',context),/Battle unavailable/);
 const opts=await blocks(A);assert.equal(opts.choices[0].id,context);
 const blocked=await blocks(A,'block',context);const blockId=blocked.blocked[0].id;
 assert.deepEqual(Object.keys(blocked.blocked[0]).sort(),['blockedAt','channel','id','mode','time']);
 assert.equal(blocked.choices.length,0);
 assert.equal((await blocks(A,'block',context)).blocked[0].id,blockId);
 assert.equal((await blocks(B)).blocked.length,0);
 assert.equal((await squad(A,'read')).match.phase,'active');
 await end(squad,A,B,context,'casual');
 // Someone else cannot remove a block, even if they know its opaque ID.
 await blocks(B,'unblock',blockId);assert.equal((await blocks(A)).blocked.length,1);
 // Test both invitation directions and both modes on the actual squad RPC.
 for(const mode of ['casual','competitive']){
   for(const [host,guest] of [[A,B],[B,A]]){
     const room=await squad(host,'friend',{mode});
     await assert.rejects(squad(guest,'join',{mode,code:room.match.code}),/Invitation unavailable/);
     const ok=await squad(C,'join',{mode,code:room.match.code});assert.equal(ok.match.id,room.match.id);
     await end(squad,host,C,room.match.id,mode);
   }
   // Blocked waiting candidate is skipped, not consumed or closed.
   const waitingA=await squad(A,'online',{mode});
   const waitingB=await squad(B,'online',{mode});
   assert.notEqual(waitingA.match.id,waitingB.match.id);assert.equal(waitingB.match.phase,'waiting');
   const joinedC=await squad(C,'online',{mode});assert.equal(joinedC.match.id,waitingA.match.id);
   await end(squad,A,C,waitingA.match.id,mode);await cancel(squad,B,waitingB.match.id,mode);
 }
 // Older duel endpoints use the same pair exclusion and cannot bypass it.
 for(const mode of ['balanced','unlimited']){
   for(const [host,guest] of [[A,B],[B,A]]){
     const room=await legacy(host,'friend',{mode});
     await assert.rejects(legacy(guest,'join',{mode,code:room.match.code}),/Challenge code unavailable/);
     await cancel(legacy,host,room.match.id,mode);
   }
   const waitingA=await legacy(A,'ranked',{mode});
   const waitingB=await legacy(B,'ranked',{mode});
   assert.notEqual(waitingA.match.id,waitingB.match.id);assert.equal(waitingB.match.phase,'waiting');
   const joinedC=await legacy(C,'ranked',{mode});assert.equal(joinedC.match.id,waitingA.match.id);
   await end(legacy,A,C,waitingA.match.id,mode);await cancel(legacy,B,waitingB.match.id,mode);
 }
 // Reciprocal blocks are independent; removing one does not remove the other.
 const reciprocal=await blocks(B,'block',context);
 await blocks(A,'unblock',blockId);
 const denied=await squad(A,'friend');
 await assert.rejects(squad(B,'join',{code:denied.match.code}),/Invitation unavailable/);
 await blocks(B,'unblock',reciprocal.blocked[0].id);
 // Race a blocked join against the transaction that is committing the block.
 const writer=await connect(),joiner=await connect();
 try{
   await writer.query('begin');
   const nextBlock=await blocks(A,'block',context,A,writer);
   await joiner.query("set statement_timeout='8s'");
   const join=squad(B,'join',{code:denied.match.code},joiner).then(value=>({value}),error=>({error}));
   let waiting=false;
   for(let i=0;i<50;i++){
     const locks=await c.query("select exists(select 1 from pg_locks where locktype='advisory' and classid=271912 and objid=1 and not granted) as waiting");
     if(locks.rows[0].waiting){waiting=true;break;}await delay(50);
   }
   assert.equal(waiting,true,'join waits for block transaction');
   await writer.query('commit');
   assert.match((await join).error?.message??'',/Invitation unavailable/);
   assert.equal((await squad(A,'read')).match.phase,'waiting');
   await blocks(A,'unblock',nextBlock.blocked[0].id);
 }finally{await writer.query('rollback').catch(()=>{});await writer.end();await joiner.end();}
 const allowed=await squad(B,'join',{code:denied.match.code});assert.equal(allowed.match.id,denied.match.id);
 await end(squad,A,B,denied.match.id,'casual');
 await c.query("update seeker_arena.squad_rooms set deadline=now()-interval '25 hours' where id=$1",[context]);
 await assert.rejects(blocks(A,'block',context),/Battle unavailable/);
 const rank=await c.query('select enabled from seeker_arena.squad_ranked_rollout where singleton');assert.equal(rank.rows[0].enabled,false);
 assert.deepEqual((await c.query('select * from public.player_saves order by user_id')).rows,saves);
 assert.equal((await c.query('select count(*)::int n from scanborn_safety.reports')).rows[0].n,0);
 console.log('PASS: real legacy and squad APIs; block privacy, both directions, queue eligibility, active room, unblock, concurrent admission, unchanged saves and disabled competitive ranking');
}finally{await c.end();}
