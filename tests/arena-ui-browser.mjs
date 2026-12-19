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
 ratings:{casual:1000,competitive:1216},
 leaders:{casual:[],competitive:[{name:'Competitive leader',rating:1450}]},
 monsters:[{barcode:'fixture-fire',familyId:'fire',name:'Emberfang',level:70,rarity:'Epic'},
  {barcode:'fixture-water',familyId:'water',name:'Tideclaw',level:80,rarity:'Legendary'},
  {barcode:'fixture-reserved',familyId:'electric',name:'Reserved',level:100,reserved:true}],
 createMatch(mode,phase='active'){
  return {id:'22222222-2222-4222-8222-222222222222',mode,phase,channel:'online',ranked:mode==='competitive',turn:1,team:[{name:'Emberfang',hp:375,maxHp:500}],enemyTeam:[{name:'Tideclaw',hp:420,maxHp:600}],active:0,
   deadline:new Date(Date.now()+90000).toISOString(),name:'Emberfang',family:'fire',level:70,
   enemyName:'Tideclaw',enemy:'water',enemyLevel:80,opponent:'Fixture rival',
   hp:mode==='competitive'?375:100,maxHp:mode==='competitive'?500:100,
   enemyHp:mode==='competitive'?420:100,enemyMaxHp:mode==='competitive'?600:100,
   locked:false,note:'Your opponent moves first. Tideclaw dealt 25 damage.'};
 }
};
const fixtureParams=new URLSearchParams(location.search);
if(fixtureParams.has('resume'))arenaFixture.match=arenaFixture.createMatch('competitive');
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
   let mode=arenaFixture.match?.mode||args.p_arg.mode||'casual';
   if(['online','friend','join'].includes(action)&&!arenaFixture.match){
    arenaFixture.match=arenaFixture.createMatch(mode,'waiting');
    if(action==='friend'){arenaFixture.match.ranked=false;arenaFixture.match.channel='friend';arenaFixture.match.code='ABCDEF123456';}
   }
   if(action==='exit'&&arenaFixture.match){
    if(args.p_arg.phase==='waiting'&&arenaFixture.cancelRace){
     arenaFixture.match.phase='active';arenaFixture.cancelRace=false;
    }else if(arenaFixture.match.phase==='waiting')arenaFixture.match.phase='closed';
    else{arenaFixture.match.phase='done';arenaFixture.match.result='Defeat';}
   }
   if(action==='dismiss')arenaFixture.match=null;
   if(action==='move'&&arenaFixture.match){arenaFixture.match.locked=true;}
   return{data:{mode,rankingEnabled:!fixtureParams.has('unranked'),rating:arenaFixture.ratings[mode],rank:mode==='casual'?3:2,
    leaders:arenaFixture.leaders[mode],match:structuredClone(arenaFixture.match)},error:null};
  }},
 transport:{read:async()=>({payload:{data:{monsterCollection:JSON.stringify(arenaFixture.monsters)}}})}
};
`;

before(async()=>{
 const original=await readFile(new URL('index.html',root),'utf8');
 const source=[...original.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function renderArenaMatch'));
 assert.ok(source,'Real Arena controller must be present');
 const injection='arenaConnection=null,arenaUser=null';
 assert.ok(source.includes(injection),'Fixture must inject only the cloud dependency');
 const controller=source.replace(injection,'arenaConnection=window.arenaTest.connection,arenaUser=null');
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
 await page.selectOption('#arenaMode','competitive');
 await page.waitForFunction(()=>document.querySelector('#arenaRating').textContent==='Competitive · Rating 1216 · Rank 2');
}

test('mobile Casual and Competitive selection uses correct levels and online squad payloads',async()=>{
 const{page,context,errors}=await visit();
 try{
  assert.equal(await page.locator('#arenaRating').isVisible(),false);
  assert.equal(await page.locator('#arenaFriend').isEnabled(),true);
  assert.match(await page.locator('#arenaMonster').innerText(),/Emberfang · Lv\. 50 · Epic/);
  await selectUnlimited(page);
  await page.click('#arenaLeaderboard');
  assert.match(await page.locator('#arenaLeaders').innerText(),/Competitive leader/);
  await page.selectOption('#arenaMonster2','fixture-water');
  assert.match(await page.locator('#arenaMonster').innerText(),/Emberfang · Lv\. 70 · Epic/);
  await page.click('#arenaRanked');
  await page.waitForFunction(()=>arenaTest.calls.some(c=>c.args.p_action==='online'));
  const admission=await page.evaluate(()=>arenaTest.calls.find(c=>c.args.p_action==='online'));
  assert.equal(admission.args.p_arg.mode,'competitive');
  assert.deepEqual(admission.args.p_arg.team,['fixture-fire','fixture-water']);
  assert.equal(admission.args.p_arg.stats,undefined);
  assert.equal(await page.locator('#arenaMode').isDisabled(),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('mobile Competitive resume shows real health above 100 and fits the viewport',async()=>{
 const{page,context,errors}=await visit('?account=1&resume=1');
 try{
  assert.equal(await page.locator('#arenaMode').inputValue(),'competitive');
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
  assert.equal(exit.args.p_arg.mode,'competitive');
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
  assert.equal(await page.locator('#arenaMonster').inputValue(),'fixture-fire');
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('desktop private invite and result dismissal retain the selected mode',async()=>{
 const{page,context,errors}=await visit('',false);
 try{
  await selectUnlimited(page);await loadMonster(page);
  
  await page.click('#arenaFriend');
  await page.waitForFunction(()=>document.querySelector('#arenaInviteValue')?.value==='ABCDEF123456'||document.querySelector('#arenaInviteCode')?.value==='ABCDEF123456');
  assert.match(await page.locator('#arenaMatchTitle').innerText(),/Competitive · Friend battle/);
  const invite=await page.evaluate(()=>arenaTest.calls.find(c=>c.args.p_action==='friend'));
  assert.equal(invite.args.p_arg.mode,'competitive');
  await page.click('#arenaExit');
  await page.waitForFunction(()=>document.querySelector('#arenaExit').textContent==='Dismiss result');
  assert.equal(await page.locator('#arenaMode').isDisabled(),true);
  await page.click('#arenaExit');
  await page.waitForFunction(()=>!document.querySelector('#arenaMode').disabled);
  assert.equal(await page.locator('#arenaMode').inputValue(),'competitive');
  await page.selectOption('#arenaMode','casual');
  await page.waitForFunction(()=>document.querySelector('#arenaRating').hidden);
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

test('new combat action list respects Signal, mode, item stock and turn lock on iPhone viewport',async()=>{
 const{page,context,errors}=await visit('?account=1&resume=1');
 try{
  await page.evaluate(()=>{
   Object.assign(arenaTest.match,{signal:20,enemySignal:35,overload:{charge:40,used:false},condition:'burn',actions:[
    {id:'physical',name:'Fang Strike',group:'moves',gain:20,available:true},
    {id:'energy',name:'Energy Burst',group:'moves',cost:35,available:false},
    {id:'Item:battery',name:'Signal Battery',group:'items',count:2,available:true},
    {id:'Surge',name:'Cinderheart Rush',group:'overload',available:false}
   ]}); void arenaTest.poll();
  });
  await page.waitForFunction(()=>!document.getElementById('arenaDynamicActions').hidden);
  assert.equal(await page.locator('#arenaLegacyActions').isVisible(),false);
  assert.match(await page.locator('#arenaSignalLine').innerText(),/20 \/ 100.*burn/);
  assert.ok(await page.locator('[data-arena-action="energy"]').isDisabled());
  assert.equal(await page.locator('[data-arena-action="physical"]').isDisabled(),false);
  await page.locator('#arenaDynamicActions summary').filter({hasText:'Battle items'}).click();
  assert.match(await page.locator('[data-arena-action="Item:battery"]').innerText(),/×2/);
  await page.locator('[data-arena-action="Item:battery"]').click();
  await page.waitForFunction(()=>arenaTest.match.locked);
  assert.ok(await page.locator('[data-arena-action="physical"]').isDisabled());
  assert.equal(await page.evaluate(()=>arenaTest.calls.filter(x=>x.args.p_action==='move').at(-1).args.p_arg.move),'Item:battery');
  await page.evaluate(()=>{arenaTest.match.mode='casual';arenaTest.match.locked=false;void arenaTest.poll()});
  await page.waitForFunction(()=>!document.querySelector('[data-arena-action="Item:battery"]'));
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('unranked beta keeps Competitive builds available but hides ratings and leaderboard',async()=>{
 const {page,context,errors}=await visit('?unranked=1');
 try{
  await page.selectOption('#arenaMode','competitive');
  await page.waitForFunction(()=>!document.querySelector('#arenaFriend').disabled);
  assert.equal(await page.locator('#arenaRating').isVisible(),false);
  assert.equal(await page.locator('#arenaLeaderboard').isVisible(),false);
  assert.match(await page.locator('#arenaModeDescription').innerText(),/no rating or rewards/);
  assert.match(await page.locator('#arenaMonster').innerText(),/Emberfang · Lv\. 70/);
  assert.ok(await page.locator('#arenaRanked').isEnabled());
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
