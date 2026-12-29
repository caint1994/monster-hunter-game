import test from 'node:test';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createServer} from 'node:net';
import {pathToFileURL} from 'node:url';
import vm from 'node:vm';

// The expected values execute the actual gameplay source. These tests detect
// stat-rule drift between the game and the PostgreSQL combat snapshot.
const root = new URL('../',import.meta.url);
const source = await readFile(new URL('script.js',root),'utf8');
const migrationName=(await readdir(new URL('supabase/migrations/',root))).filter(name=>name.endsWith('_dual_arena.sql')).sort().at(-1);
assert.ok(migrationName,'Dual Arena migration exists');
const migration=await readFile(new URL('supabase/migrations/'+migrationName,root),'utf8');
const helpersStart=migration.indexOf('create or replace function seeker_arena.element(');
const helpersEnd=migration.indexOf('create or replace function seeker_arena.play(');
assert.ok(helpersStart>=0 && helpersEnd>helpersStart,'Migration contains the deployed combat helpers');
const deployedHelpers=migration.slice(helpersStart,helpersEnd);
// This fixture only installs the original four-affinity Arena. Reuse the real
// expansion edits for its two helpers, without installing scan or squad tables.
async function extendLegacyArena(client, migrationFile) {
  const expansion=await readFile(new URL('supabase/migrations/'+migrationFile,root),'utf8');
  const blocks=expansion.match(/do \$extend\$[\s\S]*?\$extend\$;/g);
  assert.equal(blocks?.length,1,'expected one bounded extension in '+migrationFile);
  const marker='as patches(seq,signature,needle,replacement) order by seq';
  assert.equal(blocks[0].split(marker).length,2,'expected exactly one patch selector');
  const allowed=['seeker_arena.element(text)','seeker_arena.snapshot(jsonb,jsonb)'];
  const filtered=blocks[0].replace(marker,
    "as patches(seq,signature,needle,replacement) where signature in ('"+allowed.join("','")+"') order by seq");
  const definitions=async()=>new Map((await client.query(
    "select oid::regprocedure::text as id,prosrc from pg_proc where pronamespace='seeker_arena'::regnamespace"
  )).rows.map(row=>[row.id,row.prosrc]));
  const before=await definitions();
  for(const name of allowed) assert.ok(before.has(name),name+' exists in the historical schema');
  await client.query(filtered);
  const after=await definitions();
  assert.deepEqual([...before.keys()].sort(),[...after.keys()].sort(),'no helpers added or removed');
  assert.deepEqual([...after.keys()].filter(name=>before.get(name)!==after.get(name)).sort(),
    allowed,'only the two historical helper definitions changed');
}
const require = createRequire(new URL('./gifting/package.json',import.meta.url));
const {default:EmbeddedPostgres} = await import(pathToFileURL(require.resolve('embedded-postgres')));
const {Client} = require('pg');
function declaration(name) {
  const start=source.indexOf('const '+name+'=')>=0?source.indexOf('const '+name+'='):source.indexOf('const '+name+' =');
  assert.ok(start>=0,name+' declaration exists');
  return source.slice(start,source.indexOf(';',start)+1);
}
function fn(name) {
  const start=source.indexOf('function '+name+'(');
  assert.ok(start>=0,name+' function exists');
  let brace=source.indexOf('{',start),depth=0;
  for(let i=brace;i<source.length;i++) {
    if(source[i]==='{') depth++;
    if(source[i]==='}' && --depth===0) return source.slice(start,i+1);
  }
  throw Error('Unterminated '+name);
}
const familySource=source.slice(source.indexOf('const families ='),source.indexOf('const rarityXP ='));
const functions=['getFamily','speciesIndex','getSpeciesBaseStats','individualPotential','isMasterTrained','trainingAllocation','monsterStats',
  'rewardHash','discoveryHash','masteryWins','masteryRank','bondPoints','bondRank','prestigeAchievements',
  'getRole','getMaxHP','gearBonus','gearFor','geneticTrait','geneBonus','speciesMovePower','getMoveDamage'];
const context=vm.createContext({testMode:false});
vm.runInContext(familySource+'\n'+['speciesBaseStats','speciesMovePowers','masteryRanks','familyRoles','familyBattleTypes','battleTypeBeats','gearBonuses'].map(declaration).join('\n')+
  '\nconst currentBattle=null;   function elementMultiplier(a,b){     const group=m=>["fire light magma smoke mythfire wreckhelm phantarc solotl orcaldera mythaureign","nature stone shadow venom mythearth knockturn frillure hypnook spartant ginkata wickid maplance pangavolt skirmusk","electric wind metal cosmic mythelectric galemur spirlock","water ice reef tide mythwater rimebell sicklecap tundrum brontide"].findIndex(g=>g.split(" ").includes(m.familyId));     return (group(a)+1)%4===group(b)?2:(group(b)+1)%4===group(a)?.5:1;   }   let expansion={claims:{},equipped:{}};\n'+functions.map(fn).join('\n')+
  '\nglobalThis.api={families,savedMonster,legacySpeciesNames,monsterStats,getMaxHP,geneticTrait,discoveryHash,trainingAllocation,prestigeAchievements,speciesMovePower,getMoveDamage,gearFor,setExpansion:(next)=>{expansion=next;}};',context);
const game=context.api;
const plain=value=>JSON.parse(JSON.stringify(value));
const defaultExpansion=()=>({claims:{},equipped:{}});
async function freePort() {
  const server=createServer();
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  const port=server.address().port;
  await new Promise(resolve=>server.close(resolve));
  return port;
}

test('Unlimited combat helpers match current Scanborn rules on isolated PostgreSQL', {timeout:120000},async t=>{
  const directory=await mkdtemp(join(tmpdir(),'scanborn-arena-stats-'));
  const port=await freePort(),password=randomUUID();
  const postgres=new EmbeddedPostgres({databaseDir:join(directory,'data'),port,user:'postgres',password,persistent:false,initdbFlags:['--encoding=UTF8'],
    postgresFlags:['-h','127.0.0.1','-c','unix_socket_directories='],onLog(){},onError(){}});
  let client;
  const snapshot=async(monster,expansion=defaultExpansion())=>(await client.query('select seeker_arena.snapshot($1,$2) as result',[monster,expansion])).rows[0].result;
  const damage=async(move,opposing,fighter,enemy)=>(await client.query('select seeker_arena.unlimited_damage($1,$2,$3,$4) as result',[move,opposing,fighter,enemy])).rows[0].result;
  try {
    await postgres.initialise();await postgres.start();
    client=new Client({host:'127.0.0.1',port,user:'postgres',password,database:'postgres'});await client.connect();
    await client.query('create role anon; create role authenticated; create schema seeker_arena;');
    await client.query(deployedHelpers);
    await client.query(await readFile(new URL('supabase/migrations/20261213010500_species_stats.sql',root),'utf8'));
    await client.query(await readFile(new URL('supabase/migrations/20261213021000_scanborn_roster_names.sql',root),'utf8'));
    await client.query(await readFile(new URL('supabase/migrations/20261214010511_phase10_equipment_snapshot_parity.sql',root),'utf8'));
    await client.query(await readFile(new URL('supabase/migrations/20261214011410_phase10_defensive_equipment_tuning.sql',root),'utf8'));
    // This isolated legacy schema predates wild sessions and squad combat.
    // The squad integration suite applies the entire migration in one call.
    const itemRules=await readFile(new URL('supabase/migrations/20261227210001_item_combat.sql',root),'utf8');
    await client.query(itemRules.split('do $combat$')[0]);
    await extendLegacyArena(client,'20261228181000_knockturn.sql');
    await extendLegacyArena(client,'20261228211500_four_scanborn.sql');
    await extendLegacyArena(client,'20261229014000_five_scanborn.sql');
    await extendLegacyArena(client,'20261229133000_species_063_067.sql');
    await extendLegacyArena(client,'20261229185200_species_068_072.sql');
    if(process.env.UNLIMITED_CSV)await (await import("../balance/unlimited.mjs")).benchmark(client,game.families.flatMap(f=>f.forms.map(m=>({name:m.name,familyId:f.id}))),process.env.UNLIMITED_CSV);
    await t.test('all standalone species, former evolution boundaries and six rarities match all six stats and HP',async()=>{
      let count=0;
      for(const family of game.families) for(const form of family.forms) for(const level of [1,9,10,24,25,50,100]) for(const rarity of ['Common','Uncommon','Rare','Epic','Legendary','Mythical']) {
        const monster={familyId:family.id,level,rarity,barcode:String(5000000000000+count),name:form.name,
          masteryWins:count%3===0?150:count%3===1?61:0,
          statTraining:count%2===0?{hp:10,attack:10,defence:10,speed:10}:{specialAttack:4,specialDefence:3,speed:2}};
        game.setExpansion(defaultExpansion());
        const saved=game.savedMonster(monster);
        const expectedId=form.name==='Luminala'?'Luminox':form.name;
        assert.equal(saved.name,expectedId,'stable species ID in cloud save');
        assert.equal(monster.name,form.name,'serialization preserves display name');
        const actual=await snapshot(saved),label=family.id+'/'+level+'/'+rarity;
        assert.deepEqual(actual.stats,plain(game.monsterStats(monster)),label+' stats');
        assert.equal(actual.maxHp,game.getMaxHP(monster),label+' HP');
        assert.equal(actual.trait,game.geneticTrait(monster),label+' genetics');
        assert.equal(actual.prestige,game.prestigeAchievements(monster).filter(a=>a[1]).length,label+' prestige');
        assert.equal(actual.name,expectedId,label+' canonical arena ID');
        assert.equal(game.legacySpeciesNames[actual.name]||actual.name,form.name,label+' display name');
        const offset=actual.movePower.physical-game.speciesMovePower(monster);
        assert.ok(Math.abs(offset)<=78);
        assert.equal(actual.movePower.elemental-game.speciesMovePower(monster,true),offset);
        count++;
      }
      assert.equal(count,72*7*6);
    });
    await t.test('barcode potential and genetics match JS FNV/Murmur hashing including gift and breeding identities',async()=>{
      for(const barcode of ['0000000000000','9900000000059','BREED-1797000000000-12345','GIFT-12345678-abcd-4000-abcd-123456789abc-1','GIFT-\u{1f525}Scánborn','EGG-5901234123457','MYTHICAL-mythfire']) {
        const monster={familyId:'fire',level:50,rarity:'Epic',barcode};
        assert.equal((await client.query('select seeker_arena.discovery_hash($1) as hash',[barcode])).rows[0].hash,String(game.discoveryHash(barcode)),barcode);
        const actual=await snapshot(monster);
        assert.deepEqual(actual.stats,plain(game.monsterStats(monster)),barcode);
        assert.equal(actual.trait,game.geneticTrait(monster),barcode);
      }
    });
    await t.test('training caps, precision limits and earned prestige are enforced',async()=>{
      for(const training of [null,[],{hp:100,attack:999,speed:10},{hp:-1,attack:2.5,defence:'10',specialAttack:9007199254740992,speed:3},
        {hp:9007199254740991,attack:10,defence:10,speed:10}]) {
        const monster={familyId:'stone',level:100,rarity:'Legendary',barcode:'5901234123457',masteryWins:150,statTraining:training};
        const actual=await snapshot(monster);
        assert.deepEqual(actual.training,plain(game.trainingAllocation(monster)));
        assert.deepEqual(actual.stats,plain(game.monsterStats(monster)));
      }
      const actual=await snapshot({familyId:'fire',level:100,rarity:'Legendary',masteryWins:150,statTraining:{hp:10,attack:10,defence:10}});
      assert.equal(actual.prestige,6);
    });
    await t.test('only known owned equipment is snapshotted, with actual Vitality Core HP',async()=>{
      const monster={familyId:'water',level:50,rarity:'Rare',barcode:'5901234123457'};
      for(const kind of ['fang','armour','core','amulet','amplifier','orb','relic','charm','lens','scope']) for(const tier of [0,1,2,3,4]) {
        const expansion={claims:{item:{kind:'equipment',gear:kind,tier}},equipped:{[monster.barcode]:'item'}};
        game.setExpansion(expansion);
        const actual=await snapshot(monster,expansion);
        assert.deepEqual(actual.gear,{kind,tier,bonus:game.gearFor(monster,kind)});
        assert.equal(actual.maxHp,game.getMaxHP(monster),kind+'/'+tier);
      }
      for(const equipment of [{kind:'equipment',gear:'core',tier:4,used:true},{kind:'equipment',gear:'hack',tier:4},{kind:'equipment',gear:'fang',tier:9007199254740991},
        {kind:'equipment',gear:'core',tier:5},{kind:'equipment',gear:'core',tier:-1},{kind:'equipment',gear:'core',tier:'4'},
        {kind:'skin',gear:'core',tier:4}]) {
        const actual=await snapshot(monster,{claims:{item:equipment},equipped:{[monster.barcode]:'item'}});
        assert.equal(actual.gear,null);
      }
      assert.equal((await snapshot(monster,{claims:{},equipped:{[monster.barcode]:'unowned'}})).gear,null);
      assert.equal((await snapshot(monster,{claims:[],equipped:'bad'})).gear,null);
    });
    await t.test('all 72 species match every equipment tier for snapshots, HP and Unlimited damage',async()=>{
      const kinds=['fang','armour','core','amulet','amplifier','orb','relic','charm','lens','scope'];
      const moves=['Quick Strike','Guard','Elemental Strike'];
      const roster=game.families.flatMap(f=>f.forms.map(form=>({familyId:f.id,name:form.name})));
      assert.equal(roster.length,72);
      let count=0,damageCount=0;
      for(const [index,species] of roster.entries()){
        const monster={...species,level:50,rarity:'Common',barcode:'GIFT-gear-matrix-'+index};
        const rival={...roster[(index+17)%roster.length],level:50,rarity:'Common',barcode:'GIFT-gear-matrix-rival-'+index};
        const enemy=await snapshot(rival);
        for(const kind of kinds)for(let tier=0;tier<5;tier++){
          const expansion={claims:{item:{kind:'equipment',gear:kind,tier}},equipped:{[monster.barcode]:'item'}};
          game.setExpansion(expansion);
          const actual=await snapshot(monster,expansion);
          const label=species.name+'/'+kind+'/'+tier;
          assert.deepEqual(actual.gear,{kind,tier,bonus:game.gearFor(monster,kind)},label);
          assert.equal(actual.maxHp,game.getMaxHP(monster),label+' HP');
          assert.deepEqual(actual.stats,plain(game.monsterStats(monster)),label+' stats');
          for(const [fighter,opponent,sa,sb] of [[monster,rival,actual,enemy],[rival,monster,enemy,actual]]){
            for(const move of moves){
              const typed=move==='Elemental Strike',tactics=move==='Guard'?5:move==='Quick Strike'?18:23;
              const power=(1+(sa.movePower[typed?'elemental':'physical']-75)/300)*(tactics/18);
              const expected=game.getMoveDamage(fighter,opponent,power,typed,false,typed,null);
              assert.equal(await damage(move,move,sa,sb),expected,label+'/'+fighter.name+'/'+move);
              damageCount++;
            }
          }
          count++;
        }
      }
      assert.equal(count,72*10*5);
      assert.equal(damageCount,72*10*5*2*3);
      game.setExpansion(defaultExpansion());
    });
    await t.test('raw attack, HP, speed, prestige and opponent data cannot inject snapshot stats',async()=>{
      const monster={familyId:'fire',level:35,rarity:'Rare',barcode:'5901234123457'};
      assert.deepEqual(await snapshot({...monster,attack:999999999,defence:99999999,hp:99999999,speed:99999999,
        stats:{attack:999999999},prestige:100,role:'tank',gear:{kind:'core',bonus:100000}}),await snapshot(monster));
      assert.equal((await snapshot({...monster,level:1e50})).level,100);
      assert.equal((await snapshot({...monster,level:-100})).level,1);
      assert.equal((await snapshot({...monster,level:'hacked'})).level,1);
      await assert.rejects(snapshot({...monster,familyId:'unknown'}),/Unknown Scanborn family/);
      await assert.rejects(snapshot({...monster,barcode:'GIFT-'+'.'.repeat(257)}),/Invalid Scanborn identity/);
    });
    await t.test('damage uses physical and special source rules with gear, genes, elements and tactical counters',async()=>{
      const moves=['Quick Strike','Guard','Elemental Strike'];
      for(const [family,enemyFamily] of [['fire','nature'],['fire','water'],['electric','metal'],['mythwater','mythearth'],['cosmic','stone']]) {
        const a={familyId:family,level:72,rarity:'Legendary',barcode:'GIFT-phys-special-a',geneticTrait:'Fierce',masteryWins:150,statTraining:{attack:10,specialAttack:10,speed:10}};
        const b={familyId:enemyFamily,level:64,rarity:'Epic',barcode:'BREED-100-200',geneticTrait:'Resilient',statTraining:{defence:10,specialDefence:10}};
        for(const gear of ['fang','charm','armour']) {
          const expansion={claims:{a:{kind:'equipment',gear,tier:4},b:{kind:'equipment',gear:'armour',tier:3}},equipped:{[a.barcode]:'a',[b.barcode]:'b'}};
          game.setExpansion(expansion);
          const sa=await snapshot(a,expansion),sb=await snapshot(b,expansion);
          for(const move of moves) for(const opposing of moves) {
            const typed=move==='Elemental Strike';
            const tactics=move==='Guard'?5:move==='Quick Strike'?(opposing==='Guard'?6:opposing==='Elemental Strike'?28:18):(opposing==='Guard'?31:opposing==='Quick Strike'?12:23);
            const power=(1+(sa.movePower[typed?"elemental":"physical"]-75)/300)*(tactics/18);
            const expected=game.getMoveDamage(a,b,power,typed,false,typed,null);
            assert.equal(await damage(move,opposing,sa,sb),expected,[family,enemyFamily,gear,move,opposing].join('/'));
          }
        }
      }
    });
    await t.test('helpers remain private and reject unknown attacks',async()=>{
      const sa=await snapshot({familyId:'fire',level:25,rarity:'Common'});
      await assert.rejects(damage('client super move','Guard',sa,sa),/Unknown move/);
      const result=await client.query("select has_function_privilege('anon','seeker_arena.snapshot(jsonb,jsonb)','execute') as anonymous,has_function_privilege('authenticated','seeker_arena.snapshot(jsonb,jsonb)','execute') as authenticated");
      assert.deepEqual(result.rows[0],{anonymous:false,authenticated:false});
    });
  } finally {
    if(client) await client.end();
    await postgres.stop();
    await rm(directory,{recursive:true,force:true});
  }
});
