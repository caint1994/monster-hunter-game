// Called only by the embedded PostgreSQL suite, using synthetic identities.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const script = name => readFile(new URL('../supabase/operations/age-retention-'+name+'.sql',import.meta.url),'utf8');
const confirm = "select set_config('scanborn.age_prune_fixture',pg_current_xact_id()::text,true)";

export async function checkAgeRetention({test,owner,ids,clients,first,issuerA,review,logins}) {
  const [inspect,prune] = await Promise.all([script('review'),script('prune')]);
  const report = async () => (await owner.query(inspect)).rows[0];
  const rows = async table => (await owner.query('select * from scanborn_payments.'+table+' order by 1')).rows;
  const run = (name,exercise) => test('retention · '+name,async()=>{
    await owner.query('begin');
    try {
      await owner.query('delete from scanborn_payments.kws_receipts');
      await owner.query(`insert into scanborn_payments.age_checks
        (user_id,state,attempt,login_id,provider_session,kws_binding,deadline,window_start,starts,changed_at)
        values ($1,'pending',gen_random_uuid(),$2,gen_random_uuid(),repeat('a',64),
          now()-interval '1 minute',now()-interval '2 hours',3,now()-interval '16 minutes'),
        ($3,'declined',null,null,null,null,null,now()-interval '25 hours',1,now()-interval '23 hours'),
        ($4,'creating',gen_random_uuid(),gen_random_uuid(),null,null,now()+interval '14 minutes',now(),1,now()),
        ($5,'cancelled',null,null,null,null,null,now()-interval '26 hours',2,now()-interval '25 hours')`,
        [ids.alice,logins.alice,ids.bob,ids.developer,ids.unverified]);
      await owner.query(`insert into scanborn_payments.kws_receipts values
        (repeat('b',64),sha256(uuid_send(gen_random_uuid())),now()-interval '1 minute'),
        (repeat('c',64),sha256(uuid_send(gen_random_uuid())),now()+interval '5 minutes')`);
      await owner.query(`insert into scanborn_payments.purchase_grants
        (user_id,adult_verified_until,daily_pence,limits_version,revoked_at)
        values ($1,now()-interval '5 days',499,3,null),($2,now()-interval '1 day',99,2,now())`,
        [ids.alice,ids.unverified]);
      await exercise();
    } finally { await owner.query('rollback'); }
  });

  const before = {switches_closed:true,active_attempts:1,expired_references:1,stale_checks:1,
    protected_declines:1,protected_start_limits:1,protected_receipts:1,expired_receipts:1,
    expired_approvals:1,revocations:1};
  const after = {...before,expired_references:0,stale_checks:0,expired_receipts:0};

  await run('owner preflight reveals only counts and never changes data',async()=>{
    const snapshot = () => Promise.all(['age_checks','kws_receipts','purchase_grants'].map(rows));
    const original = await snapshot();
    assert.deepEqual(await report(),before);
    assert.deepEqual(await snapshot(),original);
    for (const db of [clients[0],first,issuerA]) {
      for (const sql of [inspect,prune,'select scanborn_payments.prune_age_checks()'])
        await assert.rejects(db.query(sql),{code:'42501'});
    }
  });

  await run('require fresh confirmation, closed switches and consistent retry windows',async()=>{
    const refuse = async (setup,code) => {
      await owner.query('savepoint guard');
      if (setup) await owner.query(setup);
      await assert.rejects(owner.query(prune),{code});
      await owner.query('rollback to guard');
      assert.deepEqual(await report(),before);
    };
    await refuse(null,'42501');
    await owner.query(confirm);
    for (const change of ['accept_orders=true','kws_id_only=true',"age_reviewed_until=now()+interval '1 day'"])
      await refuse('update scanborn_payments.settings set '+change,'55000');
    await refuse("update scanborn_payments.age_checks set window_start=now() where state='cancelled'",'55000');
  });

  await run('a concurrent gateway request stops cleanup without waiting or partial writes',async()=>{
    await clients[0].query('begin');
    try {
      await clients[0].query("select scanborn_payments.age_step($1,$2,'status',null,null)",
        [ids.developer,logins.developer]);
      await owner.query(confirm);
      await owner.query('savepoint busy');
      await assert.rejects(owner.query(prune),{code:'55P03'});
      await owner.query('rollback to busy');
      assert.deepEqual(await report(),before);
    } finally { await clients[0].query('rollback'); }
  });

  await run('expire only due data, preserve cooldowns, replay protection, limits and revocations',async()=>{
    const approvals = await rows('purchase_grants');
    const active = (await rows('age_checks')).find(x=>x.user_id===ids.developer);
    const protectedReceipt = (await rows('kws_receipts'))[1];
    await owner.query(confirm);
    await owner.query(prune);
    assert.deepEqual(await report(),after);
    await owner.query(prune);
    assert.deepEqual(await report(),after);
    assert.deepEqual(await rows('purchase_grants'),approvals);
    assert.deepEqual(await rows('kws_receipts'),[protectedReceipt]);
    const remaining = await rows('age_checks');
    assert.equal(remaining.length,3);
    assert.deepEqual(remaining.find(x=>x.user_id===ids.developer),active);
    const expired = remaining.find(x=>x.user_id===ids.alice);
    assert.equal(expired.state,'expired');
    for (const key of ['attempt','login_id','provider_session','kws_binding','deadline']) assert.equal(expired[key],null);
    await review();
    for (const [user,status] of [['alice','limited'],['bob','declined']]) {
      const result = await owner.query("select scanborn_payments.age_step($1,$2,'start',null,null) as response",
        [ids[user],logins[user]]);
      assert.deepEqual(result.rows[0].response,{status});
    }
  });
}
