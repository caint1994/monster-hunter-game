// Disposable PostgreSQL benchmark: only loopback, never a live project.
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const require=createRequire(new URL('../gifting/package.json',import.meta.url));
const pg=require('pg');
const raw=process.env.SCANBORN_DISPOSABLE_PG_URL;
if(!raw)throw Error('Disposable PostgreSQL URL required');
const url=new URL(raw);
if(!['localhost','127.0.0.1','[::1]'].includes(url.hostname)||url.port!=='55439'||url.pathname!=='/postgres') throw Error('Only isolated loopback CI database allowed');
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const pool=new pg.Pool({connectionString:url.href,max:12,connectionTimeoutMillis:10000});
const sample={data:{monsterCollection:JSON.stringify([{barcode:'m1',familyId:'electric',name:'Stormvex',level:15,rarity:'Rare'},{barcode:'m2',familyId:'fire',name:'Emberfang',level:90,rarity:'Epic'},{barcode:'m3',familyId:'water',name:'Tideclaw',level:59,rarity:'Common'}]),monsterInventory:JSON.stringify({potion:3,battery:2,shield:1}),monsterDiscoveryExpansion:JSON.stringify({claims:{}})}};
const team=['m1','m2','m3'];
const percent=(a,p)=>Math.round([...a].sort((x,y)=>x-y)[Math.ceil(a.length*p)-1]*10)/10;
let metrics;
async function rpc(uid,action,arg={}){
 const start=performance.now();
 const conn=await pool.connect();
 const acquired=performance.now();
 try{
  await conn.query('begin');
  await conn.query("set local statement_timeout='15000ms'; set local role authenticated");
  await conn.query("select set_config('request.jwt.claim.sub',$1,true)",[uid]);
  const dbStart=performance.now();
  const {rows}=await conn.query('select public.seeker_squad_arena($1,$2) res',[action,arg]);
  const dbMs=performance.now()-dbStart;
  await conn.query('commit');
  const row=rows[0].res;
  const m=metrics[action]??={total:[],query:[],queue:[],bytes:[]};
  m.total.push(performance.now()-start);m.query.push(dbMs);m.queue.push(acquired-start);m.bytes.push(Buffer.byteLength(JSON.stringify(row)));
  return row;
 }catch(e){await conn.query('rollback').catch(()=>{});throw e;}finally{conn.release();}
}
async function wave(n){
 metrics={};const users=Array.from({length:n},()=>randomUUID());
 for(const u of users){await pool.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[u]);await pool.query('insert into public.player_saves values($1,$2)',[u,sample]);}
 const pairs=Array.from({length:n/2},(_,i)=>({a:users[2*i],b:users[2*i+1],mode:i%2?'competitive':'casual'}));
 const start=performance.now();
 await Promise.all(pairs.map(async p=>{
  const h=await rpc(p.a,'friend',{mode:p.mode,team});
  assert.equal(h.match.phase,'waiting');assert.ok(h.match.code);
  const g=await rpc(p.b,'join',{mode:p.mode,team,code:h.match.code});
  assert.equal(g.match.phase,'active');assert.equal(g.match.id,h.match.id);
  assert.equal(g.match.ranked,false);assert.equal(g.rankingEnabled,false);p.id=g.match.id;
 }));
 assert.equal(new Set(pairs.map(p=>p.id)).size,pairs.length);
 for(let round=0;round<3;round++){
  await Promise.all(pairs.map(async p=>{
   const [a,b]=await Promise.all([rpc(p.a,'read',{mode:p.mode}),rpc(p.b,'read',{mode:p.mode})]);
   assert.equal(a.match.id,p.id);assert.equal(b.match.id,p.id);assert.equal(a.match.turn,b.match.turn);
   if(a.match.phase!=='active')return;
   const t=a.match.turn;
   await Promise.all([rpc(p.a,'move',{mode:p.mode,id:p.id,turn:t,move:'Guard'}),rpc(p.b,'move',{mode:p.mode,id:p.id,turn:t,move:'Guard'})]);
   const next=await rpc(p.a,'read',{mode:p.mode});assert.ok(next.match.phase==='done'||next.match.turn>=t+1);
  }));
 }
 await Promise.all(pairs.map(async p=>{
  const state=await rpc(p.a,'read',{mode:p.mode});
  if(state.match.phase==='active')await rpc(p.a,'exit',{mode:p.mode,id:p.id,phase:'active'});
  await Promise.all([rpc(p.a,'dismiss',{mode:p.mode,id:p.id}),rpc(p.b,'dismiss',{mode:p.mode,id:p.id})]);
 }));
 const out={players:n,matches:n/2,wallMs:Math.round(performance.now()-start),poolConnections:12,operations:Object.fromEntries(Object.entries(metrics).map(([k,m])=>[k,{calls:m.total.length,p95TotalMs:percent(m.total,.95),p95SqlMs:percent(m.query,.95),p95QueueMs:percent(m.queue,.95),p95ResponseBytes:percent(m.bytes,.95)}]))};
 const rating=await pool.query('select coalesce(sum(played),0)::int played from seeker_arena.squad_players');
 assert.equal(rating.rows[0].played,0);
 console.log(JSON.stringify(out));
}
try{
 await pool.query(read('./auth-fixture.sql'));
 await pool.query("create schema seeker_arena; create table public.player_saves(user_id uuid primary key,payload jsonb); create table seeker_arena.players(uid uuid,alias text,unlimited_rating int,unlimited_played int);");
 await pool.query(read('./legacy-arena-fixture.sql'));
 await pool.query(read('./combat-rules-fixture.sql'));
 for(const name of ['20261219160000_squad_pvp.sql','20261219163000_squad_pvp_combat.sql','20261219174500_squad_pvp_event_history.sql'])await pool.query(read('../../supabase/migrations/'+name));
 // Build the proposed indexes on the actual disposable schema before load.
 await pool.query(read('../../supabase/performance-indexes.sql'));
 const indexes=(await pool.query("select indexname,indexdef from pg_indexes where schemaname='seeker_arena' and tablename='squad_rooms'")).rows;
 assert.ok(indexes.some(x=>x.indexname==='squad_rooms_a_idx'&&x.indexdef.endsWith('(a)')));
 assert.ok(indexes.some(x=>x.indexname==='squad_rooms_b_idx'&&x.indexdef.endsWith('(b)')));
 for(const n of [10,26,50,100])await wave(n);
}finally{await pool.end();}
