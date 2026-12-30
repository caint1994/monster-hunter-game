import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';

// Each RPC opens a fresh authenticated connection to the disposable database.
// The caller routes synthetic purchases and redeliveries through the verifier.
export async function checkWalletSpending({check,owner,ids,rpc,asUser,row,snapshot,purchase}) {
  const wallet = (user='alice') => rpc(user,'scanborn_ascension_wallet',[ids[user]]);
  const stones = (user='alice') => rpc(user,'scanborn_radiant_stones',[ids[user]]).then(Number);
  const save = (payload,revision) => asUser('alice', c =>
    c.query('select public.write_player_save($1,45,$2)',[payload,revision]));

  await check('verified ST survive save restoration and only one concurrent stone purchase spends them',async()=>{
    const backup = await row();
    const replay = await purchase('alice','st_1200');
    assert.deepEqual(await row(),backup);
    const devices = await Promise.all([wallet(),wallet()]);
    assert.deepEqual(devices.map(w=>[w.balance,w.version]),[[1200,1],[1200,1]]);
    const spend = (request,version) => rpc('alice','scanborn_ascension_shop',
      [ids.alice,'spend','stone',request,version,null]);
    const requests = [randomUUID(),randomUUID()];
    const results = await Promise.all(devices.map((w,i)=>spend(requests[i],w.version)));
    assert.deepEqual(results.map(r=>r.status).sort(),['changed','spent']);
    assert.ok(results.every(r=>r.balance===200 && r.version===2));
    assert.equal(await stones(),1);

    // Restore a genuine pre-payment snapshot after a later save has been written.
    await save(snapshot({monsterHunterEconomy:'{"coins":777}'}),7);
    await save(backup.payload,8);
    assert.deepEqual((await row()).payload,backup.payload);
    await replay();
    const winner = results.findIndex(r=>r.status==='spent');
    assert.equal((await spend(requests[winner],1)).status,'replayed');
    const current = await wallet();
    assert.deepEqual([current.balance,current.version,await stones()],[200,2,1]);
    assert.deepEqual(current.fullHistory.map(h=>[h.kind,h.amount]),[['stone',-1000],['credit',1200]]);
    assert.deepEqual([(await wallet('bob')).balance,await stones('bob')],[0,0]);
  });

  await check('a paid crystal bundle blocks stale saves and stays single on both payment and spend retries',async()=>{
    const backup = await row();
    const replay = await purchase('alice','st_100');
    const request = randomUUID();
    const buy = () => rpc('alice','scanborn_upgrade_bundle',[ids.alice,'rare3','{}',request,1,7]);
    const receipt = await buy();
    assert.deepEqual([receipt.status,receipt.balance,receipt.revision],['spent',75,8]);
    const saved = await row();
    const inventory = payload => JSON.parse(payload.data.monsterInventory);
    assert.equal(inventory(saved.payload).crystal,inventory(backup.payload).crystal+3);
    await assert.rejects(save(backup.payload,7),{code:'40001'});
    await replay();
    assert.equal((await buy()).status,'replayed');
    assert.deepEqual(await row(),saved);
    const current = await wallet();
    assert.deepEqual([current.balance,current.version],[75,2]);
    const ledger = await owner.query(
      'select kind,amount,balance from private.seeker_token_ledger where user_id=$1 order by version',
      [ids.alice]);
    assert.deepEqual(ledger.rows,[
      {kind:'credit',amount:100,balance:100},{kind:'rare3',amount:-25,balance:75}
    ]);
  });
}
