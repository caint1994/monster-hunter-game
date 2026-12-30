// Private test process only. Never take a DSN, project, buyer or credentials
// from a caller. Each invocation creates and owns a new loopback cluster.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {applyMigration} from '../gifting/migrations.mjs';

const require=createRequire(new URL('../gifting/package.json',import.meta.url));
const {default:EmbeddedPostgres}=await import(pathToFileURL(require.resolve('embedded-postgres')));
const {Client,escapeLiteral}=require('pg');
const host='127.0.0.1';

async function freePort() {
  const server=createServer();
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,host,resolve));
  const {port}=server.address();
  await new Promise(resolve=>server.close(resolve));
  return port;
}

async function install(owner,user) {
  await owner.query(await readFile(new URL('../gifting/auth-fixture.sql',import.meta.url),'utf8'));
  const folder=new URL('../../supabase/migrations/',import.meta.url);
  for (const name of (await readdir(folder)).filter(n=>n.endsWith('.sql')).sort())
    await applyMigration(owner,name);

  // Require the pristine production lock and a completely empty test cluster.
  // Replace the constraint here only, never in a deployable migration.
  const {rows}=await owner.query(`
    select not accept_orders and purchase_terms_version is null
      and not exists (select from scanborn_payments.orders)
      and not exists (select from auth.users)
      and exists (select from pg_constraint where conrelid='scanborn_payments.orders'::regclass
        and conname='orders_session_id_check' and strpos(pg_get_constraintdef(oid),'^cs_live_')>0)
      as fresh from scanborn_payments.settings where singleton`);
  assert.deepEqual(rows,[{fresh:true}]);
  await owner.query(`
    alter table scanborn_payments.orders drop constraint orders_session_id_check,
      add constraint sandbox_session_only check (session_id ~ '^cs_test_[a-zA-Z0-9]{1,200}$');
    create table auth.sessions (id uuid primary key,user_id uuid references auth.users,not_after timestamptz);
    update scanborn_payments.settings set age_reviewed_until=now()+interval '1 day',
      reviewed_until=now()+interval '1 day';`);
  await owner.query(await readFile(new URL('./terms.sql',import.meta.url),'utf8'));
  await owner.query("insert into auth.users(id,email,email_confirmed_at) values($1,'buyer@scanborn.invalid',now())",[user.id]);
  await owner.query("insert into auth.sessions values($1,$2,now()+interval '1 day')",[user.sessionId,user.id]);

  // Simulate the trusted age service once. A new identity and approval are
  // required for each run. No runtime login can manufacture another approval.
  const age=async(operation,ref=null,session=null)=>(await owner.query(
    'select scanborn_payments.age_step($1,$2,$3,$4,$5) as result',
    [user.id,user.sessionId,operation,ref,session])).rows[0].result;
  const {ref,status}=await age('start'), session=randomUUID();
  assert.equal(status,'creating');
  assert.equal((await age('bind',ref,session)).status,'pending');
  assert.equal((await age('approved',ref,session)).status,'verified');
  await owner.query(`
    grant usage on schema scanborn_payments to sandbox_issuer,sandbox_verifier,sandbox_delivery,sandbox_reviewer;
    grant execute on function scanborn_payments.checkout_view(uuid,uuid,uuid),
      scanborn_payments.reserve(uuid,uuid,text),
      scanborn_payments.bind_session(uuid,uuid,text,text,integer,bigint,jsonb) to sandbox_issuer;
    grant execute on function scanborn_payments.order_state(text,uuid),
      scanborn_payments.mark_expired(uuid,text,text,integer,bigint),
      scanborn_payments.recovery_page(uuid,integer,boolean),
      scanborn_payments.requested_page(uuid,integer),
      scanborn_payments.reconcile_checked(uuid,text,text,integer,text,text,bigint,jsonb,text,boolean,text) to sandbox_verifier;
    grant execute on function scanborn_payments.claim_receipt(),
      scanborn_payments.read_receipt(uuid),scanborn_payments.finish_receipt(uuid,text) to sandbox_delivery;

    -- Private support can advance the case, never issue a refund. Lock the
    -- order while checking verifier evidence. A dispute or a zero balance
    -- alone does not establish that Stripe refunded the buyer.
    create function scanborn_payments.sandbox_review(ref uuid,stage text)
    returns boolean language plpgsql security definer set search_path='' as $$
    declare
      o scanborn_payments.orders;
    begin
      if stage is null or stage not in ('reviewing','closed') then return false; end if;
      select * into o from scanborn_payments.orders where order_id=ref
        and user_id is not null and credited_at is not null and session_id ~ '^cs_test_' for update;
      if not found then return false; end if;
      if stage='closed' and (o.review_st>0 or o.pence<>(
          select coalesce(sum(f.amount),0) from jsonb_to_recordset(o.facts) as f(kind text,status text,amount integer)
          where f.kind='refund' and f.status='succeeded'
      )) then return false; end if;
      return scanborn_payments.advance_refund_request(ref,stage);
    end $$;
    revoke all on function scanborn_payments.sandbox_review(uuid,text) from public,anon,authenticated,service_role;
    grant execute on function scanborn_payments.sandbox_review(uuid,text) to sandbox_reviewer;
    grant authenticated to sandbox_buyer;
    update scanborn_payments.settings set accept_orders=true where singleton;`);
}

export async function openSandboxDatabase() {
  const user=Object.freeze({id:randomUUID(),sessionId:randomUUID()});
  const port=await freePort(), marker=randomUUID();
  const directory=await mkdtemp(join(tmpdir(),'scanborn-test-wallet-'));
  const password=randomUUID();
  const postgres=new EmbeddedPostgres({
    databaseDir:directory,user:'postgres',password,port,persistent:false,
    authMethod:'scram-sha-256',onLog:()=>{},onError:()=>{},
    postgresFlags:['-h',host,'-c','unix_socket_directories=','-c','cluster_name='+marker]
  });
  const clients=new Set();
  let closing;
  async function connect(login,secret) {
    // Pin the pg defaults, including PGOPTIONS and replication, independently
    // of any PG* variables used for another project in the parent shell.
    const db=new Client({host,port,user:login,password:secret,database:'postgres',
      ssl:false,options:'-c timezone=UTC',replication:'false',application_name:'scanborn-test-wallet',
      connectionTimeoutMillis:5000,statement_timeout:15000});
    // The embedded cluster also handles SIGINT. It can terminate a socket
    // before close() drains it. Failed requests still reject their query.
    db.on('error',()=>{ if (!closing) console.warn('Test wallet disconnected'); });
    clients.add(db);
    await db.connect();
    const {rows}=await db.query(`select inet_server_addr()='127.0.0.1'
      and inet_server_port()=$1 and current_setting('cluster_name')=$2
      and current_user=$3 and current_database()='postgres' as isolated`,[port,marker,login]);
    assert.deepEqual(rows,[{isolated:true}]);
    return db;
  }
  function close() {
    return closing??=(async()=>{
      await Promise.allSettled([...clients].map(db=>db.end()));
      await postgres.stop();
      await rm(directory,{recursive:true,force:true});
    })();
  }
  try {
    await postgres.initialise();
    await postgres.start();
    const owner=await connect('postgres',password);
    const secrets={sandbox_issuer:randomUUID(),sandbox_verifier:randomUUID(),sandbox_buyer:randomUUID(),
      sandbox_delivery:randomUUID(),sandbox_reviewer:randomUUID()};
    for (const [role,key] of Object.entries(secrets))
      await owner.query('create role '+role+' login password '+escapeLiteral(key));
    await install(owner,user);
    const {rows:[{terms}]}=await owner.query('select scanborn_payments.purchase_terms() as terms');
    assert.equal(terms.version,'UK-02');
    Object.freeze(terms);
    await owner.end();
    clients.delete(owner);

    // Use distinct logins, not a privileged connection with SET ROLE.
    const privateClient=async role=>{
      const db=await connect(role,secrets[role]);
      return Object.freeze({query:(sql,args)=>db.query(sql,args)});
    };
    const issuer=await privateClient('sandbox_issuer');
    const verifier=await privateClient('sandbox_verifier');
    const delivery=await privateClient('sandbox_delivery');
    const reviewer=await privateClient('sandbox_reviewer');
    const buyer=await connect('sandbox_buyer',secrets.sandbox_buyer);
    await buyer.query("select set_config('request.jwt.claim.sub',$1,false)",[user.id]);
    async function receipt(orderId) {
      if (!orderId) return null;
      const {rows:[{item}]}=await buyer.query(
        "select public.scanborn_purchase_history($1,null,$2)#>'{orders,0}' as item",[user.id,orderId]);
      if (item?.orderId!==orderId) return null;
      return {orderId,confirmation:item.confirmation??null,refundRequest:item.refundRequest??null};
    }
    async function refund(orderId,reason) {
      const {rows:[{request}]}=await buyer.query('select public.scanborn_request_refund($1,$2,$3) as request',
        [user.id,orderId,reason]);
      return request?receipt(orderId):null;
    }
    async function review(orderId,status) {
      const {rows:[{ok}]}=await reviewer.query('select scanborn_payments.sandbox_review($1,$2) as ok',[orderId,status]);
      return ok;
    }
    async function wallet() {
      // Read every page in one snapshot. Older pending orders must stay
      // reachable for cancellation after ten newer receipts have arrived.
      const {rows}=await buyer.query(`
        with recursive history(n,page) as (
          select 1,public.scanborn_purchase_history($1,null,null)
          union all
          select n+1,public.scanborn_purchase_history($1,(page->>'next')::uuid,null)
          from history where page->>'next' is not null
        )
        select case when n=1 then public.scanborn_ascension_wallet($1)->'balance' end as balance,
          page->'orders' as receipts from history order by n`,[user.id]);
      const receipts=rows.flatMap(row=>row.receipts).map(({orderId,pack,status,paymentReview})=>
        ({orderId,pack,status:paymentReview && status==='pending'?'review':status}));
      return {balance:rows[0].balance,userId:user.id,receipts};
    }
    return Object.freeze({issuer,verifier,delivery,terms,user,wallet,receipt,refund,review,close});
  } catch (error) {
    await close();
    throw error;
  }
}
