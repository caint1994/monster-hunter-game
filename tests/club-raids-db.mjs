// Runs entirely against a fresh local PostgreSQL cluster. No real accounts,
// remote credentials, app servers or project database connection are used.
import test from 'node:test';
import {honours,validRaid} from '../club-raid.mjs';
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

test('Cooperative weekend club raids on isolated PostgreSQL 17.6',{timeout:90000},async t=>{
  const server=createServer();
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  const port=server.address().port;
  await new Promise(resolve=>server.close(resolve));
  const folder=await mkdtemp(join(tmpdir(),'scanborn-raids-'));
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
  let east,now='2027-01-01T00:00:00Z';
  const as=async (user,query,args=[],role='authenticated')=>{
    const c=new Client(config);
    await c.connect();
    try{
      assert.ok(['authenticated','anon','service_role'].includes(role));
      await c.query('set role '+role);
      // Deliberately run both sides of the date line.
      await c.query("select set_config('TimeZone',$1,false)",[user===east?'Pacific/Kiritimati':'Pacific/Honolulu']);
      await c.query("select set_config('request.jwt.claim.sub',$1,false),set_config('fixture.raid_now',$2,false)",[user||'',now]);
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
    await migrate('20261227200518_seeker_club_progress');
    const accounts=async count=>{
      const ids=Array.from({length:count},()=>randomUUID());
      await sql("insert into auth.users(id,email,email_confirmed_at) select id,id::text||'@scanborn.invalid',now() from unnest($1::uuid[]) id",[ids]);
      return ids;
    };
    const [a,b,c,d]=await accounts(4);
    east=a;
    const {inviteCode}=await club(a,'create','Star Hall','Vale');
    await club(b,'join',inviteCode,'Sora');
    const {inviteCode:otherInvite}=await club(c,'create','Wave Hall','Digits 123456');
    const before=await hub(a), room=before.club.id, other=(await hub(c)).club.id;
    const friend=before.members.find(m=>!m.you).id;
    const snapshot=async()=> (await sql('select * from public.player_saves order by user_id')).rows;
    await sql('insert into public.player_saves(user_id,payload,schema_version) values($1,$2,45)',[a,{format:'monster-hunter',version:45,data:{monsterInventory:'{"potion":2}'}}]);
    const saved=await snapshot();
    await migrate('20261227220000_seeker_club_raids');
    assert.deepEqual(await hub(a),before);
    // This replacement exists only inside the disposable database. It lets
    // each test advance the server clock without sleeps or changing the host.
    await sql(`create or replace function hunter_clubs.raid_now() returns timestamptz
      language sql stable set search_path='' as $$
        select current_setting('fixture.raid_now')::timestamptz
      $$`);

    await t.test('raid rows and the private event clock are unavailable to API roles',async()=>{
      for(const table of ['raids','raid_entries']){
        const guard=await sql('select relrowsecurity from pg_class where oid=$1::regclass',['hunter_clubs.'+table]);
        assert.equal(guard.rows[0].relrowsecurity,true);
        for(const role of ['authenticated','anon','service_role']){
          await assert.rejects(as(a,'select * from hunter_clubs.'+table,[],role),denied);
          const privileges=await sql("select has_table_privilege($1,$2,'INSERT,UPDATE,DELETE,TRUNCATE') as writes",[role,'hunter_clubs.'+table]);
          assert.equal(privileges.rows[0].writes,false);
        }
      }
      for(const role of ['authenticated','anon','service_role']){
        await assert.rejects(as(a,'select hunter_clubs.raid_now()',[],role),denied);
        await assert.rejects(as(a,'select hunter_clubs.raid_phase(1,3)',[],role),denied);
      }
      const phases=await sql('select hunter_clubs.raid_phase(n,300000) phase from unnest(array[200001,200000,100001,100000,0]) n');
      assert.deepEqual(phases.rows.map(row=>row.phase),[1,2,2,3,3]);
    });

    const rpc='select public.scanborn_club_raid($1,$2,$3,$4,$5,$6) result';
    const request=async (u,id,action,event=null,step=null,move=null)=>{
      const result=await as(u,rpc,[u,id,action,event,step,move]);
      assert.ok(validRaid(result),'The game must accept the server response');
      return result;
    };
    const read=(u=a,id=room)=>request(u,id,'read');
    const play=(u,state,move,id=room)=>request(u,id,'move',state.event,state.me.step,move);
    const medals=r=>honours(r,r.won).filter(m=>m[3]).map(m=>m[1]);
    const start={event:'2027-01-01',me:{step:0}};
    const untouched={step:0,attempt:1,turn:1,health:100,charge:0,damage:0,support:0};
    const idle=state=>assert.deepEqual([state.applied,state.hit,state.taken],[false,0,0]);
    const noEvents=async()=>{
      for(const table of ['raids','raid_entries'])
        assert.equal((await sql('select 1 from hunter_clubs.'+table)).rowCount,0);
    };

    await t.test('account, club, session and move validation guard both reads and writes',async()=>{
      const args=[a,room,'read',null,null,null];
      for(const role of ['anon','service_role'])await assert.rejects(as(a,rpc,args,role),denied);
      for(const u of [null,b,c,d,randomUUID()])await assert.rejects(as(u,rpc,args),denied);
      for(const [u,id] of [[a,other],[a,null],[c,room],[d,room]]){
        await assert.rejects(read(u,id),denied);
        await assert.rejects(play(u,start,'aqua',id),denied);
      }
      const event=start.event;
      for(const params of [
        [null,null,null,null],['claim',null,null,null],['read',event,0,'ward'],
        ['move',null,0,'ward'],['move',event,null,'ward'],['move',event,0,null],
        ['move',event,0,'fire'],['move',event,-1,'aqua'],['move',event,55,'aqua'],
        ['move','2027-02-30',0,'ward'],['move','not a date',0,'ward']
      ])await assert.rejects(as(a,rpc,[a,room,...params]),invalid);
      await noEvents();
    });

    await t.test('the event opens Friday at midnight UTC and closes Monday across local calendars',async()=>{
      for(const [time,event,open] of [
        ['2026-12-31T23:59:59Z','2026-12-25',false],
        ['2027-01-01T00:00:00Z','2027-01-01',true],
        ['2027-01-03T23:59:59Z','2027-01-01',true],
        ['2027-01-04T00:00:00Z','2027-01-01',false]
      ]){
        now=time;
        for(const u of [a,b]){
          const state=await read(u);
          const stamp=Date.parse(event+'T00:00:00Z');
          assert.deepEqual([state.event,state.open,state.locked],[event,open,false]);
          assert.deepEqual([state.startsAt,state.endsAt,state.nextAt,state.now].map(Date.parse),
            [stamp,stamp+72*3600000,stamp+168*3600000,Date.parse(now)]);
          assert.equal(state.participants,0);
          assert.deepEqual(state.me,untouched);
          assert.deepEqual(state.members,[]);
          assert.deepEqual(state.history,[]);
          idle(state);
          if(!open)idle(await play(u,state,'aqua'));
        }
      }
      now='2027-01-01T00:00:00Z';
      const state=await read();
      assert.deepEqual([state.hp,state.maxHp,state.phase,state.weak],[113334,113334,1,'aqua']);
      assert.equal((await read(c,other)).maxHp,81667);
      assert.deepEqual(await as(a,"select public.scanborn_club_raid($1,$2,'read') result",[a,room]),state);
      idle(await play(a,state,'surge'));
      idle(await play(a,{...state,me:{step:1}},'aqua'));
      idle(await play(a,{...state,event:'2026-12-25'},'aqua'));
      await noEvents();
    });

    await t.test('simultaneous first moves share one boss, repeated steps cannot replay a hit or buff',async()=>{
      const turns=await Promise.all([play(a,start,'aqua'),play(b,start,'earth')]);
      assert.deepEqual(turns.map(s=>[s.applied,s.hit,s.taken]),[[true,3800,16],[true,2200,16]]);
      const first=await read();
      assert.equal(first.hp,first.maxHp-6000);
      assert.equal(first.participants,2);
      assert.deepEqual(first.me,{...untouched,step:1,turn:2,damage:3800,health:84,charge:1});
      assert.equal((await read(c,other)).participants,0);
      const replay=await play(a,start,'aqua');
      assert.deepEqual(replay,first);
      const race=await Promise.all([play(a,first,'ward'),play(a,first,'ward')]);
      assert.equal(race.filter(s=>s.applied).length,1);
      for(const s of race)assert.deepEqual([s.hit,s.taken,s.me.step,s.me.health,s.me.charge,s.me.support,s.ward],[0,0,2,84,2,1,3]);
      const second=await play(b,await read(b),'rally');
      assert.deepEqual([second.me.health,second.me.charge,second.ward,second.rally],[84,2,3,3]);
      const surge=await play(a,await read(),'surge');
      assert.deepEqual([surge.hit,surge.taken,surge.me.charge,surge.ward,surge.rally],[8000,0,0,2,2]);
      const next=await play(b,await read(b),'surge');
      assert.deepEqual([next.hit,next.taken,next.ward,next.rally,next.hp],[8000,0,1,1,first.maxHp-22000]);
      assert.deepEqual(next.members.map(m=>[m.name,m.you,m.damage,m.support,m.step,m.lastMove]),
        [['Sora',true,10200,1,3,'surge'],['Vale',false,11800,1,3,'surge']]);
      assert.equal(next.members[0].id,friend);
      for(const secret of [a,b,c,d,inviteCode,otherInvite,'scanborn.invalid','monsterInventory'])
        assert.ok(!JSON.stringify(next).includes(secret));
    });

    await t.test('mutes and revoked accounts disappear without resetting the boss',async()=>{
      const original=await read();
      await hub(a,'mute',{club:room,id:friend});
      for(const u of [a,b]){
        const s=await read(u);
        assert.deepEqual(s.members.map(m=>m.you),[true]);
        assert.equal(s.hp,original.hp);
      }
      await hub(a,'unmute',{club:room,id:friend});
      for(const edit of ['deleted_at=now()','is_anonymous=true','email_confirmed_at=null',"banned_until=now()+interval '1 day'"]){
        await sql('update auth.users set '+edit+' where id=$1',[b]);
        await assert.rejects(read(b),denied);
        await assert.rejects(play(b,original,'ward'),denied);
        assert.deepEqual((await read()).members.map(m=>m.you),[true]);
        await sql('update auth.users set deleted_at=null,is_anonymous=false,email_confirmed_at=now(),banned_until=null where id=$1',[b]);
      }
      assert.deepEqual(await read(),original);
    });

    await t.test('a member cannot switch clubs to replenish attempts or move contributions',async()=>{
      const old=await read(b);
      await club(b,'leave');
      await assert.rejects(read(b),denied);
      const remaining=await read();
      assert.deepEqual([remaining.hp,remaining.maxHp,remaining.participants,remaining.members.length],[old.hp,old.maxHp,2,1]);
      await club(b,'join',otherInvite,'Sora');
      const moved=await read(b,other);
      assert.equal(moved.locked,true);
      assert.deepEqual(moved.me,untouched);
      assert.deepEqual(moved.history,[]);
      assert.deepEqual(moved.members,[]);
      idle(await play(b,moved,'aqua',other));
      await club(b,'leave');
      await club(b,'join',inviteCode,'Sora');
      const rejoined=await read(b);
      assert.equal(rejoined.locked,false);
      assert.deepEqual(rejoined.me,old.me);
      assert.equal(rejoined.hp,old.hp);
      assert.notEqual(rejoined.members.find(m=>m.you).id,friend);
    });

    let win;
    await t.test('two members beat all three phases through real turns, including a concurrent finishing blow',async()=>{
      now='2027-01-03T23:59:59Z';
      const phases=new Set();
      let knockouts=0;
      for(let i=0;i<50;i++){
        const u=i%2?b:a;
        const prior=await read(u);
        const {me,weak,hp,maxHp}=prior;
        const phase=hp*3>maxHp*2?1:hp*3>maxHp?2:3;
        assert.deepEqual([prior.phase,weak],[phase,['aqua','earth','frost'][phase-1]]);
        phases.add(weak);
        if(hp<=3800){
          const [left,right]=await Promise.all([read(),read(b)]);
          const finish=await Promise.all([play(a,left,weak),play(b,right,weak)]);
          assert.equal(finish.filter(s=>s.applied).length,1);
          assert.equal(finish[0].hit+finish[1].hit,hp);
          assert.ok(finish.every(s=>s.hp===0&&s.taken===0));
          break;
        }
        // Save the final hit for a simultaneous strike from both members.
        const burst=me.charge===2&&hp>6500;
        const next=await play(u,prior,burst?'surge':weak);
        const hit=Math.min(hp,(burst?6500:3800)+(prior.rally?1500:0));
        const taken=prior.ward||hit===hp?0:Math.min(me.health,(12+phase*4)*(me.turn%3?1:2));
        assert.deepEqual([next.applied,next.hit,next.taken,next.hp],[true,hit,taken,hp-hit]);
        assert.equal(next.me.damage,me.damage+hit);
        assert.equal(next.me.step,me.step+1);
        if(taken===me.health)knockouts++;
        if(me.turn===6||taken===me.health){
          assert.deepEqual([next.me.attempt,next.me.turn,next.me.health,next.me.charge],[me.attempt+1,1,100,0]);
        }else{
          assert.deepEqual([next.me.attempt,next.me.turn,next.me.health,next.me.charge],
            [me.attempt,me.turn+1,me.health-taken,burst?0:Math.min(2,me.charge+1)]);
        }
      }
      assert.equal(phases.size,3);
      assert.ok(knockouts>0);
      win=await read();
      assert.equal(win.hp,0);
      assert.equal(win.members.reduce((s,m)=>s+m.damage,0),win.maxHp);
      assert.deepEqual(await play(a,win,'rally'),win);
      assert.deepEqual((await hub(a)).progress,before.progress);
      assert.equal((await sql('select * from hunter_clubs.boss_attempts')).rowCount,0);
      now='2027-01-04T00:00:00Z';
      const closed=await read();
      assert.equal(closed.open,false);
      assert.equal(closed.hp,0);
      assert.deepEqual(closed.me,win.me);
      assert.deepEqual(closed.history,[]);
    });

    await t.test('rollover records the win, expires old requests, caps shared support and carries it between sessions',async()=>{
      now='2027-01-08T00:00:00Z';
      const fresh=await read();
      const {damage,support,step}=win.me;
      assert.deepEqual(fresh.history,[{event:win.event,won:true,damage,support,step}]);
      assert.deepEqual(medals(fresh.history[0]),['First signal','Vanguard','Flamebreaker']);
      assert.deepEqual(fresh.me,untouched);
      assert.equal(fresh.event,'2027-01-08');
      assert.deepEqual([fresh.hp,fresh.rally,fresh.ward,fresh.participants],[fresh.maxHp,0,0,0]);
      assert.deepEqual(await play(a,start,'ward'),fresh);
      let s=fresh;
      for(const kind of ['ward','rally']){
        for(const n of [3,6]){
          s=await play(a,s,kind);
          assert.deepEqual([s.applied,s.taken,s[kind],s.me.health],[true,0,n,100]);
        }
        const otherPlayer=await read(b);
        assert.deepEqual(await play(b,otherPlayer,kind),otherPlayer);
        assert.equal(otherPlayer.participants,1);
      }
      assert.deepEqual([s.me.step,s.me.damage,s.me.support,s.me.charge],[4,0,4,2]);
      now='2027-01-10T23:59:59Z';
      const hit=await play(b,await read(b),'aqua');
      assert.deepEqual([hit.hit,hit.taken,hit.ward,hit.rally],[5300,0,5,5]);
      const refill=await play(a,s,'ward');
      assert.deepEqual([refill.ward,refill.rally,refill.me.support],[6,5,5]);
      const assist=await play(a,refill,'rally');
      assert.deepEqual([assist.ward,assist.rally,assist.me.support,assist.me.attempt],[6,6,6,2]);
      now='2027-01-11T00:00:00Z';
      const paused=await read();
      assert.equal(paused.open,false);
      assert.deepEqual(await play(a,assist,'aqua'),paused);
      assert.equal(paused.hp,hit.hp);
    });

    await t.test('a full club shares one million HP with no lost updates and nine attempts per member',async()=>{
      now='2027-01-15T00:00:00Z';
      const extras=await accounts(29);
      await sql("insert into hunter_clubs.members(hunter_id,club_id,display_name) select id,$2,'Scout '||n from unnest($1::uuid[]) with ordinality s(id,n)",[extras,other]);
      await assert.rejects(club(d,'join',otherInvite,'Seeker'),invalid);
      const base=await read(c,other);
      assert.equal(base.maxHp,1000000);
      const all=await Promise.all([c,...extras].map(user=>play(user,base,'aqua',other)));
      assert.ok(all.every(s=>s.applied&&s.hit===3800));
      let s=await read(c,other);
      assert.deepEqual([s.participants,s.members.length,s.hp],[30,30,1000000-30*3800]);
      assert.equal(new Set(s.members.map(m=>m.id)).size,30);
      assert.equal(s.members.find(m=>m.you).name,'Seeker');
      for(const secret of [c,...extras,'Digits 123456'])assert.ok(!JSON.stringify(s).includes(secret));
      // Phase one survives 54 ordinary strikes. The sixth turn of each
      // attempt also checks that retaliation never reports negative HP.
      for(let i=2;i<=54;i++){
        s=await play(c,s,'frost',other);
        assert.deepEqual([s.applied,s.me.attempt,s.me.step,s.me.turn],[true,1+Math.floor(i/6),i,1+i%6]);
      }
      assert.equal(s.me.health,0);
      assert.equal(s.me.damage,3800+53*2200);
      const exhausted=await read(c,other);
      assert.deepEqual(await play(c,exhausted,'frost',other),exhausted);
      assert.equal((await read(extras[0],other)).me.step,1);
      assert.equal((await read()).participants,0);
    });

    await t.test('honours include support-only events, skip idle weekends and keep six personal results',async()=>{
      const history=(await read()).history;
      assert.equal(history.length,2);
      assert.deepEqual(history[0],{event:'2027-01-08',won:false,damage:0,support:6,step:6});
      assert.deepEqual(medals(history[0]),['First signal','Lifeline']);
      assert.deepEqual((await read(b)).history[0],{event:'2027-01-08',won:false,damage:5300,support:0,step:1});
      const prior=[];
      for(let i=3;i<=10;i++){
        now=new Date(Date.UTC(2027,0,1+7*i)).toISOString();
        const fresh=await read();
        assert.deepEqual(fresh.me,untouched);
        if(i>3)assert.deepEqual(fresh.history[0],prior[0]);
        if(i===10){
          assert.deepEqual(fresh.history,prior.slice(0,6));
          assert.equal((await read(b)).history.length,2);
          assert.equal((await read(c,other)).history.length,1);
          break;
        }
        await play(a,fresh,'ward');
        prior.unshift({event:fresh.event,won:false,damage:0,support:1,step:1});
      }
    });

    await t.test('staged blocks and family checks apply to active raids before any changes can be recorded',async()=>{
      const first=await play(a,await read(),'aqua');
      const peer=await play(b,await read(b),'ward');
      await patch('shared_name_safety');
      await patch('player_blocking');
      await sql("insert into scanborn_safety.player_blocks(blocker,blocked,context_id,mode,channel,battle_time) values($1,$2,$3,'casual','friend',now())",[b,a,randomUUID()]);
      await assert.rejects(read(a),denied);
      await assert.rejects(play(b,peer,'aqua'),denied);
      await patch('family_arena_access');
      await patch('club_gift_safety');
      await assert.rejects(read(b),denied);
      await assert.rejects(play(a,first,'ward'),denied);
      await sql('delete from scanborn_safety.player_blocks where blocker=$1',[b]);
      assert.equal((await read()).participants,2);
      await sql("insert into scanborn_family.arena_reviews(user_id,allow_online,expires_at) select id,true,now()+interval '1 day' from unnest($1::uuid[]) id",[[a,b]]);
      await sql('update scanborn_family.rollout set enforced=true');
      await assert.rejects(read(a),denied);
      await sql("insert into scanborn_family.known_pairs(a,b,expires_at) values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),now()+interval '2 hours')",[a,b]);
      assert.deepEqual((await read()).me,first.me);
      assert.deepEqual((await read(b)).me,peer.me);
      await sql("update scanborn_family.arena_reviews set reviewed_at=now()-interval '1 hour',expires_at=now()-interval '1 minute' where user_id=$1",[b]);
      await assert.rejects(read(a),denied);
      await assert.rejects(play(b,peer,'rally'),denied);
    });
    assert.deepEqual(await snapshot(),saved);
  }finally{
    try{await db.end()}finally{try{await pg.stop()}finally{await rm(folder,{recursive:true,force:true})}}
  }
});
