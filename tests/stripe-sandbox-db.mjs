// Called by the disposable PostgreSQL suite in developer-gifting-db.test.mjs.
// Uses that suite's synthetic users, private tables and loopback connections.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

const invalid = {code:'22023'}, denied = {code:'42501'};
const session = () => 'cs_test_' + randomUUID().replaceAll('-', '');
const packs = [
  ['st_100',99,100], ['st_550',499,550], ['st_1200',999,1200],
  ['st_2600',1999,2600], ['st_7000',4999,7000]
];

function api(client) {
  const call = async (sql, args) => (await client.query(sql, args)).rows[0].result;
  return {
    order: (...args) => call('select public.scanborn_test_order($1,$2,$3) result',args),
    attach: (...args) => call('select public.scanborn_test_attach($1,$2,$3,$4) result',args),
    event: (...args) => call('select public.scanborn_test_event($1,$2,$3,$4,$5) result',args),
    wallet: (...args) => call(args.length === 1 ? 'select public.scanborn_test_wallet($1) result'
      : 'select public.scanborn_test_wallet($1,$2) result',args)
  };
}

export async function checkStripeSandboxDb({check,owner,ids,row,newClient}) {
  const {alice,bob} = ids;
  const run = (name,fn) => check('Stripe sandbox: ' + name, async () => {
    await owner.query('truncate private.stripe_test_orders');
    await fn();
  });
  const first = await newClient(), second = await newClient();
  try {
    await first.query('set role service_role');
    await second.query('set role service_role');
    const a = api(first), b = api(second);
    const start = async (user=alice,pack='st_100') => {
      const id = randomUUID(), sid = session();
      await a.order(user,id,pack);
      await a.attach(user,id,pack,sid);
      return [id,pack,sid];
    };

    await run('only service RPCs can access orders, and no API role can write directly',async () => {
      const {rows} = await owner.query(`
        select rolname,
          has_table_privilege(rolname,'private.stripe_test_orders','select,insert,update,delete,truncate') direct,
          (select count(*)::int from pg_proc where pronamespace='public'::regnamespace
            and proname in ('scanborn_test_order','scanborn_test_attach','scanborn_test_event','scanborn_test_wallet')
            and not prosecdef and has_function_privilege(rolname,oid,'execute')) wrappers,
          (select count(*)::int from pg_proc where pronamespace='scanborn_sandbox'::regnamespace
            and has_function_privilege(rolname,oid,'execute')) helpers
        from pg_roles where rolname in ('anon','authenticated','service_role') order by rolname`);
      assert.deepEqual(rows,[
        {rolname:'anon',direct:false,wrappers:0,helpers:0},
        {rolname:'authenticated',direct:false,wrappers:0,helpers:0},
        {rolname:'service_role',direct:false,wrappers:4,helpers:4}
      ]);
      assert.ok((await owner.query(`select relrowsecurity from pg_class
        where oid='private.stripe_test_orders'::regclass`)).rows[0].relrowsecurity);
      await assert.rejects(first.query('select * from private.stripe_test_orders'),denied);
      const order = await start();
      for (const role of ['anon','authenticated']) {
        await second.query('set role ' + role);
        await assert.rejects(b.order(alice,randomUUID(),'st_100'),denied);
        await assert.rejects(b.attach(alice,...order),denied);
        await assert.rejects(b.event(...order,'paid',99),denied);
        await assert.rejects(b.wallet(alice),denied);
      }
      await second.query('set role service_role');
      for (const user of [null,randomUUID(),ids.anonymous,ids.deleted,ids.unverified,ids.banned]) {
        await assert.rejects(a.order(user,randomUUID(),'st_100'),denied);
        await assert.rejects(a.attach(user,...order),denied);
        await assert.rejects(a.wallet(user),denied);
      }
      await owner.query("update auth.users set banned_until=now()+interval '1 day' where id=$1",[alice]);
      await assert.rejects(a.event(...order,'paid',99),denied);
    });

    await run('five GBP packs grant exact test credits and preserve saves and the live wallet',async () => {
      const save = await row();
      const live = async () => (await owner.query('select * from private.seeker_token_ledger')).rows;
      const before = await live();
      let balance = 0;
      const orders = [];
      for (const [pack,pence,tokens] of packs) {
        const id = randomUUID(), sid = session();
        const pending = {orderId:id,pack,status:'pending',sessionId:null};
        assert.deepEqual(await a.order(alice,id,pack),pending);
        assert.deepEqual(await a.attach(alice,id,pack,sid),{...pending,sessionId:sid});
        await assert.rejects(a.event(id,pack,sid,'paid',pence+1),invalid);
        assert.equal((await a.wallet(alice)).balance,balance);
        balance += tokens;
        assert.deepEqual(await a.event(id,pack,sid,'paid',pence),{status:'paid',balance});
        const receipt = {...pending,sessionId:sid,status:'paid'};
        assert.deepEqual(await a.order(alice,id,pack),receipt);
        assert.deepEqual((await a.wallet(alice,id)).order,receipt);
        orders.unshift(id);
      }
      const view = await a.wallet(alice);
      assert.equal(view.balance,11450);
      assert.equal(view.order,null);
      assert.deepEqual(view.history.map(h => h.orderId),orders);
      for (const h of view.history) {
        assert.deepEqual(Object.keys(h).sort(),['createdAt','orderId','pack','status']);
        assert.ok(Number.isFinite(Date.parse(h.createdAt)));
      }
      assert.deepEqual(await a.wallet(bob,orders[0]),{balance:0,order:null,history:[]});
      assert.deepEqual(await row(),save);
      assert.deepEqual(await live(),before);
    });

    await run('failed, expired and cancelled attempts do not grant tokens, a retry can succeed',async () => {
      const decline = await start(), cancel = await start(), expiry = await start();
      const expect = async (order,event,status=event,balance=0) =>
        assert.deepEqual(await a.event(...order,event,99),{status,balance});
      await expect(decline,'failed');
      await expect(decline,'failed');
      await expect(cancel,'cancelled');
      await expect(cancel,'expired','cancelled');
      await expect(expiry,'expired');
      await expect(expiry,'failed','expired');
      await expect(expiry,'cancelled');
      assert.equal((await a.wallet(alice)).balance,0);
      await expect(decline,'paid','paid',100);
      for (const status of ['failed','expired','cancelled','paid']) await expect(decline,status,'paid',100);
      await expect(cancel,'paid','paid',200);
    });

    await run('invalid or reassigned IDs, packs, sessions and events fail closed',async () => {
      const id = randomUUID(), pack = 'st_100', sid = session();
      for (const bad of [null,'','st_1','st_100 ','ST_100']) await assert.rejects(a.order(alice,id,bad),invalid);
      await assert.rejects(a.order(alice,null,pack),invalid);
      await a.order(alice,id,pack);
      await assert.rejects(a.order(bob,id,pack),invalid);
      await assert.rejects(a.order(alice,id,'st_550'),invalid);
      await assert.rejects(a.event(id,pack,sid,'paid',99),invalid);
      for (const bad of [null,'','cs_live_x','cs_test_','cs_test_x ','cs_test_'+'x'.repeat(250)]) {
        await assert.rejects(a.attach(alice,id,pack,bad),invalid);
      }
      await assert.rejects(a.attach(bob,id,pack,sid),invalid);
      await assert.rejects(a.attach(alice,id,'st_550',sid),invalid);
      await a.attach(alice,id,pack,sid);
      await assert.rejects(a.attach(alice,id,pack,session()),invalid);
      const other = randomUUID();
      await a.order(bob,other,pack);
      await assert.rejects(a.attach(bob,other,pack,sid),invalid);
      for (const args of [
        [other,pack,sid,'paid',99], [id,'st_550',sid,'paid',499], [id,pack,session(),'paid',99],
        [id,pack,sid,'pending',99], [id,pack,sid,'paid',null], [id,pack,sid,null,99]
      ]) await assert.rejects(a.event(...args),invalid);
      assert.equal((await a.wallet(alice)).balance,0);
      assert.equal((await a.wallet(bob)).balance,0);
    });

    await run('concurrent replays and transaction rollback preserve one immutable receipt',async () => {
      const id = randomUUID(), pack = 'st_550', sid = session();
      const args = [id,pack,sid,'paid',499];
      for (const [fn,params] of [['order',[alice,id,pack]],['attach',[alice,id,pack,sid]]]) {
        const results = await Promise.all([a[fn](...params),b[fn](...params)]);
        assert.deepEqual(results[0],results[1]);
      }
      await first.query('begin');
      try {
        assert.deepEqual(await a.event(...args),{status:'paid',balance:550});
      } finally { await first.query('rollback'); }
      assert.equal((await a.wallet(alice)).balance,0);
      const results = await Promise.all([a.event(...args),b.event(...args)]);
      assert.deepEqual(results,[{status:'paid',balance:550},{status:'paid',balance:550}]);
      const receipt = async () => (await owner.query('select * from private.stripe_test_orders')).rows;
      const before = await receipt();
      assert.equal(before.length,1);
      assert.ok(before[0].paid_at);
      await a.attach(alice,id,pack,sid);
      await a.event(...args);
      assert.deepEqual(await receipt(),before);
      const another = await start();
      const third = await start();
      const balances = await Promise.all([a.event(...another,'paid',99),b.event(...third,'paid',99)]);
      assert.deepEqual(balances.map(r => r.balance).sort(),[650,750]);
    });

    await run('deleted users cannot donate a replayable ID or session to another account',async () => {
      const retired = randomUUID();
      await owner.query('insert into auth.users(id,email_confirmed_at) values ($1,now())',[retired]);
      const [id,pack,sid] = await start(retired);
      await a.event(id,pack,sid,'paid',99);
      await owner.query('delete from auth.users where id=$1',[retired]);
      await assert.rejects(a.event(id,pack,sid,'paid',99),denied);
      await assert.rejects(a.order(bob,id,pack),invalid);
      const next = randomUUID();
      await a.order(bob,next,pack);
      await assert.rejects(a.attach(bob,next,pack,sid),invalid);
      assert.equal((await a.wallet(bob)).balance,0);
    });

    await run('rate limits are atomic and scoped per account, retries stay available',async () => {
      const oldest = await start();
      await a.event(...oldest,'paid',99);
      const more = () => [alice,randomUUID(),'st_100'];
      for (let i=0;i<18;i++) await a.order(...more());
      const results = await Promise.allSettled([a.order(...more()),b.order(...more())]);
      assert.equal(results.filter(r => r.status === 'fulfilled').length,1);
      assert.equal(results.find(r => r.status === 'rejected').reason.code,'54000');
      assert.equal((await a.order(alice,oldest[0],oldest[1])).status,'paid');
      assert.equal((await a.order(bob,randomUUID(),'st_100')).status,'pending');
      const view = await a.wallet(alice,oldest[0]);
      assert.equal(view.balance,100);
      assert.equal(view.history.length,10);
      assert.equal(view.order.status,'paid');
      await owner.query("update private.stripe_test_orders set created_at=now()-interval '11 minutes'");
      assert.equal((await a.order(...more())).status,'pending');
    });
  } finally {
    await Promise.all([first.end(),second.end()]);
  }
}
