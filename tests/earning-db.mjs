// Synthetic users and events in the disposable PostgreSQL fixture only.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

export async function checkEarning({check,owner,ids,asUser,rpc,snapshot}) {
  const today="(statement_timestamp() at time zone 'UTC')::date";
  const wallet=(user='alice')=>rpc(user,'scanborn_shop_wallet',[ids[user]]);
  const claim=(item,version,id=randomUUID(),user='alice')=>
    rpc(user,'scanborn_shop_action',[ids[user],'claim',item,id,version,null]);
  const reward=(w,id)=>w.rewards.find(r=>r.id===id);
  const scenario=(name,fn)=>check(name,async()=>{
    const reset='truncate private.seeker_checkins,private.seeker_claims,private.scanner_random_receipts';
    await owner.query(reset);
    try {await fn()} finally {await owner.query(reset)}
  });

  await scenario('free ST progress is account-bound, private and independent of save counters',async()=>{
    for (const user of ['unverified','anonymous','banned','deleted']) {
      await assert.rejects(wallet(user),{code:'42501'});
      await assert.rejects(claim('weekly',0,randomUUID(),user),{code:'42501'});
    }
    await assert.rejects(rpc('bob','scanborn_shop_wallet',[ids.alice]),{code:'42501'});
    await assert.rejects(asUser('alice',c=>c.query('select private.seeker_claim($1,$2)',[ids.alice,'weekly'])),{code:'42501'});
    const access=await owner.query(`select rolname from pg_roles
      where rolname in ('anon','authenticated','service_role') and (
        has_function_privilege(rolname,'private.seeker_check_in(uuid)','execute')
        or has_function_privilege(rolname,'private.seeker_objectives(uuid)','execute')
        or has_function_privilege(rolname,'private.seeker_rewards(uuid)','execute')
        or has_function_privilege(rolname,'private.seeker_claim(uuid,text)','execute')
        or has_table_privilege(rolname,'private.seeker_checkins','insert,select,update,delete,truncate')
        or has_table_privilege(rolname,'private.seeker_claims','insert,select,update,delete,truncate'))`);
    assert.deepEqual(access.rows,[]);
    await owner.query('update public.player_saves set payload=$1 where user_id=$2',[
      snapshot({monsterHunterMissions:'{"scans":999,"club":999,"streak":99,"community":true}'}),ids.alice]);
    const w=await wallet();
    assert.deepEqual(w.rewards.map(r=>[r.id,r.progress,r.goal,r.amount,r.claimed]),[
      ['streak',1,7,10,false],['weekly',0,10,25,false],['monthly',0,30,50,false],
      ['club',0,3,50,false],['community',0,1,25,false]]);
    for (const r of w.rewards) {
      assert.deepEqual(Object.keys(r).sort(),['amount','claimed','description','goal','id','progress','title']);
      assert.equal((await claim(r.id,0)).status,'unavailable');
    }
    assert.equal((await wallet()).balance,0);
  });

  await scenario('UTC streaks advance once per day, reset after gaps and preserve uncollected rewards',async()=>{
    await Promise.all([wallet(),wallet()]);
    assert.equal(reward(await wallet(),'streak').progress,1);
    await owner.query(`update private.seeker_checkins set last_day=${today}-2,streak=6`);
    assert.equal(reward(await wallet(),'streak').progress,1);
    await owner.query(`update private.seeker_checkins set last_day=${today}-1,streak=6`);
    assert.equal(reward(await wallet(),'streak').progress,7);
    await owner.query('update private.seeker_checkins set last_day=last_day-1; update private.seeker_claims set period=period-1');
    assert.equal(reward(await wallet(),'streak').progress,7);
    const request=randomUUID();
    const both=await Promise.all([claim('streak',0,request),claim('streak',0,request)]);
    assert.deepEqual(both.map(r=>r.status).sort(),['claimed','replayed']);
    assert.equal((await claim('streak',1)).status,'unavailable');
    const w=await wallet();
    assert.equal(w.balance,10);
    assert.equal(reward(w,'streak').progress,1);
    await owner.query(`update private.seeker_checkins set last_day=${today}-1,streak=6`);
    await wallet();
    assert.equal((await claim('streak',1)).balance,20);
    assert.equal(reward(await wallet(),'streak').claimed,true);
    assert.equal((await wallet('bob')).balance,0);
  });

  await scenario('weekly scans and monthly distinct barcodes use UTC receipts and atomic credits',async()=>{
    const seed=(first,last,offset=0,user='alice')=>owner.query(`
      insert into private.scanner_random_receipts (user_id,barcode,scan_day,request_id,reward_code)
      select $1,lpad(n::text,13,'0'),${today}+$4::integer,gen_random_uuid(),'029977'||lpad(n::text,7,'0')
      from generate_series($2::int,$3::int) n`,[ids[user],first,last,offset]);
    await seed(1,30,-40);
    await seed(31,31,1);
    await seed(32,61,0,'bob');
    assert.equal(reward(await wallet(),'monthly').progress,0);
    assert.equal(reward(await wallet(),'weekly').progress,0);
    await seed(62,90);
    await owner.query(`insert into private.scanner_random_receipts(user_id,barcode,scan_day,request_id,reward_code)
      values ($1,'0000000000062',${today}-1,gen_random_uuid(),'0299770000092')`,[ids.alice]);
    assert.equal(reward(await wallet(),'monthly').progress,29);
    assert.equal((await claim('monthly',0)).status,'unavailable');
    await owner.query('alter table private.seeker_token_ledger add constraint simulate_failed_credit check(amount<0) not valid');
    try {
      await assert.rejects(claim('weekly',0),{code:'23514'});
    } finally {
      await owner.query('alter table private.seeker_token_ledger drop constraint simulate_failed_credit');
    }
    assert.equal(reward(await wallet(),'weekly').claimed,false);
    const results=await Promise.all([claim('weekly',0),claim('weekly',0)]);
    assert.deepEqual(results.map(w=>w.status).sort(),['changed','claimed']);
    assert.equal((await claim('weekly',1)).status,'unavailable');
    await seed(91,91);
    const w=await claim('monthly',1);
    assert.equal(w.balance,75);
    assert.equal(w.version,2);
    assert.equal(reward(w,'weekly').claimed,true);
    assert.equal(reward(w,'monthly').claimed,true);
    assert.equal((await claim('monthly',2)).status,'unavailable');
  });

  await scenario('club ST requires actual boss damage on distinct UTC days within the month',async()=>{
    const clubs=[randomUUID(),randomUUID()];
    try {
      for (const club of clubs) {
        await owner.query("insert into hunter_clubs.clubs(id,name) values ($1,'Test club')",[club]);
        await owner.query('insert into hunter_clubs.boss_weeks(club_id,week_number) values ($1,0)',[club]);
        await owner.query(`insert into hunter_clubs.boss_attempts(club_id,week_number,hunter_id,battle_day,damage)
          values ($1,0,$2,${today},1),($1,0,$2,${today}-1,0),($1,0,$2,${today}+1,1),
                 ($1,0,$2,${today}-40,10),($1,0,$3,${today}-1,1)`,[club,ids.alice,ids.bob]);
      }
      assert.equal(reward(await wallet(),'club').progress,1);
      assert.equal((await claim('club',0)).status,'unavailable');
      await owner.query(`update hunter_clubs.boss_attempts set damage=10 where club_id=$1 and hunter_id=$2`,[clubs[0],ids.alice]);
      await owner.query(`insert into hunter_clubs.boss_attempts(club_id,week_number,hunter_id,battle_day,damage)
        values ($1,0,$2,${today}-2,10)`,[clubs[0],ids.alice]);
      const days=(await owner.query(`select least(3,extract(day from ${today})::integer) n`)).rows[0].n;
      assert.equal(reward(await wallet(),'club').progress,days);
      assert.equal((await claim('club',0)).balance,days===3?50:0);
    } finally {
      await owner.query('delete from hunter_clubs.clubs where id=any($1::uuid[])',[clubs]);
    }
  });

  await scenario('Community Hunt ST needs a successful hunt and a matching personal scan in its week',async()=>{
    const schedule=(await owner.query('select starts_at,goal from community_hunts.schedule')).rows[0];
    try {
      await owner.query(`update community_hunts.schedule set starts_at=(${today}-8)::timestamp at time zone 'UTC',goal=2`);
      const submit=(user,barcode)=>asUser(user,async c=>(await c.query(
        'select public.contribute_community_hunt($1) as outcome',[barcode])).rows[0].outcome);
      // Week 1 is Fire. Hypnook uses Earth in this four-type mode.
      // The other fixtures resolve to Fire under all three scanner rosters.
      assert.equal(await submit('bob','0299770001854'),'ineligible');
      assert.equal(await submit('bob','0299770002264'),'counted');
      await owner.query(`insert into private.scanner_random_receipts(user_id,barcode,scan_day,request_id,reward_code)
        values ($1,'5912340000266',${today},gen_random_uuid(),'0299770002264'),
               ($2,'5912340000266',${today}-8,gen_random_uuid(),'0299770002646')`,[ids.bob,ids.alice]);
      assert.equal((await claim('community',0,randomUUID(),'bob')).status,'unavailable');
      assert.equal(await submit('alice','5912340000266'),'counted');
      assert.equal((await claim('community',0)).status,'unavailable');
      assert.equal((await claim('community',0,randomUUID(),'bob')).balance,25);
      await owner.query(`insert into private.scanner_random_receipts(user_id,barcode,scan_day,request_id,reward_code)
        values ($1,'5912340000266',${today},gen_random_uuid(),'0299770002714')`,[ids.alice]);
      assert.equal((await claim('community',0)).balance,25);
      assert.equal((await claim('community',1)).status,'unavailable');
    } finally {
      await owner.query('update community_hunts.schedule set starts_at=$1,goal=$2',[schedule.starts_at,schedule.goal]);
      await owner.query("delete from community_hunts.discoveries where week_number=1 and barcode in ('0299770002264','5912340000266')");
    }
  });
}
