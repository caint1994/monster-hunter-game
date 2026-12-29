// Disposable PostgreSQL only. No real customers, transactions or credentials.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {checkStripeSandboxDb} from './stripe-sandbox-db.mjs';

export async function checkSeekerTokens({check,owner,ids,asUser,rpc,row,snapshot,send,newClient}) {
  await checkStripeSandboxDb({check,owner,ids,row,newClient});
  const denied={code:'42501'}, invalid={code:'22023'};
  const wallet=(user='alice')=>rpc(user,'scanborn_seeker_wallet',[ids[user]]);
  const spend=(item,version,id=randomUUID(),user='alice')=>
    rpc(user,'scanborn_spend_tokens',[ids[user],item,id,version]);
  const creditSQL='select private.scanborn_credit_seeker_pack($1,$2,$3) receipt';
  const credit=async(pack,ref=randomUUID(),user='alice',client=owner)=>
    (await client.query(creditSQL,[ids[user]||user,pack,ref])).rows[0].receipt;
  const stones=()=>rpc('alice','scanborn_radiant_stones',[ids.alice]).then(Number);
  const empty={balance:0,version:0,history:[]};

  await check('ST wallets are account-bound, never issued by saves, gifts, clients or metadata',async()=>{
    const args=[ids.alice,'stone',randomUUID(),0];
    for(const user of ['unverified','anonymous','banned','deleted']){
      await assert.rejects(wallet(user),denied);
      await assert.rejects(spend('stone',0,randomUUID(),user),denied);
      await assert.rejects(credit('st_100',randomUUID(),user),denied);
    }
    for(const [user,role] of [[null,'anon'],[randomUUID(),'authenticated'],['bob','authenticated']]){
      await assert.rejects(rpc(user,'scanborn_seeker_wallet',[ids.alice],role),denied);
      await assert.rejects(rpc(user,'scanborn_spend_tokens',args,role),denied);
    }
    await assert.rejects(asUser(null,async c=>{
      await c.query("select set_config('request.jwt.claims','{}',true)");
      return c.query('select public.scanborn_seeker_wallet($1)',[ids.alice]);
    }),denied);
    for(const user of ['alice','developer']){
      await assert.rejects(asUser(user,c=>credit('st_100',randomUUID(),'alice',c)),denied);
      await assert.rejects(asUser(user,c=>c.query('select * from private.seeker_token_ledger')),denied);
      await assert.rejects(asUser(user,c=>c.query('delete from private.seeker_token_ledger')),denied);
    }
    const access=await owner.query(`
      select rolname from pg_roles where rolname in ('anon','authenticated','service_role')
      and (has_function_privilege(rolname,'private.scanborn_credit_seeker_pack(uuid,text,text)','execute')
      or has_table_privilege(rolname,'private.seeker_token_ledger','insert,select,update,delete,truncate'))`);
    assert.deepEqual(access.rows,[]);
    const boundaries=await owner.query(`select
      (select relrowsecurity from pg_class where oid='private.seeker_token_ledger'::regclass) as rls,
      (select count(*)::integer from pg_proc where pronamespace='public'::regnamespace
        and proname in ('scanborn_seeker_wallet','scanborn_spend_tokens') and not prosecdef) as wrappers`);
    assert.deepEqual(boundaries.rows,[{rls:true,wrappers:2}]);
    await assert.rejects(send([{type:'item',itemId:'seekerTokens',quantity:1}]));
    await owner.query('update public.player_saves set payload=$1 where user_id=$2',
      [snapshot({monsterHunterEconomy:'{"coins":12345,"tokens":7000}',monsterInventory:'{"seekerTokens":100}'}),ids.alice]);
    assert.deepEqual(await wallet(),empty);
    assert.deepEqual(await spend('stone',0),{...empty,status:'insufficient'});
    assert.equal(await stones(),0);
  });

  await check('fixed packs reconcile once across users and keep ten recent entries in version order',async()=>{
    for(const pack of [null,'','100','st_1','st_10000','st_100 '])await assert.rejects(credit(pack),invalid);
    for(const ref of [null,'','  ',' test','test\n','x'.repeat(257)])await assert.rejects(credit('st_100',ref),invalid);
    const ref=randomUUID(),second=await newClient();
    try{
      assert.deepEqual((await Promise.all([credit('st_100',ref),credit('st_100',ref,'alice',second)])).sort(),
        ['credited','replayed']);
      await Promise.all([credit('st_550'),credit('st_1200',randomUUID(),'alice',second)]);
    }finally{await second.end()}
    await assert.rejects(credit('st_550',ref),invalid);
    await assert.rejects(credit('st_100',ref,'bob'),invalid);
    assert.deepEqual(await wallet('bob'),empty);
    const packs=[2600,7000,100,550,1200,2600,7000,100,550,1200];
    for(const units of packs)assert.equal(await credit('st_'+units),'credited');
    const view=await wallet();
    assert.equal(view.balance,1850+packs.reduce((a,b)=>a+b));
    assert.equal(view.version,13);
    assert.deepEqual(view.history.map(h=>h.amount),packs.reverse());
    for(const h of view.history){
      assert.deepEqual(Object.keys(h).sort(),['amount','at','kind']);
      assert.equal(h.kind,'credit');
      assert.ok(Number.isFinite(Date.parse(h.at)));
    }
    assert.equal(await credit('st_100',ref),'replayed');
    assert.deepEqual(await wallet(),view);
    const retired=randomUUID(),oldRef=randomUUID();
    await owner.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[retired]);
    await credit('st_100',oldRef,retired);
    await owner.query('delete from auth.users where id=$1',[retired]);
    await assert.rejects(credit('st_100',oldRef,'bob'),invalid);
  });

  await check('stone exchange is atomic, replay-safe, and separate from the one-time Sky Vault reward',async()=>{
    await credit('st_1200');
    const specimen={...JSON.parse((await row()).payload.data.monsterCollection)[0],name:'Riptalon'};
    await owner.query('update public.player_saves set payload=$1 where user_id=$2',
      [snapshot({monsterCollection:JSON.stringify([specimen])}),ids.alice]);
    const before=await row(), request=randomUUID();
    for(const args of [[null,1],['crest',1],['STONE',1],['stone',-1],['stone',null],['stone',1,null]])
      await assert.rejects(spend(...args),invalid);
    assert.equal((await spend('stone',0)).status,'changed');
    assert.equal(await stones(),0);
    const responses=await Promise.all([spend('stone',1,request),spend('stone',1,request),spend('stone',1,request)]);
    assert.deepEqual(responses.map(r=>r.status).sort(),['replayed','replayed','spent']);
    assert.ok(responses.every(r=>r.balance===200&&r.version===2));
    await assert.rejects(spend('energy',1,request),invalid);
    assert.equal((await spend('stone',2)).status,'insufficient');
    assert.equal(await stones(),1);
    const story='story:krakenor:'+ids.alice;
    await owner.query('insert into private.radiant_stones(purchase_unit,user_id) values($1,$2)',[story,ids.alice]);
    assert.equal(await stones(),2);
    assert.deepEqual(await row(),before);
    const result=await rpc('alice','scanborn_use_radiant_stone',[ids.alice,specimen.barcode,7]);
    assert.deepEqual(result,{status:'converted',revision:8});
    assert.equal(await stones(),1);
    assert.equal((await owner.query('select purchase_unit from private.radiant_stones where spent_at is null')).rows[0].purchase_unit,story);
    await credit('st_550');
    const replay=await spend('stone',1,request);
    assert.equal(replay.status,'replayed');
    assert.equal(replay.balance,750);
    assert.deepEqual(replay.history.map(h=>[h.kind,h.amount]),[['credit',550],['stone',-1000],['credit',1200]]);
    assert.equal(await stones(),1);
    assert.deepEqual(await wallet('bob'),empty);
  });

  await check('concurrent fresh spend IDs on one wallet version cannot both spend',async()=>{
    await credit('st_2600');
    const results=await Promise.all([spend('stone',1),spend('stone',1),spend('stone',1)]);
    assert.deepEqual(results.map(r=>r.status).sort(),['changed','changed','spent']);
    assert.ok(results.every(r=>r.version===2&&r.balance===1600));
    assert.equal(await stones(),1);
    assert.equal((await spend('stone',2)).balance,600);
    assert.equal(await stones(),2);
  });

  await check('a failed ledger write rolls back fulfilment and leaves the same request retryable',async()=>{
    await credit('st_1200');
    const before=await wallet(), request=randomUUID();
    await owner.query("alter table private.seeker_token_ledger add constraint test_block check(kind='credit') not valid");
    try{await assert.rejects(spend('stone',1,request),{code:'23514',constraint:'test_block'});}
    finally{await owner.query('alter table private.seeker_token_ledger drop constraint test_block');}
    assert.deepEqual(await wallet(),before);
    assert.equal(await stones(),0);
    assert.equal((await spend('stone',1,request)).status,'spent');
    assert.equal(await stones(),1);
  });

  await check('scanner refills respect regeneration, full batteries, unlimited accounts and retry safety',async()=>{
    // The scanner table and helper predate the repository migrations. Exercise
    // the same lock, 50-charge cap and 20-minute tick as the scanner fixture.
    await owner.query(`
      create table private.scanner_energy(user_id uuid primary key, energy integer not null
        check(energy between 0 and 50), updated_at timestamptz not null default now());
      create function private.scanner_energy_state() returns jsonb language plpgsql set search_path='' as $$
      declare charge integer; last_tick timestamptz;
      begin
        if auth.uid()='${ids.developer}' then
          return jsonb_build_object('energy',50,'capacity',50,'developer',true,'next_at',null);
        end if;
        select energy,updated_at into strict charge,last_tick from private.scanner_energy
          where user_id=auth.uid() for update;
        charge:=least(50,charge+floor(extract(epoch from (statement_timestamp()-last_tick))/1200)::integer);
        update private.scanner_energy set energy=charge where user_id=auth.uid();
        return jsonb_build_object('energy',charge,'capacity',50,'developer',false,'next_at',null);
      end $$;`);
    const charge=async()=> (await owner.query('select energy from private.scanner_energy where user_id=$1',[ids.alice])).rows[0].energy;
    await credit('st_100',randomUUID(),'developer');
    assert.equal((await spend('energy',1,randomUUID(),'developer')).status,'full');
    assert.equal((await wallet('developer')).balance,100);
    await owner.query("insert into private.scanner_energy values ($1,49,now()-interval '21 min')",[ids.alice]);
    await credit('st_100');
    const before=await wallet();
    assert.equal((await spend('energy',1)).status,'full');
    assert.equal(await charge(),50);
    assert.deepEqual(await wallet(),before);
    await owner.query('update private.scanner_energy set energy=8,updated_at=now()');
    const id=randomUUID(),receipt=await spend('energy',1,id);
    assert.equal(receipt.status,'spent');
    assert.equal(receipt.balance,58);
    assert.equal(receipt.history[0].amount,-42);
    assert.equal(await charge(),50);
    await owner.query('update private.scanner_energy set energy=49');
    assert.equal((await spend('energy',1,id)).status,'replayed');
    assert.equal(await charge(),49);
    assert.equal((await spend('energy',2)).balance,57);
    assert.equal(await charge(),50);
    await owner.query('update private.scanner_energy set energy=0');
    assert.equal((await spend('energy',3)).balance,7);
    await owner.query('update private.scanner_energy set energy=3');
    assert.equal((await spend('energy',4)).status,'insufficient');
    assert.equal(await charge(),3);
  });

  await check('quoted refills charge only missing energy, respect the quote and retry once',async()=>{
    const refill=(price,id=randomUUID(),version=1,user='alice')=>
      rpc(user,'scanborn_refill_scanner',[ids.alice,id,version,price]);
    await credit('st_100');
    await owner.query('update private.scanner_energy set energy=47,updated_at=now()');
    await assert.rejects(refill(3,randomUUID(),1,'bob'),denied);
    for(const value of [null,0,51])await assert.rejects(refill(value),invalid);
    assert.equal((await refill(2)).status,'changed');
    assert.equal((await wallet()).balance,100);
    await owner.query("update private.scanner_energy set updated_at=now()-interval '21 min'");
    const id=randomUUID(),responses=await Promise.all([refill(3,id),refill(3,id)]);
    assert.deepEqual(responses.map(r=>r.status).sort(),['replayed','spent']);
    assert.ok(responses.every(r=>r.balance===98 && r.history[0].amount===-2 && r.shards===0));
    assert.equal((await refill(3,randomUUID(),2)).status,'full');
    await owner.query('update private.scanner_energy set energy=49');
    assert.equal((await refill(1,randomUUID(),2)).balance,97);
    assert.equal((await spend('energy',3)).status,'full');
  });
}
