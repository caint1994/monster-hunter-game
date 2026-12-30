// These checks use the gifting suite's disposable PostgreSQL cluster only.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

export async function checkFirstHunt({check,owner,ids,asUser,rpc,snapshot}) {
  const first=async (sql,args)=>(await owner.query(sql,args)).rows[0];
  const roll=(user,request=randomUUID())=>user?rpc(user,'scanborn_first_hunt',[request]):asUser(null,async c=>{
    await c.query("select set_config('request.jwt.claims','{}',true)");
    return (await c.query('select public.scanborn_first_hunt($1) m',[request])).rows[0].m;
  },'anon');
  const save=(user,monsters,version)=>asUser(user,c=>c.query('select public.write_player_save($1,45,$2)',
    [snapshot({monsterCollection:JSON.stringify(monsters)}),version]));
  const v2=(user,request=randomUUID())=>asUser(user,async c=>{
    if(!user)await c.query("select set_config('request.jwt.claims','{}',true)");
    return (await c.query('select public.scanborn_first_hunt_v2($1) m',[request])).rows[0].m;
  },user?'authenticated':'anon');
  const starter=({familyId,name,radiant,token,starterId})=>({
    barcode:starterId?'FIRST-HUNT-'+starterId:'FIRST-HUNT',familyId,name,rarity:'Common',level:1,xp:50,attack:18,defence:17,
    ...(radiant?{radiant:true}:{}),...(token?{radiantToken:token}:{})
  });
  const forbid={code:'42501'}, invalid={code:'23514'};

  await check('First Hunt has exactly one slot for each of the 67 scanner species and one Radiant outcome in 250',async()=>{
    const source=await readFile(new URL('../script.js',import.meta.url),'utf8');
    const roster=vm.runInNewContext(source.slice(source.indexOf('const families ='),source.indexOf('const rarityXP ='))+
      '\nordinaryFamilies.flatMap(f=>f.forms.map(m=>({familyId:f.id,name:savedMonster(m).name})))',{testMode:false});
    assert.equal(roster.length,67);
    assert.equal(new Set(roster.map(m=>m.name)).size,67);
    await owner.query('begin');
    try {
      // Substitute only the two sources of randomness, inside this transaction.
      // Leave the production rejection sampling, roll function and save path intact.
      for(const [fn,setting] of [['first_hunt_reserve(uuid,boolean)','test.species'],['roll_radiant()','test.form']]){
        const definition=(await first("select pg_get_functiondef(('private.'||$1)::regprocedure) body",[fn])).body;
        const fixed=definition.replace('substr(gen_random_uuid()::text,1,8)',"current_setting('"+setting+"')");
        assert.notEqual(fixed,definition);
        await owner.query(fixed);
      }
      await owner.query('set local role anon');
      // Force every slot in each form, then cover all 250 residues of the independent draw.
      const issued=new Set(), specimens=new Map();
      for(let i=0;i<67+250;i++){
        const slot=i%67, residue=i<67?0:i-67;
        await owner.query("select set_config('test.species',lpad(to_hex($1::int),8,'0'),true), set_config('test.form',lpad(to_hex($2::int),8,'0'),true)",[slot,residue]);
        const {token,starterId,...m}=(await first('select public.scanborn_first_hunt_v2($1) m',[randomUUID()])).m;
        assert.match(starterId,/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
        assert.ok(!issued.has(starterId));
        issued.add(starterId);
        assert.deepEqual(m,{...roster[slot],radiant:residue===0});
        assert.equal(Boolean(token),m.radiant);
        specimens.set(m.name+'|'+m.radiant,starter({...m,starterId}));
      }
      await owner.query('reset role');
      assert.equal(specimens.size,134);
      // The complete stored barcode, including its server UUID, must drive
      // exactly the same individual in offline and account battles.
      const fn=name=>{
        const index=source.indexOf('  function '+name+'(');
        assert.ok(index>=0,name);
        return source.slice(index,source.indexOf('\n  }',index)+4);
      };
      const game=vm.runInNewContext([
        source.slice(source.indexOf('const families ='),source.indexOf('const rarityXP =')),
        source.slice(source.indexOf('function monsterPersonality('),source.indexOf('function activePassive(')),
        source.slice(source.indexOf('const speciesBaseStats='),source.indexOf('function getSpeciesBaseStats(')),
        ...['getFamily','speciesIndex','getSpeciesBaseStats','individualPotential','trainingAllocation',
          'monsterStats','rewardHash','discoveryHash','geneticTrait','updateMonsterForm'].map(fn),
        '({monsterPersonality,monsterPassive,geneticTrait,monsterStats,updateMonsterForm})'
      ].join('\n'),{testMode:false});
      for(const m of specimens.values()){
        const {personality,card}=await first(`select private.scanborn_personality($1) personality,
          seeker_arena.squad_snapshot($2,'{}','competitive') card`,[m.barcode,m]);
        game.updateMonsterForm(m);
        assert.equal(personality[0],game.monsterPersonality(m).name,m.name);
        assert.equal(card.trait,game.geneticTrait(m),m.name);
        assert.equal(card.passive,game.monsterPassive(m).id,m.name);
        assert.deepEqual(card.stats,{...game.monsterStats(m,0)},m.name);
      }
    } finally {await owner.query('rollback');}
  });

  await check('First Hunt serializes retries by guest request or verified account and preserves existing saves',async()=>{
    const request=randomUUID();
    const [a,b]=await Promise.all([roll(null,request),roll(null,request)]);
    assert.deepEqual(a,b);
    for(const user of ['unverified','anonymous','banned','deleted'])await assert.rejects(roll(user),forbid);
    await assert.rejects(roll(null,null),{code:'22023'});
    await assert.rejects(roll('alice'),invalid);
    for(const user of ['alice',null])await assert.rejects(asUser(user,c=>c.query('select * from private.first_hunt_draws'),
      user?'authenticated':'anon'),forbid);
    await owner.query("update public.player_saves set payload=$1 where user_id=$2",
      [snapshot({monsterCollection:'[]',monsterHunterMissions:'{"lifetimeWins":1}'}),ids.alice]);
    await assert.rejects(roll('alice'),invalid);
    // An empty account may already have a save by the time the player reaches Lyra.
    await save('bob',[],7);
    const [x,y]=await Promise.all([roll('bob',request),roll('bob')]);
    assert.deepEqual(x,y);
    assert.equal(x.token,undefined);
    assert.equal((await first('select count(*)::int n from private.first_hunt_draws')).n,2);
    const m=starter(x);
    await assert.rejects(save('bob',[{...m,name:'Another species'}],8),invalid);
    await assert.rejects(save('bob',[m,m],8),invalid);
    await assert.rejects(save('bob',[{...m,rarity:'Rare'}],8),invalid);
    assert.deepEqual(await roll('bob'),x);
    await save('bob',[m],8);
    await assert.rejects(roll('bob'),invalid);
    await save('bob',[{...m,level:5,nickname:'My partner'}],9);
  });

  await check('Radiant starters bind once on a matching account save or guest import, with atomic rollback',async()=>{
    await owner.query('begin');
    try {
      const login=async user=>{
        await owner.query('reset role');
        await owner.query("select set_config('request.jwt.claim.sub',$1,true)",[ids[user]||'']);
        await owner.query(user?'set local role authenticated':'set local role anon');
      };
      const draw=async()=>starter((await first('select public.scanborn_first_hunt($1) m',[randomUUID()])).m);
      const write=(monsters,version)=>owner.query('select public.write_player_save($1,45,$2)',
        [snapshot({monsterCollection:JSON.stringify(monsters)}),version]);
      const reject=async(monsters,version,err=invalid)=>{
        await owner.query('savepoint reject');
        await assert.rejects(write(monsters,version),err);
        await owner.query('rollback to reject');
      };
      const checkBackup=async m=>assert.equal((await first('select public.scanborn_check_radiant_backup($1) ok',
        [JSON.stringify([m])])).ok,true);
      await owner.query('delete from public.player_saves where user_id=$1',[ids.bob]);
      await owner.query("create or replace function private.roll_radiant() returns boolean language sql set search_path='' as 'select true'");
      await login(null);
      const guest=await draw(), other=await draw();
      assert.ok(guest.radiantToken);
      await login('alice');
      await reject([guest],7); // progress cannot be overwritten to redeem a guest ticket
      await login('bob');
      await reject([{...guest,name:'Forged'}],0);
      await reject([{...guest,radiantToken:randomUUID()}],0);
      await reject([guest,{...guest,barcode:'forged-copy'}],0); // rollback after binding
      await write([{...guest,level:11}],0);
      await checkBackup(guest);
      await login('developer');
      await reject([guest],0);
      const direct=await draw();
      assert.equal(direct.radiant,true);
      assert.equal(direct.radiantToken,undefined);
      await reject([{...direct,familyId:'mythfire'}],0);
      await write([direct],0);
      await checkBackup(direct);
      await login('alice');
      await write([],7);
      await reject([guest],8);
      await write([other],8);
      await checkBackup(other);
      await owner.query('reset role');
      const origins=(await owner.query("select origin from private.radiant_entitlements where barcode='FIRST-HUNT' order by origin")).rows;
      assert.deepEqual(origins.map(x=>x.origin),['guest','guest','scan']);
    } finally {await owner.query('rollback');}
  });

  const validate=(user,m)=>owner.query(`select seeker_arena.founders_identity(
    $1,$2::jsonb,seeker_arena.squad_snapshot($2::jsonb,'{}','competitive'))`,[ids[user],m]);
  const current=async user=>JSON.parse((await first(
    "select payload#>>'{data,monsterCollection}' m from public.player_saves where user_id=$1",[ids[user]])).m);

  await check('First Hunt preserves old pending draws and backups, and v1 cannot downgrade a fresh v2 reservation',async()=>{
    const req=randomUUID(), old=await roll(null,req);
    assert.deepEqual(await v2(null,req),{...old,starterId:null});
    const prior=await roll('developer');
    assert.deepEqual(await v2('developer'),{...prior,starterId:null});
    const legacy=starter(prior);
    await save('developer',[legacy],0);
    await save('developer',[{...legacy,level:20}],1);
    await save('developer',[legacy],2);
    assert.deepEqual(await current('developer'),[legacy]);
    const beforeReceipts={...starter({name:'Tideclaw',familyId:'water'}),level:12};
    await save('alice',[beforeReceipts],7);
    assert.deepEqual(await current('alice'),[beforeReceipts]);
    const request=randomUUID(), [a,b]=await Promise.all([v2(null,request),v2(null,request)]);
    assert.deepEqual(a,b);
    assert.ok(a.starterId && a.starterId!==request);
    await assert.rejects(roll(null,request),invalid);
    assert.deepEqual(await v2(null,request),a);
    await assert.rejects(asUser('alice',c=>c.query('select private.first_hunt_reserve($1,true)',[request])),forbid);
  });

  await check('Individual First Hunt requires its own server identity and never accepts forged or duplicated traits',async()=>{
    for(const user of ['unverified','anonymous','banned','deleted'])await assert.rejects(v2(user),forbid);
    await assert.rejects(v2('alice'),invalid);
    await save('alice',[],7);
    const request=randomUUID();
    const [a,b]=await Promise.all([v2('alice',request),v2('alice')]);
    assert.deepEqual(a,b);
    assert.ok(a.starterId && a.starterId!==request);
    await assert.rejects(roll('alice'),invalid);
    const m=starter(a);
    for(const patch of [{barcode:'FIRST-HUNT'}, {barcode:'FIRST-HUNT-'+request}, {barcode:'FIRST-HUNT-malformed'},
      {name:'Unknown'}, {familyId:'mythwater'}, {rarity:'Rare'}, {geneticTrait:'Mutated'}, {onlineIdentity:{trait:'Fierce'}}]){
      await assert.rejects(save('alice',[{...m,...patch}],8),invalid);
    }
    for(const barcode of [m.barcode,'FIRST-HUNT','FIRST-HUNT-'+randomUUID()])
      await assert.rejects(save('alice',[m,{...m,barcode}],8),invalid);
    await assert.rejects(save('developer',[m],0),invalid);
    await save('alice',[m],8);
    assert.deepEqual(await current('alice'),[m]);
    await assert.rejects(v2('alice'),invalid);
    await validate('alice',m);
    await assert.rejects(validate('bob',m),{code:'22023'});
    await assert.rejects(validate('alice',{...m,rarity:'Legendary'}),{code:'22023'});
    await save('alice',[{...m,level:30,donated:true}],9);
    await assert.rejects(v2('alice'),invalid);
  });

  await check('Individual Standard and Radiant guest receipts bind once and require request, identity, form and guest token',async()=>{
    const write=(user,partners,request,version=0)=>asUser(user,c=>c.query('select public.write_player_save($1,45,$2)',
      [snapshot({monsterCollection:JSON.stringify(partners),monsterDiscoveryExpansion:JSON.stringify({firstHuntRequest:request})}),version]));
    const guests=[];
    for(const radiant of [false,true]){
      const request=randomUUID(),token=radiant?randomUUID():null;
      // Deterministic private fixture for each side of the draw and both name aliases.
      await owner.query(`insert into private.first_hunt_draws(guest_request,guest_token,family_id,species,radiant,individual)
        values ($1,$2,'light','Luminox',$3,true)`,[request,token,radiant]);
      const m=starter(await v2(null,request));
      assert.equal(m.radiantToken,token??undefined);
      await assert.rejects(write('alice',[m],request,7),invalid);
      await assert.rejects(write('developer',[m],randomUUID()),invalid);
      await assert.rejects(write('developer',[m],undefined),invalid);
      await assert.rejects(write('developer',[{...m,barcode:'FIRST-HUNT'}],request),invalid);
      await assert.rejects(write('developer',[{...m,radiant:!radiant}],request),invalid);
      await assert.rejects(write('developer',[{...m,radiantToken:randomUUID()}],request),invalid);
      await assert.rejects(write('developer',[{...m,geneticTrait:'Mutated'}],request),invalid);
      await assert.rejects(write('developer',[m,{...m,barcode:'other',radiant:true}],request),invalid);
      guests.push({request,m});
    }
    await save('alice',[],7);
    const standard=guests[0],radiant=guests[1];
    await write('alice',[{...standard.m,name:'Luminala',level:12}],standard.request,8);
    await assert.rejects(write('developer',[standard.m],standard.request),invalid);
    await save('alice',[standard.m],9);
    await validate('alice',standard.m);
    await save('bob',[],7);
    const attempts=await Promise.allSettled([write('developer',[radiant.m],radiant.request),
      write('bob',[radiant.m],radiant.request,8)]);
    assert.equal(attempts.filter(a=>a.status==='fulfilled').length,1);
    assert.equal(attempts.filter(a=>a.reason?.code==='23514').length,1);
    const winner=attempts[0].status==='fulfilled'?'developer':'bob';
    await validate(winner,radiant.m);
    assert.equal((await first('select count(*)::int n from private.radiant_entitlements where barcode=$1 and user_id=$2',
      [radiant.m.barcode,ids[winner]])).n,1);
  });

  await check('Individual starters keep their original UUID through Radiant Stones, Ascension and old backup restoration',async()=>{
    for(const user of ['alice','bob']){
      const radiant=user==='bob';
      await save(user,[],7);
      await owner.query(`insert into private.first_hunt_draws(user_id,family_id,species,radiant,individual)
        values ($1,'water','Tideclaw',$2,true)`,[ids[user],radiant]);
      const m={...starter(await v2(user)),level:20,masteryWins:10};
      if(!radiant)await assert.rejects(save(user,[{...m,radiant:true}],8),invalid);
      await save(user,[m],8);
      let revision=9;
      if(!radiant){
        await owner.query('insert into private.radiant_stones(user_id,purchase_unit) values ($1,$2)',[ids[user],randomUUID()]);
        assert.equal((await rpc(user,'scanborn_use_radiant_stone',[ids[user],m.barcode,revision++])).status,'converted');
      }
      await owner.query("insert into private.ascension_shards(user_id,request_id,kind,amount) values ($1,$2,'shard10',10)",
        [ids[user],randomUUID()]);
      assert.equal((await rpc(user,'scanborn_ascend',[ids[user],m.barcode,'Common',revision++,randomUUID(),'promote',null,null])).status,'promoted');
      await save(user,[m],revision);
      const [restored]=await current(user);
      assert.equal(restored.barcode,m.barcode);
      assert.equal(restored.radiant,true);
      assert.equal(restored.rarity,'Uncommon');
      assert.equal(restored.originalRarity,'Common');
      await validate(user,restored);
    }
  });
}
