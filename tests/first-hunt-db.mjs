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
  const starter=({familyId,name,radiant,token})=>({
    barcode:'FIRST-HUNT',familyId,name,rarity:'Common',level:1,xp:50,attack:18,defence:17,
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
      for(const [fn,setting] of [['scanborn_first_hunt(uuid)','test.species'],['roll_radiant()','test.form']]){
        const definition=(await first("select pg_get_functiondef(('private.'||$1)::regprocedure) body",[fn])).body;
        const fixed=definition.replace('substr(gen_random_uuid()::text,1,8)',"current_setting('"+setting+"')");
        assert.notEqual(fixed,definition);
        await owner.query(fixed);
      }
      await owner.query('set local role anon');
      // Force every slot in each form, then cover all 250 residues of the independent draw.
      for(let i=0;i<67+250;i++){
        const slot=i%67, residue=i<67?0:i-67;
        await owner.query("select set_config('test.species',lpad(to_hex($1::int),8,'0'),true), set_config('test.form',lpad(to_hex($2::int),8,'0'),true)",[slot,residue]);
        const {token,...m}=(await first('select public.scanborn_first_hunt($1) m',[randomUUID()])).m;
        assert.deepEqual(m,{...roster[slot],radiant:residue===0});
        assert.equal(Boolean(token),m.radiant);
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
}
