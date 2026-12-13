import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp, readFile, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createServer} from 'node:net';
import {pathToFileURL} from 'node:url';

// Real PostgreSQL, real roles, independent connections and transaction locks.
// This harness never accepts a database URL or reads live project credentials.
const require = createRequire(new URL('../gifting/package.json', import.meta.url));
const {default: EmbeddedPostgres} = await import(pathToFileURL(require.resolve('embedded-postgres')));
const {Client} = require('pg');
const root = new URL('../../', import.meta.url);
const users = ['alice', 'bob', 'charlie', 'dana', 'unverified', 'anonymous', 'banned', 'deleted'];
const ids = Object.fromEntries(users.map((name, index) => [name, `20000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`]));
const fire = '5901234123457', water = '5012345678900';
const monster = (overrides = {}) => ({
  barcode: fire, familyId: 'fire', name: 'Infernodrake', rarity: 'Epic', level: 45,
  xp: 90, attack: 999999, defence: 999999, ...overrides
});
const save = (monsters = [monster(), monster({barcode: water, familyId: 'water', name: 'Abyssalord', level: 42, rarity: 'Rare'})], name = 'Alice', expansion = {}) => ({
  format: 'monster-hunter', version: 45,
  data: {
    monsterCollection: JSON.stringify(monsters),
    monsterDiscoveryExpansion: JSON.stringify({profile: {name}, claims: {}, equipped: {}, eggs: {}, skins: {}, ...expansion})
  }
});
async function freePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {server.once('error', reject); server.listen(0, '127.0.0.1', resolve);});
  const port = server.address().port;
  await new Promise(resolve => server.close(resolve));
  return port;
}

test('Dual Arena database, upgrades and concurrent requests on isolated PostgreSQL', {timeout: 120000}, async t => {
  const directory = await mkdtemp(join(tmpdir(), 'scanborn-arena-test-'));
  const port = await freePort(), password = randomUUID(), logs = [];
  const postgres = new EmbeddedPostgres({
    databaseDir: join(directory, 'data'), port, user: 'postgres', password, persistent: false,
    initdbFlags: ['--encoding=UTF8'],
    postgresFlags: ['-h', '127.0.0.1', '-c', 'unix_socket_directories='],
    onLog: value => logs.push(String(value)), onError: value => logs.push(String(value))
  });
  const config = {host: '127.0.0.1', port, user: 'postgres', password, database: 'postgres'};
  let owner;
  async function client() {const result = new Client(config); await result.connect(); return result;}
  async function asUser(user, operation, role = 'authenticated') {
    const connection = await client();
    try {
      await connection.query('begin');
      await connection.query("set local statement_timeout='8s'");
      await connection.query("select set_config('request.jwt.claim.sub',$1,true),set_config('request.jwt.claims',$2,true)",
        [ids[user] ?? user ?? '', JSON.stringify({sub: ids[user] ?? user ?? undefined, role, user_metadata: {admin: true}})]);
      assert.ok(['authenticated', 'anon'].includes(role));
      await connection.query('set local role ' + role);
      const result = await operation(connection);
      await connection.query('commit');
      return result;
    } catch (error) {await connection.query('rollback'); throw error;}
    finally {await connection.end();}
  }
  async function rpc(user, action = 'read', arg = {}, role = 'authenticated') {
    return asUser(user, async connection => (await connection.query('select public.seeker_arena($1,$2) as result', [action, arg])).rows[0].result, role);
  }
  const row = async id => (await owner.query('select * from seeker_arena.duels where id=$1', [id])).rows[0];
  const player = async user => (await owner.query('select * from seeker_arena.players where uid=$1', [ids[user]])).rows[0];
  async function setSave(user, payload) {
    await owner.query('update public.player_saves set payload=$1 where user_id=$2', [payload, ids[user]]);
  }
  async function reset() {
    await owner.query('truncate seeker_arena.duels,seeker_arena.players');
    await owner.query('delete from public.player_saves');
    await owner.query('update auth.users set email_confirmed_at=now(),is_anonymous=false,deleted_at=null,banned_until=null');
    await owner.query('update auth.users set email_confirmed_at=null where id=$1', [ids.unverified]);
    await owner.query('update auth.users set is_anonymous=true where id=$1', [ids.anonymous]);
    await owner.query("update auth.users set banned_until=now()+interval '1 day' where id=$1", [ids.banned]);
    await owner.query('update auth.users set deleted_at=now() where id=$1', [ids.deleted]);
    for (const name of users) await owner.query('insert into public.player_saves(user_id,payload,schema_version) values($1,$2,45)', [ids[name], save(undefined, name)]);
  }
  async function check(name, fn) {await t.test(name, async () => {await reset(); await fn();});}
  async function start(mode = 'balanced', ranked = true, a = 'alice', b = 'bob', codeA = fire, codeB = water) {
    const waiting = await rpc(a, ranked ? 'ranked' : 'friend', {mode, barcode: codeA});
    assert.equal(waiting.match.phase, 'waiting');
    const active = await rpc(b, ranked ? 'ranked' : 'join', {mode, barcode: codeB, code: waiting.match.code});
    assert.equal(active.match.phase, 'active');
    assert.equal(active.match.id, waiting.match.id);
    return active.match.id;
  }
  async function concede(user, id, mode = 'balanced') {
    return rpc(user, 'exit', {id, mode, phase: 'active'});
  }
  async function dismiss(user, id, mode = 'balanced') {return rpc(user, 'dismiss', {id, mode});}
  async function turn(user, id, move = 'Quick Strike', number = 1, mode = 'balanced') {
    return rpc(user, 'move', {id, mode, turn: number, move});
  }
  try {
    await postgres.initialise(); await postgres.start(); owner = await client();
    await owner.query(await readFile(new URL('../gifting/auth-fixture.sql', import.meta.url), 'utf8'));
    await owner.query(await readFile(new URL('supabase/migrations/20261209222500_player_saves.sql', root), 'utf8'));
    await owner.query(await readFile(new URL('./legacy-schema.sql', import.meta.url), 'utf8'));
    for (const name of users) await owner.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())', [ids[name], name + '@scanborn.invalid']);
    const legacyId = randomUUID();
    await owner.query("insert into seeker_arena.duels(id,ranked,phase,a,b,fa,fb,ha,hb,ma,turn,deadline) values($1,true,'active',$2,$3,'fire','water',81,63,'Guard',2,now()+interval '5 minutes')", [legacyId, ids.alice, ids.bob]);
    await owner.query("insert into seeker_arena.players(uid,alias,rating,played,duel) values($1,'Original Alice',1178,9,$3),($2,'Original Bob',900,14,$3)", [ids.alice, ids.bob, legacyId]);
    const migrations = (await readdir(new URL('supabase/migrations/', root))).filter(name => /dual_arena.*\.sql$/.test(name)).sort();
    assert.ok(migrations.length, 'Dual Arena migration is checked in');
    for (const name of migrations) await owner.query(await readFile(new URL('supabase/migrations/' + name, root), 'utf8'));

    await t.test('upgrade preserves existing Balanced ratings, history and an active match', async () => {
      const alice = await player('alice');
      assert.equal(alice.rating, 1178); assert.equal(alice.played, 9);
      assert.equal(alice.unlimited_rating, 1000); assert.equal(alice.unlimited_played, 0);
      assert.equal(alice.duel, legacyId); assert.equal(alice.alias, 'Original Alice');
      const response = await rpc('alice', 'read', {mode: 'unlimited'});
      assert.equal(response.mode, 'balanced'); assert.equal(response.rating, 1178);
      assert.equal(response.match.mode, 'balanced'); assert.equal(response.match.hp, 81);
      assert.equal(response.match.enemyHp, 63); assert.equal(response.match.maxHp, 100);
      assert.equal(response.match.locked, true); assert.equal(response.match.turn, 2);
      await turn('bob', legacyId, 'Quick Strike', 2);
      assert.equal((await row(legacyId)).turn, 3);
    });

    await reset();
    await owner.query(await readFile(new URL('supabase/migrations/20261213001800_balanced_counters.sql',root),'utf8'));
    await owner.query(await readFile(new URL("supabase/migrations/20261213010500_species_stats.sql",root),"utf8"));
    await check('anonymous role, missing, unverified and inactive users cannot access arena', async () => {
      await assert.rejects(rpc(null, 'read', {}, 'anon'), error => error.code === '42501');
      for (const user of [null, 'unverified', 'anonymous', 'banned', 'deleted', randomUUID()]) {
        await assert.rejects(rpc(user), error => error.code === '42501');
      }
      assert.equal((await owner.query('select count(*)::int as n from seeker_arena.players')).rows[0].n, 0);
    });

    await check('private tables cannot be modified or read by players', async () => {
      for (const sql of ['select * from seeker_arena.players', 'select * from seeker_arena.duels',
        'update seeker_arena.players set rating=9000', "update seeker_arena.duels set ha=99999"]) {
        await assert.rejects(asUser('alice', connection => connection.query(sql)), error => error.code === '42501');
      }
      const exposed = await owner.query(`select c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace
        where n.nspname='seeker_arena' and c.relkind='r' and not c.relrowsecurity`);
      assert.deepEqual(exposed.rows, []);
      const anonymous = await owner.query(`select p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace
        where n.nspname='seeker_arena' and has_function_privilege('anon',p.oid,'execute')`);
      assert.deepEqual(anonymous.rows, []);
    });

    await check('mode and action validation rolls back invalid requests', async () => {
      for (const mode of ['ranked', 'UNLIMITED', '', 0, [], {}]) await assert.rejects(rpc('alice', 'ranked', {mode, barcode: fire}));
      for (const action of ['win', 'reward', '', null]) await assert.rejects(rpc('alice', action));
      assert.equal((await owner.query('select count(*)::int as n from seeker_arena.duels')).rows[0].n, 0);
    });

    await check('only an eligible monster in the caller cloud save can enter', async () => {
      await assert.rejects(rpc('alice', 'ranked', {barcode: 'not-owned', mode: 'unlimited'}));
      for (const change of [{reserved: true}, {donated: true}, {familyId: 'not-a-family'}]) {
        await setSave('alice', save([monster(change)]));
        await assert.rejects(rpc('alice', 'ranked', {barcode: fire, mode: 'unlimited'}));
      }
      await owner.query('delete from public.player_saves where user_id=$1', [ids.alice]);
      await assert.rejects(rpc('alice', 'ranked', {barcode: fire}));
    });

    await check('malformed stored collection fails without corrupting the save', async () => {
      for (const collection of ['not json', '{}', 'null']) {
        const payload = save(); payload.data.monsterCollection = collection;
        await setSave('alice', payload);
        await assert.rejects(rpc('alice', 'ranked', {barcode: fire, mode: 'unlimited'}));
        assert.deepEqual((await owner.query('select payload from public.player_saves where user_id=$1', [ids.alice])).rows[0].payload, payload);
      }
    });

    await check('omitted mode remains Balanced and levels do not change its 100 HP', async () => {
      await setSave('alice', save([monster({level: 100, rarity: 'Legendary', statTraining: {hp: 10}})]));
      const result = await rpc('alice', 'ranked', {barcode: fire});
      assert.equal(result.mode, 'balanced'); assert.equal(result.match.mode, 'balanced');
      assert.equal(result.match.hp, 100); assert.equal(result.match.maxHp, 100);
      assert.equal(result.rating, 1000); assert.equal(result.rank, null);
    });

    await check('ranked matchmaking keeps modes separate and matches within each mode', async () => {
      const balanced = await rpc('alice', 'ranked', {mode: 'balanced', barcode: fire});
      const unlimited = await rpc('bob', 'ranked', {mode: 'unlimited', barcode: water});
      assert.equal(unlimited.match.phase, 'waiting'); assert.notEqual(balanced.match.id, unlimited.match.id);
      const a = await rpc('charlie', 'ranked', {mode: 'balanced', barcode: water});
      const b = await rpc('dana', 'ranked', {mode: 'unlimited', barcode: fire});
      assert.equal(a.match.id, balanced.match.id); assert.equal(b.match.id, unlimited.match.id);
      assert.equal(a.match.mode, 'balanced'); assert.equal(b.match.mode, 'unlimited');
    });

    await check('friend challenge cannot be joined from the other mode or by its host', async () => {
      const host = await rpc('alice', 'friend', {mode: 'unlimited', barcode: fire});
      await assert.rejects(rpc('bob', 'join', {mode: 'balanced', barcode: water, code: host.match.code}));
      const own = await rpc('alice', 'join', {mode: 'unlimited', barcode: water, code: host.match.code});
      assert.equal(own.match.phase, 'waiting');
      const join = await rpc('bob', 'join', {mode: 'unlimited', barcode: water, code: '  ' + host.match.code.toLowerCase() + '  '});
      assert.equal(join.match.phase, 'active'); assert.equal(join.match.id, host.match.id);
    });

    await check('active match pins its mode and blocks duplicate admission across modes', async () => {
      const id = await start('unlimited');
      for (const action of ['read', 'ranked', 'friend']) {
        const result = await rpc('alice', action, {mode: 'balanced', barcode: water});
        assert.equal(result.mode, 'unlimited'); assert.equal(result.match.id, id);
      }
      assert.equal((await owner.query('select count(*)::int as n from seeker_arena.duels')).rows[0].n, 1);
    });

    await check('Unlimited uses server-calculated cloud stats and freezes the selection for the match', async () => {
      const waiting = await rpc('alice', 'ranked', {mode: 'unlimited', barcode: fire,
        level: 1, hp: 999999, stats: {attack: 999999, hp: 999999}, attack: 999999});
      assert.equal(waiting.match.level, 45);
      assert.ok(waiting.match.maxHp > 100 && waiting.match.maxHp < 2000);
      const stored = await row(waiting.match.id);
      assert.ok(stored.sa.stats.attack < 2000); assert.equal(stored.sa.maxHp, waiting.match.maxHp);
      assert.ok(stored.sa.stats.hp > 0 && stored.sa.stats.hp < 2000);
      await setSave('alice', save([monster({level: 1, rarity: 'Common', familyId: 'water'})]));
      await rpc('bob', 'ranked', {mode: 'unlimited', barcode: water});
      const read = await rpc('alice', 'read', {mode: 'unlimited'});
      assert.equal(read.match.level, 45); assert.equal(read.match.maxHp, waiting.match.maxHp);
      assert.equal(read.match.family, 'fire'); assert.deepEqual((await row(waiting.match.id)).sa, stored.sa);
    });

    await check('each Balanced move pair retains the deployed damage matrix', async () => {
      const moves = ['Quick Strike', 'Guard', 'Elemental Strike'];
      const expected = { 'Quick Strike': {'Quick Strike': 18, Guard: 6, 'Elemental Strike': 28},
        Guard: {'Quick Strike': 18, Guard: 5, 'Elemental Strike': 5},
        'Elemental Strike': {'Quick Strike': 12, Guard: 21, 'Elemental Strike': 23} };
      for (const a of moves) for (const b of moves) {
        await reset(); const id = await start('balanced', false);
        await turn('alice', id, a); await turn('bob', id, b);
        const result = await row(id);
        assert.equal(result.hb, 100 - expected[a][b], `${a} versus ${b}`);
        const waterBonus = b === 'Elemental Strike' ? 4 : 0;
        assert.equal(result.ha, 100 - expected[b][a] - waterBonus);
        assert.equal(result.turn, 2); assert.equal(result.ma, null); assert.equal(result.mb, null);
      }
    });

    await check('moves lock once, hide the opponent move and ignore stale retries', async () => {
      const id = await start();
      const first = await turn('alice', id, 'Guard'); assert.equal(first.match.locked, true);
      await turn('alice', id, 'Elemental Strike'); assert.equal((await row(id)).ma, 'Guard');
      const opponent = await rpc('bob'); assert.equal(opponent.match.locked, false);
      for (const key of ['ma', 'mb', 'enemyMove', 'move', 'sa', 'sb']) assert.equal(Object.hasOwn(opponent.match, key), false);
      await turn('bob', id, 'Quick Strike'); const previous = await row(id);
      await turn('alice', id, 'Elemental Strike', 1);
      assert.deepEqual(await row(id), previous);
    });

    await check('only participants can change a match and invalid moves do not lock a turn', async () => {
      const id = await start(); const previous = await row(id);
      for (const action of ['move', 'exit', 'dismiss']) {
        await rpc('charlie', action, {id, turn: 1, move: 'Elemental Strike', mode: 'balanced'});
        assert.deepEqual(await row(id), previous);
      }
      await assert.rejects(turn('alice', id, 'Win immediately'));
      assert.equal((await row(id)).ma, null);
      await turn('alice', randomUUID(), 'Guard'); assert.equal((await row(id)).ma, null);
    });

    await check('Unlimited resolves all three moves with real health values', async () => {
      const id = await start('unlimited', false), initial = await row(id);
      for (let n = 1; n <= 3; n++) {
        const move = ['Quick Strike', 'Guard', 'Elemental Strike'][n - 1];
        const current = await row(id); if (current.phase !== 'active') break;
        await turn('alice', id, move, current.turn, 'unlimited');
        await turn('bob', id, move, current.turn, 'unlimited');
      }
      const result = await row(id);
      assert.ok(result.ha < initial.ha); assert.ok(result.hb < initial.hb);
      assert.ok(result.ha >= 0 && result.hb >= 0);
      assert.equal((await player('alice')).unlimited_played, 0, 'Friend battles remain unranked');
    });

    await check('Unlimited quick priority and knockout prevent the defeated monster retaliating', async () => {
      const id = await start('unlimited', false);
      await owner.query('update seeker_arena.duels set hb=1 where id=$1', [id]);
      const before = await row(id);
      await turn('alice', id, 'Quick Strike', 1, 'unlimited');
      await turn('bob', id, 'Elemental Strike', 1, 'unlimited');
      const after = await row(id);
      assert.equal(after.phase, 'done'); assert.equal(after.winner, ids.alice);
      assert.equal(after.hb, 0); assert.equal(after.ha, before.ha);
    });

    await check('Unlimited speed determines action order when moves have equal priority', async () => {
      const id = await start('unlimited', false);
      await owner.query(`update seeker_arena.duels set ha=1,
        sa=jsonb_set(sa,'{stats,speed}','1'),sb=jsonb_set(sb,'{stats,speed}','999') where id=$1`, [id]);
      const before = await row(id);
      await turn('alice', id, 'Elemental Strike', 1, 'unlimited');
      await turn('bob', id, 'Elemental Strike', 1, 'unlimited');
      const after = await row(id);
      assert.equal(after.winner, ids.bob); assert.equal(after.ha, 0); assert.equal(after.hb, before.hb);
    });

    await check('equal-speed Unlimited turns alternate the first actor without a host advantage', async () => {
      for (const number of [1, 2]) {
        await reset(); const id = await start('unlimited', false);
        await owner.query(`update seeker_arena.duels set ha=1,hb=1,turn=$2,
          sa=jsonb_set(sa,'{stats,speed}','50'),sb=jsonb_set(sb,'{stats,speed}','50') where id=$1`, [id, number]);
        await turn('alice', id, 'Guard', number, 'unlimited');
        await turn('bob', id, 'Guard', number, 'unlimited');
        assert.equal((await row(id)).winner, number === 1 ? ids.alice : ids.bob);
      }
    });

    await check('Unlimited turn limit compares health fractions instead of favouring larger HP pools', async () => {
      const id = await start('unlimited', false);
      await owner.query('update seeker_arena.duels set turn=12,ha=400,hb=3000,max_hp_a=1000,max_hp_b=10000 where id=$1', [id]);
      await turn('alice', id, 'Guard', 12, 'unlimited'); await turn('bob', id, 'Guard', 12, 'unlimited');
      const result = await row(id);
      assert.equal(result.phase, 'done'); assert.equal(result.winner, ids.alice);
      assert.ok(result.ha < result.hb); assert.ok(result.ha / result.max_hp_a > result.hb / result.max_hp_b);
    });

    await check('Balanced Elo and Unlimited Elo settle separately once', async () => {
      for (const mode of ['balanced', 'unlimited']) {
        const id = await start(mode); const defeat = await concede('alice', id, mode);
        assert.equal(defeat.match.result, 'Defeat'); assert.equal(defeat.rating, 984);
        for (let n = 0; n < 3; n++) {
          await rpc('alice', 'read', {mode}); await concede('alice', id, mode);
          await turn('bob', id, 'Guard', 1, mode);
        }
        const a = await player('alice'), b = await player('bob');
        const prefix = mode === 'unlimited' ? 'unlimited_' : '';
        assert.equal(a[prefix + 'rating'], 984); assert.equal(b[prefix + 'rating'], 1016);
        assert.equal(a[prefix + 'played'], 1); assert.equal(b[prefix + 'played'], 1);
        assert.equal((await row(id)).rating_settled, true);
        await dismiss('alice', id, mode); await dismiss('bob', id, mode);
      }
      const alice = await player('alice');
      assert.equal(alice.rating, 984); assert.equal(alice.unlimited_rating, 984);
      assert.equal(alice.played, 1); assert.equal(alice.unlimited_played, 1);
    });

    await check('leaderboards and ranks contain results only for the requested mode', async () => {
      const balanced = await start('balanced'); await concede('alice', balanced);
      await dismiss('alice', balanced); await dismiss('bob', balanced);
      const unlimited = await start('unlimited', true, 'charlie', 'dana'); await concede('charlie', unlimited, 'unlimited');
      await dismiss('charlie', unlimited, 'unlimited'); await dismiss('dana', unlimited, 'unlimited');
      const a = await rpc('alice', 'read', {mode: 'balanced'});
      const b = await rpc('alice', 'read', {mode: 'unlimited'});
      assert.deepEqual(a.leaders.map(x => x.name), ['bob', 'alice']); assert.equal(a.rank, 2);
      assert.deepEqual(b.leaders.map(x => x.name), ['dana', 'charlie']); assert.equal(b.rank, null); assert.equal(b.rating, 1000);
    });

    await check('matchmaking uses the selected mode rating range', async () => {
      await rpc('alice'); await rpc('bob');
      await owner.query('update seeker_arena.players set rating=1900,unlimited_rating=1000 where uid=$1', [ids.alice]);
      const waiting = await rpc('alice', 'ranked', {mode: 'unlimited', barcode: fire});
      const match = await rpc('bob', 'ranked', {mode: 'unlimited', barcode: water});
      assert.equal(match.match.id, waiting.match.id); assert.equal(match.match.phase, 'active');
    });

    await check('friend battles and double timeouts do not reward ranked activity', async () => {
      const friend = await start('unlimited', false); await concede('alice', friend, 'unlimited');
      assert.equal((await player('alice')).unlimited_played, 0);
      await dismiss('alice', friend); await dismiss('bob', friend);
      const id = await start('unlimited');
      await owner.query("update seeker_arena.duels set deadline=now()-interval '1 second' where id=$1", [id]);
      const result = await rpc('alice'); assert.equal(result.match.result, 'Draw');
      assert.equal((await player('alice')).unlimited_played, 0); assert.equal((await player('bob')).unlimited_rating, 1000);
    });

    await check('a submitted move wins against an absent opponent at timeout only once', async () => {
      const id = await start('unlimited'); await turn('alice', id, 'Guard', 1, 'unlimited');
      await owner.query("update seeker_arena.duels set deadline=now()-interval '1 second' where id=$1", [id]);
      const results = await Promise.all([rpc('alice'), rpc('bob'), rpc('alice'), rpc('bob')]);
      assert.ok(results.every(x => x.match.phase === 'done'));
      assert.equal((await row(id)).winner, ids.alice);
      assert.equal((await player('alice')).unlimited_rating, 1016); assert.equal((await player('alice')).unlimited_played, 1);
      assert.equal((await player('bob')).unlimited_rating, 984); assert.equal((await player('bob')).unlimited_played, 1);
    });

    await check('search cancellation and expiry can be dismissed without Elo changes', async () => {
      const search = await rpc('alice', 'ranked', {mode: 'unlimited', barcode: fire});
      const cancel = await rpc('alice', 'exit', {id: search.match.id, mode: 'unlimited', phase: 'waiting'});
      assert.equal(cancel.match.phase, 'closed');
      const cleared = await dismiss('alice', search.match.id, 'unlimited'); assert.equal(cleared.match, null);
      const friend = await rpc('alice', 'friend', {mode: 'balanced', barcode: fire});
      await owner.query("update seeker_arena.duels set deadline=now()-interval '1 second' where id=$1", [friend.match.id]);
      assert.equal((await rpc('alice')).match.phase, 'closed');
      await assert.rejects(rpc('bob', 'join', {mode: 'balanced', code: friend.match.code, barcode: water}));
      assert.equal((await player('alice')).played, 0); assert.equal((await player('alice')).unlimited_played, 0);
    });

    await check('a stale search cancellation never concedes a newly matched battle', async () => {
      const search = await rpc('alice', 'ranked', {mode: 'unlimited', barcode: fire});
      await rpc('bob', 'ranked', {mode: 'unlimited', barcode: water});
      const after = await rpc('alice', 'exit', {id: search.match.id, mode: 'unlimited', phase: 'waiting'});
      assert.equal(after.match.phase, 'active'); assert.equal((await player('alice')).unlimited_played, 0);
    });

    await check('concurrent same-account admissions create one room across both modes', async () => {
      const results = await Promise.all(Array.from({length: 6}, (_, n) => rpc('alice', 'ranked', {mode: n % 2 ? 'balanced' : 'unlimited', barcode: fire})));
      assert.equal(new Set(results.map(x => x.match.id)).size, 1);
      assert.equal((await owner.query('select count(*)::int as n from seeker_arena.duels')).rows[0].n, 1);
      assert.equal((await player('alice')).duel, results[0].match.id);
    });

    await check('concurrent opponents cannot claim the same waiting room', async () => {
      const host = await rpc('alice', 'ranked', {mode: 'unlimited', barcode: fire});
      const results = await Promise.all(['bob', 'charlie'].map(user => rpc(user, 'ranked', {mode: 'unlimited', barcode: water})));
      assert.equal(results.filter(x => x.match.id === host.match.id).length, 1);
      assert.equal(results.filter(x => x.match.phase === 'waiting').length, 1);
      const joined = await row(host.match.id);
      assert.ok([ids.bob, ids.charlie].includes(joined.b));
      assert.equal((await player(joined.b === ids.bob ? 'bob' : 'charlie')).duel, host.match.id);
    });

    await check('concurrent repeated final moves and concessions settle one Elo result', async () => {
      const id = await start('balanced');
      await owner.query('update seeker_arena.duels set hb=1,ma=$2 where id=$1', [id, 'Quick Strike']);
      await Promise.all([turn('bob', id, 'Guard'), turn('bob', id, 'Guard'), concede('bob', id), rpc('alice')]);
      assert.equal((await row(id)).phase, 'done'); assert.equal((await row(id)).winner, ids.alice);
      assert.equal((await player('alice')).rating, 1016); assert.equal((await player('alice')).played, 1);
      assert.equal((await player('bob')).rating, 984); assert.equal((await player('bob')).played, 1);
    });
  } catch (error) {
    error.message += '\nPostgreSQL log tail:\n' + logs.slice(-12).join('\n'); throw error;
  } finally {
    if (owner) await owner.end();
    await postgres.stop().catch(() => {});
    await rm(directory, {recursive: true, force: true});
  }
});
