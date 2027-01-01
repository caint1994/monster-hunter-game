// Run with node --test tests/egg-incubation-db.mjs after npm ci --prefix tests/gifting.
// Use only a disposable loopback database, never project credentials or a database URL.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import test from 'node:test';
import {pathToFileURL} from 'node:url';

const require = createRequire(new URL('./gifting/package.json', import.meta.url));
const {default: EmbeddedPostgres} = await import(pathToFileURL(require.resolve('embedded-postgres')));
const {Client} = require('pg');
const sql = path => readFile(new URL(path, import.meta.url), 'utf8');
const migration = await sql('../supabase/migrations/20270101191500_egg_incubation.sql');
const call = 'select public.scanborn_incubation_days() as result';
const denied = {code:'42501'};
const product = n => String(4000000000000+n);
const reward = n => '029977'+String(n).padStart(7,'0');

test('egg incubation on isolated PostgreSQL', {timeout:60000}, async t => {
  const listener=createServer();
  await new Promise((resolve,reject)=>{
    listener.once('error',reject);
    listener.listen(0,'127.0.0.1',resolve);
  });
  const port=listener.address().port;
  await new Promise(resolve=>listener.close(resolve));
  const dir=await mkdtemp(join(tmpdir(),'scanborn-incubation-'));
  const password=randomUUID();
  const db=new EmbeddedPostgres({databaseDir:join(dir,'data'),port,user:'postgres',password,
    persistent:false,postgresFlags:['-h','127.0.0.1','-c','unix_socket_directories='],onLog:()=>{}});
  const client=new Client({host:'127.0.0.1',port,user:'postgres',password,database:'postgres'});
  const query=(...args)=>client.query(...args);
  const first=async(...args)=>(await query(...args)).rows[0];
  const [alice,bob,unverified,anonymous,banned,deleted]=Array.from({length:6},()=>randomUUID());
  const asUser=async(id,statement=call,role='authenticated')=>{
    await query('begin read only');
    try {
      await query("select set_config('request.jwt.claim.sub',$1,true)",[id??'']);
      await query('set local role '+role);
      return (await first(statement)).result;
    } finally {await query('rollback');}
  };
  try {
    await db.initialise();
    await db.start();
    await client.connect();
    await query(await sql('gifting/auth-fixture.sql'));
    await query(await sql('../supabase/migrations/20261209222500_player_saves.sql'));
    // The v3 scanner was originally a standalone pre-migration patch.
    await query(`create table private.scanner_random_receipts (
      user_id uuid not null references auth.users(id) on delete cascade,
      barcode text not null check (barcode ~ '^[0-9]{13}$'),
      scan_day date not null, request_id uuid not null default gen_random_uuid(),
      reward_code text not null check (reward_code ~ '^029977[0-9]{7}$'),
      primary key (user_id,barcode,scan_day), unique (user_id,reward_code), unique (user_id,request_id)
    );
    alter table private.scanner_random_receipts enable row level security;
    set time zone 'Pacific/Kiritimati';
    set datestyle='SQL, DMY';`);
    await query(`insert into auth.users(id,email_confirmed_at,is_anonymous,banned_until,deleted_at)
      values ($1,now(),false,null,null),($2,now(),false,null,null),($3,null,false,null,null),
        ($4,now(),true,null,null),($5,now(),false,now()+interval '1 day',null),($6,now(),false,null,now())`,
      [alice,bob,unverified,anonymous,banned,deleted]);
    const {day}=await first("select to_char(statement_timestamp() at time zone 'UTC','YYYY-MM-DD') as day");
    const date=offset=>new Date(Date.parse(day+'T00:00:00Z')+offset*86400000).toISOString().slice(0,10);
    const empty={day,qualified:[],repeats:[],newProduct:false};
    let serial=0;
    async function scan(user,offset,...numbers){
      const codes=numbers.map(()=>reward(++serial));
      await query(`insert into private.scanner_random_receipts (user_id,scan_day,barcode,reward_code)
        select $1,$2,b,r from unnest($3::text[],$4::text[]) t(b,r)`,[user,date(offset),numbers.map(product),codes]);
      return codes;
    }
    const save=async(user,expansion={},monsters=[],ledger=[])=>query(`
      insert into public.player_saves (user_id,payload,schema_version) values ($1,$2,45)
      on conflict (user_id) do update set payload=excluded.payload,revision=player_saves.revision+1`,
      [user,{format:'monster-hunter',version:45,data:{
        monsterCollection:JSON.stringify(monsters),monsterDiscoveryExpansion:JSON.stringify(expansion),
        monsterRewardBarcodes:JSON.stringify(ledger)}}]);

    const known=await scan(alice,-9,1,2,3,4);
    await save(alice,{},[],known);
    await scan(alice,-7,1,2,3);
    // A lost response on a first-ever scan leaves a receipt but no grant.
    await scan(alice,-6,5,6);
    await scan(alice,-4,1,2,3,4);
    await scan(alice,-3,1,2);
    const firstScan=(await scan(alice,-2,1,2,3,5))[3];
    const nextScan=(await scan(alice,-1,5,2,3))[0];
    await scan(alice,0,4,2,3,1);
    await scan(alice,1,1,2,3,4,5,6);
    await query(migration);

    await t.test('only the authenticated, verified, active account can read its own summary',async()=>{
      for (const id of [null,randomUUID(),unverified,anonymous,banned,deleted])
        await assert.rejects(asUser(id),denied);
      for (const role of ['anon','service_role']) await assert.rejects(asUser(alice,call,role),denied);
      for (const table of ['scanborn_incubation_rollout','scanner_random_receipts'])
        await assert.rejects(asUser(alice,'select * from private.'+table),denied);
      await assert.rejects(asUser(alice,"select public.scanborn_incubation_days('"+bob+"'::uuid)"),{code:'42883'});
      assert.deepEqual(await asUser(bob),empty);
      await scan(bob,0,1);
      assert.deepEqual(await asUser(bob),{...empty,newProduct:true});
    });

    await t.test('deployment excludes prior days, includes prior product history and caps today at three',async()=>{
      assert.deepEqual(await asUser(alice),{...empty,repeats:[1,2,3].map(product)});
      await assert.rejects(scan(alice,0,1),{code:'23505'});
      const [latest]=await scan(alice,0,6);
      // Account rewards take their barcode from the receipt, even with a
      // missing or conflicting origin. Product 6 is newly discovered today.
      await save(alice,{scanOrigins:{[latest]:product(6),[firstScan]:product(5),[nextScan]:product(5),
        [known[0]]:product(6)},resolvedWildEncounters:[latest,nextScan],
        claims:{[firstScan]:{kind:'egg'}}},[],known);
      assert.deepEqual(await asUser(alice),{...empty,repeats:[1,2,3].map(product),newProduct:true});
    });

    await t.test('reapplying preserves rollout and excludes days with a first successful discovery',async()=>{
      await query('update private.scanborn_incubation_rollout set starts_on=$1',[date(-4)]);
      const before=await first('select * from public.player_saves where user_id=$1',[alice]);
      await query(migration);
      // Product 5 was first held on day -2 after the loss on day -6. Day -2
      // gets no bonus even though it also had three repeats. Day -1 qualifies.
      const expected={day,qualified:[date(-4),date(-1)],repeats:[1,2,3].map(product),newProduct:true};
      assert.deepEqual(await asUser(alice),expected);
      assert.deepEqual(await asUser(alice),expected);
      assert.deepEqual(await first('select * from public.player_saves where user_id=$1',[alice]),before);
    });

    await t.test('imports recognize held physical products, guest rewards and duplicate training',async()=>{
      const oldReceipts=await scan(bob,-60,31,32,33);
      await scan(bob,-3,11,12,13);
      await scan(bob,-2,14,15,16);
      await scan(bob,-1,17,18,19);
      await scan(bob,0,11,12,13);
      const origins=Object.fromEntries([12,13,14,15,16,17].map(n=>[reward(1000+n),product(n)]));
      await save(bob,{scanOrigins:origins,claims:{[reward(1012)]:{kind:'skin'}},
        resolvedWildEncounters:[reward(1013)],pendingWildBarcode:reward(1014)},
        [{barcode:product(11),donated:true,scannerReceipts:[reward(1015)]},{barcode:product(18)}],
        [reward(1016),product(19),...oldReceipts]);
      // Product 17 has only a dangling origin. Product 1 was scanned by Alice,
      // which cannot make Bob's first scan of it a repeat.
      assert.deepEqual(await asUser(bob),{day,qualified:[date(-3),date(-2)],
        repeats:[11,12,13].map(product),newProduct:true});
    });

    await t.test('only the latest 25 qualifying dates are returned in chronological order',async()=>{
      await query('update private.scanborn_incubation_rollout set starts_on=$1',[date(-55)]);
      for(let i=-50;i<=-10;i++)await scan(bob,i,31,32,33);
      assert.deepEqual((await asUser(bob)).qualified,
        [...Array.from({length:23},(_,i)=>date(i-32)),date(-3),date(-2)]);
    });
  } finally {
    await client.end();
    await db.stop();
    await rm(dir,{recursive:true,force:true});
  }
});
