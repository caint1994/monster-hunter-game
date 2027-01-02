// Only called from the disposable PostgreSQL suite.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const keys=['physical','slam','energy','breaker','spark','wave','cleave','dash','breach','rush','burst','crash','jab'];
const rules=async()=>{
  const src=await readFile(new URL('../script.js',import.meta.url),'utf8');
  const start=src.indexOf('const coreMoves='),end=src.indexOf('function useCoreMove(',start);
  assert.ok(start>=0&&end>start);
  return runInNewContext(src.slice(start,end)+';({studioMoveVariants,moveDefinition})');
};

// Compare all thirteen slots, including Quick Jab, before and after the real
// migration. Every pre-existing specialty and every untouched key must survive.
export async function installMoveStudio(client,sql){
  const {studioMoveVariants,moveDefinition}=await rules();
  const names=Object.keys(studioMoveVariants);
  assert.equal(names.length,72);
  const definition=async()=> (await client.query(`
    select oid,proowner,proacl,prosecdef,provolatile,proconfig
    from pg_proc where oid='private.scanborn_tactical_move(text,text)'::regprocedure`)).rows[0];
  const catalogue=async()=> (await client.query(`
    select n,k,private.scanborn_tactical_move(n,k) as move
    from unnest($1::text[]) as n cross join unnest($2::text[]) as k
    order by n,k`,[names,keys])).rows;
  const privileges=await definition(),before=await catalogue();
  await client.query(sql);
  assert.deepEqual(await definition(),privileges);
  const after=await catalogue();
  let changed=0;
  for(const [i,{n,k,move}] of after.entries()){
    const delta=studioMoveVariants[n].find(v=>v.key===k);
    if(!delta){
      assert.deepEqual(after[i],before[i],n+' '+k);
      continue;
    }
    assert.notEqual(before[i].move.name,move.name,n+' '+k);
    assert.equal(before[i].move.level,move.level);
    assert.deepEqual(move,JSON.parse(JSON.stringify(moveDefinition({name:n},k))),n+' '+k);
    changed++;
  }
  assert.equal(changed,144);
}

export async function checkMoveStudio({check,owner}){
  const {studioMoveVariants}=await rules();
  const first=async(sql,params)=>(await owner.query(sql,params)).rows[0];
  await check('Move Studio · 144 moves resolve in both forms, with matched Wild and PvP costs, rolls and damage',async()=>{
    // The wild rules predate the migration history. Load only their consumers,
    // never the old catalogue itself. Revert the fixture functions afterwards.
    const fixture=await readFile(new URL('./wild-parity-database-fixture.sql',import.meta.url),'utf8');
    await owner.query('begin');
    try{
      for(const fn of ['scanborn_overload_disrupted','scanborn_weather_factor','scanborn_core_hit','scanborn_core_signal','scanborn_wild_player_raw']){
        const prefix='CREATE OR REPLACE FUNCTION private.'+fn+'(';
        const statement=fixture.match(/CREATE OR REPLACE FUNCTION private\.\w+\([\s\S]*?\$function\$\s*;/g).find(s=>s.startsWith(prefix));
        assert.ok(statement,fn);
        await owner.query(statement);
      }
      const snapshot=async(name,radiant,moves)=>{
        const {family}=await first(`select family from private.wild_species_identity
          where rules_version='138.10.1' and species=$1`,[name==='Luminala'?'Luminox':name]);
        const myth=family.startsWith('myth');
        const barcode=myth?'MYTHICAL-'+family:'studio-'+name;
        const monster={name,barcode,radiant,familyId:family,level:100,rarity:myth?'Mythical':'Rare'};
        const {m}=await first("select seeker_arena.squad_snapshot($1,$2,'competitive') as m",[monster,{moves:{[barcode]:moves}}]);
        assert.equal(m.radiant,radiant);
        assert.deepEqual(m.moves,moves);
        return {...m,signal:80};
      };
      const foe=await snapshot('Emberfang',false,keys.slice(0,4));
      for(const [name,pair] of Object.entries(studioMoveVariants))for(const radiant of [false,true]){
        const actor=await snapshot(name,radiant,['physical','energy',pair[0].key,pair[1].key]);
        for(const {key} of pair){
          const label=name+' '+key+' '+(radiant?'Radiant':'Standard');
          const {wild,pvp,hit,signal,miss,damage,raw,result}=await first(`
            select private.scanborn_tactical_move($1,$2) wild, seeker_arena.pvp_move($3,$2) pvp,
              private.scanborn_core_hit($1,$2,100,null,null,false,0.1,0.99) hit,
              private.scanborn_core_signal($1,$2,80,true) signal,
              private.scanborn_core_signal($1,$2,80,false) miss,
              private.scanborn_wild_player_raw($5,1,$2) damage,
              seeker_arena.pvp_raw($3,$4,seeker_arena.pvp_move($3,$2),1,true,true) raw,
              seeker_arena.pvp_act(jsonb_build_array($3::jsonb),0,jsonb_build_array($4::jsonb),0,
                 '{}','{"charge":0}','{"charge":0}','competitive',1,$2) result`,
            [actor.species,key,actor,foe,{playerSpecies:actor.species,playerCombat:actor,enemyCombat:foe,
              playerHP:actor.hp,playerMaxHP:actor.maxHp,enemyHP:foe.hp,enemyMaxHP:foe.maxHp}]);
          assert.deepEqual(wild,pvp,label);
          assert.equal(hit.accuracy,pvp.accuracy,label);
          assert.equal(hit.crit,pvp.crit,label);
          assert.equal(damage,raw,label);
          assert.ok(damage>0,label);
          assert.equal(signal.signal,Math.min(100,80-(pvp.cost||0)+(pvp.gain||0)),label);
          assert.equal(miss.signal,80-(pvp.cost||0),label);
          assert.equal(result.event.performed,true,label);
          assert.equal(result.event.name,pvp.name,label);
          assert.equal(result.team[0].signal,(result.event.hit?signal:miss).signal,label);
        }
      }
    }finally{await owner.query('rollback')}
  });
}
