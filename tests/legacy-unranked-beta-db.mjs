import {createRequire} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {Client}=require('pg');
const raw=process.env.SCANBORN_DISPOSABLE_PG_URL;
if(!raw)throw Error('Disposable database required');
const url=new URL(raw);
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname)||raw.includes('supabase'))throw Error('Refuse nonlocal database');
const c=new Client({connectionString:url.href});await c.connect();
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const migrate=async f=>c.query(read('../supabase/migrations/'+f+'.sql'));
const dependency=async f=>{
 const local=new URL('../supabase/patches/'+f,import.meta.url);
 return c.query(existsSync(local)?readFileSync(local,'utf8'):readFileSync(join(process.env.SCANBORN_SOCIAL_DEPS_DIR,f),'utf8'));
};
const [A,B,C,D,E]=Array.from({length:5},randomUUID);
const email=u=>u+'@scanborn.invalid';
const save={format:'monster-hunter',version:45,data:{monsterCollection:JSON.stringify([{barcode:'m1',familyId:'fire',name:'Emberfang',level:20,rarity:'Common'}]),monsterBestiary:'[]',monsterInventory:'{"potion":7}',monsterRewardBarcodes:'[]',monsterRegionProgress:'{"unlocked":3}',monsterRegionBossMedals:'[]',monsterChampionshipWins:'0',monsterHunterEconomy:'{"coins":123}',monsterHunterMissions:'{}',monsterDiscoveryExpansion:'{"profile":{"name":"Moon Raven"}}'}};
async function as(u,sql,p=[],role='authenticated'){
 await c.query('set role '+role);
 await c.query("select set_config('request.jwt.claim.sub',$1,false)",[u??'']);
 try{return (await c.query(sql,p)).rows[0]?.value}finally{await c.query('reset role')}
}
const squad=(u,action,arg={})=>as(u,'select public.seeker_squad_arena($1,$2) value',[action,{mode:'casual',team:['m1'],...arg}]);
const legacy=(u,action,arg={},direct=false)=>as(u,direct?'select seeker_arena.play($1,$2) value':'select public.seeker_arena($1,$2) value',[action,{mode:'balanced',barcode:'m1',...arg}]);
const getDef=async name=>(await c.query('select pg_get_functiondef($1::regprocedure) as source',[name])).rows[0].source;
const ratingRows=async()=>(await c.query('select uid,rating,played,unlimited_rating,unlimited_played from seeker_arena.players order by uid')).rows;
const saves=async()=>(await c.query('select * from public.player_saves order by user_id')).rows;
const hidden=s=>{assert.equal(s.rankingEnabled,false);assert.equal(s.rating,null);assert.equal(s.rank,null);assert.equal(s.played,0);assert.deepEqual(s.leaders,[]);};
async function finish(rpc,a,b,id,mode){
 const result=await rpc(a,'exit',{id,mode,phase:'active'});
 assert.equal(result.match.phase,'done');
 await rpc(b,'read',{mode});
 await rpc(a,'dismiss',{id,mode});await rpc(b,'dismiss',{id,mode});
 return result;
}
try{
 // Real game migrations and the prior approved-for-review source patches,
 // on a fresh, local-only database with randomly generated test accounts.
 await c.query(read('./pvp/auth-fixture.sql'));
 for(const f of ['20261209222500_player_saves','20261210095304_weekly_community_hunts','20261210103128_hunter_clubs','20261210105808_club_boss_hunts','20261210111920_club_boss_badges','20261210114207_club_activity_feed','20261210171000_club_invite_rewards','20261210221541_complete_developer_gifting','20261217144500_gift_exact_species'])await migrate(f);
 await c.query(read('./arena/legacy-schema.sql'));
 for(const f of ['20261211081135_dual_arena','20261213001800_balanced_counters','20261213010500_species_stats'])await migrate(f);
 await c.query(read('./pvp/combat-rules-fixture.sql'));
 for(const f of ['20261219160000_squad_pvp','20261219163000_squad_pvp_combat','20261219174500_squad_pvp_event_history','20261222082300_opponent_seeker_appearance'])await migrate(f);
 await c.query(read('../supabase/patches/player_safety.sql'));
 for(const f of ['shared_name_safety.sql','player_blocking.sql','family_arena_access.sql'])await dependency(f);
 for(const u of [A,B,C,D,E]){
  await c.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())',[u,email(u)]);
  await c.query('insert into public.player_saves(user_id,payload,schema_version) values($1,$2,45)',[u,save]);
 }

 await c.query(read('../supabase/patches/club_gift_safety.sql'));
 const initialSaves=await saves();
 // Seed historical ratings and counts in a disposable local DB. These must
 // survive installation and every legacy completion, including an old match.
 for(const u of [A,B,C,D])await legacy(u,'read');
 await c.query('update seeker_arena.players set rating=1020,played=6,unlimited_rating=1040,unlimited_played=8');
 const historical=await ratingRows();
 const old=await legacy(A,'ranked',{mode:'balanced'});
 const oldGuest=await legacy(B,'ranked',{mode:'balanced'});
 assert.equal(oldGuest.match.id,old.match.id);assert.equal(oldGuest.match.phase,'active');
 const oldUnlimited=await legacy(C,'ranked',{mode:'unlimited'});
 assert.equal((await legacy(D,'ranked',{mode:'unlimited'})).match.id,oldUnlimited.match.id);
 const priorDuels=(await c.query('select * from seeker_arena.duels order by id')).rows;
 const legacyDef=await getDef('seeker_arena.play(text,jsonb)');
 const squadDef=await getDef('seeker_arena.play_squad(text,jsonb)');
 const wrapperDef=await getDef('public.seeker_arena(text,jsonb)');
 const grants=async()=>(await c.query("select proowner,proacl,prosecdef,proconfig from pg_proc where oid='seeker_arena.play(text,jsonb)'::regprocedure")).rows[0];
 const beforeGrants=await grants();
 const patch=read('../supabase/patches/legacy_unranked_beta.sql');
 // A missing exact anchor must abort without changing anything.
 const wrong=patch.replace("$old$return jsonb_build_object('mode',arena_mode,'rating',my_rating",()=>"$old$return jsonb_build_object('mode',arena_mode,'missing',my_rating");
 assert.notEqual(wrong,patch);
 await assert.rejects(c.query(wrong),/Legacy Arena ranking contract changed/);
 await c.query('rollback');
 assert.equal(await getDef('seeker_arena.play(text,jsonb)'),legacyDef);
 assert.deepEqual(await ratingRows(),historical);
 await c.query(patch);
 assert.deepEqual(await grants(),beforeGrants);
 assert.equal(await getDef('seeker_arena.play_squad(text,jsonb)'),squadDef);
 assert.equal(await getDef('public.seeker_arena(text,jsonb)'),wrapperDef);
 assert.deepEqual((await c.query('select * from seeker_arena.duels order by id')).rows,priorDuels);
 assert.deepEqual(await ratingRows(),historical);assert.deepEqual(await saves(),initialSaves);
 // Both active pre-install matches still finish and settle once, not for Elo.
 for(const [a,b,id,mode] of [[A,B,old.match.id,'balanced'],[C,D,oldUnlimited.match.id,'unlimited']]){
  hidden(await legacy(a,'read',{mode}));hidden(await finish(legacy,a,b,id,mode));
  assert.equal((await c.query('select rating_settled from seeker_arena.duels where id=$1',[id])).rows[0].rating_settled,true);
 }
 // New legacy online and friend matches still use the existing queue marker.
 // Direct private helper execution, if reached, cannot bypass the fix.
 for(const mode of ['balanced','unlimited']){
  for(const channel of ['ranked','friend']){
   const host=await legacy(A,channel,{mode});hidden(host);
   assert.equal(host.match.ranked,channel==='ranked');
   const guest=await legacy(B,channel==='ranked'?'ranked':'join',{mode,code:host.match.code},true);
   assert.equal(guest.match.id,host.match.id);hidden(guest);
   const done=await legacy(A,'exit',{mode,id:host.match.id,phase:'active'},true);
   hidden(done);assert.equal(done.match.phase,'done');
   hidden(await legacy(B,'read',{mode},true));
   await legacy(A,'dismiss',{id:host.match.id,mode});await legacy(B,'dismiss',{id:host.match.id,mode});
  }
 }
 assert.deepEqual(await ratingRows(),historical);
 // Current four squad modes are unaffected; all ranking remains off.
 for(const mode of ['casual','competitive'])for(const channel of ['friend','online']){
  const host=await squad(A,channel,{mode});
  const guest=await squad(B,channel==='friend'?'join':'online',{mode,code:host.match.code});
  assert.equal(guest.match.id,host.match.id);assert.equal(guest.rankingEnabled,false);
  const result=await finish(squad,A,B,host.match.id,mode);
  assert.equal(result.rankingEnabled,false);assert.deepEqual(result.leaders,[]);
 }
 // Existing family policy remains disabled, and once enabled denies
 // unreviewed legacy as well as squad admission; no old-client bypass.
 assert.equal((await c.query('select enforced from scanborn_family.rollout')).rows[0].enforced,false);
 await c.query('update scanborn_family.rollout set enforced=true');
 await assert.rejects(legacy(A,'ranked'),/needs review/);
 await assert.rejects(squad(A,'online'),/needs review/);
 hidden(await legacy(A,'read'));
 assert.equal((await c.query('select enabled from seeker_arena.squad_ranked_rollout')).rows[0].enabled,false);
 assert.deepEqual(await ratingRows(),historical);
 assert.deepEqual(await saves(),initialSaves);
 console.log('PASS: legacy settlement without rating, historical ratings and saves preserved, existing and new matches, no exposed leaderboards, private helper, four squad modes, family policy and exact contract rollback');
}finally{await c.end()}
