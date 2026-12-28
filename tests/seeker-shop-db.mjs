// Disposable PostgreSQL only. Credits are synthetic fixture funds.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

export async function checkSeekerShop({check,owner,ids,asUser,rpc,snapshot}) {
  const denied={code:'42501'},invalid={code:'22023'};
  const wallet=(user='alice')=>rpc(user,'scanborn_shop_wallet',[ids[user]]);
  const act=(action,item,version,{request=randomUUID(),club=null,user='alice'}={})=>
    rpc(user,'scanborn_shop_action',[ids[user],action,item,request,version,club]);
  const spend=(item,version,options)=>act('spend',item,version,options);
  const equip=(item,version,options)=>act('equip',item,version,options);
  const credit=(pack,user='alice')=>owner.query('select private.scanborn_credit_seeker_pack($1,$2,$3)',
    [ids[user],pack,randomUUID()]);
  const saved=async()=> (await owner.query('select * from public.player_saves where user_id=$1',[ids.alice])).rows[0];

  await check('shop rejects identity changes, forged saves, unauthorized access and invalid actions',async()=>{
    const args=[ids.alice,'spend','boost',randomUUID(),0,null];
    for(const [user,role] of [[null,'anon'],['bob','authenticated'],['unverified','authenticated']]) {
      await assert.rejects(rpc(user,'scanborn_shop_wallet',[ids.alice],role),denied);
      await assert.rejects(rpc(user,'scanborn_shop_action',args,role),denied);
    }
    await assert.rejects(asUser('alice',c=>c.query('select private.seeker_snapshot($1)',[ids.bob])),denied);
    const access=await owner.query(`select rolname from pg_roles
      where rolname in ('anon','authenticated','service_role') and (
        has_function_privilege(rolname,'private.seeker_snapshot(uuid)','execute')
        or has_table_privilege(rolname,'private.seeker_loadout','insert,select,update,delete,truncate')
        or has_table_privilege(rolname,'private.seeker_banners','insert,select,update,delete,truncate'))`);
    assert.deepEqual(access.rows,[]);
    const boundaries=await owner.query(`select
      (select count(*)::integer from pg_class where oid in ('private.seeker_loadout'::regclass,
        'private.seeker_banners'::regclass) and relrowsecurity) as protected,
      (select count(*)::integer from pg_proc where pronamespace='public'::regnamespace
        and proname in ('scanborn_shop_wallet','scanborn_shop_action') and not prosecdef) as wrappers`);
    assert.deepEqual(boundaries.rows,[{protected:2,wrappers:2}]);
    await owner.query('update public.player_saves set payload=$1 where user_id=$2',[
      snapshot({monsterHunterEconomy:'{"balance":7000,"owned":["arena_sky"]}',
        monsterDiscoveryExpansion:'{"equipped":{"arena":"arena_sky"},"boostUntil":"2099-01-01"}'}),ids.alice]);
    for(const [action,item] of [[null,'boost'],['credit','st_100'],['spend',null],['spend','default_border'],
      ['spend','scanner_fake'],['spend','banner_dawn'],['equip','default_banner'],['equip','boost'],
      ['equip','energy'],['equip','stone'],['claim','arena_sky'],['spend','weekly']])
      await assert.rejects(act(action,item,0),invalid);
    for(const version of [null,-1,'9007199254740992']) await assert.rejects(spend('boost',version),invalid);
    await assert.rejects(spend('boost',0,{request:null}),invalid);
    await assert.rejects(equip('default_scanner',0,{club:randomUUID()}),invalid);
    assert.equal((await spend('boost',0)).status,'insufficient');
    assert.equal((await equip('arena_sky',0)).status,'unavailable');
    const w=await wallet();
    assert.equal(w.balance,0);
    assert.equal(w.version,0);
    assert.equal(w.boostUntil,null);
    assert.equal(w.club,null);
    assert.deepEqual(w.owned,[]);
    assert.deepEqual(w.equipped,{});
  });

  await check('all personal styles cost the listed price once and can switch or reset independently',async()=>{
    await credit('st_2600');
    const before=await saved(),owned=[],equipped={};
    let version=1,balance=2600;
    for(const [item,price] of [['scanner_aurora',200],['scanner_solar',200],['border_tide',250],
      ['border_ember',250],['arena_sky',400],['arena_reef',400]]) {
      const slot=item.split('_')[0],request=randomUUID();
      assert.equal((await equip(item,version)).status,'unavailable');
      const results=await Promise.all([spend(item,version,{request}),spend(item,version,{request})]);
      assert.deepEqual(results.map(w=>w.status).sort(),['replayed','spent']);
      balance-=price;
      version++;
      owned.push(item);
      for(const w of results) {
        assert.equal(w.version,version);
        assert.equal(w.balance,balance);
        assert.deepEqual(w.owned,[...owned].sort());
        assert.deepEqual(w.equipped,equipped);
        const receipt=w.history[0];
        assert.deepEqual(Object.keys(receipt).sort(),['amount','at','kind']);
        assert.equal(receipt.kind,item);
        assert.equal(receipt.amount,-price);
      }
      assert.equal((await spend(item,version)).status,'owned');
      await assert.rejects(spend('boost',version,{request}),invalid);
      await assert.rejects(equip(item,version,{request}),invalid);
      assert.equal((await equip(item,version-1)).status,'changed');
      equipped[slot]=item;
      const worn=await equip(item,version);
      assert.equal(worn.status,'equipped');
      assert.deepEqual(worn.equipped,equipped);
      assert.equal(worn.version,version);
      assert.equal(worn.balance,balance);
    }
    for(const slot of ['scanner','border','arena']) {
      delete equipped[slot];
      assert.deepEqual((await equip('default_'+slot,version)).equipped,equipped);
    }
    assert.deepEqual((await equip('scanner_aurora',version)).equipped,{scanner:'scanner_aurora'});
    assert.equal((await equip('scanner_aurora',0,{user:'bob'})).status,'unavailable');
    assert.deepEqual((await wallet('bob')).owned,[]);
    assert.deepEqual(await saved(),before);
  });

  await check('boost lasts one server hour, cannot stack and never restarts on replay',async()=>{
    await credit('st_550');
    const before=await saved();
    const results=await Promise.all([spend('boost',1),spend('boost',1)]);
    assert.deepEqual(results.map(w=>w.status).sort(),['changed','spent']);
    const w=await wallet();
    assert.equal(w.balance,450);
    assert.equal(w.history[0].amount,-100);
    assert.equal(Date.parse(w.boostUntil)-Date.parse(w.history[0].at),3600000);
    assert.ok(Date.parse(w.boostUntil)>Date.parse(w.serverTime));
    assert.equal((await wallet('bob')).boostUntil,null);
    assert.equal((await spend('boost',2)).status,'active');
    const expired=await owner.query(`update private.seeker_token_ledger set created_at=now()-interval '61 minutes'
      where user_id=$1 and kind='boost' returning request_id`,[ids.alice]);
    assert.equal((await wallet()).boostUntil,null);
    const replay=await spend('boost',1,{request:expired.rows[0].request_id});
    assert.equal(replay.status,'replayed');
    assert.equal(replay.boostUntil,null);
    const fresh=await spend('boost',2);
    assert.equal(fresh.status,'spent');
    assert.equal(fresh.balance,350);
    assert.ok(Date.parse(fresh.boostUntil)>Date.parse(fresh.serverTime));
    assert.deepEqual(await saved(),before);
  });

  await check('all EXP durations debit once, share one timer and preserve cached shop clients',async()=>{
    const purchase=(item,version,id=randomUUID())=>rpc('alice','scanborn_ascension_shop',
      [ids.alice,'spend',item,id,version,null]);
    await credit('st_1200');
    const before=await saved();
    let version=1,balance=1200;
    await assert.rejects(purchase('boost2h',version),invalid);
    await assert.rejects(equip('boost30m',version),invalid);
    await assert.rejects(asUser('alice',c=>c.query('select private.seeker_boost_until($1,now())',[ids.bob])),denied);
    assert.equal((await purchase('boost24h',0)).status,'changed');
    for (const [item,price,minutes] of [['boost30m',60,30],['boost',100,60],['boost3h',250,180],['boost24h',500,1440]]) {
      const request=randomUUID();
      const results=await Promise.all([purchase(item,version,request),purchase(item,version,request)]);
      assert.deepEqual(results.map(w=>w.status).sort(),['replayed','spent']);
      const w=results[0];
      version++;
      balance-=price;
      assert.equal(w.version,version);
      assert.equal(w.balance,balance);
      assert.equal(w.fullHistory[0].kind,item);
      assert.equal(w.fullHistory[0].amount,-price);
      assert.equal(Date.parse(w.boostExpiresAt)-Date.parse(w.fullHistory[0].at),minutes*60000);
      assert.equal(results[1].boostExpiresAt,w.boostExpiresAt);
      const legacy=await wallet();
      assert.ok(Date.parse(legacy.boostUntil)-Date.parse(legacy.serverTime)<=3600000);
      assert.ok(legacy.history.every(h=>['boost','credit'].includes(h.kind)));
      assert.equal(legacy.balance,balance);
      assert.equal((await spend('boost',version)).status,'active');
      assert.equal((await purchase('boost30m',version)).status,'active');
      await assert.rejects(purchase(item==='boost'?'boost3h':'boost',version,request),invalid);
      await owner.query("update private.seeker_token_ledger set created_at=now()-interval '25 hours' where user_id=$1 and request_id=$2",
        [ids.alice,request]);
      const replay=await purchase(item,version-1,request);
      assert.equal(replay.status,'replayed');
      assert.equal(replay.boostExpiresAt,null);
      assert.equal(replay.balance,balance);
    }
    assert.equal((await purchase('boost24h',version)).status,'insufficient');
    assert.equal((await wallet()).version,version);
    assert.deepEqual(await saved(),before);
  });

  await check('club banners charge a single member, belong to the club and only its leader can equip',async()=>{
    const club=randomUUID(),other=randomUUID(),bob={club,user:'bob'};
    try {
      await owner.query("insert into hunter_clubs.clubs(id,name) values ($1,'North'),($2,'South')",[club,other]);
      await credit('st_1200');
      await credit('st_1200','bob');
      assert.equal((await spend('banner_dawn',1,{club})).status,'unavailable');
      await owner.query(`insert into hunter_clubs.members(hunter_id,club_id,display_name,joined_at)
        values ($1,$3,'Alice',now()-interval '1 day'),($2,$3,'Bob',now())`,[ids.alice,ids.bob,club]);
      assert.deepEqual((await wallet()).club,{id:club,leader:true,owned:[],banner:null});
      assert.equal((await wallet('bob')).club.leader,false);
      assert.equal((await spend('banner_dawn',1,{club:other})).status,'unavailable');
      assert.equal((await equip('banner_dawn',1,{club})).status,'unavailable');
      const entries=[{club,request:randomUUID()},{...bob,request:randomUUID()}];
      const results=await Promise.all(entries.map(o=>spend('banner_dawn',1,o)));
      assert.deepEqual(results.map(w=>w.status).sort(),['owned','spent']);
      assert.equal(results[0].balance+results[1].balance,2100);
      const buyer=entries[results.findIndex(w=>w.status==='spent')];
      assert.equal((await spend('banner_dawn',1,buyer)).status,'replayed');
      await assert.rejects(spend('banner_dawn',1,{...buyer,club:other}),invalid);
      const [a,b]=results.map(w=>w.version);
      assert.deepEqual((await wallet()).club.owned,['banner_dawn']);
      assert.deepEqual((await wallet('bob')).owned,[]);
      assert.equal((await equip('banner_dawn',b,bob)).status,'unavailable');
      assert.equal((await equip('banner_dawn',a,{club})).club.banner,'banner_dawn');
      assert.equal((await wallet('bob')).club.banner,'banner_dawn');
      assert.equal((await equip('default_banner',b,bob)).status,'unavailable');

      // A failed debit must roll back the shared unlock too.
      await owner.query("alter table private.seeker_token_ledger add constraint test_banner check(kind<>'banner_night') not valid");
      try {await assert.rejects(spend('banner_night',b,bob),{code:'23514',constraint:'test_banner'});}
      finally {await owner.query('alter table private.seeker_token_ledger drop constraint test_banner');}
      assert.deepEqual((await wallet()).club.owned,['banner_dawn']);
      const night=await spend('banner_night',b,bob);
      assert.equal(night.status,'spent');
      assert.equal(night.history[0].amount,-300);
      assert.equal(night.club.banner,'banner_dawn');
      assert.equal((await equip('banner_night',a,{club})).club.banner,'banner_night');
      assert.equal((await equip('default_banner',a,{club})).club.banner,null);
      await owner.query('update hunter_clubs.members set club_id=$1 where hunter_id=$2',[other,ids.alice]);
      assert.deepEqual((await wallet()).club.owned,[]);
      assert.equal((await equip('banner_night',a,{club})).status,'unavailable');
      assert.equal((await equip('banner_night',a,{club:other})).status,'unavailable');
      const inherited=await equip('banner_dawn',night.version,bob);
      assert.deepEqual(inherited.club,{id:club,leader:true,owned:['banner_dawn','banner_night'],banner:'banner_dawn'});
    } finally {
      await owner.query('delete from hunter_clubs.clubs where id=any($1::uuid[])',[[club,other]]);
    }
  });

  await check('new and legacy wallets share refills, stones and replay protection across tabs',async()=>{
    // Reuse the scanner fixture created by checkSeekerTokens.
    await owner.query(`insert into private.scanner_energy(user_id,energy) values ($1,5)
      on conflict (user_id) do update set energy=5,updated_at=now()`,[ids.alice]);
    await credit('st_1200');
    const refill=randomUUID(),stone=randomUUID();
    const old=(item,request,version)=>rpc('alice','scanborn_spend_tokens',[ids.alice,item,request,version]);
    assert.equal((await spend('boost',1)).status,'spent');
    assert.equal((await spend('energy',2,{request:refill})).balance,1055);
    assert.equal((await old('energy',refill,2)).status,'replayed');
    assert.equal((await spend('energy',3)).status,'full');
    assert.equal((await spend('stone',3,{request:stone})).balance,55);
    assert.equal((await old('stone',stone,3)).status,'replayed');
    assert.equal(Number(await rpc('alice','scanborn_radiant_stones',[ids.alice])),1);
    const legacy=await rpc('alice','scanborn_seeker_wallet',[ids.alice]),current=await wallet();
    assert.deepEqual(legacy.history.map(h=>h.kind),['stone','energy','credit']);
    assert.deepEqual(current.history.map(h=>h.kind),['stone','energy','boost','credit']);
    assert.equal(legacy.balance,current.balance);
    assert.equal(legacy.version,current.version);
    assert.equal((await old('energy',randomUUID(),4)).status,'full');
    assert.equal((await spend('arena_sky',4)).status,'insufficient');
  });
}
