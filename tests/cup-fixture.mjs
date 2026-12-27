// An isolated PostgreSQL 17.6 cluster, synthetic saves and a controllable
// server clock. No external database, real accounts, project URLs or keys.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {createRequire} from 'node:module';
import {createServer} from 'node:net';
import {mkdtemp,readFile,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {installWildItemFixture} from './pvp/item-combat.mjs';

const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {default:Postgres}=await import(pathToFileURL(require.resolve('embedded-postgres')));
const {Client}=require('pg');

export const rpc='select public.scanborn_club_cup($1,$2,$3,$4) result';
export const collection=[
  {barcode:'ember',familyId:'fire',name:'Emberfang',rarity:'Common',level:80},
  {barcode:'tide',familyId:'water',name:'Tideclaw',rarity:'Uncommon',level:28},
  {barcode:'moss',familyId:'nature',name:'Mossback',rarity:'Common',level:12},
  {barcode:'frost',familyId:'ice',name:'Frosthorn',rarity:'Rare',level:42},
  {barcode:'prism',familyId:'light',name:'Prismwing',rarity:'Epic',level:73},
  {barcode:'lava',familyId:'mythfire',name:'Lavathan',rarity:'Mythical',level:90}
];

export async function withCup(run){
  const server=createServer();
  await new Promise((resolve,reject)=>server.once('error',reject).listen(0,'127.0.0.1',resolve));
  const port=server.address().port;
  await new Promise(resolve=>server.close(resolve));
  const folder=await mkdtemp(join(tmpdir(),'scanborn-cup-'));
  const config={host:'127.0.0.1',port,user:'postgres',password:randomUUID(),database:'postgres'};
  const pg=new Postgres({
    databaseDir:join(folder,'data'),port,user:config.user,password:config.password,persistent:false,
    postgresFlags:['-h',config.host,'-c','unix_socket_directories='],onLog(){},onError(){}
  });
  const db=new Client(config);
  const sql=(statement,args)=>db.query(statement,args);
  const install=async path=>sql(await readFile(new URL(path+'.sql',import.meta.url),'utf8'));
  const migrate=async (...names)=>{for(const name of names)await install('../supabase/migrations/'+name)};
  const patch=name=>install('../supabase/patches/'+name);
  let now='2026-12-28T10:00:00Z';
  const at=time=>{now=new Date(time).toISOString()};
  const accounts=async count=>{
    const ids=Array.from({length:count},()=>randomUUID());
    await sql("insert into auth.users(id,email,email_confirmed_at) select id,id::text||'@scanborn.invalid',now() from unnest($1::uuid[]) id",[ids]);
    return ids;
  };
  const save=(user,monsters=collection,extra={})=>sql(`
    insert into public.player_saves(user_id,payload,schema_version) values($1,$2,45)
    on conflict(user_id) do update set payload=excluded.payload,revision=player_saves.revision+1`,
    [user,{format:'monster-hunter',version:45,data:{
      monsterCollection:JSON.stringify(monsters),
      monsterInventory:JSON.stringify({battery:2,shield:1,potion:3}),
      monsterDiscoveryExpansion:JSON.stringify({profile:{name:'not-for-sharing'},...extra})
    }}]);
  try{
    await pg.initialise();
    await pg.start();
    await db.connect();
    await install('pvp/auth-fixture');
    await migrate('20261209222500_player_saves','20261210095304_weekly_community_hunts',
      '20261210103128_hunter_clubs','20261210105808_club_boss_hunts','20261210111920_club_boss_badges',
      '20261210114207_club_activity_feed','20261210125258_daily_barcode_scans','20261210171000_club_invite_rewards',
      '20261210221541_complete_developer_gifting','20261217144500_gift_exact_species');
    await install('arena/legacy-schema');
    await migrate('20261211081135_dual_arena','20261213001800_balanced_counters','20261213010500_species_stats',
      '20261214010511_phase10_equipment_snapshot_parity','20261214011410_phase10_defensive_equipment_tuning');
    await install('pvp/combat-rules-fixture');
    await migrate('20261219160000_squad_pvp','20261219163000_squad_pvp_combat',
      '20261219174500_squad_pvp_event_history');
    // Same minimal pre-migration wild encounter schema used in the gifting suite.
    await sql(`create table private.wild_encounters(id uuid primary key,user_id uuid references auth.users(id),status text,barcode text);
      create table private.wild_battle_sessions(encounter_id uuid primary key references private.wild_encounters(id),
        rules_version text,state jsonb,turn_number integer,status text,updated_at timestamptz)`);
    await migrate('20261220230000_wild_battle_interface_parity');
    await install('pvp/wild-overload-fixture');
    await migrate('20261221225000_rechargeable_scanner','20261222082300_opponent_seeker_appearance');
    await patch('player_safety');
    await patch('scanner_randomisation');
    await migrate('20261227122055_radiant_forms','20261227122102_radiant_stones','20261227140000_krakenor_stone',
      '20261227152000_seeker_tokens','20261227174126_seeker_shop_expansion','20261227195101_legendary_ascension');
    await installWildItemFixture(db);
    await migrate('20261227174500_seeker_club_hub','20261227200000_seeker_club_hq',
      '20261227200518_seeker_club_progress','20261227210001_item_combat',
      '20261227220501_ai_seekers','20261227220502_ai_matchmaking','20261227220000_seeker_club_raids',
      '20261227223501_founders_squads','20261227223502_founders_season');

    const [a,b]=await accounts(2);
    const as=async (user,query,args=[],role='authenticated')=>{
      const c=new Client(config);
      await c.connect();
      try{
        assert.ok(['authenticated','anon','service_role'].includes(role));
        await c.query('set role '+role);
        await c.query("select set_config('TimeZone',$1,false)",[user===a?'Pacific/Kiritimati':'Pacific/Honolulu']);
        await c.query("select set_config('request.jwt.claim.sub',$1,false),set_config('fixture.cup_now',$2,false)",[user||'',now]);
        return (await c.query(query,args)).rows[0]?.result;
      }finally{await c.end()}
    };
    const club=(user,action,value=null,alias=null)=>as(user,'select public.hunter_club($1,$2,$3) result',[action,value,alias]);
    const hub=(user,action='read',payload={})=>as(user,'select public.scanborn_club_hub($1,$2,$3) result',[user,action,payload]);
    const {inviteCode}=await club(a,'create','Starfall Seekers','Vale');
    await club(b,'join',inviteCode,'Sora');
    await save(a);
    await save(b);
    const room=(await hub(a)).club.id;
    await migrate('20261227233001_club_cup_combat','20261227233002_club_tournaments');
    await sql(`create or replace function hunter_clubs.cup_now() returns timestamptz
      language sql stable set search_path='' as $$
        select current_setting('fixture.cup_now')::timestamptz
      $$`);
    const cup=(user,action='read',payload={},clubId=room)=>as(user,rpc,[user,clubId,action,payload]);
    return await run({a,b,room,club,hub,as,sql,cup,at,save,accounts,inviteCode,patch});
  }finally{
    try{await db.end()}finally{try{await pg.stop()}finally{await rm(folder,{recursive:true,force:true})}}
  }
}
