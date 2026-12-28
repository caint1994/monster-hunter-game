// Dependency-free data parity checks. The migration itself also runs the
// server's actual wild and PvP snapshot functions before it can commit.
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const sql = read('supabase/migrations/20261228181000_knockturn.sql');
const js = read('script.js');
const declarations = ['speciesBaseStats','specialAbilities','familyBattleTypes',
  'openingPower','secondaryTypes','familyRoles','passivePool','speciesMovePowers','speciesMoves',
  'moveConditions','speciesMoveSpecializations','speciesTacticalMoves','surgeBook'];
function gameFunction(name) {
  const start = js.indexOf('  function '+ name + '(');
  assert.notEqual(start,-1,name);
  return js.slice(start,js.indexOf('\n  }',start)+4);
}
const familyStart = js.indexOf('const families = [');
const game = vm.runInNewContext([
  js.slice(familyStart,js.indexOf('if (testMode)',familyStart)),
  ...declarations.map(key => {
    const start = js.indexOf('const ' + key);
    assert.notEqual(start,-1,key);
    return js.slice(start,js.indexOf(';',start)+1);
  }),
  ...['getFamily','rewardHash','discoveryHash','updateMonsterForm','generateWildEncounter'].map(gameFunction),
  '({families, scanFamily, rewardHash, discoveryHash, generateWildEncounter,'+declarations.join(',')+'})'
].join('\n'));
const added = [...sql.matchAll(/\$new\$([\s\S]*?)\$new\$/g)].map(r=>r[1]);
function mapFor(prefix) {
  const line = added.find(value => value.startsWith(prefix));
  assert.ok(line, prefix);
  return JSON.parse(line.slice(line.indexOf('{'),-1)+'}');
}
const moves = mapFor('moves constant');
const powers = mapFor('powers constant');
const surges = mapFor("select '{");
const personal = mapFor('specs constant');
const tactical = mapFor('tactics constant');
const specials = mapFor('specials constant');
const legacyStats = mapFor('bases constant');
const array = values => 'array['+values.map(v=>"'"+v+"'").join(',')+']';
const clone = o => JSON.parse(JSON.stringify(o));

test('Knockturn matches the private server catalogue',()=>{
  const species='Knockturn';
  const family=species.toLowerCase();
  const stats=clone(game.speciesBaseStats[species]);
  const types=[game.familyBattleTypes[family],game.secondaryTypes[species]].filter(Boolean);
  const role=game.familyRoles[family];
  const passives=game.passivePool[family][0].split(' ');
  assert.equal(game.families[20].id,family);
  assert.equal(game.families[20].forms[0].name,species);
  assert.ok(sql.includes("('138.10.1','"+species+"',array["+stats.join(',')+"])"));
  assert.ok(sql.includes("('138.10.1','"+species+"','"+family+"',20,0,"+
    array(types)+",'"+role+"',"+array(passives)+")"));
  assert.deepEqual(types,['shadow']);
  assert.deepEqual(legacyStats[species],stats);
  assert.equal(game.openingPower[species],3);
  assert.equal(mapFor('opening constant')[species],game.openingPower[species]);
  assert.deepEqual(powers[family],clone(game.speciesMovePowers[family]));
  for(const index of [0,3]) assert.equal(moves[family][index],game.speciesMoves[family][index]);
  assert.equal(specials[family],game.specialAbilities[family].name);
  assert.deepEqual(personal[species],clone(game.speciesMoveSpecializations[species]));
  assert.deepEqual(tactical[species],clone(game.speciesTacticalMoves[species]));
  const [name,effect,power]=game.surgeBook[species];
  const energy=['heal','slow','drain','siphon','defence'].includes(effect);
  assert.deepEqual(surges[species],{name,effect,power,energy});
  const condition='"'+family+'":"'+game.moveConditions[family]+'"';
  assert.equal(added.filter(x=>x.includes(condition)).length,3,
    'energy condition in PvP, wild player turns and wild counterattacks');
});

test('All ordinary slots are reachable without rescanning into a Mythical',()=>{
  const wild = new Set(), ordinary = new Set();
  for (let i=0;i<3000;i++){
    const code=String(1000000000000+i), hash=game.discoveryHash(code+'family');
    const slot=hash%49, index=slot<48?slot%16:20;
    assert.equal(game.scanFamily(hash,1),game.families[hash%16]);
    const picked=game.scanFamily(hash,2);
    assert.equal(picked,game.families[index]);
    assert.ok(!picked.id.startsWith('myth'));
    const j=slot<48?game.rewardHash(code+':'+picked.id)%3:0;
    ordinary.add(picked.forms[j].name);
    const k=(game.rewardHash(code)>>>9)%49;
    const expected=game.families[k<48?k%16:20].forms[k<48?Math.floor(k/16):0];
    const enemy=game.generateWildEncounter(code);
    assert.equal(enemy.name,expected.name);
    assert.ok(!enemy.familyId.startsWith('myth'));
    wild.add(enemy.name);
  }
  assert.equal(wild.size,49);
  assert.deepEqual(ordinary,wild);
});
