import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

export async function checkRecovery({check,owner,ids,wallet,open,pay,event,a,b,refund,enabled,sessions}) {
  const result = (s,status) => ({orderId:s.client_reference_id,status});
  const sweep = {includeSettled:true};
  const empty = {results:[],next:null};

  await check('recovery pages past a failed lookup and retries only outstanding bound orders',async()=>{
    const test = randomUUID(), sid = 'cs_test_'+test.replaceAll('-','');
    await owner.query('select public.scanborn_test_order($1,$2,$3)',[ids.alice,test,'st_550']);
    await owner.query('select public.scanborn_test_attach($1,$2,$3,$4)',[ids.alice,test,'st_550',sid]);
    await owner.query('select public.scanborn_test_event($1,$2,$3,$4,$5)',[test,'st_550',sid,'paid',499]);
    pay(await open('bob','st_7000',false));
    assert.deepEqual(await a.recover(sweep),empty);

    const [failed,paid,pending] = [await open(),await open(),await open()]
      .sort((x,y)=>x.client_reference_id.localeCompare(y.client_reference_id));
    pay(failed);
    pay(paid);
    sessions.delete(failed.id);
    const page = await a.recover({limit:2});
    assert.deepEqual(page,{results:[result(failed,'error'),result(paid,'credited')],next:paid.client_reference_id});
    assert.deepEqual(await b.recover({limit:1,after:page.next}),{results:[result(pending,'unpaid')],next:null});
    assert.equal((await wallet()).balance,100);
    sessions.set(failed.id,failed);
    assert.deepEqual(await b.recover(),{results:[result(failed,'credited'),result(pending,'unpaid')],next:null});
    assert.equal((await wallet()).balance,200);
    assert.equal((await wallet('bob')).balance,0);
    assert.equal(Number((await owner.query('select scanborn_sandbox.balance($1) as n',[ids.alice])).rows[0].n),550);
  });

  await check('recovery and simultaneous webhook delivery credit one buyer once while sales are closed',async()=>{
    const s = pay(await open('bob','st_2600'));
    await enabled(false);
    const [page,status] = await Promise.all([a.recover(sweep),b.receive(...event(s))]);
    assert.deepEqual([page.results[0].status,status].sort(),['credited','replayed']);
    assert.deepEqual(await a.recover(),empty);
    const buyer = await wallet('bob');
    assert.deepEqual([buyer.balance,buyer.version,(await wallet()).balance],[2600,1,0]);
    await assert.rejects(open(),{code:'42501'});
  });

  await check('a settled-order sweep catches a missing refund once',async()=>{
    const s = pay(await open('alice','st_1200'));
    assert.equal(await a.receive(...event(s)),'credited');
    refund(s,s.amount_total);
    assert.deepEqual(await a.recover(),empty);
    assert.equal((await wallet()).balance,1200);
    assert.deepEqual(await a.recover(sweep),{results:[result(s,'adjusted')],next:null});
    const adjusted = await wallet();
    assert.equal(adjusted.balance,0);
    assert.deepEqual(await b.recover(sweep),{results:[result(s,'replayed')],next:null});
    assert.equal((await wallet()).version,adjusted.version);
  });

  await check('a full refund before first delivery leaves no spendable tokens after recovery',async()=>{
    const s = pay(await open());
    refund(s,s.amount_total);
    const page = await a.recover();
    assert.equal(page.results[0].orderId,s.client_reference_id);
    assert.ok(['credited','adjusted'].includes(page.results[0].status));
    assert.equal((await wallet()).balance,0);
    assert.deepEqual(await b.recover(),empty);
    assert.deepEqual(await b.recover(sweep),{results:[result(s,'replayed')],next:null});
    assert.equal((await wallet()).balance,0);
  });

  await check('recovery rejects invalid bounds and cursors before touching the wallet',async()=>{
    const s = pay(await open());
    for (const opts of [{limit:0},{limit:101},{limit:1.5},{limit:'1'},{limit:null},
      {after:''},{after:s.id},{after:[s.client_reference_id]},{includeSettled:1},{includeSettled:'false'}])
      await assert.rejects(a.recover(opts));
    assert.equal((await wallet()).balance,0);
    assert.deepEqual(await a.recover({limit:100,after:null,includeSettled:false}),
      {results:[result(s,'credited')],next:null});
  });
}
