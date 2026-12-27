import assert from 'node:assert/strict';

// Use a local database owner connection to exercise the private policy directly.
// No user IDs, saves, or actual rooms are created here.
export async function verifyPolicy(c) {
  for (const signature of [
    'seeker_arena.ai_profile(integer)',
    'seeker_arena.ai_squad(integer,integer)',
    'seeker_arena.ai_choice(seeker_arena.squad_rooms,integer,integer)'
  ]) {
    const {rows:[permissions]}=await c.query(`
      select has_function_privilege('anon',$1,'execute') as anon,
             has_function_privilege('authenticated',$1,'execute') as player`,[signature]);
    assert.deepEqual(permissions,{anon:false,player:false});
  }
  for (const call of ['ai_profile(0)','ai_profile(101)','ai_squad(null,1)','ai_squad(1,0)',
    'ai_squad(1,4)','ai_choice(null,1,0)','ai_choice(null,1,6)']) {
    await assert.rejects(c.query('select seeker_arena.'+call),{code:'22023'});
  }

  const {rows:roster}=await c.query(`
    with teams as materialized (
      select i, seeker_arena.ai_profile(i) as profile, seeker_arena.ai_squad(i,1) as solo,
             seeker_arena.ai_squad(i,2) as duo, seeker_arena.ai_squad(i,3) as full_team
        from generate_series(1,100) i
    )
    select *, seeker_arena.command_look(profile->'look') as approved,
           (select bool_and(private.scanborn_valid_move_loadout(m->>'species',50,m->'moves'))
              from jsonb_array_elements(full_team) m) as legal
    from teams order by i`);
  const distinct=fn=>new Set(roster.map(fn)).size;
  assert.equal(distinct(r=>r.profile.name),100);
  assert.equal(distinct(r=>JSON.stringify(r.profile.look)),100);
  assert.equal(distinct(r=>r.profile.style),5);
  assert.deepEqual(roster.slice(0,5).map(r=>r.profile.name),['Kairo','Elara','Nyx','Atlas','Orion']);
  // The catalogue has 52 species. The second rotation uses different moves and reserves.
  assert.equal(distinct(r=>r.solo[0].name),52);
  assert.equal(distinct(r=>[r.solo[0].name,...r.solo[0].moves].join()),100);
  assert.equal(distinct(r=>r.duo.map(m=>m.name).sort().join()),100);
  assert.equal(distinct(r=>r.full_team.map(m=>m.name).sort().join()),100);
  for (const {i,profile,approved,legal,solo,duo,full_team} of roster) {
    assert.equal(profile.id,i);
    assert.equal(profile.look.avatarV4.version,1);
    assert.equal(Object.keys(profile.look.avatarV4.choices).length,12);
    assert.deepEqual(profile.look,approved);
    assert.ok(legal);
    for (const [index,team] of [solo,duo,full_team].entries()) {
      assert.equal(team.length,index+1);
      assert.deepEqual(team.map(m=>m.name),profile.favourites.slice(0,index+1));
      assert.equal(new Set(team.map(m=>m.familyId)).size,team.length);
      assert.ok(team.filter(m=>m.rarity==='Mythical').length<=1);
      for (const m of team) {
        assert.equal(m.hp,m.maxHp);
        assert.equal(m.level,50);
        assert.equal(m.gear,null);
        assert.equal(m.gearTier,null);
        assert.equal(m.rarity==='Mythical',m.familyId.startsWith('myth'));
        assert.deepEqual(m.moves,full_team[0].moves);
      }
    }
  }

  const room=(i,changes={})=>({
    id:'0d57a66c-d4fa-48c2-969f-111111111111',mode:'casual',phase:'active',turn:1,
    ta:roster[0].full_team,tb:roster[i-1].full_team,ia:0,ib:0,field:{hazards:{}},
    oa:{charge:0,used:false},ob:{charge:0,used:false},items_b:{},...changes
  });
  const decide=async scenarios=>{
    const {rows}=await c.query(`
      with cases as (
        select ordinality, (v->>'i')::int i, (v->>'skill')::int skill,
               jsonb_populate_record(null::seeker_arena.squad_rooms,v->'room') d
        from jsonb_array_elements($1::jsonb) with ordinality s(v,ordinality)
      )
      select seeker_arena.ai_choice(d,i,skill) as choice,
             array(select a->>'id' from jsonb_array_elements(
               seeker_arena.pvp_actions((d).tb,(d).ib,(d).ta,(d).ia,(d).items_b,
                                        (d).ob,(d).mode,(d).turn,(d).field,'b')) a
               where (a->>'available')::boolean) as legal
      from cases order by ordinality`,[JSON.stringify(scenarios)]);
    rows.forEach(({choice,legal},idx)=>{
      const {i,skill}=scenarios[idx];
      assert.ok(legal.length ? legal.includes(choice) : choice===null,
        `AI ${i} difficulty ${skill} returned ${choice} from [${legal}]`);
    });
    return rows.map(r=>r.choice);
  };
  const opening=await decide(roster.flatMap(({i})=>[1,2,3,4,5].map(skill=>({i,skill,room:room(i)}))));
  assert.equal(new Set([0,1,2,3,4].map(tier=>opening.filter((_,j)=>j%5===tier).join())).size,5);
  for (const kind of ['Switch:','Signature','Field:trap:','Field:weather:','Plan:','physical']) {
    assert.ok(opening.some(k=>k.startsWith(kind)),`Expected ${kind} among opening actions`);
  }
  const hidden=await decide(roster.map(({i})=>({i,skill:5,room:room(i,{
    ma:'Signature',items_a:{potion:100},
    ta:room(i).ta.map(m=>({...m,moves:[],stats:{},signatureUsed:true,gear:'core',gearTier:4}))
  })})));
  assert.deepEqual(hidden,opening.filter((_,j)=>j%5===4),'Hidden choices or stats affected AI');

  const check=async (i,{self={},enemy={},...changes}={})=>{
    const state=room(i,changes);
    state.tb=structuredClone(state.tb);
    state.ta=structuredClone(state.ta);
    Object.assign(state.tb[0],self);
    Object.assign(state.ta[0],enemy);
    return (await decide([{i,skill:5,room:state}]))[0];
  };
  assert.match(await check(1,{self:{hp:0}}),/^Switch:/);
  assert.equal(await check(1,{self:{hp:0},tb:roster[0].solo}),null);
  assert.equal(await check(1,{enemy:{hp:0}}),null);
  assert.equal(await check(1,{enemy:{hp:1}}),'dash');
  assert.equal(await check(1),'Signature');
  assert.notEqual(await check(1,{self:{condition:{kind:'signal jam',remaining:1}}}),'Signature');
  assert.equal(await check(1,{self:{signal:0,signatureUsed:true}}),'Guard');
  const swap=opening.findIndex((k,j)=>j%5===4 && k.startsWith('Switch:'));
  assert.ok(swap>=0);
  assert.doesNotMatch(await check(1+Math.floor(swap/5),{self:{condition:{kind:'rooted',remaining:1}}}),/^Switch:/);

  const ob={charge:100,used:false};
  assert.equal(await check(1,{ob}),'Surge');
  assert.equal(await check(1,{ob,self:{signal:45}}),'Overload:amplify');
  assert.equal(await check(1,{ob,self:{hp:1}}),'Overload:heal');
  assert.equal(await check(1,{ob,self:{stages:{attack:-1}}}),'Overload:reboot');
  assert.equal(await check(2,{ob}),'Overload:firewall');
  assert.equal(await check(3,{ob}),'Overload:disrupt');
  assert.doesNotMatch(await check(1,{ob:{...ob,used:true}}),/^(Surge|Overload:)/);
  console.log('AI Seekers: 100 persistent profiles, 300 legal squads, 5 policy tiers, public-only information, switches and Scanner Overload PASS');
}
