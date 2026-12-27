import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {withCup,collection,rpc} from './cup-fixture.mjs';
import {validCup,fixture} from '../club-cup.mjs';

const denied={code:'42501'}, invalid={code:'22023'};
const week='2026-12-28',underdog='2027-01-04',elemental='2027-01-11',allstar='2027-01-18';
const firstDay=Date.parse(week+'T00:00:00Z');
const date=(monday,day)=>new Date(Date.parse(monday+'T00:00:00Z')+86400000*day).toISOString();
const player=(s,id)=>s.players.find(p=>p.id===id);
const myself=s=>s.players.find(p=>p.you);

function duel(cup,room){
  const enter=(u,week,ids)=>cup(u,'enter',{week,ids},room);
  const start=(u,week,opponent,round=0)=>cup(u,'challenge',{week,opponent,ranked:round>0,round},room);
  const move=(u,{week,match},move)=>cup(u,'move',{week,id:match.id,seq:match.eventSeq,move},room);
  const finish=async (u,state)=>{
    for(let i=0;i<68&&state.match?.phase==='active';i++){
      const m=state.match;
      const options=m.actions.filter(x=>x.available);
      const next=options.find(x=>x.replacement)||options.find(x=>x.id==='physical')||options.find(x=>x.id==='jab');
      assert.ok(next,'There must be a legal basic attack or replacement');
      assert.ok(!m.actions.some(x=>x.group==='items'));
      state=await move(u,state,next.id);
      assert.equal(state.applied,true);
      assert.equal(state.match.id,m.id);
      assert.ok(state.match.eventSeq>m.eventSeq);
      if(next.replacement)assert.equal(state.match.turn,m.turn);
    }
    assert.equal(state.match.phase,'done');
    assert.ok(['Victory','Defeat','Draw'].includes(state.match.result));
    return state;
  };
  return {enter,start,move,finish};
}

test('Weekly club cups on isolated PostgreSQL',{timeout:120000},async t=>withCup(async env=>{
  const {a,b,room,as,sql,at,club,hub,accounts,save,inviteCode,patch}=env;
  const cup=async (...args)=>{
    const state=await env.cup(...args);
    assert.ok(validCup(state),'The game must be able to display the server response');
    return state;
  };
  const {enter,start,move,finish}=duel(cup);
  const before=await hub(a);
  const vale=before.members.find(p=>p.you).id, sora=before.members.find(p=>!p.you).id;
  const [c,d,e]=await accounts(3);
  const {inviteCode:otherCode}=await club(c,'create','Moon Hall','Hugo');
  const other=(await hub(c)).club.id;
  const saved=async()=> (await sql('select * from public.player_saves order by user_id')).rows;
  const privateView=(s,...hidden)=>{
    const raw=JSON.stringify(s);
    for(const secret of [a,b,c,d,e,inviteCode,otherCode,'@scanborn.invalid','not-for-sharing',
      'monsterInventory','monsterDiscoveryExpansion','"barcode"','"gear"','"stats"','"claims"',...hidden])
      assert.ok(!raw.includes(secret),'Unexpected private data in tournament response');
  };

  await t.test('private tables, clocks, battle and draw helpers exclude API roles',async()=>{
    for(const table of ['cups','cup_entries','cup_matches','cup_legs']){
      const name='hunter_clubs.'+table;
      const guard=await sql('select relrowsecurity from pg_class where oid=$1::regclass',[name]);
      assert.equal(guard.rows[0].relrowsecurity,true);
      for(const role of ['authenticated','anon','service_role']){
        const check=await sql("select has_table_privilege($1,$2,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE') as permitted",[role,name]);
        assert.equal(check.rows[0].permitted,false);
      }
    }
    for(const role of ['authenticated','anon','service_role']){
      const access=await sql(`select proname from pg_proc
        where pronamespace='hunter_clubs'::regnamespace and proname like 'cup%'
        and has_function_privilege($1,oid,'EXECUTE') order by 1`,[role]);
      assert.deepEqual(access.rows.map(r=>r.proname),role==='authenticated'?['cup']:[]);
      if(role!=='authenticated')await assert.rejects(as(a,rpc,[a,room,'read',{}],role),denied);
    }
  });

  await t.test('membership, authentication and payload validation run before entry',async()=>{
    for(const u of [null,b,c,d,randomUUID()])await assert.rejects(as(u,rpc,[a,room,'read',{}]),denied);
    for(const [u,id] of [[a,other],[c,room],[d,room],[a,null]]){
      await assert.rejects(cup(u,'read',{},id),denied);
      await assert.rejects(cup(u,'enter',{week,ids:['ember']},id),denied);
    }
    for(const [action,payload] of [
      ['claim',{}],['read',{winner:vale}],['roster',{user:b}],['enter',{week,ids:['ember'],won:true}],
      ['move',{week,id:randomUUID(),seq:-1,move:'physical'}],['challenge',{week,opponent:sora,ranked:true,round:12}]
    ])await assert.rejects(cup(a,action,payload),invalid);
    for(const ids of [null,[],[17],[''],['ember','ember'],['ember','moss','tide','lava'],['not-owned'],[{level:100,name:'Oaklord'}]])
      await assert.rejects(enter(a,week,ids),invalid);
    assert.deepEqual((await cup(a)).players,[]);
  });

  await t.test('only valid, available cloud monsters can enter under their own IDs',async()=>{
    await save(c,[
      {...collection[0],donated:true},{...collection[1],reserved:true},collection[2],
      collection[3],collection[3],{...collection[4],level:101},{...collection[5],rarity:'Common'},
      {...collection[0],barcode:'cloned',familyId:'wind'},
      {...collection[2],barcode:'private-member-identity'}
    ],{expedition:{barcode:'moss'}});
    const roster=await cup(c,'roster',{},other);
    assert.deepEqual(roster.roster.map(r=>r.id),['private-member-identity']);
    for(const id of [...collection.map(m=>m.barcode),'cloned'])
      await assert.rejects(cup(c,'enter',{week,ids:[id]},other),invalid);
    await assert.rejects(enter(a,week,['private-member-identity']),invalid);
    await save(c);
    assert.deepEqual((await cup(a,'roster')).roster.map(r=>r.id),collection.map(m=>m.barcode));
    assert.deepEqual((await cup(a)).roster,[]);
  });

  await t.test('launch, UTC draw and immutable registration survive racing requests across time zones',async()=>{
    at('2026-12-27T23:59:59Z');
    for(const u of [a,b]){
      const s=await cup(u);
      assert.deepEqual([s.week,s.format,s.status,s.round], [week,'open','signup',0]);
      assert.deepEqual([s.now,s.drawAt,s.endsAt].map(Date.parse),[firstDay-1000,firstDay+2*86400000,firstDay+7*86400000]);
    }
    const race=await Promise.all([enter(a,week,['ember']),enter(a,week,['ember'])]);
    assert.equal(race.filter(r=>r.applied).length,1);
    at('2026-12-29T23:59:59Z');
    assert.equal((await enter(a,week,['tide'])).applied,false);
    const s=await enter(b,week,['moss']);
    assert.deepEqual([s.players.length,player(s,vale).team[0].name,myself(s).team[0].name],[2,'Emberfang','Mossback']);
    assert.deepEqual(s.bracket,[]);
    privateView(s,'"ember"','"moss"');
    await save(b,[collection[1]]);
    assert.equal(player(await cup(a),sora).team[0].name,'Mossback');
  });

  const untouched=await saved();
  await t.test('a friendly can be resumed and finished offline without changing either leaderboard',async()=>{
    const before=await cup(a);
    const race=await Promise.all([start(a,week,sora),start(a,week,sora)]);
    assert.equal(race.filter(s=>s.applied).length,1);
    const s=await cup(a);
    assert.deepEqual([s.match.ranked,s.match.opponent,s.match.name,s.match.enemyName,s.match.turn],
      [false,'Sora','Emberfang','Mossback',1]);
    assert.equal((await cup(b)).match,null);
    assert.equal((await move(b,s,'physical')).applied,false);
    for(const illegal of ['Item:battery','Switch:2','Overload:reboot'])
      await assert.rejects(move(a,s,illegal),invalid);
    assert.deepEqual((await cup(a)).match,s.match);
    const moves=await Promise.all([move(a,s,'physical'),move(a,s,'physical')]);
    assert.equal(moves.filter(m=>m.applied).length,1);
    const end=await finish(a,moves.find(m=>m.applied));
    assert.equal(end.match.result,'Victory');
    assert.ok(end.match.events.length>0);
    privateView(end,'"moss"');
    const fresh=await cup(a);
    assert.equal(fresh.match,null);
    assert.deepEqual(fresh.players,before.players);
    assert.deepEqual(fresh.allTime,before.allTime);
    assert.deepEqual(fresh.trophies,[]);
    assert.deepEqual(fresh.history.map(r=>[r.round,r.opponent,r.result]),[[0,'Sora','Victory']]);
    assert.deepEqual((await cup(b)).history,[]);
    assert.deepEqual(await saved(),untouched);
  });

  await t.test('one independent leg per finalist settles a single trophy immediately and no rewards',async()=>{
    at(date(week,2));
    const [first,second]=await Promise.all([cup(a),cup(b)]);
    assert.deepEqual([first.status,first.round,first.rounds,first.bracket.length],['active',1,1,1]);
    assert.equal(Date.parse(first.roundEndsAt),Date.parse(date(week,3)));
    assert.deepEqual(first.bracket,second.bracket);
    assert.equal(fixture(first).playable,true);
    assert.equal(fixture(first).opponent.id,sora);
    assert.equal(fixture(second).opponent.id,vale);
    const [left,right]=await Promise.all([start(a,week,sora,1),start(b,week,vale,1)]);
    assert.notEqual(left.match.id,right.match.id);
    assert.ok(left.match.ranked&&right.match.ranked);
    assert.equal((await start(a,week,sora,1)).applied,false);
    const won=await finish(a,left);
    assert.equal(won.match.result,'Victory');
    assert.equal(won.bracket[0].done,false);
    assert.equal(fixture(won).playable,false);
    assert.deepEqual(won.trophies,[]);
    assert.equal((await start(a,week,sora,1)).applied,false);
    const lost=await finish(b,right);
    assert.equal(lost.match.result,'Defeat');
    const s=await cup(a);
    assert.deepEqual([s.status,s.bracket[0].winner,s.bracket[0].done],['finished',vale,true]);
    assert.equal(s.players[0].id,vale);
    assert.ok(myself(s).champion&&player(s,sora).eliminated);
    assert.deepEqual(s.trophies.map(r=>[r.week,r.id,r.name,r.you]),[[week,vale,'Vale',true]]);
    assert.deepEqual([s.allTime[0].id,s.allTime[0].titles,s.allTime[0].wins],[vale,1,1]);
    assert.equal((await hub(b)).championId,vale);
    assert.deepEqual((await hub(a)).progress,before.progress);
    assert.equal((await move(a,left,'physical')).applied,false);
    assert.deepEqual((await cup(a)).trophies,s.trophies);
    assert.deepEqual((await cup(c,'read',{},other)).trophies,[]);
    assert.deepEqual(await saved(),untouched);
    for(const table of ['private.seeker_token_ledger','private.ascension_shards','seeker_arena.squad_players',
      'seeker_arena.founders_players','seeker_arena.founders_results',
      'seeker_arena.squad_rooms','seeker_arena.ai_records','hunter_clubs.boss_attempts'])
      assert.equal((await sql('select 1 from '+table)).rowCount,0,table);
    privateView(s);
  });

  await t.test('muting either way hides the rival from leaderboards, history, championship and bracket',async()=>{
    const practice=await start(a,week,sora);
    await hub(b,'mute',{club:room,id:vale});
    await assert.rejects(move(a,practice,'physical'),denied);
    for(const [u,otherId,label] of [[a,sora,'Sora'],[b,vale,'Vale']]){
      const state=await cup(u);
      assert.equal(state.match,null);
      assert.deepEqual(state.players.map(p=>p.you),[true]);
      assert.deepEqual(state.history,[]);
      privateView(state,otherId,label);
      await assert.rejects(start(u,week,otherId),denied);
    }
    assert.equal((await hub(b)).championId,undefined);
    await hub(b,'unmute',{club:room,id:vale});
    assert.equal((await cup(a)).trophies[0].id,vale);
    for(const edit of ['deleted_at=now()','is_anonymous=true','email_confirmed_at=null',"banned_until=now()+interval '1 day'"]){
      await sql('update auth.users set '+edit+' where id=$1',[b]);
      await assert.rejects(cup(b),denied);
      privateView(await cup(a),sora,'Sora');
      await sql('update auth.users set deleted_at=null,is_anonymous=false,email_confirmed_at=now(),banned_until=null where id=$1',[b]);
    }
  });

  await t.test('one club per week, even after leaving and returning with a new profile',async()=>{
    await save(d);
    await club(d,'join',otherCode,'Juniper');
    const {enter:join}=duel(cup,other);
    // Registration on a new Monday in both clubs.
    at(date(underdog,0));
    const old=await join(d,underdog,['tide']);
    assert.equal(old.applied,true);
    await club(d,'leave');
    await assert.rejects(cup(d,'read',{},other),denied);
    const replacement=await club(d,'join',inviteCode,'Juniper');
    assert.ok(replacement);
    assert.equal((await cup(d)).locked,true);
    assert.equal((await enter(d,underdog,['moss'])).applied,false);
    await club(d,'leave');
    await club(d,'join',otherCode,'Juniper');
    const moved=await cup(d,'read',{},other);
    assert.equal(moved.locked,true);
    assert.deepEqual(moved.players,[]);
    assert.equal((await join(d,underdog,['moss'])).applied,false);
    assert.equal((await join(c,underdog,['moss'])).applied,true);
  });

  await t.test('Underdog uses the current Ascension rarity and resets weekly wins without losing trophies',async()=>{
    const next=await cup(a,'roster');
    assert.deepEqual([next.week,next.format,next.status],[underdog,'underdog','signup']);
    assert.deepEqual(next.players,[]);
    assert.equal(next.trophies[0].id,vale);
    assert.equal(next.allTime[0].wins,1);
    assert.deepEqual(next.roster.filter(m=>m.eligible).map(m=>m.id),['ember','tide','moss']);
    await assert.rejects(enter(a,underdog,['frost']),invalid);
    assert.equal((await enter(a,week,['ember'])).applied,false);

    await sql(`insert into private.ascension_history(user_id,barcode,species,family,
      original_rarity,from_rarity,to_rarity,price,request_id,revision)
      values ($1,'tide','Tideclaw','water','Uncommon','Uncommon','Rare',25,$2,2)`,[b,randomUUID()]);
    await save(b);
    const tide=(await cup(b,'roster')).roster.find(m=>m.id==='tide');
    assert.deepEqual([tide.rarity,tide.eligible],['Rare',false]);
    await assert.rejects(enter(b,underdog,['tide']),invalid);
    await save(e);
    await club(e,'join',inviteCode,'Rhea');
    for(const u of [a,b,e]){
      const added=await enter(u,underdog,['ember']);
      assert.equal(added.applied,true);
      assert.equal(myself(added).wins,0);
    }
  });

  await t.test('three entrants yield a bye, an offline semifinal and a final with a full day to respond',async()=>{
    at(date(underdog,2));
    const empty=await cup(c,'read',{},other);
    assert.equal(empty.status,'insufficient');
    assert.deepEqual(empty.trophies,[]);
    assert.equal((await cup(c,'enter',{week:underdog,ids:['tide']},other)).applied,false);

    const draw=await cup(a);
    assert.deepEqual([draw.round,draw.rounds,draw.bracket.length],[1,2,2]);
    const bye=draw.bracket.find(m=>m.bye);
    const semi=draw.bracket.find(m=>!m.bye);
    assert.ok(bye.done&&bye.winner&&!semi.done);
    assert.equal(player(draw,bye.winner).wins,0);
    const users=new Map((await hub(a)).members.map(p=>[p.id,p.name==='Vale'?a:p.name==='Sora'?b:e]));
    const user=users.get(semi.a);
    await assert.rejects(start(user,underdog,bye.winner,1),denied);
    await assert.rejects(start(user,underdog,semi.b,2),denied);
    const inactive=await start(users.get(semi.b),underdog,semi.a,1);
    const opening=await start(user,underdog,semi.b,1);
    await hub(user,'mute',{club:room,id:semi.b});
    const hidden=await cup(user);
    assert.equal(hidden.match,null);
    privateView(hidden,semi.b);
    await assert.rejects(move(user,opening,'physical'),denied);
    const friendly=await start(user,underdog,bye.winner);
    await hub(user,'unmute',{club:room,id:semi.b});
    assert.equal((await cup(user)).match.id,friendly.match.id);
    await move(user,friendly,'concede');
    const resumed=await cup(user);
    assert.equal(resumed.match.id,opening.match.id);
    await finish(user,resumed);
    at('2027-01-06T23:59:59Z');
    assert.equal((await cup(a)).round,1);
    at(date(underdog,3));
    const final=await cup(a);
    assert.deepEqual([final.round,final.bracket.length,player(final,semi.a).wins],[2,3,1]);
    assert.deepEqual(new Set([final.bracket[2].a,final.bracket[2].b]),new Set([semi.a,bye.winner]));
    assert.equal((await move(users.get(semi.b),inactive,'physical')).applied,false);
    await finish(user,await start(user,underdog,bye.winner,2));
    at(date(underdog,4));
    const complete=await cup(a);
    assert.equal(complete.status,'finished');
    assert.deepEqual(complete.trophies.map(r=>r.id),[semi.a,vale]);
    assert.deepEqual([complete.players[0].id,complete.players[0].wins],[semi.a,2]);
    assert.equal(complete.allTime.reduce((n,p)=>n+p.titles,0),2);
    assert.equal(complete.allTime.reduce((n,p)=>n+p.wins,0),3);
    assert.equal((await hub(a)).championId,semi.a);
    await club(e,'leave');
  });

  await t.test('Elemental checks species types, preserves chosen order and refuses alternate-week entry',async()=>{
    at(date(elemental,0));
    const s=await cup(a,'roster');
    assert.equal(s.format,'elemental');
    assert.deepEqual(s.roster.filter(m=>m.eligible).map(m=>m.id),['ember','tide','moss','lava']);
    await assert.rejects(enter(a,elemental,['ember','frost']),invalid);
    assert.equal((await enter(a,allstar,['ember'])).applied,false);
    const entered=await enter(a,elemental,['moss','lava','tide']);
    assert.deepEqual(myself(entered).team.map(m=>m.name),['Mossback','Lavathan','Tideclaw']);
    await enter(b,elemental,['ember']);
    const first=await start(a,elemental,sora);
    const switched=await move(a,first,'Switch:2');
    assert.equal(switched.match.active,2);
    assert.equal(switched.match.turn,2);
    const resumed=await cup(a);
    assert.deepEqual(resumed.match,switched.match);
    await finish(a,resumed);
    at(date(elemental,2));
    const opening=await start(a,elemental,sora,1);
    const surrendered=await move(a,opening,'concede');
    assert.equal(surrendered.match.result,'Defeat');
    assert.equal((await start(a,elemental,sora,1)).applied,false);
    await move(b,await start(b,elemental,vale,1),'concede');
    const end=await cup(a);
    assert.equal(end.status,'finished');
    assert.equal(end.players.reduce((n,p)=>n+p.wins,0),0);
    assert.ok(end.trophies.every(r=>r.week!==elemental));
  });

  await t.test('All-Star normalises only the battle copy, excludes equipment, and discards an old active friendly',async()=>{
    at(date(allstar,0));
    await save(a,collection,{equipped:{ember:'secret-gear'},claims:{'secret-gear':{kind:'equipment',gear:'amplifier',tier:4}}});
    const baseline=await saved();
    const s=await enter(a,allstar,['ember','moss','tide']);
    assert.equal(s.format,'allstar');
    assert.deepEqual(myself(s).team.map(m=>m.level),[50,50,50]);
    await enter(b,allstar,['tide','moss']);
    const first=await start(a,allstar,sora);
    assert.ok([...first.match.team,...first.match.enemyTeam].every(m=>m.level===50));
    privateView(first,'secret-gear');
    const {rows:[{squad}]}=await sql('select squad from hunter_clubs.cup_entries where week=$1 and hunter_id=$2',[allstar,a]);
    assert.ok(squad.every(m=>!m.gear));
    for(const m of squad)assert.match(m.barcode,/^CUP-\d+$/);
    assert.ok(!JSON.stringify(squad).includes('secret-gear'));
    await finish(a,first);
    const practice=await start(a,allstar,sora);
    at(date(allstar,7));
    const fresh=await move(a,practice,'physical');
    assert.deepEqual([fresh.applied,fresh.match,fresh.format,fresh.week],[false,null,'open','2027-01-25']);
    assert.ok(!fresh.trophies.some(r=>r.week===allstar));
    assert.equal((await sql('select 1 from hunter_clubs.cup_legs where game is not null and club_id=$1',[room])).rowCount,0);
    assert.equal((await sql('select 1 from hunter_clubs.cup_entries where squad is not null and club_id=$1',[room])).rowCount,0);
    assert.deepEqual(await saved(),baseline);
  });

  await t.test('30 concurrent registrations fill a five-day bracket and Monday settles a missed final once',async()=>{
    const open='2027-01-25';
    at(date(open,0));
    const extra=await accounts(28);
    await sql(`insert into hunter_clubs.members(hunter_id,club_id,display_name)
      select id,$2,'Scout '||n from unnest($1::uuid[]) with ordinality s(id,n)`,[extra,other]);
    for(const u of extra)await save(u);
    const {enter:join,start:play,finish:end}=duel(cup,other);
    const read=()=>cup(c,'read',{},other);
    const results=await Promise.all([c,d,...extra].map(u=>join(u,open,u===c?['ember']:['moss'])));
    assert.ok(results.every(r=>r.applied));
    const entered=await read();
    assert.equal(entered.players.length,30);
    assert.equal(new Set(entered.players.map(p=>p.id)).size,30);
    privateView(entered,...extra);
    const me=myself(entered).id;
    let played=0;
    for(let round=1;round<=5;round++){
      at(date(open,round+1));
      const s=await read();
      assert.deepEqual([s.round,s.rounds,s.status],[round,5,'active']);
      const bracket=s.bracket.filter(m=>m.round===round);
      assert.equal(bracket.length,2**(5-round));
      assert.equal(bracket.filter(m=>m.bye).length,round===1?2:0);
      assert.equal(myself(s).wins,played);
      const pair=bracket.find(m=>m.a===me||m.b===me);
      if(pair.bye)continue;
      const opponent=pair.a===me?pair.b:pair.a;
      const match=await play(c,open,opponent,round);
      assert.equal(match.match.opponent,player(s,opponent).name);
      const final=await end(c,match);
      assert.equal(final.match.result,'Victory');
      assert.deepEqual(final.trophies,[]);
      played++;
    }
    at(date(open,7));
    const [left,right]=await Promise.all([read(),cup(d,'read',{},other)]);
    for(const s of [left,right]){
      assert.equal(s.players.length,0);
      assert.deepEqual(s.trophies.map(r=>r.id),[me]);
      assert.deepEqual([s.allTime[0].id,s.allTime[0].titles,s.allTime[0].wins],[me,1,played]);
      assert.equal(s.allTime.reduce((sum,p)=>sum+p.wins,0),played);
    }
    assert.equal((await sql('select 1 from hunter_clubs.cup_matches where club_id=$1 and week=$2 and winner is not null',[other,open])).rowCount,31);
  });

  await t.test('equal victories settle on remaining HP margin, then fewer turns, then the original draw',async()=>{
    const {enter:join}=duel(cup,other);
    const read=()=>cup(c,'read',{},other);
    for(const [week,margin,turns] of [['2027-02-01',0.75,7],['2027-02-08',0.5,4],['2027-02-15',0.5,5]]){
      at(date(week,0));
      await join(c,week,['ember']);
      await join(d,week,['moss']);
      at(date(week,2));
      const {a:first,b:second}=(await read()).bracket[0];
      // Synthetic finished legs isolate the three tie-breaks from critical hits and misses.
      await sql(`insert into hunter_clubs.cup_legs(club_id,week,round_no,profile,opponent,result,turns,margin,finished_at)
        values ($1,$2,1,$3,$4,'Victory',5,0.5,now()),($1,$2,1,$4,$3,'Victory',$5,$6,now())`,
        [other,week,first,second,turns,margin]);
      const final=await read();
      const expected=margin===0.5&&turns===5?first:second;
      assert.equal(final.bracket[0].winner,expected);
      assert.equal(final.bracket[0].decider,margin!==0.5?'margin':turns!==5?'turns':'seed');
      assert.equal(final.trophies[0].id,expected);
      assert.equal(final.players[0].id,expected);
    }
  });

  await t.test('safety restrictions take effect even during a match and can prevent its next action',async()=>{
    const next='2027-02-22';
    at(date(next,0));
    await enter(a,next,['ember']);
    await enter(b,next,['moss']);
    const practice=await start(a,next,sora);
    await patch('shared_name_safety');
    await patch('player_blocking');
    await patch('family_arena_access');
    await patch('club_gift_safety');
    await sql(`insert into scanborn_safety.player_blocks(blocker,blocked,context_id,mode,channel,battle_time)
      values($1,$2,$3,'casual','friend',now())`,[b,a,randomUUID()]);
    await assert.rejects(cup(a),denied);
    await assert.rejects(move(a,practice,'physical'),denied);
    await assert.rejects(cup(b),denied);
    await sql('delete from scanborn_safety.player_blocks where blocker=$1',[b]);
    await sql("insert into scanborn_family.arena_reviews(user_id,allow_online,expires_at) select id,true,now()+interval '1 day' from unnest($1::uuid[]) id",[[a,b]]);
    await sql('update scanborn_family.rollout set enforced=true');
    await assert.rejects(cup(a),denied);
    await sql("insert into scanborn_family.known_pairs(a,b,expires_at) values(least($1::uuid,$2::uuid),greatest($1::uuid,$2::uuid),now()+interval '2 hours')",[a,b]);
    assert.deepEqual((await cup(a)).match,practice.match);
    await sql("update scanborn_family.arena_reviews set reviewed_at=now()-interval '1 hour',expires_at=now()-interval '1 minute' where user_id=$1",[b]);
    await assert.rejects(cup(a),denied);
    await assert.rejects(move(a,practice,'physical'),denied);
  });
}));
