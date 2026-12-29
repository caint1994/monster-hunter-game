// Runs in the disposable gifting fixture, never against a linked project.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

export async function checkSovereignFeather({check,owner,ids,asUser,rpc,snapshot,row}) {
  const denied={code:'42501'}, invalid={code:'22023'}, forged={code:'23514'};
  const code='MYTHICAL-mythaureign';
  const aureign={name:'Aureign',familyId:'mythaureign',barcode:code,rarity:'Mythical',level:1};
  const count=(user='alice')=>rpc(user,'scanborn_sovereign_feathers',[ids[user]]).then(Number);
  const awaken=(revision=7)=>rpc('alice','scanborn_use_sovereign_feather',[ids.alice,revision]);
  const order=(request=randomUUID(),version=1,options={},revision=null)=>
    rpc('alice','scanborn_upgrade_bundle',[ids.alice,'sovereign_feather',JSON.stringify(options),request,version,revision]);
  const credit=()=>owner.query("select private.scanborn_credit_seeker_pack($1,'st_7000',$2)",[ids.alice,randomUUID()]);
  const save=(user,monsters,revision=7,extra={})=>asUser(user,c=>c.query('select public.write_player_save($1,45,$2)',
    [snapshot({monsterCollection:JSON.stringify(monsters),...extra}),revision]));
  const ranked=(user,m)=>owner.query('select seeker_arena.founders_identity($1,$2,$3)',
    [ids[user],m,{familyId:'mythaureign',species:'Aureign',level:1}]);
  const testCase=(name,f)=>check('Sovereign Feather · '+name,async()=>{
    await owner.query('truncate private.sovereign_feathers');
    await f();
  });

  await testCase('only accepted scans roll, once, independently of the normal and Radiant rewards',async()=>{
    // Replace the source of entropy only within this rolled-back fixture.
    await owner.query('begin');
    try {
      const {fn}= (await owner.query("select pg_get_functiondef('private.roll_sovereign_feather()'::regprocedure) fn")).rows[0];
      await owner.query(fn.replace('gen_random_uuid()', "current_setting('test.feather')::uuid"));
      await owner.query(`do $$
        begin
          for i in 0..2999 loop
            perform set_config('test.feather',lpad(to_hex(i),8,'0')||'-0000-4000-8000-000000000000',true);
            if private.roll_sovereign_feather() is distinct from (i in (0,1000,2000)) then
              raise exception 'Unexpected Sovereign Feather decision at draw %',i;
            end if;
          end loop;
        end $$;
        create table if not exists private.scanner_energy(user_id uuid primary key,energy integer,updated_at timestamptz);
        truncate private.scanner_energy,private.daily_barcode_scans,private.scanner_random_receipts;
        create or replace function private.scanner_energy_state() returns jsonb language sql as $$
          select jsonb_build_object('energy',energy,'developer',false)
            from private.scanner_energy where user_id=auth.uid() for update
        $$;
        create or replace function private.roll_radiant() returns boolean language sql
          volatile set search_path='' as $$ select current_setting('test.radiant')::boolean $$;
      `);
      await owner.query('insert into private.scanner_energy values ($1,3,now())',[ids.alice]);
      await owner.query("select set_config('request.jwt.claim.sub',$1,true)",[ids.alice]);
      await owner.query('set local role authenticated');
      const force=async(feather,radiant)=>owner.query(`select set_config('test.feather',$1,true),
          set_config('test.radiant',$2,true)`,[feather?'00000000-0000-4000-8000-000000000000':
        '00000001-0000-4000-8000-000000000000',String(radiant)]);
      const scan=async(barcode,request=randomUUID(),claimed=false)=>(await owner.query(
        'select public.register_daily_barcode_scan_v3($1,$2,$3) result',[barcode,request,claimed])).rows[0].result;
      const first=randomUUID(), second=randomUUID();
      await force(true,true);
      assert.equal((await scan('4006381333931',randomUUID(),true)).status,'already_claimed');
      const both=await scan('4006381333931',first);
      assert.equal(both.status,'accepted');
      assert.ok(both.radiant && both.sovereignFeather && both.rewardCode);
      await force(false,false);
      assert.deepEqual(await scan('4006381333931',first),{...both,replayed:true});
      const miss=await scan('5012345678900',second);
      assert.ok(miss.rewardCode && !miss.radiant && !miss.sovereignFeather);
      await force(true,false);
      assert.deepEqual(await scan('5012345678900',second),{...miss,replayed:true});
      assert.equal((await scan('5012345678900')).status,'already_scanned_today');
      const only=await scan('5901234123457');
      assert.ok(only.rewardCode && only.sovereignFeather && !only.radiant);
      assert.equal((await scan('9780306406157')).status,'insufficient_energy');
      await owner.query('reset role');
      assert.equal((await owner.query('select count(*)::int n from private.sovereign_feathers')).rows[0].n,2);
      assert.equal((await owner.query('select energy from private.scanner_energy')).rows[0].energy,0);
    } finally {await owner.query('rollback');}
  });

  await testCase('shop, awakening and Stone conversion are atomic and idempotent',async()=>{
    assert.equal((await order(randomUUID(),0)).status,'insufficient');
    assert.deepEqual(await awaken(),{status:'no_feathers',revision:7,feathers:0});
    await credit();
    await assert.rejects(order(randomUUID(),1,{quantity:2}),invalid);
    await assert.rejects(order(randomUUID(),1,{},7),invalid);
    assert.equal((await order(randomUUID(),0)).status,'changed');
    const request=randomUUID();
    const purchases=await Promise.all([order(request),order(request)]);
    assert.deepEqual(purchases.map(p=>p.status).sort(),['replayed','spent']);
    for (const p of purchases) {
      assert.deepEqual([p.balance,p.feathers,p.revision,p.version],[4500,1,null,2]);
      assert.equal(p.featherHistory[0].kind,'sovereign_feather');
      assert.equal(p.featherHistory[0].amount,-2500);
      for(const history of [p.history,p.fullHistory,p.bundleHistory])
        assert.ok(!history.some(r=>r.kind==='sovereign_feather'));
    }
    assert.equal((await order(randomUUID(),2)).status,'already_owned');
    assert.equal(await count(),1);
    assert.equal(await count('bob'),0);
    await assert.rejects(awaken(6),{code:'40001'});
    await assert.rejects(save('alice',[aureign]),forged);
    await assert.rejects(ranked('alice',aureign),invalid);
    assert.equal(await count(),1);
    const initial=(await row()).payload;
    // Simulate a failed save after a Feather has been selected and marked
    // spent. The complete transaction must roll back before a retry.
    await owner.query(`create function private.test_skip_awakening() returns trigger language plpgsql
      as $$ begin return null; end $$;
      create trigger test_skip_awakening before update on public.player_saves for each row
        execute function private.test_skip_awakening();`);
    try {await assert.rejects(awaken(),{code:'40001'});}
    finally {await owner.query(`drop trigger test_skip_awakening on public.player_saves;
      drop function private.test_skip_awakening();`);}
    assert.deepEqual((await row()).payload,initial);
    assert.equal(await count(),1);
    const results=await Promise.all([awaken(),awaken()]);
    assert.deepEqual(results.map(r=>r.status).sort(),['already_owned','awakened']);
    for(const r of results)assert.deepEqual([r.revision,r.feathers],[8,0]);
    assert.equal(await count(),0);
    const saved=(await row()).payload;
    const monsters=JSON.parse(saved.data.monsterCollection),awakened=monsters.at(-1);
    for(const [k,v] of Object.entries(aureign))assert.equal(awakened[k],v);
    assert.ok(!awakened.radiant);
    assert.deepEqual(monsters.slice(0,-1),JSON.parse(initial.data.monsterCollection));
    assert.deepEqual(JSON.parse(saved.data.monsterBestiary),[...JSON.parse(initial.data.monsterBestiary),'Aureign']);
    assert.deepEqual(saved.data.monsterDiscoveryExpansion,initial.data.monsterDiscoveryExpansion);
    assert.equal((await order(request)).status,'replayed');
    assert.equal((await order(randomUUID(),2)).status,'already_owned');
    await ranked('alice',awakened);
    await assert.rejects(save('alice',[awakened,awakened],8),forged);
    await assert.rejects(save('alice',[{...awakened,barcode:'GIFT-test'}],8),forged);
    await assert.rejects(save('alice',[{...awakened,radiant:true}],8),forged);
    await owner.query("insert into private.radiant_stones(purchase_unit,user_id) values('test-feather',$1)",[ids.alice]);
    const upgrade=()=>rpc('alice','scanborn_use_radiant_stone',[ids.alice,code,8]);
    assert.deepEqual(await upgrade(),{status:'converted',revision:9});
    assert.equal((await upgrade()).status,'already_radiant');
    assert.equal((await awaken(8)).status,'already_owned');
    assert.deepEqual(JSON.parse((await row()).payload.data.monsterCollection),
      [...monsters.slice(0,-1),{...awakened,radiant:true}]);
  });

  await testCase('guest receipts bind once, either unused or already awakened, even across repeated imports',async()=>{
    const original=(await owner.query("select pg_get_functiondef('private.roll_sovereign_feather()'::regprocedure) fn")).rows[0].fn;
    try {
      await owner.query(`create or replace function private.roll_sovereign_feather() returns boolean language sql
        volatile set search_path='' as $$ select true $$`);
      const guest=id=>asUser(null,async c=>{
        await c.query("select set_config('request.jwt.claims','{}',true)");
        return (await c.query('select public.scanborn_guest_roll($1) receipt',[id])).rows[0].receipt;
      },'anon');
      const id=randomUUID(), [a,b]=await Promise.all([guest(id),guest(id)]);
      assert.ok(a.featherToken);
      assert.deepEqual(a,b);
      const c=await guest(randomUUID());
      const d=await guest(randomUUID());
      await owner.query('delete from public.player_saves where user_id in ($1,$2)',[ids.alice,ids.bob]);
      const tokens=values=>({monsterDiscoveryExpansion:JSON.stringify({claims:{},featherTokens:values})});
      await assert.rejects(save('alice',[],0,tokens([a.featherToken,a.featherToken])),forged);
      await assert.rejects(save('alice',[{...aureign,featherToken:randomUUID()}],0),forged);
      await save('alice',[],0,tokens([a.featherToken]));
      assert.equal(await count(),1);
      await assert.rejects(save('bob',[{...aureign,featherToken:a.featherToken}],0),forged);
      await save('bob',[{...aureign,featherToken:c.featherToken}],0,tokens([d.featherToken]));
      assert.equal(await count('bob'),1);
      assert.equal((await rpc('bob','scanborn_use_sovereign_feather',[ids.bob,1])).status,'already_owned');
      await ranked('bob',aureign);
      assert.equal((await awaken(1)).status,'awakened');
      assert.equal(await count(),0);
      assert.equal((await guest(id)).featherToken,a.featherToken);
    } finally {await owner.query(original);}
  });

  await testCase('no private rolls, forged saves, cross-account spending or unverified users',async()=>{
    for(const user of ['anonymous','unverified','banned','deleted'])await assert.rejects(count(user),denied);
    await assert.rejects(rpc(null,'scanborn_sovereign_feathers',[ids.alice],'anon'),denied);
    await assert.rejects(rpc('bob','scanborn_use_sovereign_feather',[ids.alice,7]),denied);
    await assert.rejects(rpc('bob','scanborn_sovereign_feathers',[ids.alice]),denied);
    for(const sql of ['select * from private.sovereign_feathers','select private.roll_sovereign_feather()',
      'select private.bind_guest_feather(auth.uid(),null,true)'])
      await assert.rejects(asUser('alice',c=>c.query(sql)),denied);
    for(const entry of [aureign,{...aureign,barcode:'GIFT-x'},{...aureign,name:'Other'}])
      await assert.rejects(save('alice',[entry]),forged);
    assert.equal(await count(),0);
  });
}
