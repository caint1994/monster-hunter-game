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
    'monsterStats','rewardHash','discoveryHash','updateMonsterForm','generateWildEncounter'].map(gameFunction),
  '({scanFamily, savedMonster, discoveryHash, monsterStats, updateMonsterForm, generateWildEncounter})'
].join('\n'), {testMode:false});

function monsterFor(receipt) {
  const barcode = receipt.rewardCode;
  assert.match(barcode, /^029977\d{7}$/);
  assert.equal([...barcode].reduce((s, v, i) => s + Number(v)*(i%2 ? 3 : 1), 0)%10, 0);
  const roll = game.discoveryHash(barcode)%100;
  assert.ok(roll >= 10 && roll < 50);
  assert.ok(game.discoveryHash(barcode + '|rare-event-v132')%10000 >= 86);
  const familyId = game.scanFamily(game.discoveryHash(barcode+'family'),receipt.rosterVersion).id;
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
      // The pre-versioned scanner energy state lives outside
      // the repository migrations. Only the lock and balance are relevant here.
      await owner.query(`
        create table private.scanner_energy(user_id uuid primary key, energy integer, updated_at timestamptz);
        create function private.scanner_energy_state() returns jsonb language sql as $$
          select jsonb_build_object('energy',energy,'developer',false)
            from private.scanner_energy where user_id=auth.uid() for update
        $$;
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
      assert.equal(won.rosterVersion,6);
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
      assert.equal((await guest(randomUUID())).radiant,false);
      await owner.query('reset role');
      assert.equal((await first(`select count(*)::int n from private.radiant_guest_receipts
        where issued_at < now()-interval '3 days'`)).n,2);
      await login(null);
      await setDraw('00000000');
      const guestId = randomUUID(), receipt = await guest(guestId);
      assert.equal(receipt.rosterVersion,6);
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
      // A still-unclaimed guest token from before expansion must retain its
      // original catalogue even when the player upgrades before signing in.
      await login(null);
      await setDraw('00000000');
      const oldId = randomUUID(), old = await guest(oldId);
      await owner.query('reset role');
      await owner.query('update private.radiant_guest_receipts set roster_version=1 where request_id=$1',[oldId]);
      await login(null);
      const replay = await guest(oldId);
      assert.deepEqual(replay,{...old,rosterVersion:1});
      await login('developer');
      await save([monsterFor(replay)],0);
    } finally {
      await owner.query('rollback');
    }
  });

  await check('Ranked play and Radiant grants use the draw version on the receipt', async () => {
    // One valid code that resolves to six different species over time.
    const rewardCode = '0299772385464';
    const draws = [1,2,3,4,5,6].map(rosterVersion => monsterFor({rewardCode,rosterVersion}));
    assert.deepEqual(draws.map(m => m.name), ['Tempestalon','Knockturn','Wreckhelm','Spartant','Brontide','Gravolith']);
    const validate = (user,m) => owner.query(`select seeker_arena.founders_identity(
      $1,$2::jsonb,seeker_arena.squad_snapshot($2::jsonb,'{}','competitive'))`,[user,m]);
    await owner.query('begin');
    try {
      for (const [i,expected] of draws.entries()) {
        const version = i+1, user = [ids.alice,ids.bob,ids.developer,ids.unverified,ids.anonymous,ids.banned][i];
        await owner.query(`insert into private.scanner_random_receipts
          (user_id,barcode,scan_day,request_id,reward_code,radiant,roster_version)
          values($1,'4006381333931',current_date,gen_random_uuid(),$2,true,$3)`,[user,rewardCode,version]);
        const grant = await first("select * from private.grant_scan_radiant($1,$2,'scan',$3)",[user,rewardCode,version]);
        assert.equal(grant.species,expected.name);
        assert.equal(grant.family_id,expected.familyId);
        assert.equal(grant.rarity,expected.rarity);
        await validate(user,expected);
        for (const other of draws.filter(m => m!==expected)) {
          await owner.query('savepoint wrong_version');
          await assert.rejects(validate(user,{...other,radiant:false}),/Scan identity mismatch/);
          await owner.query('rollback to wrong_version');
          await owner.query('release savepoint wrong_version');
        }
      }
    } finally {
      await owner.query('rollback');
    }
  });

  await check('Old scans, new scans, wild selections and counterattack conditions match the game', async () => {
    const {rows} = await owner.query(`
      select code,v,s.family,s.species,private.scanborn_start_wild_from_save(null,null,array[code],0) as wild
      from (select n::text as code from generate_series(1000000000000,1000000001499) n) codes
      cross join (values (1),(2),(3),(4),(5),(6)) versions(v)
      cross join lateral private.scanborn_ordinary_pick(code,v) s`);
    assert.equal(rows.length,9000);
    const old = new Set(), previous = new Set(), third = new Set(), fourth = new Set(), fifth = new Set(), current = new Set(), enemies = new Set();
    for (const {code,v,family,species,wild} of rows) {
      const familyId = game.scanFamily(game.discoveryHash(code+'family'),v).id;
      const m = {barcode:code,familyId};
      game.updateMonsterForm(m);
      assert.equal(family,familyId);
      assert.equal(species,game.savedMonster(m).name);
      (v===1 ? old : v===2 ? previous : v===3 ? third : v===4 ? fourth : v===5 ? fifth : current).add(species);
      const enemy = game.savedMonster(game.generateWildEncounter(code));
      assert.deepEqual(wild,{family:enemy.familyId,species:enemy.name});
      enemies.add(wild.species);
    }
    assert.equal(old.size,48);
    assert.equal(previous.size,49);
    assert.ok(previous.has('Knockturn'));
    assert.equal(third.size,53);
    assert.equal(fourth.size,58);
    assert.equal(fifth.size,63);
    assert.equal(current.size,67);
    assert.ok(!current.has('Aureign'));
    assert.deepEqual(enemies,current);
    const counters = await owner.query(
      'select private.scanborn_execute_wild_counterattack(null,null,i) as kind from generate_series(20,38) i order by i');
    assert.deepEqual(counters.rows.map(x=>x.kind),[
      'blindness','freeze','poison','armour break','sleep',
      'poison','paralysis','armour break','rooted','blindness',
      'freeze','rooted','confusion','burn','paralysis',
      'confusion','poison','burn','paralysis'
    ]);
  });

  await check('The wild battle service can build both sides of a Psionyx encounter after the recovery patch', async () => {
    const combat = (monster, enemy = false) => first(
      "select private.scanborn_wild_combat_snapshot($1,'{}','138.10.1',$2) as fighter", [monster, enemy]);
    const lead = {name:'Smokewraith', familyId:'smoke', level:63, rarity:'Rare', barcode:'5901234123457'};
    const wild = {name:'Psionyx', familyId:'cosmic', level:63, rarity:'Common', barcode:'WILD ENCOUNTER'};
    await owner.query('begin');
    try {
      // Restore the pre-versioned catalogue grants and encounter schema that
      // the gifting fixture omits. The new stats helper is still restricted.
      await owner.query(`
        grant usage on schema private to service_role;
        grant select on private.wild_species_identity, private.wild_species_stats to service_role;
        alter table private.wild_encounters add column resolved_at timestamptz, add column scan_request_id uuid,
          add constraint wild_encounters_status_check check (status in ('pending','won','lost')),
          add constraint wild_encounters_check check ((status='pending') = (resolved_at is null));
        savepoint before_start;
        set local role service_role;
      `);
      await assert.rejects(combat(lead), {code:'42501', message:/permission denied for function scanborn_form_stats/});
      await owner.query('rollback to before_start');
      await owner.query(await readFile(new URL('../supabase/patches/wild_encounter_recovery.sql', import.meta.url), 'utf8'));
      await owner.query('set local role service_role');
      for (const monster of [lead, {...lead, radiant:true}, wild]) {
        const {fighter} = await combat(monster, monster === wild);
        assert.equal(fighter.species, monster.name);
        assert.equal(fighter.radiant, !!monster.radiant);
        assert.ok(fighter.maxHP > 0);
      }
    } finally {
      await owner.query('rollback');
    }
  });

  await check('All 72 normal and Radiant combat snapshots match browser stats, including training and Mythical forms', async () => {
    const roster = (await owner.query(`select family, species from private.wild_species_identity
        where rules_version='138.10.1' order by family_index,form_index`)).rows;
    assert.equal(roster.length,72);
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

  await check('Current scanner rewards grant all nineteen added Radiant species and their legacy affinities', async () => {
    const samples = [
      ["0299770000352","Knockturn","earth",1],
      ["0299770002837","Rimebell","water",3],
      ["0299770000604","Frillure","earth",1],
      ["0299770000390","Wreckhelm","fire",0],
      ["0299770001076","Hypnook","earth",1],
      ["0299770001496","Sicklecap","water",3],
      ["0299770000031","Phantarc","fire",0],
      ["0299770000420","Spartant","earth",1],
      ["0299770000789","Ginkata","earth",1],
      ["0299770000994","Wickid","earth",1],
      ["0299770011662","Tundrum","water",3],
      ["0299770001793","Maplance","earth",1],
      ["0299770003407","Galemur","electric",2],
      ["0299770000062","Solotl","fire",0],
      ["0299770003872","Brontide","water",3],
      ["0299770000055","Spirlock","electric",2],
      ["0299770000093","Skirmusk","earth",1],
      ["0299770001007","Orcaldera","fire",0],
      ["0299770001427","Pangavolt","earth",1]
    ];
    for(const [rewardCode,name,type,element] of samples) {
      const m=monsterFor({rewardCode,rosterVersion:6});
      assert.equal(m.name,name);
      const grant=await first("select * from private.grant_scan_radiant($1,$2,'scan')",[ids.alice,rewardCode]);
      assert.equal(grant.family_id,m.familyId);
      assert.equal(grant.species,name);
      const result=await first('select community_hunts.barcode_type($1) as affinity, seeker_arena.element($2) as id',
        [rewardCode,m.familyId]);
      assert.deepEqual(result,{affinity:type,id:element});
      await assert.rejects(owner.query('select private.scanborn_core_move($1,1,true)', [m.familyId]), {code:'22023'});
    }
  });

  await check('Each new species can equip and execute its seven main moves in both forms', async () => {
    const roster = [
      ['Rimebell','cleave','breach','Fortify','Psychic Bastion','Winter Requiem'],
      ['Frillure','burst','breach','Signal Jam','Nectar Fang','Closing Time'],
      ['Wreckhelm','cleave','burst','Team Heal','Harbour Guard','Safe Harbour'],
      ['Hypnook','cleave','burst','Power Strike','Spiral Stare','Borrowed Second'],
      ['Sicklecap','cleave','burst','Power Strike','Switchback','Whiteout Waltz'],
      ['Phantarc','cleave','burst','Power Strike','Grave Dive','Deadstorm'],
      ['Spartant','cleave','burst','Fortify','Shield Lock','Phalanx Rush'],
      ['Ginkata','cleave','burst','Team Heal','Healing Winds','Autumn Tempest'],
      ['Wickid','cleave','burst','Signal Jam','False Beacon','Lights Out'],
      ["Tundrum","cleave","burst","Fortify","Icebound Heart","Avalanche Encore"],
      ["Maplance","cleave","dash","Power Strike","Snap Turn","Falling Crown"],
      ["Galemur","dash","breach","Signal Jam","Vanishing Act","Cyclone Heist"],
      ["Solotl","wave","rush","Team Heal","Kindled Chorus","Solar Sanctuary"],
      ["Brontide","rush","burst","Power Strike","Breaker Roll","Riptide Blitz"]
    ];
    const combatant = async (m,ex={}) => (await first(
      "select seeker_arena.squad_snapshot($1,$2,'competitive') as fighter",[m,ex])).fighter;
    const foe = await combatant({name:'Emberfang',familyId:'fire',barcode:'opponent',level:100,rarity:'Rare'});
    const meter = {charge:100,used:false};
    for(const [name,firstKey,secondKey,role,special,surge] of roster) for(const radiant of [false,true]) {
      const barcode='catalogue-'+name;
      const moves=['physical','energy',firstKey,secondKey];
      const m=await combatant({name,familyId:name.toLowerCase(),barcode,level:100,rarity:'Rare',radiant},
        {moves:{[barcode]:moves}});
      assert.deepEqual(m.moves,moves,name);
      const hp=Math.ceil(m.maxHp/2);
      const signal={physical:80,energy:25,cleave:45,breach:35,wave:75,dash:name==='Galemur'?45:40,rush:name==='Brontide'?25:20,burst:name==='Frillure'?10:5,
        Role:role==='Fortify'?35:20,Signature:['Sicklecap','Phantarc','Maplance','Brontide'].includes(name)?80:60,
        Surge:['Frillure','Wickid','Galemur'].includes(name)?85:60};
      for(const key of [...moves,'Role','Signature','Surge']) {
        // Warm Current grants Signal only on a hit. Check its base accuracy,
        // then equip a +5% lens for this action to guarantee the hit.
        const fighter={...m,hp,signal:60};
        if (key==='wave') {
          const {move}=await first("select seeker_arena.pvp_move($1,'wave') as move",[m]);
          assert.equal(move.accuracy,95);
          Object.assign(fighter,{gear:'lens',gearTier:1});
        }
        const {result}=await first(
          "select seeker_arena.pvp_act(jsonb_build_array($1::jsonb),0,jsonb_build_array($2::jsonb),0,"+
          "'{}',$3,$3,'competitive',1,$4) as result",
          [fighter,{...foe,signal:100,hp:9999,maxHp:9999},meter,key]);
        const actor=result.team[0],enemy=result.enemy[0],label=name+' '+key;
        assert.equal(result.event.performed,true,label);
        assert.equal(result.event.move,key,label);
        if (key==='wave') assert.equal(result.event.hit,true,label);
        assert.equal(actor.signal,signal[key],label+' Signal');
        if (key==='Role') assert.equal(result.event.name,role,label);
        if (key==='Signature') {
          assert.equal(result.event.name,special,label);
          assert.equal(actor.signatureUsed,true,label);
          if(name==='Hypnook') assert.equal(enemy.skipTurn,1);
          if(['Frillure','Wickid','Galemur'].includes(name)) assert.equal(enemy.signal,70);
          if(['Sicklecap','Phantarc','Maplance','Brontide'].includes(name)) assert.ok(result.event.damage>0,label);
          if(['Ginkata','Solotl'].includes(name)) assert.equal(actor.hp,hp+Math.ceil(m.maxHp*.3));
          if(['Rimebell','Wreckhelm','Spartant','Tundrum'].includes(name)) {
            assert.equal(actor.hp,hp+Math.ceil(m.maxHp*.2));
            assert.equal(actor.guard,true);
          }
        }
        if (key==='Surge') {
          assert.equal(result.event.name,surge,label);
          assert.ok(result.event.damage>0,label);
          if (name==='Rimebell') assert.equal(actor.stages.defence,1);
          if (['Frillure','Wickid','Galemur'].includes(name)) assert.equal(enemy.signal,75);
          if (['Wreckhelm','Ginkata','Solotl'].includes(name)) assert.equal(actor.hp,hp+Math.ceil(m.maxHp*.2));
          if (['Hypnook','Phantarc','Brontide'].includes(name)) assert.equal(enemy.stages.speed,-1);
          if (name==='Sicklecap') assert.equal(enemy.stages.defence,-1);
          if (['Spartant','Tundrum'].includes(name)) assert.equal(actor.guard,true);
        }
      }
    }
  });

  await check('Both Knockturn forms can equip and use both core moves, both specializations, Signature and Surge', async () => {
    const name = 'Knockturn', moves = ['physical','energy','cleave','breach'];
    const combatant = async (m, ex={}) => (await first(
      "select seeker_arena.squad_snapshot($1,$2,'competitive') as fighter",[m,ex])).fighter;
    const foe = await combatant({name:'Emberfang',familyId:'fire',barcode:'opponent',level:100,rarity:'Rare'});
    const meter = {charge:100,used:false};
    const expectedSignal = {physical:80,energy:25,cleave:45,breach:35,Role:20,Signature:80,Surge:60};
    for (const radiant of [false,true]) {
      const barcode = 'catalogue-'+name;
      const m = await combatant({name,familyId:name.toLowerCase(),barcode,level:100,rarity:'Rare',radiant},
        {moves:{[barcode]:moves}});
      assert.deepEqual(m.moves,moves,name);
      for (const key of [...moves,'Role','Signature','Surge']) {
        const {result} = await first(`
          select seeker_arena.pvp_act(jsonb_build_array($1::jsonb),0,jsonb_build_array($2::jsonb),0,
            '{}',$3,$3,'competitive',1,$4) as result`,
          [{...m,signal:60,hp:m.maxHp-10},{...foe,signal:100},meter,key]);
        assert.equal(result.event.performed,true,name+' '+key);
        assert.equal(result.event.move,key);
        assert.ok(result.event.name && result.event.note);
        const actor = result.team[0];
        assert.equal(actor.signal,expectedSignal[key],key+' Signal');
        if (key === 'Role') assert.equal(result.event.name,'Power Strike');
        if (key === 'Signature') assert.equal(actor.signatureUsed,true);
        if (key === 'Surge') assert.equal(actor.guard,true);
        if (key === 'breach') {
          assert.equal(actor.stages.attack,1);
          assert.equal(actor.tacticalUsed,true);
        }
        for (const side of [result.team[0],result.enemy[0]]) assert.ok(side.hp>=0 && side.hp<=side.maxHp);
      }
    }
  });
}
