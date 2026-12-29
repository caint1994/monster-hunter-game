// Dependency-free data parity checks. The migration itself also runs the
// server's actual wild and PvP snapshot functions before it can commit.
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const sql = read('supabase/migrations/20261228181000_knockturn.sql')+'\n'+
  read('supabase/migrations/20261228211500_four_scanborn.sql')+'\n'+
  read('supabase/migrations/20261229014000_five_scanborn.sql')+'\n'+
  read('supabase/migrations/20261229133000_species_063_067.sql')+'\n'+
  read('supabase/migrations/20261229185200_species_068_072.sql');
const js = read('script.js');
const declarations = ['speciesBaseStats','specialAbilities','familyBattleTypes',
  'openingPower','maturePower','secondaryTypes','familyRoles','passivePool','speciesMovePowers','speciesMoves',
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
  const lines = added.filter(value => value.startsWith(prefix));
  assert.ok(lines.length, prefix);
  return Object.assign({}, ...lines.map(line => JSON.parse(line.slice(line.indexOf('{'),-1)+'}')));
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

const singleStage = [
  ['Knockturn',['shadow','warrior']], ['Rimebell',['frost','psychic']],
  ['Frillure',['leaf','toxic']], ['Wreckhelm',['undead','metal']], ['Hypnook',['shadow','psychic']],
  ['Sicklecap',['frost','toxic']], ['Phantarc',['undead','electric']],
  ['Spartant',['insect','warrior']], ['Ginkata',['warrior','leaf']], ['Wickid',['insect','shadow']],
  ['Tundrum',['frost','warrior']], ['Maplance',['insect','leaf']], ['Galemur',['wind','warrior']],
  ['Solotl',['fire','light']], ['Brontide',['water','electric']],
  ["Spirlock",["metal","psychic"]], ["Skirmusk",["warrior","toxic"]], ["Orcaldera",["fire","water"]], ["Pangavolt",["earth","electric"]], ["Aureign",["light","wind"]]
];
for(const [i, [species, expectedTypes]] of singleStage.entries()){
  test(species+' matches the private server catalogue',()=>{
    const index=20+i;
    const family=species==="Aureign"?"mythaureign":species.toLowerCase();
    const stats=clone(game.speciesBaseStats[species]);
    const types=[game.familyBattleTypes[family],game.secondaryTypes[species]].filter(Boolean);
    const role=game.familyRoles[family];
    const passives=game.passivePool[family][0].split(' ');
    assert.equal(game.families[index].id,family);
    assert.equal(game.families[index].forms[0].name,species);
    assert.ok(sql.includes("('138.10.1','"+species+"',array["+stats.join(',')+"])"));
    // The original insert is immutable. The full migration test checks
    // the current SQL rows against the browser after the Warrior update.
    const atLaunch=species==='Knockturn'?['shadow']:types;
    assert.ok(sql.includes("('138.10.1','"+species+"','"+family+"',"+index+",0,"+
      array(atLaunch)+",'"+role+"',"+array(passives)+")"));
    assert.deepEqual(types,expectedTypes);
    assert.deepEqual(legacyStats[species],stats);
    if(index===20) assert.equal(game.openingPower[species],3);
    else assert.equal(mapFor('mature constant')[species]??0,game.maturePower[species]??0);
    assert.equal(mapFor('opening constant')[species]??0,game.openingPower[species]??0);
    assert.deepEqual(powers[family],clone(game.speciesMovePowers[family]));
    for(const index of (species==="Aureign"?[2,5]:[0,3])) assert.equal(moves[family][index],game.speciesMoves[family][index]);
    assert.equal(specials[family],game.specialAbilities[family].name);
    assert.deepEqual(personal[species],clone(game.speciesMoveSpecializations[species]));
    assert.deepEqual(tactical[species],clone(game.speciesTacticalMoves[species]));
    const [name,effect,power]=game.surgeBook[species];
    const energy=['heal','slow','drain','siphon','defence','rally'].includes(effect);
    assert.deepEqual(surges[species],{name,effect,power,energy});
    const condition='"'+family+'":"'+game.moveConditions[family]+'"';
    const conditionMaps=added.filter(x=>x.startsWith(`'{"knockturn":"blindness"`) && x.includes(condition)).slice(-3);
    assert.equal(conditionMaps.length,3,
      'energy condition in PvP, wild player turns and wild counterattacks');
  });
}

test('All ordinary slots are reachable without rescanning into a Mythical',()=>{
  const wild = new Set(), ordinary = new Set();
  for (let i=0;i<3000;i++){
    const code=String(1000000000000+i), hash=game.discoveryHash(code+'family');
    const old=hash%49, previous=hash%53, fourth=hash%58, fifth=hash%63, slot=hash%67;
    const index=slot<48?slot%16:20+(slot-48);
    assert.equal(game.scanFamily(hash,1),game.families[hash%16]);
    assert.equal(game.scanFamily(hash,2),game.families[old<48?old%16:20]);
    assert.equal(game.scanFamily(hash,3),game.families[previous<48?previous%16:20+(previous-48)]);
    assert.equal(game.scanFamily(hash,4),game.families[fourth<48?fourth%16:20+(fourth-48)]);
    assert.equal(game.scanFamily(hash,5),game.families[fifth<48?fifth%16:20+(fifth-48)]);
    const picked=game.scanFamily(hash,6);
    assert.equal(game.scanFamily(hash),picked);
    assert.equal(picked,game.families[index]);
    assert.ok(!picked.id.startsWith('myth'));
    const j=slot<48?game.rewardHash(code+':'+picked.id)%3:0;
    ordinary.add(picked.forms[j].name);
    const k=(game.rewardHash(code)>>>9)%67;
    const expected=game.families[k<48?k%16:20+(k-48)].forms[k<48?Math.floor(k/16):0];
    const enemy=game.generateWildEncounter(code);
    assert.equal(enemy.name,expected.name);
    assert.ok(!enemy.familyId.startsWith('myth'));
    wild.add(enemy.name);
  }
  assert.equal(wild.size,67);
  assert.deepEqual(ordinary,wild);
});
