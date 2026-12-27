// Runs only inside the isolated PostgreSQL gifting fixture after all migrations.
import assert from 'node:assert/strict';

export async function checkRadiantStones({check, owner, ids, asUser, rpc, row, snapshot, send}) {
  const specimen = {name:'Riptalon', familyId:'water', rarity:'Rare', barcode:'5901234123457',
    level:37, xp:99, nickname:'Already trained', training:{attack:3}, reserved:true,
    potential:{hp:2}, equipment:'tide-ring', extraPlayerField:{preserved:true}};
  const other = {...specimen, barcode:'5012340000133', name:'Tideclaw'};
  const balance = (user='alice') => rpc(user,'scanborn_radiant_stones',[ids[user]]).then(Number);
  const convert = (barcode=specimen.barcode, revision=7) =>
    rpc('alice','scanborn_use_radiant_stone',[ids.alice, barcode, revision]);
  const seed = async (monsters, extra={}) => {
    const save = snapshot({monsterCollection:JSON.stringify(monsters), ...extra});
    await owner.query('update public.player_saves set payload=$1 where user_id=$2',[save,ids.alice]);
    return save;
  };
  const denied = {code:'42501'};

  await check('Radiant Stones cannot be created by guests, save edits or developer gifts', async () => {
    for (const user of ['anonymous','unverified','banned','deleted']) {
      await assert.rejects(balance(user),denied);
      await assert.rejects(rpc(user,'scanborn_use_radiant_stone',[ids[user],specimen.barcode,7]),denied);
    }
    await assert.rejects(rpc(null,'scanborn_radiant_stones',[ids.alice],'anon'),denied);
    await assert.rejects(rpc('bob','scanborn_radiant_stones',[ids.alice]),denied);
    await assert.rejects(rpc('bob','scanborn_use_radiant_stone',[ids.alice,specimen.barcode,7]),denied);
    await assert.rejects(asUser('alice',c => c.query(
      "insert into private.radiant_stones(purchase_unit,user_id) values('fake',auth.uid())")),denied);
    await assert.rejects(send([{type:'item', itemId:'radiantStone', quantity:1}]));
    await seed([specimen], {monsterInventory:'{"radiantStone":10}'});
    const before = await row();
    assert.equal(await balance(),0);
    assert.deepEqual(await convert(),{status:'no_stones'});
    assert.deepEqual(await row(),before);
  });

  await check('a failed save rolls back both the stone debit and Radiant status', async () => {
    await owner.query("insert into private.radiant_stones(purchase_unit,user_id) values ('rollback',$1)",[ids.alice]);
    await seed([specimen]);
    const before = await row();
    await owner.query('alter table public.player_saves add constraint test_reject_revision check (revision < 8) not valid');
    try {
      await assert.rejects(convert(),{code:'23514',constraint:'test_reject_revision'});
    } finally {
      await owner.query('alter table public.player_saves drop constraint test_reject_revision');
    }
    assert.equal(await balance(),1);
    assert.deepEqual(await row(),before);
    const grants = await owner.query('select * from private.radiant_entitlements where user_id=$1',[ids.alice]);
    assert.equal(grants.rowCount,0);
  });

  await check('one confirmed stone preserves the full save and retries spend nothing', async () => {
    // Only the test database owner can supply synthetic paid units.
    await owner.query("insert into private.radiant_stones(purchase_unit,user_id) values ('test-a',$1), ('test-b',$1)",[ids.alice]);
    assert.equal(await balance(),2);
    assert.equal(await balance('bob'),0);
    const invalid = {code:'22023'};
    await seed([specimen],{monsterDiscoveryExpansion:JSON.stringify({expedition:{barcode:specimen.barcode}})});
    await assert.rejects(convert(),invalid);
    await seed([specimen,specimen]);
    await assert.rejects(convert(),invalid);
    await seed([{...specimen, name:'Emberfang'}]);
    await assert.rejects(convert(),invalid);
    await seed([{...specimen, donated:true}]);
    await assert.rejects(convert(),invalid);
    const payload = await seed([other,specimen]);
    await assert.rejects(convert('unknown'),invalid);
    await assert.rejects(convert(specimen.barcode,6),{code:'40001'});
    assert.equal(await balance(),2);
    const receipts = await Promise.all([convert(),convert()]);
    assert.deepEqual(receipts.map(r=>r.status).sort(),['already_radiant','converted']);
    assert.ok(receipts.every(r=>r.revision===8));
    assert.equal(await balance(),1);
    const saved = await row();
    assert.equal(Number(saved.revision),8);
    assert.deepEqual(JSON.parse(saved.payload.data.monsterCollection),[other,{...specimen,radiant:true}]);
    payload.data.monsterCollection = saved.payload.data.monsterCollection;
    assert.deepEqual(saved.payload,payload);
    const registry = await owner.query('select barcode,origin from private.radiant_entitlements where user_id=$1',[ids.alice]);
    assert.deepEqual(registry.rows,[{barcode:specimen.barcode,origin:'stone'}]);
    await assert.rejects(convert(other.barcode),{code:'40001'});
    assert.deepEqual(await convert(other.barcode,8),{status:'converted',revision:9});
    assert.equal(await balance(),0);
  });
}
