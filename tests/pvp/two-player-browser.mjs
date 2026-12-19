// Two independent real mobile game screens connected to the actual local SQL
// combat RPC through a localhost-only transport. No production credentials.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname} from 'node:path';
const require=createRequire(new URL('../gifting/package.json',import.meta.url));
const {chromium:pw}=require('playwright');
const chromium=require('@sparticuz/chromium').default;
const {Client}=require('pg');
const root=new URL('../../',import.meta.url);
const users=['dddddddd-dddd-4ddd-addd-dddddddddddd','eeeeeeee-eeee-4eee-aeee-eeeeeeeeeeee'];
const teams=[
 [{barcode:'fixture-a1',familyId:'smoke',name:'Cindergeist',level:90,rarity:'Epic'},{barcode:'fixture-a2',familyId:'smoke',name:'Mourveil',level:70,rarity:'Rare'}],
 [{barcode:'fixture-b1',familyId:'tide',name:'Tidalume',level:30,rarity:'Rare'},{barcode:'fixture-b2',familyId:'smoke',name:'Mourveil',level:65,rarity:'Rare'}]
];
const saves=teams.map((team,i)=>({data:{monsterCollection:JSON.stringify(team),monsterInventory:JSON.stringify({potion:3,battery:2,shield:1}),monsterDiscoveryExpansion:JSON.stringify({profile:{name:'Test Seeker '+i}})}}));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml'};
const scripts=['battle-moves.js','signatures.js','reactions.js','artwork-portraits.js','artwork-loading.js','weather-effects.js','battle-effects.js','battle-transitions.js','interface-effects.js','polish-effects.js','script.js','online-battle-view.js'];
export async function runTwoPlayerBrowser(admin,url){
 const parsed=new URL(url);
 assert.ok(['127.0.0.1','localhost','[::1]'].includes(parsed.hostname),'Local disposable PG only');
 for(let i=0;i<users.length;i++){
  await admin.query('insert into auth.users(id,email_confirmed_at) values($1,now())',[users[i]]);
  await admin.query('insert into public.player_saves values($1,$2)',[users[i],saves[i]]);
 }
 // Each account has a different connection and JWT claim. PostgreSQL itself
 // handles admission locks, simultaneous action commits and match settlement.
 const rpc=async(i,action,arg)=>{
  const client=new Client({connectionString:url});await client.connect();
  try{
   await client.query('set role authenticated');
   await client.query("select set_config('request.jwt.claim.sub',$1,false)",[users[i]]);
   return (await client.query('select public.seeker_squad_arena($1,$2) res',[action,arg])).rows[0].res;
  }finally{await client.end();}
 };
 const markup=await readFile(new URL('index.html',root),'utf8');
 const source=[...markup.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function renderArenaMatch'));
 assert.ok(source?.includes('arenaConnection=null,arenaUser=null'));
 const controller=source.replace('arenaConnection=null,arenaUser=null','arenaConnection=window.testOnline.connection,arenaUser=null');
 const fixture=`
const seat=Number(new URLSearchParams(location.search).get('seat'));
const post=async(action,arg)=>{
 const response=await fetch('/rpc/'+seat,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,arg})});
 return await response.json();
};
window.testOnline={last:null,calls:[],failNextMove:false,delayNextRead:false,readPending:false,connection:{client:{
 auth:{getUser:async()=>({data:{user:{id:${JSON.stringify(users)}[seat],email_confirmed_at:'2026-12-19T00:00:00Z'}}})},
 rpc:async(name,args)=>{testOnline.calls.push(args);if(testOnline.delayNextRead&&args.p_action==='read'){testOnline.delayNextRead=false;testOnline.readPending=true;await new Promise(r=>setTimeout(r,1400));testOnline.readPending=false;}if(testOnline.failNextMove&&args.p_action==='move'){testOnline.failNextMove=false;return {error:{message:'Synthetic request failure',code:'XX000'}};}const result=await post(args.p_action,args.p_arg);if(result.data)testOnline.last=result.data;return result;}
},transport:{read:async()=>({payload:await (await fetch('/save/'+seat)).json()})}}};
`;
 const html=markup.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace('</body>',scripts.map(f=>'<script src="'+f+'"></script>').join('')+'<script type="module">'+fixture+'\n'+controller+'\nwindow.testOnline.ready=true;</script></body>');
 const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  const json=value=>{res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify(value));};
  if(path==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(html);return;}
  const route=path.match(/^\/(rpc|save)\/([01])$/);
  if(route){
   const i=Number(route[2]);
   if(route[1]==='save'){json((await admin.query('select payload from public.player_saves where user_id=$1',[users[i]])).rows[0].payload);return;}
   try{let body='';for await(const chunk of req){body+=chunk;if(body.length>10000)throw Error('Payload too large');}const {action,arg}=JSON.parse(body);json({data:await rpc(i,action,arg)});}catch(e){json({error:{message:e.message,code:e.code}});}return;
  }
  if(!/^\/[a-zA-Z0-9_./-]+$/.test(path)||path.includes('..')||!mime[extname(path)]){res.writeHead(404);res.end();return;}
  try{res.writeHead(200,{'Content-Type':mime[extname(path)]});res.end(await readFile(new URL(path.slice(1),root)));}catch{if(!res.headersSent)res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await pw.launch({headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
 const errors=[];const pages=[];
 async function open(page,i){
  await page.goto(origin+'/?guest=1&seat='+i);
  await page.waitForFunction(()=>window.testOnline?.ready&&window.ScanbornNativePvP);
  await page.evaluate(()=>{window.showSection('battleSection');document.getElementById('liveSeekerArenaButton').click();});
  await page.waitForFunction(()=>testOnline.last!==null);
 }
 const state=(page)=>page.evaluate(()=>testOnline.last);
 const waitNative=page=>page.waitForFunction(()=>document.querySelector('#battleArena').dataset.onlinePvp==='true'&&!document.querySelector('#liveSeekerLobby').open);
 const waitEnabled=page=>page.waitForFunction(()=>!document.getElementById('attackButton').disabled);
 const waitTurn=async(page,n)=>{try{await page.waitForFunction(n=>testOnline.last?.match?.turn===n&&document.querySelector('#battleArena').getAttribute('aria-busy')==='false'&&document.querySelector('#battleTurnText').textContent==='TURN '+n,n);}catch(e){console.log('Turn synchronization diagnostic',await page.evaluate(()=>({seat:new URLSearchParams(location.search).get('seat'),turn:testOnline.last.match?.turn,locked:testOnline.last.match?.locked,display:document.getElementById('battleTurnText').textContent,status:document.getElementById('battleTurnStatus').textContent,busy:document.querySelector('#battleArena').getAttribute('aria-busy'),actions:testOnline.calls.filter(c=>c.p_action==='move').map(c=>c.p_arg),hidden:document.hidden})));throw e;}};
 async function checkHealth(page){const m=(await state(page)).match;assert.match(await page.locator('#playerHealthText').innerText(),new RegExp('^'+m.hp+' / '+m.maxHp+' HP'));assert.match(await page.locator('#enemyHealthText').innerText(),new RegExp('^'+m.enemyHp+' / '+m.enemyMaxHp+' HP'));}
 async function choose(page,i,mode){
  await page.locator('#arenaFriend').waitFor({state:'visible'});
  await page.waitForFunction(()=>!document.getElementById('arenaFriend').disabled);
  await page.selectOption('#arenaMode',mode);
  await page.waitForFunction(mode=>testOnline.last.mode===mode&&!document.getElementById('arenaFriend').disabled,mode);
  await page.selectOption('#arenaMonster',teams[i][0].barcode);
  await page.selectOption('#arenaMonster2',teams[i][1].barcode);
 }
 try{
  for(let i=0;i<2;i++){
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
   await page.addInitScript(data=>localStorage.setItem('monsterCollection',data),JSON.stringify(teams[i]));
   pages.push(page);await open(page,i);
  }
  const [a,b]=pages;
  for(const [mode,channel] of [['casual','friend'],['competitive','friend'],['casual','online'],['competitive','online']]){
   await Promise.all([choose(a,0,mode),choose(b,1,mode)]);
   if(channel==='friend'){
    await a.locator('#arenaFriend').click();
    await a.waitForFunction(()=>testOnline.last.match?.phase==='waiting'&&document.getElementById('arenaInviteCode').value.length===12);
    const code=await a.locator('#arenaInviteCode').inputValue();
    await b.locator('#arenaCode').fill(code);await b.locator('#arenaJoin').click();
   }else{
    await a.locator('#arenaRanked').click();
    await a.waitForFunction(()=>testOnline.last.match?.phase==='waiting');
    await b.locator('#arenaRanked').click();
   }
   await Promise.all([waitNative(a),waitNative(b),waitEnabled(a),waitEnabled(b)]);
   const mA=(await state(a)).match,mB=(await state(b)).match;
   assert.equal(mA.id,mB.id);assert.equal(mA.seat,'a');assert.equal(mB.seat,'b');
   assert.equal(mA.mode,mode);assert.equal(mB.channel,channel);
   assert.equal(mA.level,mode==='casual'?50:90);assert.equal(mB.level,mode==='casual'?50:30);
   assert.equal(await a.locator('#battleItemsButton').isVisible(),mode==='competitive');
   assert.match(await a.locator('#playerBattleMonster').innerText(),/Cindergeist/);
   assert.match(await b.locator('#enemyBattleMonster').innerText(),/Cindergeist/);
   await a.bringToFront();await a.locator('#defendButton').click();
   await a.waitForFunction(()=>testOnline.last.match?.locked);
   assert.ok(await a.locator('#attackButton').isDisabled());
   await b.bringToFront();
   // Intentionally tap during a delayed status read, instead of relying on
   // a lucky gap between polls. The client must retain that action exactly once.
   await b.evaluate(()=>testOnline.delayNextRead=true);
   await b.waitForFunction(()=>testOnline.readPending&&!document.getElementById('attackButton').disabled);
   await b.locator('#attackButton').click();
   await b.waitForFunction(id=>testOnline.calls.some(c=>c.p_action==='move'&&c.p_arg.turn===1&&c.p_arg.id===id),mB.id);
   assert.equal(await b.evaluate(id=>testOnline.calls.filter(c=>c.p_action==='move'&&c.p_arg.turn===1&&c.p_arg.id===id).length,mB.id),1);
   await waitTurn(b,2);
   await a.bringToFront();await waitTurn(a,2);console.log(mode,channel,'turn 2 synchronized (tap during poll recovered)');
   await Promise.all([checkHealth(a),checkHealth(b)]);
   let aa=(await state(a)).match,bb=(await state(b)).match;
   assert.equal(aa.hp,bb.enemyHp);assert.equal(aa.enemyHp,bb.hp);
   assert.equal(aa.eventSeq,bb.eventSeq);assert.ok(aa.eventSeq>=1);
   // Both devices choose the next turn independently, and receive the same
   // switch frame. Send both moves simultaneously to exercise SQL row locking.
   await a.locator('#squadSwitchButton').click();
   await Promise.all([a.locator('#squadSwitchPanel [data-pvp-action="Switch:1"]').click(),b.locator('#defendButton').click()]);
   await b.bringToFront();await waitTurn(b,3);await a.bringToFront();await waitTurn(a,3);
   assert.match(await a.locator('#playerBattleMonster').innerText(),/Mourveil/);
   assert.match(await b.locator('#enemyBattleMonster').innerText(),/Mourveil/);
   if(mode==='competitive'&&channel==='friend'){
    // Reload one complete game session, then recover the same active match.
    await open(a,0);await waitNative(a);await waitTurn(a,3);await checkHealth(a);
   }
   // Reproduce the reported third-turn sequence on two independent mobile
   // clients: one locked action, a rejected second request, then recovery.
   // A local fixture controls HP only to exercise actual KO and replacement.
   if(mode==='casual'&&channel==='friend'){
    await admin.query("update seeker_arena.squad_rooms set tb=jsonb_set(jsonb_set(tb,'{0,hp}','1'),'{1,hp}','1') where id=$1",[mA.id]);
    await a.waitForFunction(()=>testOnline.last.match.enemyHp===1);
    await b.waitForFunction(()=>testOnline.last.match.hp===1);
    await a.bringToFront();await a.locator('#attackButton').click();
    await a.waitForFunction(()=>testOnline.last.match.locked&&document.getElementById('pvpActionStatus').textContent.includes('waiting for opponent'));
    assert.ok(await a.locator('#pvpActionStatus').isVisible());
    await b.bringToFront();await b.evaluate(()=>testOnline.failNextMove=true);
    await b.locator('#defendButton').click();
    await b.waitForFunction(()=>document.getElementById('pvpActionStatus').textContent.includes('choose again')&&!document.getElementById('defendButton').disabled);
    await b.locator('#defendButton').click();
    await b.waitForFunction(()=>testOnline.last.match.replacement===true);
    await b.locator('#squadSwitchPanel [data-pvp-action="Switch:1"]').waitFor({state:'visible'});
    await b.locator('#squadSwitchPanel [data-pvp-action="Switch:1"]').click();
    await b.waitForFunction(()=>testOnline.last.match.active===1&&!testOnline.last.match.replacement);
    await a.bringToFront();
    await a.waitForFunction(()=>testOnline.last.match.enemyActive===1&&!document.getElementById('attackButton').disabled);
    await a.locator('#attackButton').click();
    await b.bringToFront();await b.locator('#defendButton').click();
    await b.waitForFunction(()=>testOnline.last.match?.result==='Defeat');
    await a.bringToFront();await a.waitForFunction(()=>testOnline.last.match?.result==='Victory');
    await a.locator('#battleResultTitle').waitFor({state:'visible'});
    await b.locator('#battleResultTitle').waitFor({state:'visible'});
    assert.equal(await a.locator('#battleResultTitle').innerText(),'Victory');
    assert.equal(await b.locator('#battleResultTitle').innerText(),'Defeat');
    await a.bringToFront();await a.locator('#pvpExitBattle').click();
    await b.bringToFront();await b.locator('#pvpExitBattle').click();
    await Promise.all([a.waitForFunction(()=>testOnline.last.match===null),b.waitForFunction(()=>testOnline.last.match===null)]);
    console.log('Two mobile clients: third-turn failed request recovery, knockout, forced replacement, final victory PASS');
    continue;
   }
   // Chromium headless pages share a foreground tab on some CI runners.
   // In production a backgrounded phone intentionally pauses polling until
   // its visibilitychange event. Exercise that recovery instead of requiring
   // a backgrounded test tab to poll while the other client is foregrounded.
   await a.bringToFront();
   await a.locator('#pvpExitBattle').click();
   const waitResult=async(page,result)=>{
    try{await page.waitForFunction(result=>testOnline.last.match?.result===result,result);}
    catch(e){console.log('Result synchronization diagnostic',await page.evaluate(()=>({seat:new URLSearchParams(location.search).get('seat'),phase:testOnline.last?.match?.phase,result:testOnline.last?.match?.result,hidden:document.hidden,visibility:document.visibilityState,arena:document.querySelector('#battleArena').dataset.onlinePvp,status:document.getElementById('battleTurnStatus').textContent,requests:testOnline.calls.slice(-6).map(c=>({action:c.p_action,turn:c.p_arg?.turn}))})));throw e;}
   };
   await waitResult(a,'Defeat');
   await b.bringToFront();
   await waitResult(b,'Victory');
   await Promise.all([a.locator('#battleResultTitle').waitFor({state:'visible'}),b.locator('#battleResultTitle').waitFor({state:'visible'})]);
   assert.equal(await a.locator('#battleResultTitle').innerText(),'Defeat');assert.equal(await b.locator('#battleResultTitle').innerText(),'Victory');
   assert.equal((await state(a)).rankingEnabled,false);assert.equal((await state(b)).rankingEnabled,false);
   assert.equal((await state(a)).rating,null);assert.equal((await state(b)).rating,null);
   assert.equal((await state(a)).match.ranked,false);assert.equal((await state(b)).match.ranked,false);
   await a.bringToFront();await a.locator('#pvpExitBattle').click();
   await b.bringToFront();await b.locator('#pvpExitBattle').click();
   await Promise.all([a.waitForFunction(()=>testOnline.last.match===null),b.waitForFunction(()=>testOnline.last.match===null)]);
   console.log('Two independent mobile game clients:',mode,channel,'invitation/queue, synchronized actions, switching, result and rating PASS');
  }
  for(let i=0;i<2;i++){
   assert.deepEqual((await admin.query('select payload from public.player_saves where user_id=$1',[users[i]])).rows[0].payload,saves[i]);
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual((await admin.query('select rating,played from seeker_arena.squad_players where uid=any($1::uuid[]) order by uid',[users])).rows,[{rating:1000,played:0},{rating:1000,played:0}]);
  console.log('Two-player browser/database synchronization, reconnect, no rating writes and unchanged cloud saves PASS');
 }finally{await browser.close();await new Promise(r=>server.close(r));}
}
