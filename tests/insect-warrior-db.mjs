// Executed by the isolated database suite after all migrations, never on live saves.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

export async function checkBattleTypes({check, owner, ids}) {
  const source = await readFile(new URL('../script.js', import.meta.url), 'utf8');
  const part = (from,to) => source.slice(source.indexOf(from),source.indexOf(to,source.indexOf(from)));
  const game = vm.runInNewContext([
    part('const families = [','if (testMode)'),
    part('const familyBattleTypes','function setupTypeGuide'),
    part('const speciesMovePowers=','function standardMoveDamage('),
    '({standardTypes,battleElements,typeFactor,weatherRules,offlineBalancedPower,legacySpeciesNames})'
  ].join('\n'));
  const types = [...game.standardTypes];
  const rules = JSON.parse(JSON.stringify(game.weatherRules));
  const rows = async (sql,params) => (await owner.query(sql,params)).rows;
  await check('All 15 attack types, single and dual targets, and weather modifiers match the game', async () => {
    assert.equal(types.length,15);
    const factors = await rows(`
      with types as (select unnest($1::text[]) t)
      select a.t attack, b.t target, c.t secondary,
        private.scanborn_type_factor(a.t, array_remove(array[b.t,c.t],null))::float8 factor
      from types a cross join types b cross join (select t from types union all select null) c
      where c.t is null or b.t<c.t`, [types]);
    assert.equal(factors.length,1800);
    for (const {attack,target,secondary,factor} of factors) {
      const elements = secondary ? [target,secondary] : [target];
      assert.equal(factor,game.typeFactor(attack,elements),attack+' against '+elements.join('/'));
    }
    for (const [attack,targets] of [['bug',['leaf']],['warrior',['bug']],['insect',['leaf','leaf']]]) {
      await assert.rejects(owner.query('select private.scanborn_type_factor($1,$2)',[attack,targets]),{code:'22023'});
    }
    const fields = await rows(`
      select k,t,turn,seeker_arena.pvp_weather(k) rule,
        private.scanborn_weather_factor(t,k,3,turn)::float8 wild,
        seeker_arena.pvp_weather_factor(jsonb_build_object('weather',jsonb_build_object('key',k,'until',3)),turn,t)::float8 arena
      from unnest($1::text[]) k cross join unnest($2::text[]) t cross join generate_series(3,4) turn`,
      [Object.keys(rules),types]);
    assert.equal(fields.length,240);
    for (const {k,t,turn,rule,wild,arena} of fields) {
      const [name,up,down] = rules[k];
      assert.deepEqual(rule,{name,up,down});
      const expected = turn>3 ? 1 : up.includes(t) ? 1.25 : down.includes(t) ? 0.75 : 1;
      assert.equal(wild,expected,k+' wild '+t);
      assert.equal(arena,expected,k+' arena '+t);
    }
  });
  await check('Catalogue elements and wild move power match the game for every species', async () => {
    const powers = await rows(`
      select family, species, elements, level, energy,
        private.scanborn_balanced_core_power(family,form_index,species,level,energy) power
      from private.wild_species_identity cross join unnest(array[1,5,10,25,50,75,100]) level
      cross join (values(false),(true)) kind(energy) where rules_version='138.10.1'`);
    assert.equal(powers.length,62*7*2);
    for (const {family,species,elements,level,energy,power} of powers) {
      const m = {name:game.legacySpeciesNames[species]||species,familyId:family,level};
      assert.deepEqual(elements,[...game.battleElements(m)],species);
      assert.ok(Math.abs(power-game.offlineBalancedPower(m,energy))<1e-9,species+' level '+level);
    }
  });
  await check('Both forms use their new secondary element for energy and field eligibility', async () => {
    const roster = [
      ['Gearmantis','metal','insect','growth','leaf'],
      ['Prismwing','light','insect','growth','leaf'],
      ['Knockturn','knockturn','warrior','heat','metal']
    ];
    await owner.query('begin');
    try {
      // Restore the historical service permissions omitted by this test fixture.
      await owner.query(`
        grant usage on schema private to service_role;
        grant select,update on private.wild_encounters,private.wild_battle_sessions to service_role`);
      for (const [name,familyId,extra,key,foe] of roster) for (const radiant of [false,true]) {
        const m = {name,familyId,radiant,level:50,barcode:'preview-'+name,rarity:'Common'};
        const [result] = await rows(`
          select private.scanborn_wild_combat_snapshot($1,'{}','138.10.1',false) wild,
            seeker_arena.squad_snapshot($1,'{}','casual') arena`,[m]);
        const expected = [...game.battleElements(m)];
        assert.equal(expected[1],extra);
        assert.deepEqual(result.wild.elements,expected);
        assert.deepEqual(result.arena.elements,expected);
        const [menu] = await rows(`
          select seeker_arena.pvp_actions(jsonb_build_array($1::jsonb),0,jsonb_build_array($2::jsonb),0,
            '{}','{}','casual',1) actions`,[{...result.arena,signal:100},{...result.arena,elements:[foe]}]);
        assert.equal(menu.actions.find(a=>a.id==='energy').factor,2);
        assert.equal(menu.actions.find(a=>a.id==='physical').factor,game.typeFactor(expected[0],[foe]));
        assert.equal(menu.actions.find(a=>a.id==='Field:weather:'+key).available,true);
        const encounter = randomUUID();
        await owner.query("insert into private.wild_encounters(id,user_id,status,barcode) values($1,$2,'pending',$3)",
          [encounter,ids.alice,m.barcode]);
        await owner.query(`insert into private.wild_battle_sessions(encounter_id,rules_version,state,turn_number,status)
          values($1,'138.10.1',$2,1,'active')`,
          [encounter,{phase:'player_action',playerCombat:result.wild,playerSignal:0}]);
        // Field legality is checked before cost. Zero Signal prevents any turn mutation.
        await owner.query('set local role service_role');
        const [field] = await rows(`select
          private.scanborn_execute_wild_extension($1,$2,1,'field',$3)->>'reason' eligible,
          private.scanborn_execute_wild_extension($1,$2,1,'field','rain')->>'reason' invalid`,
          [ids.alice,encounter,key]);
        await owner.query('reset role');
        assert.deepEqual(field,{eligible:'insufficient_signal',invalid:'field_unavailable'});
      }
    } finally {
      await owner.query('rollback');
    }
  });
}
