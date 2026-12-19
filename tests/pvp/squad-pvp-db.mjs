import {createRequire} from 'node:module';
const require=createRequire(new URL('../gifting/package.json',import.meta.url));
const pg=require('pg');
if (!process.env.SCANBORN_DISPOSABLE_PG_URL || process.env.SCANBORN_DISPOSABLE_PG_URL.includes('supabase')) throw Error('A fresh disposable local PostgreSQL URL is required; never run on production.');
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const url=new URL(process.env.SCANBORN_DISPOSABLE_PG_URL);
if (!['localhost','127.0.0.1','[::1]'].includes(url.hostname)) throw Error('Only a disposable local database is supported.');
const c=new pg.Client({connectionString:url.href});await c.connect();
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
try {
 await c.query(read('./auth-fixture.sql'));
 await c.query("create schema seeker_arena; create table public.player_saves(user_id uuid primary key,payload jsonb); create table seeker_arena.players(uid uuid,alias text,unlimited_rating int,unlimited_played int);");
 await c.query(read('./legacy-arena-fixture.sql'));
 await c.query(read('../../supabase/migrations/20261219160000_squad_pvp.sql'));
 const users=['aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-4bbb-abbb-bbbbbbbbbbbb','cccccccc-cccc-4ccc-accc-cccccccccccc'];
 const ids=['m1','m2','m3']; const monsters=[{barcode:'m1',familyId:'electric',name:'Stormvex',level:15,rarity:'Rare'},{barcode:'m2',familyId:'fire',name:'Emberfang',level:90,rarity:'Epic'},{barcode:'m3',familyId:'water',name:'Tideclaw',level:59,rarity:'Common'}];
 for(const u of users){await c.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[u]);await c.query('insert into public.player_saves values($1,$2)',[u,{data:{monsterCollection:JSON.stringify(monsters),monsterDiscoveryExpansion:JSON.stringify({equipped:{m1:'e1'},claims:{e1:{kind:'equipment',gear:'core',tier:4}}})}}]);}
 const rpc=async(u,action,arg={})=>{await c.query('set role authenticated');await c.query("select set_config('request.jwt.claim.sub',$1,false)",[u]);try{return (await c.query('select public.seeker_squad_arena($1,$2) res',[action,arg])).rows[0].res}finally{await c.query('reset role')}};
 for (const mode of ['casual','competitive']) {
   let h=await rpc(users[0],'friend',{mode,team:ids}); assert.equal(h.match.phase,'waiting');assert.ok(h.match.code);assert.equal(h.match.team.length,3);assert.equal(h.match.level,mode==='casual'?50:15);
   await assert.rejects(rpc(users[1],'join',{mode:mode==='casual'?'competitive':'casual',team:ids,code:h.match.code}));
   let g=await rpc(users[1],'join',{mode,team:ids,code:h.match.code.toLowerCase()});assert.equal(g.match.phase,'active');
   h=await rpc(users[0],'read',{mode});assert.equal(h.match.enemyTeam.length,3);assert.equal(h.match.team[0].name,'Stormvex');
   let a=await rpc(users[0],'move',{mode,id:h.match.id,turn:1,move:'Switch:1'});assert.ok(a.match.locked);
   let b=await rpc(users[1],'move',{mode,id:g.match.id,turn:1,move:'Elemental Strike'});assert.equal(b.match.turn,2);assert.equal(b.match.locked,false);
   h=await rpc(users[0],'read',{mode});assert.equal(h.match.active,1);assert.equal(h.match.name,'Emberfang');
   let fin=await rpc(users[0],'exit',{mode,id:h.match.id,phase:'active'});assert.equal(fin.match.result,'Defeat');
   await rpc(users[0],'dismiss',{mode,id:h.match.id});await rpc(users[1],'dismiss',{mode,id:h.match.id});
   // Public queue cannot consume a friend invitation or mismatched mode.
   h=await rpc(users[0],'online',{mode,team:ids});g=await rpc(users[1],'online',{mode,team:ids});assert.equal(g.match.phase,'active');assert.equal(g.match.id,h.match.id);
   assert.equal(g.match.ranked,mode==='competitive');
   assert.equal(g.rating,1000);
   const ended=await rpc(users[0],'exit',{mode,id:h.match.id,phase:'active'});assert.equal(ended.rating,mode==='competitive'?984:1000);
   const retry=await rpc(users[0],'exit',{mode,id:h.match.id,phase:'active'});assert.equal(ended.rating,retry.rating);
   await rpc(users[0],'dismiss',{mode,id:h.match.id});await rpc(users[1],'dismiss',{mode,id:h.match.id});
   console.log(mode,'friend + public match, switching, concession, rating and replay PASS');
 }
 // Friend rooms must never be consumed by the public queue.
 let privateRoom=await rpc(users[0],'friend',{mode:'casual',team:['m1']});
 let publicRoom=await rpc(users[1],'online',{mode:'casual',team:['m1']});
 assert.notEqual(privateRoom.match.id,publicRoom.match.id);
 let publicJoin=await rpc(users[2],'online',{mode:'casual',team:['m1']});
 assert.equal(publicRoom.match.id,publicJoin.match.id);
 await rpc(users[1],'exit',{mode:'casual',id:publicRoom.match.id,phase:'active'});
 await rpc(users[1],'dismiss',{mode:'casual',id:publicRoom.match.id});
 await rpc(users[2],'dismiss',{mode:'casual',id:publicRoom.match.id});
 await rpc(users[0],'exit',{mode:'casual',id:privateRoom.match.id,phase:'waiting'});
 await rpc(users[0],'dismiss',{mode:'casual',id:privateRoom.match.id});
 // Play through a real battle; use high-level three-monster squad versus a lower-level opponent.
 let host=await rpc(users[0],'friend',{mode:'competitive',team:['m2','m3','m1']});
 let guest=await rpc(users[1],'join',{mode:'competitive',team:['m1'],code:host.match.code});
 let ended=false;
 for(let i=0;i<61;i++){
   host=await rpc(users[0],'read',{mode:'competitive'});
   if(host.match.phase==='done'){ended=true;break;}
   const turn=host.match.turn;
   await rpc(users[0],'move',{mode:'competitive',id:host.match.id,turn,move:'Quick Strike'});
   const duplicate=await rpc(users[0],'move',{mode:'competitive',id:host.match.id,turn,move:'Guard'});
   assert.equal(duplicate.match.locked,true);
   guest=await rpc(users[1],'move',{mode:'competitive',id:host.match.id,turn,move:'Elemental Strike'});
   if(guest.match.phase==='done'){ended=true;break;}
 }
 assert.equal(ended,true);
 assert.equal(guest.match.result,'Defeat');
 assert.ok(guest.match.team.some(m=>m.hp===0));
 await rpc(users[0],'dismiss',{mode:'competitive',id:host.match.id});
 await rpc(users[1],'dismiss',{mode:'competitive',id:host.match.id});
 console.log('queue isolation, full battle, knockout and duplicate action lock PASS');
 await assert.rejects(rpc(users[0],'friend',{mode:'casual',team:['m1','m1']}));
 await assert.rejects(rpc(users[0],'friend',{mode:'casual',team:['not-owned']}));
 await c.query('set role anon');await assert.rejects(c.query("select public.seeker_squad_arena('read','{}')"));await c.query('reset role');
 const snaps=await c.query("select seeker_arena.squad_build($1,$2,'casual') as casual,seeker_arena.squad_build($1,$2,'competitive') as competitive",[users[0],JSON.stringify(ids)]);
 assert.equal(snaps.rows[0].casual[0].gear,null);assert.equal(snaps.rows[0].competitive[0].gear.kind,'core');
 console.log('ownership, duplicate rejection, level, equipment and anonymous restrictions PASS');
} finally{await c.end()}
