// Actual PostgreSQL battle resolution in the disposable gifting database.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

export async function checkSpecies072({check,owner}) {
  const first=async(sql,args)=>(await owner.query(sql,args)).rows[0];
  const roster=[
    // Specialty keys, Signal after each from 70, then role, level 50 special and Surge.
    ['Spirlock','breach','burst',50,15,'Fortify','Vault Seal','Memory Vault'],
    ['Skirmusk','dash','rush',55,30,'Signal Jam','Parting Shot','Last Warning'],
    ['Aureign','dash','rush',55,30,'Team Heal','First Light','Sovereign Gale'],
    ['Orcaldera','crash','breach',5,45,'Power Strike','Pressure Roll','Caldera Breach'],
    ['Pangavolt','spark','rush',100,30,'Fortify','Plate Reset','Closed Circuit']
  ];
  const fighter=async(name,radiant,moves)=>{
    const myth=name==='Aureign';
    const barcode=myth?'MYTHICAL-mythaureign':'test-'+name;
    const monster={name,barcode,familyId:myth?'mythaureign':name==='Emberfang'?'fire':name.toLowerCase(),
      level:100,rarity:myth?'Mythical':'Rare',radiant};
    return (await first("select seeker_arena.squad_snapshot($1,$2,'competitive') as m",
      [monster,moves?{moves:{[barcode]:moves}}:{}])).m;
  };
  await check('Species 068–072 execute four moves, a role action, a special and a Surge in both forms',async()=>{
    const foe={...await fighter('Emberfang',false),signal:90,hp:9999,maxHp:9999};
    const act=async(team,key,charge=100)=>(await first(
      "select seeker_arena.pvp_act($1,1,jsonb_build_array($2::jsonb),0,'{}',$3,$3,'competitive',1,$4) as result",
      [JSON.stringify(team),foe,{charge,used:false},key])).result;
    for(const [name,a,b,sa,sb,role,special,surge] of roster) for(const radiant of [false,true]){
      const moves=['physical','energy',a,b];
      const m=await fighter(name,radiant,moves);
      assert.deepEqual(m.moves,moves,name);
      const actor={...m,signal:70,hp:71,maxHp:201};
      const team=[{...foe,hp:97,maxHp:101},actor,{...foe,hp:0,maxHp:200}];
      const signal={physical:90,energy:35,[a]:sa,[b]:sb,Role:role==='Fortify'?45:30,
        Signature:['Aureign','Orcaldera'].includes(name)?90:70,Surge:name==='Spirlock'?95:70};
      for(const key of [...moves,'Role','Signature','Surge']){
        const {event,team:after,enemy,meter}=await act(team,key);
        const player=after[1],target=enemy[0],label=name+' '+key;
        assert.equal(event.performed,true,label);
        assert.equal(player.signal,signal[key],label+' Signal');
        if(key==='Role') assert.equal(event.name,role);
        if(key==='Signature'){
          assert.equal(event.name,special);
          assert.equal(player.signatureUsed,true);
          if(role==='Fortify'){
            assert.equal(player.hp,112);
            assert.equal(player.guard,true);
          }else{
            assert.ok(event.damage>0,label);
            if(name==='Skirmusk') assert.equal(target.signal,60);
          }
        }
        if(key==='Surge'){
          assert.equal(event.name,surge);
          assert.ok(event.damage>0,label);
          assert.equal(meter.charge,0);
          if(name==='Spirlock') assert.equal(target.signal,65);
          if(['Skirmusk','Orcaldera'].includes(name)) assert.equal(target.stages.defence,-1);
          if(name==='Pangavolt') assert.equal(player.stages.defence,1);
          if(name==='Aureign'){
            assert.deepEqual(after.map(x=>x.hp),[101,92,0]);
            const retry=await act(after,key,meter.charge);
            assert.equal(retry.event.performed,false);
            assert.deepEqual(retry.team.map(x=>x.hp),[101,92,0]);
          }
        }
      }
    }
  });

  await check('Sovereign Gale heals the active wild combatant and living reserves once through Guard',async()=>{
    // Restore the pre-migration team heal helper and service permissions in
    // this transaction only. The gifting schema omits the original wild RPCs.
    const fixture=await readFile(new URL('./wild-parity-database-fixture.sql',import.meta.url),'utf8');
    const heal=fixture.match(/CREATE OR REPLACE FUNCTION private\.scanborn_wild_squad_heal\([\s\S]*?\$function\$\s*;/);
    assert.ok(heal);
    const state={phase:'player_action',playerSpecies:'Aureign',activeSquadIndex:1,overload:{charge:100},
      playerSquad:[{hp:97,maxHP:101},{hp:71,maxHP:201},{hp:0,maxHP:150}],
      playerHP:71,playerMaxHP:201,playerGuard:false,playerSignal:33,playerStages:{speed:1},
      enemyHP:10,enemyMaxHP:20,enemyGuard:true,enemySurvivalUsed:false,enemySignal:19,enemyStages:{}};
    const encounter=randomUUID();
    await owner.query('begin');
    try{
      await owner.query(heal[0]);
      await owner.query('insert into private.wild_encounters(id,user_id,status,barcode) '+
        "select $1,id,'pending','test-wild' from auth.users order by id limit 1",[encounter]);
      const {user_id}=await first('select user_id from private.wild_encounters where id=$1',[encounter]);
      await owner.query("insert into private.wild_battle_sessions(encounter_id,rules_version,state,turn_number,status) values ($1,'138.10.1',$2,1,'active')",[encounter,state]);
      await owner.query(`
        grant usage on schema private to service_role;
        grant select,update on private.wild_encounters,private.wild_battle_sessions to service_role;
        grant execute on function private.scanborn_spend_wild_surge, private.scanborn_surge_move,
          private.scanborn_passive_survival, private.scanborn_overload_available,
          private.scanborn_wild_squad_heal to service_role;
        set local role service_role;`);
      const fire=async()=>(await first('select private.scanborn_spend_wild_surge($1,$2,1,20) as result',[user_id,encounter])).result;
      const result=await fire();
      assert.equal(result.allowed,true);
      assert.equal(result.damage,10);
      assert.equal(result.state.enemyHP,0);
      assert.equal(result.state.playerHP,92);
      assert.deepEqual(result.state.playerSquad.map(x=>x.hp),[101,92,0]);
      assert.equal(result.state.playerSignal,33);
      assert.equal(result.state.enemySignal,19);
      assert.deepEqual(result.state.playerStages,{speed:1});
      assert.equal(result.state.overload.charge,0);
      assert.equal((await fire()).allowed,false);
    }finally{await owner.query('rollback')}
  });
}
