// Part of the disposable PostgreSQL suite. Only this isolated test transaction
// substitutes deterministic draws for the production UUIDv4 source.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const source = await readFile(new URL('../script.js', import.meta.url), 'utf8');
function gameFunction(name) {
  const start = source.indexOf('  function ' + name + '(');
  assert.notEqual(start, -1, name);
  return source.slice(start, source.indexOf('\n  }', start) + 4);
}
const game = vm.runInNewContext([
  source.slice(source.indexOf('const families ='), source.indexOf('const rarityXP =')),
  source.slice(source.indexOf('const speciesBaseStats='), source.indexOf('function getSpeciesBaseStats(')),
  ...['getFamily','speciesIndex','getSpeciesBaseStats','individualPotential','trainingAllocation',
    'monsterStats','rewardHash','discoveryHash','updateMonsterForm'].map(gameFunction),
  '({ordinaryFamilies, savedMonster, discoveryHash, monsterStats, updateMonsterForm})'
].join('\n'), {testMode:false});

function monsterFor(receipt) {
  const barcode = receipt.rewardCode;
  assert.match(barcode, /^029977\d{7}$/);
  assert.equal([...barcode].reduce((s, v, i) => s + Number(v)*(i%2 ? 3 : 1), 0)%10, 0);
  const roll = game.discoveryHash(barcode)%100;
  assert.ok(roll >= 10 && roll < 50);
  assert.ok(game.discoveryHash(barcode + '|rare-event-v132')%10000 >= 86);
  const familyId = game.ordinaryFamilies[game.discoveryHash(barcode+'family')%16].id;
  const r = game.discoveryHash(barcode+'rarity')%100;
  const rarity = r<50?'Common':r<80?'Uncommon':r<94?'Rare':r<99?'Epic':'Legendary';
  const m = {barcode, familyId, rarity, level:25, xp:12, attack:21, defence:14, radiant:true};
  if (receipt.token) m.radiantToken = receipt.token;
  game.updateMonsterForm(m);
  return game.savedMonster(m);
}

export async function checkRadiantForms({check, owner, asUser, ids, snapshot}) {
  const first = async (sql, params) => (await owner.query(sql, params)).rows[0];
  const guest = async request => (await first('select public.scanborn_guest_roll($1) as receipt', [request])).receipt;
  const scan = async (code, request) =>
    (await first('select public.register_daily_barcode_scan_v3($1,$2,false) as receipt', [code, request])).receipt;
  const login = async name => {
    await owner.query('reset role');
    await owner.query("select set_config('request.jwt.claim.sub',$1,true)", [ids[name] || '']);
    await owner.query(name ? 'set local role authenticated' : 'set local role anon');
  };
  const canRestore = async monsters => (await first(
    'select public.scanborn_check_radiant_backup($1) as ok', [JSON.stringify(monsters)])).ok;
  const save = (monsters, revision) => owner.query('select public.write_player_save($1,45,$2)',
    [snapshot({monsterCollection: JSON.stringify(monsters)}), revision]);
  const reject = async (monsters, revision) => {
    await owner.query('savepoint expect_rejection');
    await assert.rejects(save(monsters, revision), {code: '23514'});
    await owner.query('rollback to expect_rejection');
  };

  await check('Guest reservations are idempotent, private and unavailable to authenticated callers', async () => {
    const request = randomUUID();
    const reserve = () => asUser(null, async c => {
      await c.query("select set_config('request.jwt.claims','{}',true)");
      return c.query('select public.scanborn_guest_roll($1) as receipt',[request]);
    }, 'anon');
    const [a, b] = await Promise.all([reserve(), reserve()]);
    assert.deepEqual(a.rows, b.rows);
    assert.equal((await first('select count(*)::int n from private.radiant_guest_receipts')).n, 1);
    await assert.rejects(asUser('alice', c => c.query('select public.scanborn_guest_roll($1)', [request])), {code:'42501'});
    for (const table of ['radiant_entitlements','radiant_guest_receipts']) {
      await assert.rejects(asUser('alice', c => c.query('select * from private.'+table)), {code:'42501'});
    }
    await assert.rejects(asUser('alice', c => c.query('select private.roll_radiant()')), {code:'42501'});
  });

  await check('1/250 precedes loot, retries preserve the decision, saves require the exact earned individual', async () => {
    await owner.query('begin');
    try {
      // The pre-versioned scanner energy state and FNV helper live outside
      // the repository migrations. Only the lock and balance are relevant here.
      await owner.query(`
        create table private.scanner_energy(user_id uuid primary key, energy integer, updated_at timestamptz);
        create function private.scanner_energy_state() returns jsonb language sql as $$
          select jsonb_build_object('energy',energy,'developer',false)
            from private.scanner_energy where user_id=auth.uid() for update
        $$;
        create function private.scanborn_wild_fnv(p_code text) returns bigint language plpgsql immutable as $$
        declare h bigint:=2166136261;
        begin
          for i in 1..length(p_code) loop
            h:=((h # ascii(substr(p_code,i,1)))*16777619)%4294967296;
          end loop;
          return h;
        end $$;
      `);
      await owner.query('insert into private.scanner_energy values ($1,1,now())', [ids.alice]);
      await owner.query('delete from public.player_saves where user_id in ($1,$2)', [ids.bob,ids.developer]);
      const def = await first("select pg_get_functiondef('private.roll_radiant()'::regprocedure) as fn");
      await owner.query(def.fn.replace('gen_random_uuid()', "current_setting('test.draw')::uuid"));
      await owner.query(`do $$
        begin
          for i in 0..499 loop
            perform set_config('test.draw',lpad(to_hex(i),8,'0')||'-0000-4000-8000-000000000000',true);
            if private.roll_radiant() is distinct from (i in (0,250)) then
              raise exception 'Unexpected Radiant decision at draw %',i;
            end if;
          end loop;
        end $$`);
      const setDraw = n => owner.query("select set_config('test.draw',$1,true)", [n+'-0000-4000-8000-000000000000']);
      await setDraw('00000000');
      await login('alice');
      const request = randomUUID(), code='4006381333931';
      const won = await scan(code,request);
      assert.equal(won.status,'accepted');
      assert.equal(won.radiant,true);
      const m = monsterFor(won);
      await setDraw('00000001');
      assert.deepEqual(await scan(code,request),{...won,replayed:true});
      assert.equal((await scan(code,randomUUID())).status,'already_scanned_today');
      assert.equal((await scan('5012345678900',randomUUID())).status,'insufficient_energy');
      await reject([{...m, barcode:'forged'}],7);
      await reject([{...m, rarity:'Mythical'}],7);
      await reject([{...m, name:'Oaklord'}],7);
      await reject([{...m, radiant:'true'}],7);
      await reject([m,{...m,radiant:false}],7);
      await save([m],7);
      assert.equal(await canRestore([m]),true);
      assert.equal(await canRestore([m,m]),false);
      assert.equal(await canRestore([{...m,name:'Oaklord'}]),false);
      assert.equal(await canRestore({invalid:true}),false);
      // Restoring a pre-upgrade backup of the same monster preserves form.
      await save([{...m, radiant:false, level:44}],8);
      assert.equal((await scan(code,request)).status,'already_scanned_today');
      await login('bob');
      assert.equal(await canRestore([m]),false);
      await reject([m],0);
      await owner.query('reset role');
      const updated = await first(`select (payload#>>'{data,monsterCollection}')::jsonb->0 m
        from public.player_saves where user_id=$1`,[ids.alice]);
      assert.deepEqual(updated.m,JSON.parse(JSON.stringify({...m,level:44})));
      assert.equal((await first('select energy from private.scanner_energy')).energy,0);
      assert.equal((await first('select count(*)::int n from private.radiant_entitlements')).n,1);

      await owner.query(`insert into private.radiant_entitlements
        values($1,'alias-backup','light','Luminox','Rare','stone')`, [ids.alice]);
      await login('alice');
      const alias = {barcode:'alias-backup', familyId:'light', name:'Luminala', rarity:'Rare'};
      assert.equal(await canRestore([m,alias]),true);
      assert.equal(await canRestore([{...alias,name:'Luminox'}]),true);
      assert.equal(await canRestore([m,{...alias,rarity:'Common'}]),false);
      await owner.query('reset role');
      await owner.query(`insert into private.radiant_guest_receipts(request_id,issued_at)
          select gen_random_uuid(),now()-interval '4 days' from generate_series(1,6)`);
      await login(null);
      assert.deepEqual(await guest(randomUUID()),{radiant:false});
      await owner.query('reset role');
      assert.equal((await first(`select count(*)::int n from private.radiant_guest_receipts
        where issued_at < now()-interval '3 days'`)).n,2);
      await login(null);
      await setDraw('00000000');
      const guestId = randomUUID(), receipt = await guest(guestId);
      await setDraw('00000001');
      assert.deepEqual(await guest(guestId),receipt);
      assert.equal(new Set([receipt.rewardCode, ...receipt.alternates]).size,3);
      const imported = monsterFor({...receipt, rewardCode:receipt.alternates[1]});
      await login('bob');
      await reject([{...imported, familyId:'mythfire'}],0);
      await reject([{...imported, radiantToken:randomUUID()}],0);
      await save([imported],0);
      await save([{...imported, xp:20}],1);
      await login('developer');
      await reject([imported],0);
      await reject([monsterFor(receipt)],0);
    } finally {
      await owner.query('rollback');
    }
  });

  await check('All 52 normal and Radiant combat snapshots match browser stats, including training and Mythical forms', async () => {
    const roster = (await owner.query(`select family, species from private.wild_species_identity
        where rules_version='138.10.1' order by family_index,form_index`)).rows;
    assert.equal(roster.length,52);
    for (const [i, {family, species}] of roster.entries()) for (const radiant of [false,true]) {
      const myth = family.startsWith('myth');
      const m = {name:species, familyId:family, barcode:myth?'MYTHICAL-'+family:String(5901234123400+i),
        level:i%2 ? 100 : 37, rarity:myth?'Mythical':'Rare', masteryWins:160,
        statTraining:{hp:1,attack:5,defence:10,specialAttack:0,specialDefence:8,speed:10}};
      if (radiant) m.radiant=true;
      const row = await first(`
        select seeker_arena.snapshot($1,'{}') as legacy,
          private.scanborn_wild_combat_snapshot($1,'{}','138.10.1',false) as wild,
          seeker_arena.squad_snapshot($1,'{}','competitive') as squad,
          seeker_arena.pvp_visible(seeker_arena.squad_snapshot($1,'{}','casual')) as visible`, [m]);
      const expected = JSON.parse(JSON.stringify(game.monsterStats(m,row.legacy.prestige)));
      for (const side of [row.legacy,row.wild,row.squad]) {
        assert.equal(side.radiant,radiant);
        assert.deepEqual(side.stats,expected,species);
      }
      assert.equal(row.visible.radiant,radiant);
      assert.ok(!('barcode' in row.visible || 'radiantToken' in row.visible));
    }
  });
}
