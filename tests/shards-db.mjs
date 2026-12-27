// Disposable PostgreSQL only. No production accounts, funds or credentials.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

export async function checkShards({check,owner,ids,asUser,rpc,snapshot}) {
  const denied={code:'42501'},invalid={code:'22023'};
  const today="(statement_timestamp() at time zone 'UTC')::date";
  const wallet=(u='alice')=>rpc(u,'scanborn_ascension_wallet',[ids[u]]);
  const action=(mode,item,v=0,request=randomUUID(),u='alice',club=null)=>
    rpc(u,'scanborn_ascension_shop',[ids[u],mode,item,request,v,club]);
  const claim=(item,v=0,request=randomUUID(),u='alice')=>action('claim','shard_'+item,v,request,u);
  const buy=(qty,v,request)=>action('spend','shard'+qty,v,request);
  const credit=(pack='st_2600')=>owner.query('select private.scanborn_credit_seeker_pack($1,$2,$3)',[ids.alice,pack,randomUUID()]);
  const reward=(w,key)=>w.shardRewards.find(r=>r.id==='shard_'+key);
  const scenario=(title,fn)=>check(title,async()=>{
    const reset='truncate private.ascension_shards, private.scanner_random_receipts';
    await owner.query(reset);
    try {await fn()} finally {await owner.query(reset)}
  });

  await scenario('shard balances are protected, account-bound and never imported from saves',async()=>{
    for(const u of ['unverified','anonymous','deleted','banned']){
      await assert.rejects(wallet(u),denied);
      await assert.rejects(claim('daily',0,randomUUID(),u),denied);
    }
    for(const [u,role] of [[null,'anon'],['bob','authenticated']]){
      await assert.rejects(rpc(u,'scanborn_ascension_wallet',[ids.alice],role),denied);
      await assert.rejects(rpc(u,'scanborn_ascension_shop',[ids.alice,'spend','shard30',randomUUID(),0,null],role),denied);
    }
    const grants=await owner.query(`select rolname from pg_roles where rolname in ('anon','authenticated','service_role')
      and (has_function_privilege(rolname,'private.ascension_balance(uuid)','execute')
        or has_function_privilege(rolname,'private.ascension_spend(uuid,integer,uuid)','execute')
        or has_function_privilege(rolname,'private.ascension_goals(uuid,boolean)','execute')
        or has_function_privilege(rolname,'private.ascension_wallet_base(uuid)','execute')
        or has_function_privilege(rolname,'private.seeker_snapshot(uuid)','execute')
        or has_function_privilege(rolname,'private.ascension_snapshot(uuid)','execute')
        or has_function_privilege(rolname,'private.ascension_pve(uuid)','execute')
        or has_function_privilege(rolname,'private.scanborn_credit_seeker_pack(uuid,text,text)','execute')
        or has_table_privilege(rolname,'private.ascension_shards','insert,select,update,delete,truncate'))`);
    assert.deepEqual(grants.rows,[]);
    assert.equal((await owner.query("select relrowsecurity from pg_class where oid='private.ascension_shards'::regclass")).rows[0].relrowsecurity,true);
    await assert.rejects(asUser('alice',c=>c.query("select private.ascension_snapshot($1)",[ids.bob])),denied);
    for(const [a,i] of [['spend','shard100'],['claim','shard10'],['equip','shard10'],['spend','shard_club'],
      ['claim','shard_fake'],['spend','promotion']])await assert.rejects(action(a,i),invalid);
    await assert.rejects(action('spend','shard10',0,randomUUID(),'alice',randomUUID()),invalid);
    await assert.rejects(buy(10,-1),invalid);
    await owner.query('update public.player_saves set payload=$1 where user_id=$2',[snapshot({
      monsterInventory:'{"ascensionShards":9999}',monsterHunterMissions:'{"lifetimeWins":999,"scans":999}',
      monsterChampionshipWins:'999',monsterDiscoveryExpansion:'{"towerBest":999,"shards":9999}'
    }),ids.alice]);
    const w=await wallet();
    assert.equal(w.shards,0);
    assert.deepEqual(w.shardRewards.map(r=>[r.id,r.amount,r.goal]),[
      ['shard_daily',2,5],['shard_weekly',10,20],['shard_monthly',20,50],['shard_elite',2,1],
      ['shard_tower',5,5],['shard_club',10,1],['shard_community',15,1]
    ]);
    for(const r of w.shardRewards){
      assert.deepEqual(Object.keys(r).sort(),['amount','claimed','description','goal','id','progress','title']);
      assert.equal(r.progress,0);assert.equal(r.claimed,false);
      assert.equal((await action('claim',r.id)).status,'unavailable');
    }
    assert.equal((await buy(10,0)).status,'insufficient');
  });

  await scenario('every shard pack is atomic, retry-safe and can cover a whole Legendary promotion',async()=>{
    await credit();
    const token=randomUUID();
    const [first,replay]=await Promise.all([buy(60,1,token),buy(60,1,token)]);
    assert.deepEqual([first.status,replay.status].sort(),['replayed','spent']);
    for(const w of [first,replay])assert.deepEqual([w.shards,w.balance,w.version],[60,2150,2]);
    await assert.rejects(buy(30,1,token),invalid);
    await assert.rejects(action('spend','boost',2,token),invalid);
    const pair=await Promise.all([buy(60,2),buy(60,2)]);
    assert.deepEqual(pair.map(w=>w.status).sort(),['changed','spent']);
    const w=await buy(30,3);
    assert.deepEqual([w.shards,w.balance,w.version],[150,1450,4]);
    assert.deepEqual(w.history.map(r=>[r.kind,r.amount]),[['shard30',-250],['shard60',-450],['shard60',-450],['credit',2600]]);
    assert.equal((await wallet('bob')).shards,0);
    const debit=randomUUID();
    const spend=async v=>(await owner.query('select private.ascension_spend($1,$2,$3) ok',[ids.alice,v,debit])).rows[0].ok;
    assert.equal(await spend(150),true);
    assert.equal((await wallet()).shards,0);
    const ten=await buy(10,4);
    assert.deepEqual([ten.shards,ten.balance,ten.version],[10,1350,5]);
    assert.equal(await spend(10),false);
    assert.equal((await wallet()).shards,10);
    await asUser('alice',c=>c.query('select private.ascension_spend($1,10,$2)',[ids.alice,randomUUID()]))
      .then(()=>assert.fail('direct debit exposed'),error=>assert.equal(error.code,'42501'));
    const old=await rpc('alice','scanborn_shop_wallet',[ids.alice]);
    assert.deepEqual([old.balance,old.version,old.history.map(h=>h.kind)],[1350,5,['credit']]);
    const boost=await action('spend','boost',5);
    assert.equal(!!boost.boostUntil,true);
    assert.deepEqual([boost.shards,boost.balance,boost.version],[10,1250,6]);
    assert.deepEqual(boost.history.slice(0,2).map(v=>v.kind),['boost','shard10']);
    await owner.query('alter table private.ascension_shards add constraint simulate_failed_shard_credit check(amount<0) not valid');
    try {
      await assert.rejects(buy(60,6),{code:'23514'});
    } finally {
      await owner.query('alter table private.ascension_shards drop constraint simulate_failed_shard_credit');
    }
    const after=await wallet();
    assert.deepEqual([after.shards,after.balance,after.version],[10,1250,6]);
  });

  await scenario('daily, weekly and monthly claims require receipts and never mint or consume ST',async()=>{
    const seed=(lo,hi,offset=0)=>owner.query(`insert into private.scanner_random_receipts(user_id,barcode,scan_day,request_id,reward_code)
      select $1,lpad(n::text,13,'0'),${today}+$4::integer,gen_random_uuid(),'029977'||lpad(n::text,7,'0')
      from generate_series($2::int,$3::int) n`,[ids.alice,lo,hi,offset]);
    await seed(1,50,-41);await seed(51,100,1);await seed(101,104);
    const w=await wallet();
    for(const id of ['daily','weekly','monthly'])assert.equal(reward(w,id).progress,4);
    await seed(105,150);
    const requests=[randomUUID(),randomUUID()];
    const pair=await Promise.all(requests.map(id=>claim('daily',0,id)));
    assert.deepEqual(pair.map(w=>w.status).sort(),['claimed','unavailable']);
    const request=requests[pair.findIndex(w=>w.status==='claimed')];
    const replay=await claim('daily',0,request);
    assert.deepEqual([replay.status,replay.shards,replay.balance,replay.version],['replayed',2,0,0]);
    await assert.rejects(claim('monthly',0,request),invalid);
    await assert.rejects(buy(30,0,request),invalid);
    await credit('st_100');
    assert.equal((await claim('weekly')).status,'changed');
    assert.equal((await claim('weekly',1)).shards,12);
    const all=await claim('monthly',1);
    assert.deepEqual([all.shards,all.balance,all.version],[32,100,1]);
    for(const id of ['daily','weekly','monthly'])assert.equal(reward(all,id).claimed,true);
    const tokens=await action('claim','weekly',1);
    assert.deepEqual([tokens.shards,tokens.balance,tokens.version],[32,125,2]);
    assert.equal((await claim('daily',2)).status,'unavailable');
    assert.equal((await claim('weekly',0,randomUUID(),'bob')).status,'unavailable');
  });

  await scenario('server verified wins can meet mission goals without scans or editable save totals',async()=>{
    await owner.query(`create table private.verified_battle_results(
      user_id uuid, won boolean, battle_type text, completed_at timestamptz)`);
    try {
      const seed=(n,won,user)=>owner.query(`insert into private.verified_battle_results
        select $1,$2,'rival',statement_timestamp() from generate_series(1,$3::int)`,[ids[user],won,n]);
      await seed(25,false,'alice');await seed(25,true,'bob');
      assert.equal((await claim('daily')).status,'unavailable');
      await seed(25,true,'alice');
      assert.equal((await claim('daily')).shards,2);
      assert.equal((await claim('weekly')).shards,12);
      assert.equal((await claim('monthly')).shards,32);
    } finally {await owner.query('drop table private.verified_battle_results')}
  });

  await scenario('Championship and Tower require synced milestones with replay and weekly limits',async()=>{
    const save=(wins,champions,floors)=>owner.query('update public.player_saves set payload=$1 where user_id=$2',[snapshot({
      monsterRegionProgress:'4',monsterRegionBossMedals:'[0,1,2,3]',monsterChampionshipWins:String(champions),
      monsterHunterMissions:JSON.stringify({lifetimeWins:wins}),monsterDiscoveryExpansion:JSON.stringify({towerBest:floors})
    }),ids.alice]);
    await save(1,7,15);
    assert.equal((await claim('elite')).status,'unavailable');
    assert.equal((await claim('tower')).status,'unavailable');
    await save(20,1,4);
    assert.equal((await claim('elite')).shards,2);
    assert.equal(reward(await wallet(),'tower').progress,4);
    assert.equal((await claim('tower')).status,'unavailable');
    await save(28,1,5);
    assert.equal((await claim('tower')).shards,7);
    await save(20,1,4);await save(28,1,5);
    assert.equal((await claim('tower')).status,'unavailable');
    assert.equal((await claim('elite')).status,'unavailable');
    await save(35,6,15);
    for(let i=0;i<4;i++)assert.equal((await claim('elite')).status,'claimed');
    const final=await claim('tower');
    assert.deepEqual([final.shards,final.balance,final.version],[20,0,0]);
    for(const id of ['tower','elite']){
      assert.equal(reward(final,id).claimed,true);
      assert.equal((await claim(id)).status,'unavailable');
    }
    await owner.query("update private.ascension_shards set created_at=created_at-interval '8 days'");
    assert.equal((await claim('tower')).shards,25);
    assert.equal((await claim('elite')).shards,27);
    assert.equal((await claim('tower')).status,'unavailable');
    assert.equal((await claim('elite')).status,'unavailable');
  });

  await scenario('club victory requires personal damage and the Community Hunt requires a matching receipt',async()=>{
    const club=randomUUID();
    const schedule=(await owner.query('select starts_at,goal from community_hunts.schedule')).rows[0];
    try {
      await owner.query(`update community_hunts.schedule set starts_at=(${today}-8)::timestamp at time zone 'UTC',goal=1`);
      await owner.query("insert into hunter_clubs.clubs(id,name) values($1,'Test club')",[club]);
      await owner.query('insert into hunter_clubs.boss_weeks(club_id,week_number) values($1,1)',[club]);
      await owner.query(`insert into hunter_clubs.boss_attempts(club_id,week_number,hunter_id,battle_day,damage)
        values($1,1,$2,${today},10),($1,1,$3,${today},0)`,[club,ids.alice,ids.bob]);
      assert.equal((await claim('club')).status,'unavailable');
      await owner.query('update hunter_clubs.boss_weeks set health=0 where club_id=$1',[club]);
      assert.equal((await claim('club',0,randomUUID(),'bob')).status,'unavailable');
      assert.equal((await claim('club')).shards,10);
      assert.equal((await claim('club')).status,'unavailable');
      await owner.query("insert into community_hunts.discoveries(week_number,barcode,hunter_id) values(1,'5912340000112',$1)",[ids.alice]);
      assert.equal((await claim('community')).status,'unavailable');
      await owner.query(`insert into private.scanner_random_receipts(user_id,barcode,scan_day,request_id,reward_code)
        values ($1,'5912340000112',${today},gen_random_uuid(),'0299770000628')`,[ids.alice]);
      assert.equal((await claim('community')).shards,25);
      assert.equal((await claim('community')).status,'unavailable');
    } finally {
      await owner.query('delete from hunter_clubs.clubs where id=$1',[club]);
      await owner.query('update community_hunts.schedule set starts_at=$1,goal=$2',[schedule.starts_at,schedule.goal]);
      await owner.query("delete from community_hunts.discoveries where week_number=1 and barcode='5912340000112'");
    }
  });
}
