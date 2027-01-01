import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// Synthetic balances in the isolated PostgreSQL fixture only.
export async function checkUpgradeBundles({check,owner,ids,rpc,snapshot,row}) {
  const invalid={code:'22023'},denied={code:'42501'};
  const credit=(pack='st_7000')=>owner.query('select private.scanborn_credit_seeker_pack($1,$2,$3)',
    [ids.alice,pack,randomUUID()]);
  const wallet=(user='alice')=>rpc(user,'scanborn_ascension_wallet',[ids[user]]);
  const stones=()=>rpc('alice','scanborn_radiant_stones',[ids.alice]).then(Number);
  const seed=overrides=>owner.query('update public.player_saves set payload=$1 where user_id=$2',
    [snapshot(overrides),ids.alice]);
  const buy=(item,version,revision,options={},request=randomUUID())=>rpc('alice','scanborn_upgrade_bundle',
    [ids.alice,item,JSON.stringify(options),request,version,revision]);
  const oldBuy=(item,version,request=randomUUID())=>rpc('alice','scanborn_ascension_shop',
    [ids.alice,'spend',item,request,version,null]);
  const stats={hp:0,attack:0,defence:0,specialAttack:0,specialDefence:0,speed:0};

  await check('upgrade bundles charge the listed ST prices and deliver all crystal and essence choices',async()=>{
    await credit();
    let balance=7000,version=1,revision=7;
    const inventory=JSON.parse(snapshot().data.monsterInventory);
    const distribution={hp:1,attack:1,defence:2,specialAttack:2,specialDefence:3,speed:1};
    for(const [item,cost,reward,options] of [
      ['rare3',25,{crystal:3}],['rare6',50,{crystal:6}],['rare12',90,{crystal:12}],
      ['rare24',170,{crystal:24}],['rare45',300,{crystal:45}],['rare75',450,{crystal:75}],
      ['stat3',50,{stat_speed:3},{...stats,speed:3}],
      ['stat10',150,{stat_hp:1,stat_attack:1,stat_defence:2,stat_specialAttack:2,stat_specialDefence:3,stat_speed:1},distribution],
      ['stat30',400,{stat_attack:30},{...stats,attack:30}],
      ['xp3000',25,{xp_superior:4}],['xp10000',75,{xp_primal:5}],
      ['xp25000',160,{xp_genesis:5}],['xp50000',300,{xp_genesis:10}],
      ['rare3',25,{crystal:3}]
    ]){
      const receipt=await buy(item,version,revision,options);
      balance-=cost; version++; revision++;
      assert.deepEqual([receipt.status,receipt.balance,receipt.version,receipt.revision],
        ['spent',balance,version,revision],item);
      assert.deepEqual([receipt.bundleHistory[0].kind,receipt.bundleHistory[0].amount],[item,-cost]);
      for(const [key,count] of Object.entries(reward))inventory[key]=(inventory[key]??0)+count;
      const saved=await row();
      assert.equal(Number(saved.revision),revision);
      assert.deepEqual(JSON.parse(saved.payload.data.monsterInventory),inventory,item);
      assert.deepEqual(saved.payload,snapshot({monsterInventory:saved.payload.data.monsterInventory}));
    }
    assert.equal((await wallet()).bundleHistory.length,10);
  });

  await check('relic bundles grant matching fragments and keys once across retries and later purchases',async()=>{
    await credit();
    const expansion={equipped:{},eggs:{},skins:{},claims:{old:{kind:'key',element:1,used:true}}};
    await seed({monsterDiscoveryExpansion:JSON.stringify(expansion)});
    const first=randomUUID();
    let version=1,revision=7,balance=7000;
    for(const [count,cost,element,id] of [[20,400,0,first],[5,100,1,randomUUID()],[10,180,2,randomUUID()],[20,400,3,randomUUID()]]){
      const result=await buy('relic'+count,version,revision,{element},id);
      balance-=cost; version++; revision++;
      assert.deepEqual([result.status,result.balance,result.version,result.revision],['spent',balance,version,revision]);
      for(let i=1;i<=count;i++)expansion.claims['ST-'+id+'-'+i]={kind:'fragment',element};
      if(count===20)expansion.claims['ST-'+id+'-21']={kind:'key',element};
    }
    const before=await row();
    assert.deepEqual(JSON.parse(before.payload.data.monsterDiscoveryExpansion),expansion);
    const replay=await buy('relic20',1,7,{element:0},first);
    assert.deepEqual([replay.status,replay.version,replay.balance,replay.revision],['replayed',version,balance,8]);
    await assert.rejects(buy('relic20',version,revision,{element:1},first),invalid);
    await assert.rejects(buy('rare3',version,revision,{},first),invalid);
    assert.deepEqual(await row(),before);
  });

  await check('new shard and stone tiers share the existing balances and preserve cached wallet clients',async()=>{
    const before=await row();
    await credit(); await credit();
    let balance=14000,version=2,shards=0,count=0;
    for(const [item,cost,quantity] of [
      ['shard25',225,25],['shard75',550,75],['shard150',1000,150],['shard260',1650,260],
      ['stone3',2700,3],['stone6',5000,6]
    ]){
      const id=randomUUID();
      const result=await buy(item,version,null,{},id);
      if(item.startsWith('shard'))shards+=quantity; else count+=quantity;
      balance-=cost; version++;
      assert.deepEqual([result.status,result.balance,result.version,result.shards,result.revision],
        ['spent',balance,version,shards,null],item);
      assert.equal((await buy(item,version-1,null,{},id)).status,'replayed');
      await assert.rejects(oldBuy('shard10',version,id),invalid);
      assert.equal(await stones(),count);
    }
    const legacyId=randomUUID();
    assert.equal((await oldBuy('shard10',version,legacyId)).shards,shards+10);
    await assert.rejects(buy('stone3',version+1,null,{},legacyId),invalid);
    assert.equal((await oldBuy('stone',version+1)).status,'spent');
    const current=await wallet();
    assert.equal(current.balance,balance-1100);
    assert.equal(await stones(),count+1);
    assert.deepEqual(current.fullHistory.map(h=>h.kind),['stone','shard10','credit','credit']);
    assert.deepEqual(current.history,current.fullHistory);
    for(const name of ['scanborn_shop_wallet','scanborn_seeker_wallet']){
      const old=await rpc('alice',name,[ids.alice]);
      assert.deepEqual([old.balance,old.version],[current.balance,current.version]);
      assert.deepEqual(old.history.map(h=>h.kind),['stone','credit','credit']);
    }
    assert.deepEqual(await row(),before);
  });

  await check('upgrade bundles reject guest, cross-account, payment and invalid option requests',async()=>{
    await credit();
    const before=await row(),other=await row('bob');
    for(const user of [null,'bob','unverified','anonymous','banned','deleted']){
      const expected=user==='bob'||!user?ids.alice:ids[user];
      await assert.rejects(rpc(user,'scanborn_upgrade_bundle',[expected,'rare3','{}',randomUUID(),1,7],
        user?'authenticated':'anon'),denied);
    }
    for(const [item,options] of [
      ['credit',{}],['st_7000',{}],['rare3',{price:0}],['rare3',[]],['rare3',null],['stone',{}],['shard10',{}],
      ['relic5',{}],['relic5',{element:4}],['relic5',{element:'1'}],['relic5',{element:0,key:true}],
      ['stat3',{attack:3}],['stat3',{...stats,hp:4}],['stat3',{...stats,hp:4,speed:-1}],
      ['stat3',{...stats,hp:1.5,speed:1.5}],['stat3',{...stats,hp:3,extra:1}]
    ])await assert.rejects(buy(item,1,7,options),invalid);
    for(const item of ['stone3','shard25'])await assert.rejects(buy(item,1,7),invalid);
    for(const [v,r] of [[null,7],[-1,7],[1,null],[1,0]])await assert.rejects(buy('rare3',v,r),invalid);
    assert.equal((await wallet()).balance,7000);
    assert.equal((await wallet('bob')).balance,0);
    assert.deepEqual(await row(),before);
    assert.deepEqual(await row('bob'),other);
  });

  await check('upgrade bundles serialize simultaneous purchases, duplicate requests and stale saves',async()=>{
    assert.equal((await buy('rare3',0,7)).status,'insufficient');
    await credit('st_100');
    const id=randomUUID();
    const same=await Promise.all([buy('rare3',1,7,{},id),buy('rare3',1,7,{},id)]);
    assert.deepEqual(same.map(w=>w.status).sort(),['replayed','spent']);
    assert.ok(same.every(w=>w.revision===8 && w.balance===75 && w.version===2));
    assert.equal((await buy('rare3',2,7)).status,'save_conflict');
    const pair=await Promise.all([buy('rare3',2,8),buy('rare3',2,8)]);
    assert.deepEqual(pair.map(w=>w.status).sort(),['changed','spent']);
    assert.equal((await buy('rare12',3,9)).status,'insufficient');
    const saved=await row(),w=await wallet();
    assert.deepEqual([w.balance,w.version,Number(saved.revision),JSON.parse(saved.payload.data.monsterInventory).crystal],
      [50,3,9,10]);
  });

  await check('blocked saves, full inventories and failed writes never consume tokens or partial grants',async()=>{
    await credit();
    for(const [override,status] of [
      [{monsterInventory:'{"crystal":9997}'},'storage_full'],
      [{monsterInventory:'[1]'},'save_conflict'],
      [{monsterDiscoveryExpansion:'{"claims":{},"pendingWildBarcode":"5012340000133"}'},'busy']
    ]){
      await seed(override);
      const before=await row();
      assert.equal((await buy('rare3',1,7)).status,status);
      assert.deepEqual(await row(),before);
    }
    await seed({monsterInventory:'{"stat_attack":9999,"stat_hp":1}'});
    const full=await row();
    assert.equal((await buy('stat3',1,7,{...stats,hp:2,attack:1})).status,'storage_full');
    assert.deepEqual(await row(),full);
    await seed({monsterInventory:'{"crystal":9996}'});
    const id=randomUUID(),before=await row();
    await owner.query("create function private.scanborn_assert_no_pending_wild(uuid) returns void language plpgsql as $$ begin raise exception 'Pending wild encounter' using errcode='55000'; end; $$");
    try{assert.equal((await buy('rare3',1,7)).status,'busy')}
    finally{await owner.query('drop function private.scanborn_assert_no_pending_wild(uuid)')}
    await owner.query('alter table public.player_saves add constraint fail_upgrade_bundle check (revision<>8) not valid');
    try{await assert.rejects(buy('rare3',1,7,{},id),{code:'23514'})}
    finally{await owner.query('alter table public.player_saves drop constraint fail_upgrade_bundle')}
    assert.deepEqual(await row(),before);
    assert.equal((await wallet()).balance,7000);
    assert.equal((await buy('rare3',1,7,{},id)).status,'spent');
    assert.equal(JSON.parse((await row()).payload.data.monsterInventory).crystal,9999);
  });

  await check('relic delivery protects prior claims and respects the cloud save size limit',async()=>{
    await credit();
    const id=randomUUID(),order=()=>buy('relic20',1,7,{element:3},id);
    await seed({monsterDiscoveryExpansion:JSON.stringify({claims:{['ST-'+id+'-21']:{kind:'key',element:3,used:true}}})});
    const collision=await row();
    assert.equal((await order()).status,'save_conflict');
    assert.deepEqual(await row(),collision);
    const expansion=n=>({monsterDiscoveryExpansion:JSON.stringify({claims:{},notes:'x'.repeat(n)})});
    await seed(expansion(0));
    const {rows}=await owner.query('select octet_length(payload::text) as bytes from public.player_saves where user_id=$1',[ids.alice]);
    await seed(expansion(5242880-rows[0].bytes-10));
    assert.equal((await order()).status,'storage_full');
    assert.equal((await wallet()).balance,7000);
    await seed({monsterDiscoveryExpansion:null});
    assert.equal((await order()).status,'spent');
    const {claims,...maps}=JSON.parse((await row()).payload.data.monsterDiscoveryExpansion);
    assert.equal(Object.keys(claims).length,21);
    assert.deepEqual(maps,{equipped:{},eggs:{},skins:{}});
  });

  await check('a failed debit rolls back save, shard and stone deliveries',async()=>{
    await credit();
    const before=await row();
    await owner.query('alter table private.seeker_token_ledger add constraint fail_bundle_debit check (amount>0) not valid');
    try{
      for(const [item,rev] of [['rare3',7],['shard260',null],['stone6',null]]){
        await assert.rejects(buy(item,1,rev),{code:'23514',constraint:'fail_bundle_debit'});
      }
    }finally{
      await owner.query('alter table private.seeker_token_ledger drop constraint fail_bundle_debit');
    }
    assert.deepEqual(await row(),before);
    const w=await wallet();
    assert.deepEqual([w.version,w.balance,w.shards,await stones()],[1,7000,0,0]);
  });
}
