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

  // Filtered fields sent by the game. Older completions have no echoes or
  // knockVersion. A new win can be redeemed before choosing a way home.
  const legacy = {
    stage:4, forged:true, rang:true, shell:true, visited:true, wins:['rivenReef','nella'],
    advice:true, crest:true, message:true,
    fire:{won:true,crown:true}, wood:{victory:true,read:true}, storm:{won:true,reply:'lyra'},
    ice:{won:true,decoded:true}, wind:{won:true,read:true}, iron:{won:true,home:true},
    fen:{won:true,plant:'wood'}, dusk:{won:true,done:true}, star:{won:true,reply:'map'},
    deep:{won:true,done:true}, kiln:{won:true,call:'home',done:true},
    origin:{won:true,lit:['west','east','north'],bridge:true,knocks:3,answer:true,done:true},
    roads:{won:Array.from({length:15},(_,i)=>i)},
    finale:{arrived:true,met:true,seals:['reef','crater','hollow'],open:true,won:true}
  };
  const victory = {
    ...legacy, storm:{won:true,reply:'terra'}, fen:{won:true,plant:'fen'}, star:{won:true,reply:'warn'},
    kiln:{...legacy.kiln,call:'below'}, origin:{...legacy.origin,lit:['east','west','north']},
    finale:{...legacy.finale,seals:['hollow','reef','crater'],knockVersion:1,echoes:5}
  };
  const name = 'scanborn_claim_krakenor_stone';
  const award = (story=victory,user='alice') => rpc(user,name,[ids[user],story]);
  const ineligible = {status:'ineligible',available:false};
  const issued = {status:'issued',available:true};
  const spent = {status:'already_claimed',available:false};

  await check('only an active verified owner with a collection and full Sky Vault victory can claim', async () => {
    for (const user of ['anonymous','unverified','banned','deleted'])
      await assert.rejects(award(victory,user),denied);
    await assert.rejects(rpc(null,name,[ids.alice,victory],'anon'),denied);
    await assert.rejects(rpc('bob',name,[ids.alice,victory]),denied);
    await assert.rejects(rpc('alice',name,[null,victory]),denied);
    assert.deepEqual(await award(victory,'developer'),ineligible);
    for (const monsters of [[],[{...specimen,donated:true}], [{...specimen,name:'Unknown'}]]) {
      await seed(monsters);
      assert.deepEqual(await award(),ineligible);
    }
    await seed([specimen]);
    const before = await row();
    for (const story of [
      null, {}, {finale:{won:true}}, {...victory,previewMode:true}, {...victory,guest_ticket:'bad'},
      {...victory,storm:{}}, {...victory,roads:{won:[14]}}, {...victory,origin:legacy.origin},
      {...victory,roads:{won:[...victory.roads.won,14]}}, {...victory,star:{won:false,reply:'map'}},
      ...[{won:false},{won:'true'},{open:false},{seals:['reef','reef','hollow']},
        {echoes:4},{echoes:undefined},{knockVersion:0},{knockVersion:undefined}].map(fields =>
          ({...victory,finale:{...victory.finale,...fields}}))
    ]) assert.deepEqual(await award(story),ineligible);
    assert.deepEqual(await row(),before);
    assert.equal(await balance(),0);
  });

  await check('concurrent wins, legacy saves and replay after Mythical conversion share one Krakenor stone', async () => {
    const guardian = {...specimen,name:'Krakenor',familyId:'mythwater',rarity:'Mythical'};
    await seed([guardian]);
    const before = await row();
    const receipts = await Promise.all([award(),award(legacy),award(),award()]);
    assert.deepEqual(receipts.map(r=>r.status).sort(),['already_claimed','already_claimed','already_claimed','issued']);
    assert.ok(receipts.every(r=>r.available));
    assert.equal(await balance(),1);
    assert.equal(await balance('bob'),0);
    assert.deepEqual(await row(),before);
    assert.deepEqual(await convert(),{status:'converted',revision:8});
    assert.deepEqual(JSON.parse((await row()).payload.data.monsterCollection),[{...guardian,radiant:true}]);
    assert.deepEqual(await award(),spent);
    assert.deepEqual(await award(legacy),spent);
    assert.equal(await balance(),0);
    assert.equal((await owner.query('select * from private.radiant_stones')).rowCount,1);
  });

  await check('one guest ticket cannot reward two accounts, even when imported simultaneously', async () => {
    const guest = {...legacy,guest_ticket:'327a9f64-849c-4312-9036-c23f09c87e12'};
    await owner.query('update public.player_saves set payload=$1',[snapshot({monsterCollection:JSON.stringify([specimen])})]);
    const accounts = ['alice','bob'];
    const results = await Promise.all(accounts.map(user=>award(guest,user)));
    const winner = results.findIndex(r=>r.status==='issued');
    assert.notEqual(winner,-1);
    const loser = 1-winner;
    assert.deepEqual(results[winner],issued);
    assert.deepEqual(results[loser],ineligible);
    assert.deepEqual(await award(guest,accounts[winner]),{status:'already_claimed',available:true});
    assert.deepEqual(await award(guest,accounts[loser]),ineligible);
    assert.equal(await balance(accounts[loser]),0);
    assert.deepEqual(await award(victory,accounts[loser]),issued);
    assert.deepEqual(await award(guest,accounts[loser]),ineligible);
    assert.equal(await balance('alice'),1);
    assert.equal(await balance('bob'),1);
  });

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
