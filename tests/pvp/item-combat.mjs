import assert from 'node:assert/strict';

// Only the server has the original wild item procedure. Reproduce its stock
// checks and the relevant expressions in this disposable database. The squad
// actions, combat snapshots and gear functions come from the normal fixtures.
export async function installWildItemFixture(c){
  await c.query(`
    create function private.scanborn_execute_wild_item(p_user uuid,p_encounter uuid,p_expected_turn integer,p_item text)
    returns jsonb language plpgsql set search_path='' as $$
    declare
      s jsonb:=jsonb_build_object('playerShield',p_expected_turn=2);
      hp int:=60; mh int:=100; sig int:=20; gained int:=0;
    begin
      if (p_item='potion' and hp=mh) or (p_item='battery' and sig=100) then
        return jsonb_build_object('allowed',false,'reason','already_full');
      end if;
      if p_item='potion' then hp:=least(mh,hp+30);
      elsif p_item='battery' then gained:=least(35,100-sig);sig:=sig+gained;
      else s:=s||'{"playerGuard":true,"playerShield":true}'::jsonb;end if;
      return s||jsonb_build_object('allowed',true,'signal',sig);
    end; $$;
    revoke all on function private.scanborn_execute_wild_item(uuid,uuid,integer,text) from public;
    grant execute on function private.scanborn_execute_wild_item(uuid,uuid,integer,text) to service_role;
  `);
}

export async function verifyCombatItems(c) {
  const one=async(sql,args=[])=>(await c.query(sql,args)).rows[0];
  const modes=await one(`select
    private.scanborn_execute_wild_item(null,null,1,'battery') as battery,
    private.scanborn_execute_wild_item(null,null,1,'shield') as shield,
    private.scanborn_execute_wild_item(null,null,2,'shield') as duplicate,
    private.scanborn_advanced_signal('battery',0,50,null) as boost,
    private.scanborn_advanced_signal('battery',88,50,null) as capped,
    private.scanborn_advanced_signal('signal_jam',40,100,4) as jam,
    has_function_privilege('authenticated','private.scanborn_execute_wild_item(uuid,uuid,integer,text)','execute') as exposed,
    has_function_privilege('service_role','private.scanborn_execute_wild_item(uuid,uuid,integer,text)','execute') as trusted`);
  assert.equal(modes.battery.signal,75);
  assert.equal(modes.shield.playerShield,true);
  assert.deepEqual(modes.duplicate,{allowed:false,reason:'shield_already_active'});
  assert.equal(modes.boost.gained,55);
  assert.equal(modes.capped.gained,12);
  assert.equal(modes.jam.drained,53);
  assert.equal(modes.exposed,false);
  assert.equal(modes.trusted,true);

  const snapshot=async(name,familyId,gear,used=false)=>{
    const m={name,familyId,level:100,rarity:'Rare',barcode:'saved',geneticTrait:'Fierce'};
    const ex={equipped:{saved:'item'},claims:{item:{kind:'equipment',gear,tier:4,...(used?{used:true}:{})}}};
    return (await one("select seeker_arena.squad_snapshot($1,$2,'competitive') as m",[m,ex])).m;
  };
  const lead=await snapshot('Emberfang','fire','amplifier');
  assert.equal(lead.signal,40);
  assert.equal((await snapshot('Emberfang','fire','amplifier',true)).signal,20);
  for(const [gear,value] of [['amplifier',20],['scope',15],['orb',18]]){
    assert.equal((await one('select private.scanborn_gear_bonus($1,4) as bonus',[gear])).bonus,value);
  }
  const foe=await snapshot('Tideclaw','water','scope');
  const act=async(m,enemy,action)=>(await one(`select seeker_arena.pvp_act($1,0,$2,0,
    '{"battery":2,"shield":2}','{"charge":0}','{"charge":0}','competitive',1,$3) as result`,
    [JSON.stringify([m]),JSON.stringify([enemy]),action])).result;
  const boost=await act(lead,foe,'Item:battery');
  assert.equal(boost.team[0].signal,95);
  assert.equal(boost.items.battery,1);
  const capped=await act(boost.team[0],foe,'Item:battery');
  assert.equal(capped.team[0].signal,100);
  const full=await act(capped.team[0],foe,'Item:battery');
  assert.equal(full.event.performed,false);
  assert.equal(full.items.battery,2);
  const shielded=await act(foe,lead,'Item:shield');
  const protectedFoe=shielded.team[0];
  assert.equal(protectedFoe.shield,true);
  assert.equal(shielded.items.shield,1);
  const repeated=await act(protectedFoe,lead,'Item:shield');
  assert.equal(repeated.event.performed,false);
  assert.equal(repeated.items.shield,2);
  // Both these actions have deterministic damage. Magnetic Break pierces Guard.
  const metal=await snapshot('Ferravex','metal','scope');
  for(const [m,move,factor] of [[lead,'Role',.25],[metal,'Signature',.55]]){
    const raw=await act(m,foe,move);
    const reduced=await act(m,protectedFoe,move);
    assert.ok(raw.event.damage>0 && raw.event.damage<foe.hp);
    assert.equal(reduced.event.damage,Math.ceil(raw.event.damage*factor));
    assert.equal(reduced.enemy[0].shield,false);
  }
  console.log('Combat item caps, shield piercing, spending, permissions and saved gear PASS');
}
