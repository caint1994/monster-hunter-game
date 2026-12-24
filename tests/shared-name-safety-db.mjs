import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {clubNameShape} from '../hunter-clubs.mjs';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const pg=require('pg');
const raw=process.env.SCANBORN_DISPOSABLE_PG_URL;
if(!raw||raw.includes('supabase'))throw Error('Disposable local PostgreSQL required');
const url=new URL(raw);
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Only a disposable local DB is allowed');
const c=new pg.Client({connectionString:url.href});await c.connect();
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const A='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa',B='bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb';
const club='11111111-1111-4111-8111-111111111111', match='22222222-2222-4222-8222-222222222222';
const unsafe='test@example.invalid';
const patch=read('../supabase/patches/shared_name_safety.sql');
const query=async(q,p=[]) => (await c.query(q,p)).rows;
async function as(role,uid,fn){
 await c.query('set role '+role);
 await c.query("select set_config('request.jwt.claim.sub',$1,false)",[uid||'']);
 try{return await fn()}finally{await c.query('reset role')}
}
const call=(uid,sql,args=[])=>as('authenticated',uid,async()=> (await query(sql,args))[0].value);
try{
 await c.query(read('./pvp/auth-fixture.sql'));
 // A minimal schema and representative exposed RPC outputs, not a production DB.
 // Actual reporting functions are installed from their approved patch below.
 await c.query("create schema seeker_arena; create schema hunter_clubs; create table seeker_arena.players(uid uuid primary key,alias text); create table seeker_arena.squad_players(uid uuid primary key,alias text); create table seeker_arena.squad_rooms(id uuid primary key,a uuid not null,b uuid,mode text,channel text,phase text,deadline timestamptz); create table hunter_clubs.clubs(id uuid primary key,name text not null); create table hunter_clubs.members(hunter_id uuid primary key,club_id uuid,display_name text not null); create table hunter_clubs.activity(club_id uuid,actor_name text,kind text); create table public.player_saves(user_id uuid primary key,payload jsonb); grant usage on schema seeker_arena,hunter_clubs to authenticated; revoke all on all tables in schema seeker_arena,hunter_clubs from public,anon,authenticated,service_role;");
 await c.query('insert into auth.users(id,email_confirmed_at) values($1,now()),($2,now())',[A,B]);
 await c.query('insert into public.player_saves values($1,$2),($3,$4)',[A,{profile:{name:unsafe},collection:['unchanged']},B,{profile:{name:'Moon Raven'},collection:['unchanged']}]);
 for(const table of ['players','squad_players'])await c.query('insert into seeker_arena.'+table+' values($1,$2),($3,$4)',[A,'Moon Raven',B,unsafe]);
 await c.query('insert into hunter_clubs.clubs values($1,$2)',[club,unsafe]);
 await c.query('insert into hunter_clubs.members values($1,$2,$3),($4,$2,$5)',[A,club,'Moon Raven',B,unsafe]);
 await c.query("insert into hunter_clubs.activity values($1,$2,'member_joined'),($1,null,'boss_defeated')",[club,unsafe]);
 await c.query("insert into seeker_arena.squad_rooms values($1,$2,$3,'casual','friend','done',now())",[match,A,B]);
 await c.query(read('../supabase/patches/player_safety.sql'));
 // The existing wrapper contracts and their invoker grants must survive.
 // The stub internal Arena functions simulate only returned name fields; the
 // separate existing gameplay regression jobs cover actual combat.
 await c.query(String.raw`
create function hunter_clubs.manage(action text,value text,alias text)
returns jsonb language plpgsql security definer set search_path='' as $f$
declare u uuid:=auth.uid(); id uuid;
begin
 if u is null or not exists(select 1 from auth.users where auth.users.id=u and email_confirmed_at is not null) then raise exception 'Verified account required' using errcode='42501';end if;
 if action='create' then
  id:=gen_random_uuid();insert into hunter_clubs.clubs values(id,value);
  insert into hunter_clubs.members(hunter_id,club_id,display_name) values(u,id,alias) on conflict(hunter_id) do update set club_id=excluded.club_id,display_name=excluded.display_name;
 end if;
 return (select jsonb_build_object('name',cl.name,'inviteCode','TEST-CODE','goal',10,'count',3,'members',
  (select jsonb_agg(jsonb_build_object('name',m.display_name,'you',m.hunter_id=u,'count',2) order by m.hunter_id) from hunter_clubs.members m where m.club_id=cl.id),
  'activity',(select jsonb_agg(jsonb_build_object('kind',e.kind,'actor',e.actor_name) order by e.kind) from hunter_clubs.activity e where e.club_id=cl.id))
 from hunter_clubs.clubs cl join hunter_clubs.members me on me.club_id=cl.id where me.hunter_id=u);
end $f$;
create function seeker_arena.play(action text,arg jsonb) returns jsonb language plpgsql security definer set search_path='' as $f$
declare u uuid:=auth.uid(); opp text;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null) then raise exception 'Verified account required' using errcode='42501';end if;
 select alias into opp from seeker_arena.players where uid<>u limit 1;
 return jsonb_build_object('rating',1000,'leaders',jsonb_build_array(jsonb_build_object('name',opp,'rating',1000)),
  'match',jsonb_build_object('id','fixture','phase','active','opponent',opp,'note',opp||' attacks.','name','Emberfang','hp',42,'actions',jsonb_build_array('Guard')));
end $f$;
create function seeker_arena.play_squad(action text,arg jsonb) returns jsonb language plpgsql security definer set search_path='' as $f$
declare u uuid:=auth.uid(); opp text;
begin
 if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null) then raise exception 'Verified account required' using errcode='42501';end if;
 if action='friend' then update seeker_arena.squad_players set alias=arg->>'alias' where uid=u;end if;
 select alias into opp from seeker_arena.squad_players where uid<>u limit 1;
 return jsonb_build_object('rankingEnabled',false,'rating',null,'leaders',jsonb_build_array(jsonb_build_object('name',opp,'rating',1000)),
  'match',case when action='none' then null else jsonb_build_object('id','fixture','phase','active','opponent',opp,'note','Emberfang attacks.','name','Emberfang','hp',42,'actions',jsonb_build_array('Guard'),'code','KEEP123','events',jsonb_build_array(jsonb_build_object('name','Guard','note','Attack resolved.'))) end);
end $f$;
create function public.hunter_club(p_action text,p_value text default null,p_name text default null)
returns jsonb language sql security invoker set search_path='' as $f$ select hunter_clubs.manage(p_action,p_value,p_name); $f$;
create function public.seeker_arena(p_action text,p_arg jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $f$ select seeker_arena.play(p_action,p_arg); $f$;
create function public.seeker_squad_arena(p_action text,p_arg jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $f$ select seeker_arena.play_squad(p_action,p_arg) $f$;
revoke all on function hunter_clubs.manage(text,text,text),seeker_arena.play(text,jsonb),seeker_arena.play_squad(text,jsonb),public.hunter_club(text,text,text),public.seeker_arena(text,jsonb),public.seeker_squad_arena(text,jsonb) from public,anon,authenticated,service_role;
grant execute on function hunter_clubs.manage(text,text,text),seeker_arena.play(text,jsonb),seeker_arena.play_squad(text,jsonb),public.hunter_club(text,text,text),public.seeker_arena(text,jsonb),public.seeker_squad_arena(text,jsonb) to authenticated;`);
 const before=await query("select * from public.player_saves order by user_id");
 const oldRecords=await query("select * from hunter_clubs.clubs");
 const oldAliases=await query("select * from seeker_arena.squad_players order by uid");
 const wrapperBefore=await query("select proname,prosecdef,proacl::text from pg_proc where pronamespace='public'::regnamespace and proname in ('hunter_club','seeker_arena','seeker_squad_arena','scanborn_safety_contexts') order by proname");
 // Exact contract mismatch must leave the transaction unapplied.
 await c.query("create or replace function public.seeker_squad_arena(p_action text,p_arg jsonb default '{}'::jsonb) returns jsonb language sql security invoker set search_path='' as $$ select seeker_arena.play_squad(p_action,p_arg)||'{}'::jsonb $$");
 await assert.rejects(c.query(patch),/unexpected RPC contract/);await c.query('rollback');
 assert.equal((await query("select to_regprocedure('scanborn_safety.name_allowed(text,text)') is null as absent"))[0].absent,true);
 await c.query("create or replace function public.seeker_squad_arena(p_action text,p_arg jsonb default '{}'::jsonb) returns jsonb language sql security invoker set search_path='' as $$ select seeker_arena.play_squad(p_action,p_arg) $$");
 await c.query(patch);
 assert.deepEqual(await query("select proname,prosecdef,proacl::text from pg_proc where pronamespace='public'::regnamespace and proname in ('hunter_club','seeker_arena','seeker_squad_arena','scanborn_safety_contexts') order by proname"),wrapperBefore);
 assert.deepEqual(await query("select * from hunter_clubs.clubs"),oldRecords);
 assert.deepEqual(await query("select * from seeker_arena.squad_players order by uid"),oldAliases);
 const accepted=['Moon Raven','Frost-Guard',"O'Moon",'Seeker 42','Scunthorpe','Assassin','Sussex',' Emberfang '];
 const blocked=['',null,'a','1234','five12345',unsafe,'https://example.invalid','@somehandle','F u c k','Sh1t','adMin','Scanborn Support','two__words','nonascii-é','one  two','bad\nname','long'.repeat(9)];
 for(const label of accepted){
  assert.equal((await query("select scanborn_safety.name_allowed($1,'player') as ok",[label]))[0].ok,true,label);
  assert.equal(clubNameShape(label,'player'),true,label);
 }
 for(const label of blocked)assert.equal((await query("select scanborn_safety.name_allowed($1,'player') as ok",[label]))[0].ok,false,String(label));
 // The browser performs only basic shape checking; the server is authoritative.
 for(const label of [unsafe,'@somehandle','1234','five12345','two__words','nonascii-é','one  two','bad\nname','long'.repeat(9)])
  assert.equal(clubNameShape(label,'player'),false,String(label));
 let squad=await call(A,"select public.seeker_squad_arena('read') as value");
 assert.equal(squad.match.opponent,'Seeker');assert.equal(squad.leaders[0].name,'Seeker');assert.equal(squad.rankingEnabled,false);
 assert.equal(squad.match.note,'Emberfang attacks.');assert.equal(squad.match.code,'KEEP123');assert.equal(squad.match.hp,42);
 assert.deepEqual(squad.match.events,[{name:'Guard',note:'Attack resolved.'}]);
 assert.equal((await call(A,"select public.seeker_squad_arena('none') as value")).match,null);
 const legacy=await call(A,"select public.seeker_arena('read') as value");
 assert.equal(legacy.match.opponent,'Seeker');assert.equal(legacy.match.note,'Seeker attacks.');
 const cl=await call(A,"select public.hunter_club('read') as value");
 assert.equal(cl.name,'Seeker Club');assert.equal(cl.inviteCode,'TEST-CODE');assert.deepEqual(cl.members.map(x=>x.name),['Moon Raven','Seeker']);
 assert.deepEqual(cl.activity.map(x=>x.actor),[null,'Seeker']);
 const contexts=await call(A,"select public.scanborn_safety_contexts() as value");
 assert.equal(contexts.find(x=>x.kind==='club').name,'Seeker Club');assert.equal(contexts.find(x=>x.kind==='battle').name,'Seeker');
 const receipt=await call(A,"select public.scanborn_safety_report('battle',$1,'unsafe_behaviour') as value",[match]);assert.ok(receipt);
 for(const table of ['players','squad_players']){await c.query('update seeker_arena.'+table+' set alias=$1 where uid=$2',[unsafe,B]);assert.equal((await query('select alias from seeker_arena.'+table+' where uid=$1',[B]))[0].alias,'Seeker');}
 await assert.rejects(call(A,"select public.hunter_club('create',$1,$2) as value",[unsafe,'Moon Raven']),/Choose a safe club name/);
 await assert.rejects(call(A,"select public.hunter_club('create',$1,$2) as value",['Moon Club',unsafe]),/Choose a safe Seeker name/);
 assert.equal((await query("select count(*)::int n from hunter_clubs.clubs"))[0].n,1);
 await c.query("insert into hunter_clubs.activity values($1,$2,'member_joined')",[club,unsafe]);
 assert.equal((await query("select count(*)::int n from hunter_clubs.activity where actor_name='Seeker'"))[0].n,1);
 await call(B,"select public.seeker_squad_arena('friend',$1) as value",[{alias:'Moon Raven'}]);
 assert.equal((await query("select alias from seeker_arena.squad_players where uid=$1",[B]))[0].alias,'Moon Raven');
 for(const rpc of ["public.seeker_arena('read')","public.seeker_squad_arena('read')","public.hunter_club('read')","public.scanborn_safety_contexts()"]){
  await assert.rejects(as('anon',A,()=>query('select '+rpc)));
  await assert.rejects(as('authenticated',null,()=>query('select '+rpc)));
 }
 await assert.rejects(as('authenticated',A,()=>query('select * from seeker_arena.squad_players')));
 await assert.rejects(as('authenticated',A,()=>query("update hunter_clubs.clubs set name='new'")));
 assert.deepEqual(await query("select * from public.player_saves order by user_id"),before);
 console.log('Shared name safety: rejected inputs, safe aliases, historical projections, reporting, grants, unchanged saved profiles and wrapper contract guard PASS');
}finally{await c.end()}
