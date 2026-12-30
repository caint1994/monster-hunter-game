// Only called from the isolated PostgreSQL suite. There is deliberately no
// deployed webhook, connection to Epic, delivery of email or real player data.
import assert from 'node:assert/strict';
import {createHmac,randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {createKwsProvider,createKwsWebhook} from '../supabase/functions/_shared/kws-provider.mjs';
import {createAgeHandler} from '../supabase/functions/scanborn-age-check/service.mjs';
import {mountMarket} from './adult-checkout-staging.mjs';

const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const start={action:'start',consent:'kws-gb-id-v1'};
const status={action:'status'};
const site='https://scanbornmonsters.com';
const email='alice@scanborn.invalid';

export async function checkKwsGateway({test,review,owner,newClient,clients,ids,logins,setup,wallet,rpc,grants,attempts}) {
  const hookDb=await newClient();
  try {
    await owner.query(`create role kws_fixture nologin;
      grant usage on schema scanborn_payments to kws_fixture;
      grant execute on function scanborn_payments.record_kws(uuid,text,text,timestamptz) to kws_fixture;`);
    await hookDb.query('set role kws_fixture');
    const rows=()=>owner.query('select * from scanborn_payments.kws_receipts');
    const run=(title,fn)=>test('KWS · '+title,async()=>{
      await owner.query('truncate scanborn_payments.kws_receipts');
      await review();
      try { await fn(); }
      finally { await owner.query('update scanborn_payments.settings set kws_id_only=false'); }
    });
    const allow=()=>owner.query('update scanborn_payments.settings set kws_id_only=true');
    function fixture() {
      const orgId=randomUUID(),productId=randomUUID(),secret=randomUUID();
      const mail=[],controls={};
      const provider=createKwsProvider({clientId:randomUUID(),apiKey:randomUUID(),request:async(url,init)=>{
        if (url==='https://auth.kidswebservices.com/auth/realms/kws/protocol/openid-connect/token')
          return Response.json({access_token:'offline',expires_in:3600});
        assert.equal(url,'https://api.kidswebservices.com/v1/verifications/send-email');
        const body=JSON.parse(init.body);
        assert.deepEqual(body,{email,externalPayload:body.externalPayload,language:'en',location:'GB',userContext:'age'});
        assert.ok(!init.body.includes(ids.alice));
        mail.push(body);
        await controls.dispatch?.();
        return Response.json({response:{trustEmailRequestAccepted:true}},{status:202});
      }});
      const webhook=createKwsWebhook({orgId,productId,secrets:[secret],db:hookDb,
        confirmIdPolicy:async()=>true}); // Synthetic product with ID-only settings.
      const handlers=clients.map(db=>createAgeHandler({db,provider,enabled:true,
        authenticate:async()=>({id:ids.alice,sessionId:controls.login??logins.alice})}));
      async function send(body=status,index=0,code=200) {
        const res=await handlers[index](new Request('https://age.invalid/',{method:'POST',
          headers:{Origin:site,'Content-Type':'application/json'},body:JSON.stringify({expectedUser:ids.alice,...body})}));
        assert.equal(res.status,code);
        const data=await res.json();
        if (res.ok) assert.equal(data.provider,'kws');
        assert.ok(Object.keys(data).every(k=>k==='status'||k==='provider'||(k==='until' && data.status==='verified')));
        return data;
      }
      function event(input=mail.at(-1)) {
        return {orgId,productId,name:'age-verified',time:new Date().toISOString(),payload:{
          email:input.email,externalPayload:input.externalPayload,
          status:{verified:true,verifiedMinimumAge:18,transactionId:randomUUID()}}};
      }
      async function deliver(data=event()) {
        const body=JSON.stringify(data),time=Date.now();
        const signature=createHmac('sha256',secret).update(time+'.'+body).digest('hex');
        const res=await webhook(new Request('https://webhook.invalid/',{method:'POST',body,
          headers:{'Content-Type':'application/json','X-KWS-Signature':'t='+time+',v1='+signature}}));
        assert.equal(res.status,200);
        assert.deepEqual(await res.json(),{received:true});
      }
      return {mail,controls,send,event,deliver};
    }
    await run('provider selection, explicit consent and separated database roles',async()=>{
      const {send,mail}=fixture();
      assert.equal((await send(start)).status,'disabled');
      await allow();
      for (const extra of [{consent:true},{consent:false},{email},{country:'GB'},{provider:'kws'},{verified:true}])
        await send({...start,...extra},0,400);
      await send({action:'approved'},0,400);
      await send({...start,expectedUser:ids.bob},0,401);
      assert.equal(mail.length,0);
      assert.equal((await send(start)).status,'pending');
      assert.equal(mail.length,1);
      const ref=mail[0].externalPayload;
      await assert.rejects(hookDb.query("select scanborn_payments.age_step($1,$2,'status',null,null)",
        [ids.alice,logins.alice]),{code:'42501'});
      await assert.rejects(clients[0].query('select scanborn_payments.record_kws(null,null,null,null)'),{code:'42501'});
      for (const db of [hookDb,clients[0]]) await assert.rejects(db.query(
        'select * from scanborn_payments.kws_receipts'),{code:'42501'});
      const step=action=>clients[0].query('select scanborn_payments.age_step($1,$2,$3,$4,$4) as result',
        [ids.alice,logins.alice,action,ref]);
      assert.equal((await step('approved')).rows[0].result.status,'disabled');
      await assert.rejects(step('kws-approved'),{code:'22023'});
      assert.equal((await grants()).rowCount,0);
    });
    await run('email is single-use, only the original login claims a matching receipt and the shop stays closed',async()=>{
      await allow();
      const {send,mail,controls,deliver,event}=fixture();
      await Promise.all([send(start),send(start,1)]);
      assert.equal((await send(start)).status,'pending');
      assert.equal(mail.length,1);
      for (const change of [{email:'bob@scanborn.invalid'},{externalPayload:randomUUID()}]) {
        const foreign=event();
        Object.assign(foreign.payload,change);
        await deliver(foreign);
        assert.equal((await send()).status,'pending');
      }
      assert.equal((await rows()).rowCount,0);
      const proof=event();
      await Promise.all([deliver(proof),deliver(proof)]);
      assert.equal((await rows()).rowCount,1);
      assert.equal((await grants()).rowCount,0);
      const data=JSON.stringify([(await attempts()).rows,(await rows()).rows]);
      assert.ok(!data.includes(email) && !data.includes(proof.payload.status.transactionId));
      controls.login=randomUUID();
      await owner.query('insert into auth.sessions values($1,$2,null)',[controls.login,ids.alice]);
      assert.equal((await send()).status,'waiting');
      assert.equal((await grants()).rowCount,0);
      controls.login=null;
      const [first,second]=await Promise.all([send(),send(status,1)]);
      assert.deepEqual(first,second);
      assert.equal(first.status,'verified');
      assert.ok(Date.parse(first.until)>Date.now()+89*86400000 && Date.parse(first.until)<=Date.now()+90*86400000+1000);
      await deliver(proof);
      assert.equal((await grants()).rowCount,1);
      assert.equal((await attempts()).rowCount,0);
      assert.deepEqual(await setup().call({action:'availability'}),{enabled:false});
      assert.equal((await wallet()).balance,0);
      await rpc('alice','scanborn_set_purchase_limits',[ids.alice,0,99,499,1]);
      await owner.query("update scanborn_payments.purchase_grants set adult_verified_until=now()-interval '1 hour'");
      await send(start);
      const duplicate=event();
      duplicate.payload.status.transactionId=proof.payload.status.transactionId;
      await deliver(duplicate);
      assert.equal((await send()).status,'pending');
      await deliver();
      assert.equal((await send()).status,'verified');
      assert.deepEqual(await rpc('alice','scanborn_purchase_limits',[ids.alice]),
        {version:1,dailyPence:99,monthlyPence:499,hourlyOrders:1});
      await owner.query('update scanborn_payments.kws_receipts set expires_at=now()');
      await owner.query('select scanborn_payments.prune_age_checks()');
      assert.equal((await rows()).rowCount,0);
    });
    await run('rotating a KWS policy blocks both signed receipts in flight and already claimed approvals',async()=>{
      await allow();
      const {send,deliver}=fixture();
      const rotate=async()=>owner.query(`update scanborn_payments.settings set kws_id_only=false;
        update scanborn_payments.settings set kws_id_only=true`);
      assert.equal((await send(start)).status,'pending');
      await rotate();
      await deliver();
      assert.equal((await rows()).rowCount,0);
      assert.equal((await send()).status,'expired');
      assert.equal((await send(start)).status,'pending');
      await deliver();
      assert.equal((await rows()).rowCount,1);
      await rotate();
      assert.equal((await send()).status,'expired');
      assert.equal((await grants()).rowCount,0);
      assert.equal((await send(start)).status,'pending');
      assert.equal((await attempts()).rows[0].starts,3);
      await deliver();
      assert.equal((await send()).status,'verified');
      assert.equal((await grants()).rows[0].age_provider,'kws');
      await owner.query('update scanborn_payments.settings set kws_id_only=false');
      assert.equal((await send()).status,'disabled');
      const yoti=await clients[0].query("select scanborn_payments.age_step($1,$2,'status',null,null) as decision",
        [ids.alice,logins.alice]);
      assert.deepEqual(yoti.rows[0].decision,{status:'expired'});
      await allow();
      assert.equal((await send()).status,'expired');
      assert.equal((await wallet()).balance,0);
    });
    for (const why of ['cancel','revoke','timeout','logout','address change','pause','mail failure']) {
      await run(why+' prevents a late decision',async()=>{
        await allow();
        const {send,controls,deliver}=fixture();
        if (why==='mail failure') controls.dispatch=async()=>{await deliver();throw Error('lost reply');};
        assert.equal((await send(start)).status,why==='mail failure'?'error':'pending');
        if (why==='cancel') assert.equal((await send({action:'cancel'})).status,'cancelled');
        if (why==='revoke') await owner.query('select scanborn_payments.revoke_adult($1)',[ids.alice]);
        if (why==='timeout') await owner.query('update scanborn_payments.age_checks set deadline=now()');
        if (why==='pause') await owner.query('update scanborn_payments.settings set age_reviewed_until=null');
        if (why==='logout') await owner.query('update auth.sessions set not_after=now() where id=$1',[logins.alice]);
        if (why==='address change') await owner.query("update auth.users set email='changed@scanborn.invalid' where id=$1",[ids.alice]);
        try {
          await deliver();
          assert.notEqual((await send(status,0,why==='logout'?403:200)).status,'verified');
          assert.ok((await grants()).rows.every(row=>row.revoked_at));
        } finally {
          await owner.query('update auth.sessions set not_after=null where id=$1',[logins.alice]);
          await owner.query('update auth.users set email=$1 where id=$2',[email,ids.alice]);
        }
        if (why==='address change') {
          assert.equal((await attempts()).rows[0].kws_binding,null);
          assert.equal((await send()).status,'error');
          assert.equal((await send(start)).status,'pending');
          assert.equal((await send()).status,'pending');
        }
      });
    }
    await run('mobile consent to signed proof, no tokens or checkout enabled',async()=>{
      await allow();
      const {send,mail,deliver}=fixture(),shop=setup(),errors=[];
      const {chromium}=require('playwright'),runtime=require('@sparticuz/chromium').default;
      const browser=await chromium.launch({executablePath:await runtime.executablePath(),args:runtime.args,headless:true});
      try {
        const page=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,serviceWorkers:'block'});
        page.setDefaultTimeout(8000);
        await page.exposeFunction('stageRPC',async(_,name,args)=>{
          assert.equal(args.p_expected_user,ids.alice);
          assert.ok(['scanborn_ascension_wallet','scanborn_purchase_history'].includes(name));
          return {data:await rpc('alice',name,name==='scanborn_purchase_history'?
            [ids.alice,args.p_before,args.p_order]:[ids.alice])};
        });
        await page.exposeFunction('stageRequest',async(_,name,body)=>{
          if (name==='scanborn-stripe-test') return {error:'off'};
          if (name==='scanborn-checkout') return {data:await shop.call(body)};
          assert.equal(name,'scanborn-age-check');
          return {data:await send(body)};
        });
        await mountMarket(page,ids.alice,errors);
        await page.locator('#stPacks summary').click();
        await page.locator('#stPurchases').click();
        const dialog=page.locator('#stPurchasesDialog');
        const click=action=>dialog.locator('[data-action="'+action+'"]').click();
        await click('age');
        await dialog.getByText('Agree and email me').waitFor();
        assert.equal(mail.length,0);
        await click('age-start');
        await dialog.locator('[data-age-state="pending"]').waitFor();
        assert.equal(mail.length,1);
        await deliver();
        assert.equal((await grants()).rowCount,0);
        await click('age-check');
        await dialog.locator('[data-age-state="verified"]').waitFor();
        assert.equal((await grants()).rowCount,1);
        assert.equal((await wallet()).balance,0);
        assert.equal(await page.locator('#stPacks button[data-pack]').count(),0);
        assert.equal(shop.traffic.length,0);
        assert.deepEqual(errors,[]);
      } finally { await browser.close(); }
    });
  } finally { await hookDb.end(); }
}
