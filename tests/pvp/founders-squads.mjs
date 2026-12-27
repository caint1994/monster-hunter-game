import assert from 'node:assert/strict';

// This file runs only in the disposable squad PostgreSQL database. All
// synthetic saves and legacy receipt fixtures are rolled back at the end.
export async function verifyFoundersSquads(c){
 const uid='ef60182f-0908-4c37-8641-f947eb818487';
 const squad=[
  {barcode:'m1',familyId:'electric',name:'Stormvex',level:15,rarity:'Rare'},
  {barcode:'m2',familyId:'fire',name:'Emberfang',level:90,rarity:'Epic'},
  {barcode:'m3',familyId:'water',name:'Tideclaw',level:59,rarity:'Common'}
 ];
 const stock={potion:3,battery:2,shield:1};
 const ex={equipped:{m1:'e1'},claims:{e1:{kind:'equipment',gear:'core',tier:4}}};
 const original={squad,stock,ex};
 const save=({squad,stock,ex})=>c.query('update public.player_saves set payload=$2 where user_id=$1',
  [uid,{data:{monsterCollection:JSON.stringify(squad),monsterInventory:JSON.stringify(stock),monsterDiscoveryExpansion:JSON.stringify(ex)}}]);
 const build=async(state,ids=state.squad.map(x=>x.barcode))=>{
  await save(state);
  const {rows:[s]}=await c.query(`select seeker_arena.pvp_formation(seeker_arena.squad_build($1,$2,'competitive')) team,
     seeker_arena.pvp_item_stock($1,'competitive') items`,[uid,JSON.stringify(ids)]);
  return [uid,JSON.stringify(ids),JSON.stringify(s.team),s.items];
 };
 const validate=args=>c.query('select seeker_arena.founders_validate($1,$2,$3,$4)',args);
 const rejected=async(edit,regex)=>{
  const state=structuredClone(original);
  edit(state);
  await c.query('savepoint bad_build');
  try{await assert.rejects(async()=>validate(await build(state,['m1','m2','m3'])),regex);}
  finally{await c.query('rollback to bad_build');}
 };
 await c.query('begin');
 try{
  for(const sig of ['founders_identity(uuid,jsonb,jsonb)','founders_validate(uuid,jsonb,jsonb,jsonb)',
    'founders_squad(integer,jsonb,integer)','founders_choice(seeker_arena.squad_rooms,integer,integer)']){
   const test=(await c.query(`select bool_or(has_function_privilege(role_name,$1,'execute')) accessible
    from unnest(array['anon','authenticated','service_role']) role_name`,['seeker_arena.'+sig])).rows[0];
   assert.equal(test.accessible,false);
  }
  await c.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[uid]);
  await c.query("insert into public.player_saves(user_id,payload) values($1,'{}')",[uid]);
  const baseline=await build(original);
  await validate(baseline);
  for(const [edit,message] of [
   [x=>x.squad.push(x.squad[0]),/Invalid ranked monster/],
   [x=>x.squad[0].level=101,/Invalid ranked monster/],
   [x=>x.squad[0].rarity='Mythical',/not eligible/],
   [x=>x.squad[0].geneticTrait='Mutated',/trait/],
   [x=>x.squad[0].masteryWins=-1,/Invalid ranked monster/],
   [x=>x.squad[1].statTraining={speed:11},/training/],
   [x=>x.squad[1].statTraining={hp:-1},/training/],
   [x=>x.squad[1].statTraining={hp:10,attack:10,speed:10,defence:1},/training/],
   [x=>x.ex.moves={m1:['physical','dash','energy','breaker']},/four legal moves/],
   [x=>x.ex.equipped.m2='e1',/equipment/],
   [x=>x.ex.claims.e1.used=true,/equipment/],
   [x=>x.ex.claims.e1.tier=8,/equipment/],
   [x=>x.stock.battery=10000,/battle items/],
   [x=>x.stock.potion='77',/battle items/],
   [x=>x.stock.shield=-1,/battle items/]
  ])await rejected(edit,message);
  for(const invalid of [
   [uid,baseline[1],baseline[2],{...stock,battery:4}],
   [uid,baseline[1],JSON.stringify(JSON.parse(baseline[2]).map(x=>({...x,hp:99999}))),stock]
  ]){
   await save(original);
   await c.query('savepoint stale');
   await assert.rejects(validate(invalid),/Ranked squad/);
   await c.query('rollback to stale');
  }
  // Match the reward algorithm used in the original scan registry. The
  // pre-versioned FNV function is absent from the lightweight PvP fixture.
  await c.query(`create function private.scanborn_wild_fnv(p_code text) returns bigint language plpgsql immutable as $$
    declare h bigint:=2166136261;
    begin
      for i in 1..length(p_code) loop h:=((h # ascii(substr(p_code,i,1)))*16777619)%4294967296; end loop;
      return h;
    end $$`);
  const scan={squad:[{barcode:'0299770000543',name:'Emberfang',familyId:'fire',rarity:'Uncommon',level:9}],stock:{},ex:{}};
  await validate(await build(scan));
  scan.squad[0].rarity='Legendary';
  await c.query('savepoint bad_roll');
  await assert.rejects(validate(await build(scan)),/Scan identity mismatch/);
  await c.query('rollback to bad_roll');
  const trained=structuredClone(original);
  trained.squad[0].statTraining={attack:10,hp:8,speed:10,defence:2};
  trained.squad[1].level=100;trained.squad[2].level=1;
  const good=await build(trained);
  await validate(good);
  const {rows:teams}=await c.query(`select i,seeker_arena.founders_squad(i,$1,1+i%5) squad
    from generate_series(1,100) i`,[good[2]]);
  assert.equal(new Set(teams.map(t=>t.squad.map(m=>m.name).join())).size,100);
  for(const t of teams){
   assert.deepEqual(t.squad.map(m=>m.level),[15,100,1]);
   assert.ok(t.squad.every(m=>m.hp===m.maxHp&&m.barcode.startsWith('AI-SEEKER-')));
   assert.equal(t.squad[0].gearTier,4);
   assert.equal(t.squad[1].gear,null);
   assert.equal(Object.values(t.squad[0].statTraining).reduce((n,v)=>n+v,0),30);
   assert.deepEqual(t.squad[2].moves,['physical','slam','energy','breaker']);
  }
  const room={id:'9c030fec-b475-4b5b-ba59-8153087ef47a',ta:JSON.parse(good[2]),tb:teams[0].squad,
    ia:0,ib:0,turn:1,oa:{used:false,charge:0},ob:{used:false,charge:0},items_b:stock,field:{hazards:{}},mode:'competitive'};
  const decide=async(overrides,own={},opponent={})=>{
   const d=structuredClone({...room,...overrides});
   Object.assign(d.ta[0],opponent);Object.assign(d.tb[0],own);
   const {rows:[r]}=await c.query(`with state as (
      select jsonb_populate_record(null::seeker_arena.squad_rooms,$1) d)
    select seeker_arena.founders_choice(d,1,5) chosen,array(select a->>'id' from
      jsonb_array_elements(seeker_arena.pvp_actions((d).tb,0,(d).ta,0,(d).items_b,(d).ob,'competitive',(d).turn,(d).field,'b')) a
      where (a->>'available')::boolean) legal from state`,[d]);
   assert.ok(r.legal.includes(r.chosen));
   return r.chosen;
  };
  assert.equal(await decide({},{hp:4}),'Item:potion');
  assert.equal(await decide({},{signal:0}),'Item:battery');
  assert.equal(await decide({},{},{signal:100}),'Item:shield');
  assert.equal(await decide({ma:'physical',items_a:{potion:100}},{hp:4},{gear:'lens',stats:{}}),'Item:potion');
  assert.doesNotMatch(await decide({items_b:{}},{hp:4}),/^Item:/);
  assert.doesNotMatch(await decide({turn:2},{hp:4}),/^Item:/);
  assert.match(await decide({},{hp:0}),/^Switch:/);
  assert.match(await decide({ob:{charge:100,used:false}},{hp:4}),/^Overload:/);
  console.log('Founders admission, private helpers, 100 AI builds, inventory and scanner decisions PASS');
 }finally{await c.query('rollback');}
}
