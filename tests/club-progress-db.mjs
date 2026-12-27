// Runs entirely against a fresh local PostgreSQL cluster. No real accounts,
// remote credentials, app servers or project database connection are used.
import test from 'node:test';
import {thresholds,validProgress} from '../club-progress.mjs';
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

test('Collective club missions on isolated PostgreSQL 17.6',{timeout:90000},async t=>{
  const server=createServer();
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  const port=server.address().port;
  await new Promise(resolve=>server.close(resolve));
  const folder=await mkdtemp(join(tmpdir(),'scanborn-progress-'));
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
  const denied={code:'42501'},invalid={code:'22023'};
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
    await patch('scanner_randomisation');
    await migrate('20261227174500_seeker_club_hub','20261227200000_seeker_club_hq');
    const [a,b,c,d]=Array.from({length:4},()=>randomUUID());
    await sql("insert into auth.users(id,email,email_confirmed_at) select id,id::text||'@scanborn.invalid',now() from unnest($1::uuid[]) id",[[a,b,c,d]]);
    const {inviteCode}=await club(a,'create','Star Hall','Vale');
    await club(b,'join',inviteCode,'Sora');
    await club(c,'create','Wave Hall','Mira');
    // Use the real eligibility check and normal club RPC to add discoveries.
    const barcodes=start=>Array.from({length:160},(_,n)=>{
      const prefix=String(start+n).padStart(12,'0');
      const sum=[...prefix].reduce((total,x,i)=>total+Number(x)*(i%2?3:1),0);
      return prefix+(10-sum%10)%10;
    });
    const candidates=barcodes(590123412300);
    const codes=(await sql('select code from unnest($1::text[]) code where community_hunts.barcode_type(code) is not null',[candidates])).rows.map(r=>r.code);
    assert.ok(codes.length>=30);
    // A barcode classified as loot by the old system can now roll a monster.
    codes[1]=candidates.find(code=>!codes.includes(code));
    const rewards=(await sql('select code, community_hunts.barcode_type(code) is not null as monster from unnest($1::text[]) code',[barcodes(29977000000)])).rows;
    const monsters=rewards.filter(r=>r.monster).map(r=>r.code);
    assert.ok(monsters.length>=30);
    const accept=(user,i,reward=monsters[i],daysAgo=0)=>sql(`insert into private.scanner_random_receipts
      (user_id,barcode,scan_day,request_id,reward_code)
      values($1,$2,(statement_timestamp() at time zone 'UTC')::date-$3::int,gen_random_uuid(),$4)`,
      [user,codes[i],daysAgo,reward]);
    assert.equal(await club(a,'discover',codes[0]),'counted');
    const before=await hub(a), room=before.club.id;
    const progress=async (user=a)=>(await hub(user)).progress;
    const snapshot=async()=> (await sql('select * from public.player_saves order by user_id')).rows;
    await sql('insert into public.player_saves(user_id,payload,schema_version) values($1,$2,45)',[a,{format:'monster-hunter',version:45,data:{monsterInventory:'{"potion":2}'}}]);
    const saved=await snapshot();
    await migrate('20261227200518_seeker_club_progress');

    await t.test('existing saves and board stay intact, existing scans count, empty clubs start at level one',async()=>{
      const {progress:initial,...board}=await hub(a);
      assert.deepEqual(board,before);
      assert.deepEqual(initial,await progress(b));
      const empty=await progress(c);
      assert.deepEqual(empty,{
        level:1,xp:0,weekXp:0,scans:0,damage:0,weeks:0,goals:0,wins:0,bestScans:0,history:[],
        endsAt:(await club(c,'read')).endsAt,
        missions:[['scans',3,10],['scans',10,20],['scans',25,20],['damage',180,15],['damage',600,25]]
          .map(([kind,target,bonus])=>({kind,target,bonus,complete:false}))
      });
      assert.deepEqual(initial,{...empty,scans:1,xp:2,weekXp:2,weeks:1,bestScans:1});
      assert.deepEqual(await snapshot(),saved);
    });

    await t.test('private projections, account binding, public listings and write rejection',async()=>{
      for(const role of ['authenticated','anon','service_role']){
        for(const fn of ['hub_state','hub_board_state']){
          await assert.rejects(as(a,'select hunter_clubs.'+fn+'($1,$2) result',[a,room],role),denied);
        }
      }
      const rpc='select public.scanborn_club_hub($1,$2,$3) result';
      await assert.rejects(as(c,rpc,[a,'read',{}]),denied);
      await assert.rejects(as(a,rpc,[a,'read',{}],'anon'),denied);
      await assert.rejects(hub(a,'read',{xp:500}),invalid);
      await assert.rejects(hub(a,'claim',{club:room}),invalid);
      await assert.rejects(hub(a,'profile',{club:room,style:'social',level:10}),invalid);
      await assert.rejects(hub(c,'post',{club:room,phrase:'hello'}),denied);
      const cid=(await hub(c)).club.id;
      const listed=await hub(c,'settings',{club:cid,mode:'open',style:'raids',language:'en',hours:'18',emblem:'moon'});
      assert.equal(listed.progress.xp,0);
      for(const result of [await hub(d),await hub(a,'browse',{club:room})]){
        assert.equal(result.directory[0].id,cid);
        assert.ok(!JSON.stringify(result).includes('progress'));
      }
    });

    await t.test('new discoveries require this account’s accepted Scanborn receipt for the barcode today',async()=>{
      const prior=await progress();
      await accept(b,26);
      await accept(a,27,monsters[27],1);
      await accept(a,28,rewards.find(r=>!r.monster).code);
      for(const i of [26,27,28,29])assert.equal(await club(a,'discover',codes[i]),'ineligible');
      assert.deepEqual(await progress(),prior);
    });

    await t.test('distinct discoveries are shared, duplicates and concurrent retries cannot replay rewards',async()=>{
      await accept(b,0);
      assert.equal(await club(b,'discover',codes[0]),'duplicate');
      await accept(a,1);
      await accept(b,1);
      const race=await Promise.all([club(a,'discover',codes[1]),club(b,'discover',codes[1])]);
      assert.deepEqual(race.sort(),['counted','duplicate']);
      assert.equal((await progress()).xp,4);
      for(let i=2;i<26;i++){
        await accept(i%2?a:b,i);
        assert.equal(await club(i%2?a:b,'discover',codes[i]),'counted');
        const expected={3:[16,1],9:[28,2],10:[50,2],24:[78,3],25:[100,3],26:[100,3]}[i+1];
        if(expected){
          const p=await progress();
          assert.deepEqual([p.xp,p.level],expected);
          assert.equal(p.scans,i+1);
          assert.equal(p.goals,Number(p.scans>=10));
          assert.deepEqual(p.missions.map(m=>m.complete),[true,p.scans>=10,p.scans>=25,false,false]);
        }
      }
      assert.deepEqual(await progress(),await progress(b));
      assert.equal((await progress(c)).xp,0);
      assert.equal((await club(a,'read')).count,26);
    });

    await t.test('boss damage comes from weekly HP, retries are safe and each milestone counts once',async()=>{
      const boss=(action,move=null,turn=null,id=null)=>as(b,'select public.club_boss_hunt($1,$2,$3,$4) result',[action,move,turn,id]);
      const {attempt}=await boss('start');
      const hit=()=>boss('move','attack',0,attempt.id);
      await hit();await hit();
      const p=await progress();
      assert.equal(p.damage,18);
      assert.equal(p.xp,101);
      // Simulate later turns by advancing the server-owned health counter.
      for(const [damage,xp] of [[179,117],[180,133],[599,174],[600,200]]){
        await sql('update hunter_clubs.boss_weeks set health=600-$1 where club_id=$2 and week_number=0',[damage,room]);
        const s=await progress();
        assert.deepEqual([s.xp,s.weekXp,s.wins],[xp,xp,Number(damage===600)]);
        assert.deepEqual(s.missions.map(m=>m.complete),[true,true,true,damage>=180,damage===600]);
        assert.deepEqual(s,await progress(b));
      }
      await club(b,'leave');
      assert.equal((await hub(b)).progress,undefined);
      assert.equal((await progress()).xp,200);
      await club(b,'join',inviteCode,'Sora');
      assert.equal((await progress(b)).xp,200);
    });

    await t.test('weekly rollover resets missions only, keeps past XP and excludes idle weeks',async()=>{
      // Shift the fixture origin to advance the week without changing the system clock.
      const advance=()=>sql("update community_hunts.schedule set starts_at=starts_at-interval '168 hours'");
      await advance();
      const fresh=await progress();
      assert.equal(fresh.xp,200);
      assert.equal(fresh.level,4);
      assert.deepEqual([fresh.scans,fresh.damage,fresh.weekXp],[0,0,0]);
      assert.deepEqual(fresh.missions.map(m=>m.complete),[false,false,false,false,false]);
      assert.equal(fresh.history.length,1);
      const {endsAt,...stats}=fresh.history[0];
      assert.deepEqual(stats,{scans:26,damage:600,xp:200});
      assert.equal(Date.parse(fresh.endsAt)-Date.parse(endsAt),7*86400000);
      assert.equal(fresh.endsAt,(await club(a,'read')).endsAt);
      await as(a,"select public.club_boss_hunt('start') result");
      await advance();
      const idle=await progress();
      assert.equal(idle.history.length,1);
      assert.equal(Date.parse(idle.endsAt)-Date.parse(idle.history[0].endsAt),14*86400000);
      await accept(a,0);
      assert.equal(await club(a,'discover',codes[0]),'counted');
      const next=await progress();
      assert.deepEqual([next.xp,next.weekXp,next.weeks],[202,2,2]);
      assert.equal(next.bestScans,26);
    });

    await t.test('history returns the last six completed active weeks while level 10 retains lifetime XP',async()=>{
      await sql("update community_hunts.schedule set starts_at=starts_at-interval '1344 hours'");
      await sql("insert into hunter_clubs.boss_weeks(club_id,week_number,health) select $1,n,0 from generate_series(3,9) n",[room]);
      await sql("insert into hunter_clubs.activity(club_id,week_number,kind,scan_count) select $1,n,'scan_goal_completed',n+30 from generate_series(3,9) n",[room]);
      const p=await progress();
      assert.deepEqual([p.level,p.xp,p.weeks,p.goals,p.wins,p.bestScans],[10,1602,9,8,8,39]);
      assert.equal(p.history.length,6);
      assert.deepEqual(p.history.map(h=>h.scans),[39,38,37,36,35,34]);
      assert.ok(p.history.every(h=>h.damage===600&&h.xp===200));
      for(const secret of [room,a,b,inviteCode,...codes,'Sora','Vale','monsterInventory'])assert.ok(!JSON.stringify(p).includes(secret));
      assert.deepEqual(p,await progress(b));
    });

    await t.test('every HQ unlock matches the game on both sides of its XP threshold',async()=>{
      const id=(await hub(c)).club.id;
      await sql("update community_hunts.schedule set starts_at=starts_at-interval '336 hours'");
      // Each pair represents the scan count and damage of one active week.
      // Use the last ten damage of each step to cross a level by exactly 1 XP.
      const steps=[
        [[3,90]], [[3,190]], [[5,400]], [[10,350]], [[16,480]], [[25,350]],
        [[25,350],[3,90]], [[10,350],[10,350]], [[25,350],[10,350]]
      ];
      let week=0;
      for(const [index,step] of steps.entries()){
        for(const [scans,damage] of step){
          const args=[id,week++];
          await sql("insert into hunter_clubs.activity(club_id,week_number,kind,scan_count) values($1,$2,'scan_goal_completed',$3)",[...args,scans]);
          await sql('insert into hunter_clubs.boss_weeks(club_id,week_number,health) values($1,$2,$3)',[...args,600-damage]);
        }
        for(const shift of [1,0]){
          await sql('update hunter_clubs.boss_weeks set health=$3 where club_id=$1 and week_number=$2',[id,week-1,600-step.at(-1)[1]+10*shift]);
          const p=await progress(c);
          assert.deepEqual([p.xp,p.level],[thresholds[index+1]-shift,index+2-shift]);
          assert.ok(validProgress(p));
        }
      }
    });

    await t.test('account restrictions, blocks and family eligibility apply on every progress read',async()=>{
      await sql("update auth.users set banned_until=now()+interval '1 day' where id=$1",[b]);
      await assert.rejects(progress(b),denied);
      await sql('update auth.users set banned_until=null where id=$1',[b]);
      await patch('shared_name_safety');
      await patch('player_blocking');
      await sql("insert into scanborn_safety.player_blocks(blocker,blocked,context_id,mode,channel,battle_time) values($1,$2,$3,'casual','friend',now())",[b,a,randomUUID()]);
      await assert.rejects(progress(a),denied);
      await patch('family_arena_access');
      await patch('club_gift_safety');
      await assert.rejects(progress(b),denied);
      await sql('delete from scanborn_safety.player_blocks where blocker=$1',[b]);
      assert.equal((await progress()).level,10);
      await sql('update scanborn_family.rollout set enforced=true');
      await assert.rejects(progress(a),denied);
      await assert.rejects(progress(b),denied);
      assert.deepEqual(await snapshot(),saved);
    });
  }finally{
    try{await db.end()}finally{try{await pg.stop()}finally{await rm(folder,{recursive:true,force:true})}}
  }
});
