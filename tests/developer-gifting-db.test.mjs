import {installMoveStudio,checkMoveStudio} from './move-studio-db.mjs';
import {checkFirstHunt} from './first-hunt-db.mjs';
import {checkSpecies072} from './species-072-db.mjs';
import {checkSovereignFeather} from './sovereign-feather-db.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createServer} from 'node:net';
import {pathToFileURL} from 'node:url';
import {checkRadiantForms} from './radiant-forms-db.mjs';
import {checkBattleTypes} from './insect-warrior-db.mjs';
import {checkRadiantStones} from './radiant-stones-db.mjs';
import {checkEarning} from './earning-db.mjs';
import {checkShards} from './shards-db.mjs';
import {checkAscension} from './ascension-db.mjs';
import {checkSeekerShop} from './seeker-shop-db.mjs';
import {checkSeekerTokens} from './seeker-tokens-db.mjs';
import {checkUpgradeBundles} from './upgrade-bundles-db.mjs';

// This suite launches its own PostgreSQL process. It never reads project keys,
// environment database URLs, user sessions, or a linked Supabase project.
const require = createRequire(new URL('./gifting/package.json', import.meta.url));
const {default: EmbeddedPostgres} = await import(pathToFileURL(require.resolve('embedded-postgres')));
const {Client} = require('pg');
const root = new URL('../', import.meta.url);
const fixture = new URL('./gifting/auth-fixture.sql', import.meta.url);
const studioMigration = '20270102001500_move_studio.sql';
const capacityMigration = '20270101173000_player_save_capacity.sql';
const protection = await readFile(new URL('supabase/save-protection.sql', root), 'utf8');
const knockturnMigration = '20261228181000_knockturn.sql';
// The roster migration extends the exact-species gift catalogue as well as
// the battle tables. Install it after both in the legacy upgrade exercise.
const requiresGiftSchema = name => /gift/.test(name) || name === knockturnMigration
  || name.endsWith('_four_scanborn.sql') || name.endsWith('_insect_warrior.sql')
  || name.endsWith('_five_scanborn.sql') || name.endsWith('_species_063_067.sql')
  || name.endsWith('_species_068_072.sql') || name.endsWith('_sovereign_feather.sql')
  || name === capacityMigration || name === studioMigration;
const ids = Object.freeze({
  developer: '10000000-0000-4000-8000-000000000001',
  alice: '10000000-0000-4000-8000-000000000002',
  bob: '10000000-0000-4000-8000-000000000003',
  unverified: '10000000-0000-4000-8000-000000000004',
  anonymous: '10000000-0000-4000-8000-000000000005',
  banned: '10000000-0000-4000-8000-000000000006',
  deleted: '10000000-0000-4000-8000-000000000007'
});
const emails = Object.fromEntries(Object.keys(ids).map(name => [name, name + '@scanborn.invalid']));
const saveKeys = [
  'monsterCollection', 'monsterBestiary', 'monsterInventory', 'monsterRewardBarcodes',
  'monsterRegionProgress', 'monsterRegionBossMedals', 'monsterChampionshipWins',
  'monsterHunterEconomy', 'monsterHunterMissions', 'monsterDiscoveryExpansion'
];
const oldMonster = {
  barcode: '5901234123457', familyId: 'water', rarity: 'Rare', level: 37, xp: 99,
  attack: 88, defence: 47, nickname: 'Keep my progress', reserved: true,
  training: {attack: 3}, extraPlayerField: {preserved: true}
};
function snapshot(overrides = {}) {
  return {format: 'monster-hunter', version: 45, data: {
    monsterCollection: JSON.stringify([oldMonster]),
    monsterBestiary: JSON.stringify(['Tideclaw', 'Riptalon', 'Abyssalord']),
    monsterInventory: JSON.stringify({potion: 7, training: 3, crystal: 4}),
    monsterRewardBarcodes: JSON.stringify(['5012340000133']),
    monsterRegionProgress: '{ "unlocked":3,"completed":[0,1] }',
    monsterRegionBossMedals: '[0,1]', monsterChampionshipWins: '4',
    monsterHunterEconomy: '{"coins":12345}',
    monsterHunterMissions: '{"daily":{"progress":7}}',
    monsterDiscoveryExpansion: '{ "claims":{},"seeker":{"hair":"original"} }',
    ...overrides
  }};
}

async function freePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('developer gifting on isolated PostgreSQL 17.6', {timeout: 120000}, async t => {
  const directory = await mkdtemp(join(tmpdir(), 'scanborn-gifting-test-'));
  const port = await freePort();
  const password = randomUUID();
  const logs = [];
  const postgres = new EmbeddedPostgres({
    databaseDir: join(directory, 'data'), port, user: 'postgres', password,
    persistent: false, postgresFlags: ['-h', '127.0.0.1', '-c', 'unix_socket_directories='],
    onLog: value => logs.push(String(value)), onError: value => logs.push(String(value))
  });
  let owner;
  const config = {host: '127.0.0.1', port, user: 'postgres', password, database: 'postgres'};
  const newClient = async (database = 'postgres') => {
    const client = new Client({...config, database});
    await client.connect();
    return client;
  };
  async function asUser(user, operation, role = 'authenticated') {
    const client = await newClient();
    try {
      await client.query('begin');
      await client.query("select set_config('request.jwt.claim.sub', $1, true), set_config('request.jwt.claims', $2, true)",
        [user ? ids[user] ?? user : '', JSON.stringify({sub: user ? ids[user] ?? user : '', role,
          user_metadata: {developer: true, is_admin: true, role: 'service_role'}})]);
      assert.ok(['authenticated', 'anon'].includes(role));
      await client.query('set local role ' + role);
      const result = await operation(client);
      await client.query('commit');
      return result;
    } catch (error) {
      await client.query('rollback');
      throw error;
    } finally {
      await client.end();
    }
  }
  async function rpc(user, name, args = [], role = 'authenticated') {
    assert.match(name, /^scanborn_[a-z_]+$/);
    return asUser(user, async client => (await client.query(
      `select public.${name}(${args.map((_, i) => '$' + (i + 1)).join(',')}) as result`, args
    )).rows[0].result, role);
  }
  async function send(rewards = [{type: 'item', itemId: 'potion', quantity: 2}], options = {}) {
    return rpc(options.user ?? 'developer', 'scanborn_send_gift', [
      options.email ?? emails.alice, JSON.stringify(rewards), options.message ?? 'A gift from the developer',
      options.requestId ?? randomUUID()
    ]);
  }
  async function claim(gift, revision = 7, user = 'alice') {
    return rpc(user, 'scanborn_claim_gift', [gift, revision]);
  }
  const permissionDenied = error => error?.code === '42501';
  const conflict = error => error?.code === '40001';
  const row = async (user = 'alice') => (await owner.query('select * from public.player_saves where user_id=$1', [ids[user]])).rows[0];
  const giftRow = async gift => (await owner.query('select * from scanborn_gifting.gifts where id=$1', [gift])).rows[0];
  async function reset() {
    await owner.query('truncate private.first_hunt_draws,private.ascension_trials,private.ascension_history,private.ascension_shards,scanborn_gifting.gifts, private.radiant_guest_receipts, private.radiant_entitlements, private.radiant_stones, private.seeker_token_ledger, private.seeker_loadout, private.seeker_banners, private.seeker_checkins, private.seeker_claims');
    await owner.query('delete from public.player_saves');
    await owner.query('delete from scanborn_gifting.developers');
    await owner.query('insert into scanborn_gifting.developers(user_id) values ($1)', [ids.developer]);
    await owner.query('update auth.users set email_confirmed_at=now(),is_anonymous=false,deleted_at=null,banned_until=null');
    await owner.query('update auth.users set email_confirmed_at=null where id=$1', [ids.unverified]);
    await owner.query('update auth.users set is_anonymous=true where id=$1', [ids.anonymous]);
    await owner.query("update auth.users set banned_until=now()+interval '1 day' where id=$1", [ids.banned]);
    await owner.query('update auth.users set deleted_at=now() where id=$1', [ids.deleted]);
    for (const user of ['alice', 'bob']) await owner.query(
      'insert into public.player_saves(user_id,payload,schema_version,revision) values($1,$2,45,7)', [ids[user], snapshot()]
    );
  }
  async function check(name, fn) {
    await t.test(name, async () => {await reset(); await fn();});
  }
  async function applyMigration(client, filename) {
    if (filename === knockturnMigration) {
      await client.query(await readFile(new URL('./knockturn-db.fixture.sql', import.meta.url), 'utf8'));
    }
    if (filename === '20261227210001_item_combat.sql') {
      const {installWildItemFixture}=await import('./pvp/item-combat.mjs');
      await installWildItemFixture(client);
    }
    if (filename === '20261227122055_radiant_forms.sql') {
      // The deployed scanner v3 patch predates the Radiant registry.
      await client.query(await readFile(new URL('supabase/patches/scanner_randomisation.sql', root), 'utf8'));
    }
    if (filename === '20261221225000_rechargeable_scanner.sql') {
      await client.query(await readFile(new URL('./pvp/wild-overload-fixture.sql', import.meta.url), 'utf8'));
    }
    // The deployed combat catalogue is a prerequisite to the PvP migration.
    // Reproduce it in each disposable database, including the legacy upgrade.
    if (filename === '20261219163000_squad_pvp_combat.sql') {
      const prerequisite = await client.query("select to_regprocedure('private.scanborn_gear_bonus(text,integer)') is not null as ready");
      if (!prerequisite.rows[0].ready) await client.query(await readFile(new URL('./pvp/combat-rules-fixture.sql', import.meta.url), 'utf8'));
    }
    if (filename === '20261220230000_wild_battle_interface_parity.sql') {
      // Wild encounter tables predate the versioned repository migrations.
      // Reproduce their schema in this disposable gifting-only database;
      // the independent wild parity suite exercises the actual combat RPC.
      await client.query(`create schema if not exists private;
        create table if not exists private.wild_encounters(
          id uuid primary key,user_id uuid not null references auth.users(id),status text not null,barcode text not null);
        create table if not exists private.wild_battle_sessions(
          encounter_id uuid primary key references private.wild_encounters(id),rules_version text,state jsonb,turn_number integer,status text,updated_at timestamptz);`);
    }
    const sql = await readFile(new URL('supabase/migrations/' + filename, root), 'utf8');
    if (filename === studioMigration) await installMoveStudio(client,sql);
    else await client.query(sql);
  }
  try {
    await postgres.initialise();
    await postgres.start();
    owner = await newClient();
    await owner.query(await readFile(fixture, 'utf8'));
    const migrations = (await readdir(new URL('supabase/migrations/', root))).filter(name => name.endsWith('.sql')).sort();
    assert.ok(migrations.some(name => /gift/.test(name)), 'A gifting migration must be committed');
    for (const filename of migrations) await applyMigration(owner, filename);
    for (const [name, id] of Object.entries(ids)) await owner.query(
      'insert into auth.users(id,email,email_confirmed_at,raw_user_meta_data) values($1,$2,now(),$3)',
      [id, emails[name], {developer: true, is_admin: true, role: 'service_role'}]
    );

    await check('anonymous callers cannot access any gifting RPC', async () => {
      const functions = [
        ['scanborn_gift_access', []], ['scanborn_gift_catalog', []], ['scanborn_pending_gifts', []],
        ['scanborn_gift_history', [null, null, 25]], ['scanborn_claim_gift', [randomUUID(), 7]],
        ['scanborn_mark_gift_seen', [randomUUID()]],
        ['scanborn_send_gift', [emails.alice, '[]', '', randomUUID()]]
      ];
      for (const [name, args] of functions) await assert.rejects(rpc(null, name, args, 'anon'), permissionDenied, name);
    });

    await check('only an active, verified allowlisted developer can send', async () => {
      assert.equal(await rpc('developer', 'scanborn_gift_access'), true);
      assert.equal(await rpc('alice', 'scanborn_gift_access'), false);
      await assert.rejects(send(undefined, {user: 'alice'}), permissionDenied);
      assert.ok((await rpc('alice', 'scanborn_gift_catalog')).items.length > 0);
      for (const status of ['email_confirmed_at=null', 'is_anonymous=true', 'banned_until=now()+interval \'1 day\'', 'deleted_at=now()']) {
        await owner.query('update auth.users set email_confirmed_at=now(),is_anonymous=false,banned_until=null,deleted_at=null where id=$1', [ids.developer]);
        await owner.query('update auth.users set ' + status + ' where id=$1', [ids.developer]);
        await assert.rejects(rpc('developer', 'scanborn_gift_access'), permissionDenied, status);
        await assert.rejects(send(), permissionDenied, status);
      }
    });

    await check('user metadata cannot grant permissions and allowlist revocation applies immediately', async () => {
      await assert.rejects(send(undefined, {user: 'bob'}), permissionDenied);
      await owner.query('delete from scanborn_gifting.developers where user_id=$1', [ids.developer]);
      assert.equal(await rpc('developer', 'scanborn_gift_access'), false);
      await assert.rejects(send(), permissionDenied);
      await assert.rejects(asUser('bob', client => client.query('insert into scanborn_gifting.developers(user_id) values($1)', [ids.bob])), permissionDenied);
    });

    await check('private tables and helper functions cannot be used to forge gifts or claims', async () => {
      const gift = await send();
      for (const sql of [
        'select * from scanborn_gifting.developers', 'select * from scanborn_gifting.gifts',
        "update scanborn_gifting.gifts set claimed_at=now()", 'delete from scanborn_gifting.gifts',
        "insert into scanborn_gifting.gifts(sender_id,recipient_id,request_id,rewards) values('" + ids.alice + "','" + ids.alice + "','" + randomUUID() + "','[]')"
      ]) await assert.rejects(asUser('alice', client => client.query(sql)), permissionDenied);
      assert.equal((await giftRow(gift)).claimed_at, null);
      const grants = await owner.query(`select n.nspname,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='scanborn_gifting' and has_function_privilege('anon',p.oid,'execute')`);
      assert.deepEqual(grants.rows, [], 'Anonymous role must not execute any private helper');
      for (const sql of ['select scanborn_gifting.require_user()', 'select scanborn_gifting.catalog_data()',
        "select scanborn_gifting.normalize_rewards('[]')"]) {
        await assert.rejects(asUser('alice', client => client.query(sql)), permissionDenied);
      }
    });

    await check('unverified, anonymous, banned, deleted and missing accounts cannot read or claim gifts', async () => {
      const gift = await send();
      for (const user of ['unverified', 'anonymous', 'banned', 'deleted', randomUUID()]) {
        await assert.rejects(rpc(user, 'scanborn_pending_gifts'), permissionDenied, user);
        await assert.rejects(rpc(user, 'scanborn_gift_history', [null, null, 25]), permissionDenied, user);
        await assert.rejects(claim(gift, 7, user), permissionDenied, user);
      }
      for (const recipient of ['unverified', 'anonymous', 'banned', 'deleted']) {
        await assert.rejects(send(undefined, {email: emails[recipient]}));
      }
      await assert.rejects(send(undefined, {email: 'unknown@scanborn.invalid'}));
    });

    await check('catalog exposes exactly the supported game families and item identifiers', async () => {
      const catalog = await rpc('developer', 'scanborn_gift_catalog');
      assert.equal(catalog.bundleId, 'epic_legendary_trio');
      assert.equal(new Set(catalog.families.map(f => f.id)).size, 39);
      assert.equal(catalog.families.filter(f => !f.mythical).length, 35);
      assert.equal(new Set(catalog.items.map(i => i.id)).size, 11);
      assert.ok(catalog.items.some(i => i.id === 'stat_specialAttack'));
      assert.deepEqual(catalog.rarities, ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary']);
    });

    await check('invalid reward types, quantities, levels, rarities and extra fields are rejected', async () => {
      const invalid = [[], null, {}, [{type: 'currency', amount: 999}], [{type: 'item', itemId: 'unknown', quantity: 1}],
        ...[-1, 0, 1.5, 1000, '2', null].map(quantity => [{type: 'item', itemId: 'potion', quantity}]),
        ...[0, 101, 1.5, '2', null].map(level => [{type: 'monster', familyId: 'fire', rarity: 'Epic', level}]),
        [{type: 'monster', familyId: 'unknown', rarity: 'Epic', level: 1}],
        [{type: 'monster', familyId: 'fire', rarity: 'Mythical', level: 1}],
        [{type: 'monster', familyId: 'mythfire', rarity: 'Epic', level: 1}],
        [{type: 'item', itemId: 'potion', quantity: 2, admin: true}],
        [{type: 'monster', familyId: 'fire', rarity: 'Epic', level: 1, attack: 999999}],
        [{type: 'bundle', id: 'epic_legendary_trio'}, {type: 'item', itemId: 'potion', quantity: 1}],
        Array.from({length: 51}, () => ({type: 'item', itemId: 'potion', quantity: 1}))];
      for (const value of invalid) await assert.rejects(send(value), undefined, JSON.stringify(value));
      assert.equal((await owner.query('select count(*)::integer as n from scanborn_gifting.gifts')).rows[0].n, 0);
    });

    await check('the same send request retries one stable bundle, and different request content is rejected', async () => {
      const requestId = randomUUID();
      const bundle = [{type: 'bundle', id: 'epic_legendary_trio'}];
      const gift = await send(bundle, {requestId, email: '  ALICE@SCANBORN.INVALID  '});
      const first = await giftRow(gift);
      assert.equal(await send(bundle, {requestId}), gift);
      assert.deepEqual((await giftRow(gift)).rewards, first.rewards);
      await assert.rejects(send(undefined, {requestId}));
      await assert.rejects(send(bundle, {requestId, email: emails.bob}));
      await assert.rejects(send(bundle, {requestId, message: 'Changed message'}));
      assert.equal((await owner.query('select count(*)::integer as n from scanborn_gifting.gifts')).rows[0].n, 1);
    });

    await check('concurrent retries of one send request create exactly one gift', async () => {
      const requestId = randomUUID();
      const result = await Promise.all(Array.from({length: 6}, () => send([{type: 'bundle', id: 'epic_legendary_trio'}], {requestId})));
      assert.equal(new Set(result).size, 1);
      assert.equal((await owner.query('select count(*)::integer as n from scanborn_gifting.gifts')).rows[0].n, 1);
    });

    await check('each random bundle has two Epic and one Legendary from three different ordinary families', async () => {
      const seen = new Set();
      for (let i = 0; i < 40; i++) {
        const gift = await send([{type: 'bundle', id: 'epic_legendary_trio'}]);
        const {rewards} = await giftRow(gift);
        assert.equal(rewards.length, 3);
        assert.deepEqual(rewards.map(r => r.rarity).sort(), ['Epic', 'Epic', 'Legendary']);
        assert.equal(new Set(rewards.map(r => r.familyId)).size, 3);
        assert.ok(rewards.every(r => r.type === 'monster' && r.level === 1 && !r.familyId.startsWith('myth')));
        for (const reward of rewards) seen.add(reward.familyId);
      }
      assert.ok(seen.size > 3, 'Bundle selection should vary across requests');
    });

    await check('pending notifications are restricted to their recipient', async () => {
      const aliceGift = await send();
      const bobGift = await send(undefined, {email: emails.bob});
      assert.deepEqual((await rpc('alice', 'scanborn_pending_gifts')).map(g => g.id), [aliceGift]);
      assert.deepEqual((await rpc('bob', 'scanborn_pending_gifts')).map(g => g.id), [bobGift]);
      await assert.rejects(claim(aliceGift, 7, 'bob'), permissionDenied);
      await assert.rejects(claim(aliceGift, 7, 'developer'), permissionDenied);
      assert.equal((await giftRow(aliceGift)).claimed_at, null);
    });

    await check('marking a notification seen requires ownership and never claims the gift', async () => {
      const gift = await send();
      await assert.rejects(rpc('bob', 'scanborn_mark_gift_seen', [gift]), permissionDenied);
      const before = await row();
      await rpc('alice', 'scanborn_mark_gift_seen', [gift]);
      const marked = await giftRow(gift);
      assert.ok(marked.seen_at);
      assert.equal(marked.claimed_at, null);
      await rpc('alice', 'scanborn_mark_gift_seen', [gift]);
      assert.deepEqual((await giftRow(gift)).seen_at, marked.seen_at);
      assert.deepEqual(await row(), before);
      assert.equal((await rpc('alice', 'scanborn_pending_gifts')).length, 1);
    });

    await check('all 71 giftable species can be granted at both level boundaries without evolution', async () => {
      const catalogue = await rpc('developer', 'scanborn_gift_catalog');
      const choices = catalogue.families.flatMap(f => f.species.map(species => ({type:'monster',familyId:f.id,species,rarity:f.mythical?'Mythical':'Epic'})));
      const source = await readFile(new URL('script.js',root), 'utf8');
      const gameNames = Object.keys(JSON.parse(source.match(/const speciesProfiles=Object.freeze\((\{[^\n]+\})\);/)[1])).sort();
      assert.equal(choices.length,71);
      assert.equal(gameNames.length,72);
      assert.ok(gameNames.includes("Aureign"));
      assert.ok(!choices.some(m=>m.familyId==="mythaureign"));
      assert.deepEqual(choices.map(r=>r.species).sort(),gameNames.filter(name=>name!=="Aureign"));
      let revision=7;
      for (const level of [1,100]) {
        for(let i=0;i<choices.length;i+=26){
          const batch=choices.slice(i,i+26).map(r=>({...r,level}));
          const requestId=randomUUID();
          const gift=await send(batch,{requestId});
          assert.equal(await send(batch,{requestId}),gift);
          assert.deepEqual((await giftRow(gift)).rewards.map(r=>r.species),batch.map(r=>r.species));
          const result=await claim(gift,revision++);
          const added=JSON.parse(result.payload.data.monsterCollection).slice(-batch.length);
          assert.deepEqual(added.map(m=>m.name),batch.map(r=>r.species));
          assert.ok(added.every(m=>m.level===level&&!Object.hasOwn(m,'species')));
          assert.ok(batch.every(r=>JSON.parse(result.payload.data.monsterBestiary).includes(r.species)));
          assert.equal((await claim(gift,revision-1)).already_claimed,true);
        }
      }
      const result=await row();
      assert.equal(JSON.parse(result.payload.data.monsterCollection).length,1+2*choices.length);
    });

    await check('exact species validation rejects spoofed names, wrong families and retired forms', async () => {
      for(const [familyId,species,rarity] of [
        ['fire','Tideclaw','Epic'],['electric','Voltbit','Epic'],['mythelectric','Voltclaw','Mythical'],
        ['fire','Emberfang','Mythical'],['mythfire','Lavathan','Epic'],['fire','emberfang','Epic'],
        ['fire',null,'Epic'],['fire',42,'Epic'],['fire','Unknown','Epic']
      ]) await assert.rejects(send([{type:'monster',familyId,species,rarity,level:1}]),e=>e.code==='22023');
      await assert.rejects(send([{type:'monster',familyId:'fire',species:'Emberfang',rarity:'Epic',level:1}],{user:'alice'}),permissionDenied);
      const id=await send([{type:'monster',familyId:'fire',species:'Infernodrake',rarity:'Epic',level:1}]);
      const result=await claim(id);
      assert.equal(JSON.parse(result.payload.data.monsterCollection).at(-1).name,'Infernodrake');
      assert.equal(JSON.parse(result.payload.data.monsterBestiary).includes('Emberfang'),false);
    });

    await check('installed wild-encounter guard still blocks exact species claims without changing saves', async () => {
      await owner.query("create function private.scanborn_assert_no_pending_wild(uuid) returns void language plpgsql as $$ begin raise exception 'Pending wild encounter' using errcode='40001'; end; $$");
      try {
        const gift=await send([{type:'monster',familyId:'fire',species:'Infernodrake',rarity:'Epic',level:1}]);
        const before=await row();
        await assert.rejects(claim(gift),conflict);
        assert.deepEqual(await row(),before);
        assert.equal((await giftRow(gift)).claimed_at,null);
      } finally {await owner.query('drop function private.scanborn_assert_no_pending_wild(uuid)');}
    });

    await check('claiming items and monsters atomically preserves all unrelated saved progress', async () => {
      const before = await row();
      const gift = await send([
        {type: 'monster', familyId: 'fire', rarity: 'Epic', level: 25},
        {type: 'item', itemId: 'potion', quantity: 3},
        {type: 'item', itemId: 'stat_specialAttack', quantity: 2}
      ]);
      const result = await claim(gift);
      assert.equal(result.gift_id, gift);
      assert.equal(result.already_claimed, false);
      assert.equal(Number(result.revision), 8);
      assert.equal(result.schema_version, 45);
      const saved = await row();
      assert.deepEqual(result.payload, saved.payload);
      assert.deepEqual(JSON.parse(saved.payload.data.monsterCollection)[0], oldMonster);
      const added = JSON.parse(saved.payload.data.monsterCollection)[1];
      assert.equal(added.familyId, 'fire'); assert.equal(added.rarity, 'Epic'); assert.equal(added.level, 25);
      assert.ok(typeof added.barcode === 'string' && added.barcode.length > 0);
      assert.ok(Number.isFinite(added.attack) && Number.isFinite(added.defence));
      assert.deepEqual(JSON.parse(saved.payload.data.monsterInventory), {potion: 10, training: 3, crystal: 4, stat_specialAttack: 2});
      const forms = JSON.parse(saved.payload.data.monsterBestiary);
      for (const name of ['Tideclaw', 'Riptalon', 'Abyssalord', 'Emberfang', 'Blazetail', 'Infernodrake']) assert.ok(forms.includes(name));
      for (const key of saveKeys.filter(key => !['monsterCollection', 'monsterBestiary', 'monsterInventory'].includes(key))) {
        assert.equal(saved.payload.data[key], before.payload.data[key], key + ' must remain byte-for-byte unchanged');
      }
      assert.ok((await giftRow(gift)).claimed_at);
      assert.deepEqual(await rpc('alice', 'scanborn_pending_gifts'), []);
    });

    await check('repeat claims return the current save without adding items or reviving spent rewards', async () => {
      const gift = await send();
      await claim(gift);
      const progress = (await row()).payload;
      progress.data.monsterInventory = JSON.stringify({potion: 1, crystal: 4});
      progress.data.monsterHunterEconomy = '{"coins":777}';
      await asUser('alice', client => client.query('select public.write_player_save($1,45,8)', [progress]));
      const result = await claim(gift, 7);
      assert.equal(result.already_claimed, true);
      assert.equal(Number(result.revision), 9);
      assert.deepEqual(result.payload, progress);
      assert.deepEqual((await row()).payload, progress);
    });

    await check('concurrent claims of one gift credit it once and return consistent saves', async () => {
      const gift = await send();
      const results = await Promise.all(Array.from({length: 8}, () => claim(gift)));
      assert.equal(results.filter(result => !result.already_claimed).length, 1);
      for (const result of results) assert.equal(Number(result.revision), 8);
      assert.equal(JSON.parse((await row()).payload.data.monsterInventory).potion, 9);
      assert.equal(Number((await row()).revision), 8);
    });

    await check('concurrent different claims use revision checks and can safely retry', async () => {
      const gifts = await Promise.all([send(), send()]);
      const results = await Promise.allSettled(gifts.map(gift => claim(gift)));
      assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
      const failed = results.findIndex(r => r.status === 'rejected');
      assert.equal(results[failed].reason.code, '40001');
      await claim(gifts[failed], 8);
      assert.equal(JSON.parse((await row()).payload.data.monsterInventory).potion, 11);
      assert.equal(Number((await row()).revision), 9);
    });

    await check('a racing normal save and gift claim never overwrite one another', async () => {
      const gift = await send();
      const local = snapshot();
      local.data.monsterHunterEconomy = '{"coins":999}';
      const results = await Promise.allSettled([
        claim(gift), asUser('alice', client => client.query('select public.write_player_save($1,45,7)', [local]))
      ]);
      assert.equal(results.filter(r => r.status === 'fulfilled').length, 1);
      assert.equal(results.find(r => r.status === 'rejected').reason.code, '40001');
      if (results[1].status === 'fulfilled') {
        await claim(gift, 8);
        assert.equal((await row()).payload.data.monsterHunterEconomy, '{"coins":999}');
      }
      assert.equal(JSON.parse((await row()).payload.data.monsterInventory).potion, 9);
    });

    await check('stale revisions and missing saves leave the gift pending', async () => {
      const gift = await send();
      const before = await row();
      await assert.rejects(claim(gift, 6), conflict);
      assert.deepEqual(await row(), before);
      assert.equal((await giftRow(gift)).claimed_at, null);
      await owner.query('delete from public.player_saves where user_id=$1', [ids.alice]);
      await assert.rejects(claim(gift, 0));
      assert.equal((await giftRow(gift)).claimed_at, null);
      assert.equal(await row(), undefined);
    });

    await check('overflow rolls back the entire mixed monster and item gift', async () => {
      const data = snapshot({monsterInventory: JSON.stringify({potion: 9998, crystal: 8})});
      await owner.query('update public.player_saves set payload=$1 where user_id=$2', [data, ids.alice]);
      const gift = await send([{type: 'monster', familyId: 'water', rarity: 'Legendary', level: 1}, {type: 'item', itemId: 'potion', quantity: 2}]);
      const before = await row();
      await assert.rejects(claim(gift));
      assert.deepEqual(await row(), before);
      assert.equal((await giftRow(gift)).claimed_at, null);
    });

    await check('large v45 saves and backup checks accept the inclusive 5 MiB boundary only', async () => {
      const payload = snapshot({monsterDiscoveryExpansion:'{"padding":""}'});
      const bytes = (await owner.query('select octet_length($1::jsonb::text) as size', [payload])).rows[0].size;
      const padding = 'x'.repeat(5242880 - bytes);
      const store = revision => asUser('alice', client => client.query(
        'select public.write_player_save($1,45,$2) as revision', [payload,revision]));
      payload.data.monsterDiscoveryExpansion = JSON.stringify({padding});
      assert.equal(Number((await store(7)).rows[0].revision),8);
      const before = await row();
      assert.deepEqual(before.payload,payload);
      await assert.rejects(store(7),conflict);
      payload.data.monsterDiscoveryExpansion = JSON.stringify({padding:padding+'x'});
      await assert.rejects(store(8),{code:'23514'});
      assert.deepEqual(await row(),before);
      await owner.query("insert into private.radiant_entitlements values($1,'large-backup','light','Luminox','Rare','stone')", [ids.alice]);
      const entry = {barcode:'large-backup',familyId:'light',name:'Luminala',rarity:'Rare',notes:''};
      const roster = () => JSON.stringify([entry]);
      const overhead = (await owner.query('select octet_length($1::jsonb::text) as size',[roster()])).rows[0].size;
      entry.notes = 'x'.repeat(5242880-overhead);
      assert.equal(await rpc('alice','scanborn_check_radiant_backup',[roster()]),true);
      assert.equal(await rpc('bob','scanborn_check_radiant_backup',[roster()]),false);
      entry.notes += 'x';
      assert.equal(await rpc('alice','scanborn_check_radiant_backup',[roster()]),false);
    });

    await check('the existing save-size constraint rolls back rewards and claim status together', async () => {
      const payload = snapshot({monsterDiscoveryExpansion: '{"padding":""}'});
      const length = (await owner.query('select octet_length($1::jsonb::text) as size', [payload])).rows[0].size;
      payload.data.monsterDiscoveryExpansion = JSON.stringify({padding: 'x'.repeat(5242880 - length - 10)});
      await owner.query('update public.player_saves set payload=$1 where user_id=$2', [payload, ids.alice]);
      const before = await row();
      const gift = await send([{type: 'monster', familyId: 'fire', rarity: 'Epic', level: 1}]);
      await assert.rejects(claim(gift), error => error.code === '23514');
      assert.deepEqual(await row(), before);
      assert.equal((await giftRow(gift)).claimed_at, null);
    });

    await check('invalid saved JSON, collection, inventory and unsupported snapshot versions are preserved on failure', async () => {
      const gift = await send();
      const broken = [snapshot({monsterCollection: 'not json'}), snapshot({monsterCollection: '{}'}),
        snapshot({monsterInventory: '[1,2]'}), snapshot({monsterInventory: '{"potion":-1}'}),
        snapshot({monsterBestiary: '{}'}), {...snapshot(), version: 46}, {...snapshot(), format: 'wrong'}];
      for (const value of broken) {
        await owner.query('update public.player_saves set payload=$1 where user_id=$2', [value, ids.alice]);
        const before = await row();
        await assert.rejects(claim(gift));
        assert.deepEqual(await row(), before);
        assert.equal((await giftRow(gift)).claimed_at, null);
      }
    });

    await check('malformed legacy gift rewards cannot corrupt a saved collection or inventory', async () => {
      const gift = await send();
      const invalid = [
        [{type: 'item', itemId: 'potion', quantity: null}],
        [{type: 'item', itemId: 'potion'}],
        [{type: 'item', itemId: 'potion', quantity: -2}],
        [{type: 'monster', familyId: 'fire', rarity: 'Epic', barcode: 'GIFT-invalid', level: null}],
        [{type: 'monster', familyId: 'fire', rarity: 'Epic', barcode: 'GIFT-invalid', level: 1}],
        [{type: 'bundle', id: 'epic_legendary_trio'}]
      ];
      for (const rewards of invalid) {
        await owner.query('update scanborn_gifting.gifts set rewards=$1 where id=$2', [JSON.stringify(rewards), gift]);
        const before = await row();
        await assert.rejects(claim(gift));
        assert.deepEqual(await row(), before);
        assert.equal((await giftRow(gift)).claimed_at, null);
      }
    });

    await check('history exposes own records to players and all records to the developer', async () => {
      const aliceGift = await send();
      const bobGift = await send(undefined, {email: emails.bob});
      await claim(aliceGift);
      const own = await rpc('alice', 'scanborn_gift_history', [null, null, 25]);
      assert.deepEqual(own.gifts.map(g => g.id), [aliceGift]);
      assert.equal(Number(own.gifts[0].claim_revision), 8);
      const global = await rpc('developer', 'scanborn_gift_history', [null, null, 25]);
      assert.deepEqual(global.gifts.map(g => g.id).sort(), [aliceGift, bobGift].sort());
      assert.equal(global.has_more, false);
    });

    await check('history pagination handles equal timestamps without skipping or duplicating gifts', async () => {
      const gifts = [];
      for (let i = 0; i < 6; i++) gifts.push(await send());
      await owner.query("update scanborn_gifting.gifts set created_at='2026-12-01T12:00:00Z'");
      const seen = [];
      let before = null, beforeId = null, hasMore = true;
      while (hasMore) {
        const page = await rpc('alice', 'scanborn_gift_history', [before, beforeId, 2]);
        assert.ok(page.gifts.length > 0);
        seen.push(...page.gifts.map(g => g.id));
        const last = page.gifts.at(-1);
        before = last.created_at; beforeId = last.id; hasMore = page.has_more;
        assert.ok(seen.length <= gifts.length);
      }
      assert.deepEqual(seen.sort(), gifts.sort());
      for (const args of [[null, null, 0], [null, null, 101], [new Date().toISOString(), null, 25], [null, randomUUID(), 25]]) {
        await assert.rejects(rpc('alice', 'scanborn_gift_history', args));
      }
    });

    await check('public RPCs use invoker security and private tables have RLS without client write grants', async () => {
      const functions = await owner.query(`select p.proname,p.prosecdef,p.proconfig from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='public' and p.proname in ('scanborn_gift_access','scanborn_gift_catalog','scanborn_send_gift',
        'scanborn_pending_gifts','scanborn_gift_history','scanborn_claim_gift','scanborn_mark_gift_seen')`);
      assert.equal(functions.rowCount, 7);
      assert.ok(functions.rows.every(fn => fn.prosecdef === false));
      const tables = await owner.query(`select c.relname,c.relrowsecurity,has_table_privilege('authenticated',c.oid,'insert,update,delete,truncate') as writable
        from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='scanborn_gifting' and c.relkind='r'`);
      assert.ok(tables.rows.length >= 2);
      assert.ok(tables.rows.every(table => table.relrowsecurity && !table.writable));
    });

    await checkBattleTypes({check,owner,ids});
    await checkRadiantForms({check, owner, asUser, ids, snapshot});
    await checkFirstHunt({check,owner,ids,asUser,rpc,snapshot});
    await checkRadiantStones({check, owner, ids, asUser, rpc, row, snapshot, send});
    await checkSeekerTokens({check, owner, ids, asUser, rpc, row, snapshot, send, newClient});
    await checkEarning({check,owner,ids,asUser,rpc,snapshot});
    await checkShards({check,owner,ids,asUser,rpc,snapshot});
    await checkAscension({check,owner,ids,asUser,rpc,snapshot,row});
    await checkSeekerShop({check,owner,ids,asUser,rpc,snapshot});
    await checkUpgradeBundles({check,owner,ids,rpc,snapshot,row});
    await checkSpecies072({check,owner});
    await checkMoveStudio({check,owner});
    await checkSovereignFeather({check,owner,ids,asUser,rpc,snapshot,row,newClient});

    await t.test('migration upgrades the existing gifting schema without replacing saves, developers, or history', async () => {
      const database = 'scanborn_upgrade_' + randomUUID().replaceAll('-', '');
      await owner.query('create database ' + database);
      const upgrade = await newClient(database);
      try {
        const authSql = (await readFile(fixture, 'utf8')).replace(/^create role .*;\n/gm, '');
        await upgrade.query(authSql);
        for (const filename of migrations.filter(name => !requiresGiftSchema(name))) {
          await applyMigration(upgrade, filename);
        }
        await upgrade.query(await readFile(new URL('./gifting/legacy-schema.sql', import.meta.url), 'utf8'));
        for (const name of ['developer', 'alice']) await upgrade.query(
          'insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())', [ids[name], emails[name]]);
        await upgrade.query('insert into scanborn_gifting.developers(user_id) values($1)', [ids.developer]);
        await upgrade.query('insert into public.player_saves(user_id,payload,schema_version,revision) values($1,$2,45,7)', [ids.alice, snapshot()]);
        const oldGift = randomUUID();
        await upgrade.query(`insert into scanborn_gifting.gifts(id,sender_id,recipient_id,request_id,rewards,message,created_at,claimed_at)
          values($1,$2,$3,$4,$5,'Historic gift','2026-12-01','2026-12-02')`,
        [oldGift, ids.developer, ids.alice, randomUUID(), JSON.stringify([{type: 'item', itemId: 'potion', quantity: 2}])]);
        const originalSave = (await upgrade.query('select * from public.player_saves')).rows;
        const originalGift = (await upgrade.query('select * from scanborn_gifting.gifts')).rows[0];
        for (const filename of migrations.filter(requiresGiftSchema)) {
          if (filename === capacityMigration) {
            // Simulate the standalone save guard installed before this release.
            const original = protection.replace('> 5242880','> 2097152');
            assert.notEqual(original,protection);
            await upgrade.query('begin;\n'+original+'\ncommit;');
            const definitions = async () => (await upgrade.query(`select p.proname,pg_get_functiondef(p.oid),p.proacl
              from pg_proc p where p.pronamespace='private'::regnamespace and p.proname in
              ('scanborn_valid_save','scanborn_check_radiant_backup','scanborn_upgrade_bundle') order by p.proname`)).rows;
            const before = await definitions();
            assert.equal(before.length,3);
            // Force a late migration failure after the function replacements.
            await upgrade.query('alter table public.player_saves rename constraint player_saves_payload_check to unrelated_check');
            await assert.rejects(applyMigration(upgrade,filename),{code:'P0002'});
            await upgrade.query('rollback');
            assert.deepEqual(await definitions(),before);
            await upgrade.query('alter table public.player_saves rename constraint unrelated_check to player_saves_payload_check');
            await applyMigration(upgrade,filename);
            assert.deepEqual(await definitions(),before.map(fn=>({...fn,pg_get_functiondef:fn.pg_get_functiondef.replace('2097152','5242880')})));
            assert.deepEqual((await upgrade.query('select * from public.player_saves')).rows,originalSave);
            const large = snapshot({monsterDiscoveryExpansion:JSON.stringify({notes:'x'.repeat(3*1024*1024)})});
            await upgrade.query('begin');
            await upgrade.query('update public.player_saves set revision=8,payload=$1',[large]);
            await upgrade.query('savepoint oversized');
            await assert.rejects(upgrade.query('update public.player_saves set revision=9,payload=$1',
              [snapshot({monsterDiscoveryExpansion:JSON.stringify({notes:'x'.repeat(5242880)})})]),{code:'23514'});
            await upgrade.query('rollback to oversized');
            assert.deepEqual((await upgrade.query('select payload from public.player_saves where revision=8')).rows,[{payload:large}]);
            assert.deepEqual((await upgrade.query('select payload from private.scanborn_save_history where revision=7')).rows,[{payload:snapshot()}]);
            await upgrade.query('rollback');
          } else await applyMigration(upgrade,filename);
        }
        assert.deepEqual((await upgrade.query('select * from public.player_saves')).rows, originalSave);
        assert.deepEqual((await upgrade.query('select user_id from scanborn_gifting.developers')).rows, [{user_id: ids.developer}]);
        const retained = (await upgrade.query('select * from scanborn_gifting.gifts')).rows[0];
        for (const [key, value] of Object.entries(originalGift)) assert.deepEqual(retained[key], value, key);
        assert.equal(retained.request_spec, null);
        assert.equal(retained.claim_revision, null);
        assert.equal(retained.seen_at, null);
        const publicFunctions = await upgrade.query(`select p.proname,p.prosecdef from pg_proc p join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public' and p.proname in ('scanborn_gift_access','scanborn_send_gift','scanborn_pending_gifts')`);
        assert.ok(publicFunctions.rows.every(fn => !fn.prosecdef), 'Old privileged public wrappers must be replaced');
      } finally {
        await upgrade.end();
        await owner.query('drop database ' + database);
      }
    });
  } catch (error) {
    if (!owner) error.message += '\nPostgreSQL startup: ' + logs.join('').slice(-3000);
    throw error;
  } finally {
    await owner?.end();
    await postgres.stop();
    await rm(directory, {recursive: true, force: true});
  }
});


