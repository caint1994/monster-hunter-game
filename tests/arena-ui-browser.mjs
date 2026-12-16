import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';

const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium:playwright}=require('playwright');
const chromium=require('@sparticuz/chromium').default;
const root=new URL('../',import.meta.url);
let server,browser,origin;

// Real lobby markup/controller, fake cloud boundary. No live credentials or user data.
const fixture=`
const arenaFixture={
 user:{id:'11111111-1111-4111-8111-111111111111',email_confirmed_at:'2026-12-11T00:00:00Z'},
 calls:[],match:null,cancelRace:false,offline:false,
 ratings:{balanced:1072,unlimited:1216},
 leaders:{balanced:[{name:'Balanced leader',rating:1320}],unlimited:[{name:'Unlimited leader',rating:1450}]},
 monsters:[{barcode:'fixture-fire',familyId:'fire',name:'Emberfang',level:70,rarity:'Epic'},
  {barcode:'fixture-water',familyId:'water',name:'Tideclaw',level:80,rarity:'Legendary'},
  {barcode:'fixture-reserved',familyId:'electric',name:'Reserved',level:100,reserved:true}],
 createMatch(mode,phase='active'){
  return {id:'22222222-2222-4222-8222-222222222222',mode,phase,ranked:true,turn:1,
   deadline:new Date(Date.now()+90000).toISOString(),name:'Emberfang',family:'fire',level:70,
   enemyName:'Tideclaw',enemy:'water',enemyLevel:80,opponent:'Fixture rival',
   hp:mode==='unlimited'?375:100,maxHp:mode==='unlimited'?500:100,
   enemyHp:mode==='unlimited'?420:100,enemyMaxHp:mode==='unlimited'?600:100,
   locked:false,note:'Your opponent moves first. Tideclaw dealt 25 damage.'};
 }
};
const fixtureParams=new URLSearchParams(location.search);
if(fixtureParams.has('resume'))arenaFixture.match=arenaFixture.createMatch('unlimited');
window.arenaTest=arenaFixture;
const interval=window.setInterval;
window.setInterval=function(callback,delay,...args){
 if(callback.name==='pollArenaStatus')arenaFixture.poll=callback;
 return interval.call(this,callback,delay,...args);
};
arenaFixture.connection={
 client:{auth:{getUser:async()=>({data:{user:arenaFixture.user},error:null})},
  rpc:async(name,args)=>{
   arenaFixture.calls.push({name,args:structuredClone(args),user:arenaFixture.user?.id});
   if(arenaFixture.offline)throw Error('Fixture connection lost');
   const action=args.p_action;
   let mode=arenaFixture.match?.mode||args.p_arg.mode||'balanced';
   if(['ranked','friend','join'].includes(action)&&!arenaFixture.match){
    arenaFixture.match=arenaFixture.createMatch(mode,'waiting');
    if(action==='friend'){arenaFixture.match.ranked=false;arenaFixture.match.code='FREETEST1234';}
   }
   if(action==='exit'&&arenaFixture.match){
    if(args.p_arg.phase==='waiting'&&arenaFixture.cancelRace){
     arenaFixture.match.phase='active';arenaFixture.cancelRace=false;
    }else if(arenaFixture.match.phase==='waiting')arenaFixture.match.phase='closed';
    else{arenaFixture.match.phase='done';arenaFixture.match.result='Defeat';}
   }
   if(action==='dismiss')arenaFixture.match=null;
   if(action==='move'&&arenaFixture.match){arenaFixture.match.locked=true;}
   return{data:{mode,rating:arenaFixture.ratings[mode],rank:mode==='balanced'?3:2,
    leaders:arenaFixture.leaders[mode],match:structuredClone(arenaFixture.match)},error:null};
  }},
 transport:{read:async()=>({payload:{data:{monsterCollection:JSON.stringify(arenaFixture.monsters)}}})}
};
`;

before(async()=>{
 const original=await readFile(new URL('index.html',root),'utf8');
 const source=[...original.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function renderArenaMatch'));
 assert.ok(source,'Real Arena controller must be present');
 const injection='let currentArenaMatch=null, arenaConnection=null, arenaUser=null;';
 assert.ok(source.includes(injection),'Fixture must inject only the cloud dependency');
 const controller=source.replace(injection,'let currentArenaMatch=null, arenaConnection=window.arenaTest.connection, arenaUser=null;');
 const html=original.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'')
  .replace('</body>',`<script type="module">${fixture}\n${controller}\nwindow.arenaTest.ready=true;</script></body>`);
 server=createServer(async(request,response)=>{
  const path=new URL(request.url,'http://localhost').pathname;
  if(path==='/'||path==='/index.html'){
   response.writeHead(200,{'Content-Type':'text/html'});response.end(html);return;
  }
  const allowed=new Map([['/style.css','text/css'],['/creature-motion.css','text/css'],['/artwork/scanborn-wordmark.webp','image/webp']]);
  if(!allowed.has(path)){response.writeHead(204);response.end();return;}
  response.writeHead(200,{'Content-Type':allowed.get(path)});
  response.end(await readFile(new URL(path.slice(1),root)));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 origin=`http://127.0.0.1:${server.address().port}`;
 browser=await playwright.launch({headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
});

after(async()=>{
 await browser?.close();
 await new Promise(resolve=>server?server.close(resolve):resolve());
});

async function visit(query='',mobile=true){
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:900}});
 await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
 const page=await context.newPage();
 const errors=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto(origin+'/index.html'+query);
 await page.waitForFunction(()=>window.arenaTest?.ready);
 if(!query.includes('resume')){
  // Production navigation normally shows this section; no other game scripts are run here.
  await page.locator('#liveSeekerArenaButton').evaluate(button=>button.click());
 }
 await page.waitForFunction(()=>document.querySelector('#liveSeekerLobby').open&&!document.querySelector('#arenaLeaderboard').disabled);
 return{page,context,errors};
}

async function loadMonster(page){
 await page.click('#arenaLoad');
 await page.waitForFunction(()=>document.querySelector('#arenaMonster').options.length===3);
 await page.selectOption('#arenaMonster','fixture-fire');
}

async function selectUnlimited(page){
 await page.selectOption('#arenaMode','unlimited');
 await page.waitForFunction(()=>document.querySelector('#arenaRating').textContent==='Unlimited Arena · Rating 1216 · Rank 2');
}

test('mobile mode selection uses separate ratings, leaderboards and ranked payloads',async()=>{
 const{page,context,errors}=await visit();
 try{
  assert.equal(await page.locator('#arenaRating').innerText(),'Balanced Arena · Rating 1072 · Rank 3');
  await page.click('#arenaLeaderboard');
  assert.match(await page.locator('#arenaLeaders').innerText(),/Balanced leader/);
  await selectUnlimited(page);
  assert.equal(await page.locator('#arenaLeaderboardPanel').isVisible(),false);
  await page.click('#arenaLeaderboard');
  assert.match(await page.locator('#arenaLeaders').innerText(),/Unlimited leader/);
  assert.doesNotMatch(await page.locator('#arenaLeaders').innerText(),/Balanced leader/);
  await loadMonster(page);
  assert.match(await page.locator('#arenaMonster').innerText(),/Emberfang · Lv\. 70 · Epic/);
  await page.click('#arenaRanked');
  await page.waitForFunction(()=>arenaTest.calls.some(c=>c.args.p_action==='ranked'));
  const admission=await page.evaluate(()=>arenaTest.calls.find(c=>c.args.p_action==='ranked'));
  assert.equal(admission.args.p_arg.mode,'unlimited');
  assert.equal(admission.args.p_arg.barcode,'fixture-fire');
  assert.equal(admission.args.p_arg.stats,undefined);
  assert.equal(await page.locator('#arenaMode').isDisabled(),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('mobile Unlimited resume shows real health above 100 and fits the viewport',async()=>{
 const{page,context,errors}=await visit('?account=1&resume=1');
 try{
  assert.equal(await page.locator('#arenaMode').inputValue(),'unlimited');
  assert.equal(await page.locator('#arenaMode').isDisabled(),true);
  assert.equal(await page.locator('#arenaOwnHPText').innerText(),'375 / 500 HP');
  assert.equal(await page.locator('#arenaEnemyHPText').innerText(),'420 / 600 HP');
  assert.deepEqual(await page.locator('#arenaOwnHP').evaluate(p=>({value:p.value,max:p.max})),{value:375,max:500});
  assert.match(await page.locator('#arenaEnemyName').innerText(),/Tideclaw · Lv\. 80 · Fixture rival/);
  assert.match(await page.locator('#arenaBattleNote').innerText(),/opponent moves first/);
  const layout=await page.locator('#liveSeekerLobby').evaluate(dialog=>{
   const rect=dialog.getBoundingClientRect();return{left:rect.left,right:rect.right,width:innerWidth,scroll:dialog.scrollWidth,client:dialog.clientWidth};
  });
  assert.ok(layout.left>=0&&layout.right<=layout.width,JSON.stringify(layout));
  assert.ok(layout.scroll<=layout.client,JSON.stringify(layout));
  await page.locator('#arenaMatch').scrollIntoViewIfNeeded();
  if(process.env.ARENA_SCREENSHOT_PATH)await page.screenshot({path:process.env.ARENA_SCREENSHOT_PATH,fullPage:false});
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('waiting cancellation carries observed phase and renders a racing opponent join',async()=>{
 const{page,context,errors}=await visit();
 try{
  await selectUnlimited(page);await loadMonster(page);await page.click('#arenaRanked');
  await page.waitForFunction(()=>document.querySelector('#arenaExit').textContent==='Cancel search');
  await page.evaluate(()=>{arenaTest.cancelRace=true;});
  await page.click('#arenaExit');
  await page.waitForFunction(()=>document.querySelector('#arenaExit').textContent==='Concede battle');
  const exit=await page.evaluate(()=>arenaTest.calls.find(c=>c.args.p_action==='exit'));
  assert.equal(exit.args.p_arg.phase,'waiting');
  assert.equal(exit.args.p_arg.mode,'unlimited');
  assert.equal(await page.locator('[data-arena-move="Quick Strike"]').isDisabled(),false);
  assert.doesNotMatch(await page.locator('#arenaMatchTitle').innerText(),/Defeat/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('account switch clears the prior match before sending a move',async()=>{
 const{page,context,errors}=await visit('?account=1&resume=1');
 try{
  await page.evaluate(()=>{arenaTest.user.id='33333333-3333-4333-8333-333333333333';arenaTest.match=null;arenaTest.calls.length=0;});
  await page.click('[data-arena-move="Quick Strike"]');
  await page.waitForFunction(()=>arenaTest.calls.length>0&&!document.querySelector('#arenaLeaderboard').disabled);
  const calls=await page.evaluate(()=>arenaTest.calls);
  assert.equal(calls[0].args.p_action,'read');
  assert.equal(calls[0].args.p_arg.id,undefined);
  assert.ok(calls.every(c=>c.args.p_action!=='move'));
  assert.equal(await page.locator('#arenaMatch').isVisible(),false);
  assert.equal(await page.locator('#arenaMonster').inputValue(),'');
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('desktop private invite and result dismissal retain the selected mode',async()=>{
 const{page,context,errors}=await visit('',false);
 try{
  await selectUnlimited(page);await loadMonster(page);
  await page.locator('#arenaFriendOptions summary').click();
  await page.click('#arenaFriend');
  await page.waitForFunction(()=>document.querySelector('#arenaOnlineStatus').textContent.includes('FREETEST1234'));
  assert.match(await page.locator('#arenaOnlineStatus').innerText(),/Unlimited Arena/);
  const invite=await page.evaluate(()=>arenaTest.calls.find(c=>c.args.p_action==='friend'));
  assert.equal(invite.args.p_arg.mode,'unlimited');
  await page.click('#arenaExit');
  await page.waitForFunction(()=>document.querySelector('#arenaExit').textContent==='Dismiss result');
  assert.equal(await page.locator('#arenaMode').isDisabled(),true);
  await page.click('#arenaExit');
  await page.waitForFunction(()=>!document.querySelector('#arenaMode').disabled);
  assert.equal(await page.locator('#arenaMode').inputValue(),'unlimited');
  await page.selectOption('#arenaMode','balanced');
  await page.waitForFunction(()=>document.querySelector('#arenaRating').textContent.startsWith('Balanced Arena'));
  assert.equal(await page.locator('#arenaMatch').isVisible(),false);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Arena stops hidden polling and immediately reconciles the server turn on foreground return",async()=>{
 const{page,context,errors}=await visit('?account=1&resume=1');
 try{
  const initial=await page.evaluate(()=>arenaTest.calls.length);
  await page.evaluate(async()=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:true});
   document.dispatchEvent(new Event('visibilitychange'));
   for(let i=0;i<5;i++)await arenaTest.poll();
  });
  assert.equal(await page.evaluate(()=>arenaTest.calls.length),initial);
  await page.evaluate(()=>{
   arenaTest.match.turn=2;arenaTest.match.hp=250;arenaTest.match.locked=true;
   delete document.hidden;
   document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.waitForFunction(()=>document.getElementById('arenaOwnHPText').textContent==='250 / 500 HP');
  assert.match(await page.locator('#arenaTurn').innerText(),/Turn 2/);
  assert.ok(await page.getByRole('button',{name:'Quick Strike',exact:true}).isDisabled());
  assert.equal(await page.evaluate(()=>arenaTest.calls.at(-1).args.p_action),'read');
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
