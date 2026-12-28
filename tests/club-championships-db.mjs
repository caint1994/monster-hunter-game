import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {withCup,collection} from './cup-fixture.mjs';
import {validWar} from '../club-war.mjs';

// Exercise the same public RPC and PostgreSQL roles used by the game. The
// synthetic clock is supplied by withCup, including its two client time zones.
const migration=new URL('../supabase/migrations/20261228003000_club_championships.sql',import.meta.url);
const rpc='select public.scanborn_club_war($1,$2,$3,$4) result';
const denied={code:'42501'},invalid={code:'22023'};
const day=(n)=>new Date(Date.UTC(2026,11,28+n)).toISOString().slice(0,10);
const week=day(0),midnight=n=>day(n)+'T00:00:00Z';
const strong=['lava','prism','frost'],guard=['moss'];
const mine=s=>s.members.find(m=>m.you);
const target=s=>s.targets.find(t=>t.team[0].name==='Mossback');
const score=s=>s.ladder.find(row=>row.you);

test('Club championships on isolated PostgreSQL',{timeout:120000},async t=>withCup(async env=>{
  const {as,a,b,room,club,hub,accounts,at,save,sql,inviteCode,patch}=env;
  await sql(await readFile(migration,'utf8'));
  const [c,d,e,f,g,guest]=await accounts(6);
  const {inviteCode:otherCode}=await club(c,'create','Moon Hall','Rowan');
  await club(d,'join',otherCode,'Mira');
  await club(e,'join',otherCode,'Juniper');
  const {inviteCode:thirdCode}=await club(f,'create','Pine Vale','Ren');
  await club(g,'join',inviteCode,'Jay');
  const other=(await hub(c)).club.id,third=(await hub(f)).club.id;
  const homeOf=u=>[c,d,e].includes(u)?other:u===f?third:room;
  const vale=(await hub(a)).members.find(p=>p.you).id;
  const privateIds=(await sql('select id from hunter_clubs.hub_profiles')).rows.map(p=>p.id);
  const hidden=[a,b,c,d,e,f,g,guest,room,other,third,inviteCode,otherCode,thirdCode,...privateIds,
    '@scanborn.invalid','not-for-sharing','secret-gear','"barcode"','"gear"','"claims"',
    'monsterInventory','monsterDiscoveryExpansion','"stats"','"user_id"'];
  const privateView=(s,...extra)=>{
    const data=JSON.stringify(s);
    for(const key of [...hidden,...extra])assert.ok(!data.includes(key),'Private information in championship response');
  };
  const war=async (u,action='read',arg={},id=homeOf(u))=>{
    const s=await as(u,rpc,[u,id,action,arg]);
    assert.ok(validWar(s),'Server output must be accepted by the War Room');
    privateView(s);
    if(action!=='roster')assert.deepEqual(s.roster,[]);
    return s;
  };
  const enter=(u,week,ids=guard)=>war(u,'enter',{week,ids});
  const start=(u,s,slot=s.used+1,opponent=target(s)?.id)=>war(u,'attack',{week:s.week,day:s.day,opponent,slot});
  const move=(u,{week,match:m},move)=>war(u,'move',{week,id:m.id,seq:m.eventSeq,move});
  const saved=async()=> (await sql('select * from public.player_saves order by user_id')).rows;
  async function finish(u,s){
    for(let i=0;i<68&&s.match?.phase==='active';i++){
      const m=s.match;
      assert.ok(!m.actions.some(x=>x.group==='items'));
      const options=m.actions.filter(x=>x.available);
      const action=options.find(x=>x.replacement)||options.find(x=>x.id==='physical')||options.find(x=>x.id==='jab');
      assert.ok(action,'Expected an attack or replacement');
      s=await move(u,s,action.id);
      assert.equal(s.applied,true);
      assert.equal(s.match.id,m.id);
      assert.ok(s.match.eventSeq>m.eventSeq);
    }
    assert.equal(s.match.phase,'done');
    assert.equal(s.match.result,'Victory');
    return s;
  }

  await t.test('only the authenticated RPC can reach the private tables and helpers',async()=>{
    for(const role of ['anon','service_role','authenticated']){
      const tables=await sql(`select relname,relrowsecurity,
        has_table_privilege($1,oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') permitted from pg_class
        where relnamespace='hunter_clubs'::regnamespace and relkind='r' and relname like 'war%'`,[role]);
      assert.ok(tables.rowCount>0&&tables.rows.every(t=>t.relrowsecurity&&!t.permitted));
      const access=await sql(`select proname from pg_proc where pronamespace='hunter_clubs'::regnamespace
        and proname like 'war%' and has_function_privilege($1,oid,'EXECUTE')`,[role]);
      assert.deepEqual(access.rows.map(r=>r.proname),role==='authenticated'?['war']:[]);
      if(role!=='authenticated')await assert.rejects(as(a,rpc,[a,room,'read',{}],role),denied);
    }
    assert.equal((await sql(`select prosecdef from pg_proc where oid=
      'public.scanborn_club_war(uuid,uuid,text,jsonb)'::regprocedure`)).rows[0].prosecdef,false);
  });

  await t.test('verified membership, exact payloads and squad ownership are required',async()=>{
    for(const u of [null,b,c,guest,randomUUID()])await assert.rejects(as(u,rpc,[a,room,'read',{}]),denied);
    for(const [u,id] of [[a,null],[a,other],[c,room],[guest,room]]){
      await assert.rejects(war(u,'read',{},id),denied);
      await assert.rejects(war(u,'enter',{week,ids:strong},id),denied);
    }
    for(const [action,arg] of [
      ['claim',{}],['read',{winner:true}],['roster',{user:b}],['enter',{week,ids:strong,stars:3}],
      ['attack',{week,day:day(2),slot:4,opponent:randomUUID()}],
      ['attack',{week,day:day(2),slot:1,opponent:randomUUID(),result:'Victory'}],
      ['move',{week,id:randomUUID(),seq:-1,move:'physical'}]
    ])await assert.rejects(war(a,action,arg),invalid);
    for(const ids of [null,[],[17],[''],['ember','ember'],[...strong,'moss'],['not-owned'],[{name:'Oaklord'}]])
      await assert.rejects(enter(a,week,ids),invalid);
    await save(c,[{...collection[0],reserved:true},collection[1],{...collection[2],donated:true},
      {...collection[5],barcode:'only-on-this-account'}],{expedition:{barcode:'tide'}});
    assert.deepEqual((await war(c,'roster')).roster.map(m=>m.id),['only-on-this-account']);
    await assert.rejects(enter(a,week,['only-on-this-account']),invalid);
    for(const id of ['ember','tide','moss'])await assert.rejects(enter(c,week,[id]),invalid);
    assert.deepEqual((await war(a)).members,[]);
  });

  await t.test('registration is UTC, opt-in and immutable under simultaneous submissions',async()=>{
    for(const u of [c,d,e,f,g])await save(u);
    await save(a,collection,{equipped:{lava:'secret-gear'},claims:{'secret-gear':{kind:'equipment',gear:'amplifier',tier:4}}});
    at(midnight(0));
    for(const u of [a,c]){
      const s=await war(u);
      assert.deepEqual([s.status,s.week,s.day,s.season,s.weekNo,s.home.division],['signup',week,week,1,1,'Bronze']);
      assert.deepEqual([s.drawAt,s.endsAt,s.seasonEnd].map(Date.parse),[2,7,28].map(n=>Date.parse(midnight(n))));
      assert.equal(s.away,null);
      assert.deepEqual(s.targets,[]);
    }
    assert.equal((await enter(a,day(7))).applied,false);
    const race=await Promise.all([enter(a,week,strong),enter(a,week,strong)]);
    assert.equal(race.filter(s=>s.applied).length,1);
    assert.equal((await enter(a,week)).applied,false);
    await save(a,[collection[1]]);
    const team=mine(await war(a)).team;
    assert.deepEqual(team.map(m=>m.name),['Lavathan','Prismwing','Frosthorn']);
    assert.ok(team.every(m=>m.level===50));
    await save(a);
    at('2026-12-29T23:59:59Z');
    for(const u of [b,c,d,e])assert.equal((await enter(u,week,u===c?strong:guard)).applied,true);
    const s=await war(a);
    assert.equal(s.status,'signup');
    assert.equal(s.members.length,2);
    privateView(s,'Moon Hall','Rowan','Mira','Juniper','"lava"','"moss"');
    await hub(b,'mute',{club:room,id:vale});
    privateView(await war(a),'Sora');
    privateView(await war(b),'Vale');
    await hub(b,'unmute',{club:room,id:vale});
    assert.equal((await war(a)).members.length,2);
  });

  await save(guest);
  const baseline=await saved();
  const progress=(await hub(a)).progress;
  let home,rival,old;
  await t.test('the simultaneous draw creates a symmetric match, with opaque targets and no spectator attacks',async()=>{
    at(midnight(2));
    [home,rival]=await Promise.all([war(a),war(c)]);
    for(const [s,n,m] of [[home,2,3],[rival,3,2]]){
      assert.deepEqual([s.status,s.home.size,s.away.size,s.targets.length,s.used],['active',n,m,m,0]);
      assert.equal(new Set(s.targets.map(p=>p.id)).size,m);
      assert.ok(s.targets.every(p=>/^Squad \d+$/.test(p.name)&&p.team.every(x=>x.level===50)));
      assert.deepEqual(s.members.map(p=>p.stars),Array(n).fill(0));
    }
    privateView(home,'Moon Hall','Rowan','Mira','Juniper','"moss"');
    privateView(rival,'Starfall Seekers','Vale','Sora','"lava"');
    assert.equal((await war(f)).status,'inactive');
    assert.equal((await enter(g,week)).applied,false);
    await assert.rejects(start(g,home),denied);
    await assert.rejects(start(a,home,1,randomUUID()),denied);
    await assert.rejects(start(a,home,1,target(rival).id),denied);
    assert.equal((await war(a)).used,0);
  });

  await t.test('an attack spends a single slot and only its owner can move or resume it',async()=>{
    const race=await Promise.all([start(a,home),start(a,home)]);
    assert.equal(race.filter(s=>s.applied).length,1);
    const s=await war(a);
    old=s;
    assert.equal(s.used,1);
    assert.deepEqual(s.match,race.find(r=>r.applied).match);
    assert.deepEqual([s.match.clubCup,s.match.clubWar,s.match.ranked,s.match.opponent],[true,true,false,target(s).name]);
    assert.ok([...s.match.team,...s.match.enemyTeam].every(m=>m.level===50));
    assert.equal((await war(c)).match,null);
    assert.equal((await env.cup(a)).match,null);
    assert.equal((await start(a,s)).applied,false);
    assert.equal((await move(b,s,'physical')).applied,false);
    for(const illegal of ['Item:battery','Switch:5','Overload:reboot'])await assert.rejects(move(a,s,illegal),invalid);
    assert.deepEqual((await war(a)).match,s.match);
    const turns=await Promise.all([move(a,s,'physical'),move(a,s,'physical')]);
    assert.equal(turns.filter(m=>m.applied).length,1);
    const won=await finish(a,turns.find(m=>m.applied));
    assert.deepEqual([won.used,won.home.stars,mine(won).stars,mine(won).wins,mine(won).attacks],[1,3,3,1,1]);
    assert.equal(won.members[0].you,true);
    const seen=await war(b);
    assert.equal(seen.match,null);
    assert.equal(seen.targets.find(p=>p.id===target(s).id).wins,1);
    assert.equal(seen.home.stars,3);
    assert.equal((await war(c)).away.stars,3);
    assert.equal((await move(a,s,'physical')).applied,false);
    assert.equal((await start(a,home)).applied,false);
    assert.equal((await war(a)).used,1);
  });

  await t.test('three attempts per day include concessions and paused games, then reset exactly at UTC midnight',async()=>{
    const second=await start(a,await war(a));
    const conceded=await move(a,second,'concede');
    assert.deepEqual([conceded.used,conceded.match.result,conceded.home.stars],[2,'Defeat',3]);
    const third=await start(a,conceded);
    assert.equal(third.used,3);
    assert.equal((await move(a,third,'concede')).used,3);
    assert.equal((await start(a,home,3)).applied,false);
    assert.equal((await war(b)).used,0);
    const paused=await start(b,await war(b));
    at('2026-12-30T23:59:59Z');
    assert.equal((await war(b)).match.id,paused.match.id);
    at(midnight(3));
    const fresh=await move(b,paused,'physical');
    assert.deepEqual([fresh.applied,fresh.match,fresh.used,fresh.day],[false,null,0,day(3)]);
    assert.equal((await start(a,home)).applied,false);
    const again=await start(a,await war(a));
    assert.equal(again.used,1);
    await move(a,again,'concede');
    const won=await finish(c,await start(c,await war(c)));
    assert.deepEqual([won.home.stars,won.away.stars],[3,3]);
    assert.deepEqual(await saved(),baseline);
  });

  await t.test('weekly settlement normalises by locked squad count, clears snapshots and cannot pay twice',async()=>{
    // 3/2 beats 3/3, even if a losing member leaves just before settlement.
    await club(e,'leave');
    await assert.rejects(war(e),denied);
    at(midnight(7));
    const [s,r,stale]=await Promise.all([war(a),war(c),move(a,old,'physical')]);
    assert.deepEqual([s.weekNo,s.status,s.home.stars,s.used,s.match,s.members.length],[2,'signup',0,0,null,0]);
    assert.deepEqual([s.history[0].result,s.history[0].size,s.history[0].rivals,r.history[0].result],
      ['Victory',2,3,'Defeat']);
    assert.deepEqual([score(s).rank,score(s).wins,score(s).points,score(r).losses,score(r).points],[1,1,3,1,0]);
    assert.equal(stale.applied,false);
    assert.deepEqual(stale.history,s.history);
    assert.equal((await start(a,home)).applied,false);
    assert.equal((await enter(a,week)).applied,false);
    for(const name of ['war_entries','war_attacks'])
      assert.equal((await sql('select 1 from hunter_clubs.'+name)).rowCount,0);
  });

  await t.test('a club transfer cannot create a second registration, and an odd draw gives no free points',async()=>{
    const w=day(7);
    for(const u of [a,c,f,g])assert.equal((await enter(u,w)).applied,true);
    await club(g,'leave');
    await club(g,'join',otherCode,'Jay');
    await assert.rejects(war(g),denied);
    assert.equal((await war(g,'read',{},other)).locked,true);
    assert.equal((await war(g,'enter',{week:w,ids:strong},other)).applied,false);
    await club(g,'leave');
    await club(g,'join',inviteCode,'Jay');
    assert.equal((await war(g)).locked,true);
    assert.equal((await enter(g,w)).applied,false);
    at(midnight(9));
    const users=[a,c,f];
    const pool=await Promise.all(users.map(u=>war(u)));
    assert.deepEqual(pool.map(s=>s.status).sort(),['active','active','bye']);
    for(const s of pool){
      assert.equal(s.home.size,1);
      assert.equal(s.targets.length,s.status==='bye'?0:1);
    }
    at(midnight(14));
    for(const [i,u] of users.entries()){
      const s=await war(u);
      assert.equal(s.history[0].result,pool[i].status==='bye'?'Bye':'Idle');
      assert.equal(s.home.points,u===a?3:0);
      assert.equal(score(s).draws,0);
      assert.deepEqual(s.trophies,[]);
    }
  });

  await t.test('a fresh target ID is required each week and a second win earns promotion eligibility',async()=>{
    const w=day(14);
    await enter(a,w,strong);
    await enter(c,w);
    at(midnight(16));
    const s=await war(a);
    assert.equal(s.status,'active');
    await assert.rejects(start(a,s,1,target(home).id),denied);
    assert.equal((await war(a)).used,0);
    await finish(a,await start(a,s));
    at(midnight(21));
    const next=await war(a);
    assert.deepEqual([next.weekNo,next.home.points,score(next).wins,next.trophies.length],[4,6,2,0]);
  });

  await t.test('a scored draw awards one point each and concurrent rollover crowns a single winner',async()=>{
    const w=day(21);
    for(const u of [a,b,c,d])await enter(u,w,u===a||u===c?strong:guard);
    at(midnight(23));
    await Promise.all([a,c].map(async u=>finish(u,await start(u,await war(u)))));
    const s=await war(a);
    assert.deepEqual([s.home.stars,s.away.stars,s.home.size,s.away.size],[3,3,2,2]);
    at(midnight(28));
    const [first,second,otherSide]=await Promise.all([war(a),war(b),war(c)]);
    assert.deepEqual([first.weekNo,first.season,first.home.points,first.home.division],[1,2,0,'Silver']);
    assert.equal(first.history[0].result,'Draw');
    assert.deepEqual(first.trophies.map(t=>[t.season,t.you,t.division]),[[1,true,'Bronze']]);
    assert.deepEqual(second.trophies,first.trophies);
    assert.deepEqual(otherSide.trophies.map(t=>[t.season,t.you]),[[1,false]]);
    const last=await sql(`select points,draws,champion from hunter_clubs.war_seasons
      where season=1 and club_id=any($1::uuid[]) order by points desc`,[[room,other]]);
    assert.deepEqual(last.rows,[{points:7,draws:1,champion:true},{points:1,draws:1,champion:false}]);
    assert.equal((await hub(a)).club.warChampion,true);
    assert.deepEqual((await env.cup(a)).trophies,[]);
    assert.deepEqual((await hub(a)).progress,progress);
    assert.deepEqual(await saved(),baseline);
    for(const table of ['private.seeker_token_ledger','private.ascension_shards','seeker_arena.squad_players',
      'seeker_arena.founders_players','seeker_arena.founders_results','seeker_arena.squad_rooms',
      'seeker_arena.ai_records','hunter_clubs.boss_attempts'])
      assert.equal((await sql('select 1 from '+table)).rowCount,0,table);
  });

  await t.test('skipped weeks settle once, relegation stops at Bronze and old trophies persist',async()=>{
    const w=day(28);
    await enter(a,w);
    await enter(c,w,strong);
    at(midnight(30));
    await finish(c,await start(c,await war(c)));
    at(midnight(56));
    const s=await war(a);
    assert.deepEqual([s.season,s.home.division,s.home.points,s.history[0].result],[3,'Bronze',0,'Defeat']);
    assert.deepEqual(s.trophies.map(t=>[t.season,t.you]),[[2,false],[1,true]]);
    assert.equal((await hub(a)).club.warChampion,true);
    assert.equal((await hub(c)).club.warChampion,true);
    assert.equal((await war(c)).home.division,'Bronze');
    await enter(a,day(56));
    await enter(c,day(56));
    at(midnight(58));
    await war(a);
    at(midnight(84));
    const idle=await war(a);
    assert.equal(idle.home.division,'Bronze');
    assert.deepEqual(idle.trophies,s.trophies);
  });

  await t.test('leaving before the draw removes the defence and a rejoin cannot restore the old entry',async()=>{
    at(midnight(84));
    const w=day(84);
    await enter(a,w);
    assert.equal((await enter(c,w)).home.size,1);
    await club(c,'leave');
    for(const request of [()=>war(c),()=>war(c,'roster'),()=>enter(c,w,strong)])
      await assert.rejects(request(),denied);
    const empty=await war(d);
    assert.deepEqual([empty.home.size,empty.members.length],[0,0]);
    await club(c,'join',otherCode,'Rowan');
    const retry=await enter(c,w,strong);
    assert.deepEqual([retry.applied,retry.locked,retry.home.size,retry.members.length],[false,true,0,0]);
    at(midnight(86));
    assert.equal((await war(d)).status,'inactive');
    const unpaired=await war(a);
    assert.deepEqual([unpaired.status,unpaired.targets.length,unpaired.away],['bye',0,null]);
  });

  await t.test('departing mid-war revokes both sides of a paused fight but preserves the frozen score',async()=>{
    at(midnight(91));
    const w=day(91);
    assert.equal((await enter(c,w)).applied,true);
    await enter(a,w,strong);
    at(midnight(93));
    const won=await finish(a,await start(a,await war(a)));
    const paused=await start(a,won);
    const rivals=await war(c);
    const counter=await start(c,rivals,1,rivals.targets[0].id);
    await club(c,'leave');
    await assert.rejects(move(c,counter,'physical'),denied);
    await assert.rejects(move(a,paused,'physical'),denied);
    const now=await war(a);
    assert.deepEqual([now.status,now.away.size,now.home.stars,now.used],['active',1,3,2]);
    assert.deepEqual([now.match,now.targets],[null,[]]);
    privateView(now,target(won).id,'Mossback');
    await club(c,'join',otherCode,'Rowan');
    const back=await war(c);
    assert.deepEqual([back.locked,back.match,back.members.length],[true,null,0]);
    await assert.rejects(start(c,rivals,1,rivals.targets[0].id),denied);
    assert.equal((await move(c,counter,'physical')).applied,false);
    await assert.rejects(start(a,won,3),denied);
    at(midnight(98));
    const result=await war(a);
    assert.deepEqual([result.history[0].result,result.history[0].rivals,result.home.points],['Victory',1,3]);
  });

  await t.test('removing an entire rival club clears the battle board and gives no free win',async()=>{
    await club(e,'create','Rose Bay','Juniper');
    const side=(await hub(e)).club.id;
    const w=day(98);
    await enter(a,w,strong);
    await war(e,'enter',{week:w,ids:guard},side);
    at(midnight(100));
    const board=await war(a);
    const paused=await start(a,board);
    // Normal leave retains a club row. Also simulate removal of that row
    // in the disposable database while an opponent has an open attack.
    await club(e,'leave');
    await sql('delete from hunter_clubs.clubs where id=$1',[side]);
    const state=await move(a,paused,'physical');
    assert.deepEqual([state.status,state.away,state.targets,state.match,state.applied],['bye',null,[],null,false]);
    privateView(state,target(board).id,'Rose Bay','Juniper','Mossback');
    await assert.rejects(start(a,board,2),denied);
    at(midnight(105));
    const next=await war(a);
    assert.deepEqual([next.history[0].result,next.home.points,next.home.stars],['Bye',3,0]);
    assert.deepEqual(await saved(),baseline);
  });

  await t.test('matchmaking favours similar active sizes, avoids recent repeats and rotates byes',async()=>{
    await club(guest,'create','Azure Isle','Jade');
    const fourth=(await hub(guest)).club.id;
    const enrol=async (users,offset)=>{
      at(midnight(offset));
      for(const u of users){
        const ok=await war(u,'enter',{week:day(offset),ids:guard},u===guest?fourth:homeOf(u));
        assert.equal(ok.applied,true);
      }
      at(midnight(offset+2));
    };
    await enrol([a,b,c,d,f,guest],140);
    const first=await war(a);
    assert.equal(first.away.size,2);
    assert.equal((await war(f)).away.size,1);
    await enrol([a,c,f,guest],147);
    assert.notEqual((await war(a)).away.name,first.away.name);
    const odd=[a,c,f];
    const bye=async offset=>{
      await enrol(odd,offset);
      const pool=await Promise.all(odd.map(u=>war(u)));
      assert.equal(pool.filter(s=>s.status==='bye').length,1);
      return pool.findIndex(s=>s.status==='bye');
    };
    assert.notEqual(await bye(154),await bye(161));
  });

  await t.test('current mutes, blocks, membership and family rules apply even to paused attacks',async()=>{
    at(midnight(168));
    const w=day(168);
    await enter(a,w,strong);
    await enter(c,w);
    at(midnight(170));
    const s=await war(a);
    let paused=await start(a,s);
    const hiddenTarget=async()=>{
      if(paused)await assert.rejects(move(a,paused,'physical'),denied);
      const active=await war(a);
      assert.deepEqual(active.targets,[]);
      assert.equal(active.match,null);
      if(paused)assert.equal(active.used,paused.used);
      privateView(active,target(s).id,'Mossback');
      if(paused)assert.equal((await move(a,paused,'physical')).applied,false);
      paused=null;
    };
    await sql('insert into hunter_clubs.hub_mutes(listener,speaker) values($1,$2)',[c,a]);
    await hiddenTarget();
    await sql('delete from hunter_clubs.hub_mutes where listener=$1',[c]);
    for(const field of ['is_anonymous=true','deleted_at=now()','email_confirmed_at=null',"banned_until=now()+interval '1 hour'"]){
      await sql('update auth.users set '+field+' where id=$1',[c]);
      await assert.rejects(war(c),denied);
      await hiddenTarget();
      await sql('update auth.users set is_anonymous=false,deleted_at=null,email_confirmed_at=now(),banned_until=null where id=$1',[c]);
    }
    await patch('shared_name_safety');
    await patch('player_blocking');
    await patch('family_arena_access');
    await patch('club_gift_safety');
    for(const [from,to] of [[a,c],[c,a]]){
      paused=await start(a,await war(a));
      await sql(`insert into scanborn_safety.player_blocks(blocker,blocked,context_id,mode,channel,battle_time)
        values ($1,$2,$3,'casual','friend',now())`,[from,to,randomUUID()]);
      await hiddenTarget();
      assert.deepEqual((await war(c)).targets,[]);
      await sql('delete from scanborn_safety.player_blocks where blocker=$1',[from]);
    }
    at(midnight(171));
    paused=await start(a,await war(a));
    await sql(`insert into scanborn_family.arena_reviews(user_id,allow_online,expires_at)
      select id,true,now()+interval '1 day' from unnest($1::uuid[]) id`,[[a,b,c,d,g]]);
    await sql('update scanborn_family.rollout set enforced=true');
    await assert.rejects(war(a),denied);
    for(const pair of [[a,b],[a,g],[c,d]])await sql(`insert into scanborn_family.known_pairs(a,b,expires_at)
      values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),now()+interval '1 hour')`,pair);
    assert.deepEqual((await war(a)).match,paused.match);
    await sql('update scanborn_family.arena_reviews set allow_online=false where user_id=$1',[c]);
    await hiddenTarget();
    await sql('update scanborn_family.arena_reviews set allow_online=true where user_id=$1',[c]);
    paused=await start(a,await war(a));
    await sql('update scanborn_family.arena_reviews set allow_online=false where user_id=$1',[a]);
    await assert.rejects(war(a),denied);
    await assert.rejects(move(a,paused,'physical'),denied);
    assert.deepEqual(await saved(),baseline);
  });
}));
