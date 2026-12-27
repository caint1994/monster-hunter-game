import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// Synthetic players in the disposable PostgreSQL fixture only.
export async function checkAscension({check,owner,ids,asUser,rpc,snapshot,row}) {
  const code='5012340000133';
  const base={barcode:code,name:'Tideclaw',familyId:'water',level:100,masteryWins:150,rarity:'Common',
    nickname:'First partner',personality:'Bold',moves:['slash'],equipment:'core',xp:7,attack:99,defence:88,
    statTraining:{hp:10,speed:10,attack:10},other:{original:true}};
  const seed=(member=base)=>owner.query('update public.player_saves set payload=$1 where user_id=$2',
    [snapshot({monsterCollection:JSON.stringify([member])}),ids.alice]);
  const current=async()=>JSON.parse((await row()).payload.data.monsterCollection)[0];
  const wallet=()=>rpc('alice','scanborn_ascension_wallet',[ids.alice]);
  const ascend=(from,revision,{id=randomUUID(),action='promote',ticket=null,proof=null,barcode=code,user='alice'}={})=>
    rpc(user,'scanborn_ascend',[ids.alice,barcode,from,revision,id,action,ticket,proof]);
  async function purchase(items){
    await owner.query("select private.scanborn_credit_seeker_pack($1,'st_2600',$2)",[ids.alice,randomUUID()]);
    let v=(await wallet()).version;
    for(const key of items){
      const r=await rpc('alice','scanborn_ascension_shop',[ids.alice,'spend',key,randomUUID(),v++,null]);
      assert.equal(r.status,'spent');
    }
  }
  const proof={turns:3,moves:['attack','role','surge'],damage:[130,140,130],species:'Tideclaw',
    playerHP:129,playerMaxHP:400,enemyHP:0,enemyMaxHP:400};
  const denied={code:'42501'},invalid={code:'22023'},stale={code:'40001'};
  await check('all four promotions can be paid entirely with shop shards, with an earned solo victory',async()=>{
    await seed();
    await purchase(['shard60','shard60','shard60','shard60','shard10','shard10']);
    assert.equal((await wallet()).shards,260);
    for(const [from,to,rev,left] of [['Common','Uncommon',7,250],['Uncommon','Rare',8,225],['Rare','Epic',9,150]]){
      const id=randomUUID();
      assert.deepEqual(await ascend(from,rev,{id}),{status:'promoted',revision:rev+1,rarity:to});
      assert.equal((await ascend(from,rev,{id})).status,'replayed');
      assert.equal((await wallet()).shards,left);
      const {ascendedAt,...monster}=await current();
      assert.ok(Number.isFinite(Date.parse(ascendedAt)));
      assert.deepEqual(monster,{...base,rarity:to,originalRarity:'Common'});
    }
    await assert.rejects(ascend('Epic',10),invalid);
    const ticket=(await ascend('Epic',10,{action:'begin'})).ticket;
    assert.equal((await wallet()).shards,150);
    const finish={ticket,action:'finish',proof,id:randomUUID()};
    for(const bad of [{ticket:randomUUID()},{proof:{...proof,enemyHP:1}},{proof:{...proof,species:'Emberfang'}},
      {proof:{...proof,playerHP:0}},{proof:{...proof,damage:[1,2,3]}},{proof:{...proof,moves:['attack','item','skip']}}]){
      assert.equal((await ascend('Epic',10,{...finish,...bad})).status,'trial_required');
    }
    assert.equal((await wallet()).shards,150);
    assert.equal((await ascend('Epic',10,finish)).status,'promoted');
    assert.equal((await ascend('Epic',10,finish)).status,'replayed');
    assert.equal((await wallet()).shards,0);
    assert.equal((await current()).rarity,'Legendary');
    assert.equal((await current()).originalRarity,'Common');
    await assert.rejects(ascend('Legendary',11),invalid);
  });
  await check('Ascension rejects forged receipts, shortcut rarities, inaccessible monsters and old revisions',async()=>{
    await seed();
    for(const user of ['bob','unverified','anonymous','banned'])await assert.rejects(ascend('Common',7,{user}),denied);
    await assert.rejects(asUser('alice',c=>c.query('select * from private.ascension_trials')),denied);
    await assert.rejects(asUser('alice',c=>c.query('select * from private.ascension_history')),denied);
    await assert.rejects(asUser('alice',c=>c.query("select private.ascension_spend($1,10,$2)",[ids.alice,randomUUID()])),denied);
    await assert.rejects(seed({...base,originalRarity:'Common',rarity:'Legendary'}),{code:'23514'});
    await assert.rejects(ascend('Rare',7),invalid);
    await assert.rejects(ascend('Common',7,{barcode:'not-owned'}),invalid);
    assert.equal((await ascend('Common',7)).status,'insufficient');
    await purchase(['shard60','shard60','shard60']);
    for(const [from,level,wins] of [['Common',20,10],['Uncommon',40,25],['Rare',70,75],['Epic',100,150]]){
      const options={action:from==='Epic'?'begin':'promote'};
      for(const bad of [{level:level-1},{masteryWins:wins-1},...(from==='Epic'?[{statTraining:{hp:10,attack:10,speed:9}}]:[])]){
        await seed({...base,rarity:from,...bad});
        assert.equal((await ascend(from,7,options)).status,'requirements');
      }
    }
    for(const bad of [{familyId:'mythwater',name:'Krakenor'},{donated:true},{name:'Unknown'}]){
      await seed({...base,...bad});await assert.rejects(ascend('Common',7),invalid);
    }
    await seed({...base,level:20,masteryWins:10});
    await assert.rejects(ascend('Common',6),stale);
    const results=await Promise.allSettled([ascend('Common',7),ascend('Common',7)]);
    assert.equal(results.filter(r=>r.value?.status==='promoted').length,1);
    assert.equal(results.filter(r=>r.reason?.code==='40001').length,1);
    assert.equal((await wallet()).shards,170);
    assert.equal((await current()).rarity,'Uncommon');
  });
  await check('Radiant and Ascension commute, failed writes roll back every debit, and older saves preserve rank',async()=>{
    await seed();
    await purchase(['shard60']);
    await ascend('Common',7);
    await owner.query("insert into private.radiant_stones(user_id,purchase_unit) values ($1,$2)",[ids.alice,randomUUID()]);
    assert.equal((await rpc('alice','scanborn_use_radiant_stone',[ids.alice,code,8])).status,'converted');
    const before=await row();
    const id=randomUUID();
    await owner.query("alter table public.player_saves add constraint fail_promote check(revision<>10) not valid");
    try {await assert.rejects(ascend('Uncommon',9,{id}),{code:'23514'});}
    finally {await owner.query('alter table public.player_saves drop constraint fail_promote');}
    assert.deepEqual(await row(),before);
    assert.equal((await wallet()).shards,50);
    assert.equal((await ascend('Uncommon',9,{id})).status,'promoted');
    const m=await current();
    assert.equal(m.radiant,true);assert.equal(m.rarity,'Rare');assert.equal(m.originalRarity,'Common');
    assert.equal((await wallet()).shards,25);
    assert.equal(await rpc('alice','scanborn_check_radiant_backup',[JSON.stringify([m])]),true);
    await seed(base);
    assert.deepEqual(await current(),m);
    await assert.rejects(seed({...base,name:'Riptalon'}),{code:'23514'});
    assert.equal((await wallet()).shards,25);
  });
}
