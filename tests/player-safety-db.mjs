import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const pg=require('pg');
const raw=process.env.SCANBORN_DISPOSABLE_PG_URL;
if(!raw||raw.includes('supabase'))throw Error('Disposable local PostgreSQL required');
const url=new URL(raw);
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Refuse nonlocal database');
const c=new pg.Client({connectionString:url.href});await c.connect();
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const A='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',B='bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb',C='cccccccc-cccc-4ccc-cccc-cccccccccccc',D='dddddddd-dddd-4ddd-dddd-dddddddddddd',E='eeeeeeee-eeee-4eee-eeee-eeeeeeeeeeee',F='ffffffff-ffff-4fff-ffff-ffffffffffff';
const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
async function as(role,user,fn){
 await c.query('set role '+role); await c.query("select set_config('request.jwt.claim.sub',$1,false)",[user||'']);
 try{return await fn()}finally{await c.query('reset role')}
}
const contexts=user=>as('authenticated',user,async()=> (await c.query('select public.scanborn_safety_contexts() as value')).rows[0].value);
const report=(user,kind,context,category='inappropriate_name')=>as('authenticated',user,async()=> (await c.query('select public.scanborn_safety_report($1,$2,$3) as value',[kind,context,category])).rows[0].value);
try{
 await c.query(read('./pvp/auth-fixture.sql'));
 // Minimal disposable schema contract matching existing squad/club migrations.
 await c.query(`create schema seeker_arena; create schema hunter_clubs;
 create table seeker_arena.squad_players(uid uuid primary key,alias text);
 create table seeker_arena.squad_rooms(id uuid primary key,a uuid not null,b uuid,mode text not null,channel text not null,phase text not null,deadline timestamptz not null);
 create table hunter_clubs.clubs(id uuid primary key,name text not null);
 create table hunter_clubs.members(hunter_id uuid primary key,club_id uuid);
 create table public.player_saves(user_id uuid primary key,payload jsonb not null);
 revoke all on all tables in schema seeker_arena,hunter_clubs from public,anon,authenticated;`);
 for(const u of [A,B,C,D,E,F]){
  await c.query('insert into auth.users(id,email_confirmed_at,is_anonymous,banned_until) values($1::uuid,case when $2::boolean then now() else null end,$3::boolean,case when $4::boolean then now()+interval \'1 day\' else null end)',[u,u!==D,u===E,u===F]);
  await c.query('insert into public.player_saves values($1,$2)',[u,{synthetic:'unchanged'}]);
  await c.query('insert into seeker_arena.squad_players values($1,$2)',[u,'Synthetic Seeker']);
 }
 await c.query('insert into hunter_clubs.clubs values($1,$2),($3,$4)',[id(10),'Test club',id(11),'Other club']);
 await c.query('insert into hunter_clubs.members values($1,$2),($3,$4)',[A,id(10),C,id(11)]);
 for(let n=1;n<=6;n++)await c.query("insert into seeker_arena.squad_rooms values($1,$2,$3,'casual','online',$4,now()+$5::interval)",[id(n),A,n===6?null:B,n===2?'active':n===3?'waiting':'done',n===4?'-25 hours':'-1 minute']);
 await c.query('insert into seeker_arena.squad_rooms values($1,$2,$3,\'competitive\',\'friend\',\'done\',now())',[id(7),B,C]);
 const saved=(await c.query('select * from public.player_saves order by user_id')).rows;
 await c.query(read('../supabase/patches/player_safety.sql'));
 const available=await contexts(A);
 assert.deepEqual(new Set(available.map(x=>x.id)),new Set([id(1),id(5),id(10)]));
 assert.deepEqual(Object.keys(available.find(x=>x.kind==='battle')).sort(),['channel','id','kind','mode','name','time']);
 for(const u of [D,E,F]){await assert.rejects(contexts(u));await assert.rejects(report(u,'battle',id(1)))}
 await assert.rejects(as('anon',A,()=>c.query('select public.scanborn_safety_contexts()')));
 await assert.rejects(as('anon',A,()=>c.query("select public.scanborn_safety_report('battle',$1,'unsafe_behaviour')",[id(1)])));
 for(const n of [2,3,4,6,7])await assert.rejects(report(A,'battle',id(n)));
 await assert.rejects(report(C,'battle',id(1)));
 await assert.rejects(report(A,'club',id(11)));
 await assert.rejects(report(A,'battle',id(1),'arbitrary text'));
 await assert.rejects(report(A,'unknown',id(1)));
 const receipt=await report(A,'battle',id(1));
 assert.equal(await report(A,'battle',id(1)),receipt);
 let row=(await c.query('select * from scanborn_safety.reports where id=$1',[receipt])).rows[0];
 assert.equal(row.reporter,A);assert.equal(row.subject_user,B);assert.equal(row.status,'open');
 await report(A,'club',id(10));await report(A,'battle',id(1),'unsafe_behaviour');
 await report(A,'battle',id(5));await report(A,'club',id(10),'other_safety');
 await assert.rejects(report(A,'battle',id(5),'unsafe_behaviour'),/Report limit reached/);
 assert.equal(await report(A,'battle',id(1)),receipt);
 for(const user of [A,B,C]){
  await assert.rejects(as('authenticated',user,()=>c.query('select * from scanborn_safety.reports')));
  await assert.rejects(as('authenticated',user,()=>c.query("update scanborn_safety.reports set status='reviewing'")));
  await assert.rejects(as('authenticated',user,()=>c.query('delete from scanborn_safety.reports')));
 }
 assert.equal((await c.query('select count(*)::int n from scanborn_safety.reports')).rows[0].n,5);
 await c.query("update scanborn_safety.reports set status='closed',reviewed_at=now(),resolution='no_action' where id=$1",[receipt]);
 assert.equal((await c.query('select status from scanborn_safety.reports where id=$1',[receipt])).rows[0].status,'closed');
 assert.deepEqual((await c.query('select * from public.player_saves order by user_id')).rows,saved);
 console.log('Private safety reporting: eligibility, anonymous denial, private records, match and club membership, rate cap, idempotency, operator review and unchanged synthetic saves PASS');
}finally{await c.end()}
