// Runs entirely against a fresh local PostgreSQL cluster. No real accounts,
// remote credentials, app servers or project database connection are used.
import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {createServer} from 'node:net';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {default:Postgres}=await import(pathToFileURL(require.resolve('embedded-postgres')));
const {Client}=require('pg');

test('Club HQ presence on isolated PostgreSQL 17.6',{timeout:90000},async t=>{
  const server=createServer();
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  const port=server.address().port;
  await new Promise(resolve=>server.close(resolve));
  const folder=await mkdtemp(join(tmpdir(),'scanborn-hq-'));
  const config={host:'127.0.0.1',port,user:'postgres',password:randomUUID(),database:'postgres'};
  const pg=new Postgres({
    databaseDir:join(folder,'data'),port,user:config.user,password:config.password,persistent:false,
    postgresFlags:['-h',config.host,'-c','unix_socket_directories='],onLog(){},onError(){}
  });
  const db=new Client(config);
  const sql=(statement,args)=>db.query(statement,args);
  const install=async path=>sql(await readFile(new URL(path+'.sql',import.meta.url),'utf8'));
  const migrate=async (...names)=>{for(const name of names)await install('../supabase/migrations/'+name)};
  const patch=name=>install('../supabase/patches/'+name);
  const as=async (user,query,args=[],role='authenticated')=>{
    const c=new Client(config);
    await c.connect();
    try{
      assert.ok(['authenticated','anon','service_role'].includes(role));
      await c.query('set role '+role);
      await c.query("select set_config('request.jwt.claim.sub',$1,false)",[user||'']);
      return (await c.query(query,args)).rows[0]?.result;
    }finally{await c.end()}
  };
  const club=(user,action,value=null,alias=null)=>as(user,'select public.hunter_club($1,$2,$3) result',[action,value,alias]);
  const hub=(user,action='read',payload={})=>as(user,'select public.scanborn_club_hub($1,$2,$3) result',[user,action,payload]);
  const denied={code:'42501'},invalid={code:'22023'},wait={code:'P0001'},ended={code:'P0002'};
  try{
    await pg.initialise();
    await pg.start();
    await db.connect();
    // Mirror the existing club safety tests. Install optional policies
    // only after the baseline suite has exercised their absence.
    await install('pvp/auth-fixture');
    await migrate('20261209222500_player_saves','20261210095304_weekly_community_hunts',
      '20261210103128_hunter_clubs','20261210105808_club_boss_hunts','20261210111920_club_boss_badges',
      '20261210114207_club_activity_feed','20261210171000_club_invite_rewards',
      '20261210221541_complete_developer_gifting','20261217144500_gift_exact_species');
    await install('arena/legacy-schema');
    await migrate('20261211081135_dual_arena','20261213001800_balanced_counters','20261213010500_species_stats');
    await install('pvp/combat-rules-fixture');
    await migrate('20261219160000_squad_pvp','20261219163000_squad_pvp_combat',
      '20261219174500_squad_pvp_event_history','20261222082300_opponent_seeker_appearance');
    await patch('player_safety');
    await migrate('20261227174500_seeker_club_hub');
    const [a,b,c,d]=Array.from({length:4},()=>randomUUID());
    await sql("insert into auth.users(id,email,email_confirmed_at) select id,id::text||'@scanborn.invalid',now() from unnest($1::uuid[]) id",[[a,b,c,d]]);
    const {inviteCode}=await club(a,'create','Star Hall','Vale');
    await club(b,'join',inviteCode,'Sora');
    await club(c,'create','Wave Hall','Digits 123456');
    const before=await hub(a);
    const room=before.club.id,other=(await hub(c)).club.id;
    const leader=before.members.find(m=>m.you).id,friend=before.members.find(m=>!m.you).id;
    const snapshot=async()=> (await sql('select * from public.player_saves order by user_id')).rows;
    await sql('insert into public.player_saves(user_id,payload,schema_version) values($1,$2,45)',[a,{format:'monster-hunter',version:45,data:{monsterInventory:'{"potion":2}'}}]);
    const saved=await snapshot();
    await migrate('20261227200000_seeker_club_hq');
    assert.deepEqual(await hub(a),before);
    const visit=randomUUID(),second=randomUUID(),otherVisit=randomUUID();
    const hq=(user,session,action,seq,opts={})=>{
      const {expected=user,id=room,x=17,y=20,facing='up',emote=null,role}=opts;
      return as(user,'select public.scanborn_club_hq($1,$2,$3,$4,$5,$6,$7,$8,$9) result',
        [expected,id,session,action,seq,x,y,facing,emote],role);
    };
    // Fast-forward the server-side timestamps instead of sleeping.
    const tick=(session,seconds=1)=>sql("update hunter_clubs.hq_visits set touched_at=touched_at-$2*interval '1 second' where visit_id=$1",[session,seconds]);
    const sync=async (user,session,seq,opts={})=>{
      await tick(session);
      return hq(user,session,'sync',seq,opts);
    };

    await t.test('only active verified members can enter their own club',async()=>{
      const guards=(await sql("select relrowsecurity,relpersistence from pg_class where oid='hunter_clubs.hq_visits'::regclass")).rows[0];
      assert.deepEqual(guards,{relrowsecurity:true,relpersistence:'u'});
      for(const role of ['authenticated','anon','service_role'])
        await assert.rejects(as(a,'select * from hunter_clubs.hq_visits',[],role),denied);
      for(const role of ['anon','service_role'])
        await assert.rejects(hq(a,visit,'enter',0,{role}),denied);
      for(const opts of [{expected:b},{id:other},{id:null},{expected:null}])
        await assert.rejects(hq(a,visit,'enter',0,opts),denied);
      for(const user of [c,d,null,randomUUID()])
        await assert.rejects(hq(user,visit,'enter',0),denied);
      for(const opts of [{x:-1},{x:35},{x:null},{y:35},{y:-1},{y:null},{facing:'diagonal'},{facing:null},{emote:'custom'}])
        await assert.rejects(hq(a,visit,'enter',0,opts),invalid);
      for(const [s,k,q] of [[null,'enter',1],[visit,null,0],[visit,'read',0],[visit,'enter',null],[visit,'enter',-1]])
        await assert.rejects(hq(a,s,k,q),invalid);
      assert.equal((await sql('select * from hunter_clubs.hq_visits')).rowCount,0);
    });

    await t.test('movement, reactions and profiles stay in the club and use the public membership alias',async()=>{
      await hub(b,'profile',{club:room,favourite:'Tideclaw',style:'collectors'});
      const solo=await as(a,'select public.scanborn_club_hq($1,$2,$3,$4,$5,$6,$7,$8) result',[a,room,visit,'enter',0,17,20,'up']);
      const first={id:leader,name:'Vale',favourite:'',style:'social',x:17,y:20,facing:'up',emote:null,you:true};
      assert.deepEqual(solo,{players:[first]});
      const outside=await hq(c,otherVisit,'enter',0,{id:other});
      assert.deepEqual(outside.players.map(p=>p.name),['Seeker']);
      const joined=await hq(b,second,'enter',1,{x:16,y:21,facing:'right',emote:'wave'});
      const peer={id:friend,name:'Sora',favourite:'Tideclaw',style:'collectors',x:16,y:21,facing:'right',emote:'wave',you:true};
      assert.deepEqual(joined,{players:[peer,{...first,you:false}]});
      const next=await sync(a,visit,1,{x:0,y:34,facing:'down',emote:'heart'});
      assert.deepEqual(next,{players:[{...first,x:0,y:34,facing:'down',emote:'heart'},{...peer,you:false}]});
      for(const token of [a,b,c,room,other,visit,second,inviteCode,'scanborn.invalid'])assert.ok(!JSON.stringify(next).includes(token));
      assert.equal((await sync(b,second,2)).players[0].emote,'wave');
      await sql("update hunter_clubs.hq_visits set emote_until=now()-interval '1 second' where visit_id=$1",[second]);
      assert.equal((await sync(a,visit,2)).players[1].emote,null);
      assert.equal((await sync(b,second,3)).players[0].emote,null);
    });

    await t.test('same-member tabs, duplicate movement, throttling, late exits and disconnects',async()=>{
      const tab=randomUUID();
      await hq(a,tab,'enter',0,{x:13});
      await assert.rejects(hq(a,tab,'sync',1),wait);
      await assert.rejects(hq(a,visit,'sync',99),ended);
      await assert.rejects(hq(a,visit,'enter',0),ended);
      assert.deepEqual(await hq(a,visit,'leave',100),{players:[]});
      await tick(tab);
      const race=await Promise.allSettled([hq(a,tab,'sync',1,{x:8}),hq(a,tab,'sync',1,{x:14})]);
      assert.equal(race.filter(r=>r.status==='fulfilled').length,1);
      assert.equal(race.find(r=>r.status==='rejected').reason.code,wait.code);
      await tick(tab);
      await assert.rejects(hq(a,tab,'sync',1,{x:32}),wait);
      await assert.rejects(hq(a,tab,'enter',0),wait);
      await hq(a,tab,'leave',0);
      const visible=await sync(b,second,4);
      assert.equal(visible.players.length,2);
      assert.equal(visible.players[1].x,race.find(r=>r.status==='fulfilled').value.players[0].x);
      for(let i=0;i<2;i++)assert.deepEqual(await hq(a,tab,'leave',2),{players:[]});
      await assert.rejects(hq(a,tab,'sync',3),ended);
      assert.equal((await sync(b,second,5)).players.length,1);
      const aborted=randomUUID();
      await hq(a,aborted,'leave',1);
      await assert.rejects(hq(a,aborted,'enter',0),ended);
      await tick(otherVisit,26);
      await assert.rejects(hq(c,otherVisit,'sync',1,{id:other}),ended);
      await sync(b,second,6);
      assert.equal((await sql('select 1 from hunter_clubs.hq_visits where visit_id=$1',[otherVisit])).rowCount,0);
      await assert.rejects(hq(c,otherVisit,'sync',2,{id:other}),ended);
    });

    const returning=randomUUID();
    await t.test('mutes work in both directions and revoked accounts disappear without a logout',async()=>{
      await hq(a,returning,'enter',0);
      await hub(a,'mute',{club:room,id:friend});
      assert.equal((await sync(b,second,7)).players.length,1);
      assert.equal((await sync(a,returning,1)).players.length,1);
      await hub(a,'unmute',{club:room,id:friend});
      assert.equal((await sync(b,second,8)).players.length,2);
      let seq=1;
      for(const edit of ['deleted_at=now()','is_anonymous=true','email_confirmed_at=null',"banned_until=now()+interval '1 day'"]){
        await sql('update auth.users set '+edit+' where id=$1',[b]);
        await assert.rejects(sync(b,second,9),denied);
        assert.equal((await sync(a,returning,++seq)).players.length,1);
        await sql('update auth.users set deleted_at=null,is_anonymous=false,email_confirmed_at=now(),banned_until=null where id=$1',[b]);
      }
    });

    await t.test('rapid session churn stays bounded and a full room contains one visit per member',async()=>{
      const last=randomUUID();
      for(let i=1;i<12;i++)await hq(c,randomUUID(),'enter',0,{id:other});
      await hq(c,last,'enter',0,{id:other});
      await assert.rejects(hq(c,randomUUID(),'enter',0,{id:other}),wait);
      const users=Array.from({length:29},()=>randomUUID());
      await sql("insert into auth.users(id,email,email_confirmed_at) select id,id::text||'@scanborn.invalid',now() from unnest($1::uuid[]) id",[users]);
      await sql("insert into hunter_clubs.members(hunter_id,club_id,display_name) select id,$2,'Scout '||n from unnest($1::uuid[]) with ordinality s(id,n)",[users,other]);
      for(const user of users)await hq(user,randomUUID(),'enter',0,{id:other});
      const {players}=await sync(c,last,1,{id:other});
      assert.equal(players.length,30);
      assert.equal(new Set(players.map(v=>v.id)).size,30);
      assert.equal(players.filter(v=>v.you).length,1);
      assert.ok(players.every(v=>v.id!==leader && v.id!==friend));
    });

    const again=randomUUID();
    await t.test('leaving the club discards every visit and a rejoin requires a fresh entry',async()=>{
      await club(b,'leave');
      await assert.rejects(hq(b,second,'sync',10),denied);
      assert.equal((await sql('select 1 from hunter_clubs.hq_visits where member_id=$1',[friend])).rowCount,0);
      await club(b,'join',inviteCode,'Sora');
      await assert.rejects(hq(b,second,'sync',11),ended);
      const joined=await hq(b,again,'enter',0);
      assert.notEqual(joined.players[0].id,friend);
      await tick(again,26);
      assert.equal((await sync(a,returning,15)).players.length,1);
      await assert.rejects(hq(b,again,'sync',1),ended);
    });

    await t.test('staged blocks and family review expiry take effect on active visits',async()=>{
      const latest=randomUUID();
      await hq(b,latest,'enter',0);
      await patch('shared_name_safety');
      await patch('player_blocking');
      await sql("insert into scanborn_safety.player_blocks(blocker,blocked,context_id,mode,channel,battle_time) values($1,$2,$3,'casual','friend',now())",[b,a,randomUUID()]);
      await assert.rejects(sync(a,returning,16),denied);
      await patch('family_arena_access');
      await patch('club_gift_safety');
      await assert.rejects(sync(b,latest,1),denied);
      await sql('delete from scanborn_safety.player_blocks where blocker=$1',[b]);
      assert.equal((await sync(a,returning,17)).players.length,2);
      await sql("insert into scanborn_family.arena_reviews(user_id,allow_online,expires_at) select id,true,now()+interval '1 day' from unnest($1::uuid[]) id",[[a,b]]);
      await sql('update scanborn_family.rollout set enforced=true');
      await assert.rejects(sync(b,latest,2),denied);
      await sql("insert into scanborn_family.known_pairs(a,b,expires_at) values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),now()+interval '2 hours')",[a,b]);
      assert.equal((await sync(b,latest,3)).players.length,2);
      await sql("update scanborn_family.arena_reviews set reviewed_at=now()-interval '1 hour',expires_at=now()-interval '1 minute' where user_id=$1",[b]);
      await assert.rejects(sync(a,returning,18),denied);
      await assert.rejects(sync(b,latest,4),denied);
    });
    assert.deepEqual(await snapshot(),saved);
    assert.equal((await sql('select 1 from hunter_clubs.discoveries')).rowCount,0);
  }finally{
    try{await db.end()}finally{try{await pg.stop()}finally{await rm(folder,{recursive:true,force:true})}}
  }
});
