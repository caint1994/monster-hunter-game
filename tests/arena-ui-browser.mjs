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
 ai:{id:7,name:'Zara Vale',style:'Tactician',skill:4,favourite:'Emberfang',wins:2,losses:3,draws:1,
  look:{avatarV4:{version:1,choices:{sex:1,jacket:2,hair:4,hairColor:2,headgear:'cap'}}}},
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
const founders=fixtureParams.has('founders');
if(founders){
 arenaFixture.standing={name:'Eden',look:arenaFixture.ai.look,club:'North Shore',rating:1216,tier:'Platinum',rank:4,wins:12,losses:3,draws:1,played:16,winRate:75,streak:4,bestRating:1415,bestTier:'Diamond'};
 arenaFixture.leaders.competitive=Array.from({length:13},(_,i)=>({...arenaFixture.standing,
  name:'Player '+(i+1),rank:i+1,rating:1987-i,club:i===1?null:'Cloudwalk Patrol',tier:'Grandmaster',bestRating:2020,bestTier:'Scanborn Champion'}));
 arenaFixture.ai={...arenaFixture.ai,rating:1212,tier:'Platinum'};
 arenaFixture.aiAfterSeconds=20;
}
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
   if(arenaFixture.rankedError)return {error:arenaFixture.rankedError};
   const action=args.p_action;
   if(action==='read'&&arenaFixture.holdRead){
    arenaFixture.holdRead=false;
    await new Promise(resolve=>{arenaFixture.resumeRead=()=>{delete arenaFixture.resumeRead;resolve()};});
   }
   let mode=arenaFixture.match?.mode||args.p_arg.mode||'casual';
   if(['online','friend','join'].includes(action)&&!arenaFixture.match){
    arenaFixture.match=arenaFixture.createMatch(mode,'waiting');
    if(action==='online'&&mode==='casual')arenaFixture.match.searchSeconds=0;
    if(action==='online'&&mode==='competitive'&&founders){
     Object.assign(arenaFixture.match,{season:'Founders',searchSeconds:0,aiAfterSeconds:arenaFixture.aiAfterSeconds});
    }
    if(action==='friend'){arenaFixture.match.ranked=false;arenaFixture.match.channel='friend';arenaFixture.match.code='ABCDEF123456';}
   }
   if(action==='practice'&&arenaFixture.match){
    const m=arenaFixture.match;
    m.phase='active';
    if(!arenaFixture.joinRace){m.ai=m.aiOffer;m.opponent=m.ai.name;}
    delete m.aiOffer;delete m.searchSeconds;
    if(arenaFixture.lostResponse){arenaFixture.lostResponse=false;throw Error('Response dropped');}
   }
   if(action==='exit'&&arenaFixture.match){
    if(args.p_arg.phase==='waiting'&&arenaFixture.cancelRace){
     arenaFixture.match.phase='active';arenaFixture.cancelRace=false;
    }else if(arenaFixture.match.phase==='waiting')arenaFixture.match.phase='closed';
    else{arenaFixture.match.phase='done';arenaFixture.match.result='Defeat';}
   }
   if(action==='dismiss')arenaFixture.match=null;
   if(action==='move'&&arenaFixture.match){arenaFixture.match.locked=true;}
   const ladder=mode==='competitive'&&founders;
   return{data:{mode,rankingEnabled:!fixtureParams.has('unranked'),rating:arenaFixture.ratings[mode],rank:mode==='casual'?3:2,
    ...(ladder?{season:'Founders',standing:structuredClone(arenaFixture.standing)}:{}),
    leaders:ladder&&!args.p_arg.board?[]:arenaFixture.leaders[mode],match:structuredClone(arenaFixture.match)},error:null};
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
  .replace('</body>',`<script src="seeker-avatar.js"></script><script type="module">${fixture}\n${controller}\nwindow.arenaTest.ready=true;</script></body>`);
 server=createServer(async(request,response)=>{
  const path=new URL(request.url,'http://localhost').pathname;
  if(path==='/'||path==='/index.html'){
   response.writeHead(200,{'Content-Type':'text/html'});response.end(html);return;
  }
  const allowed=new Map([['/style.css','text/css'],['/battle-focus.css','text/css'],['/ai-seekers.css','text/css'],
   ['/seeker-avatar.js','application/javascript'],['/artwork/roster-v2/Emberfang.webp','image/webp'],
   ['/creature-motion.css','text/css'],['/artwork/scanborn-wordmark.webp','image/webp']]);
  if(/^\/assets\/seeker\/[a-z0-9]+\.webp$/.test(path))allowed.set(path,'image/webp');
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

async function searchCasual(page){
 await page.click('#arenaRanked');
 await page.waitForFunction(()=>!document.querySelector('#arenaCasualSearch').hidden&&!document.querySelector('#arenaExit').disabled);
}

async function updateSearch(page,seconds,offer=seconds>=20){
 await page.evaluate(async({seconds,offer})=>{
  arenaTest.match.searchSeconds=seconds;
  arenaTest.match.aiOffer=offer?arenaTest.ai:null;
  await arenaTest.poll();
 },{seconds,offer});
}

async function pauseSearchRead(page){
 await page.evaluate(()=>{arenaTest.holdRead=true;void arenaTest.poll()});
 await page.waitForFunction(()=>!!arenaTest.resumeRead);
}

test('iPhone Casual search shows timed stages and an optional AI Seeker without automatically starting practice',async()=>{
 const {page,context,errors}=await visit();
 try{
  await searchCasual(page);
  assert.match(await page.locator('#arenaSearchStage').innerText(),/near your level/);
  assert.equal(await page.locator('#arenaPracticeOffer').isVisible(),false);
  await updateSearch(page,10);
  assert.match(await page.locator('#arenaSearchStage').innerText(),/Widening/);
  await updateSearch(page,19,true);
  assert.equal(await page.locator('#arenaPractice').isVisible(),false,'An early profile cannot offer practice.');
  await updateSearch(page,20,false);
  assert.equal(await page.locator('#arenaPractice').isVisible(),false,'Time alone cannot offer practice.');
  await updateSearch(page,20);
  await page.waitForSelector('#arenaPracticePortrait canvas');
  const card=page.locator('#arenaPracticeOffer');
  for(const label of ['Zara Vale','Tactician','Skill 4/5','Emberfang','Your record'])assert.ok((await card.innerText()).includes(label));
  assert.deepEqual(await card.locator('dd').allTextContents(),['2','3','1']);
  await updateSearch(page,30);
  assert.match(await page.locator('#arenaSearchStage').innerText(),/Battle now or keep searching/);
  assert.match(await page.locator('#arenaElapsed').innerText(),/^0:3/);
  assert.equal(await page.locator('#arenaMatchDetails').isVisible(),false);
  if(process.env.ARENA_AI_SCREENSHOT_PATH)await page.screenshot({path:process.env.ARENA_AI_SCREENSHOT_PATH});
  for(const [width,height] of [[390,844],[320,568]]){
   await page.setViewportSize({width,height});
   const bounds=await page.locator('#liveSeekerLobby').evaluate(lobby=>{
    const r=lobby.getBoundingClientRect();
    return {left:r.left,right:r.right,scroll:lobby.scrollWidth,client:lobby.clientWidth};
   });
   assert.ok(bounds.left>=0&&bounds.right<=width&&bounds.scroll<=bounds.client,JSON.stringify(bounds));
   for(const id of ['arenaPractice','arenaKeepSearching','arenaExit']){
    const rect=await page.locator('#'+id).boundingBox();
    assert.ok(rect.height>=44&&rect.x>=0&&rect.x+rect.width<=width,JSON.stringify(rect));
    if(width===390)assert.ok(rect.y+rect.height<=height,JSON.stringify(rect));
   }
  }
  await page.click('#arenaKeepSearching');
  await updateSearch(page,65);
  assert.equal(await page.locator('#arenaPracticeOffer').isVisible(),false);
  assert.equal(await page.locator('#arenaPracticeReturn').isVisible(),true);
  assert.equal(await page.evaluate(()=>arenaTest.calls.some(c=>c.args.p_action==='practice')),false);
  await page.click('#arenaPracticeReturn');
  assert.ok(await page.locator('#arenaPracticeOffer').isVisible());
  await page.click('#arenaExit');
  await page.waitForFunction(()=>document.querySelector('#arenaExit').textContent==='Dismiss result');
  assert.equal(await page.locator('#arenaPracticeOffer').isVisible(),false);
  await page.click('#arenaExit');
  await searchCasual(page);
  await updateSearch(page,35);
  assert.ok(await page.locator('#arenaPracticeOffer').isVisible());
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('accepting during a read queues one verified practice request with the waiting ID, phase and turn',async()=>{
 const {page,context,errors}=await visit();
 try{
  await searchCasual(page);await updateSearch(page,25);
  await pauseSearchRead(page);
  await page.click('#arenaPractice');
  assert.ok(await page.locator('#arenaPractice').isDisabled());
  await page.evaluate(()=>arenaTest.resumeRead());
  await page.waitForFunction(()=>arenaTest.match.phase==='active'&&!document.querySelector('#arenaExit').disabled);
  const practice=await page.evaluate(()=>arenaTest.calls.filter(c=>c.args.p_action==='practice'));
  assert.equal(practice.length,1);
  assert.equal(practice[0].name,'seeker_squad_arena');
  assert.deepEqual(practice[0].args.p_arg,{mode:'casual',id:'22222222-2222-4222-8222-222222222222',phase:'waiting',turn:1});
  assert.equal(await page.locator('#arenaCasualSearch').isVisible(),false);
  assert.match(await page.locator('#arenaMatchTitle').innerText(),/AI Seeker/);
  assert.match(await page.locator('#arenaEnemyName').innerText(),/Zara Vale/);
  await page.click('[data-arena-move="Quick Strike"]');
  assert.equal(await page.evaluate(()=>arenaTest.calls.at(-1).args.p_action),'move');
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('a player joining during a poll or practice request wins the race and clears the AI offer',async()=>{
 for(const duringRead of [true,false]){
  const {page,context,errors}=await visit();
  try{
   await searchCasual(page);await updateSearch(page,31);
   if(duringRead)await pauseSearchRead(page);
   else await page.evaluate(()=>{arenaTest.joinRace=true;});
   await page.click('#arenaPractice');
   if(duringRead)await page.evaluate(()=>{arenaTest.match.phase='active';arenaTest.resumeRead()});
   await page.waitForFunction(()=>document.querySelector('#arenaExit').textContent==='Concede battle');
   assert.equal(await page.evaluate(()=>arenaTest.calls.filter(c=>c.args.p_action==='practice').length),duringRead?0:1);
   assert.equal(await page.locator('#arenaCasualSearch').isVisible(),false);
   assert.doesNotMatch(await page.locator('#arenaMatch').innerText(),/AI Seeker|Zara Vale/);
   assert.match(await page.locator('#arenaEnemyName').innerText(),/Fixture rival/);
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});

test('reconnect reads committed practice once and never resubmits a lost response',async()=>{
 const {page,context,errors}=await visit();
 try{
  await searchCasual(page);await updateSearch(page,24);
  await page.evaluate(async()=>{arenaTest.offline=true;await arenaTest.poll()});
  assert.ok(await page.locator('#arenaPractice').isDisabled());
  assert.match(await page.locator('#arenaSearchStage').innerText(),/Reconnecting/);
  await page.evaluate(async()=>{arenaTest.offline=false;await arenaTest.poll();arenaTest.lostResponse=true;});
  await page.click('#arenaPractice');
  await page.waitForFunction(()=>document.querySelector('#arenaSearchStage').textContent.includes('Reconnecting'));
  await page.evaluate(()=>arenaTest.poll());
  assert.equal(await page.locator('#arenaPracticeOffer').isVisible(),false);
  assert.equal(await page.evaluate(()=>arenaTest.calls.filter(c=>c.args.p_action==='practice').length),1);
  assert.match(await page.locator('#arenaEnemyName').innerText(),/Zara Vale/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('closing a pending search, a changed offer and a switched account cannot start stale practice',async()=>{
 const {page,context,errors}=await visit();
 try{
  await searchCasual(page);await updateSearch(page,28);
  await pauseSearchRead(page);await page.click('#arenaPractice');
  await page.getByRole('button',{name:'Back to Battles'}).click();
  await page.evaluate(()=>arenaTest.resumeRead());
  await page.waitForFunction(()=>!document.querySelector('#arenaLeaderboard').disabled);
  await page.locator('#liveSeekerArenaButton').evaluate(button=>button.click());
  await page.waitForFunction(()=>!document.querySelector('#arenaLeaderboard').disabled);
  await pauseSearchRead(page);await page.click('#arenaPractice');
  await page.evaluate(()=>{arenaTest.match.aiOffer={...arenaTest.ai,id:9,name:'New rival'};arenaTest.resumeRead()});
  await page.waitForFunction(()=>document.querySelector('#arenaPracticeName').textContent==='New rival');
  await page.evaluate(()=>{arenaTest.user.id='33333333-3333-4333-8333-333333333333';arenaTest.match=null;});
  await page.click('#arenaPractice');
  await page.waitForFunction(()=>document.querySelector('#arenaMatch').hidden);
  assert.equal(await page.evaluate(()=>arenaTest.calls.some(c=>c.args.p_action==='practice')),false);
  assert.equal(await page.evaluate(()=>arenaTest.calls.at(-1).args.p_arg.id),undefined);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('Legacy Competitive and friend waiting rooms ignore even an unexpected AI offer',async()=>{
 for(const friend of [true,false]){
  const {page,context,errors}=await visit();
  try{
   if(!friend)await selectUnlimited(page);
   await page.click(friend?'#arenaFriend':'#arenaRanked');
   await page.waitForFunction(()=>arenaTest.match?.phase==='waiting');
   await updateSearch(page,35);
   assert.equal(await page.locator('#arenaCasualSearch').isVisible(),false);
   assert.ok(await page.locator('#arenaPractice').isDisabled());
   assert.match(await page.locator('#arenaMatchTitle').innerText(),friend?/Friend battle/:/Competitive/);
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});

async function chooseFounders(page){
 await page.selectOption('#arenaMode','competitive');
 await page.waitForFunction(()=>!document.querySelector('#foundersSummary').hidden&&!document.querySelector('#arenaRanked').disabled);
}

async function enterFounders(page){
 await chooseFounders(page);
 await page.click('#arenaRanked');
 await page.waitForFunction(()=>!document.querySelector('#arenaCasualSearch').hidden&&!document.querySelector('#arenaExit').disabled);
}

async function checkLobbyWidth(page){
 const layout=await page.locator('#liveSeekerLobby').evaluate(dialog=>{
  const {left,right}=dialog.getBoundingClientRect();
  return {fits:left>=0&&right<=innerWidth&&dialog.scrollWidth<=dialog.clientWidth,width:innerWidth,scroll:dialog.scrollWidth,client:dialog.clientWidth};
 });
 assert.ok(layout.fits,JSON.stringify(layout));
}

test('Founders shows the private standing and public profile notice, opens paged real-player standings on demand and keeps the selected squad',async()=>{
 const {page,context,errors}=await visit('?founders');
 try{
  await chooseFounders(page);
  assert.equal(await page.locator('#foundersTier').innerText(),'Platinum');
  assert.equal(await page.locator('#foundersRating').innerText(),'1,216');
  assert.equal(await page.locator('#foundersPosition').innerText(),'Global #4');
  assert.match(await page.locator('#foundersStats').innerText(),/12W · 3L · 1D · 75% wins · Streak 4/);
  assert.match(await page.locator('#foundersProgress').innerText(),/184 to Diamond/);
  assert.match(await page.locator('#foundersNotice').innerText(),/AI Seekers affect your rating.*nickname, avatar, club and results/);
  assert.equal(await page.locator('#foundersTiers dt').count(),8);
  assert.equal(await page.evaluate(()=>arenaTest.calls.some(c=>c.args.p_arg.board)),false);
  await checkLobbyWidth(page);
  if(process.env.ARENA_FOUNDERS_SCREENSHOTS)await page.screenshot({path:process.env.ARENA_FOUNDERS_SCREENSHOTS+'-lobby.png'});
  await page.selectOption('#arenaMonster2','fixture-water');
  await page.evaluate(()=>{arenaTest.leaders.competitive[10].name='<b>Text only</b>';arenaTest.leaders.competitive[10].club='S'.repeat(34);arenaTest.leaders.competitive[11].tier='Scanborn Champion';});
  await page.click('#arenaLeaderboard');
  await page.waitForSelector('#arenaLeaders canvas');
  assert.equal(await page.locator('#arenaLobbySetup').isVisible(),false);
  assert.equal(await page.locator('#arenaLeaders li').count(),10);
  assert.match(await page.locator('#foundersBoardInfo').innerText(),/Top 50 players.+#4.+Diamond 1,415/);
  const topRow=await page.locator('#arenaLeaders li').first().innerText();
  for(const text of ['Player 1','Cloudwalk Patrol','1,987','Grandmaster','75% wins','Streak 4','Best Scanborn Champion 2,020'])assert.ok(topRow.includes(text),topRow);
  assert.match(await page.locator('#arenaLeaders li').nth(1).innerText(),/No club/);
  if(process.env.ARENA_FOUNDERS_SCREENSHOTS)await page.screenshot({path:process.env.ARENA_FOUNDERS_SCREENSHOTS+'-board.png'});
  await page.click('#foundersNext');
  assert.equal(await page.locator('#arenaLeaders li').count(),3);
  assert.equal(await page.locator('#arenaLeaders b').count(),0);
  assert.match(await page.locator('#arenaLeaders').textContent(),/<b>Text only<\/b>/);
  assert.ok(await page.locator('#foundersNext').isDisabled());
  // A platform's default font can make Grandmaster wider than 85px.
  // Repeat the checks with wider lettering even on narrow-font runners.
  for(const spacing of ['normal','1.4px']){
   await page.locator('#arenaLeaders').evaluate((el,value)=>{el.style.letterSpacing=value;},spacing);
   for(const width of [320,390,430]){
    await page.setViewportSize({width,height:844});
    await checkLobbyWidth(page);
    const rows=await page.locator('#arenaLeaders .founders-score span').evaluateAll(nodes=>nodes.map(n=>{
     const pos=new Range();pos.selectNodeContents(n);
     return {lines:pos.getClientRects().length,fits:n.parentNode.scrollWidth<=n.parentNode.clientWidth};
    }));
    assert.deepEqual(rows,[{lines:1,fits:true},{lines:2,fits:true},{lines:1,fits:true}]);
   }
  }
  await page.click('#foundersPrev');
  assert.ok(await page.locator('#foundersPrev').isDisabled());
  const reads=await page.evaluate(()=>arenaTest.calls.filter(c=>c.args.p_arg.board));
  assert.equal(reads.length,1);assert.equal(reads[0].args.p_action,'read');
  await page.click('#foundersReturn');
  assert.equal(await page.locator('#arenaMonster2').inputValue(),'fixture-water');
  assert.equal(await page.locator('#arenaLeaders').textContent(),'');
  await page.selectOption('#arenaMode','casual');
  assert.equal(await page.locator('#foundersSummary').isVisible(),false);
  assert.equal(await page.locator('#arenaLeaderboard').isVisible(),false);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('Founders handles an empty leaderboard, first placement, zero rating and account changes',async()=>{
 const {page,context,errors}=await visit('?founders');
 try{
  await page.evaluate(()=>{
   arenaTest.leaders.competitive=[];
   Object.assign(arenaTest.standing,{rank:null,rating:1000,tier:'Gold',bestTier:'Gold',bestRating:1000});
  });
  await chooseFounders(page);
  assert.match(await page.locator('#foundersPosition').innerText(),/Awaiting/);
  await page.click('#arenaLeaderboard');
  await page.waitForSelector('#arenaLeaders .founders-empty');
  assert.ok(await page.locator('#foundersPages').isHidden());
  await page.click('#foundersReturn');
  await page.evaluate(()=>Object.assign(arenaTest.standing,{tier:'Bronze',rating:0}));
  await page.click('#arenaLoad');
  await page.waitForFunction(()=>document.querySelector('#foundersRating').textContent==='0');
  await page.evaluate(()=>{arenaTest.user=null;});
  await page.click('#arenaLoad');
  await page.waitForFunction(()=>document.querySelector('#foundersSummary').hidden);
  assert.equal(await page.locator('#foundersStats').textContent(),'');
  assert.ok(await page.locator('#arenaLeaderboardPanel').isHidden());
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('Founders waits for the ranked AI threshold, explains the rating risk and sends only the room reference on acceptance',async()=>{
 const {page,context,errors}=await visit('?founders');
 try{
  await enterFounders(page);
  const join=await page.evaluate(()=>arenaTest.calls.find(c=>c.args.p_action==='online').args.p_arg);
  assert.equal(join.season,'Founders');
  assert.equal(join.rating,undefined);
  assert.equal(join.board,undefined);
  assert.match(await page.locator('#arenaSearchStage').innerText(),/near your rating/);
  await updateSearch(page,10);
  assert.match(await page.locator('#arenaSearchStage').innerText(),/Widening/);
  await updateSearch(page,19,true);
  assert.ok(await page.locator('#arenaPracticeOffer').isHidden());
  await updateSearch(page,20);
  await page.waitForSelector('#arenaPracticePortrait canvas');
  assert.match(await page.locator('#arenaOpponentType').innerText(),/AI Seeker · Ranked/i);
  assert.match(await page.locator('#arenaPracticeStyle').innerText(),/Platinum.*1,212/);
  assert.match(await page.locator('#arenaSearchDetail').innerText(),/rating is at stake/);
  assert.doesNotMatch(await page.locator('#arenaCasualSearch').innerText(),/practice|unranked/i);
  await checkLobbyWidth(page);
  if(process.env.ARENA_FOUNDERS_SCREENSHOTS)await page.screenshot({path:process.env.ARENA_FOUNDERS_SCREENSHOTS+'-search.png'});
  await page.click('#arenaKeepSearching');
  assert.ok(await page.locator('#arenaPracticeOffer').isHidden());
  await page.click('#arenaPracticeReturn');
  await pauseSearchRead(page);await page.click('#arenaPractice');await page.evaluate(()=>arenaTest.resumeRead());
  await page.waitForFunction(()=>arenaTest.match?.phase==='active');
  assert.deepEqual(await page.evaluate(()=>arenaTest.calls.filter(c=>c.args.p_action==='practice').map(c=>c.args.p_arg)),
   [{mode:'competitive',id:'22222222-2222-4222-8222-222222222222',phase:'waiting',turn:1}]);
  assert.match(await page.locator('#arenaMatchTitle').innerText(),/Founders · Ranked AI Seeker/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('Founders follows the server’s delayed or human-only queue and ignores a pending offer if a player joins',async()=>{
 for(const delay of [35,60,null]){
  const {page,context,errors}=await visit('?founders');
  try{
   await page.evaluate(n=>{arenaTest.aiAfterSeconds=n;},delay);
   await enterFounders(page);
   await updateSearch(page,delay===null?120:delay-1,true);
   assert.ok(await page.locator('#arenaPracticeOffer').isHidden());
   if(delay===null){
    assert.match(await page.locator('#arenaSearchDetail').innerText(),/Only human/);
    assert.ok(await page.locator('#arenaSearchTrack').isHidden());
   }else{
    await updateSearch(page,delay);
    assert.ok(await page.locator('#arenaPracticeOffer').isVisible());
    await pauseSearchRead(page);await page.click('#arenaPractice');
    await page.evaluate(()=>{arenaTest.match.phase='active';arenaTest.resumeRead();});
    await page.waitForFunction(()=>document.querySelector('#arenaExit').textContent==='Concede battle');
    assert.match(await page.locator('#arenaEnemyName').innerText(),/Fixture rival/);
   }
   assert.equal(await page.evaluate(()=>arenaTest.calls.some(c=>c.args.p_action==='practice')),false);
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});

test('Competitive friend invitations stay unranked and never submit the season or request the board',async()=>{
 const {page,context,errors}=await visit('?founders');
 try{
  await chooseFounders(page);await page.click('#arenaFriend');
  await page.waitForFunction(()=>arenaTest.match?.phase==='waiting');
  await updateSearch(page,90,true);
  assert.ok(await page.locator('#arenaCasualSearch').isHidden());
  assert.ok(await page.locator('#arenaPractice').isDisabled());
  assert.equal(await page.evaluate(()=>arenaTest.calls.some(c=>c.args.p_arg.season||c.args.p_arg.board)),false);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test('Ranked eligibility errors use safe instructions and never echo database or profile values',async()=>{
 const {page,context,errors}=await visit('?founders');
 try{
  await chooseFounders(page);
  await page.evaluate(()=>{arenaTest.rankedError={code:'22023',message:'Private profile data test@example.invalid'};});
  await page.click('#arenaRanked');
  await page.waitForFunction(()=>document.querySelector('#arenaOnlineStatus').textContent.includes('Refresh your collection'));
  assert.doesNotMatch(await page.locator('#liveSeekerLobby').innerText(),/private profile|example.invalid/i);
  assert.ok(await page.locator('#arenaRanked').isEnabled());
  assert.ok(await page.locator('#arenaMatch').isHidden());
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
