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
 await c.query(read('./combat-rules-fixture.sql'));
 await c.query(read('../../supabase/migrations/20261219160000_squad_pvp.sql'));
 assert.equal((await c.query("select has_function_privilege('authenticated','public.seeker_squad_arena(text,jsonb)','EXECUTE') allowed")).rows[0].allowed,false);
 await c.query(read('../../supabase/migrations/20261219163000_squad_pvp_combat.sql'));
 await c.query(read('../../supabase/migrations/20261219174500_squad_pvp_event_history.sql'));
 await c.query(read('../../supabase/migrations/20261222082300_opponent_seeker_appearance.sql'));
 const {installWildItemFixture,verifyCombatItems}=await import('./item-combat.mjs');
 await installWildItemFixture(c);
 await c.query(read('../../supabase/migrations/20261227210001_item_combat.sql'));
 await verifyCombatItems(c);
 await c.query(read('../../supabase/migrations/20261227220501_ai_seekers.sql'));
 await c.query(read('../../supabase/migrations/20261227220502_ai_matchmaking.sql'));
 const {verifyPolicy}=await import('./ai-policy.mjs');
 await verifyPolicy(c);
 const nameSafety=process.env.SCANBORN_TEST_NAME_SAFETY==='1';
 if(nameSafety){
  // Test the real squad implementation with the complete name-safety patch.
  // Other two name-bearing RPCs have representative fixtures in this job;
  // the reporting RPC and squad combat are the actual migration versions.
  await c.query(read('./name-safety-install-fixture.sql'));
  await c.query(read('../../supabase/patches/player_safety.sql'));
  await c.query(read('../../supabase/patches/shared_name_safety.sql'));
 }
 const lookA={avatarV4:{version:1,choices:{sex:1,hair:4,hairColor:2,skinColor:3,eyeColor:5,jacket:2,trousers:5,boots:0,headgear:'cap',neck:'scarf',gloves:'fingerless',waist:'pouch'}}};
 const lookB={appearance:{style:'side braid',hair:'#171923',outfitStyle:'trail vest',accessory:'headband'}};
 const profiles=[{name:'Host',...lookA,avatarV4:{...lookA.avatarV4,choices:{...lookA.avatarV4.choices,secret:'private-value',wrist:'scanner'}}},
   {name:nameSafety?'synthetic@example.invalid':'Guest',appearance:{...lookB.appearance,boots:'private-value'},secret:'private-value'},{}];
 const filtered=(await c.query("select seeker_arena.command_look($1::jsonb) as look",[{avatarV4:{version:1,choices:{sex:2,hair:8,boots:'3',headgear:['cap'],neck:'private-value'}}}])).rows[0].look;
 assert.deepEqual(filtered,{avatarV4:{version:1,choices:{}}});
 const users=['aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa','bbbbbbbb-bbbb-4bbb-abbb-bbbbbbbbbbbb','cccccccc-cccc-4ccc-accc-cccccccccccc'];
 const ids=['m1','m2','m3']; const monsters=[{barcode:'m1',familyId:'electric',name:'Stormvex',level:15,rarity:'Rare'},{barcode:'m2',familyId:'fire',name:'Emberfang',level:90,rarity:'Epic'},{barcode:'m3',familyId:'water',name:'Tideclaw',level:59,rarity:'Common'}];
 for(const u of users){await c.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[u]);await c.query('insert into public.player_saves values($1,$2)',[u,{data:{monsterCollection:JSON.stringify(monsters),monsterInventory:JSON.stringify({potion:3,battery:2,shield:1}),monsterDiscoveryExpansion:JSON.stringify({profile:profiles[users.indexOf(u)],equipped:{m1:'e1'},claims:{e1:{kind:'equipment',gear:'core',tier:4}}})}}]);}
 const rpc=async(u,action,arg={})=>{await c.query('set role authenticated');await c.query("select set_config('request.jwt.claim.sub',$1,false)",[u]);try{return (await c.query('select public.seeker_squad_arena($1,$2) res',[action,arg])).rows[0].res}finally{await c.query('reset role')}};
 const {verifyQueue}=await import('./ai-queue.mjs');
 await verifyQueue(c,rpc,users,ids);
 // The deployed beta defaults to unranked. A real public Competitive match
 // cannot award rating even if the client includes a forged ranked flag.
 let betaHost=await rpc(users[0],'online',{mode:'competitive',team:ids,ranked:true});
 let betaGuest=await rpc(users[1],'online',{mode:'competitive',team:ids,ranked:true});
 assert.equal(betaHost.rankingEnabled,false);assert.equal(betaGuest.match.ranked,false);
 assert.equal(betaGuest.rating,null);assert.deepEqual(betaGuest.leaders,[]);
 let betaDone=await rpc(users[0],'exit',{mode:'competitive',id:betaHost.match.id,phase:'active'});
 assert.equal(betaDone.match.result,'Defeat');assert.equal(betaDone.rating,null);
 assert.equal((await c.query('select sum(played)::int played from seeker_arena.squad_players')).rows[0].played,0);
 await rpc(users[0],'dismiss',{mode:'competitive',id:betaHost.match.id});await rpc(users[1],'dismiss',{mode:'competitive',id:betaHost.match.id});
 await c.query('set role authenticated');try{await assert.rejects(c.query('update seeker_arena.squad_ranked_rollout set enabled=true'));}finally{await c.query('reset role');}
 console.log('Beta Competitive is playable with rating, leaderboard and rating writes disabled PASS');
 // Exercise future Elo behavior solely inside this disposable test database.
 await c.query('update seeker_arena.squad_ranked_rollout set enabled=true');
 for (const mode of ['casual','competitive']) {
   let h=await rpc(users[0],'friend',{mode,team:ids,opponentLook:lookB});assert.equal(h.match.opponentLook,null); assert.equal(h.match.phase,'waiting');assert.ok(h.match.code);assert.equal(h.match.team.length,3);assert.equal(h.match.level,mode==='casual'?50:15);
   await assert.rejects(rpc(users[1],'join',{mode:mode==='casual'?'competitive':'casual',team:ids,code:h.match.code}));
   let g=await rpc(users[1],'join',{mode,team:ids,code:h.match.code.toLowerCase()});assert.equal(g.match.phase,'active');
   h=await rpc(users[0],'read',{mode});
   if(nameSafety){
    assert.equal(h.match.opponent,'Seeker');assert.equal(g.match.opponent,'Host');
    const stored=(await c.query("select payload from public.player_saves where user_id=$1",[users[1]])).rows[0].payload;
    assert.equal(JSON.parse(stored.data.monsterDiscoveryExpansion).profile.name,'synthetic@example.invalid');
   }
   assert.equal(h.match.enemyTeam.length,3);assert.equal(h.match.team[0].name,'Stormvex');
   assert.deepEqual(g.match.opponentLook,lookA);
   assert.deepEqual(h.match.opponentLook,lookB);
   assert.ok(!JSON.stringify([h,g]).includes('private-value'));
   assert.ok(h.match.actions.some(a=>a.id==='physical'&&a.available));
   assert.ok(h.match.signal>=0);
   if(mode==='casual'){
     assert.ok(h.match.team.every(m=>m.level===50));
     assert.ok(!h.match.actions.some(a=>a.group==='items'));
     await assert.rejects(rpc(users[0],'move',{mode,id:h.match.id,turn:1,move:'Item:battery'}));
   }else{
     assert.equal(h.match.actions.find(a=>a.id==='Item:battery').count,2);
   }
   let a=await rpc(users[0],'move',{mode,id:h.match.id,turn:1,move:'Switch:1'});assert.ok(a.match.locked);
   let b=await rpc(users[1],'move',{mode,id:g.match.id,turn:1,move:'physical'});assert.equal(b.match.turn,2);assert.equal(b.match.locked,false);
   h=await rpc(users[0],'read',{mode});assert.equal(h.match.active,1);assert.equal(h.match.name,'Emberfang');
   assert.ok(h.match.events.length>=1);
   if(mode==='competitive'){
     const turn=h.match.turn;
     await rpc(users[0],'move',{mode,id:h.match.id,turn,move:'Item:battery'});
     await rpc(users[0],'move',{mode,id:h.match.id,turn,move:'Item:battery'});
     await rpc(users[1],'move',{mode,id:h.match.id,turn,move:'physical'});
     h=await rpc(users[0],'read',{mode});
     assert.equal(h.match.actions.find(a=>a.id==='Item:battery').count,1);
     const saved=(await c.query('select payload from public.player_saves where user_id=$1',[users[0]])).rows[0].payload;
     assert.equal(JSON.parse(saved.data.monsterInventory).battery,2);
   }
   let fin=await rpc(users[0],'exit',{mode,id:h.match.id,phase:'active'});assert.equal(fin.match.result,'Defeat');
   await rpc(users[0],'dismiss',{mode,id:h.match.id});await rpc(users[1],'dismiss',{mode,id:h.match.id});
   // Public queue cannot consume a friend invitation or mismatched mode.
   h=await rpc(users[0],'online',{mode,team:ids});g=await rpc(users[1],'online',{mode,team:ids});assert.equal(g.match.phase,'active');assert.equal(g.match.id,h.match.id);
   assert.deepEqual(g.match.opponentLook,lookA);
   assert.deepEqual((await rpc(users[0],'read',{mode})).match.opponentLook,lookB);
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
   await rpc(users[0],'move',{mode:'competitive',id:host.match.id,turn,move:'physical'});
   const duplicate=await rpc(users[0],'move',{mode:'competitive',id:host.match.id,turn,move:'Guard'});
   assert.equal(duplicate.match.locked,true);
   guest=await rpc(users[1],'move',{mode:'competitive',id:host.match.id,turn,move:'physical'});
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
 assert.equal(snaps.rows[0].casual[0].gear,null);assert.equal(snaps.rows[0].competitive[0].gear,'core');
 console.log('ownership, duplicate rejection, level, equipment and anonymous restrictions PASS');
 // Field parity and forced replacements: use real RPC turns with controlled
 // synthetic HP/charge state to make the KO and one-use boost deterministic.
 let f=await rpc(users[0],'friend',{mode:'competitive',team:['m2','m3']});
 let g=await rpc(users[1],'join',{mode:'competitive',team:['m1','m3'],code:f.match.code});
 const room=f.match.id;f=await rpc(users[0],'read',{mode:'competitive'});
 // Another verified account cannot read, submit to, or concede this room.
 const spy=await rpc(users[2],'read',{mode:'competitive',id:room});
 assert.equal(spy.match,null);
 const forged=await rpc(users[2],'move',{mode:'competitive',id:room,turn:1,move:'physical'});
 assert.equal(forged.match,null);
 await c.query('set role authenticated');
 try{await assert.rejects(c.query("select * from seeker_arena.squad_rooms"));await assert.rejects(c.query("select * from seeker_arena.squad_players"));}finally{await c.query('reset role');}
 
 assert.ok(f.match.actions.some(a=>a.id==='Field:weather:heat'&&a.available));
 assert.ok(!f.match.actions.some(a=>a.id==='Field:weather:rain'));
 await assert.rejects(rpc(users[0],'move',{mode:'competitive',id:room,turn:1,move:'Field:weather:rain'}));
 await rpc(users[0],'move',{mode:'competitive',id:room,turn:1,move:'Field:weather:heat'});
 g=await rpc(users[1],'move',{mode:'competitive',id:room,turn:1,move:'Field:trap:mine'});
 assert.equal(g.match.field.weather.key,'heat');assert.equal(g.match.field.hazards.a,'mine');
 assert.ok(g.match.events.every(e=>e.seq&&e.frame.a.name&&e.frame.b.name));
 assert.ok(!JSON.stringify(g.match).includes('"barcode"'));
 f=await rpc(users[0],'read',{mode:'competitive'});
 await rpc(users[0],'move',{mode:'competitive',id:room,turn:2,move:'Switch:1'});
 g=await rpc(users[1],'move',{mode:'competitive',id:room,turn:2,move:'Guard'});
 f=await rpc(users[0],'read',{mode:'competitive'});
 assert.equal(f.match.active,1);assert.equal(f.match.signal,0);assert.equal(f.match.field.hazards.a,undefined);
 assert.equal(f.match.field.weather.until,5);
 await c.query("update seeker_arena.squad_rooms set oa=jsonb_set(oa,'{charge}','100'),tb=jsonb_set(tb,'{0,hp}','1') where id=$1",[room]);
 f=await rpc(users[0],'read',{mode:'competitive'});
 const turn=f.match.turn;
 let boosted=await rpc(users[0],'boost',{mode:'competitive',id:room,turn,move:'Overload:amplify'});
 assert.equal(boosted.match.turn,turn);assert.equal(boosted.match.overload.used,true);assert.equal(boosted.match.overload.amplify,true);
 const seq=boosted.match.eventSeq;
 boosted=await rpc(users[0],'boost',{mode:'competitive',id:room,turn,move:'Overload:amplify'});
 assert.equal(boosted.match.eventSeq,seq);
 await rpc(users[0],'move',{mode:'competitive',id:room,turn,move:'physical'});
 g=await rpc(users[1],'move',{mode:'competitive',id:room,turn,move:'Guard'});
 assert.equal(g.match.replacement,true);assert.equal(g.match.active,0);assert.equal(g.match.hp,0);
 assert.ok(g.match.actions.every(a=>a.replacement));
 f=await rpc(users[0],'read',{mode:'competitive'});assert.equal(f.match.enemyReplacement,true);assert.equal(f.match.actions.length,0);
 await assert.rejects(rpc(users[0],'move',{mode:'competitive',id:room,turn:turn+1,move:'physical'}));
 let replaced=await rpc(users[1],'replace',{mode:'competitive',id:room,turn:turn+1,move:'Switch:1'});
 assert.equal(replaced.match.active,1);assert.equal(replaced.match.replacement,false);assert.equal(replaced.match.turn,turn+1);
 assert.equal(replaced.match.events.at(-1).move,'Replacement');
 const replacementSeq=replaced.match.eventSeq;
 replaced=await rpc(users[1],'replace',{mode:'competitive',id:room,turn:turn+1,move:'Switch:1'});
 assert.equal(replaced.match.eventSeq,replacementSeq);
 await rpc(users[0],'exit',{mode:'competitive',id:room,phase:'active'});
 await rpc(users[0],'dismiss',{mode:'competitive',id:room});await rpc(users[1],'dismiss',{mode:'competitive',id:room});
 console.log('weather, hazard entry, boost without turn cost, ordered private-safe event replay, forced replacement PASS');
 // All species, including Mythicals and the renamed Luminala, must produce
 // valid battle snapshots and be able to execute their core and surge attacks.
 const catalog=(await c.query("select species,family from private.wild_species_identity where rules_version='138.10.1' order by species")).rows;
 assert.equal(catalog.length,52);
 let actionsTested=0;
 for(const [i,species] of catalog.entries()){
   const monster={name:species.species==='Luminox'?'Luminala':species.species,familyId:species.family,level:100,barcode:'catalog-'+i,rarity:i%5===0?'Mythical':'Rare'};
   const snap=(await c.query("select seeker_arena.squad_snapshot($1,'{}','casual') as m",[monster])).rows[0].m;
   assert.equal(snap.level,50);assert.equal(snap.gear,null);assert.ok(snap.maxHp>0);
   const full={...snap,signal:100,hp:Math.max(1,snap.maxHp-10)};
   const target={...snaps.rows[0].casual[0],signal:100};
   const team=[full],foe=[target],stock={potion:1,battery:1,shield:1},meter={charge:100,used:false};
   const args=[JSON.stringify(team),JSON.stringify(foe),JSON.stringify(stock),JSON.stringify(meter)];
   const options=(await c.query("select seeker_arena.pvp_actions($1,0,$2,0,$3,$4,'competitive',1) as actions",args)).rows[0].actions;
   assert.ok(options.some(a=>a.id==='Surge'&&a.available),monster.name);
   assert.ok(options.some(a=>a.id==='Signature'&&a.available),monster.name);
   for(const id of ['physical','energy','Guard','Signature','Surge','Plan:focus','Overload:amplify','Item:shield']){
     const result=(await c.query("select seeker_arena.pvp_act($1,0,$2,0,$3,$4,$4,'competitive',1,$5) as result",[...args,id])).rows[0].result;
     assert.ok(result.team[0].hp>=0 && result.team[0].hp<=result.team[0].maxHp,monster.name+' '+id);
     assert.ok(result.enemy[0].hp>=0 && result.enemy[0].hp<=result.enemy[0].maxHp,monster.name+' '+id);
     assert.ok(result.event.note,monster.name+' '+id);actionsTested++;
   }
 }
 assert.equal(actionsTested,416);
 // Presentation signals must describe a server action, not ask the client
 // to guess: a Firewall block still targets the opponent; sleep prevents
 // the selected move and its animation from playing at all.
 const full={...snaps.rows[0].casual[0],signal:100};
 const foe={...snaps.rows[0].casual[1],signal:100};
 const args=[JSON.stringify([full]),JSON.stringify([foe]),'{}','{"charge":100,"used":true,"amplify":true}','{"charge":0,"used":true,"firewall":true}'];
 const blocked=(await c.query("select seeker_arena.pvp_act($1,0,$2,0,$3,$4,$5,'casual',1,'Role') res",args)).rows[0].res;
 assert.equal(blocked.event.performed,true);
 if(blocked.event.targeted){assert.equal(blocked.event.amplified,true);assert.equal(blocked.event.firewallBlocked,true);assert.equal(blocked.event.damage,0);}
 const sleeper={...full,condition:{kind:'sleep',remaining:1,lastTurn:-1}};
 const skipped=(await c.query("select seeker_arena.pvp_act($1,0,$2,0,'{}','{}','{}','casual',1,'physical') res",[JSON.stringify([sleeper]),JSON.stringify([foe])])).rows[0].res;
 assert.equal(skipped.event.performed,false);assert.equal(skipped.event.damage,0);
 await c.query('set role authenticated');await assert.rejects(c.query("select seeker_arena.pvp_item_stock('aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa','competitive')"));await c.query('reset role');
 console.log('52 species, 416 combat action executions and direct helper access rejection PASS');
 await c.query('update seeker_arena.squad_ranked_rollout set enabled=false');
 const {runLongMatches}=await import('./long-match.mjs');
 await runLongMatches(c,rpc);
 const {runTwoPlayerBrowser}=await import('./two-player-browser.mjs');
 await runTwoPlayerBrowser(c,url.href);
 // Upgrade the populated pre-season fixture, preserving unranked and legacy history.
 await c.query(read('../../supabase/migrations/20261227223501_founders_squads.sql'));
 await c.query(read('../../supabase/migrations/20261227223502_founders_season.sql'));
 const {verifyFoundersSquads}=await import('./founders-squads.mjs');
 await verifyFoundersSquads(c);
 const {verifyFounders}=await import('./founders.mjs');
 await verifyFounders(c,rpc,users,ids);
} finally{await c.end()}
