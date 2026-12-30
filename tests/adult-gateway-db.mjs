// Real age and checkout handlers plus isolated Postgres. The fake network
// permits only an Auth fixture and an in-memory provider. No account secrets.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {ageRuntime} from '../supabase/functions/scanborn-age-check/service.mjs';
import {checkAdultCheckoutStaging} from './adult-checkout-staging.mjs';
import {checkAgeRetention} from './age-retention-db.mjs';
import {checkKwsGateway} from './kws-gateway-db.mjs';

const site='https://scanbornmonsters.com';
const auth='https://fixture.supabase.co';
const endpoint='https://age.yoti.com/api/v1/sessions';
const denied={code:'42501'};

export async function checkAdultGateway({check,newClient,owner,ids,issuerA,first,logins,setup,enabled,wallet,rpc,
    pay,event,packs,refund,notify,dispute}) {
  const clients=await Promise.all([newClient(),newClient()]);
  try {
    await owner.query(`create role age_fixture nologin;
      grant usage on schema scanborn_payments to age_fixture;
      grant execute on function scanborn_payments.age_step(uuid,uuid,text,uuid,uuid) to age_fixture;`);
    for (const db of clients) await db.query('set role age_fixture');
    const grants=()=>owner.query('select * from scanborn_payments.purchase_grants');
    const attempts=()=>owner.query('select * from scanborn_payments.age_checks');
    const access={action:'availability'};
    const review=()=>owner.query("update scanborn_payments.settings set age_reviewed_until=now()+interval '120 days'");
    const test=(label,fn)=>check('age check · '+label,async()=>{
      await owner.query('truncate scanborn_payments.purchase_grants,scanborn_payments.age_checks');
      await owner.query('update scanborn_payments.settings set age_reviewed_until=null');
      await enabled(false);
      try { await fn(); }
      finally { await owner.query('update scanborn_payments.settings set age_reviewed_until=null'); }
    });
    function fixture() {
      const sdk=randomUUID(),conditions={},records=new Map(),traffic=[];
      const env={SCANBORN_AGE_PROVIDER:'yoti',SCANBORN_AGE_CHECKS:'enabled',SUPABASE_URL:auth,SUPABASE_ANON_KEY:'sb_publishable_'+'Test'.repeat(8),
        SCANBORN_AGE_DATABASE_URL:'postgres://scanborn_age.fixture:fake@local.pooler.supabase.com:6543/postgres',
        SCANBORN_AGE_SDK_ID:sdk,SCANBORN_AGE_API_KEY:randomUUID()};
      const request=async(url,opts)=>{
        assert.equal(opts.redirect,'error');
        if (url===auth+'/auth/v1/user') {
          const claims=JSON.parse(Buffer.from(opts.headers.Authorization.split('.')[1],'base64url'));
          return Response.json({id:claims.sub,role:'authenticated',email_confirmed_at:'now',is_anonymous:false});
        }
        assert.ok(url.startsWith(endpoint));
        traffic.push(url);
        if (url===endpoint && opts.method==='POST') {
          const input=JSON.parse(opts.body);
          assert.ok(!Object.values(ids).some(v=>opts.body.includes(v)));
          assert.equal(input.type,'OVER');
          assert.equal(input.digital_id.threshold,18);
          assert.equal(input.digital_id.age_estimation_allowed,false);
          const item={id:randomUUID(),sdk_id:sdk,reference_id:input.reference_id,method:'DIGITAL_ID',
            type:'OVER',status:'PENDING',digital_id:input.digital_id,age:18,
            expires_at:new Date(Date.now()+890000).toISOString()};
          records.set(item.id,item);
          await conditions.create?.(item);
          return Response.json({id:item.id,status:'PENDING',expires_at:item.expires_at});
        }
        const item=records.get(url.split('/').at(-2));
        assert.equal(url,endpoint+'/'+item.id+'/result');
        await conditions.read?.(item);
        return Response.json(item);
      };
      const make=(i,options={})=>ageRuntime({env:key=>({...env,...options})[key],request,
        Pool:class {
          constructor(opts) {
            assert.equal(opts.user,'scanborn_age.fixture');
            assert.equal(opts.ssl.rejectUnauthorized,true);
          }
          on() {}
          query(sql,args) { return clients[i].query(sql,args); }
        }
      });
      const handlers=clients.map((_,i)=>make(i));
      async function send(action='status',{user='alice',login=logins[user],body={},handler=handlers[0],
          expected=200,origin=site}={}) {
        const claims={sub:ids[user],role:'authenticated',session_id:login,exp:Math.floor(Date.now()/1000)+300};
        const token='Bearer fake.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.signed';
        const res=await handler(new Request(auth+'/functions/v1/scanborn-age-check',{method:'POST',
          headers:{Origin:origin,Authorization:token,'Content-Type':'application/json'},
          body:JSON.stringify({expectedUser:ids[user],action,...(action==='start'?{consent:true}:{}),...body})}));
        assert.equal(res.status,expected);
        assert.equal(res.headers.get('cache-control'),'no-store');
        const data=await res.json();
        assert.ok(Object.keys(data).every(k=>k==='status'||k==='url'&&action==='start'||k==='until'&&data.status==='verified'));
        return data;
      }
      const start=async()=>{
        const result=await send('start');
        assert.equal(result.status,'pending');
        const item=records.get(new URL(result.url).searchParams.get('sessionId'));
        assert.ok(item);
        return item;
      };
      return {make,send,start,conditions,records,traffic,other:handlers[1]};
    }

    await test('both switches are closed, buyer cannot submit evidence or use privileged functions',async()=>{
      const {send,make,traffic}=fixture();
      assert.deepEqual(await send('start'),{status:'disabled'});
      await review();
      for (const options of [{SCANBORN_AGE_PROVIDER:''},{SCANBORN_AGE_PROVIDER:'kws'},{SCANBORN_AGE_PROVIDER:'didit'},{SCANBORN_AGE_CHECKS:''},{SCANBORN_AGE_API_KEY:''},{SCANBORN_AGE_SDK_ID:'invalid'},
          {SCANBORN_AGE_DATABASE_URL:'postgres://scanborn_age:fake@db.other.supabase.co:5432/postgres'}]) {
        assert.deepEqual(await send('start',{handler:make(0,options)}),{status:'disabled'});
      }
      for (const body of [{consent:false},{consent:1},{reference_id:randomUUID()},{status:'approved'},
          {dateOfBirth:'ignored'},{providerSession:randomUUID()}]) await send('start',{body,expected:400});
      await send('approved',{expected:400});
      await send('start',{origin:site+'.invalid',expected:403});
      await send('start',{body:{expectedUser:ids.bob},expected:401});
      for (const user of ['anonymous','unverified','banned','deleted']) await send('start',{user,expected:403});
      await send('start',{login:logins.bob,expected:403});
      assert.deepEqual(await send('status',{user:'developer'}),{status:'unverified'});
      assert.equal(traffic.length,0);
      assert.equal((await grants()).rowCount,0);
      for (const db of [issuerA,first]) {
        await assert.rejects(db.query("select scanborn_payments.age_step($1,$2,'status',null,null)",
          [ids.alice,logins.alice]),denied);
      }
      for (const statement of ['select * from scanborn_payments.age_checks',
        'update scanborn_payments.settings set accept_orders=true','select scanborn_payments.pause_checkout()',
        'select scanborn_payments.prune_age_checks()','select scanborn_payments.revoke_adult(null)',
        "select scanborn_payments.reserve(null,null,'st_100')",'select * from private.seeker_token_ledger',
        'update scanborn_payments.purchase_grants set revoked_at=null']) {
        await assert.rejects(clients[0].query(statement),denied);
      }
    });

    await test('one decision on one active login, duplicate starts and concurrent completion, sales unchanged',async()=>{
      await review();
      const {send,other,start,conditions,records}=fixture();
      const shop=setup();
      assert.deepEqual(await send(),{status:'unverified'});
      conditions.create=async()=>assert.deepEqual(await send('start',{handler:other}),{status:'waiting'});
      const item=await start();
      assert.equal((await start()).id,item.id);
      assert.equal(records.size,1);
      assert.deepEqual(await send(),{status:'pending'});
      assert.deepEqual(await send('status',{user:'bob'}),{status:'unverified'});
      item.status='IN_PROGRESS';
      assert.deepEqual(await send('start'),{status:'waiting'});
      assert.deepEqual(await send(),{status:'waiting'});
      const secondLogin=randomUUID();
      await owner.query('insert into auth.sessions values($1,$2,null)',[secondLogin,ids.alice]);
      assert.deepEqual(await send('status',{login:secondLogin}),{status:'waiting'});
      assert.deepEqual(await send('start',{login:secondLogin}),{status:'waiting'});
      assert.equal((await grants()).rowCount,0);
      item.status='COMPLETE';
      const [one,two]=await Promise.all([send(),send('status',{handler:other})]);
      assert.equal(one.status,'verified');
      assert.deepEqual(two,one);
      assert.deepEqual(await send('start'),one);
      assert.ok(Date.parse(one.until)>Date.now()+89*86400000 && Date.parse(one.until)<=Date.now()+90*86400000+1000);
      assert.equal((await grants()).rowCount,1);
      assert.equal((await attempts()).rowCount,0);
      assert.deepEqual(await shop.call(access),{enabled:false});
      assert.deepEqual(await rpc('alice','scanborn_purchase_limits',[ids.alice]),
        {version:0,dailyPence:null,monthlyPence:null,hourlyOrders:null});
      assert.equal((await wallet()).balance,0);
      assert.equal((await owner.query('select * from private.stripe_test_orders')).rowCount,0);
      await enabled(true); // Only in the disposable cluster.
      assert.deepEqual(await shop.call(access),{enabled:true});
      assert.deepEqual(await shop.call(access,'bob'),{enabled:false});
      assert.deepEqual(await shop.call(access,'alice',shop.off),{enabled:false});
      await owner.query('select scanborn_payments.revoke_adult($1)',[ids.alice]);
      assert.deepEqual(await shop.call(access),{enabled:false});
      assert.deepEqual(await send('start'),{status:'revoked'});
    });

    await test('expiry and reverification preserve the player’s exact optional limits',async()=>{
      await review();
      const {send,start}=fixture();
      (await start()).status='COMPLETE';
      assert.equal((await send()).status,'verified');
      await rpc('alice','scanborn_set_purchase_limits',[ids.alice,0,99,499,1]);
      await owner.query("update scanborn_payments.purchase_grants set adult_verified_until=now()-interval '1 day'");
      assert.equal((await send()).status,'expired');
      await owner.query("update scanborn_payments.settings set age_reviewed_until=now()+interval '2 days'");
      (await start()).status='COMPLETE';
      const next=await send();
      assert.equal(next.status,'verified');
      assert.ok(Date.parse(next.until)<=Date.now()+2*86400000+1000);
      assert.deepEqual(await rpc('alice','scanborn_purchase_limits',[ids.alice]),
        {version:1,dailyPence:99,monthlyPence:499,hourlyOrders:1});
      await enabled(true);
      const shop=setup();
      assert.deepEqual(await shop.call(await shop.offer(550)),{error:'limit'});
      assert.equal(shop.traffic.length,0);
    });

    await test('a provider change invalidates quotes, reservations and limits even after switching back',async()=>{
      await review();
      const {send,start}=fixture(), shop=setup();
      (await start()).status='COMPLETE';
      assert.equal((await send()).status,'verified');
      const previous=(await grants()).rows[0];
      assert.equal(previous.age_provider,'yoti');
      assert.ok(previous.age_policy_id);
      const limits=await rpc('alice','scanborn_set_purchase_limits',[ids.alice,0,499,null,1]);
      await enabled(true);
      const prior=await shop.offer(), quote={action:'quote',orderId:randomUUID(),pack:'st_100'};
      const blocked=async()=>{
        assert.deepEqual(await shop.call(access),{enabled:false});
        assert.deepEqual(await shop.call(quote),{error:'disabled'});
        assert.deepEqual(await shop.call(prior),{error:'disabled'});
        await assert.rejects(issuerA.query("select scanborn_payments.reserve($1,$2,'st_100')",
          [ids.alice,randomUUID()]),denied);
        await assert.rejects(rpc('alice','scanborn_purchase_limits',[ids.alice]),denied);
        await assert.rejects(rpc('alice','scanborn_set_purchase_limits',[ids.alice,1,null,null,null]),denied);
        assert.equal(shop.traffic.length,0);
        assert.equal((await owner.query('select 1 from scanborn_payments.orders')).rowCount,0);
      };
      try {
        await owner.query('update scanborn_payments.settings set kws_id_only=true');
        assert.equal((await send()).status,'disabled');
        await blocked();
      } finally { await owner.query('update scanborn_payments.settings set kws_id_only=false'); }
      assert.equal((await send()).status,'expired');
      await blocked();
      (await start()).status='COMPLETE';
      assert.equal((await send()).status,'verified');
      assert.notEqual((await grants()).rows[0].age_policy_id,previous.age_policy_id);
      assert.deepEqual(await rpc('alice','scanborn_purchase_limits',[ids.alice]),limits);
      assert.equal((await shop.call(quote)).pack,'st_100');
      await owner.query('select scanborn_payments.revoke_adult($1)',[ids.alice]);
      await review();
      assert.equal((await send('start')).status,'revoked');
      await blocked();
    });

    await test('legacy grants, provider mismatches and expired or replaced reviews require new proof',async()=>{
      await review();
      const {send,start}=fixture(),shop=setup();
      await enabled(true);
      await owner.query(`insert into scanborn_payments.purchase_grants(user_id,adult_verified_until)
        values ($1,clock_timestamp()+interval '1 day')`,[ids.alice]);
      for (const [change,expected] of [
        [null,'expired'],
        ["update scanborn_payments.purchase_grants set age_provider='kws'",'expired'],
        ["update scanborn_payments.settings set age_reviewed_until=now()+interval '30 days'",'expired'],
        ['update scanborn_payments.settings set age_policy_id=gen_random_uuid()','expired'],
        ['update scanborn_payments.settings set age_reviewed_until=null','disabled'],
        ["update scanborn_payments.settings set age_reviewed_until=now()-interval '1 hour'",'disabled'],
        ["update scanborn_payments.settings set age_reviewed_until=now()+interval '50 minutes'",'disabled']
      ]) {
        if (change) await owner.query(change);
        assert.equal((await send()).status,expected);
        assert.deepEqual(await shop.call(access),{enabled:false});
        if (expected==='expired') {
          (await start()).status='COMPLETE';
          assert.equal((await send()).status,'verified');
          assert.deepEqual(await shop.call(access),{enabled:true});
        }
      }
      await review();
      assert.equal((await send()).status,'expired');
      assert.equal(shop.traffic.length,0);
    });

    await test('a review change while Stripe creates a link prevents binding and reuse after re-verification',async()=>{
      await review();
      const {send,start}=fixture(), shop=setup();
      (await start()).status='COMPLETE';
      assert.equal((await send()).status,'verified');
      await enabled(true);
      const prior=await shop.offer();
      shop.controls.created=async()=>{
        await review();
        (await start()).status='COMPLETE';
        assert.equal((await send()).status,'verified');
      };
      assert.deepEqual(await shop.call(prior),{error:'disabled'});
      assert.equal((await owner.query('select 1 from scanborn_payments.orders where session_id is null')).rowCount,1);
      assert.deepEqual(await shop.call(access),{enabled:true});
      assert.deepEqual(await shop.call(prior),{error:'disabled'});
      await assert.rejects(issuerA.query("select scanborn_payments.reserve($1,$2,'st_100')",
        [ids.alice,prior.confirmation.orderId]),denied);
      assert.equal(shop.made.size,1);
      assert.equal((await wallet()).balance,0);
    });

    for (const situation of ['cancel','revoke','expired','logout','disabled','review renewal','switch back']) {
      await test(situation+' during the provider request blocks a late approval',async()=>{
        await review();
        const {send,start,conditions,other}=fixture();
        (await start()).status='COMPLETE';
        conditions.read=async()=>{
          if (situation==='cancel') assert.equal((await send('cancel',{handler:other})).status,'cancelled');
          if (situation==='revoke') await owner.query('select scanborn_payments.revoke_adult($1)',[ids.alice]);
          if (situation==='expired') await owner.query("update scanborn_payments.age_checks set deadline=now()-interval '1 second'");
          if (situation==='logout') await owner.query("update auth.sessions set not_after=now() where id=$1",[logins.alice]);
          if (situation==='disabled') await owner.query("update scanborn_payments.settings set age_reviewed_until=null");
          if (situation==='review renewal') await review();
          if (situation==='switch back') await owner.query(`update scanborn_payments.settings set kws_id_only=true;
            update scanborn_payments.settings set kws_id_only=false`);
        };
        try {
          const answer=await send('status',{expected:situation==='logout'?403:200});
          assert.notEqual(answer.status,'verified');
          assert.ok((await grants()).rows.every(g=>g.revoked_at!==null));
        } finally {
          await owner.query('update auth.sessions set not_after=null where id=$1',[logins.alice]);
        }
      });
    }

    await test('foreign evidence, estimates and refusals never grant access, terminal checks lose session IDs',async()=>{
      await review();
      const {send,start}=fixture();
      const item=await start(),before={...item};
      for (const bad of [{reference_id:randomUUID()},{method:'AGE_ESTIMATION'},{age:17},{sandbox:true}]) {
        Object.assign(item,{status:'COMPLETE'},bad);
        await send('status',{expected:503});
        for (const key of Object.keys(bad)) delete item[key];
        Object.assign(item,before);
        assert.equal((await grants()).rowCount,0);
      }
      item.status='FAIL';
      assert.deepEqual(await send(),{status:'declined'});
      assert.deepEqual(await send('start'),{status:'declined'});
      assert.equal((await grants()).rowCount,0);
      const row=(await attempts()).rows[0];
      for (const key of ['attempt','provider_session','login_id','deadline']) assert.equal(row[key],null);
    });

    await test('abandoned attempts lose provider identifiers and cannot bind after timeout',async()=>{
      await review();
      const {send,start,conditions}=fixture();
      await start();
      await owner.query("update scanborn_payments.age_checks set deadline=now()-interval '1 minute'");
      await owner.query('select scanborn_payments.prune_age_checks()');
      const row=(await attempts()).rows[0];
      assert.equal(row.state,'expired');
      for (const key of ['attempt','provider_session','login_id','deadline']) assert.equal(row[key],null);
      conditions.create=async()=>owner.query("update scanborn_payments.age_checks set deadline=now()-interval '1 minute'");
      assert.deepEqual(await send('start'),{status:'expired'});
      assert.equal((await grants()).rowCount,0);
    });

    await test('failed creation, cancelled check, start throttling and private cleanup',async()=>{
      await review();
      const {send,start,conditions,records}=fixture();
      conditions.create=()=>{throw Error('provider failure');};
      assert.deepEqual(await send('start'),{status:'error'});
      conditions.create=null;
      const first=await start();
      assert.deepEqual(await send('cancel'),{status:'cancelled'});
      first.status='COMPLETE';
      const next=await start();
      assert.notEqual(first.reference_id,next.reference_id);
      assert.deepEqual(await send(),{status:'pending'});
      next.status='CANCELLED';
      assert.deepEqual(await send(),{status:'cancelled'});
      assert.equal((await send('start')).status,'limited');
      assert.equal(records.size,3);
      await owner.query("update scanborn_payments.age_checks set changed_at=now()-interval '25 hours'");
      await owner.query('select scanborn_payments.prune_age_checks()');
      assert.equal((await attempts()).rowCount,0);
      assert.equal((await grants()).rowCount,0);
    });
    await checkKwsGateway({test,review,owner,newClient,clients,ids,logins,setup,wallet,rpc,grants,attempts});
    await checkAgeRetention({test,owner,ids,clients,first,issuerA,review,logins});
    await test('mobile staging covers eligibility, all packs, revocation and reversals',()=>
      checkAdultCheckoutStaging({ids,owner,rpc,wallet,enabled,review,fixture,setup,pay,event,packs,refund,notify,dispute}));
  } finally { await Promise.all(clients.map(c=>c.end())); }
}
