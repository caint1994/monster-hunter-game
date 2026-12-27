import {createRequire} from 'node:module';
import {readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
import {checkClubHub} from './club-hub-db.mjs';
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
async function as(u,sql,p=[],role='authenticated',client=c){
 await client.query('set role '+role);
 await client.query("select set_config('request.jwt.claim.sub',$1,false)",[u??'']);
 try{return (await client.query(sql,p)).rows[0]?.value}finally{await client.query('reset role')}
}
const club=(u,a,v=null,n=null)=>as(u,'select public.hunter_club($1,$2,$3) value',[a,v,n]);
const blocks=(u,a='list',id=null,expected=u)=>as(u,'select public.scanborn_club_blocks($1,$2,$3) value',[a,id,expected]);
const arenaBlocks=(u,a='list',id=null)=>as(u,'select public.scanborn_player_blocks($1,$2,$3) value',[a,id,u]);
const invite=(u,a,v=null)=>as(u,'select public.club_invite_reward($1,$2) value',[a,v]);
const send=(u,v,id=randomUUID())=>as(u,'select public.scanborn_send_gift($1,$2,$3,$4) value',[email(v),JSON.stringify([{type:'item',itemId:'potion',quantity:2}]),'A gift from the developer',id]);
const pending=u=>as(u,'select public.scanborn_pending_gifts() value');
const claim=(u,id,rev)=>as(u,'select public.scanborn_claim_gift($1,$2) value',[id,rev]);
const squad=(u,action,arg={})=>as(u,'select public.seeker_squad_arena($1,$2) value',[action,{mode:'casual',team:['m1'],...arg}]);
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
 // Exercise the hub on the deployed baseline, before the optional review patches.
 const hub=await checkClubHub({c,as,club,migrate,save,client:()=>new Client({connectionString:url.href})});
 for(const f of ['shared_name_safety.sql','player_blocking.sql','family_arena_access.sql'])await dependency(f);
 for(const u of [A,B,C,D,E]){
  await c.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())',[u,email(u)]);
  await c.query('insert into public.player_saves(user_id,payload,schema_version) values($1,$2,45)',[u,save]);
 }
 await c.query('insert into scanborn_gifting.developers(user_id) values($1)',[A]);
 // Seed existing membership, activity, invite and gifts before the patch.
 const state=await club(A,'create','Moon Club','Moon Raven');const code=state.inviteCode;assert.ok(code);
 await club(B,'join',code,'Blue Raven');
 const reward=await invite(B,'issue',code);assert.ok(reward.barcode);
 const req=randomUUID(),gift=await send(A,B,req),giftC=await send(A,C);
 const savesBefore=(await c.query('select * from public.player_saves order by user_id')).rows;
 const giftsBefore=(await c.query('select * from scanborn_gifting.gifts order by id')).rows;
 const membershipsBefore=(await c.query('select hunter_id,club_id,display_name,joined_at from hunter_clubs.members order by hunter_id')).rows;
 // A changed contract must fail transactionally; leave prior rows and schema intact.
 const source=read('../supabase/patches/club_gift_safety.sql');
 const broken=source.replace("$old$'message',message,$old$",()=>"$old$'message',missing_message,$old$");
 assert.notEqual(broken,source);
 await assert.rejects(c.query(broken),/Club\/gift function contract changed/);await c.query('rollback');
 assert.equal((await c.query("select to_regprocedure('public.scanborn_club_blocks(text,uuid,uuid)') as f")).rows[0].f,null);
 assert.equal((await c.query("select exists(select 1 from information_schema.columns where table_schema='hunter_clubs' and table_name='members' and column_name='safety_ref') as found")).rows[0].found,false);
 // Install exact guarded patch and ensure old stored data is unchanged.
 await c.query(source);
 assert.deepEqual((await c.query('select * from public.player_saves order by user_id')).rows,savesBefore);
 assert.deepEqual((await c.query('select * from scanborn_gifting.gifts order by id')).rows,giftsBefore);
 assert.deepEqual((await c.query('select hunter_id,club_id,display_name,joined_at from hunter_clubs.members order by hunter_id')).rows,membershipsBefore);
 await assert.rejects(as(A,'select * from hunter_clubs.members'));
 await assert.rejects(as(A,'select * from scanborn_safety.player_blocks'));
 await assert.rejects(as(A,'select scanborn_safety.club_access($1,$2) value',[A,null]));
 await assert.rejects(as(A,'select scanborn_safety.gift_note($1,$2,$3) value',[A,B,'private note']));
 await assert.rejects(blocks(A,'list',null,B),/Verified active/);
 await assert.rejects(as(null,'select public.scanborn_club_blocks($1,$2,$3) value',['list',null,A],'anon'));
 await assert.rejects(send(B,A),/developer/i);
 const list=await blocks(B);assert.equal(list.choices.length,1);
 const moonId=(await hub(A)).club.id;
 const browse=()=>hub(A,'browse',{club:moonId,mode:'open'});
 assert.ok((await browse()).directory.length);
 const ref=list.choices[0].id;assert.notEqual(ref,A);assert.ok(!JSON.stringify(list).includes(A));
 const b=await blocks(B,'block',ref);assert.equal(b.blocked.length,1);assert.deepEqual(b.choices,[]);
 await assert.rejects(hub(A),{code:'42501'});
 await assert.rejects(hub(B),{code:'42501'});
 await assert.rejects(browse(),{code:'42501'});
 assert.deepEqual(await blocks(B,'block',ref),b);
 assert.deepEqual(await club(A,'read'),{restricted:true,member:true});assert.deepEqual(await club(B,'read'),{restricted:true,member:true});
 assert.equal(await club(B,'discover','5901234123457'),'no_club');
 assert.equal(await as(A,"select public.club_boss_hunt('read') value"),null);
 assert.equal((await invite(B,'scan',reward.barcode)).barcode,reward.barcode);
 assert.equal(await invite(D,'issue','WRONGCODE'),null);
 assert.equal((await pending(B))[0].message,'');
 assert.equal((await as(B,'select public.scanborn_gift_history(null,null,100) value')).gifts[0].message,'');
 await assert.rejects(send(A,B),/Verified recipient not found/);assert.equal(await send(A,B,req),gift);
 // Existing Arena endpoint cannot remove club-origin blocks.
 await arenaBlocks(B,'unblock',b.blocked[0].id);assert.equal((await blocks(B)).blocked.length,1);
 await club(B,'leave');assert.equal(await club(B,'read'),null);
 assert.equal(await invite(B,'read').then(x=>x.barcode),reward.barcode);
 await assert.rejects(club(B,'join',code,'Blue Raven'),/invite code was not found/);
 const battle=await squad(A,'friend');await assert.rejects(squad(B,'join',{code:battle.match.code}),/unavailable|not found|invitation|invite/i);
 await squad(A,'exit',{id:battle.match.id,phase:'waiting'});await squad(A,'dismiss',{id:battle.match.id});
 const priorRef=(await c.query('select safety_ref from hunter_clubs.members where hunter_id=$1',[B])).rows[0].safety_ref;
 await blocks(B,'unblock',b.blocked[0].id);
 await club(B,'join',code,'Blue Raven');
 assert.notEqual((await c.query('select safety_ref from hunter_clubs.members where hunter_id=$1',[B])).rows[0].safety_ref,priorRef);
 // No arbitrary player lookup or stale context can create a block.
 await assert.rejects(blocks(B,'block',C),/Club member unavailable/);
 await assert.rejects(blocks(B,'block',priorRef),/Club member unavailable/);
 const displayed=await club(A,'read');
 assert.ok(displayed.activity.every(e=>!e.actor||e.actor==='A Seeker'));
 // A battle-origin block must also reach clubs and gifting; someone cannot
 // evade it by entering the same club or using the club-origin unblock RPC.
 const host=await squad(A,'friend');
 const opponent=await squad(C,'join',{code:host.match.code});assert.equal(opponent.match.phase,'active');
 const arenaBlock=(await arenaBlocks(A,'block',host.match.id)).blocked[0];
 assert.ok(arenaBlock.id);
 assert.equal((await squad(A,'read')).match.phase,'active');
 await squad(A,'exit',{id:host.match.id,phase:'active'});
 await squad(A,'dismiss',{id:host.match.id});await squad(C,'dismiss',{id:host.match.id});
 await assert.rejects(club(C,'join',code,'Green Raven'),/invite code was not found/);
 assert.equal(await invite(C,'issue',code),null);
 await assert.rejects(send(A,C),/Verified recipient not found/);
 assert.equal((await pending(C))[0].message,'');
 assert.deepEqual((await blocks(A)).blocked,[]);
 await blocks(A,'unblock',arenaBlock.id);assert.equal((await arenaBlocks(A)).blocked.length,1);
 await arenaBlocks(A,'unblock',arenaBlock.id);assert.equal((await arenaBlocks(A)).blocked.length,0);
 // A listing must recheck blocks on both discovery and admission, including
 // blocks created after the prospective member has already viewed the card.
 await club(E,'create','Moss Club','Leaf Raven');
 const listing=(await hub(E)).club.id;
 await hub(E,'settings',{club:listing,mode:'open',style:'competitive',language:'fr',hours:'06',emblem:'leaf'});
 const visible=async u=>(await hub(u,'read',{style:'competitive'})).directory.some(row=>row.id===listing);
 assert.equal(await visible(D),true);
 const friendly=await squad(E,'friend');
 await squad(D,'join',{code:friendly.match.code});
 await arenaBlocks(E,'block',friendly.match.id);
 await squad(E,'exit',{id:friendly.match.id,phase:'active'});
 await squad(E,'dismiss',{id:friendly.match.id});await squad(D,'dismiss',{id:friendly.match.id});
 assert.equal(await visible(D),false);
 await assert.rejects(hub(D,'join',{id:listing,name:'Sun Raven'}),{code:'42501'});
 assert.equal(await visible(C),true);
 // Family access is disabled until explicit operator rollout. After activation,
 // only reviewed known pairs can join; old rewards can still be redeemed.
 await club(C,'join',code,'Green Raven');
 for(const u of [A,B,C])await c.query("insert into scanborn_family.arena_reviews(user_id,allow_online,expires_at) values($1,false,now()+interval '7 days')",[u]);
 await c.query("insert into scanborn_family.known_pairs(a,b,expires_at) values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),now()+interval '7 days')",[A,B]);
 await c.query('update scanborn_family.rollout set enforced=true');
 await assert.rejects(hub(A),{code:'42501'});
 await assert.rejects(hub(D),{code:'42501'});
 assert.deepEqual(await club(A,'read'),{restricted:true,member:true});
 assert.deepEqual(await club(D,'read'),{restricted:true,member:false});
 await assert.rejects(club(D,'create','New Club','Silver Raven'),/needs review/);
 await club(C,'leave');assert.equal((await club(A,'read')).members.length,2);
 assert.equal((await hub(A)).members.length,2);
 await assert.rejects(browse(),{code:'42501'});
 await assert.rejects(hub(C,'join',{id:listing,name:'Green Raven'}),{code:'42501'});
 await assert.rejects(club(C,'join',code,'Green Raven'),/invite code was not found/);
 assert.equal(await invite(C,'issue',code),null);
 await assert.rejects(send(A,C),/paused/);
 assert.equal(await send(A,B,req),gift);assert.equal((await pending(C))[0].message,'');
 // Verify precise preservation right before synthetic redemption.
 assert.deepEqual((await c.query('select * from public.player_saves order by user_id')).rows,savesBefore);
 await claim(B,gift,1);await claim(C,giftC,1);
 const after=(await c.query('select * from public.player_saves order by user_id')).rows;
 for(const row of after){const old=savesBefore.find(x=>x.user_id===row.user_id);
  if([B,C].includes(row.user_id)){
   assert.equal(Number(row.revision),2);assert.equal(JSON.parse(row.payload.data.monsterInventory).potion,9);
   const {monsterInventory:_,...beforeData}=old.payload.data,{monsterInventory:__,...afterData}=row.payload.data;assert.deepEqual(afterData,beforeData);
  }else assert.deepEqual(row,old);
 }
 console.log('Club and gift safeguards passed against synthetic accounts and existing save snapshots.');
}finally{await c.end()}
