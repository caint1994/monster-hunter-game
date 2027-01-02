import registerTest, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname } from 'node:path';

const require = createRequire(new URL('./gifting/package.json', import.meta.url));
const { chromium, webkit, firefox, devices } = require('playwright');
const engineName = process.env.SCANBORN_TEST_ENGINE || 'chromium';
const engine = { chromium, webkit, firefox }[engineName];
assert.ok(engine?.launch, 'Supported engine');
// The original WebKit command retains its three round-robin groups. Without
// either variable a local run still registers every case for the engine.
const legacy = process.env.SCANBORN_WEBKIT_SHARD;
if (legacy) assert.ok(engineName === 'webkit' && /^[123]$/.test(legacy) && !process.env.SCANBORN_DEVICE_SHARD, 'Invalid WebKit shard');
const shard = process.env.SCANBORN_DEVICE_SHARD || (legacy ? legacy+'/3' : '1/1');
assert.match(shard, /^[1-9]\d*\/[1-9]\d*$/, 'Expected SCANBORN_DEVICE_SHARD=index/count');
const [index, count] = shard.split('/').map(Number);
assert.ok(index <= count && count <= 256, 'Invalid device shard');
const loads = Array(count).fill(0);
function test(name, options, run) {
 // Assign each expanded device case to exactly one worker, in declaration
 // order. The longest battles in PR #255 cost several times a navigation
 // test. Weights affect scheduling only, never the test or its timeout.
 const worker = loads.indexOf(Math.min(...loads));
 const longBattle = /Oaklord warns|Thundoraptor warns|Frostlock,|Skyreach, Flight|Ironveil, Flight/.test(name);
 loads[worker] += legacy ? 1 : longBattle ? 4 : options.timeout > 120000 ? 3 : 1;
 if (worker === index - 1) return registerTest(name, options, run);
}
const root = new URL('../', import.meta.url);
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript', '.mjs':'text/javascript', '.webp':'image/webp', '.png':'image/png', '.jpg':'image/jpeg', '.svg':'image/svg', '.mp3':'audio/mpeg', '.ogg':'audio/ogg', '.mp4':'video/mp4', '.ttf':'font/ttf' };
let server, browser, origin;
before(async () => {
 server = createServer(async (req, res) => {
  const pathname = new URL(req.url, 'http://local').pathname;
  if (!/^\/[a-zA-Z0-9_./-]+$/.test(pathname) || pathname.includes('..') || !types[extname(pathname)]) { res.writeHead(404).end(); return; }
  try {
   const bytes=await readFile(new URL(pathname.slice(1), root));
   res.writeHead(200, {'Content-Type':types[extname(pathname)]}); res.end(bytes);
  } catch { res.writeHead(404).end(); }
 });
 await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
 origin = 'http://127.0.0.1:'+server.address().port;
 const executablePath=process.env.SCANBORN_BROWSER_BINARY;
 browser = await engine.launch({headless:true,...(executablePath?{executablePath}:{}),...(engineName==='chromium'?{args:['--no-sandbox','--disable-dev-shm-usage']}: {})});
});
after(async()=>{await browser?.close(); if(server) await new Promise(resolve=>server.close(resolve));});

const profiles = engineName==='webkit'
 ? [['Small iPhone', {...devices['iPhone SE'],viewport:{width:320,height:568}}],['iPhone portrait', {...devices['iPhone 13'],viewport:{width:390,height:844}}],['iPhone landscape',{...devices['iPhone 13'],viewport:{width:844,height:390}}]]
 : engineName==='firefox' ? [['Desktop Firefox',{viewport:{width:1366,height:768}}]]
 : [['Compact mobile',{viewport:{width:320,height:568},isMobile:true,hasTouch:true,deviceScaleFactor:2}],
    ['Android portrait',{...devices['Pixel 7'],viewport:{width:412,height:839}}],
    ['Android landscape',{...devices['Pixel 7'],viewport:{width:839,height:412}}],
    ['Desktop Chromium',{viewport:{width:1366,height:768}}]];
const scannerMock = `window.Html5QrcodeSupportedFormats={EAN_13:0,EAN_8:1,UPC_A:2,UPC_E:3};
 window.Html5Qrcode=class {
 async start(){throw new DOMException('Permission denied','NotAllowedError')}
 async stop(){} async clear(){}
 };`;
const cloudMock = `let session=null;
 const auth={onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}},async getSession(){return {data:{session}}},async getUser(){return {data:{user:null}}},async resetPasswordForEmail(){return {error:null}}};
 export function connectCloud(){return {client:{auth},transport:{}}};`;
async function isolate(context,view='classic') {
 // Existing district cases exercise the Classic HUD and its original crossings.
 // 3D and switching tests below use the same guest account and network fixtures.
 if(view==='classic')await context.addInitScript(()=>{
  if(window===window.top&&localStorage.getItem('scanborn.story.view')===null)localStorage.setItem('scanborn.story.view','classic');
 });
 await context.route('**/*',route=>{
  const url=route.request().url();
  if(url.endsWith('/rest/v1/rpc/scanborn_first_hunt_v2'))return route.fulfill({json:{starterId:null,familyId:'water',name:'Tideclaw',radiant:false}});
  if(url.includes('html5-qrcode@')) return route.fulfill({contentType:'text/javascript',body:scannerMock});
  if(url.includes('/@supabase/supabase-js@'))return route.fulfill({contentType:'text/javascript',body:'export function createClient(){}'});
  if(url.startsWith(origin+'/cloud-save.mjs') && route.request().frame().url().startsWith(origin+'/account.html'))return route.fulfill({contentType:'text/javascript',body:cloudMock});
  return url.startsWith(origin+'/')?route.continue():route.abort();
 });
}
const collection=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('monsterCollection')||'[]'));
// Wait for actual artwork, not just a mounted reader or caption fallback.
// Consecutive parts can share a scene number and replace the host immediately.
async function readComic(frame,scene,panel,check){
 const host=frame.locator('#scanborn-comic[data-scene="'+scene+'"]');
 await host.waitFor({state:'visible'});
 const reader=await host.elementHandle();
 await frame.waitForFunction(node=>{
  const root=node.shadowRoot,box=root?.getElementById('loading');
  if(box?.classList.contains('read'))throw Error('Comic '+node.dataset.panel+': '+box.dataset.reason);
  return box?.hidden&&root.getElementById('art')?.style.visibility==='visible';
 },reader,{polling:80});
 if(panel)assert.equal(await host.getAttribute('data-panel'),panel);
 if(check)await check(host);
 await host.locator('#skip').click();
 await frame.waitForFunction(node=>!node.isConnected,reader);
 await reader.dispose();
}
async function noOverflow(page,label) {
 const actual=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth}));
 assert.ok(actual.width<=actual.viewport+1,label+' horizontal overflow: '+JSON.stringify(actual));
}
// Hiding the loading header expands the iframe. WebKit can expose story-ready
// before the next resize updates the canvas and its logical button coordinates.
async function readyClassicFrame(page) {
 await page.locator('#lostChartDialog.story-ready').waitFor({state:'visible'});
 const frame=page.frames().find(f=>f.url().includes('/chart/index.html'));
 await frame.waitForFunction(()=>{
  const viewport=window.frameElement.getBoundingClientRect();
  const canvas=screenEl.getBoundingClientRect();
  return W>0&&H>0&&W===Math.round(viewport.width)&&H===Math.round(viewport.height)&&
    W===Math.round(canvas.width)&&H===Math.round(canvas.height);
 });
 return frame;
}
// Each guardian fixture has one healthy partner. Re-read its saved level so a
// rematch checks both the newly earned EXP and the unchanged guardian level.
async function confirmGuardian(page,press,level) {
 const prompt=page.locator('#guardianPrompt');
 await prompt.waitFor({state:'visible'});
 const [partner]=await collection(page);
 assert.equal(await prompt.locator('#guardianLevel').textContent(),'Lv. '+level);
 assert.equal(await prompt.locator('#guardianAverage').textContent(),'Lv. '+partner.level);
 for(const id of ['guardianTrain','guardianTeam','guardianBack','guardianFight']){
  const action=prompt.locator('#'+id);
  assert.ok(await action.isVisible()&&await action.isEnabled(),id);
 }
 await noOverflow(page,'Guardian warning');
 await press(prompt.locator('#guardianFight'));
 await prompt.waitFor({state:'hidden'});
}
async function section(page,id) {
 await page.evaluate(id=>window.showSection(id),id);
 await page.locator('#'+id).waitFor({state:'visible'});
 await noOverflow(page,id);
}
test(engineName+' / new guest enters the story, opens the real Bag and returns to the same world',{timeout:90000},async()=>{
 const [,options]=profiles.find(([,profile])=>profile.viewport.width===390)||profiles[0];
 const context=await browser.newContext(options);
 try {
  await isolate(context);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const dialog=page.locator('#lostChartDialog');
  const iframe=dialog.locator('iframe');
  const story=page.frameLocator('#lostChartDialog iframe');
  const world=story.locator('canvas#world');
  const menu=story.locator('#seekerMenu');
  const bag=menu.locator('[data-field="bag"]');
  await dialog.waitFor({state:'visible'});
  await iframe.waitFor({state:'visible'});
  await world.waitFor({state:'visible'});
  assert.match(await world.getAttribute('aria-label'),/map/i);
  const original=await world.elementHandle();
  assert.equal(await menu.isVisible(),false);
  await world.press('Escape');
  await menu.waitFor({state:'visible'});
  await bag.click();
  await dialog.waitFor({state:'hidden'});
  await page.locator('#inventorySection').waitFor({state:'visible'});
  await noOverflow(page,'story Bag');
  await page.locator('#storyReturn').click();
  await dialog.waitFor({state:'visible'});
  await iframe.waitFor({state:'visible'});
  await world.waitFor({state:'visible'});
  // A replacement frame would lose the current tile and fail this identity check.
  assert.ok(await original.evaluate(node=>node.isConnected&&node===document.getElementById('world')));
  await menu.waitFor({state:'hidden'});
  await world.press('Escape');
  await menu.waitFor({state:'visible'});
  await bag.press('Escape');
  await menu.waitFor({state:'hidden'});
  assert.equal(await dialog.isVisible(),true);
  assert.equal(await world.isVisible(),true);
  assert.deepEqual(await collection(page),[]);
  assert.deepEqual(errors,[]);
 } finally {await context.close();}
});

for(const view of ['classic','3d'])test(engineName+' / '+view+' / Lyra First Hunt and Riven victory return to the same world',{timeout:240000},async()=>{
 const [,options]=profiles.find(([,profile])=>profile.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:engineName==='webkit'?'no-preference':'reduce'});
 try {
  await isolate(context,view);
  await context.addInitScript(()=>{
   const report=(type,event)=>console.debug('SCANBORN_TUTORIAL_DIAGNOSTIC '+JSON.stringify({
    type,path:location.pathname,message:event.message||event.reason?.message||'',name:event.error?.name||event.reason?.name||'',
    filename:event.filename||'',line:event.lineno||0,stack:event.error?.stack||event.reason?.stack||'',reason:String(event.reason??'')
   }));
   window.addEventListener('error',event=>{if(event instanceof ErrorEvent)report('error',event)});
   window.addEventListener('unhandledrejection',event=>report('rejection',event));
  });
  const page=await context.newPage(),errors=[];
  let phase='opening story';
  page.on('console',message=>{if(message.text().startsWith('SCANBORN_TUTORIAL_DIAGNOSTIC '))console.log(phase,message.text())});
  page.on('pageerror',error=>errors.push({phase,name:error.name,message:error.message,stack:error.stack}));
  page.setDefaultTimeout(20000);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const dialog=page.locator('#lostChartDialog');
  await dialog.locator('iframe').waitFor({state:'visible'});
  await page.locator('#lostChartDialog.story-ready').waitFor({state:'visible'});
  const frame=page.frames().find(f=>f.url().includes('/chart/index.html'));
  assert.ok(frame);
  assert.equal(await frame.evaluate(()=>chartHost.world3D),view==='3d');
  const world=frame.locator('#world');
  const original=await world.elementHandle();
  if(view==='3d')await readComic(frame,0,'opening0');
  // Start inside the lab. Follow the real route to Riven from Lyra's card.
  // Neither progress nor collection records nor battle outcomes are injected.
  phase='walking to Lyra';
  await frame.evaluate(()=>{place('lab',7,10,'up');go('lab')});
  async function meetLyra(){
   if(view==='3d'){
    await readComic(frame,0,'opening5');
    await readComic(frame,1,'opening6');
    await readComic(frame,2,'2.0',async()=>{
     assert.deepEqual(await frame.evaluate(()=>[guideTile,beings().filter(a=>a.kind==='labGuide').length]),[null,1]);
     assert.equal(await frame.evaluate(()=>progress.stage),0);
    });
   }else{
    await frame.waitForFunction(()=>modal?.type==='dialogue'&&modal.who==='lyra');
    assert.match(await frame.evaluate(()=>modal.lines.join(' ')),/wild Tideclaw.*gold scarf.*Tap\. Tap\..*scanner/i);
    assert.deepEqual(await frame.evaluate(()=>[guideTile,beings().filter(a=>a.kind==='labGuide').length]),[null,1]);
    for(let i=0;i<3;i++)await world.press('e');
   }
  }
  await meetLyra();
  await dialog.waitFor({state:'hidden'});
  await page.locator('#firstHuntSection').waitFor({state:'visible'});
  assert.deepEqual(await collection(page),[]);
  // Cancel before collecting: the player must still be at the tutorial.
  phase='cancelling First Hunt';
  await page.locator('#storyReturn').click();
  await dialog.waitFor({state:'visible'});
  assert.equal(await frame.evaluate(()=>progress.stage),0);
  await frame.evaluate(()=>go('lab'));
  await meetLyra();
  await page.locator('#firstHuntSection').waitFor({state:'visible'});
  phase='collecting a Radiant starter';
  await page.route('**/rest/v1/rpc/scanborn_first_hunt_v2',route=>route.fulfill({json:{
   starterId:'54563eef-855e-4f4e-bc77-a187fa078f9d',familyId:'pangavolt',name:'Pangavolt',radiant:true,token:'156b8ffa-df18-4515-b38b-8e165b1af76e'
  }}));
  await page.locator('#scanFirstHunt').click();
  await page.locator('#scannerRevealDialog').waitFor({state:'visible'});
  const starter=await collection(page);
  assert.equal(starter.length,1);assert.equal(starter[0].barcode,'FIRST-HUNT-54563eef-855e-4f4e-bc77-a187fa078f9d');
  assert.equal(starter[0].name,'Pangavolt');assert.equal(starter[0].rarity,'Common');
  assert.equal(starter[0].radiant,true);assert.equal(starter[0].level,1);
  phase='returning to Lyra';
  await page.locator('#scannerRevealNext').click();
  await dialog.waitFor({state:'visible'});
  if(view==='3d')await readComic(frame,2,'2.7',async host=>{
   await host.locator('#next').click();
   await host.locator('#words').filter({hasText:/Pangavolt/}).waitFor({state:'attached'});
  });
  await frame.waitForFunction(()=>progress.stage===1&&modal?.type==='found'&&modal.owned===true);
  assert.equal(await frame.evaluate(()=>modal.name),'Pangavolt');
  assert.equal(await frame.evaluate(()=>modal.radiant),true);
  assert.ok(await original.evaluate(node=>node.isConnected&&node===document.getElementById('world')));
  const press=(target,position)=>options.hasTouch?target.tap({position}):target.click({position});
  async function chooseStarterAction(label){
   const point=await frame.waitForFunction(label=>{
    if(scene!=='lab'||modal?.type!=='found')return;
    const button=buttons.find(b=>b.label===label);
    return button&&{x:button.x+button.w/2,y:button.y+button.h/2};
   },label);
   await press(world,await point.jsonValue());
  }
  phase='opening the regular scanner before Riven';
  await chooseStarterAction('Scan another barcode');
  await dialog.waitFor({state:'hidden'});
  await page.locator('#scannerSection #startButton').waitFor({state:'visible'});
  assert.equal(await page.locator('#firstHuntSection').isVisible(),false);
  assert.equal(await page.locator('#firstHuntCameraGuide').isVisible(),false);
  await noOverflow(page,'Scanner before Riven');
  phase='returning to the starter choices without scanning';
  await press(page.locator('#storyReturn'));
  await dialog.waitFor({state:'visible'});
  await frame.waitForFunction(()=>modal?.type==='found');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.stage,modal.owned,modal.name,modal.radiant]),
   ['lab',1,true,'Pangavolt',true]);
  assert.deepEqual(await collection(page),starter);
  assert.ok(await original.evaluate(node=>node.isConnected&&node===document.getElementById('world')));
  phase='following Lyra’s route to the arena';
  await chooseStarterAction('Continue to Riven');
  await frame.waitForFunction(()=>scene==='arena');
  assert.deepEqual(await frame.evaluate(()=>[progress.stage,JSON.parse(chartHost.read()).stage]),[1,1]);
  assert.deepEqual(await frame.evaluate(()=>[playerPartner(),chartHost.party().order.length,
   new Set([player,follower,guideTile].map(keyFor)).size,walkable(guideTile.x,guideTile.y)]),['Radiant Pangavolt',1,3,true]);
  assert.equal(await page.locator('#battleArena').isVisible(),false,'Travel must not start the fight');
  assert.deepEqual(await collection(page),starter);
  phase='accepting First watch';
  const visitLookout=async target=>{
   await target.evaluate(()=>{closePanel();place('city',22,22,'left');go('residentA')});
   await target.locator('#townPanel').waitFor({state:'visible'});
  };
  await visitLookout(frame);
  await frame.getByRole('button',{name:'Accept request',exact:true}).click();
  await frame.locator('#townPanel .cross').click();
  phase='walking to Riven';
  await frame.evaluate(()=>{closePanel();place('arena',7,10,'up');go('arena')});
  if(view==='3d')await readComic(frame,3,'3.0');
  else{
   await frame.waitForFunction(()=>modal?.type==='dialogue'&&modal.who==='riven');
   assert.match(await frame.evaluate(()=>modal.lines[0]),/you and Radiant Pangavolt/);
   for(let i=0;i<2;i++)await world.press('e');
  }
  phase='Riven battle';
  const battle=page.locator('#battleArena');
  await dialog.waitFor({state:'hidden'});
  await battle.waitFor({state:'visible'});
  await noOverflow(page,'Riven battle');
  for(const id of ['overloadPanel','fieldMenu','turnTactics','playerBattleMonster','enemyBattleMonster','battleControls']){
   await battle.locator('#'+id).waitFor({state:'visible'});
  }
  assert.match(await page.locator('#battleLog').textContent(),/Riven.*Emberfang/);
  assert.match(await page.locator('#playerBattleMonster').textContent(),/Pangavolt/i);
  assert.match(await page.locator('#attackButton').textContent(),/QUARRY CLAW/);
  assert.match(await page.locator('#elementalButton').textContent(),/ARC LASH/);
  // Take real turns in the same Arena used by Standard. Never bypass the
  // final attack, the creature animations or the normal item / XP save path.
  const result=page.locator('#battleResult');
  // WebKit can resolve a tap before the corresponding click has been processed.
  // Only select another move once the turn has actually advanced and unlocked.
  let previousTurn=null;
  for(let i=0;i<25;i++){
   await page.waitForFunction(previous=>document.getElementById('battleResult').style.display==='block'||
     (document.getElementById('battleTurnText').textContent!==previous&&
      document.getElementById('battleArena').getAttribute('aria-busy')!=='true'&&
      !document.getElementById('attackButton').disabled),previousTurn,{timeout:45000});
   if(await result.isVisible())break;
   previousTurn=await page.locator('#battleTurnText').textContent();
   const charged=page.locator('#elementalButton');
   await press(await charged.isEnabled()?charged:page.locator('#attackButton'));
  }
  await result.waitFor({state:'visible'});
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).stage),2);
  assert.deepEqual(await result.locator('#battleResultOverview strong').allTextContents(),['+34','+20 HC','+10','0']);
  const trained=await collection(page);
  assert.equal(trained.length,1);
  assert.equal(trained[0].barcode,starter[0].barcode);
  assert.equal(trained[0].xp,starter[0].xp+34);
  assert.equal(trained[0].masteryWins,1);
  phase='Riven victory exit';
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  await battle.waitFor({state:'hidden'});
  await dialog.waitFor({state:'visible'});
  if(view==='3d'){
   await readComic(frame,3,'3.9');
   await frame.waitForFunction(()=>progress.stage===2&&modal?.type==='scan'&&Number.isInteger(modal.index),null,{timeout:45000});
   assert.deepEqual(await frame.evaluate(()=>progress.lit),[]);
  }else await frame.waitForFunction(()=>progress.stage===2&&modal?.type==='dialogue'&&modal.who==='riven');
  assert.ok(await original.evaluate(node=>node.isConnected&&node===document.getElementById('world')));
  assert.equal(await frame.locator('#frame').evaluate(el=>el.inert),false);
  assert.deepEqual(await collection(page),trained);
  phase='reporting the battle win';
  await visitLookout(frame);
  await frame.getByRole('button',{name:'Complete request',exact:true}).click();
  assert.match(await frame.locator('#townPanel').textContent(),/1 \/ 1\s+·\s+Complete/);
  phase='reloading completed tutorial';
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#lostChartDialog.story-ready').waitFor({state:'visible'});
  const restored=page.frames().find(f=>f.url().includes('/chart/index.html'));
  assert.equal(await restored.evaluate(()=>progress.stage),2);
  await visitLookout(restored);
  assert.match(await restored.locator('#townPanel').textContent(),/1 \/ 1\s+·\s+Complete/);
  assert.equal(await restored.getByRole('button',{name:'Complete request'}).count(),0);
  assert.deepEqual(await collection(page),trained);
  assert.deepEqual(errors,[]);
 } finally {await context.close();}
});

for (const [label,options] of profiles) {
 test(engineName+' / '+label+': one Menu press opens only the Seeker menu',{timeout:90000},async()=>{
  const context=await browser.newContext({...options,reducedMotion:'reduce'});
  try{
   await isolate(context);
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
   await page.locator('#lostChartDialog.story-ready').waitFor({state:'visible'});
   const frame=page.frames().find(f=>f.url().includes('/chart/index.html'));
   const world=frame.locator('#world'),menu=frame.locator('#seekerMenu'),panel=frame.locator('#townPanel');
   const press=(target,position)=>options.hasTouch?target.tap({position}):target.click({position});
   // Use real input at the drawn icon, including the compatibility click after touchend.
   async function openMenu(){
    const icon=await frame.waitForFunction(()=>{
     const b=buttons.find(b=>b.label==='menu');
     return b&&{x:b.x+b.w/2,y:b.y+b.h/2};
    });
    await press(world,await icon.jsonValue());
    await menu.waitFor({state:'visible',timeout:4000});
    assert.equal(await panel.isVisible(),false,'Opening Menu must not select an option');
   }
   for(const [tab,key,heading] of [['map','town','Genesis City'],['team','squad','My team']]){
    await openMenu();
    assert.deepEqual(await menu.locator('#fieldList [data-field]').evaluateAll(items=>items.map(i=>i.dataset.field)),
      ['scanner','team','bag','dex','journal','map','battles','clubs','settings']);
    await press(menu.locator('[data-field="'+tab+'"]'));
    await press(menu.locator('[data-field="'+key+'"]'));
    await panel.waitFor({state:'visible'});
    assert.equal(await panel.locator('h2').textContent(),heading);
    await press(panel.getByRole('button',{name:'Close',exact:true}));
    await panel.waitFor({state:'hidden'});
   }
   await openMenu();
   await press(menu.locator('[data-field="settings"]'));
   assert.equal(await menu.locator('[data-field="tokens"],[data-field="market"]').count(),0);
   await press(menu.locator('[data-field="back"]'));
   await press(menu.locator('[data-field="map"]'));
   const market=menu.locator('[data-field="market"]');
   assert.equal(await menu.locator('[data-field="tokens"]').count(),0);
   assert.equal(await market.locator('strong').innerText(),'Market');
   assert.match(await market.locator('.explain').innerText(),/Honour Coins.*Seeker Tokens/);
   assert.ok(await market.evaluate(b=>b.scrollWidth<=b.clientWidth+1&&b.offsetHeight>=44),'Market shortcut fits and is tappable');
   const location=()=>frame.evaluate(()=>[scene,player.x,player.y]);
   const before=await location();
   await press(market);
   await page.locator('#marketplaceSection #stPanel').waitFor({state:'visible'});
   assert.equal(await page.locator('#marketSupplies').isVisible(),true);
   assert.equal(await page.locator('#stSignIn').isVisible(),true);
   assert.equal(await page.locator('#stBuyEnergy').isVisible(),true);
   assert.equal(await page.locator('#stBuyEnergy').isDisabled(),true);
   await noOverflow(page,'story Market supplies');
   await press(page.locator('#stShowSpecial'));
   assert.equal(await page.locator('#marketSupplies').isVisible(),false);
   const stone=page.locator('[data-st-family="stone"] [data-st-bundle]');
   assert.equal(await stone.isVisible(),true);
   assert.equal(await stone.isDisabled(),true);
   await noOverflow(page,'story Market specials');
   await press(page.locator('#storyReturn'));
   await world.waitFor({state:'visible'});
   assert.equal(await menu.isVisible(),false);
   assert.deepEqual(await location(),before);
   assert.deepEqual(errors,[]);
  }finally{await context.close()}
 });

 test(engineName+' / '+label+': guest, responsive navigation, camera failure, reload and account pages',{timeout:120000},async()=>{
  const context=await browser.newContext({...options,acceptDownloads:true});
  try {
   await isolate(context);
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(12000);
   await page.addInitScript(()=>{let seed=123456;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
   await page.goto(origin+'/index.html?guest=1&dashboard=1',{waitUntil:'domcontentloaded'});
   await page.locator('#firstHuntSection').waitFor({state:'visible'});
   await noOverflow(page,'starter');
   await page.locator('#firstHuntCamera').click();
   await page.locator('#firstHuntCameraGuide').waitFor({state:'visible'});
   await page.locator('#firstHuntBack').click();
   await page.locator('#scanFirstHunt').click();
   await page.locator('#scannerRevealDialog').waitFor({state:'visible'});
   const starter=await collection(page);
   assert.equal(starter.length,1);assert.equal(starter[0].barcode,'FIRST-HUNT');
   assert.equal(starter[0].rarity,'Common');assert.equal(starter[0].name,'Tideclaw');
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#homeSection').waitFor({state:'visible'});
   assert.equal((await collection(page)).length,1);
   assert.equal((await collection(page))[0].barcode,starter[0].barcode);
   await noOverflow(page,'home');
   for (const id of ['collectionSection','scannerSection','battleSection','moreSection']) {
    await page.locator('#mainGameNav [data-section="'+id+'"]').click();
    await page.locator('#'+id).waitFor({state:'visible'});
    await noOverflow(page,id);
   }
   for(const id of ['inventorySection','bestiarySection','profileSection','missionsSection','settingsSection','adventureSection']) await section(page,id);
   await section(page,'scannerSection');
   await page.locator('#startButton').click();
   await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Camera access was denied') && !document.getElementById('startButton').disabled);
   assert.equal(await page.locator('#scannerPhotoButton').isVisible(),true);
   assert.equal(await page.locator('#startButton').isEnabled(),true);
   assert.equal(await page.locator('#stopButton').isVisible(),false);
   await section(page,'settingsSection');
   await context.setOffline(true);
   await page.locator('#createRecoveryCheckpoint').click();
   assert.equal((await collection(page)).length,1);
   await section(page,'homeSection');
   await context.setOffline(false);
   await page.reload({waitUntil:'domcontentloaded'});
   await page.locator('#homeSection').waitFor({state:'visible'});
   assert.equal((await collection(page)).length,1);
   await page.goto(origin+'/account.html',{waitUntil:'domcontentloaded'});
   await page.locator('#forgot').waitFor({state:'visible'});
   await noOverflow(page,'account');
   await page.locator('#forgot').click();
   await page.locator('#sendReset').waitFor({state:'visible'});
   await noOverflow(page,'reset request');
   await page.locator('#email').fill('fixture@example.invalid');
   await page.locator('#sendReset').click();
   await page.locator('#recoveryCodePanel').waitFor({state:'visible'});
   await noOverflow(page,'reset code');
   assert.equal(await page.locator('#confirmationHelp').isVisible(),false);
   assert.equal((await collection(page)).length,1,'account flow did not alter guest save');
   // Measure the responsive guide after its stylesheet has sized the trailer.
   await page.goto(origin+'/beta.html',{waitUntil:'load'});
   await noOverflow(page,'beta guide');
   assert.equal(await page.getByRole('link',{name:'Play Scanborn'}).isVisible(),true);
   await page.goto(origin+'/beta-feedback.html',{waitUntil:'domcontentloaded'});
   await noOverflow(page,'feedback');
   await page.goto(origin+'/privacy.html',{waitUntil:'domcontentloaded'});
   await noOverflow(page,'privacy');
   assert.deepEqual(errors,[]);
  } finally {await context.close();}
 });
}

test(engineName+' / town requests, lead selection and manual healing survive a reload',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,profile])=>profile.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const first={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:7,xp:10,attack:23,defence:19};
   const second={...first,name:'Emberfang',familyId:'fire',barcode:'5901234123457'};
   localStorage.setItem('monsterCollection',JSON.stringify([first,second]));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({stage:2,area:'city',lead:'Tideclaw'}));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[first.barcode,second.barcode],hp:[[second.barcode,0]]}));
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const world=()=>readyClassicFrame(page);
  let frame=await world();
  assert.deepEqual(await frame.evaluate(()=>[playerPartner(),!!guideTile,chartHost.party().order.length]),['your Tideclaw',true,2]);
  const click=name=>frame.locator('#townPanel').getByRole('button',{name,exact:true}).click();
  await frame.locator('#world').press('Escape');
  await frame.locator('[data-field=team]').click();
  await frame.locator('[data-field=squad]').click();
  await click('Lead');
  assert.deepEqual(await frame.evaluate(()=>[towns.lead(),playerPartner(),playerPartner(true),!!guideTile]),
   ['Emberfang','Emberfang','your Tideclaw',true]);
  await click('Town');
  await frame.locator('#townPanel .request').first().click();
  await click('Accept request');
  await page.reload({waitUntil:'domcontentloaded'});
  frame=await world();
  assert.deepEqual(await frame.evaluate(()=>[towns.lead(),playerPartner(),playerPartner(true),!!guideTile]),
   ['Emberfang','Emberfang','your Tideclaw',true]);
  assert.equal(await frame.evaluate(()=>progress.field.jobs[0].done),false);
  assert.equal(await frame.evaluate(()=>chartHost.party().roster.find(m=>m.name==='Emberfang').hp),0);
  await frame.locator('#world').press('Escape');
  await frame.locator('[data-field=map]').click();
  await frame.locator('[data-field=town]').click();
  await click('Healing Centre');
  await click('Heal my team');
  assert.ok(await frame.evaluate(()=>chartHost.party().roster.every(m=>m.hp===m.max)));
  await click('Back to town');
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});

// Exercise the real board and hint solver inside the nested frame. Never
// set puzzle flags directly or skip from an objective to its success callback.
function installHarbourSolver(){
 window.solveHarbour=async index=>{
  if(modal?.type!=='harbour')throw Error('Missing puzzle '+index+' in '+scene);
  const game=()=>document.querySelector('#harbourGame:not([hidden])')?.contentWindow;
  async function waitFor(ready){
   const start=performance.now();
   while(!ready()){
    if(performance.now()-start>12000)throw Error('Puzzle '+index+' did not become playable');
    await new Promise(resolve=>setTimeout(resolve,25))
   }
  }
  await waitFor(()=>game()?.document.body?.dataset.game===String(index)&&game().document.querySelector('#board button'));
  const board=game(),doc=board.document;
  if(!board.innerWidth||doc.documentElement.scrollWidth>board.innerWidth+1)throw Error('Puzzle '+index+' does not fit');
  if(index===1){
   doc.querySelector('[data-k="play"]').click();
   await waitFor(()=>doc.querySelector('.symbols button:enabled'))
  }
  if(index===5){
   // A valid combination always includes all three seals.
   for(let i=0;i<5;i++)doc.querySelector('[data-k="0"]').click();
   doc.querySelector('[data-k="check"]').click();
   if(!doc.querySelector('#feedback.oops')||progress.rang)throw Error('Bad seal accepted')
  }
  for(let n=0;n<40&&!doc.querySelector('#feedback.won');n++)board.advanceOne();
  const finish=doc.querySelector('dialog[open] [data-k="return"]');
  if(!finish||!doc.querySelector('#feedback.won'))throw Error('Unsolved puzzle '+index);
  finish.click();
  if(modal?.type==='harbour')throw Error('Could not leave puzzle '+index)
 }
}

test(engineName+' / Genesis City doors, harbour stamps and the Cindercub incident',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   localStorage.setItem('monsterCollection',JSON.stringify([{barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:7,xp:10,attack:23,defence:19}]));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({stage:2,area:'city',lead:'Tideclaw',lit:[]}));
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  // A real cable turn must survive leaving the board and reloading the game.
  // Neither a partial attempt nor undoing it counts as activating a relay.
  async function startRelay(){
   await frame.evaluate(()=>{
    go(1);
    for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160);
    if(modal?.type!=='scan'||modal.index!==1)throw Error('Missing first relay');
    settleScan(1)
   });
   const game=frame.frameLocator('#harbourGame');
   await game.locator('.relay .rotate').first().waitFor({state:'visible'});
   return game
  }
  const layout=game=>game.locator('.relay [aria-label]').evaluateAll(nodes=>nodes.map(el=>el.getAttribute('aria-label')));
  const first=await startRelay(),before=await layout(first);
  await first.locator('.relay .rotate').first().click();
  const changed=await layout(first);
  assert.notDeepEqual(changed,before);
  await first.locator('#log').click();
  assert.deepEqual(await frame.evaluate(()=>progress.lit),[]);
  await page.reload({waitUntil:'domcontentloaded'});
  frame=await story();
  const resumed=await startRelay();
  assert.deepEqual(await layout(resumed),changed);
  await resumed.locator('#undo').click();
  assert.deepEqual(await layout(resumed),before);
  await resumed.locator('#log').click();
  assert.deepEqual(await frame.evaluate(()=>progress.lit),[]);
  await frame.evaluate(installHarbourSolver);
  const tour=await frame.evaluate(async()=>{
   // Advance the real movement loop without waiting for animations on every tile.
   function finish(){
    for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160);
    if(step||route.length||arrive)throw Error('Stuck in '+scene)
   }
   function visit(dest){go(dest);finish()}
   const rooms=[];
   for(const door of cityBuildings){
    visit(door.kind);
    if(door.kind==='museum'){
     if(scene!=='city'||modal?.who!=='curator')throw Error('Museum should be closed');
     closePanel();continue
    }
    if(scene!==door.kind)throw Error('Cannot enter '+door.kind);
    rooms.push(scene);
    visit('exit');
    if(scene!=='city'||!same(player,door))throw Error('Wrong exit at '+door.kind)
   }
   for(const item of quay.stashes){
    visit('stamp-'+item.id);
    if(modal?.type!=='stamp'||modal.item.id!==item.id)throw Error('Cannot collect '+item.id);
    closePanel()
   }
   // Relay order is up to the player. Only the first and last have puzzles.
   for(const [n,id] of [1,0,2].entries()){
    visit(id);
    if(modal?.type!=='scan'||modal.index!==id)throw Error('Missing relay '+id);
    settleScan(id);
    if(n!==1){
     if(progress.lit.includes(id))throw Error('Relay lit before puzzle '+id);
     await solveHarbour(n===0?0:1)
    }
    if(!progress.lit.includes(id)||progress.lit.length!==n+1)throw Error('Relay did not light '+id)
   }
   const alert=modal?.action;
   advance();finish();
   if(distance(player,objectFor('escapee'))>2)throw Error('Missing Cindercub');
   // Exercise both outcomes with a synchronous arena callback in this isolated guest.
   const arena=storyEncounter;
   try{
    for(const win of [false,true]){
     storyEncounter=(id,done)=>{if(id!=='escape:0')throw Error(id);done(win)};
     visit('escapee');
     const fight=Array.from(document.querySelectorAll('#townPanel button')).find(b=>b.textContent==='Battle Cindercub');
     if(!fight)throw Error('Missing battle');
     fight.click();
     if(quay.burning()===win||Boolean(objectFor('escapee'))===win)throw Error('Incorrect incident result')
    }
   }finally{storyEncounter=arena}
   advance();finish();rooms.push(scene);
   visit('exit');
   return {rooms,alert,walkers:quay.walkers.length,remaining:quay.treasures().length}
  });
  assert.deepEqual(tour,{rooms:['lab','arena','home','shop','lighthouse','clinic','postoffice','cafe','museum'],alert:'Cross to the quay',walkers:8,remaining:0});
  await page.reload({waitUntil:'domcontentloaded'});
  frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[quay.burning(),!!objectFor('escapee'),quay.treasures().length,progress.field.stamps.length]),[false,false,0,4]);
  assert.deepEqual(await frame.evaluate(()=>progress.harbour),{won:[0,1],boards:{}});
  // Replay a later puzzle from the menu without granting any story credit.
  const checkpoint=await page.evaluate(()=>localStorage.getItem('scanbornLostChartV1'));
  await frame.locator('#world').press('Escape');
  await frame.locator('[data-field=journal]').click();
  await frame.locator('[data-field=puzzles]').click();
  await frame.locator('[data-field=harbour]').click();
  const practice=frame.frameLocator('#harbourGame');
  await practice.locator('[data-k=go6]').waitFor({state:'visible'});
  assert.equal(await practice.locator('.list [data-k^="go"]').count(),7);
  await practice.locator('[data-k=go6]').click();
  const hull=practice.locator('.boat');
  const initial=await hull.innerHTML();
  await practice.locator('#reset').click();
  await practice.locator('[data-k=shuffle]').click();
  assert.notEqual(await hull.innerHTML(),initial);
  await frame.evaluate(installHarbourSolver);
  await frame.evaluate(()=>solveHarbour(6));
  assert.deepEqual(await frame.evaluate(()=>progress.harbour),{won:[0,1],boards:{}});
  assert.equal(await page.evaluate(()=>localStorage.getItem('scanbornLostChartV1')),checkpoint);
  await frame.locator('#world').press('Escape');
  await frame.locator('[data-field=map]').click();
  await frame.locator('[data-field=town]').click();
  await frame.getByRole('button',{name:'Explore Genesis City'}).click();
  await frame.getByRole('button',{name:'Travel to Beacon Point'}).click();
  assert.deepEqual(await frame.evaluate(()=>[scene,player.x,player.y]),['city',33,15]);
  assert.equal((await collection(page)).length,1);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});

test(engineName+' / Sunwake Pier gates, side paths and manual field kits',{timeout:90000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const first={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:7,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([first]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[first.barcode],hp:[[first.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({stage:4,area:'city',lead:'Tideclaw',field:{cleared:[0]},roads:{active:0}}));
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const icon=await frame.waitForFunction(()=>{
   const b=buttons.find(b=>b.label==='Pier map');
   return b&&{x:b.x+b.w/2,y:b.y+b.h/2};
  });
  const world=frame.locator('#world'),position=await icon.jsonValue();
  if(options.hasTouch)await world.tap({position});else await world.click({position});
  assert.equal(await frame.evaluate(()=>modal?.type),'map');
  await frame.evaluate(installHarbourSolver);
  const tour=await frame.evaluate(async()=>{
   function visit(dest,type,rival){
    go(dest);
    for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160);
    if(modal?.type!==type||rival!=null&&modal.n!==rival)throw Error(dest+' opened '+modal?.type+' at '+player.x+','+player.y);
    draw();if(type!=='harbour')closePanel()
   }
   function useKit(){
    openPanel('map');draw();
    const button=buttons.find(b=>b.label==='Heal · Kit ×1');
    if(!button)throw Error('Missing field kit');
    clickAt(button.x+button.w/2,button.y+button.h/2,1)
   }
   function checkGate(x){
    if(nextGate()!==x||Array.from({length:world.H},(_,y)=>walkable(x,y)).some(Boolean))throw Error('Open crossing at '+x)
   }
   const s=progress.roads;
   checkGate(18);
   visit('roadNote','chartNote');
   visit('pierChest0','pierFind');
   const before=chartHost.party().roster[0].hp;
   useKit();
   const after=chartHost.party().roster[0];
   // Asking to travel past a locked crossing must redirect to the current objective.
   visit('eastRoad','rivalIntro',0);
   s.beaten[0]=1;
   checkGate(34);
   visit('pierChest1','pierFind');
   useKit(); // Full HP must not spend a kit.
   visit('pierAngler','pierDuel');
   visit('roadRival1','harbour');
   await solveHarbour(2);
   if(modal?.type!=='pierAlert'||s.pier.power)throw Error('Expected Voltrix at the blackout');
   draw();closePanel();
   visit('pierVolt','pierAlert');
   s.pier.power=true;
   checkGate(49);
   visit('pierChest2','pierFind');
   visit('pierChest3','pierFind');
   visit('roadRival1','harbour');
   await solveHarbour(3);
   if(modal?.type!=='rivalIntro'||modal.n!==1||s.won.includes(0))throw Error('Expected the second rival');
   draw();closePanel();
   visit('roadRival1','rivalIntro',1);
   s.won.push(0);
   remember(true);
   return {before,healed:after.hp===after.max,blocked:!!objectFor('pierVolt'),ferry:!!pathTo(player,[objectFor('eastRoad')])}
  });
  assert.deepEqual(tour,{before:12,healed:true,blocked:false,ferry:true});
  await page.reload({waitUntil:'domcontentloaded'});
  frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.pier.found.length,progress.roads.pier.used,
   objects().filter(o=>o.type==='treasure').length,chartHost.party().roster.every(m=>m.hp===m.max)]),['trail',4,1,0,true]);
  assert.deepEqual(await frame.evaluate(()=>progress.harbour),{won:[2,3],boards:{}});
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});

test(engineName+' / Tidal Coast buildings, errands, hidden rewards and Stormvex',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   localStorage.setItem('monsterCollection',JSON.stringify([{barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:7,xp:10,attack:23,defence:19}]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:['FIRST-HUNT'],hp:[['FIRST-HUNT',12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({stage:4,area:'coast',lead:'Tideclaw',sailed:true,field:{cleared:[0]},roads:{won:[0],active:-1}}));
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const icon=await frame.waitForFunction(()=>{
   const b=buttons.find(b=>b.label==='Coast map');
   return b&&{x:b.x+b.w/2,y:b.y+b.h/2};
  });
  const world=frame.locator('#world'),position=await icon.jsonValue();
  if(options.hasTouch)await world.tap({position});else await world.click({position});
  assert.equal(await frame.evaluate(()=>modal?.type),'map');
  const tour=await frame.evaluate(()=>{
   function visit(dest,type){
    go(dest);
    for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160);
    if(step||route.length||arrive||type&&modal?.type!==type)throw Error(dest+' opened '+modal?.type+' at '+scene+' '+player.x+','+player.y);
    draw()
   }
   if(!species.every(name=>buttons.some(b=>b.label===name)))throw Error('Missing wild destinations');
   closePanel();
   previewMode=true;
   try{
    tidal.counter('surfClinic');tidal.counter('fishMarket');
    if(tidal.items().length||tidal.storm()||modal||chartHost.paused)throw Error('Practice chapter exposed live services')
   }finally{previewMode=false}
   const t=progress.field.tide,rooms=[];
   reduced=false;
   for(let i=0;i<8;i++)quay.tick(200,tidal.walkers);
   reduced=true;
   const moved=tidal.walkers.filter(a=>!same(a,a.start)).length;
   for(const door of tidalDoors){
    visit(door.kind);
    if(scene!==door.kind)throw Error('Cannot enter '+door.kind);
    rooms.push(scene);
    visit('coast');
    if(scene!=='coast'||!same(player,door))throw Error('Wrong exit at '+door.kind)
   }
   visit('tidePip','dialogue');advance();
   if(t.kite!==1)throw Error('Kite request not accepted');
   visit('tideKite','dialogue');
   if(t.kite!==2)throw Error('Missing kite');
   visit('tidePip','dialogue');advance();
   visit('lifeboat');visit('lifeboat','dialogue');advance();
   if(t.watch!==1)throw Error('Watch not started');
   if(scene==='lifeboat')visit('coast');
   for(let i=0;i<3;i++){
    visit('tideBuoy'+i);
    if(!t.lit.includes(i))throw Error('Buoy still dark: '+i)
   }
   visit('lifeboat');visit('lifeboat','dialogue');advance();
   if(t.watch!==2||t.kite!==3)throw Error('Missing quest reward');
   if(scene==='lifeboat')visit('coast');
   for(let i=0;i<5;i++){
    visit('tideCache'+i,'tideFind');
    if(!t.found.includes(i)||objectFor('tideCache'+i))throw Error('Cache not collected: '+i)
   }
   if(chartHost.party().roster[0].hp!==12)throw Error('Unrequested healing');
   for(let attempt=0;attempt<2;attempt++){
    openPanel('map',{tab:1});draw();
    buttons.find(b=>String(b.label).startsWith('Use field kit')).fn();
    const lead=chartHost.party().roster[0];
    if(t.used!==1||lead.hp!==lead.max)throw Error('Unexpected kit usage')
   }
   openPanel('map',{tab:2});draw();
   buttons.find(b=>b.label==='Travel').fn();
   if(scene!=='coast'||player.x!==11||player.y!==33||modal)throw Error('Missing shell travel');
   const arena=storyEncounter;
   try{
    for(const win of [false,true]){
     storyEncounter=(id,done)=>{if(id!=='escape:1')throw Error(id);done(win)};
     visit('escapee');
     const fight=Array.from(document.querySelectorAll('#townPanel button')).find(b=>b.textContent==='Battle Stormvex');
     if(!fight)throw Error('Missing Stormvex battle');
     fight.click();
     if(progress.field.cleared.includes(1)!==win||tidal.storm()===win||!!objectFor('escapee')===win||(modal?.type==='tideClear')!==win)throw Error('Incorrect Stormvex outcome');
     draw();
     if(win){
      reduced=false;modal.started=now-1500;draw();
      if(tidal.rescuePan(1048)<=1100)throw Error('No view of the rescue');
      modal.started=now-3900;draw();reduced=true;
      if(modal?.who!=='marina')throw Error('Rescue did not return to Marina')
     }
    }
   }finally{storyEncounter=arena}
   for(const kind of ['Gustrel','Coralith','Razorfinn']){
    visit(kind,'wild');
    if(modal.kind!==kind)throw Error('Wrong wild encounter: '+kind)
   }
   visit('east');
   if(scene!=='cove')throw Error('Cannot reach Brinebell Cove');
   visit('west');
   return {rooms,moved,scene}
  });
  assert.deepEqual(tour,{rooms:['surfClinic','fishMarket','sailLoft','tideLab','lifeboat','stormTower'],moved:6,scene:'coast'});
  await page.reload({waitUntil:'domcontentloaded'});
  frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.field.tide,tidal.storm(),!!objectFor('escapee'),objects().some(o=>o.kind?.startsWith('tideCache'))]),
   ['coast',{found:[0,1,2,3,4],kite:3,lit:[0,1,2],watch:2,used:1},false,false,false]);
  assert.deepEqual(await frame.evaluate(()=>{
   openPanel('map',{tab:2});draw();
   buttons.filter(b=>b.label==='Travel').at(-1).fn();
   return [scene,player.x,player.y]
  }),['coast',60,11]);
  // Older coast bookmarks can predate Route 01. Local travel should still work.
  await page.evaluate(()=>localStorage.setItem('scanbornLostChartV1',JSON.stringify({
   stage:4,area:'coast',sailed:true,lead:'Tideclaw',sightings:['Coralith'],field:{wild:['Coralith']},
   bookmark:{scene:'sailLoft',x:7,y:10,dir:'up',road:-1}
  })));
  await page.reload({waitUntil:'domcontentloaded'});
  frame=await story();
  const legacy=await frame.evaluate(()=>{
   const start=scene;
   const drain=()=>{for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160)};
   const directory=label=>{
    towns.directory();
    Array.from(document.querySelectorAll('#townPanel button')).find(b=>b.textContent===label).click();
    drain()
   };
   directory('Healing Centre');
   const clinic=scene,healing=document.querySelector('#townPanel').open;
   document.querySelector('#townPanel header button').click();
   go('tideRen');drain();
   const action=modal?.action;
   go('east');drain();
   const cove=scene;
   directory('Tidal Coast guide');draw();
   return {start,clinic,healing,action,cove,scene,tab:modal?.tab,wild:buttons.some(b=>b.label==='Coralith')}
  });
  assert.deepEqual(legacy,{start:'sailLoft',clinic:'surfClinic',healing:true,action:'Visit Tide Lab',cove:'cove',scene:'coast',tab:1,wild:false});
  assert.equal((await collection(page)).length,1);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});

test(engineName+' / Brinebell Cove interiors, errands, tuning posts and the Great Bell',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const checkpoint={stage:4,area:'cove',lead:'Tideclaw',sailed:true,roads:{won:[0],active:-1},
   sightings:['Gustrel','Coralith','Razorfinn'],field:{cleared:[0,1]}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   localStorage.setItem('monsterCollection',JSON.stringify([{barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:7,xp:10,attack:23,defence:19}]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:['FIRST-HUNT'],hp:[['FIRST-HUNT',12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save))
  },checkpoint);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const icon=await frame.waitForFunction(()=>{
   const b=buttons.find(b=>b.label==='Cove map');
   return b&&{x:b.x+b.w/2,y:b.y+b.h/2}
  });
  const world=frame.locator('#world'),position=await icon.jsonValue();
  if(options.hasTouch)await world.tap({position});else await world.click({position});
  assert.equal(await frame.evaluate(()=>modal?.type),'map');
  await frame.evaluate(installHarbourSolver);
  const tour=await frame.evaluate(async()=>{
   const visit=(dest,type)=>{
    go(dest);
    for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160);
    if(step||route.length||arrive||type&&modal?.type!==type)throw Error(dest+' opened '+modal?.type+' at '+scene+' '+player.x+','+player.y);
    draw()
   };
   const solve=()=>{
    const d=modal;
    for(let i=0;i<d.turns.length;i++){
     for(let j=0;j<8&&modal===d&&d.turns[i]!==0;j++)brine.key(String(i+1))
    }
    if(modal===d)throw Error('Unsolved '+d.type+' with turns '+d.turns);
    draw()
   };
   closePanel();
   const p=progress.field.brine,rooms=[];
   reduced=false;
   for(let i=0;i<9;i++)quay.tick(200,brine.walkers);
   reduced=true;
   const moved=brine.walkers.filter(a=>!same(a,a.start)).length;
   for(const door of coveDoors){
    visit(door.kind);
    if(scene!==door.kind)throw Error('Cannot enter '+door.kind);
    rooms.push(scene);
    visit('cove');
    if(scene!=='cove'||!same(player,door))throw Error('Wrong exit at '+door.kind)
   }
   visit('warden','dialogue');advance();
   if(!p.welcomed)throw Error('Missing introduction');
   visit('forge');visit('forge','dialogue');advance();
   if(!progress.forged)throw Error('Missing striker');
   visit('bell');
   if(['harbour','pattern'].includes(modal?.type)||progress.rang)throw Error('Untuned bell is playable');
   for(let i=0;i<3;i++){
    if(i===2){
     visit('echo'+i,'harbour');
     if(p.lit.includes(i))throw Error('Chime lit before solving the rings');
     await solveHarbour(4)
    }else{
     visit('echo'+i,'brineTune');solve()
    }
    if(!p.lit.includes(i)||modal?.type!=='dialogue')throw Error('Missing echo '+i);
    advance()
   }
   visit('bell','harbour');
   await solveHarbour(5);
   if(!progress.rang||modal?.type!=='brineFilm')throw Error('Missing bell sequence');
   reduced=false;modal.started=now-900;draw();reduced=true;
   brine.finishFilm();
   if(modal?.type!=='complete')throw Error('Missing bell completion');
   draw();
   visit('fisher','dialogue');advance();
   if(!progress.shell)throw Error('Missing pearl shell');
   for(let i=0;i<5;i++){
    visit('brineFind'+i,'brineFind');
    if(!p.found.includes(i)||objectFor('brineFind'+i))throw Error('Find did not clear: '+i)
   }
   visit('lanternHouse');visit('lanternHouse','dialogue');advance();
   if(p.lantern!==1)throw Error('Lantern errand did not start');
   for(let i=0;i<3;i++){
    visit('lamp'+i);
    if(!p.lights.includes(i))throw Error('Unlit lamp '+i)
   }
   visit('lanternHouse');visit('lanternHouse','dialogue');advance();
   if(p.lantern!==2)throw Error('Lantern errand not complete');
   visit('coveNix','dialogue');advance();
   if(p.keel!==1)throw Error('Nix errand did not start');
   visit('boatYard');visit('boatYard','harbour');
   if(p.keel!==1)throw Error('Boat repaired before solving the hull');
   await solveHarbour(6);
   if(p.keel!==2)throw Error('Boat not repaired');
   visit('coveNix','dialogue');advance();
   if(p.keel!==3)throw Error('Nix errand not complete');
   return {rooms:rooms.sort(),moved}
  });
  assert.deepEqual(tour,{rooms:['boatYard','brineArchive','brineMart','brineMedic','forge','inn','lanternHouse'],moved:7});
  await page.reload({waitUntil:'domcontentloaded'});
  frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.forged,progress.rang,progress.shell,progress.field.brine,
   objects().some(o=>o.kind?.startsWith('brineFind')),chartHost.party().roster[0].hp]),
   ['cove',true,true,true,{welcomed:true,lit:[0,1,2],found:[0,1,2,3,4],lights:[0,1,2],lantern:2,keel:3,used:0},false,12]);
  assert.deepEqual(await frame.evaluate(()=>progress.harbour),{won:[4,5,6],boards:{}});
  // A discovered float stays usable after reload. A full party never consumes a kit.
  assert.deepEqual(await frame.evaluate(()=>{
   const press=label=>{
    draw();
    const b=buttons.find(b=>b.label===label);
    if(!b)throw Error('Missing '+label);
    b.fn()
   };
   press('Cove map');press('Finds');press('Travel');
   const landing=[scene,player.x,player.y];
   press('Cove map');press('Jobs');press('Use field kit  × 3   ·   Heal team');
   const m=chartHost.party().roster[0];
   press('Cove map');press('Jobs');press('Use field kit  × 2   ·   Heal team');
   return [landing,m.hp===m.max,progress.field.brine.used,modal.note]
  }),[['cove',8,16],true,1,'Your team is already at full health.']);
  // Local services use the real team and market, with a return to this same room.
  const service=kind=>frame.evaluate(dest=>{
   closePanel();
   brine.service(dest);
   for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160);
   return scene
  },kind);
  assert.equal(await service('brineMedic'),'brineMedic');
  assert.equal(await frame.locator('#townPanel[open] h2').innerText(),'Healing Centre');
  assert.equal(await frame.locator('#townPanel[open] small').first().innerText().then(s=>s.toLowerCase()),'brinebell cove');
  await frame.locator('#townPanel header button').click();
  assert.equal(await service('brineMart'),'brineMart');
  await page.locator('#marketplaceSection').waitFor({state:'visible',timeout:6000});
  await page.locator('#storyReturn').click();
  await page.locator('#lostChartDialog.story-ready').waitFor({state:'visible'});
  assert.equal(await frame.evaluate(()=>scene),'brineMart');
  // Keepers from before the expansion and before Route 01 can both sail
  // without repeating the three tuning puzzles or skipping the Coral Steps.
  for(const roads of [checkpoint.roads,undefined]){
   await page.evaluate(save=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(save)),
    {...checkpoint,roads,forged:true,rang:true,shell:true});
   await page.reload({waitUntil:'domcontentloaded'});
   frame=await story();
   const legacy=await frame.evaluate(()=>{
    go('bell');
    for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160);
    if(modal?.type!=='brineFilm')throw Error('Missing Great Bell replay');
    brine.finishFilm();
    go('fisher');
    for(let n=0;n<400&&(step||route.length||arrive);n++)moveFrame(160);
    if(modal?.type!=='dialogue')throw Error('Missing reef boat');
    advance();
    const {won,active,pier}=progress.roads;
    return [progress.field.brine.lit,progress.rang,progress.shell,scene,active,won,pier.power]
   });
   assert.deepEqual(legacy,[[0,1,2],true,true,'trail',1,[0],true])
  }
  assert.equal((await collection(page)).length,1);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

// Drive every actual tile button along a shortest solution. The parent
// chart must hold the quest until Return to story, even after the last tap.
function installReefSolver(){
 window.solveReef=async index=>{
  const start=performance.now();
  let frame;
  while(!(frame=document.querySelector('#harbourGame:not([hidden])'))){
   if(performance.now()-start>12000)throw Error('Missing reef puzzle '+index);
   await new Promise(resolve=>setTimeout(resolve,25))
  }
  const board=frame.contentWindow,doc=frame.contentDocument,session=frame.reefSession;
  if(session.page!==index||session.practice||doc.body.dataset.game!==String(index))throw Error('Wrong puzzle');
  if(!board.innerWidth||doc.documentElement.scrollWidth>board.innerWidth+1)throw Error('Puzzle does not fit');
  const c=board.boardFor(index,session.seed);
  let s=c.initial;
  for(let i=0;i<40&&!board.cleared(index,c,s);i++){
   const k=board.guidance(index,c,s).k;
   const button=doc.querySelector('#board [data-k="'+k+'"]:enabled');
   if(!button)throw Error('Missing move '+index+' '+k);
   button.click();
   s=board.act(index,c,s,k)
  }
  if(!doc.querySelector('.runStats.perfect')||reefPuzzles.done(index))throw Error('Bad perfect solve '+index);
  doc.querySelector('dialog[open] [data-k="return"]').click();
  if(!reefPuzzles.done(index)||!progress.reef.perfect.includes(index)||modal?.type==='harbour')throw Error('Reef result lost')
 }
}

test(engineName+' / Coral Steps paths, rivals, shrine bells and the Coralith crossing',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'cove',sailed:true,forged:true,rang:true,shell:true,lead:'Tideclaw',
   sightings:['Gustrel','Coralith','Razorfinn'],field:{cleared:[0,1]},roads:{won:[0],active:1}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:7,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const position=await frame.waitForFunction(()=>{
   const b=buttons.find(o=>o.label==='Steps map');
   return b&&{x:b.x+b.w/2,y:b.y+b.h/2}
  });
  const point=await position.jsonValue(),view=frame.locator('#world');
  if(options.hasTouch)await view.tap({position:point});else await view.click({position:point});
  assert.equal(await frame.evaluate(()=>modal?.type),'map');
  await frame.evaluate(installReefSolver);
  const tour=await frame.evaluate(async()=>{
   const s=progress.roads,p=s.steps;
   function visit(dest,type,n){
    go(dest);
    for(let j=0;j<400&&(step||route.length||arrive);j++)moveFrame(160);
    if(modal?.type!==type||n!==undefined&&modal?.n!==n)throw Error(dest+' opened '+modal?.type+' at '+player.x+','+player.y);
    draw()
   }
   function tap(label){
    draw();
    const q=buttons.find(o=>o.label===label);
    if(!q)throw Error('Missing '+label);
    clickAt(q.x+q.w/2,q.y+q.h/2,1)
   }
   function gate(x){
    if(nextGate()!==x||Array.from({length:world.H},(_,y)=>walkable(x,y)).some(Boolean))throw Error('Gate '+x+' bypassed')
   }
   function beat(n){
    openPanel('roadBattle',{i:1,n});endRouteBattle(1,true);draw();closePanel()
   }
   gate(18);tap('Rivals');tap('Pearls');tap('Bells');tap('Route');
   visit('stepsDiver','rivalIntro',0);visit('roadNote','chartNote');visit('stepsChest0','stepsFind',0);
   const hp=chartHost.party().roster[0].hp;
   closePanel();tap('Steps map');tap('Heal · Kit ×1');
   const healed=chartHost.party().roster[0];
   visit('roadRival','rivalIntro',0);beat(0);gate(50);
   visit('stepsChest1','stepsFind',1);visit('stepsDiver','stepsDuel');visit('stepsIvo','dialogue');visit('stepsChest2','stepsFind',2);
   visit('stepsBell0','rivalIntro',1);beat(1);gate(66);
   visit('stepsLen','dialogue');visit('roadRival2','harbour');
   await solveReef(2);
   if(modal?.type!=='stepsAlert'||p.clear)throw Error('Whirlpool skipped the battle');
   visit('stepsSurfer','stepsAlert');
   visit('stepsChest3','stepsFind',3);
   for(const i of [0,1]){
    visit('stepsBell'+i,'harbour');
    await solveReef(i);
    if(modal?.type!=='stepsBell'||!modal.tuned||modal.n!==i||p.bells.length!==i+1)throw Error('Bell '+i+' failed');
    draw()
   }
   tap('View pearls');tap('Rose pearl');
   const jumped=[scene,player.x,player.y];
   visit('eastRoad','stepsAlert');
   // Arena settlement and loss are tested with the real bridge in chart-arena.
   p.clear=true;openPanel('stepsClear',{started:now});draw();steps.finish();
   if(objectFor('stepsBeast'))throw Error('Coralith still on the path');
   gate(82);visit('stepsChest4','stepsFind',4);visit('stepsSurfer','stepsDuel');
   visit('eastRoad','rivalIntro',2);beat(2);
   visit('stepsTess','dialogue');visit('stepsChest5','stepsFind',5);
   const exit=!!pathTo(player,[objectFor('eastRoad')]);
   return {hp,healed:healed.hp===healed.max,jumped,exit,count:roadRivals().length}
  });
  assert.deepEqual(tour,{hp:12,healed:true,jumped:['trail',8,43],exit:true,count:3});
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>progress.reef),{won:[0,1,2],perfect:[0,1,2],boards:{},targets:true});
  assert.deepEqual(await frame.evaluate(()=>[scene,roadGoal().target,progress.roads.steps,objects().some(o=>o.kind.startsWith('stepsChest'))]),
   ['trail','eastRoad',{clear:true,diver:false,surfer:false,bells:[0,1],found:[0,1,2,3,4,5],used:1},false]);
  // A completed crossing from the smaller map stays open in either direction.
  await page.evaluate(old=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(old)),{...save,area:'reef',visited:true,roads:{active:1,won:[0,1],back:true}});
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>{
   const result=[roadGoal().target,roadWins(1),steps.surge()];
   go('westRoad');
   for(let j=0;j<400&&(step||route.length||arrive);j++)moveFrame(160);
   if(modal?.type!=='ferry')throw Error('Cannot reach Sol’s boat');
   land();return [...result,scene,player.x,player.y]
  }),['westRoad',3,false,'cove',48,38]);
  assert.equal((await collection(page)).length,1);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Coralith challenge tap does not leak into battle controls',{timeout:90000},async()=>{
 const options=engineName==='firefox'?{viewport:{width:390,height:844}}:{...devices['iPhone 13'],viewport:{width:390,height:844}};
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top)return;
   const team=[['Tideclaw','water'],['Emberfang','fire'],['Mossback','nature']].map(([name,familyId],i)=>({
    barcode:i?'599999999999'+i:'FIRST-HUNT',name,familyId,rarity:'Common',level:12,xp:10,attack:23,defence:19}));
   localStorage.setItem('monsterCollection',JSON.stringify(team));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:team.map(m=>m.barcode),hp:[]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({stage:4,area:'cove',lead:'Tideclaw',sailed:true,
    forged:true,rang:true,shell:true,sightings:['Gustrel','Coralith','Razorfinn'],field:{cleared:[0,1]},
    roads:{active:1,won:[0],beaten:[2,2]},bookmark:{scene:'trail',road:1,x:60,y:29,dir:'right'}}));
  });
  const page=await context.newPage();
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  await page.locator('#lostChartDialog.story-ready').waitFor({state:'visible'});
  const frame=page.frames().find(f=>f.url().includes('/chart/index.html'));
  await page.evaluate(()=>{
   window.firstBattleClicks=[];
   document.addEventListener('click',e=>{if(e.target.closest('#battleArena'))window.firstBattleClicks.push(e.target.id)},true)
  });
  await frame.evaluate(installReefSolver);
  for(const label of ['Quest','Battle Coralith']){
   if(label==='Battle Coralith'){
    await frame.locator('#harbourGame:not([hidden])').waitFor({state:'visible'});
    await frame.evaluate(()=>solveReef(2));
   }
   const point=await frame.waitForFunction(name=>{
    const b=buttons.find(o=>o.label===name);return b&&{x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   const position=await point.jsonValue();
   if(options.hasTouch)await frame.locator('#world').tap({position});else await frame.locator('#world').click({position})
  }
  await page.locator('#battleArena').waitFor({state:'visible'});
  await page.waitForTimeout(460);
  assert.deepEqual(await page.evaluate(()=>window.firstBattleClicks),[]);
  assert.equal(await page.locator('#squadSwitchPanel').isVisible(),false);
  assert.match(await page.locator('#battleArena').innerText(),/Coralith/i)
 }finally{await context.close()}
});

// Solve through the rendered controls so the same test covers the move
// counter, checkpoint, Perfect Move flag and return to the correct quest.
function installEmberSolver(){
 window.solveEmber=async index=>{
  const start=performance.now();
  let frame;
  while(!(frame=document.querySelector('#harbourGame:not([hidden])'))){
   if(performance.now()-start>12000)throw Error('Missing Ember Line puzzle '+index);
   await new Promise(resolve=>setTimeout(resolve,25))
  }
  const board=frame.contentWindow,doc=frame.contentDocument,session=frame.emberSession;
  if(session?.page!==index||session.practice||doc.body.dataset.board!==String(index))throw Error('Wrong Ember Line puzzle '+index);
  if(!board.innerWidth||doc.documentElement.scrollWidth>board.innerWidth+1)throw Error('Ember Line puzzle does not fit '+index);
  const {c,target}=board.createBoard(index,session.seed),keys=board.solution(index,c,c.start);
  if(!keys.length||keys.length!==target)throw Error('Unreachable target '+index);
  for(const k of keys){
   const button=doc.querySelector('#board [data-k="'+k+'"]:enabled');
   if(!button)throw Error('Missing Ember Line move '+index+' '+k);
   button.click()
  }
  if(!doc.querySelector('.result.perfect')||emberPuzzles.done(index))throw Error('Bad Ember Line solve '+index);
  doc.querySelector('dialog[open] [data-k="return"]').click();
  if(!emberPuzzles.done(index)||!progress.ember.perfect.includes(index)||progress.ember.boards[index]||modal?.type==='harbour')throw Error('Ember Line result lost '+index);
  return modal?.page||modal?.type
 }
}

test(engineName+' / Cinder Cut gates, side trails, rail pass, Blazetail and both lifts',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'reef',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,
   sightings:['Gustrel','Coralith','Razorfinn'],field:{cleared:[0,1,2]},roads:{active:2,won:[0,1]}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:13,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const position=await frame.waitForFunction(()=>{
   const b=buttons.find(o=>o.label==='Cut map');
   return b&&{x:b.x+b.w/2,y:b.y+b.h/2}
  });
  const point=await position.jsonValue(),view=frame.locator('#world');
  if(options.hasTouch)await view.tap({position:point});else await view.click({position:point});
  assert.equal(await frame.evaluate(()=>modal?.type),'map');
  await frame.evaluate(installEmberSolver);
  const tour=await frame.evaluate(async()=>{
   const s=progress.roads,p=s.cut;
   function visit(dest,type,n){
    go(dest);
    for(let j=0;j<400&&(step||route.length||arrive);j++)moveFrame(160);
    if(modal?.type!==type||n!==undefined&&modal?.n!==n)throw Error(dest+' opened '+modal?.type+' at '+player.x+','+player.y);
    draw()
   }
   function tap(label){
    draw();
    const q=buttons.find(o=>o.label===label);
    if(!q)throw Error('Missing '+label);
    clickAt(q.x+q.w/2,q.y+q.h/2,1)
   }
   function gate(x){
    if(nextGate()!==x||Array.from({length:world.H},(_,y)=>walkable(x,y)).some(Boolean))throw Error('Gate '+x+' bypassed')
   }
   function beat(n){
    openPanel('roadBattle',{i:2,n});endRouteBattle(2,true);draw();closePanel()
   }
   gate(18);tap('Rivals');tap('Minerals');tap('Rail');tap('Route');
   visit('cutMiner','rivalIntro',0);visit('roadNote','chartNote');visit('cutOre0','cutCard');
   const hp=chartHost.party().roster[0].hp;
   closePanel();tap('Cut map');tap('Heal · Kit ×1');
   const healed=chartHost.party().roster[0];
   visit('roadRival','rivalIntro',0);beat(0);gate(51);
   visit('cutMiner','cutCard');tap('Later');
   for(const n of [1,2,3])visit('cutOre'+n,'cutCard');
   visit('cutSpring','cutCard');tap('Rest for free');
   if(cut.kits()!==3)throw Error('Free rest spent a field kit');
   visit('cutWest','harbour');
   if(p.levers.length||await solveEmber(0)!=='cutSignal'||modal.n!==0||!p.levers.includes(0))throw Error('West signal not repaired');
   visit('cutEast','rivalIntro',1);beat(1);gate(68);
   visit('cutStoker','cutCard');visit('cutVault','cutCard');
   if(p.vault)throw Error('Vault opened early');
   visit('cutOre4','cutCard');visit('cutEast','harbour');
   if(p.levers.length!==1||await solveEmber(2)!=='cutSignal'||modal.n!==1||!p.levers.includes(1))throw Error('East signal not repaired');
   visit('cutVault','harbour');
   if(p.vault||await solveEmber(3)!=='vault'||!p.vault)throw Error('Rail pass awarded at wrong time');
   tap('View stops');tap('Sunstone');
   const jumped=[scene,player.x,player.y];
   visit('eastRoad','dialogue');visit('roadRival2','harbour');
   if(p.trace!==1||objectFor('cutBeast')||await solveEmber(1)!=='tag'||p.trace!==2)throw Error('Missing torn barcode');
   visit('cutScout','cutCard');
   if(modal.page!=='alert'||player.x!==61||player.y!==36)throw Error('Blazetail approach failed');
   // The real battle, including a failed attempt, is exercised by chart-arena.
   p.clear=true;openPanel('cutClear',{started:now});draw();cut.finish();gate(83);
   if(objectFor('cutBeast')||objectFor('cutTag'))throw Error('Incident still active');
   visit('cutScout','cutCard');visit('cutOre5','cutCard');
   visit('eastRoad','rivalIntro',2);beat(2);
   visit('cutTarn','dialogue');visit('cutOre6','cutCard');
   return {hp,healed:healed.hp===healed.max,jumped,count:roadRivals().length}
  });
  assert.deepEqual(tour,{hp:12,healed:true,jumped:['trail',7,49],count:3});
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,roadGoal().target,progress.roads.cut,objects().some(o=>o.kind.startsWith('cutOre'))]),
   ['trail','eastRoad',{clear:true,trace:2,miner:false,stoker:false,scout:false,levers:[0,1],vault:true,found:[0,1,2,3,4,5,6],used:1},false]);
  assert.deepEqual(await frame.evaluate(()=>progress.ember.perfect.slice().sort()),[0,1,2,3]);
  // A guided replay of a future puzzle must leave the story untouched.
  await frame.locator('#world').press('Escape');
  for(const key of ['journal','puzzles','ember'])await frame.locator('[data-field='+key+']').click();
  const practice=frame.frameLocator('#harbourGame');
  await practice.locator('[data-k=go4]').click();
  const snapshot=await frame.evaluate(()=>JSON.stringify(progress));
  await frame.evaluate(()=>document.querySelector('#harbourGame').contentWindow.action('solve'));
  await practice.locator('[data-k=return]').click();
  assert.equal(await frame.evaluate(()=>JSON.stringify(progress)),snapshot);
  function ride(dest){
   go(dest);
   for(let j=0;j<500&&(step||route.length||arrive);j++)moveFrame(160);
   if(modal?.type!=='lift')throw Error('Cannot reach '+dest);
   alight();return [scene,player.x,player.y]
  }
  assert.deepEqual(await frame.evaluate(ride,'eastRoad'),['ember',8,24]);
  // The old route has no incident data. Keep its return journey open.
  await page.evaluate(old=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(old)),{...save,area:'ember',fire:{arrived:true},roads:{active:2,won:[0,1,2],back:true}});
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,roadWins(2),cut.fire()]),['westRoad',3,false]);
  assert.deepEqual(await frame.evaluate(ride,'westRoad'),['reef',72,22]);
  assert.equal((await collection(page)).length,1);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

// Complete the story board through the visible controls, then verify that
// the quest advances once and only the selected difficulty earns its flag.
async function solveDualPuzzle(frame,index,mode,section='forest',replay=false){
 const puzzle=frame.locator('#harbourGame:not([hidden])');
 await puzzle.waitFor({state:'visible',timeout:12000});
 return puzzle.evaluate((panel,{index,mode,section,replay})=>{
  const doc=panel.contentDocument,board=panel.contentWindow,session=panel[section+'Session'];
  const collection={voltage:voltagePuzzles,forest:forestPuzzles,ghost:ghostPuzzles,wings:flightPuzzles,forge:forgePuzzles,lotus:lotusPuzzles,beacon:beaconPuzzles,starlight:starlightPuzzles,pearl:pearlPuzzles,chime:chimePuzzles,petal:petalPuzzles,dawn:dawnPuzzles}[section];
  const puzzle=section+' '+index;
  if(session?.page!==index||session.practice!==replay||doc.body.dataset.board!==String(index))throw Error('Wrong puzzle '+puzzle);
  if(section==='beacon'&&session.beam!==progress.roads.strait.beam)throw Error('Wrong rescue light '+puzzle);
  if(section==='starlight'&&session.letter!==(progress.roads.shoals.letter||'sea'))throw Error('Wrong letter '+puzzle);
  if((section==='pearl'||section==='chime')&&session.reply!==progress.star.reply)throw Error('Wrong Starfall reply '+puzzle);
  if((section==='petal'||section==='dawn')&&session.call!==progress.kiln.call)throw Error('Wrong First Bell call '+puzzle);
  if(replay&&(!session.direct||doc.querySelector('dialog[open]')))throw Error('Wrong replay '+puzzle);
  const story=replay&&JSON.stringify([progress.roads,progress.star,progress.deep,progress.kiln,progress.origin,progress.finale]);
  doc.getElementById(mode).click();
  if(doc.body.dataset.mode!==mode)throw Error('Wrong difficulty '+puzzle);
  if(!board.innerWidth||doc.documentElement.scrollWidth>board.innerWidth+1)throw Error('Puzzle does not fit '+puzzle);
  const {c,s,target}=board.here(),keys=board.game().solve(c,s);
  if(!keys?.length||keys.length!==target)throw Error('Unreachable target '+puzzle);
  if(section==='voltage'&&index<3||['ghost','wings','forge','lotus','beacon','starlight','pearl','chime','petal','dawn'].includes(section)){
   doc.getElementById('hint').click();
   doc.querySelector('dialog[open] [data-k="light"]').click();
   const hint=doc.querySelector('#board .highlight:enabled');
   if(!hint||hint.dataset.k!==keys[0])throw Error('Wrong hint '+puzzle);
   hint.click();
   if(doc.getElementById('undo').disabled)throw Error('Cannot undo '+puzzle);
   doc.getElementById('undo').click();
   if(JSON.stringify(board.here().s)!==JSON.stringify(s))throw Error('Undo failed '+puzzle)
  }
  for(const key of keys){
   const button=doc.querySelector('#board [data-k="'+key+'"]:enabled');
   if(!button)throw Error('Missing puzzle move '+puzzle+' '+key);
   button.click()
  }
  if(!doc.querySelector('.result.perfect')||collection.done(index)!==replay)throw Error('Bad solve '+puzzle);
  doc.querySelector('dialog[open] [data-k="return"]').click();
  const record=progress[section],other=mode==='standard'?'expert':'standard';
  if(!collection.done(index)||record.boards[index]||modal?.type==='harbour')throw Error('Result lost '+puzzle);
  if(!record[mode].won.includes(index)||!record[mode].perfect.includes(index)||
     record[other].won.includes(index)!==replay||record[other].perfect.includes(index)!==replay)throw Error('Wrong puzzle credit '+puzzle);
  if(replay&&JSON.stringify([progress.roads,progress.star,progress.deep,progress.kiln,progress.origin,progress.finale])!==story)throw Error('Replay changed the story '+puzzle);
  return modal?.page||modal?.type
 },{index,mode,section,replay})
}
const solveVoltage=(frame,index,mode)=>solveDualPuzzle(frame,index,mode,'voltage');
const solveGhost=(frame,index,mode)=>solveDualPuzzle(frame,index,mode,'ghost');
const solveFlight=(frame,index,mode)=>solveDualPuzzle(frame,index,mode,'wings');
const solveForge=(frame,index,mode)=>solveDualPuzzle(frame,index,mode,'forge');
const solveLotus=(frame,index,mode)=>solveDualPuzzle(frame,index,mode,'lotus');
const solveBeacon=(frame,index,mode)=>solveDualPuzzle(frame,index,mode,'beacon');
const solveStarlight=(frame,index,mode,replay=false)=>solveDualPuzzle(frame,index,mode,'starlight',replay);
const solvePearl=(frame,index,mode,replay=false)=>solveDualPuzzle(frame,index,mode,'pearl',replay);
const solveChime=(frame,index,mode,replay=false)=>solveDualPuzzle(frame,index,mode,'chime',replay);
const solveDawn=(frame,index,mode,replay=false)=>solveDualPuzzle(frame,index,mode,'dawn',replay);
const solvePetal=(frame,index,mode,replay=false)=>solveDualPuzzle(frame,index,mode,'petal',replay);

for(const [device,options] of profiles.filter(([name])=>/portrait|landscape|Desktop Firefox/.test(name))){
test(device+' / Fernway side trails, root travel, Briarhorn rescue and both crossings',{timeout:150000},async()=>{
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'ember',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   field:{cleared:[0,1,2,3]},roads:{active:3,won:[0,1,2]}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:50,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='fernCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  async function gate(x){
   assert.deepEqual(await frame.evaluate(x=>[nextGate(),Array.from({length:world.H},(_,y)=>walkable(x,y)).some(Boolean)],x),[x,false])
  }
  async function beat(n){
   await visit('eastRoad','rivalIntro');
   assert.equal(await frame.evaluate(()=>modal.n),n);
   await frame.evaluate(n=>{openPanel('roadBattle',{i:3,n});endRouteBattle(3,true);closePanel()},n)
  }
  async function altar(n){
   await visit('fernAltar'+n,'harbour');
   assert.equal(await solveDualPuzzle(frame,n,n===1?'standard':'expert'),'fernAltar');
   assert.deepEqual(await frame.evaluate(()=>[modal.n,progress.roads.fern.lit.length]),[n,n+1])
  }
  async function seeds(start,end){
   for(let i=start;i<end;i++)await visit('fernSeed'+i,'seed');
   assert.equal(await frame.evaluate(()=>progress.roads.fern.found.length),end)
  }
  await gate(18);
  await tap('Fern map');
  assert.equal(await frame.evaluate(()=>modal?.type),'map');
  for(const tab of ['Rivals','Seeds','Altars','Trail'])await tap(tab);
  await visit('fernLyle','rivalIntro');await visit('roadNote','chartNote');
  const ridge=await frame.evaluate(()=>{const o=objectFor('fernSeed0');return [o.x,o.y]});
  await seeds(0,1);
  await frame.evaluate(()=>closePanel());
  await tap('Fern map');await tap('Heal · Kit ×1');
  assert.equal(await frame.evaluate(()=>{const m=chartHost.party().roster[0];return m.hp===m.max}),true);
  await beat(0);await gate(40);await visit('fernLyle','duel');await seeds(1,3);await altar(0);
  await beat(1);await gate(62);await visit('fernHazel','duel');await seeds(3,5);await altar(1);
  await visit('fernSpring','spring');await tap('Rest for free');
  assert.equal(await frame.evaluate(()=>progress.roads.fern.used),1);
  await beat(2);await gate(73);await visit('fernSyl','duel');await seeds(5,7);await altar(2);
  await frame.evaluate(()=>closePanel());
  await tap('Fern map');await tap('Seeds');await tap('Ash Ridge');
  assert.deepEqual(await frame.evaluate(()=>[scene,player.x,player.y,fern.tangled()]),['trail',...ridge,true]);
  await visit('eastRoad','dialogue');
  assert.equal(await frame.evaluate(()=>progress.roads.fern.trace),1);
  await visit('roadRival3','harbour');
  assert.equal(await frame.evaluate(()=>progress.roads.fern.trace),1);
  assert.equal(await solveDualPuzzle(frame,3,'standard'),'tag');
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[progress.roads.fern.trace,roadGoal().target]),[2,'fernBeast']);
  assert.deepEqual(await frame.evaluate(()=>[progress.forest.standard.perfect,progress.forest.expert.perfect]),[[1,3],[0,2]]);
  await visit('fernArlo','alert');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y]),[66,37]);
  // Challenge the escapee through the real arena and check the save before returning.
  await tap('Battle Briarhorn');
  await page.locator('#battleArena').waitFor({state:'visible'});
  await noOverflow(page,device+' Briarhorn');
  const result=page.locator('#battleResult');
  for(let i=0;i<20;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const charged=page.locator('#elementalButton');
   await press(await charged.isEnabled()?charged:page.locator('#attackButton'))
  }
  await result.waitFor({state:'visible'});
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).roads.fern.clear),true);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  await page.locator('#lostChartDialog').waitFor({state:'visible'});
  await frame.evaluate(()=>{if(modal?.type==='fernClear')fern.finish()});
  assert.equal(await frame.evaluate(()=>!!(objectFor('fernBeast')||objectFor('fernTag'))),false);
  await gate(84);await visit('fernArlo','duel');await seeds(7,9);await beat(3);await seeds(9,10);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,progress.roads.fern,objects().some(o=>o.kind.startsWith('fernSeed'))]),
   ['eastRoad',{clear:true,trace:2,rivals:[],lit:[0,1,2],found:[0,1,2,3,4,5,6,7,8,9],used:1},false]);
  await visit('eastRoad','pass');
  assert.deepEqual(await frame.evaluate(()=>{passEnd();return [scene,player.x,player.y]}),['wood',25,32]);
  const legacy={...save,area:'wood',wood:{arrived:true},roads:{active:3,won:[0,1,2,3],back:true}};
  await page.evaluate(old=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(old)),legacy);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,roadWins(3),fern.tangled()]),['westRoad',4,false]);
  await visit('westRoad','pass');
  assert.deepEqual(await frame.evaluate(()=>{passEnd();return [scene,player.x,player.y]}),['ember',20,21]);
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
})
}

test(engineName+' / Moonwake boards resume, protect rewards and open the Moon Gate',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:12,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({
    stage:4,area:'reef',sailed:true,forged:true,rang:true,shell:true,visited:true,
    sightings:['Gustrel','Coralith','Razorfinn'],lead:'Tideclaw',field:{cleared:[0,1]},
    roads:{active:-1,won:[0,1]},wins:['rivenReef','nella']
   }))
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=async()=>{
   const f=await readyClassicFrame(page);
   await f.evaluate(installReefSolver);
   return f
  };
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const visit=kind=>frame.evaluate(kind=>{
   go(kind);
   for(let n=0;n<500&&(step||route.length||arrive);n++)moveFrame(160);
   return modal?.type||scene
  },kind);
  assert.equal(await visit('moonMara'),'dialogue');
  assert.equal(await visit('moonLab'),'moonLab');
  assert.equal(await visit('moonDoctor'),'harbour');
  const game=()=>frame.frameLocator('#harbourGame');
  await game().locator('.strip').first().click();
  assert.equal(await game().locator('.strip.selected').count(),1);
  const before=await frame.evaluate(()=>progress.reef.boards[3]);
  assert.ok(before);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  if(await frame.evaluate(()=>scene!=='moonLab'))await visit('moonLab');
  assert.equal(await visit('moonDoctor'),'harbour');
  await game().locator('.strip.selected').waitFor({state:'visible'});
  assert.equal(await frame.evaluate(()=>progress.reef.boards[3]),before);
  await game().locator('#undo').click();
  await frame.evaluate(()=>solveReef(3));
  assert.equal(await frame.evaluate(()=>progress.moon.trace),2);
  await visit('moonExit');
  // Simulate the encounter victory. The arena tests cover battle settlement.
  await frame.evaluate(()=>{progress.field.cleared.push(2);remember(true)});
  assert.equal(await visit('altar'),'harbour');
  await frame.evaluate(()=>solveReef(4));
  assert.ok(await frame.evaluate(()=>progress.low&&progress.moon.unlocked));
  await frame.evaluate(()=>{closePanel();progress.moon.rivals.push('lux','sol')});
  for(const i of [0,1,2])assert.equal(await visit('moonSeal'+i),'dialogue');
  assert.equal(await visit('moonVault'),'harbour');
  assert.equal(await frame.evaluate(()=>progress.moon.chest),false);
  await frame.evaluate(()=>solveReef(6));
  assert.equal(await frame.evaluate(()=>moon.entry('ruins').ready&&!moon.entry('ruins').done),true);
  assert.equal(await visit('vault'),'harbour');
  await frame.evaluate(()=>solveReef(5));
  assert.equal(await frame.evaluate(()=>scene),'shrine');
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.reef.won,progress.reef.perfect,progress.moon.chest]),
   ['shrine',[2,3,4,5,6],[3,4,5,6],true]);
  await frame.locator('#world').press('Escape');
  for(const key of ['journal','puzzles','moonwake'])await frame.locator('[data-field='+key+']').click();
  await game().locator('[data-k=go0]').click();
  const snapshot=await frame.evaluate(()=>JSON.stringify(progress));
  await frame.evaluate(()=>document.querySelector('#harbourGame').contentWindow.assist());
  await game().locator('[data-k=return]').click();
  assert.equal(await frame.evaluate(()=>JSON.stringify(progress)),snapshot);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Moonwake interiors, reversible tides and one-time quest rewards',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:12,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('monsterInventory',JSON.stringify({potion:1,xp_charged:1}));
   localStorage.setItem('monsterHunterEconomy','25');
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({
    stage:4,area:'reef',sailed:true,forged:true,rang:true,shell:true,visited:true,
    sightings:['Gustrel','Coralith','Razorfinn'],lead:'Tideclaw',field:{cleared:[0,1,2]},
    roads:{active:-1,won:[0,1]},wins:['rivenReef','nella'],low:false,moon:{unlocked:true}
   }));
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const icon=await frame.waitForFunction(()=>{
   const b=buttons.find(b=>b.label==='Reef map');
   return b&&{x:b.x+b.w/2,y:b.y+b.h/2}
  });
  const view=frame.locator('#world'),position=await icon.jsonValue();
  if(options.hasTouch)await view.tap({position});else await view.click({position});
  assert.equal(await frame.evaluate(()=>modal?.type),'map');

  // The shop and the free clinic must be accessible from a new reef save.
  const visit=dest=>frame.evaluate(dest=>{
   go(dest);
   for(let n=0;n<500&&(step||route.length||arrive);n++)moveFrame(160);
   return scene
  },dest);
  assert.equal(await visit('moonClinic'),'moonClinic');
  await visit('moonNurse');
  await frame.locator('#townPanel[open]').getByRole('button',{name:'Heal my team'}).click();
  assert.equal(await frame.evaluate(()=>{const lead=chartHost.party().roster[0];return lead.hp===lead.max}),true);
  await frame.locator('#townPanel header button').click();
  assert.equal(await visit('moonMart'),'moonMart');
  await visit('moonVendor');
  await page.locator('#marketplaceSection').waitFor({state:'visible',timeout:8000});
  await page.locator('#storyReturn').click();
  frame=await story();
  assert.equal(await frame.evaluate(()=>scene),'moonMart');
  assert.equal(await visit('moonExit'),'reef');

  const tour=await frame.evaluate(()=>{
   function walk(){
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    if(step||route.length||arrive)throw Error('Stalled in '+scene);
    draw()
   }
   function visit(dest,where,type){
    go(dest);walk();
    if(scene!==where||type&&modal?.type!==type)throw Error(dest+' opened '+modal?.type+' at '+scene+' '+player.x+','+player.y);
   }
   function tap(label){
    draw();
    const b=buttons.find(b=>b.label===label);
    if(!b)throw Error('Missing '+label);
    clickAt(b.x+b.w/2,b.y+b.h/2,1)
   }
   function accept(id){
    if(modal?.job!==id)throw Error('Missing request '+id);
    tap('Accept request');closePanel()
   }
   function claim(id){
    if(modal?.job!==id||!moon.entry(id).ready)throw Error('Incomplete '+id);
    tap('Claim reward');
    if(!moon.entry(id).done||chartHost.reefReward(id)!==false)throw Error('Invalid reward settlement '+id);
    tap('Keep exploring')
   }
   if(progress.low||!progress.moon.unlocked||objectFor('moon_lux'))throw Error('Expected high tide');
   visit('moonCave','reef','dialogue');closePanel();
   visit('moonHome','moonHome');visit('moonLog','moonHome','dialogue');advance();accept('fisher');
   visit('moonLab','moonLab');visit('moonScope','moonLab','dialogue');advance();accept('crystals');
   visit('moonMara','reef','moonCard');accept('nets');
   for(let n=0;n<3;n++)visit('moonNet'+n,'reef');
   claim('nets');
   visit('altar','reef','dialogue');advance();
   if(!progress.low||modal?.type!=='ebb')throw Error('Sluice did not change tide');
   closePanel();
   visit('moonLost','reef','dialogue');advance();claim('fisher');
   visit('moonSeal0','reef','dialogue');
   if(progress.moon.seals.length!==0)throw Error('Unchallenged warden unlocked a tablet');
   visit('moon_lux','reef','moonCard');
   if(modal.rival.id!=='lux')throw Error('Missing warden');
   visit('moonCave','moonCave');
   // (7,11) is a normal cave tile, even though it exits smaller buildings.
   walkTo(loc(7,11));walk();
   if(scene!=='moonCave'||!same(player,loc(7,11)))throw Error('Cavern path exits unexpectedly');
   for(let n=0;n<5;n++)visit(moon.roomGoal().target,'moonCave');
   claim('crystals');
   visit('moonCaveChest','moonCave','dialogue');closePanel();
   return [progress.moon.shards.length,moon.kits(),moon.roomGoal().target]
  });
  assert.deepEqual(tour,[5,1,'moonExit']);
  const rewards=()=>page.evaluate(()=>{
   const bag=JSON.parse(localStorage.getItem('monsterInventory'));
   return [bag.potion,bag.xp_charged,Number(localStorage.getItem('monsterHunterEconomy'))]
  });
  assert.deepEqual(await rewards(),[4,3,145]);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.low,moon.roomGoal().target,moon.kits(),
   ['nets','crystals','fisher'].map(k=>moon.entry(k).done)]),['moonCave',true,'moonExit',1,[true,true,true]]);
  assert.equal(await visit('altar'),'reef');
  await frame.evaluate(()=>advance());
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.low,progress.moon.unlocked,progress.moon.shards.length,
   progress.moon.rescued,!!objectFor('moon_lux'),chartHost.reefReward('crystals')]),['reef',false,true,5,true,false,false]);
  assert.deepEqual(await rewards(),[4,3,145]);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Emberfall rail incident, hidden caches, cooling puzzle, crown and legacy route',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'ember',fire:{arrived:true,briefed:true,gloves:true},sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,
   sightings:['Emberfang','Gustrel','Coralith','Razorfinn'],field:{cleared:[0,1,2]},roads:{active:-1,won:[0,1,2]}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:26,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const position=await frame.waitForFunction(()=>{
   const b=buttons.find(o=>o.label==='Crater map');
   return b&&{x:b.x+b.w/2,y:b.y+b.h/2}
  });
  const point=await position.jsonValue(),view=frame.locator('#world');
  if(options.hasTouch)await view.tap({position:point});else await view.click({position:point});
  assert.equal(await frame.evaluate(()=>modal?.type),'map');
  function walk(dest){
   go(dest);
   for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
   draw();
   return modal?.page||modal?.type||scene
  }
  const visit=async(dest,expected)=>assert.equal(await frame.evaluate(walk,dest),expected,dest);
  const tap=label=>frame.evaluate(label=>{
   draw();
   const button=buttons.find(b=>b.label===label);
   if(!button)throw Error('No action '+label);
   clickAt(button.x+button.w/2,button.y+button.h/2,1);draw()
  },label);
  await tap('Rivals');await tap('Team');await tap('Finds');
  for(const dest of ['fall_nix','fall_orin','fall_mae'])await visit(dest,'rival');
  for(let i=0;i<3;i++)await visit('glass'+i,'find');
  await frame.evaluate(installEmberSolver);
  await visit('fallLumi','harbour');
  const lens=frame.frameLocator('#harbourGame');
  await lens.locator('#board .mirror').first().click();
  const resume=await frame.evaluate(()=>progress.ember.boards[5]);
  assert.ok(resume);
  await lens.locator('#list').click();
  assert.equal(await frame.evaluate(()=>progress.fire.fall.lens),false);
  await visit('fallLumi','harbour');
  await lens.locator('#undo:enabled').waitFor({state:'visible'});
  assert.equal(await frame.evaluate(()=>progress.ember.boards[5]),resume);
  await lens.locator('#undo').click();
  assert.equal(await frame.evaluate(()=>solveEmber(5)),'lens');
  await tap('Open Finds');await tap('Rail End');
  await frame.evaluate(()=>{for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160)});
  assert.equal(await frame.evaluate(()=>modal?.o?.n),3);
  await visit('glass4','find');
  await tap('Keep exploring');await tap('Crater map');await tap('Team');await tap('Heal · Kit ×5');
  assert.equal(await frame.evaluate(()=>{const m=chartHost.party().roster[0];return m.hp===m.max}),true);
  await visit('shaft','dialogue');
  await visit('escapee','dialogue');
  await visit('fallBrake','harbour');
  assert.equal(await frame.evaluate(()=>progress.fire.fall.brake),false);
  assert.equal(await frame.evaluate(()=>solveEmber(4)),'stop');
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[objective().target,progress.fire.fall,fall.items().length]),
   ['escapee',{warned:true,brake:true,lens:true,found:[0,1,2,3,4],used:1,rivals:[]},0]);
  assert.deepEqual(await frame.evaluate(()=>progress.ember.perfect.slice().sort()),[4,5]);
  await visit('escapee','town');
  assert.equal(await frame.getByRole('button',{name:'Battle Cragclaw'}).isVisible(),true);
  await frame.locator('#townPanel .cross').click();
  // Load a save after Cragclaw. The battle engine is exercised separately.
  await page.evaluate(()=>{
   const key='scanbornLostChartV1',s=JSON.parse(localStorage.getItem(key));
   s.field.cleared.push(3);localStorage.setItem(key,JSON.stringify(s))
  });
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.equal(await frame.evaluate(()=>!!objectFor('escapee')),false);
  await visit('shaft','mine');
  for(const dest of ['fall_holt','fall_iris'])await visit(dest,'rival');
  for(let i=5;i<8;i++)await visit('glass'+i,'find');
  await visit('sanctum','mine');
  assert.equal(await frame.evaluate(()=>!!pathTo(player,[objectFor('sanctum')])),false);
  await visit('eastVent','mine');await visit('westVent','mine');await visit('cooler','harbour');
  await frame.evaluate(installEmberSolver);
  assert.equal(await frame.evaluate(()=>progress.fire.bridge),false);
  assert.equal(await frame.evaluate(()=>solveEmber(6)),'bridge');
  await visit('sanctum','heart');
  await visit('glass8','find');await visit('glass9','find');
  await visit('fallKeeper','dialogue');await visit('fallSpring','spring');await tap('Rest for free');
  await visit('tyrant','boss');
  assert.equal(await frame.evaluate(()=>buttons.some(b=>b.label==='Battle Infernodrake')),true);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,objective().target,progress.fire.fall.found.length,progress.fire.fall.used,progress.fire.won]),
   ['heart','tyrant',10,1,false]);
  assert.deepEqual(await frame.evaluate(()=>progress.ember.perfect.slice().sort()),[4,5,6]);
  // A player who won on the former map can pick up the crown without a refight.
  await page.evaluate(old=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(old)),
   {...save,area:'heart',field:{cleared:[0,1,2,3]},fire:{...save.fire,vents:['westVent','eastVent'],bridge:true,won:true}});
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  await visit('tyrant','crown');
  await visit('outHeart','mine');await visit('outMine','ember');
  await visit('cinder','dialogue');await tap('Take the forest trail');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.active,progress.fire.crown]),['trail',3,true]);
  assert.equal((await collection(page)).length,1);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const [device,options] of profiles.filter(([name])=>/portrait|landscape|Desktop Firefox/.test(name))){
test(device+' / Oaklord warns, rewards a win, saves the Verdant Sigil and resets on rematch',{timeout:150000},async()=>{
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:30,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({
    stage:4,area:'root',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
    wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,
    sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback'],
    fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
    field:{cleared:[0,1,2,3,4]},roads:{active:-1,won:[0,1,2,3]},
    wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true}
   }))
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  const arena=page.locator('#battleArena'),pulse=page.locator('#hollowBattlePulse'),result=page.locator('#battleResult');
  async function approach(label){
   assert.deepEqual(await frame.evaluate(()=>{
    go('oak');
    for(let i=0;i<200&&(step||route.length||arrive);i++)moveFrame(160);
    draw();return [scene,modal?.page]
   }),['root','boss']);
   await tap(label);
   await confirmGuardian(page,press,20);
   await arena.waitFor({state:'visible'});
   await pulse.waitFor({state:'visible'});
   assert.match(await pulse.textContent(),/Phase 1.*Root Bind next turn/);
   await noOverflow(page,device+' Oaklord')
  }
  await approach('Battle Oaklord');
  let guarded=false;
  for(let i=0;i<18;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   if(await arena.getAttribute('data-root-state')==='bind'){
    assert.match(await pulse.textContent(),/Guard to heal/);
    await press(page.locator('#defendButton'));guarded=true
   }else{
    const charged=page.locator('#elementalButton');
    await press(await charged.isEnabled()?charged:page.locator('#attackButton'))
   }
  }
  assert.equal(guarded,true);
  await result.waitFor({state:'visible'});
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).wood.victory),true);
  const roster=await collection(page);
  assert.deepEqual(roster.map(m=>m.barcode),['FIRST-HUNT']);
  assert.ok(roster[0].xp>10||roster[0].level>30);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  frame=await story();
  await tap('Take the Verdant Sigil');
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).wood.sigil),true);
  for(const label of ['Read the carving','Trace the cables','Follow the signal','Keep exploring'])await tap(label);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[progress.wood.sigil,progress.wood.read,objective().target]),[true,true,'rootExit']);
  await approach('Rematch');
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).wood.sigil),true);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});
}

test(engineName+' / Verdant Hollow nursery rescue, twelve finds, travel and legacy bridge',{timeout:150000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'wood',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true},field:{cleared:[0,1,2,3]},roads:{active:-1,won:[0,1,2,3]}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:50,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='hollowCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const map=async tab=>{await close();await tap('Forest map');await tap(tab)};
  async function collect(a,b){
   for(let i=a;i<b;i++)await visit('amber'+i,'amber');
   assert.equal(await frame.evaluate(()=>progress.wood.hollow.found.length),b)
  }
  await visit('climb');
  await visit('ivy','dialogue');
  assert.equal(await frame.evaluate(()=>{
   for(let j=0;j<8&&modal?.type==='dialogue';j++)advance();
   return progress.wood.rubbing
  }),true);
  await visit('lower');
  await visit('grove');
  assert.equal(await frame.evaluate(()=>scene),'wood');
  for(const key of ['tess','lev','uma'])await visit('hollow_'+key,'rival');
  await collect(0,6);
  await visit('postWood','post');
  await map('Posts');await tap('Heal · Kit ×6');
  assert.equal(await frame.evaluate(()=>progress.wood.hollow.used),1);
  await visit('escapee','dialogue');
  await visit('escapee','sack');
  await visit('escapee','harbour');
  assert.equal(await frame.evaluate(()=>hollow.water()),false);
  assert.equal(await solveDualPuzzle(frame,4,'expert'),'flood');
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[objective().target,hollow.water(),hollow.safe()]),['escapee',true,false]);
  await visit('escapee','town');
  await press(frame.locator('#townPanel').getByRole('button',{name:'Battle Blazetail',exact:true}));
  await page.locator('#battleArena').waitFor({state:'visible'});
  await noOverflow(page,engineName+' Blazetail');
  const result=page.locator('#battleResult');
  for(let i=0;i<20;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const charged=page.locator('#elementalButton');
   await press(await charged.isEnabled()?charged:page.locator('#attackButton'))
  }
  await result.waitFor({state:'visible'});
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).field.cleared.includes(4)),true);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  await page.locator('#lostChartDialog').waitFor({state:'visible'});
  await frame.evaluate(()=>hollow.finish());
  assert.equal(await frame.evaluate(()=>!!objectFor('escapee')),false);
  await visit('dewPool','spring');await tap('Rest for free');
  await visit('climb');
  for(const k of ['elio','nora'])await visit('hollow_'+k,'rival');
  await visit('postCanopy','post');
  await visit('windChimes','harbour');
  assert.equal(await solveDualPuzzle(frame,5,'standard'),'chimes');
  assert.equal(await frame.evaluate(()=>progress.wood.hollow.chimes),true);
  await collect(6,10);
  await map('Posts');await tap('Hollow');
  assert.equal(await frame.evaluate(()=>scene),'wood');
  for(const k of ['dew','fern','sun'])await visit(k,'imprint');
  await visit('seal','harbour');
  assert.equal(await frame.evaluate(()=>progress.wood.open),false);
  assert.equal(await solveDualPuzzle(frame,6,'expert'),'sprout');
  await visit('grove');
  await visit('hollow_aldan','rival');
  await collect(10,12);
  await visit('oak','boss');
  await visit('postRoot','post');
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[progress.forest.standard.perfect,progress.forest.expert.perfect]),[[5],[4,6]]);
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.wood.hollow]),
   ['root',{trace:2,water:true,chimes:true,posts:['wood','canopy','root'],rivals:[],found:Array.from({length:12},(_,i)=>i),used:1}]);
  for(const [label,area] of [['Highbough','canopy'],['Hollow','wood'],['Rootheart','root']]){
   await map('Posts');await tap(label);
   assert.deepEqual(await frame.evaluate(()=>[scene,hollow.items().some(o=>o.kind.startsWith('amber'))]),[area,false])
  }
  await visit('rootExit');
  const old={...save,wood:{...save.wood,rubbing:true,runes:['dew','fern','sun'],open:true},field:{cleared:[0,1,2,3,4]}};
  await page.evaluate(old=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(old)),old);
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[objective().target,hollow.safe(),progress.wood.hollow.found.length]),['grove',true,0]);
  await visit('grove');await visit('oak','boss');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Copper Heights signal repairs, rail tickets, Ferravex rescue and return journey',{timeout:150000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'wood',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   field:{cleared:[0,1,2,3,4]},roads:{active:-1,won:[0,1,2,3]}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:50,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='copperCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  async function gate(x){
   assert.deepEqual(await frame.evaluate(x=>[nextGate(),Array.from({length:world.H},(_,y)=>walkable(x,y)).some(Boolean)],x),[x,false])
  }
  async function beat(n){
   await visit('eastRoad','rivalIntro');
   assert.equal(await frame.evaluate(()=>modal.n),n);
   await frame.evaluate(n=>{openPanel('roadBattle',{i:4,n});endRouteBattle(4,true);closePanel()},n)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  async function tickets(a,b){
   for(let i=a;i<b;i++)await visit('copperTicket'+i,'ticket');
   assert.equal(await frame.evaluate(()=>progress.roads.copper.found.length),b)
  }
  async function relay(n){
   await visit('copperRelay'+n,'harbour');
   assert.equal(await solveVoltage(frame,n,n===1?'expert':'standard'),'copperRelay');
   assert.equal(await frame.evaluate(()=>progress.roads.copper.lit.length),n+1)
  }
  await visit('terra','platform');await tap('Board skyrail');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.active,world.W,world.H]),['trail',4,99,86]);
  await gate(18);
  await tap('Rail map');
  for(const label of ['Tickets','East   7–12','Signals','Rivals','Line'])await tap(label);
  await visit('copperPax','rivalIntro');await visit('roadNote','chartNote');
  await tickets(0,2);await frame.evaluate(()=>closePanel());
  await tap('Rail map');await tap('Heal · Kit ×2');
  assert.equal(await frame.evaluate(()=>{const m=chartHost.party().roster[0];return m.hp===m.max}),true);
  await beat(0);await gate(40);
  await visit('copperPax','duel');await visit('copperKite','duel');
  await tickets(2,4);await relay(0);
  await beat(1);await gate(63);
  await visit('copperBrix','duel');await visit('copperSpring','spring');await tap('Rest for free');
  await tickets(4,7);await relay(1);
  await beat(2);await gate(75);
  await visit('copperPip','duel');await tickets(7,9);await relay(2);
  await frame.evaluate(()=>closePanel());
  await tap('Rail map');await tap('Tickets');await tap('Pine Bluffs');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y,copper.fault()]),[7,68,true]);
  await visit('eastRoad','dialogue');
  assert.equal(await frame.evaluate(()=>progress.roads.copper.trace),1);
  await visit('roadRival3','harbour');
  assert.equal(await solveVoltage(frame,3,'expert'),'tag');
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[progress.voltage.standard.perfect,progress.voltage.expert.perfect]),[[0,2],[1,3]]);
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,progress.roads.copper.lit,copper.kits()]),['copperBeast',[0,1,2],8]);
  await visit('copperSola','alert');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y]),[68,43]);
  await tap('Battle Ferravex');
  await page.locator('#battleArena').waitFor({state:'visible'});
  await noOverflow(page,engineName+' Ferravex');
  const result=page.locator('#battleResult');
  for(let i=0;i<32;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const charged=page.locator('#elementalButton');
   await press(await charged.isEnabled()?charged:page.locator('#attackButton'))
  }
  await result.waitFor({state:'visible'});
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).roads.copper.clear),true);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  await page.locator('#lostChartDialog').waitFor({state:'visible'});
  await frame.evaluate(()=>{if(modal?.type==='copperClear')copper.finish()});
  assert.equal(await frame.evaluate(()=>!!(objectFor('copperBeast')||objectFor('copperTag'))),false);
  await gate(85);await visit('copperSola','duel');
  await tickets(9,11);await beat(3);await tickets(11,12);
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,progress.roads.copper,objects().some(o=>o.kind.startsWith('copperTicket'))]),
   ['eastRoad',{clear:true,trace:2,rivals:[],lit:[0,1,2],found:Array.from({length:12},(_,i)=>i),used:1},false]);
  await visit('eastRoad','rail');
  assert.deepEqual(await frame.evaluate(()=>{stepOff();return [scene,player.x,player.y]}),['spire',23,31]);
  const legacy={...save,area:'spire',storm:{arrived:true},roads:{active:4,won:[0,1,2,3,4],back:true}};
  await page.evaluate(old=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(old)),legacy);
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,roadWins(4),copper.fault()]),['westRoad',4,false]);
  await visit('westRoad','rail');
  assert.deepEqual(await frame.evaluate(()=>{stepOff();return [scene,player.x,player.y]}),['wood',25,32]);
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const [device,options] of profiles.filter(([name])=>/portrait|landscape|Desktop Firefox/.test(name))){
test(device+' / Thundoraptor warns, staggers, awards the Storm Lens, saves the reply and rematches',{timeout:150000},async()=>{
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:35,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({
    stage:4,area:'summit',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
    wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,
    sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix'],
    fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
    field:{cleared:[0,1,2,3,4,5]},roads:{active:-1,won:[0,1,2,3,4]},
    wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
    storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true}
   }))
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  const arena=page.locator('#battleArena'),pulse=page.locator('#spireBattlePulse'),result=page.locator('#battleResult');
  async function approach(label){
   assert.deepEqual(await frame.evaluate(()=>{
    go('raptor');
    for(let i=0;i<200&&(step||route.length||arrive);i++)moveFrame(160);
    draw();return [scene,!!modal]
   }),['summit',true]);
   await tap(label);
   await confirmGuardian(page,press,25);
   await arena.waitFor({state:'visible'});
   await pulse.waitFor({state:'visible'});
   assert.match(await pulse.textContent(),/Phase 1.*Sky Dive next turn/);
   await noOverflow(page,device+' Thundoraptor')
  }
  await approach('Battle Thundoraptor');
  let guarded=false,grounded=false;
  for(let i=0;i<18;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const state=await arena.getAttribute('data-spire-state');
   if(state==='dive'){
    assert.match(await pulse.textContent(),/Guard to ground/);
    await press(page.locator('#defendButton'));guarded=true
   }else{
    if(state==='grounded'){
     assert.match(await pulse.textContent(),/Free strike \+50%/);
     grounded=true
    }
    const charged=page.locator('#elementalButton');
    await press(await charged.isEnabled()?charged:page.locator('#attackButton'))
   }
  }
  assert.equal(guarded,true);
  assert.equal(grounded,true);
  await result.waitFor({state:'visible'});
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).storm.won),true);
  const roster=await collection(page);
  assert.deepEqual(roster.map(m=>m.barcode),['FIRST-HUNT']);
  assert.ok(roster[0].xp>10||roster[0].level>35);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  frame=await story();
  await tap('Take the Storm Lens');
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).storm.lens),true);
  await tap('Open the radio');
  assert.equal(await solveVoltage(frame,6,'expert'),'radio');
  assert.deepEqual(await frame.evaluate(()=>[progress.storm.tuned,progress.storm.reply]),[true,'']);
  for(const label of ['1  ·  Lyra   /   Check the lab records','Next  ›','See Stormspire','Keep exploring'])await tap(label);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[progress.storm.lens,progress.storm.reply,objective().target,progress.voltage.expert.perfect]),
   [true,'lyra','tram',[6]]);
  await approach('Rematch');
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).storm.reply),'lyra');
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});
}

test(engineName+' / Stormspire blackout, Gearmantis rescue, fifteen shards, aerials and sky pads',{timeout:150000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'spire',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true},field:{cleared:[0,1,2,3,4]},roads:{active:-1,won:[0,1,2,3,4]}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:50,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='spireCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const map=async tab=>{await close();await tap('Storm map');await tap(tab)};
  async function collect(a,b){
   for(let i=a;i<b;i++)await visit('shard'+i,'shard');
   assert.equal(await frame.evaluate(()=>progress.storm.array.found.length),b)
  }
  async function floor(area,w,h,rivals,steps,a,b){
   assert.deepEqual(await frame.evaluate(()=>[scene,world.W,world.H]),[area,w,h]);
   for(const key of rivals)await visit('spire_'+key,'rival');
   await visit('skyPad','post');
   await map('Shards');await tap('Tune aerial');
   assert.equal(await frame.evaluate(()=>{
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    return modal?.page
   }),'aerial');
   for(const label of steps)await tap(label);
   await tap('See shards');
   assert.equal(await frame.evaluate(()=>progress.storm.array.lit.includes(scene)),true);
   await collect(a,b)
  }
  await floor('spire',86,67,['nia','otto','lux'],['Cycles','Gain','Gain'],0,6);
  await map('Travel');await tap('Heal · Kit ×6');
  assert.equal(await frame.evaluate(()=>progress.storm.array.used),1);
  await visit('westRod','rod');
  await visit('eastRod','dialogue');
  await visit('escapee','dialogue');await visit('escapee','tag');
  await visit('southCut','breaker');await reload();
  assert.deepEqual(await frame.evaluate(()=>[objective().target,spire.isolated(),progress.storm.rods]),['northCut',false,['west']]);
  await visit('northCut','harbour');
  assert.equal(await solveVoltage(frame,4,'standard'),'breaker');
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[objective().target,spire.isolated(),spire.safe()]),['escapee',true,false]);
  await visit('escapee','town');
  await press(frame.locator('#townPanel').getByRole('button',{name:'Battle Gearmantis',exact:true}));
  await page.locator('#battleArena').waitFor({state:'visible'});
  await noOverflow(page,engineName+' Gearmantis');
  const result=page.locator('#battleResult');
  for(let i=0;i<20;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const charged=page.locator('#elementalButton');
   await press(await charged.isEnabled()?charged:page.locator('#attackButton'))
  }
  await result.waitFor({state:'visible'});
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).field.cleared.includes(5)),true);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  await page.locator('#lostChartDialog').waitFor({state:'visible'});
  await frame.evaluate(()=>spire.finish());
  assert.equal(await frame.evaluate(()=>!!objectFor('escapee')),false);
  await visit('eastRod','rod');await visit('station');
  await floor('grid',70,54,['din','tesla'],['Cycles','Cycles','Phase'],6,11);
  await visit('healCoil','coil');await tap('Rest for free');
  await visit('elevator');assert.equal(await frame.evaluate(()=>scene),'grid');
  await visit('westCell');await visit('eastCell');await visit('panel','harbour');
  assert.equal(await solveVoltage(frame,5,'expert'),'reboot');
  await visit('elevator');
  await floor('summit',52,43,['ren','asha'],['Cycles','Cycles','Gain','Phase','Phase'],11,15);
  await visit('raptor','boss');await reload();
  assert.deepEqual(await frame.evaluate(()=>[progress.voltage.standard.perfect,progress.voltage.expert.perfect]),[[4],[5]]);
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.storm.array]),['summit',{
   trace:2,breakers:[0,1],isolated:true,lit:['spire','grid','summit'],posts:['spire','grid','summit'],
   rivals:[],found:Array.from({length:15},(_,i)=>i),used:1}]);
  for(const [label,area] of [['Power Station','grid'],['Stormspire','spire'],['High Array','summit']]){
   await map('Travel');await tap(label);
   assert.deepEqual(await frame.evaluate(()=>[scene,spire.items().some(o=>o.kind.startsWith('shard'))]),[area,false])
  }
  await map('Shards');await tap('Sky Bell');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y]),[24,37]);
  await visit('descend');await visit('leaveGrid');await visit('station');await visit('elevator');
  await visit('raptor','boss');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Aurora Spine, both rescues, the masked Seeker, future call and legacy cable pass',{timeout:180000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'summit',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   field:{cleared:[0,1,2,3,4,5]},roads:{active:-1,won:[0,1,2,3,4]}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:74,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='ghostCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const map=async tab=>{await close();await tap('Spine map');await tap(tab)};
  async function collect(a,b){
   for(let i=a;i<b;i++)await visit('iceStar'+i,'cache');
   assert.equal(await frame.evaluate(()=>progress.roads.aurora.found.length),b)
  }
  const advance=async n=>{
   assert.equal(await frame.evaluate(n=>{
    openPanel('roadBattle',{i:5,n});endRouteBattle(5,true);closePanel();
    return roadWins(5)
   },n),n+1)
  };
  async function buttonsInOrder(...labels){for(const k of labels)await tap(k)}
  const target=async kind=>assert.equal(await frame.evaluate(()=>roadGoal().target),kind);
  await visit('tram','call');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.active,world.W,world.H]),['trail',5,120,94]);
  await tap('Find Riven');
  assert.equal(await frame.evaluate(()=>{
   for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
   return modal.page
  }),'answer');
  await target('roadRival');
  await map('Case');await buttonsInOrder('Rivals','Stars','13–15','Trail');
  await visit('roadNote','chartNote');await visit('ghostFen','duel');await collect(0,2);
  await map('Trail');await tap('Heal · Kit ×2');
  assert.equal(await frame.evaluate(()=>progress.roads.aurora.used),1);
  await advance(0);await target('ghostStation');
  await visit('ghostMari','duel');await collect(2,5);
  await visit('roadRival1','harbour');
  assert.equal(await solveGhost(frame,0,'standard'),'radio');
  await visit('ghostPrints','prints');await buttonsInOrder('Ski lines','Boots');
  await visit('ghostTali','harbour');
  assert.equal(await solveGhost(frame,1,'expert'),'tali');
  await reload();await target('roadRival1');
  await advance(1);await visit('ghostKit','duel');await collect(5,8);
  await visit('ghostWes','wes');
  await map('Stars');await tap('✓  Fir Hollow');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y]),[7,77]);
  await advance(2);await visit('ghostOrin','duel');await collect(8,11);
  await visit('ghostSpring','spring');await tap('Rest for free');
  await visit('ghostWreck','harbour');
  assert.equal(await solveGhost(frame,2,'standard'),'box');
  await advance(3);await target('ghostDoor');await visit('ghostVale','duel');await collect(11,14);
  assert.equal(await frame.evaluate(()=>pathTo(player,[loc(97,68)])),null);
  await visit('ghostDoor','harbour');
  assert.equal(await solveGhost(frame,3,'expert'),'open');
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[progress.ghost.standard.perfect,progress.ghost.expert.perfect]),[[0,2],[1,3]]);
  await target('ghostMask');
  await visit('ghostMask','mask');await tap('Battle Masked Seeker');
  await page.locator('#battleArena').waitFor({state:'visible'});
  await noOverflow(page,engineName+' Masked Seeker');
  const result=page.locator('#battleResult');
  for(let i=0;i<40;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
    !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const breaker=page.locator('#breakerButton');
   await press(await breaker.isEnabled()?breaker:page.locator('#attackButton'))
  }
  await result.waitFor({state:'visible'});
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).roads.aurora.step),8);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  frame=await story();await target('ghostTape');
  await visit('ghostTape','tape');await tap('Compare timestamps');
  assert.equal(await frame.evaluate(()=>modal.page),'future');
  await reload();await target('roadRival4');
  await advance(4);await collect(14,15);await reload();
  assert.deepEqual(await frame.evaluate(()=>[progress.roads.aurora,!!objectFor('ghostMask'),roadGoal().target]),
   [{step:9,rivals:[],found:Array.from({length:15},(_,i)=>i),used:1},false,'eastRoad']);
  await visit('eastRoad','cable');
  assert.deepEqual(await frame.evaluate(()=>{disembark();return [scene,objective().target,progress.storm.reply]}),['pass','eira','terra']);
  const roster=await collection(page);
  assert.deepEqual(roster.map(m=>m.barcode),['FIRST-HUNT']);assert.ok(roster[0].xp>10||roster[0].level>74);
  const old={...save,area:'pass',ice:{arrived:true},roads:{active:5,back:true,won:[0,1,2,3,4,5]}};
  await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),old);
  await reload();await target('westRoad');
  assert.equal(await frame.evaluate(()=>roadWins(5)),5);
  await visit('westRoad','cable');
  assert.deepEqual(await frame.evaluate(()=>{disembark();return [scene,player.x,player.y]}),['summit',16,14]);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Frostlock, Icefall transmissions, sunstones, Whiteout and the Skyreach flight',{timeout:180000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'pass',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   ice:{arrived:true},field:{cleared:[0,1,2,3,4,5,6]},roads:{active:-1,won:[0,1,2,3,4,5],aurora:{step:9}}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:28,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='frostCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const target=async dest=>assert.equal(await frame.evaluate(()=>objective().target),dest);
  const dialogue=()=>frame.evaluate(()=>{while(modal?.type==='dialogue')advance()});
  const collect=async(a,b)=>{for(let i=a;i<b;i++)await visit('frostCache'+i,'find')};
  await target('eira');
  await visit('eira','dialogue');await dialogue();await target('basinLift');
  await visit('frost_liv','duel');await visit('frost_bo','duel');
  await collect(0,6);await close();await tap('Frost map');await tap('Heal · Kit ×6');
  await visit('basinLift','lift');await tap('Ride the lift');await target('echoPost');
  await visit('frost_nellie','duel');await visit('frost_sion','duel');await visit('frost_inga','duel');
  await collect(9,18);await visit('echoSpring','spring');await tap('Rest for free');
  await visit('echoPost','harbour');await target('echoPost');
  assert.equal(await solveGhost(frame,4,'expert'),'pair');
  await reload();await target('echoFalls');
  await visit('echoFalls','harbour');
  assert.equal(await solveGhost(frame,5,'standard'),'voices');
  await target('echoBeacon');
  await visit('echoBeacon','harbour');
  assert.equal(await solveGhost(frame,6,'expert'),'send');
  await reload();await target('echoBeacon');
  assert.deepEqual(await frame.evaluate(()=>[progress.ghost.standard.perfect,progress.ghost.expert.perfect]),[[5],[4,6]]);
  await visit('echoBeacon','send');await tap('Send red flares');await target('snowLift');
  await visit('snowLift',undefined);await target('Frosthorn');
  await visit('Frosthorn','wild');await tap('Match signal');
  await frame.evaluate(()=>modal.seq.forEach(markChoice));
  for(const name of ['westBell','midBell','eastBell'])await visit(name,'chime');
  await visit('cavern',undefined);
  await visit('frost_jem','duel');await collect(6,9);
  for(const key of ['west','east','iceDoor']){
   await visit(key,'skate');
   assert.equal(await frame.evaluate(()=>{
    for(let j=0;j<60&&modal.type==='skate';j++)skateMove(iceHint(rinks[modal.id],modal.state));
    return modal.type
   }),'cleared')
  }
  await visit('northGate',undefined);await reload();await target('titan');
  const echo=await frame.evaluate(()=>progress.ice.echo);
  assert.deepEqual(echo,{step:4,found:Array.from({length:18},(_,i)=>i),used:1,rivals:[]});
  await visit('titan','titan');await tap('Battle Frosttitan');
  await confirmGuardian(page,press,30);
  const arena=page.locator('#battleArena'),pulse=page.locator('#frostBattlePulse'),result=page.locator('#battleResult');
  await pulse.waitFor({state:'visible'});assert.match(await pulse.textContent(),/Phase 1.*Whiteout next turn/);
  await noOverflow(page,'Frosttitan');
  let caught=false,spent=false;
  for(let i=0;i<22;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const state=await arena.getAttribute('data-frost-state');
   if(state==='whiteout'){
    assert.match(await pulse.textContent(),/Guard for a shard/);
    await press(page.locator('#defendButton'));caught=true
   }else{
    if(state==='thaw')spent=true;
    const elemental=page.locator('#elementalButton');
    await press(await elemental.isEnabled()?elemental:page.locator('#attackButton'))
   }
  }
  await result.waitFor({state:'visible'});
  assert.ok(caught&&spent);assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).ice.won),true);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  frame=await story();await tap('Take the Ice Prism');await tap('Open the capsule');
  await frame.evaluate(()=>readCapsule());await dialogue();
  assert.equal(await frame.evaluate(()=>modal.page),'after');
  await tap('See the northern lights');await tap('Fly to Skyreach');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.active,progress.ice.decoded]),['trail',6,true]);
  const roster=await collection(page);
  assert.deepEqual(roster.map(m=>m.barcode),['FIRST-HUNT']);assert.ok(roster[0].xp>10||roster[0].level>28);
  const old={...save,area:'icevault',sightings:[...save.sightings,'Frosthorn'],ice:{arrived:true,met:true,
   bells:['westBell','midBell','eastBell'],mirrors:['west','east'],bridge:true,won:true,prism:true,decoded:true}};
  await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),old);
  await reload();await visit('titan','titan');
  assert.ok(await frame.evaluate(()=>buttons.some(b=>b.label==='Rematch Frosttitan')));
  await visit('toCaves',undefined);await visit('snowTown',undefined);
  await visit('basinLift','lift');await tap('Ride the lift');await reload();await target('echoPost');
  assert.equal(await frame.evaluate(()=>progress.ice.decoded),true);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Cloudwalk, The Missing Flight, two glider courses and eighteen caches',{timeout:180000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'pass',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix','Frosthorn'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   ice:{arrived:true,met:true,bells:['westBell','midBell','eastBell'],mirrors:['west','east'],
    bridge:true,won:true,prism:true,decoded:true,echo:{step:4}},field:{cleared:[0,1,2,3,4,5,6]},roads:{active:-1,won:[0,1,2,3,4,5],aurora:{step:9}}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:62,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='flightCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const target=async dest=>assert.equal(await frame.evaluate(()=>objective().target),dest);
  const collect=async(a,b)=>{for(let i=a;i<b;i++)await visit('skyKit'+i,'cache')};
  const sequence=async(...labels)=>{for(const label of labels)await tap(label)};
  // XP and full team matchups run in story-arena. Exercise the walking
  // route, actual touch controls and save boundary at each checkpoint.
  async function checkpoint(n){
   const id='roadRival'+(n||'');
   await target(id);await visit(id,'rivalIntro');
   assert.equal(await frame.evaluate(n=>{
    openPanel('roadBattle',{i:6,n});endRouteBattle(6,true);closePanel();draw();return roadWins(6)
   },n),n+1)
  }
  await visit('skyDock','arrival');await target('flightBoard');
  await tap('Check arrivals');
  await frame.evaluate(()=>{for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160)});
  await frame.waitForFunction(()=>modal?.page==='shadow');
  await tap('Follow the shadow');await close();
  await visit('roadNote','chartNote');await visit('cloudTavi','duel');await collect(0,3);
  await close();await tap('Sky map');await sequence('Rivals','Flight','Finds','Trail','Heal · Kit ×3');
  await reload();await checkpoint(0);
  await visit('flightMill','harbour');assert.equal(await solveFlight(frame,0,'standard'),'wind');
  await visit('flightLoop','launch');await tap('Launch');
  await frame.evaluate(()=>{for(let i=0;i<5;i++)cloudwalk.key('3');draw()});
  await target('flightLoop');await tap('Retry');
  await sequence('Hold · High','Dive · Low','Climb · Mid','Climb · Mid','Hold · High','Land on Mill Bridge');
  await visit('cloudZee','duel');await collect(3,7);await reload();await checkpoint(1);
  await visit('flightLens','harbour');assert.equal(await solveFlight(frame,2,'expert'),'lens');
  await visit('cloudOrris','duel');await visit('flightSpring','spring');await collect(7,11);await checkpoint(2);
  await visit('flightDive','harbour');assert.equal(await solveFlight(frame,1,'expert'),'launch');
  await reload();await target('flightDive');
  await visit('flightDive','launch');await sequence('Launch','Climb · Mid','Hold · High','Dive · Low','Hold · Mid','Dive · Low','Climb · High','Land by the lab');
  await visit('flightEcho','harbour');assert.equal(await solveFlight(frame,3,'standard'),'signal');
  await visit('cloudVeda','duel');await collect(11,15);await checkpoint(3);
  await visit('flightPort','port');await sequence('07  /  4','04  /  7');
  await visit('flightCase','voice');await tap('Turn over the tag');
  await visit('cloudBryn','duel');await collect(15,18);await reload();
  assert.deepEqual(await frame.evaluate(()=>[progress.wings.standard.perfect,progress.wings.expert.perfect]),[[0,3],[1,2]]);
  const saved=await frame.evaluate(()=>progress.roads.cloud);
  assert.deepEqual(saved.best,[5,6]);assert.equal(saved.step,8);assert.equal(saved.used,1);
  assert.deepEqual(saved.found,Array.from({length:18},(_,i)=>i));
  await checkpoint(4);await visit('flightTower','tower');
  await visit('eastRoad','ship');
  assert.equal(await frame.evaluate(()=>{dockShip();return scene}),'reach');
  await target('sora');
  const legacy=await frame.evaluate(()=>JSON.parse(chartHost.read()));
  delete legacy.roads.cloud;
  await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),legacy);
  await reload();await frame.evaluate(()=>boardShip('pass'));await target('westRoad');
  await tap('Sky map');await tap('Flight');await tap('Arrivals');
  assert.equal(await frame.evaluate(()=>{for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);return modal?.page}),'board');
  await visit('westRoad','ship');
  assert.equal(await frame.evaluate(()=>{dockShip();return scene}),'pass');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Skyreach, Flight 07, the Windway and Tempestalon in the Eye of the Storm',{timeout:180000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'reach',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix','Frosthorn'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   ice:{arrived:true,met:true,bells:['westBell','midBell','eastBell'],mirrors:['west','east'],
    bridge:true,won:true,prism:true,decoded:true,echo:{step:4}},wind:{arrived:true},
   field:{cleared:[0,1,2,3,4,5,6,7],wild:['Gustrel']},
   roads:{active:-1,won:[0,1,2,3,4,5,6],aurora:{step:9},cloud:{step:8,best:[5,6]}}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:36,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='skyCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const target=async dest=>assert.equal(await frame.evaluate(()=>objective().target),dest);
  const collect=async(a,b)=>{for(let i=a;i<b;i++)await visit('wingKit'+i,'find')};
  const dialogue=()=>frame.evaluate(()=>{while(modal?.type==='dialogue')advance()});
  async function fly(kind){
   await visit(kind,'glider');await tap('Fly without timer');
   assert.ok(await frame.evaluate(()=>{
    while(modal.stage==='flying'){setLane(courses[modal.id].rings[modal.index]);passRing(modal)}
    return modal.win
   }))
  }
  await target('sora');await visit('sora','dialogue');await dialogue();
  await target('wingPost');await visit('wingPost','harbour');
  assert.equal(await solveFlight(frame,4,'expert'),'letter');
  await reload();await target('Zephyris');
  await visit('Zephyris','wild');await tap('Match signal');await frame.evaluate(()=>modal.seq.forEach(markChoice));
  await visit('westMill','rotor');await target('Gustrel');
  await visit('Gustrel','dialogue');await dialogue();await visit('eastMill','rotor');
  await visit('wingSpring','spring');await tap('Rest for free');await visit('sky_nia','duel');await collect(0,8);
  await visit('windLift','windRide');await frame.waitForFunction(()=>scene==='aerie');
  await target('wingVanes');await visit('wingVanes','vanes');
  for(const label of ['Left  ←','Centre  ←','Right  ←'])await tap(label);
  await fly('runWest');await fly('runEast');await target('wingTower');
  await visit('wingTower','harbour');assert.equal(await solveFlight(frame,5,'standard'),'radio');
  await reload();await target('runHigh');await fly('runHigh');await visit('sky_ora','duel');await collect(8,15);
  await visit('eyeGate',undefined);await target('wingBeacon');await visit('wingBeacon','beacon');await tap('Repair beacon');
  assert.equal(await solveFlight(frame,6,'expert'),'answer');
  await visit('sky_lark','duel');await collect(15,20);await reload();await target('tempest');
  assert.deepEqual(await frame.evaluate(()=>[progress.wings.standard.perfect,progress.wings.expert.perfect]),[[5],[4,6]]);
  assert.deepEqual(await frame.evaluate(()=>progress.wind.flight),{step:4,legacy:false,found:Array.from({length:20},(_,i)=>i),rivals:[],used:0});
  await close();await tap('Flight map');await tap('Flight 07');await tap('▷  Sora’s letter');await tap('Back to Flight 07');
  await visit('tempest','guardian');await tap('Battle Tempestalon');
  await confirmGuardian(page,press,36);
  const arena=page.locator('#battleArena'),pulse=page.locator('#tempestBattlePulse'),result=page.locator('#battleResult');
  await pulse.waitFor({state:'visible'});assert.match(await pulse.textContent(),/Phase 1.*Tailwind/);
  await noOverflow(page,'Tempestalon');
  let caught=false,spent=false;
  for(let i=0;i<32;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const state=await arena.getAttribute('data-tempest-state');
   if(state==='dive'){
    assert.match(await pulse.textContent(),/Guard/);
    await press(page.locator('#defendButton'));caught=true
   }else{
    if(state==='eye')spent=true;
    const breaker=page.locator('#breakerButton');
    await press(await breaker.isEnabled()?breaker:page.locator('#attackButton'))
   }
  }
  await result.waitFor({state:'visible'});
  assert.ok(caught&&spent);assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).wind.won),true);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  frame=await story();await tap('Take the Sky Plume');await tap('Read the log');await tap('Turn the page');
  await tap('Look above the clouds');await tap('Keep exploring');await reload();await target('toAerie');
  assert.equal(await frame.evaluate(()=>progress.wind.read),true);
  const roster=await collection(page);
  assert.deepEqual(roster.map(m=>m.barcode),['FIRST-HUNT']);assert.ok(roster[0].xp>10||roster[0].level>36);
  const legacy={...save,area:'eye',sightings:[...save.sightings,'Zephyris'],wind:{arrived:true,met:true,flock:true,
    mills:['westMill','eastMill'],best:[4,5,7],won:true,plume:true,read:true}};
  await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),legacy);
  await reload();await visit('tempest','guardian');
  assert.ok(await frame.evaluate(()=>buttons.some(b=>b.label==='Rematch Tempestalon')));
  await visit('toAerie',undefined);await visit('downWind','windRide');await frame.waitForFunction(()=>scene==='reach');
  await target('ironDock');await visit('ironDock','runCard');
  assert.equal(await frame.evaluate(()=>modal.page),'arrival');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.active,progress.wind.read]),['trail',7,true]);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Foundry Run, eight flight clues, mail crane, trolley and the Ironveil crossing',{timeout:180000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'reach',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix','Frosthorn','Zephyris'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   ice:{arrived:true,met:true,bells:['westBell','midBell','eastBell'],mirrors:['west','east'],
    bridge:true,won:true,prism:true,decoded:true,echo:{step:4}},
   wind:{arrived:true,met:true,flock:true,mills:['westMill','eastMill'],best:[6,7,9],won:true,plume:true,read:true,flight:{step:4}},
   field:{cleared:[0,1,2,3,4,5,6,7],wild:['Gustrel']},
   roads:{active:-1,won:[0,1,2,3,4,5,6],aurora:{step:9},cloud:{step:8,best:[5,6]}}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:65,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='runCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const target=async dest=>assert.equal(await frame.evaluate(()=>objective().target),dest);
  const sequence=async(...labels)=>{for(const label of labels)await tap(label)};
  const collect=async(a,b)=>{for(let i=a;i<b;i++)await visit('runKit'+i,'cache')};
  async function glider(){
   assert.equal(await frame.evaluate(()=>{
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();return modal?.page
   }),'glider')
  }
  async function checkpoint(n){
   const id='roadRival'+(n||'');
   await target(id);await visit(id,'rivalIntro');
   // Exercise the return from the arena. Squad combat is covered by story-arena.
   assert.equal(await frame.evaluate(n=>{
    openPanel('roadBattle',{i:7,n});endRouteBattle(7,true);closePanel();draw();return roadWins(7)
   },n),n+1)
  }
  await visit('ironDock','arrival');await target('runGlider');
  await tap('Search the glider');await glider();await sequence('Harness','Seat','Sail');
  await visit('roadNote','chartNote');await visit('run_ada','duel');await collect(0,3);
  await close();await sequence('Run map','Rivals','Finds','Flight 07','Route','Heal · Kit ×3');
  await reload();await checkpoint(0);
  // A partial ticket must survive a reload without opening the crossing.
  await visit('runTicket','harbour');
  const ticket=()=>frame.frameLocator('#harbourGame');
  await press(ticket().locator('#board button:enabled').first());
  const attempt=await frame.evaluate(()=>progress.forge.boards[0]);
  assert.equal(JSON.parse(attempt).standard.run.moves.length,1);
  await press(ticket().locator('#list'));await target('runTicket');
  await reload();await target('runTicket');await visit('runTicket','harbour');
  await ticket().locator('#undo:enabled').waitFor({state:'visible'});
  assert.equal(await frame.evaluate(()=>progress.forge.boards[0]),attempt);
  await press(ticket().locator('#undo'));
  assert.equal(await solveForge(frame,0,'standard'),'entry');
  await visit('run_hugo','duel');await visit('runSpring','spring');await tap('Rest for free');
  await collect(3,6);await checkpoint(1);
  await visit('runBoiler','harbour');assert.equal(await solveForge(frame,1,'expert'),'entry');
  await visit('runMail','mail');await sequence('Bell','Wings');await visit('run_mei','duel');
  await collect(6,10);await reload();await checkpoint(2);
  await visit('runSwitch','harbour');assert.equal(await solveForge(frame,2,'standard'),'entry');
  await visit('run_kit','duel');
  await collect(10,14);await checkpoint(3);
  await sequence('Run map','Finds','‹  Previous','✓  Hill Spur');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y]),[69,13]);
  await visit('runRadio','radio');await sequence('Short','Short','Long');
  await visit('runCrane','crane');await sequence('Lift','Right  →','Right  →','Lift','←  Left','←  Left','←  Left','←  Left','Lower');
  await visit('run_otto','duel');await collect(14,17);await checkpoint(4);
  await visit('runTrain','train');await sequence('Engine','Last coach');await visit('run_tess','duel');await collect(17,20);
  await tap('Open the letter');assert.equal(await frame.evaluate(()=>modal.page),'keepsake');
  await sequence('Back to Finds','Flight 07','▷  Pine Hollow','Back to Flight 07');await reload();
  assert.deepEqual(await frame.evaluate(()=>progress.roads.foundry),{step:8,found:Array.from({length:20},(_,i)=>i),used:1,rivals:[]});
  assert.deepEqual(await frame.evaluate(()=>[progress.forge.standard.perfect,progress.forge.expert.perfect]),[[0,2],[1]]);
  await checkpoint(5);await visit('runVista','vista');await visit('eastRoad','shaftRide');
  assert.equal(await frame.evaluate(()=>{leaveShaft();return scene}),'iron');await target('railSora');
  const legacy=await frame.evaluate(()=>JSON.parse(chartHost.read()));delete legacy.roads.foundry;
  await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),legacy);
  await reload();await frame.evaluate(()=>shaftRide(false));await target('westRoad');
  assert.deepEqual(await frame.evaluate(()=>progress.forge.won),[]);
  await sequence('Run map','Flight 07','Pine Hollow');await glider();
  await visit('westRoad','shaftRide');assert.equal(await frame.evaluate(()=>{leaveShaft();return scene}),'reach');
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('monsterCollection')).map(m=>m.barcode)),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Ironveil, Flight 07 rescue, Steelarchon and the last carriage',{timeout:220000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'iron',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix','Frosthorn','Zephyris'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   ice:{arrived:true,met:true,bells:['westBell','midBell','eastBell'],mirrors:['west','east'],
    bridge:true,won:true,prism:true,decoded:true,echo:{step:4}},
   wind:{arrived:true,met:true,flock:true,mills:['westMill','eastMill'],best:[6,7,9],won:true,plume:true,read:true,flight:{step:4}},
   iron:{arrived:true},field:{cleared:[0,1,2,3,4,5,6,7],wild:['Gustrel']},
   roads:{active:-1,won:[0,1,2,3,4,5,6,7],foundry:{step:8},aurora:{step:9},cloud:{step:8,best:[5,6]}}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:43,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='ironCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const target=async dest=>assert.equal(await frame.evaluate(()=>objective().target),dest);
  const sequence=async(...labels)=>{for(const label of labels)await tap(label)};
  const collect=async(a,b)=>{for(let i=a;i<b;i++)await visit('ironKit'+i,'find')};
  const dialogue=()=>frame.evaluate(()=>{while(modal?.type==='dialogue')advance()});
  async function siding(stop){
   await target(stop);await visit(stop,'points');
   assert.equal(await frame.evaluate(()=>{
    const d=modal;
    railAdvice(railLines[d.id],d.mask).forEach(k=>pointMove(k));sendCart();return modal.type
   }),'lineWon')
  }
  await target('railSora');await visit('railSora','dialogue');await dialogue();
  assert.deepEqual(await frame.evaluate(()=>[progress.forge.won,forgePuzzles.flags()]),[[0,1,2],0]);
  await target('ironClock');await visit('ironClock','harbour');
  assert.equal(await solveForge(frame,3,'expert'),'entry');
  await reload();await target('Ferravex');
  for(const [wild,wheel] of [['Ferravex','westWheel'],['Gearmantis','eastWheel']]){
   await visit(wild,'wild');await tap('Match signal');await frame.evaluate(()=>modal.seq.forEach(markChoice));
   await target(wheel);await visit(wheel,'wheel')
  }
  await visit('rail_wren','duel');await collect(0,8);
  await close();await sequence('Rail map','Rivals','Finds','Flight 07','▷  Ticket clock','Back to Flight 07','Heal · Kit ×8');
  await visit('ironTea','spring');await tap('Rest for free');
  await visit('railStation','cartRide');await frame.waitForFunction(()=>scene==='tunnels');
  await siding('railWest');await target('ironRelay');await visit('ironRelay','harbour');
  assert.equal(await solveForge(frame,4,'standard'),'entry');
  await reload();await siding('railEast');await target('ironWinch');await visit('ironWinch','harbour');
  assert.equal(await solveForge(frame,5,'expert'),'entry');
  await siding('railMid');await visit('toolbox','dialogue');await dialogue();
  await visit('rail_jin','duel');await collect(8,15);await close();
  await sequence('Rail map','Finds','✓  Split Crystal');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y]),[46,11]);
  await visit('forgeGate',undefined);await target('ironCradle');
  await visit('ironCradle','harbour');assert.equal(await solveForge(frame,6,'standard'),'entry');
  await visit('rail_uma','duel');await collect(15,20);await tap('Open the album');
  assert.equal(await frame.evaluate(()=>modal.page),'keepsake');await reload();
  assert.deepEqual(await frame.evaluate(()=>progress.iron.rescue),{step:4,legacy:false,rivals:[],found:Array.from({length:20},(_,i)=>i),used:1});
  assert.deepEqual(await frame.evaluate(()=>[progress.forge.standard.perfect,progress.forge.expert.perfect]),[[4,6],[3,5]]);
  await target('steelBoss');await visit('steelBoss','guardian');await tap('Battle Steelarchon');
  await confirmGuardian(page,press,43);
  const arena=page.locator('#battleArena'),pulse=page.locator('#archonBattlePulse'),result=page.locator('#battleResult');
  await pulse.waitFor({state:'visible'});assert.match(await pulse.textContent(),/Phase 1.*Brace/);
  await noOverflow(page,'Steelarchon');
  let guarded=false,lift=false;
  for(let i=0;i<40;i++){
   await page.waitForFunction(()=>document.getElementById('battleResult').style.display==='block'||
     !document.getElementById('attackButton').disabled);
   if(await result.isVisible())break;
   const state=await arena.getAttribute('data-archon-state');
   if(state==='dominion'){
    assert.match(await pulse.textContent(),/Guard/);await press(page.locator('#defendButton'));guarded=true
   }else{
    if(state==='lift'){assert.match(await pulse.textContent(),/Free strike/);lift=true}
    const breaker=page.locator('#breakerButton');
    await press(state==='brace'&&await breaker.isEnabled()?breaker:page.locator('#attackButton'))
   }
  }
  await result.waitFor({state:'visible'});assert.ok(guarded&&lift);
  assert.match(await result.locator('#battleResultTitle').textContent(),/VICTORY/);
  assert.equal(await frame.evaluate(()=>JSON.parse(chartHost.read()).iron.won),true);
  await press(result.getByRole('button',{name:'Continue story',exact:true}));
  frame=await story();await tap('Take the brass key');await reload();
  await visit('steelBoss','coach');await frame.waitForFunction(()=>modal?.type==='dialogue');await dialogue();
  await tap('See the city lights');await tap('Keep exploring');await reload();await target('toTunnel');
  const roster=await collection(page);
  assert.deepEqual(roster.map(m=>m.barcode),['FIRST-HUNT']);assert.ok(roster[0].xp>10||roster[0].level>43);
  const legacy=await frame.evaluate(()=>JSON.parse(chartHost.read()));assert.equal(legacy.iron.home,true);
  delete legacy.iron.rescue;
  await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),legacy);
  await reload();await visit('steelBoss','guardian');
  assert.deepEqual(await frame.evaluate(()=>[progress.forge.won,forgePuzzles.flags()]),[[0,1,2],0]);
  assert.ok(await frame.evaluate(()=>buttons.some(b=>b.label==='Rematch Steelarchon')));
  await visit('toTunnel',undefined);await visit('cartBack','cartRide');await frame.waitForFunction(()=>scene==='iron');
  await target('escapee');assert.ok(await frame.evaluate(()=>objectFor('fenPlatform')&&progress.iron.home));
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Lantern Marsh, The Borrowed Lights, moon drops and both beacon signals',{timeout:220000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'iron',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix','Frosthorn','Zephyris','Ferravex','Gearmantis'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   ice:{arrived:true,met:true,bells:['westBell','midBell','eastBell'],mirrors:['west','east'],
    bridge:true,won:true,prism:true,decoded:true,echo:{step:4}},
   wind:{arrived:true,met:true,flock:true,mills:['westMill','eastMill'],best:[6,7,9],won:true,plume:true,read:true,flight:{step:4}},
   iron:{arrived:true,met:true,wheels:['westWheel','eastWheel'],best:[2,3,5],won:true,key:true,home:true,rescue:{step:4}},
   field:{cleared:[0,1,2,3,4,5,6,7,8],wild:['Gustrel']},
   roads:{active:-1,won:[0,1,2,3,4,5,6,7],foundry:{step:8},aurora:{step:9},cloud:{step:8,best:[5,6]}}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:65,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='marshCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const target=async dest=>assert.equal(await frame.evaluate(()=>objective().target),dest);
  const sequence=async(...labels)=>{for(const label of labels)await tap(label)};
  const collect=async(a,b)=>{for(let i=a;i<b;i++)await visit('marshKit'+i,'cache')};
  async function checkpoint(n){
   const id='roadRival'+(n||'');
   await target(id);await visit(id,'rivalIntro');
   // Arena combat is covered separately. Keep all map transitions and saves real.
   assert.equal(await frame.evaluate(n=>{
    openPanel('roadBattle',{i:8,n});endRouteBattle(8,true);closePanel();draw();return roadWins(8)
   },n),n+1)
  }
  async function beacon(color){
   await visit('marshBeacon','beacon');await sequence('West','Centre','Reset','West','Centre',color);
   await reload();await checkpoint(6);await visit('marshVista','vista');
   await visit('eastRoad','fenTrain');await frame.waitForFunction(()=>scene==='fen');
   await target('fenTerra');await visit('fenTerra','dialogue');
   assert.match(await frame.evaluate(()=>modal.lines[0]),color==='Amber'?/amber lantern/:/blue signal/)
  }
  await visit('fenPlatform','arrival');await target('marshLamp');
  await tap('Inspect the lamp');
  assert.equal(await frame.evaluate(()=>{
   for(let i=0;i<550&&(step||route.length||arrive);i++)moveFrame(160);
   draw();return modal?.page
  }),'lamp');
  await sequence('Wick','Base','Hood');await visit('roadNote','chartNote');
  await visit('marsh_lumi','duel');await collect(0,3);await close();
  await sequence('Marsh map','Rivals','Finds','Lights','Route','Heal · Kit ×3');await reload();await checkpoint(0);
  await visit('marshReed','reed');await sequence('Left reed','Middle reed');
  await visit('marshTea','spring');await tap('Rest for free');
  await visit('marsh_nell','duel');await collect(3,6);await checkpoint(1);
  await visit('marshLilies','harbour');
  const pond=()=>frame.frameLocator('#harbourGame');
  await press(pond().locator('#board button:enabled').first());
  const attempt=await frame.evaluate(()=>progress.lotus.boards[0]);
  assert.equal(JSON.parse(attempt).standard.run.moves.length,1);
  await press(pond().locator('#list'));await target('marshLilies');
  await reload();await target('marshLilies');await visit('marshLilies','harbour');
  await pond().locator('#undo:enabled').waitFor({state:'visible'});
  assert.equal(await frame.evaluate(()=>progress.lotus.boards[0]),attempt);
  await press(pond().locator('#undo'));
  assert.equal(await solveLotus(frame,0,'standard'),'entry');await reload();
  await target('marshSluice');await visit('marshSluice','harbour');
  assert.equal(await solveLotus(frame,1,'expert'),'entry');
  await visit('marsh_finn','duel');await collect(6,9);await checkpoint(2);
  await sequence('Marsh map','Finds','‹  Previous','✓  Frog Leap');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y]),[44,13]);
  await visit('marshNursery','harbour');assert.equal(await solveLotus(frame,2,'standard'),'entry');
  await visit('marsh_bea','duel');await collect(9,12);await checkpoint(3);
  await visit('marshMirror','mirror');await sequence('Flash','Turn right','Turn right','Flash');
  await visit('marsh_luz','duel');await collect(12,15);await checkpoint(4);
  await visit('marshChimes','chimes');await sequence('Low','High','Clear','Low','High','High','Low');
  await visit('marsh_taro','duel');await collect(15,18);await checkpoint(5);
  await visit('marsh_maia','duel');await collect(18,21);await tap('Watch the bloom');
  assert.equal(await frame.evaluate(()=>modal.page),'keepsake');
  await sequence('Back to Finds','Lights','▷  Dusk post','Back to Lights');await reload();
  const fork=await frame.evaluate(()=>JSON.parse(chartHost.read()));
  assert.deepEqual(fork.roads.marsh,{step:7,glow:null,rivals:[],found:Array.from({length:21},(_,i)=>i),used:1});
  assert.deepEqual(await frame.evaluate(()=>[progress.lotus.standard.perfect,progress.lotus.expert.perfect,lotusPuzzles.flags()]),[[0,2],[1],3]);
  await beacon('Amber');
  await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),fork);await reload();
  await beacon('Blue');
  const legacy=await frame.evaluate(()=>JSON.parse(chartHost.read()));delete legacy.roads.marsh;
  await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),legacy);await reload();
  assert.deepEqual(await frame.evaluate(()=>progress.lotus.won),[]);
  await visit('fenRail',undefined);await target('westRoad');
  await sequence('Marsh map','Lights','Dusk post');
  assert.equal(await frame.evaluate(()=>{
   for(let i=0;i<550&&(step||route.length||arrive);i++)moveFrame(160);
   return modal?.page
  }),'lamp');
  await visit('westRoad','fenTrain');await frame.waitForFunction(()=>scene==='iron');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Glassfen, The Heart Beneath, three springs and the guardian',{timeout:220000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save={stage:4,area:'fen',fen:{arrived:true},sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix','Frosthorn','Zephyris','Ferravex','Gearmantis'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   ice:{arrived:true,met:true,bells:['westBell','midBell','eastBell'],mirrors:['west','east'],
    bridge:true,won:true,prism:true,decoded:true,echo:{step:4}},
   wind:{arrived:true,met:true,flock:true,mills:['westMill','eastMill'],best:[6,7,9],won:true,plume:true,read:true,flight:{step:4}},
   iron:{arrived:true,met:true,wheels:['westWheel','eastWheel'],best:[2,3,5],won:true,key:true,home:true,rescue:{step:4}},
   field:{cleared:[0,1,2,3,4,5,6,7,8],wild:['Gustrel']},
   roads:{active:-1,won:[0,1,2,3,4,5,6,7,8],marsh:{step:8,glow:'gold'},foundry:{step:8},aurora:{step:9},cloud:{step:8,best:[5,6]}}};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:65,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='heartCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const target=async dest=>assert.equal(await frame.evaluate(()=>objective().target),dest);
  const sequence=async(...labels)=>{for(const label of labels)await tap(label)};

  const dialogue=()=>frame.evaluate(()=>{while(modal?.type==='dialogue')advance()});
  async function spring(dest){
   await target(dest);await visit(dest,'mirrors');
   assert.equal(await frame.evaluate(()=>{
    mirrorAdvice(pools[modal.id],modal.mask).forEach(k=>mirrorTurn(k));releaseSpring();return modal.type
   }),'springWon')
  }
  async function clue(dest,key,labels){
   await target(dest);await visit(dest,key);await sequence(...labels);
   assert.equal(await frame.evaluate(()=>modal.page),'entry')
  }
  async function puzzle(dest,index,mode){
   await target(dest);await visit(dest,'harbour');
   assert.equal(await solveLotus(frame,index,mode),'entry')
  }
  await visit('fenTerra','dialogue');await dialogue();
  assert.deepEqual(await frame.evaluate(()=>[progress.lotus.won,lotusPuzzles.flags()]),[[0,1,2],0]);
  await clue('fenWindow','window',['Left','Right','Left']);
  for(const [wild,bell] of [['Virofang','westCap'],['Venomcoil','eastCap']]){
   await target(wild);await visit(wild,'wild');await tap('Match signal');await frame.evaluate(()=>modal.seq.forEach(markChoice));
   await target(bell);await visit(bell,'capSong');
   if(wild==='Virofang')await puzzle('fenBud',3,'expert')
  }
  await clue('fenReeds','reed',['Surface','Middle','Bed']);
  await visit('heart_paz','duel');await visit('fenPetal0','find');await close();
  await sequence('Fen map','Rivals','Finds','Heart','▷  Glow garden','Back to Heart','Places','Heal · Kit ×1');
  await reload();await target('skiff');
  await visit('skiff','skiffRide');await frame.waitForFunction(()=>scene==='ruins');
  await clue('fenFlood','flood',['Drain −2','Drain −2','Fill +1','Latch']);
  await spring('dewPool');await visit('heart_teo','duel');await visit('fenPetal10','find');
  await puzzle('fenMural',4,'standard');await spring('twinPool');
  await puzzle('fenCurrent',5,'expert');await spring('moonPool');
  await visit('glassGate',undefined);await target('fenPrism');
  await visit('heart_iris','duel');await visit('fenPetal23','find');
  // The saved heart colour remains authoritative even if the marsh has changed since the first clue.
  const fork=await frame.evaluate(()=>JSON.parse(chartHost.read()));
  for(const glow of ['blue','gold']){
   fork.fen.heart.glow=glow;
   await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),fork);
   await reload();await target('fenPrism');await visit('fenPrism','harbour');
   const prism=frame.frameLocator('#harbourGame').locator('.gl-prism');
   assert.equal(await prism.evaluate(el=>el.classList.contains('gl-west')),glow==='blue');
   assert.equal(await solveLotus(frame,6,'standard'),'entry');
   assert.equal(await frame.evaluate(()=>modal.glow),glow);
   await clue('fenHeart','heart',['Low','High','High','Low']);
   await reload();await target('scorpion');await visit('scorpion','guardian')
  }
  assert.deepEqual(await frame.evaluate(()=>[progress.lotus.standard.perfect,progress.lotus.expert.perfect,lotusPuzzles.flags()]),[[4,6],[3,5],4]);
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.fen.best,progress.fen.heart,buttons.at(-1).label]),
   ['sanctum',[2,3,6],{step:8,glow:'gold',legacy:false,found:[0,10,23],rivals:[],used:1},'Battle Scorpionyx']);
  await visit('toRuins',undefined);await visit('skiffBack','skiffRide');
  await frame.waitForFunction(()=>scene==='fen');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

function straitCheckpoint(){
 return {stage:4,area:'fen',sailed:true,lead:'Tideclaw',forged:true,rang:true,shell:true,visited:true,
   wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,sightings:['Gustrel','Coralith','Razorfinn','Emberfang','Mossback','Voltrix','Frosthorn','Zephyris','Ferravex','Gearmantis','Virofang','Venomcoil'],
   fire:{arrived:true,briefed:true,gloves:true,vents:['eastVent','westVent'],bridge:true,won:true,crown:true},
   wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true,read:true},
   storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'},
   ice:{arrived:true,met:true,bells:['westBell','midBell','eastBell'],mirrors:['west','east'],
    bridge:true,won:true,prism:true,decoded:true,echo:{step:4}},
   wind:{arrived:true,met:true,flock:true,mills:['westMill','eastMill'],best:[6,7,9],won:true,plume:true,read:true,flight:{step:4}},
   iron:{arrived:true,met:true,wheels:['westWheel','eastWheel'],best:[2,3,5],won:true,key:true,home:true,rescue:{step:4}},
   fen:{arrived:true,met:true,bells:['westCap','eastCap'],best:[2,3,6],won:true,seed:true,plant:'wood'},
   field:{cleared:[0,1,2,3,4,5,6,7,8,9],wild:['Gustrel']},
   roads:{active:-1,won:[0,1,2,3,4,5,6,7,8],marsh:{step:8,glow:'gold'},foundry:{step:8},aurora:{step:9},cloud:{step:8,best:[5,6]}}};
}
test(engineName+' / Beacon Strait, The Missing Minute, both rescue lights and legacy crossings',{timeout:220000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=straitCheckpoint();
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:65,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,12]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const story=()=>readyClassicFrame(page);
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  let frame=await story();
  const press=(target,opts)=>options.hasTouch?target.tap(opts):target.click(opts);
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   await press(frame.locator('#world'),{position})
  }
  async function visit(dest,expected){
   const result=await frame.evaluate(dest=>{
    go(dest);
    for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
    draw();
    return modal?.type==='straitCard'?modal.page:modal?.type
   },dest);
   assert.equal(result,expected,dest)
  }
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const close=()=>frame.evaluate(()=>closePanel());
  const target=async dest=>assert.equal(await frame.evaluate(()=>objective().target),dest);
  const sequence=async(...labels)=>{for(const label of labels)await tap(label)};
  const collect=async(a,b)=>{for(let i=a;i<b;i++)await visit('straitToken'+i,'find')};
  async function checkpoint(n){
   const id='roadRival'+(n||'');
   await target(id);await visit(id,'rivalIntro');
   // Arena combat is covered separately. Keep all map transitions and saves real.
   assert.equal(await frame.evaluate(n=>{
    openPanel('roadBattle',{i:9,n});endRouteBattle(9,true);closePanel();draw();return roadWins(9)
   },n),n+1)
  }
  async function puzzle(n,kind,...keys){
   await target('straitStop'+n);await visit('straitStop'+n,kind);await sequence(...keys);
   assert.equal(await frame.evaluate(()=>modal.page),'entry')
  }
  async function restore(data){
   await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),data);
   await reload()
  }
  async function finish(colour){
   await puzzle(8,'signal','One flash','Three flashes',colour);
   await reload();await checkpoint(6);
   await visit('strait_otto','duel');await collect(21,24);await tap('Line up the stars');
   await sequence('Back to Finds','Star chart','Back to Finds','Route','Harbour view');
   await visit('eastRoad',undefined);await target('portMarina');await visit('portMarina','dialogue');
   const end=await frame.evaluate(()=>[modal.lines[0],progress.roads.strait,progress.dusk.lit,progress.fen.plant]);
   assert.match(end[0],colour==='Amber'?/amber light/:/blue beam/);
   assert.equal(end[1].beam,colour==='Amber'?'gold':'blue');
   assert.equal(end[1].found.length,24);assert.equal(end[1].used,1);
   assert.equal(end[2],false);assert.equal(end[3],'wood')
  }
  await target('strait');await visit('strait','arrival');await close();
  await visit('roadRival','ticket');await sequence('Midnight','11:59 pm');
  await visit('strait_ada','duel');await collect(0,3);await close();
  await sequence('Strait map','Rivals','Finds','Clues','▷  Ticket office','Back to clues','Route','Heal · Kit ×3');
  await reload();await checkpoint(0);
  await puzzle(1,'horn','High','Clear','Low','High','High','High');
  await visit('strait_keel','duel');await collect(3,6);await checkpoint(1);
  await puzzle(2,'tide','Lock','Drain −2','Drain −2','Fill +1','Lock');
  await reload();await target('straitStop3');await visit('straitStop3','harbour');
  const winch=()=>frame.frameLocator('#harbourGame');
  await press(winch().locator('#board button:enabled').first());
  const attempt=await frame.evaluate(()=>progress.beacon.boards[0]);
  assert.equal(JSON.parse(attempt).standard.run.moves.length,1);
  await press(winch().locator('#list'));await target('straitStop3');
  await reload();await target('straitStop3');await visit('straitStop3','harbour');
  await winch().locator('#undo:enabled').waitFor({state:'visible'});
  assert.equal(await frame.evaluate(()=>progress.beacon.boards[0]),attempt);
  await press(winch().locator('#undo'));
  assert.equal(await solveBeacon(frame,0,'standard'),'entry');
  await visit('strait_faye','duel');await collect(6,9);await checkpoint(2);
  await target('straitStop4');await visit('straitStop4','harbour');
  assert.equal(await solveBeacon(frame,1,'expert'),'entry');
  await visit('straitGalley','rest');await tap('Rest for free');
  await visit('strait_will','duel');await collect(9,12);await checkpoint(3);
  await puzzle(5,'boat','Compass','Seat','Bow');
  await visit('strait_pia','duel');await collect(12,15);await close();
  await sequence('Strait map','Finds','✓  Bowline');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y]),[95,32]);
  await reload();await checkpoint(4);
  await puzzle(6,'lens','Focus','Turn right','Focus');
  await visit('strait_hugo','duel');await collect(15,18);await checkpoint(5);
  await target('straitStop7');await visit('straitStop7','harbour');
  assert.equal(await solveBeacon(frame,2,'standard'),'entry');
  await visit('strait_sera','duel');await collect(18,21);
  const fork=await frame.evaluate(()=>JSON.parse(chartHost.read()));
  assert.equal(fork.roads.strait.found.length,21);assert.equal(fork.roads.strait.step,8);
  await finish('Amber');await restore(fork);await finish('Blue');
  assert.deepEqual(await frame.evaluate(()=>[progress.beacon.standard.perfect,progress.beacon.expert.perfect,beaconPuzzles.flags()]),[[0,2],[1],3]);
  const old=await frame.evaluate(()=>JSON.parse(chartHost.read()));delete old.roads.strait;
  await restore(old);await visit('straitBack',undefined);await target('westRoad');
  assert.deepEqual(await frame.evaluate(()=>progress.beacon.won),[]);
  await visit('westRoad',undefined);await visit('strait',undefined);await target('eastRoad');
  await visit('eastRoad',undefined);await target('clock');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Duskport, the two wakes, Riptalon, cabin seven and Route 11',{timeout:150000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=straitCheckpoint();
  save.area='dusk';save.dusk={arrived:true};save.field.cleared.push(10);
  save.roads.won.push(9);save.roads.strait={step:9,beam:'blue'};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:67,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,5]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const story=()=>readyClassicFrame(page);
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   const canvas=frame.locator('#world');
   if(options.hasTouch)await canvas.tap({position});else await canvas.click({position})
  }
  // Use the real routes, modal buttons and transitions. Advance the animation
  // clock between destinations so a long walk does not tie up the CI runner.
  const traverse=steps=>frame.evaluate(steps=>{
   for(const [dest,page,...actions] of steps){
    go(dest);
    for(let i=0;i<800&&(step||route.length||arrive);i++)moveFrame(160);
    const result=modal?.page||modal?.type||scene;
    if(page!==result)throw Error(dest+' expected '+page+' but got '+result);
    for(const label of actions){
     draw();
     const b=buttons.find(b=>b.label===label);
     if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
     b.fn()
    }
   }
   draw();return [scene,objective().target,progress.dusk.found.length]
  },steps);
  const course=()=>frame.evaluate(()=>{
   for(let i=0;i<24&&modal?.type==='buoys';i++)sailInput(buoyHint(modal));
   draw();return modal?.type
  });
  const find=(first,end)=>Array.from({length:end-first},(_,i)=>['portFloat'+(first+i),'find']);
  async function board(dest,index,mode){
   assert.equal(await frame.evaluate(()=>objective().target),dest);
   await traverse([[dest,'harbour']]);
   assert.equal(await solveBeacon(frame,index,mode),'entry')
  }
  assert.deepEqual(await frame.evaluate(()=>[progress.beacon.won,beaconPuzzles.flags()]),[[0,1,2],0]);
  assert.deepEqual(await traverse([['portMarina','dialogue'],['clock','dialogue'],['portFlags','dialogue'],
   ['port_bea','duel'],...find(0,12)]),['dusk','portBell',12]);
  await board('portBell',3,'expert');await tap('Explore');
  assert.equal(await frame.evaluate(()=>objective().target),'portFlags');
  await tap('Port map');await tap('Finds');await tap('Heal · Kit ×12');
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.equal(await frame.evaluate(()=>progress.dusk.used),1);
  assert.deepEqual(await traverse([['portFlags','flags','Star','Moon','Sun'],['west','buoys']]),['dusk','west',12]);
  assert.equal(await course(),'mooring');
  assert.deepEqual(await traverse([['tower','clockworks'],['portUp','dialogue'],...find(12,16)]),['clockworks','portWeight',16]);
  await board('portWeight',4,'standard');
  assert.deepEqual(await traverse([['portPrism','prism','Turn left','Focus'],
   ['portUp','beacon'],['duel','guardian']]),['beacon','duel',16]);
  // Isolate the arena result, which has its own battle and EXP tests.
  await frame.evaluate(()=>{openPanel('trainingBattle',{dusk:true});endBeaconBattle(true)});
  await traverse([['duel','buoys']]);assert.equal(await course(),'homecoming');
  await tap('Go ashore');
  assert.deepEqual(await traverse([['ferryPier','nightferry'],['portTicket','dialogue'],...find(16,20)]),['nightferry','portLantern',20]);
  await tap('Hold them to the light');await tap('Back to Finds');await tap('Log');await tap('▷  Split prism');await tap('Back to log');
  const fork=await frame.evaluate(()=>JSON.parse(chartHost.read()));
  for(const beam of ['gold','blue']){
   fork.roads.strait.beam=beam;
   await page.evaluate(p=>localStorage.setItem('scanbornLostChartV1',JSON.stringify(p)),fork);
   await page.reload({waitUntil:'domcontentloaded'});frame=await story();
   assert.equal(await frame.evaluate(()=>progress.roads.strait.beam),beam);
   await board('portLantern',5,'expert');
   assert.equal(await frame.evaluate(()=>roadOpen(10)),false);
   await board('portTicket',6,'standard');
   assert.equal(await frame.evaluate(()=>roadOpen(10)),true)
  }
  await tap('Turn it over');await tap('Explore port');
  assert.deepEqual(await frame.evaluate(()=>[scene,player.x,player.y,progress.dusk.done]),['dusk',84,18,true]);
  await traverse([['ferryPier','board','Explore deck'],['portTicket','duskEnd']]);
  await tap('Sail Route 11');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.active,progress.dusk.done]),['trail',10,true]);
  await traverse([['westRoad','dusk'],['ferryPier','board','Explore deck']]);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.dusk.done,progress.dusk.found.length]),['nightferry',true,20]);
  assert.deepEqual(await frame.evaluate(()=>[progress.beacon.standard.perfect,progress.beacon.expert.perfect,beaconPuzzles.flags()]),[[4,6],[3,5],4]);
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Mirror Shoals, all nine islands, checkpoint recovery and delivery to Starfall',{timeout:150000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=straitCheckpoint();
  save.area='dusk';save.dusk={arrived:true,met:true,clock:true,west:true,east:true,rescue:2,gears:2,won:true,lit:true,lantern:true,done:true,pin:true,bottle:true};save.field.cleared.push(10);
  save.roads.won.push(9);save.roads.strait={step:9,beam:'blue'};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:67,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,5]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const story=()=>readyClassicFrame(page);
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   const canvas=frame.locator('#world');
   if(options.hasTouch)await canvas.tap({position});else await canvas.click({position})
  }
  const visit=(id,expected)=>frame.evaluate(([id,expected])=>{
   go(id);
   for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
   draw();
   const result=modal?.page||modal?.type||scene;
   if(result!==expected)throw Error(id+' reached '+result+' instead of '+expected)
  },[id,expected]);
  await visit('ferryPier','board');await tap('Sail Route 11');
  assert.equal(await frame.evaluate(()=>modal.page),'arrival');
  await visit('roadRival','ticket');await tap('In the pool');
  await visit('shoalStar0','find');await tap('Keep exploring');
  await tap('Shoals map');await tap('Heal · Kit ×1');
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,roadGoal().target,progress.roads.shoals.used]),['trail','roadRival',1]);
  // Walk the actual paths, skipping the wait between frames. The arena tests
  // cover combat, so settle each checkpoint in the story after its intro.
  const puzzles={1:0,4:1,6:2};
  for(let n=0;n<=8;n++){
   const index=puzzles[n];
   if(index!==undefined){
    await visit('shoalStop'+n,'harbour');
    if(index===0){
     const chimes=()=>frame.frameLocator('#harbourGame');
     const press=el=>options.hasTouch?el.tap():el.click();
     await press(chimes().locator('#board button:enabled').first());
     const attempt=await frame.evaluate(()=>progress.starlight.boards[0]);
     assert.equal(JSON.parse(attempt).standard.run.moves.length,1);
     await press(chimes().locator('#list'));
     await page.reload({waitUntil:'domcontentloaded'});frame=await story();
     assert.equal(await frame.evaluate(()=>roadGoal().target),'shoalStop1');
     await visit('shoalStop1','harbour');
     await chimes().locator('#undo:enabled').waitFor({state:'visible'});
     assert.equal(await frame.evaluate(()=>progress.starlight.boards[0]),attempt);
     await press(chimes().locator('#undo'))
    }
    assert.equal(await solveStarlight(frame,index,index===1?'expert':'standard'),'entry')
   }
   await frame.evaluate(n=>{
    function reach(dest,expected){
     go(dest);
     for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
     const result=modal?.page||modal?.type||scene;
     if(result!==expected)throw Error(dest+' reached '+result+' instead of '+expected)
    }
    const clue={2:['boats',1,2],3:['shell',2,1],5:['lamp',2,0,1],7:['orrery',2,2,1]}[n];
    if(clue){
     const [page,...keys]=clue;
     reach('shoalStop'+n,page);
     for(const k of keys)mirrorShoals.key(String(k+1));
     if(modal.page!=='entry')throw Error('Puzzle '+n);
     draw()
    }
    reach('shoal_'+shoalCrews[n],'duel');
    for(let j=Math.max(1,n*3);j<n*3+3;j++)reach('shoalStar'+j,'find');
    if(n===4)reach('shoalTea','rest');
    if(n<8){
     reach('roadRival'+(n||''),'rivalIntro');
     openPanel('roadBattle',{i:10,n});endRouteBattle(10,true);
     if(roadWins(10)!==n+1)throw Error('Checkpoint '+n)
    }
    draw()
   },n)
  }
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,progress.roads.shoals.found.length]),['shoalStop8',27]);
  await tap('Look through the lens');await tap('Back to Finds');await tap('Secret photo');
  await tap('Back to Finds');await tap('Clues');await tap('▷  Glass whale');await tap('Replay puzzle');
  await solveStarlight(frame,2,'expert',true);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,progress.starlight.standard.perfect,progress.starlight.expert.perfect,starlightPuzzles.flags()]),['shoalStop8',[0,2],[1,2],4]);
  await visit('eastRoad','post');await tap('Paper boat');await tap('Send boat');
  await visit('eastRoad','starSail');
  await frame.evaluate(()=>stepAshore());
  await visit('starIona','dialogue');
  assert.match(await frame.evaluate(()=>modal.lines[0]),/paper boat/);
  await visit('starBoat','trail');await visit('westRoad','dusk');
  assert.equal(await frame.evaluate(()=>progress.roads.shoals.letter),'sea');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

test(engineName+' / Starfall Isles, The Sky Below, gallery, Prismwing and Pearl Trench',{timeout:150000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=straitCheckpoint();
  save.area='dusk';save.dusk={arrived:true,met:true,clock:true,west:true,east:true,rescue:2,gears:2,won:true,lit:true,lantern:true,done:true,pin:true,bottle:true};save.field.cleared.push(10);
  save.roads.won.push(9,10);save.roads.shoals={step:9,letter:'sky'};
  // A pre-expansion save on the old quay with a manually saved tile.
  save.area='starfall';save.star={arrived:true};save.field.cleared.push(11);
  save.bookmark={scene:'starfall',road:-1,x:33,y:46,dir:'up'};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:67,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,5]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const story=()=>readyClassicFrame(page);
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   const canvas=frame.locator('#world');
   if(options.hasTouch)await canvas.tap({position});else await canvas.click({position})
  }
  const visit=(id,expected)=>frame.evaluate(([id,expected])=>{
   go(id);
   for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
   draw();
   const result=modal?.page||modal?.type||scene;
   if(result!==expected)throw Error(id+' reached '+result+' instead of '+expected)
  },[id,expected]);
  assert.deepEqual(await frame.evaluate(()=>[scene,player.x,player.y]),['starfall',67,46]);
  assert.deepEqual(await frame.evaluate(()=>[progress.starlight.won,starlightPuzzles.flags()]),[[0,1,2],0]);
  await visit('starIona','dialogue');
  assert.match(await frame.evaluate(()=>modal.lines[0]),/paper bird/);
  await visit('postBench','letter');await tap('Left');await tap('Right');await tap('Centre');
  assert.equal(await frame.evaluate(()=>modal.page),'entry');
  // Keep the real terrain, people and pathfinder, skipping only time between steps.
  const walk=steps=>frame.evaluate(steps=>{
   for(const [dest,expected] of steps){
    go(dest);
    for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
    const got=modal?.page||modal?.type||scene;
    if(got!==expected)throw Error(dest+' reached '+got+' instead of '+expected);
    if(expected==='starDial'){
     for(const dot of starGraphs[dest].path.slice(1))traceLine(dot);
     if(modal.type!=='starLit')throw Error(dest+' dial failed');
    }
   }
   draw();return [scene,starGoal().target,progress.star.stones.length]
  },steps);
  const explore=keys=>keys.flatMap((k,n)=>{
   const j=(n+(keys.length===4?8:0))*2;
   return [['isles_'+k,'duel'],['skyStone'+j,'find'],['skyStone'+(j+1),'find']]
  });
  async function board(site,index,mode){
   await visit(site,'harbour');assert.equal(await solveStarlight(frame,index,mode),'entry')
  }
  await walk([['star','starDial']]);await board('tideLens',4,'standard');
  await walk([['moon','starDial']]);await board('skyKite',3,'expert');
  assert.deepEqual(await walk([['sun','starDial'],['dawnLook','view'],['moonCafe','rest'],
   ...explore(['tavi','elle','koa','niah','obi','ami','rue','lynn']),['brass','dialogue'],['starRiven','dialogue'],
   ['dome','starGallery']]),['starGallery','skyPlate',16]);
  await board('skyPlate',5,'expert');
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[scene,starGoal().target,progress.star.medal]),['starGallery','skyProjector',true]);
  await visit('skyLounge','rest');await board('skyProjector',6,'standard');
  assert.deepEqual(await walk(explore(['nox','iris','otto','esme'])),['starGallery','skyStairs',24]);
  await tap('Hold it to the light');await tap('Back to Finds');await tap('Secret photo');
  await visit('skyStairs','orrery');await visit('lens','guardian');
  // Native combat and ray timing are exercised by the story arena suite.
  await frame.evaluate(()=>{openPanel('trainingBattle',{star:true});endStarBattle(true);hearLyra();while(modal?.type==='dialogue')advance()});
  await tap('2   ·   Send coordinates');
  await frame.evaluate(()=>{while(modal?.type==='dialogue')advance()});
  await tap('Dive Route 12');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.active,progress.star.reply]),['trail',11,'map']);
  await visit('westRoad','starfall');
  assert.deepEqual(await frame.evaluate(()=>[progress.star.stones.length,progress.star.done,walkable(player.x,player.y)]),[24,true,true]);
  await tap('Isles map');await tap('Log');await tap('▷  Letter desk');await tap('Replay puzzle');
  await tap('Left');await tap('Right');await tap('Centre');await tap('Back to log');
  await tap('▷  Projector');await tap('Replay puzzle');await solveStarlight(frame,6,'expert',true);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[progress.star.reply,progress.star.stones.length,progress.star.tuned.length]),['map',24,3]);
  assert.deepEqual(await frame.evaluate(()=>[progress.starlight.standard.perfect,progress.starlight.expert.perfect,starlightPuzzles.flags()]),[[4,6],[3,5,6],5]);
  // A player who still needs to clear the escape must reach the same
  // objective from the Log as from the main quest button.
  await frame.evaluate(()=>{
   closePanel();
   progress.roads.won=progress.roads.won.filter(i=>i!==11);
   progress.field.cleared=progress.field.cleared.filter(i=>i!==11);
   draw()
  });
  await tap('Isles map');await tap('Log');await tap('Stop the barcode escape');
  assert.ok(await frame.evaluate(()=>{
   for(let i=0;i<500&&(step||route.length||arrive);i++)moveFrame(160);
   return distance(player,objectFor('escapee'))<=1
  }));
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const reply of ['map','warn'])test(engineName+' / Pearl Trench, The Fourth Knock and the '+(reply==='map'?'brass bell':'service pod')+' crossing',{timeout:150000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=straitCheckpoint();
  save.area='dusk';save.dusk={arrived:true,met:true,clock:true,west:true,east:true,rescue:2,gears:2,won:true,lit:true,lantern:true,done:true,pin:true,bottle:true};save.field.cleared.push(10);
  save.roads.won.push(9);save.roads.strait={step:9,beam:'blue'};
  save.area='starfall';save.roads.active=11;save.roads.won.push(10);
  save.roads.shoals={step:9,letter:'sky'};save.field.cleared.push(11);
  save.star={arrived:true,met:true,tuned:['star','sun','moon'],won:true,reply,done:true};
  if(reply==='warn'){
   // A late-game player with a bookmark on the old 145-tile road.
   save.roads.won.push(11);
   save.bookmark={scene:'trail',road:11,x:129,y:17,dir:'right'}
  }
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:67,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,5]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const story=()=>readyClassicFrame(page);
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   const canvas=frame.locator('#world');
   if(options.hasTouch)await canvas.tap({position});else await canvas.click({position})
  }
  const visit=(id,expected)=>frame.evaluate(([id,expected])=>{
   go(id);
   for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
   draw();
   const result=modal?.page||modal?.type||scene;
   if(result!==expected)throw Error(id+' reached '+result+' instead of '+expected)
  },[id,expected]);
  assert.deepEqual(await frame.evaluate(()=>[scene,world.W,world.H,progress.star.reply,walkable(player.x,player.y)]),
   ['trail',216,112,reply,true]);
  if(reply==='warn'){
   assert.equal(await frame.evaluate(()=>progress.roads.trench.legacy),true);
   await visit('eastRoad','dive');
   await visit('trenchStop0','sonar');await tap('Higher')
  }else{
   await visit('roadRival','sonar');await tap('Lower')
  }
  await tap('Connect');await tap('Explore');
  await visit('trenchPearl0','find');await tap('Keep exploring');
  await tap('Trench map');await tap('Heal · Kit ×1');
  await visit('trenchDock0','dock');await tap('Docks');await tap('Log');await tap('▷  Bell landing');
  await tap('Back to log');await tap('Rivals');await tap('Finds');await tap('Route');
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[progress.roads.trench.used,progress.roads.trench.docks,progress.roads.trench.step]),[1,[0],1]);
  // Traverse the actual board and inspect every battle preview. Arena
  // tests exercise combat separately, including losses and rematches.
  const m=reply==='map',puzzles={3:0,4:1,7:2};
  for(let n=0;n<=8;n++){
   const index=puzzles[n];
   if(index!==undefined){
    await visit('trenchStop'+n,'harbour');
    if(index===0&&m){
     const vane=()=>frame.frameLocator('#harbourGame');
     const press=el=>options.hasTouch?el.tap():el.click();
     await press(vane().locator('#board button:enabled').first());
     const attempt=await frame.evaluate(()=>progress.pearl.boards[0]);
     assert.equal(JSON.parse(attempt).standard.run.moves.length,1);
     await press(vane().locator('#list'));
     await page.reload({waitUntil:'domcontentloaded'});frame=await story();
     assert.equal(await frame.evaluate(()=>roadGoal().target),'trenchStop3');
     await visit('trenchStop3','harbour');
     await vane().locator('#undo:enabled').waitFor({state:'visible'});
     assert.equal(await frame.evaluate(()=>progress.pearl.boards[0]),attempt);
     await press(vane().locator('#undo'))
    }
    assert.equal(await solvePearl(frame,index,m===(index===1)?'expert':'standard'),'entry')
   }
   await frame.evaluate(([n,m])=>{
    function reach(dest,expected){
     go(dest);
     for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
     const result=modal?.page||modal?.type||scene;
     if(result!==expected)throw Error(dest+' reached '+result+' instead of '+expected);
     draw()
    }
    const clue={1:['reef',0,2,1],2:['wreck',m?2:0],5:['cave',1,2,0],6:['lab',0,1,2]}[n];
    if(clue){
     const [page,...keys]=clue;
     reach('trenchStop'+n,page);
     for(const k of keys)pearlTrench.key(String(k+1));
     if(modal.page!=='entry')throw Error('Puzzle '+n)
    }
    if(n===2||n===3){
     draw();
     buttons.find(b=>b.label===(n===2?'Use the passage':'Ride the current')).fn();
     if(modal?.page!==(n===2?'find':'dock'))throw Error('Shortcut '+n)
    }
    reach('trench_'+trenchCrews[n],'duel');
    if(n===8)reach('trench_lu','duel');
    reach('trenchDock'+n,'dock');
    for(let j=n*3;j<(n===8?28:n*3+3);j++)if(!progress.roads.trench.found.includes(j))reach('trenchPearl'+j,'find');
    if(n<8){
     reach('roadRival'+(n||''),'rivalIntro');
     if(m){
      openPanel('roadBattle',{i:11,n});endRouteBattle(11,true);
      if(roadWins(11)!==n+1)throw Error('Checkpoint '+n)
     }
    }
   },[n,m])
  }
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,progress.roads.trench.found.length,progress.roads.trench.docks.length]),['trenchStop8',28,9]);
  await tap('Look through');await tap('Back to Finds');await tap('Log');
  await tap('▷  Rescue buoy');await tap('Replay puzzle');await solvePearl(frame,2,m?'expert':'standard',true);
  await tap('Trench map');await tap('Docks');
  await tap('Ride 1 · Bell landing');await tap('Docks');await tap('Ride 9 · Last bell');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y,modal.page]),[199,72,'dock']);
  await visit(reply==='map'?'eastRoad':'trenchStop8','fourth');
  await tap('Knock');await tap('Knock');await tap('Knock');await tap('Listen');
  assert.equal(await frame.evaluate(()=>progress.roads.trench.step),9);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[progress.pearl.standard.perfect,progress.pearl.expert.perfect,pearlPuzzles.flags()]),
   m?[[0,2],[1,2],4]:[[1,2],[0,2],4]);
  await visit('eastRoad','dive');
  await frame.evaluate(()=>landDeep());
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.star.reply,progress.roads.trench.found.length]),['undersea',reply,28]);
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const reply of ['map','warn'])test(engineName+' / The Quiet Minute, three expanded districts and '+reply+' rescue',{timeout:165000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=straitCheckpoint();
  save.area='dusk';save.dusk={arrived:true,met:true,clock:true,west:true,east:true,rescue:2,gears:2,won:true,lit:true,lantern:true,done:true,pin:true,bottle:true};save.field.cleared.push(10);
  save.roads.won.push(9);save.roads.strait={step:9,beam:'blue'};
  save.area='starfall';save.roads.active=11;save.roads.won.push(10);
  save.roads.shoals={step:9,letter:'sky'};save.field.cleared.push(11);
  save.star={arrived:true,met:true,tuned:['star','sun','moon'],won:true,reply,done:true};
  save.roads.won.push(11);save.roads.active=-1;save.roads.trench={step:9};
  save.field.cleared.push(12);save.area='undersea';save.deep={arrived:true};
  // The old central landing has moved 36 tiles to the east.
  save.bookmark={scene:'undersea',road:-1,x:31,y:44,dir:'up'};
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:67,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,5]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const story=()=>readyClassicFrame(page);
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   const canvas=frame.locator('#world');
   if(options.hasTouch)await canvas.tap({position});else await canvas.click({position})
  }
  const visit=(id,expected)=>frame.evaluate(([id,expected])=>{
   go(id);
   for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
   draw();
   const result=modal?.page||modal?.type||scene;
   if(result!==expected)throw Error(id+' reached '+result+' instead of '+expected)
  },[id,expected]);
  const m=reply==='map',first=m?'west':'east',second=m?'east':'west';
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  const status=()=>frame.evaluate(()=>[scene,objective().target,progress.deep.drops.length,progress.deep.used,walkable(player.x,player.y)]);
  const pipe=async side=>{
   await visit(side+'Pump','pump');
   await frame.evaluate(()=>{
    const cfg=pumpRoutes[modal.side];
    for(const i of cfg.path)for(let j=0;j<4&&modal.tiles[i]!==cfg.target[i];j++)pumpInput(i);
    if(!pipeFlow(modal).lit)throw Error('Pump did not connect');
    draw()
   })
  };
  const explore=async (size,count,finds)=>frame.evaluate(([size,count,finds])=>{
   if(world.W!==size)throw Error(scene+' width '+world.W);
   const reach=(o,page)=>{
    go(o.kind);
    for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
    if(modal?.page!==page)throw Error('Unreachable '+o.kind+' at '+o.x+','+o.y);
    draw()
   };
   const divers=quietMinute.people(),drops=quietMinute.items().filter(o=>o.guide);
   if(divers.length!==count||drops.length!==finds)throw Error('Missing divers or drops in '+scene);
   for(const a of divers)reach(a,'duel');
   for(const o of drops)reach(o,'find')
  },[size,count,finds]);
  assert.deepEqual(await frame.evaluate(()=>[scene,player.x,player.y,progress.star.reply]),['undersea',67,44,reply]);
  assert.deepEqual(await frame.evaluate(()=>[progress.pearl.won,pearlPuzzles.flags()]),[[0,1,2],0]);
  async function board(site,index){
   await visit(site,'harbour');
   assert.equal(await solvePearl(frame,index,m===(index%2===1)?'expert':'standard'),'entry')
  }
  await visit(m?'deepMarina':'deepRiven','dialogue');
  await visit(m?'launchSlip':'gridCabin',m?'launch':'grid');
  for(const label of m?['Pin','Crank','Brake']:['Left','Middle','Right'])await tap(label);
  await tap('Explore');await tap('Dive map');await tap('Rivals');await tap('Finds');await tap('Log');
  await tap(m?'▷  Lifeboat slip':'▷  Grid cabin');await tap('Replay puzzle');
  await frame.evaluate(()=>[0,1,2].forEach(quietMinute.choose));
  await tap('Back to log');
  await explore(135,6,12);
  await tap('Keep exploring');await tap('Dive map');await tap('Heal · Kit ×12');
  await visit('diveInn','rest');await tap('Rest for free');
  await visit('oldKey','dialogue');await pipe(first);
  await visit('timeBell','timeJump');await tap('Step through');await visit('memoryLyra','dialogue');
  await board(m?'aidDesk':'lastFerry',m?3:4);
  await reload();
  assert.deepEqual(await status(),['oldtown',m?'lastFerry':'aidDesk',12,1,true]);
  await board(m?'lastFerry':'aidDesk',m?4:3);
  await visit(m?'oldBeacon':'oldArena',m?'light':'shelter');
  for(let i=0;i<3;i++)await tap(m?'Flash':'Pulse');
  await tap('Listen');
  await visit('soupHouse','rest');await explore(120,4,8);
  await visit('oldHome','dialogue');await visit('goBack','timeJump');await tap('Step through');
  await pipe(second);await visit('signalLab','archive');
  await board('tapeWest',5);
  await reload();
  assert.deepEqual(await status(),['archive','tapeEast',20,1,true]);
  await board('tapeEast',6);
  await visit('recordNook','rest');await explore(75,4,8);
  await tap('See the window');await tap('Back to Finds');await tap('Stained glass');
  await tap('Back to Finds');await tap('Log');await tap('▷  East reel');await tap('Replay puzzle');
  await solvePearl(frame,6,m?'expert':'standard',true);
  await visit('abyss','dialogue');
  // The arena suite plays the actual fight. Check the saved result and return path here.
  await frame.evaluate(()=>{openPanel('trainingBattle',{deep:true});endDeepBattle(true)});
  await tap('Listen');await frame.evaluate(()=>{while(modal?.type==='dialogue')advance()});
  await reload();
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.deep.done,progress.deep.letter,progress.deep.drops.length,progress.star.reply]),
   ['archive',true,true,28,reply]);
  assert.deepEqual(await frame.evaluate(()=>[progress.pearl.standard.perfect,progress.pearl.expert.perfect,pearlPuzzles.flags()]),
   m?[[4,6],[3,5,6],5]:[[3,5,6],[4,6],5]);
  await visit('abyss','deepEnd');await tap('Take Route 13');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.roads.active]),['trail',12]);
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const reply of ['map','warn'])test(engineName+' / Cinderfall Rift, Someone Came Back and the '+(reply==='map'?'glass':'cable')+' signal',{timeout:155000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=straitCheckpoint();
  save.area='dusk';save.dusk={arrived:true,met:true,clock:true,west:true,east:true,rescue:2,gears:2,won:true,lit:true,lantern:true,done:true,pin:true,bottle:true};save.field.cleared.push(10);
  save.roads.won.push(9);save.roads.strait={step:9,beam:'blue'};
  save.area='starfall';save.roads.active=11;save.roads.won.push(10);
  save.roads.shoals={step:9,letter:'sky'};save.field.cleared.push(11);
  save.star={arrived:true,met:true,tuned:['star','sun','moon'],won:true,reply,done:true};
  save.roads.won.push(11);save.roads.active=12;save.roads.trench={step:9};
  save.field.cleared.push(12);save.area='undersea';
  save.deep={arrived:true,met:true,pumps:['west','east'],lyra:true,record:true,won:true,done:true};
  if(reply==='warn'){
   // A completed 153-tile crossing from before the new rail line.
   save.roads.won.push(12);
   save.bookmark={scene:'trail',road:12,x:133,y:17,dir:'right'}
  }
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:67,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,5]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const story=()=>readyClassicFrame(page);
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   const canvas=frame.locator('#world');
   if(options.hasTouch)await canvas.tap({position});else await canvas.click({position})
  }
  const visit=(id,expected)=>frame.evaluate(([id,expected])=>{
   go(id);
   for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
   draw();
   const result=modal?.page||modal?.type||scene;
   if(result!==expected)throw Error(id+' reached '+result+' instead of '+expected)
  },[id,expected]);
  assert.deepEqual(await frame.evaluate(()=>[scene,world.W,world.H,progress.star.reply,walkable(player.x,player.y),progress.deep.done]),
   ['trail',240,112,reply,true,true]);
  if(reply==='warn'){
   assert.equal(await frame.evaluate(()=>progress.roads.rift.legacy),true);
   await visit('eastRoad','riftLift');
   await visit('riftStop0','lock')
  }else await visit('roadRival','lock');
  const vent=async()=>{for(const key of ['Vent','Vent','Vent','Seal'])await tap(key)};
  await vent();await tap('Explore');
  await visit('riftStamp0','find');await tap('Keep exploring');
  await tap('Rift map');await tap('Heal · Kit ×1');
  await visit('riftHalt0','halt');await tap('Halts');await tap('Log');await tap('▷  Pressure lock');
  await tap('Replay puzzle');await vent();await tap('Log');await tap('Rivals');await tap('Finds');await tap('Route');
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[progress.roads.rift.used,progress.roads.rift.halts,progress.roads.rift.step]),[1,[0],1]);
  // Walk the route and open every arena preview. The arena tests play
  // the fights separately, including defeat and checkpoint recovery.
  const glass=reply==='map',puzzles={1:0,3:1,7:2};
  const modes=glass?['standard','expert','standard']:['expert','standard','expert'];
  for(let n=0;n<10;n++){
   const index=puzzles[n];
   if(index!==undefined){
    await visit('riftStop'+n,'harbour');
    if(index===0&&glass){
     const span=()=>frame.frameLocator('#harbourGame');
     const press=el=>options.hasTouch?el.tap():el.click();
     await press(span().locator('#board [data-k="left"]'));
     const attempt=await frame.evaluate(()=>progress.chime.boards[0]);
     assert.equal(JSON.parse(attempt).standard.run.moves.length,1);
     await press(span().locator('#list'));
     await page.reload({waitUntil:'domcontentloaded'});frame=await story();
     assert.equal(await frame.evaluate(()=>roadGoal().target),'riftStop1');
     await visit('riftStop1','harbour');
     await span().locator('#undo:enabled').waitFor({state:'visible'});
     assert.equal(await frame.evaluate(()=>progress.chime.boards[0]),attempt);
     await press(span().locator('#undo'))
    }
    assert.equal(await solveChime(frame,index,modes[index]),'entry')
   }
   await frame.evaluate(([n,glass])=>{
    function reach(dest,expected){
     go(dest);
     for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
     const result=modal?.page||modal?.type||scene;
     if(result!==expected)throw Error(dest+' reached '+result+' instead of '+expected);
     draw()
    }
    const clue={2:['post',0,1,2],4:['mill',0,1,2],5:['mould',1,0,2,1],6:['coach',1,2,0],
     8:glass?['tower',0,0,1,2]:['tower',1,0,0,2]}[n];
    if(clue){
     const [page,...keys]=clue;
     reach('riftStop'+n,page);
     for(const k of keys)cinderfallRift.key(String(k+1));
     if(modal.page!=='entry')throw Error('Puzzle '+n);
     draw()
    }
    reach('rift_'+riftCrews[n],'duel');
    if(n===9)reach('rift_cal','duel');
    reach('riftHalt'+n,'halt');
    for(let j=n*3;j<n*3+3;j++)if(!progress.roads.rift.found.includes(j))reach('riftStamp'+j,'find');
    if(n<9){
     reach('roadRival'+(n||''),'rivalIntro');
     if(glass){
      openPanel('roadBattle',{i:12,n});endRouteBattle(12,true);
      if(roadWins(12)!==n+1)throw Error('Checkpoint '+n)
     }
    }
   },[n,glass])
  }
  assert.deepEqual(await frame.evaluate(()=>[roadGoal().target,progress.roads.rift.found.length,progress.roads.rift.halts.length]),['riftStop9',30,10]);
  await tap('See flipbook');await tap('Back to Finds');await tap('Log');
  await tap('▷  Rescue platform');await tap('Replay puzzle');await solveChime(frame,2,modes[1],true);
  await tap('Rift map');await tap('Halts');
  await tap('Ride 1 · Pressure lock');await tap('Halts');await tap('Ride 10 · Emberdeep lift');
  assert.deepEqual(await frame.evaluate(()=>[player.x,player.y,modal.page]),[223,39,'halt']);
  await visit('roadNote','chartNote');
  await visit(reply==='map'?'eastRoad':'riftStop9','roll');
  await tap('Child');await tap('Bell');await tap('Paw');
  assert.equal(await frame.evaluate(()=>progress.roads.rift.step),10);
  await page.reload({waitUntil:'domcontentloaded'});frame=await story();
  assert.deepEqual(await frame.evaluate(()=>[progress.chime.standard.perfect,progress.chime.expert.perfect,chimePuzzles.flags()]),
   glass?[[0,2],[1,2],4]:[[1,2],[0,2],4]);
  await visit('eastRoad','riftLift');await tap('Step off the lift');
  assert.deepEqual(await frame.evaluate(()=>[scene,progress.star.reply,progress.roads.rift.found.length,progress.roads.notes.includes(12)]),
   ['emberdeep',reply,30,true]);
  await visit('riftLift','trail');await visit('westRoad','undersea');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

function emberdeepCheckpoint(reply){
  const save=straitCheckpoint();
  save.area='dusk';save.dusk={arrived:true,met:true,clock:true,west:true,east:true,rescue:2,gears:2,won:true,lit:true,lantern:true,done:true,pin:true,bottle:true};save.field.cleared.push(10);
  save.roads.won.push(9);save.roads.strait={step:9,beam:'blue'};
  save.area='starfall';save.roads.active=11;save.roads.won.push(10);
  save.roads.shoals={step:9,letter:'sky'};save.field.cleared.push(11);
  save.star={arrived:true,met:true,tuned:['star','sun','moon'],won:true,reply,done:true};
  save.roads.won.push(11);save.roads.active=12;save.roads.trench={step:9};
  save.field.cleared.push(12);save.area='undersea';
  save.deep={arrived:true,met:true,pumps:['west','east'],lyra:true,record:true,won:true,done:true};
  save.roads.won.push(12);save.roads.active=-1;save.roads.rift={step:10};
  save.field.cleared.push(13);save.area='emberdeep';save.kiln={arrived:true};
  // The lift landing on the original city map, before adding the outer workshops.
  save.bookmark={scene:'emberdeep',road:-1,x:32,y:45,dir:'up'};
  return save
}
async function startBellStory(context,options,save){
  await context.addInitScript(save=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:67,xp:10,attack:23,defence:19};
   localStorage.setItem('monsterCollection',JSON.stringify([lead]));
   localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,5]]}));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
  },save);
  const page=await context.newPage(),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const story=()=>readyClassicFrame(page);
  let frame=await story();
  async function tap(label){
   const position=await frame.evaluate(label=>{
    draw();
    const b=buttons.find(o=>o.label===label);
    if(!b)throw Error('Missing '+label+' in '+buttons.map(o=>o.label).join(', '));
    return {x:b.x+b.w/2,y:b.y+b.h/2}
   },label);
   const canvas=frame.locator('#world');
   if(options.hasTouch)await canvas.tap({position});else await canvas.click({position})
  }
  const visit=(id,expected)=>frame.evaluate(([id,expected])=>{
   go(id);
   for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
   draw();
   const result=modal?.page||modal?.type||scene;
   if(result!==expected)throw Error(id+' reached '+result+' instead of '+expected)
  },[id,expected]);
  const reload=async()=>{await page.reload({waitUntil:'domcontentloaded'});frame=await story()};
  return {page,errors,tap,visit,reload,frame:()=>frame,run:(...args)=>frame.evaluate(...args)}
}

for(const reply of ['map','warn'])test(engineName+' / The First Bell, both districts, the Crucible and a signal '+(reply==='map'?'home':'below'),{timeout:160000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const {page,errors,tap,visit,reload,run,frame}=await startBellStory(context,options,emberdeepCheckpoint(reply));
  const status=()=>run(()=>[scene,objective().target,progress.kiln.chips.length,progress.kiln.used,walkable(player.x,player.y)]);
  const explore=async (size,count,finds)=>run(([size,count,finds])=>{
   if(world.W!==size)throw Error(scene+' width '+world.W);
   const reach=(o,page)=>{
    go(o.kind);
    for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
    if(modal?.page!==page)throw Error('Unreachable '+o.kind+' at '+o.x+','+o.y);
    draw()
   };
   const rivals=firstBell.people(),chips=firstBell.items().filter(o=>o.guide);
   if(rivals.length!==count||chips.length!==finds)throw Error('Missing rivals or chips in '+scene);
   for(const a of rivals)reach(a,'duel');
   for(const o of firstBell.items().filter(o=>o.action==='Rest'))reach(o,'rest');
   for(const o of chips)reach(o,'find')
  },[size,count,finds]);
  assert.deepEqual(await run(()=>[scene,player.x,player.y,progress.star.reply]),['emberdeep',80,45,reply]);
  await visit('kilnCinder','dialogue');
  const m=reply==='map',sides=m?['west','east']:['east','west'];
  assert.deepEqual(await run(()=>[progress.chime.won,chimePuzzles.flags()]),[[0,1,2],0]);
  const westMode=m?'expert':'standard',eastMode=m?'standard':'expert';
  async function board(site,index,mode){
   await visit(site,'harbour');
   assert.equal(await solveChime(frame(),index,mode),'entry')
  }
  for(const side of sides){
   const w=side==='west';
   await board(w?'glassBench':'cableBench',w?3:4,w?westMode:eastMode);await tap('Explore');
   await visit(side+'Tank','quench');await tap('Hint');
   await run(()=>{
    for(let n=0;n<24&&!modal.solved;n++){
     const pair=nextTowerPour(modal);
     if(!pair)throw Error('No solution for '+modal.side);
     towerTap(pair[0]);towerTap(pair[1])
    }
    if(!modal.solved)throw Error('Still hot');draw()
   });
   await visit(w?'tuningFork':'testHammer',w?'fork':'hammer');
   for(const key of w?['Raise','Raise','Raise','Strike']:['Wind','Wind','Latch','Strike'])await tap(key);
   await tap('Explore')
  }
  await tap('Bell map');await tap('Rivals');await tap('Finds');await tap('Log');
  await tap('▷  Glazier’s shop');await tap('Replay puzzle');await solveChime(frame(),3,eastMode,true);
  await tap('Bell map');await tap('Log');await tap('▷  Tuning fork');await tap('Replay puzzle');
  for(const key of ['Raise','Raise','Raise','Strike'])await tap(key);
  await tap('Back to log');
  await tap('Practise the wall');await tap('Strike');await tap('Strike');await tap('Guard');
  await tap('Try again');await tap('Strike');await tap('Strike');await tap('Rain');await tap('Bell map');
  await explore(161,10,20);await tap('Keep exploring');await tap('Bell map');await tap('Heal · Kit ×20');
  await visit('tin','dialogue');await visit('kilnRiven','dialogue');await run(()=>{while(modal?.type==='dialogue')advance()});
  await tap('Explore');await reload();
  assert.deepEqual(await status(),['emberdeep','firstBell',20,1,true]);
  await visit('firstBell','dialogue');await run(()=>{while(modal?.type==='dialogue')advance()});
  await tap('Follow the sound');
  // Moving closes any open scene, so require the real bell tap to have landed.
  await frame().waitForFunction(()=>progress.kiln.rung===true&&modal?.type==='dialogue'&&modal.who==='cinder');
  await visit('kilnDoor','crucible');
  await board('hullPrint',5,westMode);
  await reload();assert.deepEqual(await status(),['crucible','echoForge',20,1,true]);
  await board('echoForge',6,eastMode);
  await visit('copperRest','rest');await tap('Rest for free');await explore(91,6,12);
  await tap('Wind the box');await tap('Back to Finds');await tap('Music box');
  await visit('bastion','dialogue');
  // The arena suite handles combat. Exercise the saved result and both
  // continuations through the existing story and journal screens here.
  await run(()=>{openPanel('trainingBattle',{kiln:true});endKilnBattle(true);while(modal?.type==='dialogue')advance()});
  await tap(m?'1   ·   Send it home':'2   ·   Send it below');
  await tap('Listen');await run(()=>{while(modal?.type==='dialogue')advance()});
  await reload();
  assert.deepEqual(await run(()=>[scene,progress.kiln.done,progress.kiln.call,progress.kiln.token,progress.kiln.chips.length]),
   ['crucible',true,m?'home':'below',true,32]);
  assert.deepEqual(await run(()=>[progress.chime.standard.perfect,progress.chime.expert.perfect,chimePuzzles.flags()]),
   m?[[3,4,6],[3,5],5]:[[3,5],[3,4,6],5]);
  await visit('outKiln','emberdeep');await visit('firstBell','kilnEnd');await tap('Start Route 14');
  assert.deepEqual(await run(()=>[scene,progress.roads.active]),['trail',13]);
  await visit('westRoad','emberdeep');
  assert.equal(await run(()=>walkable(player.x,player.y)),true);
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);
  assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const call of ['home','below'])test(engineName+' / Moonpetal Way, The Waiting Shore and the First Bell sent '+call,{timeout:160000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const home=call==='home',save=emberdeepCheckpoint(home?'map':'warn');
  save.kiln={arrived:true,met:true,cooled:['west','east'],rung:true,won:true,found:true,token:true,done:true,call};
  if(!home){
   // A completed pass and a bookmark on the old 161-tile causeway.
   save.roads.won.push(13);save.roads.active=13;
   save.bookmark={scene:'trail',road:13,x:137,y:19,dir:'right'}
  }
  const {page,errors,tap,visit,reload,run,frame}=await startBellStory(context,options,save);
  if(home){
   await visit('firstBell','kilnEnd');await tap('Start Route 14');await tap('Answer the bell');
   await run(()=>{for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160)})
  }else{
   assert.equal(await run(()=>progress.roads.petal.legacy),true);
   await visit('eastRoad','moonWay');await visit('petalStop0','chime')
  }
  assert.deepEqual(await run(()=>[scene,world.W,world.H,walkable(player.x,player.y),modal.page,modal.home]),
   ['trail',256,116,true,'chime',home]);
  const chime=async()=>{for(const key of home?['Low','Low','Low','High']:['High','High','High','Low'])await tap(key)};
  await chime();await tap('Explore');
  await visit('petalPearl0','find');await tap('Keep exploring');await tap('Petal map');await tap('Heal · Kit ×1');
  await visit('petalHalt0','halt');await tap('Travel');await tap('Log');await tap('▷  Bell landing');
  await tap('Replay puzzle');await chime();await tap('Log');await tap('Rivals');await tap('Finds');await tap('Route');
  await reload();
  assert.deepEqual(await run(()=>[progress.roads.petal.used,progress.roads.petal.halts,progress.roads.petal.step]),[1,[0],1]);
  // Reach each landmark using the real terrain and challenge previews.
  // The arena tests cover combat, rewards and rematches.
  const puzzles={2:0,3:1,8:2},modes=home?['standard','expert','standard']:['expert','standard','expert'];
  for(let n=0;n<10;n++){
   const index=puzzles[n];
   if(index!==undefined){
    await visit('petalStop'+n,'harbour');
    if(index===0&&home){
     const koi=()=>frame().frameLocator('#harbourGame');
     const press=el=>options.hasTouch?el.tap():el.click();
     await press(koi().locator('#board [data-k="wind"]'));
     const attempt=await run(()=>progress.petal.boards[0]);
     assert.equal(JSON.parse(attempt).standard.run.moves.length,1);
     await press(koi().locator('#list'));await reload();
     assert.equal(await run(()=>roadGoal().target),'petalStop2');
     await visit('petalStop2','harbour');
     await koi().locator('#undo:enabled').waitFor({state:'visible'});
     assert.equal(await run(()=>progress.petal.boards[0]),attempt);
     await press(koi().locator('#undo'))
    }
    assert.equal(await solvePetal(frame(),index,modes[index]),'entry')
   }
   await run(([n,home])=>{
    function reach(dest,expected){
     go(dest);
     for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
     const result=modal?.page||modal?.type||scene;
     if(result!==expected)throw Error(dest+' reached '+result+' instead of '+expected);
     draw();
     if(expected==='find'&&modal.count&&modal.count<32){
      const label={8:'Rare Crystal',16:'Refined Essence',24:'Field kit'}[modal.count];
      const opt=buttons.find(o=>o.label.startsWith(label));
      if(!opt)throw Error('Missing reward '+label);
      clickAt(opt.x+opt.w/2,opt.y+opt.h/2,1);draw()
     }
    }
    const clue={1:['tracks',home?0:2,1,1,1],4:['tune',home?2:0,1],5:['plate',2,0,1],
     6:['weave',0,1,0,1,2],7:['lamps',0,2]}[n];
    if(clue){
     const [page,...keys]=clue;
     reach('petalStop'+n,page);
     for(const k of keys)moonpetalWay.key(String(k+1));
     if(modal.page!=='entry')throw Error('Puzzle '+n);
     draw()
    }
    reach('petal_'+petalCrew[n],'duel');
    if(n===4)reach('petal_hen','duel');
    if(n===9)reach('petal_finn','duel');
    reach('petalHalt'+n,'halt');
    for(let j=n*3;j<n*3+3;j++)if(j!==0)reach('petalPearl'+j,'find');
    if(n===2)reach('petalPearl30','find');
    if(n===6)reach('petalPearl31','find');
    if(n<9){
     reach('roadRival'+(n||''),'rivalIntro');
     if(home){
      openPanel('roadBattle',{i:13,n});endRouteBattle(13,true);
      if(roadWins(13)!==n+1)throw Error('Checkpoint '+n)
     }
    }
   },[n,home])
  }
  assert.deepEqual(await run(()=>[roadGoal().target,progress.roads.petal.found.length,progress.roads.petal.halts.length]),['petalStop9',32,10]);
  assert.deepEqual(await run(()=>progress.roads.petal.choices),['crystal','xp_refined','kit','pending']);
  await reload();await tap('Petal map');await tap('Choose reward');
  await tap('Rare Crystal  ·  Gear and habitats');
  assert.deepEqual(await run(()=>progress.roads.petal.choices),['crystal','xp_refined','kit','crystal']);
  const inventory=await page.evaluate(()=>JSON.parse(localStorage.getItem('monsterInventory')));
  assert.equal(inventory.crystal,2);assert.equal(inventory.xp_refined,1);
  if(home)assert.deepEqual(await run(async()=>{
   const squads=[...petalCrew.map(k=>'petal:'+k),...roadRivals().map(o=>rivalId(13,o.n))];
   const names=[...new Set(squads.flatMap(id=>chartHost.plan(id).names))];
   await Promise.all(names.map(n=>images[n]?.decode()));
   return names.filter(n=>!images[n]?.naturalWidth)
  }),[],'All 21 rival teams have working portraits');
  await tap('See the ferry');await tap('Back to Finds');await tap('Log');
  await tap('▷  Mirror pier');await tap('Replay puzzle');await solvePetal(frame(),2,modes[1],true);
  await tap('Petal map');await tap('Rest');
  await tap('Ride 1 · Bell landing');await tap('Travel');await tap('Ride 10 · Waiting shore');
  assert.deepEqual(await run(()=>[player.x,player.y,modal.page]),[242,40,'halt']);
  await visit('roadNote','chartNote');
  assert.match(await run(()=>atlasInfo({index:27}).top),home?/OPEN$/:/CLEARED$/);
  assert.equal(await run(()=>{
   openPanel('title');draw();closePanel();
   return routesCleared(progress.roads)
  }),home?13:14);
  if(home)assert.deepEqual(await run(()=>{
   travelKnown(14);return [scene,districtVisited(14),atlasInfo({index:28}).action==='Travel here']
  }),['trail',false,false]);
  await visit(home?'eastRoad':'petalStop9','send');
  for(const key of home?['Left','Both','Right','Left']:['Right','Both','Left','Right'])await tap(key);
  assert.equal(await run(()=>progress.roads.petal.step),10);
  await reload();assert.match(await run(()=>atlasInfo({index:27}).top),/CLEARED$/);
  assert.deepEqual(await run(()=>[progress.petal.standard.perfect,progress.petal.expert.perfect,petalPuzzles.flags()]),
   home?[[0,2],[1,2],4]:[[1,2],[0,2],4]);
  await visit('eastRoad','moonWay');await tap('Step ashore');
  const guide=home?'springLyra':'springRiven';
  assert.deepEqual(await run(()=>[scene,objective().target,progress.kiln.call,progress.kiln.token,progress.roads.petal.found.length,progress.roads.notes.includes(13)]),
   ['wellspring',guide,call,true,32,true]);
  await visit(guide,'dialogue');assert.match(await run(()=>modal.lines[0]),/paper boat/i);
  await visit('moonstone','trail');await visit('westRoad','emberdeep');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const call of ['home','below'])test(engineName+' / The Wellspring, The Unsent Letter from '+call,{timeout:160000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const home=call==='home',save=emberdeepCheckpoint(home?'map':'warn');
  save.kiln={arrived:true,met:true,cooled:['west','east'],rung:true,won:true,done:true,call};
  save.roads.won.push(13);save.roads.petal={step:10};save.area='wellspring';save.origin={arrived:true};
  // Cover both possible states of the district incident at departure.
  if(home)save.field.cleared.push(14);
  delete save.bookmark;
  const {page,errors,tap,visit,reload,run,frame}=await startBellStory(context,options,save);
  const goal=()=>run(()=>objective().target);
  assert.equal(await goal(),home?'springLyra':'springRiven');
  await visit(await goal(),'dialogue');
  await visit('stamp0','stamp');await tap('Keep exploring');await tap('Spring map');await tap('Heal · Kit ×1');
  await visit('letterStop4','dialogue');
  assert.deepEqual(await run(()=>[progress.petal.won,petalPuzzles.flags()]),[[0,1,2],0]);
  const keys=home?['Bow','Seal','Stern']:['Stern','Seal','Bow'];
  const glassMode=home?'expert':'standard',reedMode=home?'standard':'expert';
  assert.equal(await goal(),'letterStop0');
  await visit('letterStop0','puzzle');await tap('Seal');assert.equal(await run(()=>modal.miss),true);
  for(const key of keys)await tap(key);
  assert.equal(await run(()=>modal.page),'entry');
  await reload();assert.equal(await run(()=>progress.origin.letters),1);
  for(const n of home?[1,2,3,4]:[2,1,3,4]){
   assert.equal(await goal(),'letterStop'+n);
   await visit('letterStop'+n,'harbour');
   assert.equal(await solvePetal(frame(),n+2,n%2?glassMode:reedMode),'entry');
   if(n===(home?1:2)){
    await reload();
    assert.deepEqual(await run(()=>[progress.origin.letters,progress.origin.landings,progress.petal.won]),
     [2,[0,1,n+1],[0,1,2,n+2]])
   }
  }
  await tap('Sail to the shrines');
  assert.deepEqual(await run(()=>{
   for(let i=0;i<900&&(step||route.length||arrive);i++)moveFrame(160);
   return [modal.type,modal.bank,progress.origin.landings.length,progress.origin.used]
  }),['mirrorWalk',home?'west':'east',6,1]);
  const result=await run(async()=>{
   function check(o,page){
    go(o.kind);
    for(let i=0;i<900&&(step||route.length||arrive);i++)moveFrame(160);
    if(modal?.page!==page)throw Error('Could not reach '+o.kind+' at '+o.x+','+o.y);
    draw()
   }
   const team=springLetters.people();
   const names=[...new Set(team.flatMap(a=>chartHost.plan('spring:'+a.key).names))];
   await Promise.all(names.map(n=>images[n]?.decode()));
   for(const a of team)check(a,'duel');
   const items=springLetters.items();
   for(const o of items.filter(o=>o.kind.startsWith('landing')))check(o,'rest');
   for(const o of items.filter(o=>o.guide))check(o,'stamp');
   return [team.length,progress.origin.stamps.length,names.filter(n=>!images[n]?.naturalWidth)]
  });
  assert.deepEqual(result,[16,32,[]]);
  await tap('See the photograph');await tap('Back to stamps');await tap('Travel');await tap('Ride · Moonbridge');
  await tap('Travel');await tap('Log');await tap('▷  Post Office');await tap('Replay puzzle');
  for(const key of keys)await tap(key);
  await tap('Log');await tap('▷  Waiting Ferry');await tap('Replay puzzle');await solvePetal(frame(),6,glassMode,true);
  await tap('Spring map');await tap('Rivals');await tap('Places');await reload();
  assert.deepEqual(await run(()=>[progress.origin.letters,progress.origin.stamps.length,progress.origin.used]),[5,32,1]);
  assert.deepEqual(await run(()=>[progress.petal.standard.perfect,progress.petal.expert.perfect,petalPuzzles.flags()]),
   home?[[4,6],[3,5,6],5]:[[3,5,6],[4,6],5]);
  for(const bank of home?['west','east','north']:['east','west','north']){
   assert.equal(await goal(),bank+'Mirror');
   await visit(bank+'Mirror','mirrorWalk');
   assert.equal(await run(()=>{
    for(let i=0;i<32&&!modal.solved;i++)reflectMove(gardenHint(modal.cfg,modal.pos));
    draw();return modal.solved
   }),true)
  }
  await tap('Wake the bridge');await run(()=>bridgeArrived());
  await visit('sourceGate','sourcehall');await tap('Spring map');await tap('Rest for free');
  await visit('keeperLight','dialogue');
  assert.match(await run(()=>modal.lines.join(' ')),/Quick Jab.*Moonwake/);
  await reload();assert.equal(await goal(),'keeperLight');
  // Combat, including a loss and retry, is covered by the arena suite.
  await run(()=>{openPanel('trainingBattle',{origin:true});endOriginBattle(true);while(modal?.type==='dialogue')advance()});
  for(let i=0;i<3;i++){
   await tap('Knock   ·   '+i+' / 3');
   await frame().waitForFunction(n=>progress.origin.knocks===n,i+1);
  }
  await tap('Listen to Dr. Lyra');await run(()=>{while(modal?.type==='dialogue')advance()});
  await tap('Take the key');await run(()=>{while(modal?.type==='dialogue')advance()});
  assert.equal(await run(()=>modal.type),'originEnd');
  await visit('sourceExit','wellspring');await visit('moonstone','trail');
  await visit('eastRoad','moonWay');await tap('Step ashore');await visit('springLyra','originEnd');
  await tap('Start Route 15');
  if(home){
   assert.deepEqual(await run(()=>[scene,progress.roads.active,progress.origin.done,progress.kiln.call]),['trail',14,true,call]);
  }else{
   assert.deepEqual(await run(()=>{
    for(let i=0;i<950&&(step||route.length||arrive);i++)moveFrame(160);
    return [scene,progress.roads.active,progress.origin.done,progress.kiln.call,modal?.type,distance(player,objectFor('escapee'))<=1]
   }),['wellspring',-1,true,call,'town',true]);
   assert.equal(await frame().locator('#townPanel h2').textContent(),'Scorpionyx')
  }
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const call of ['home','below'])test(engineName+' / Dawn Ascent, The Fourth Knock from '+call,{timeout:170000},async()=>{
 const home=call==='home';
 const [,options]=profiles.find(([name])=>(home?/portrait/:/landscape/).test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=emberdeepCheckpoint(home?'map':'warn');
  save.kiln={arrived:true,met:true,cooled:['west','east'],rung:true,won:true,done:true,call};
  save.roads.won.push(13);save.roads.petal={step:10};save.area='wellspring';
  save.origin={arrived:true,met:true,letters:5,letterVersion:1,lit:home?['west','east','north']:['east','west','north'],
   bridge:true,won:true,knocks:3,answer:true,done:true};
  save.field.cleared.push(14);save.roads.active=14;
  save.bookmark={scene:'trail',road:14,x:6,y:18,dir:'right'};
  const {page,errors,tap,visit,reload,run,frame}=await startBellStory(context,options,save);
  assert.deepEqual(await run(()=>[scene,world.W,world.H,walkable(player.x,player.y),objective().target]),
   ['trail',304,128,true,'dawnStop0']);
  await visit('dawn_riven','knock');
  const knock=async()=>{for(const k of home?['Sea','Sea','Sea','Sky']:['Sky','Sky','Sky','Sea'])await tap(k)};
  await knock();await tap('Explore');await visit('dawnFeather0','find');await tap('Keep exploring');
  await tap('Dawn map');await tap('Heal · Kit ×1');
  await visit('dawnHalt0','halt');await tap('Travel');await tap('Log');await tap('▷  Key cradle');
  await tap('Replay puzzle');await knock();await tap('Log');await tap('Rivals');await tap('Finds');await tap('Route');
  await reload();assert.deepEqual(await run(()=>[progress.roads.dawn.step,progress.roads.dawn.used,progress.roads.dawn.halts]),[1,1,[0]]);
  // Traverse real collision paths. The arena suite separately checks the
  // turn-by-turn battles, while here we settle victories at the UI boundary.
  const towers={1:0,4:1,8:2},modes=home?['standard','expert','standard']:['expert','standard','expert'];
  for(let n=0;n<10;n++){
   const index=towers[n];
   if(index!==undefined){
    await visit('dawnStop'+n,'harbour');
    if(index===0&&home){
     const tower=()=>frame().frameLocator('#harbourGame');
     const press=el=>options.hasTouch?el.tap():el.click();
     await press(tower().locator('#board [data-k="left"]'));
     const attempt=await run(()=>progress.dawn.boards[0]);
     assert.equal(JSON.parse(attempt).standard.run.moves.length,1);
     await press(tower().locator('#list'));await reload();
     assert.equal(await run(()=>roadGoal().target),'dawnStop1');
     await visit('dawnStop1','harbour');
     await tower().locator('#undo:enabled').waitFor({state:'visible'});
     assert.equal(await run(()=>progress.dawn.boards[0]),attempt);
     await press(tower().locator('#undo'))
    }
    assert.equal(await solveDawn(frame(),index,modes[index]),'entry')
   }
   await run(([n,home])=>{
    const a=home?0:2,b=2-a;
    const clue={2:['focus',...(home?[2,2,1]:[2,2,2,1])],3:['cable',2,2,0,1],5:['fold',a,1,b,1],
     6:['voice',2,2,2,1],7:['glass',1,a,1,b],9:['bridge',0,1,2]}[n];
    function reach(id,type){
     go(id);
     for(let i=0;i<1100&&(step||route.length||arrive);i++)moveFrame(160);
     const actual=modal?.page||modal?.type||scene;
     if(type!==actual)throw Error(id+' reached '+actual+' instead of '+type);
     draw()
    }
    if(clue){
     const [page,...keys]=clue;
     reach('dawnStop'+n,page);
     for(const k of keys)dawnAscent.key(String(k+1));
     if(modal?.page!=='entry')throw Error('Missed memory '+n);
     draw()
    }
    for(const o of dawnAscent.people())if(o.zone===n&&o.key!=='riven')reach(o.kind,'duel');
    reach('dawnHalt'+n,'halt');
    for(const o of dawnAscent.objects())if(o.kind.startsWith('dawnFeather')&&o.zone===n)reach(o.kind,'find');
    reach('roadRival'+(n||''),'rivalIntro');
    openPanel('roadBattle',{i:14,n});endRouteBattle(14,true);
    if(roadWins(14)!==n+1)throw Error('Missed checkpoint '+n)
   },[n,home])
  }
  assert.deepEqual(await run(()=>[roadGoal().target,progress.roads.dawn.step,progress.roads.dawn.found.length,progress.roads.dawn.halts.length]),
   ['eastRoad',10,32,10]);
  if(home)assert.deepEqual(await run(async()=>{
   const ids=[...dawnAscent.people().map(o=>'dawn:'+o.key),...roadRivals().map(o=>rivalId(14,o.n))];
   const names=[...new Set(ids.flatMap(id=>chartHost.plan(id).names))];
   await Promise.all(names.map(n=>images[n].decode()));
   return names.filter(n=>!images[n].naturalWidth)
  }),[]);
  await tap('Meet Riven');
  assert.equal(await run(()=>{for(let i=0;i<1100&&(step||route.length||arrive);i++)moveFrame(160);return modal?.rival?.key}),'riven');
  await tap('Later');await tap('Dawn map');await tap('Finds');await tap('Last track');await tap('Back to Finds');
  await tap('Log');await tap('▷  Sun tower');await tap('Replay puzzle');await solveDawn(frame(),2,modes[1],true);
  await tap('Dawn map');await tap('Rest');await tap('Ride 1 · Key cradle');await tap('Travel');await tap('Ride 10 · Sky span');
  await visit('roadNote','chartNote');await reload();
  assert.deepEqual(await run(()=>[progress.dawn.standard.perfect,progress.dawn.expert.perfect,dawnPuzzles.flags()]),
   home?[[0,2],[1,2],4]:[[1,2],[0,2],4]);
  assert.deepEqual(await run(()=>[progress.roads.dawn.found.length,progress.roads.dawn.riven,progress.roads.notes.includes(14)]),[32,false,true]);
  await visit('eastRoad','ascentFilm');await tap('Enter the citadel');
  assert.deepEqual(await run(()=>[scene,objective().target,progress.kiln.call]),['awakening',home?'skyLyra':'skyRiven',call]);
  await visit('skyWay','trail');assert.equal(await run(()=>roadGoal().target),'westRoad');
  await visit('westRoad','wellspring');
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);assert.deepEqual(errors,[])
 }finally{await context.close()}
});

for(const call of ['home','below'])test(engineName+' / The Citadel and Sky Vault, final reply '+call,{timeout:155000},async()=>{
 const home=call==='home';
 const [,options]=profiles.find(([name])=>(home?/portrait/:/landscape/).test(name))||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context);
  const save=emberdeepCheckpoint(home?'map':'warn');
  save.kiln={arrived:true,met:true,cooled:['west','east'],rung:true,won:true,done:true,call};
  save.roads.won.push(13,14);save.roads.petal={step:10};save.roads.dawn={step:10};save.area='awakening';
  save.origin={arrived:true,met:true,letters:5,letterVersion:1,lit:home?['west','east','north']:['east','west','north'],
   bridge:true,won:true,knocks:3,answer:true,done:true};
  save.field.cleared.push(14,15);save.roads.active=-1;
  save.finale={arrived:true};delete save.bookmark;
  const {page,errors,tap,visit,reload,run,frame}=await startBellStory(context,options,save);
  const explore=()=>run(()=>{
   const all=[...lastKnock.people(),...lastKnock.items().filter(o=>o.guide)];
   for(const o of all){
    go(o.kind);
    for(let i=0;i<1100&&(step||route.length||arrive);i++)moveFrame(160);
    if(modal?.page!==(o.guide?'find':'duel'))throw Error('Cannot reach '+o.kind+' at '+o.x+','+o.y);
    if(!o.guide&&chartHost.plan('vault:'+o.n).names.length!==3)throw Error('No team for '+o.name);
    draw()
   }
   return [world.W,world.H,all.length,progress.finale.tokens.length]
  });
  const goal=()=>run(()=>objective().target);
  assert.equal(await goal(),home?'skyLyra':'skyRiven');
  await visit(await goal(),'dialogue');
  await run(()=>{while(modal?.type==='dialogue')advance()});
  assert.deepEqual(await run(()=>[progress.dawn.won,dawnPuzzles.flags()]),[[0,1,2],0]);
  await visit('knockSite0','puzzle');
  for(const label of ['Ring','Ring','Ring',home?'Home':'Below'])await tap(label);
  await tap('Explore');await tap('Citadel map');await tap('Rivals');await tap('Finds');await tap('Signals');
  await tap('✓  Ferry Bell');await tap('Map');await tap('Rest');await tap('Ferry Bell');
  await reload();assert.equal(await run(()=>progress.finale.echoes),1);
  assert.deepEqual(await explore(),[133,101,24,16]);
  await tap('Keep exploring');
  const solve=async()=>{
   await visit(await goal(),'starLock');
   assert.equal(await run(()=>{
    for(let n=0;n<10&&!modal.solved;n++){lockMove('hint');lockMove(modal.hint)}
    draw();return modal.solved
   }),true)
  };
  const first=home?'standard':'expert',second=home?'expert':'standard';
  const echo=async(n,mode)=>{
   assert.equal(await goal(),'knockSite'+n);
   await visit('knockSite'+n,'harbour');
   assert.equal(await solveDawn(frame(),n+2,mode),'memory');
   assert.equal(await run(()=>progress.finale.echoes),n+1)
  };
  await solve();await echo(1,first);
  await solve();await echo(2,second);
  await solve();await visit('skyDoor','openingFilm');await tap('Enter the Sky Vault');
  await reload();assert.equal(await goal(),'knockSite3');
  assert.deepEqual(await explore(),[87,63,12,24]);
  await tap('Read the last name');await tap('Back to Finds');await tap('Places');
  await echo(3,first);await echo(4,second);
  await tap('Explore');await tap('Vault map');await tap('Signals');await tap('✓  Broken Chain');
  await tap('Play again');await solveDawn(frame(),6,first,true);
  await tap('Vault map');await tap('Rest');await tap('Heal · Kit ×24');
  await reload();assert.equal(await goal(),'skyKeeper');
  assert.deepEqual(await run(()=>[progress.finale.echoes,progress.finale.tokens.length,progress.finale.won]),[5,24,false]);
  assert.deepEqual(await run(()=>[progress.dawn.standard.perfect,progress.dawn.expert.perfect,dawnPuzzles.flags()]),
   home?[[3,5,6],[4,6],5]:[[4,6],[3,5,6],5]);
  // Battle mechanics and verification have separate host and database tests.
  await visit('skyKeeper','dialogue');
  await run(()=>{openPanel('trainingBattle',{finale:true});endFinaleBattle(true);while(modal?.type==='dialogue')advance();draw()});
  await tap('Choose a way home');await tap(home?'Fly with Krakenor':'Take the midnight ferry');
  await tap('Visit the lab');await tap('Knock back');
  // Homecoming is a native dialog between the final knock and the canvas credits.
  const ending=frame().locator('#tideCompanion[open]');
  await ending.waitFor({state:'visible'});
  assert.equal(await ending.locator('#tideHeading').textContent(),'The last stitch');
  const saved=await run(()=>chartHost.read());
  assert.equal(JSON.parse(saved).finale.done,true);
  for(const name of home?['Walk to the pier','Keep walking','Turn around','Catch him','See credits']:['Skip scene']){
   const button=ending.getByRole('button',{name,exact:true});
   if(options.hasTouch)await button.tap();else await button.click()
  }
  await ending.waitFor({state:'hidden'});
  assert.equal(await run(()=>modal?.type),'finalCredits');
  assert.equal(await run(()=>chartHost.read()),saved);
  await tap('Finish the story');
  await tap('Return to Genesis');await reload();
  assert.equal(await run(()=>dawnPuzzles.flags()),5);
  assert.deepEqual(await run(()=>[scene,progress.finale.done,progress.finale.choice,progress.finale.tokens.length]),['city',true,home?'sky':'sea',24]);
  assert.deepEqual((await collection(page)).map(m=>m.barcode),['FIRST-HUNT']);assert.deepEqual(errors,[])
 }finally{await context.close()}
});
assert.ok(loads[index - 1] > 0, 'Empty device shard');


for(const [label,options] of profiles)test(engineName+' / '+label+': 3D, Classic and back keep the guest and position',{timeout:120000},async()=>{
 const context=await browser.newContext(options);
 try{
  await isolate(context,'3d');
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  async function ready(three){
   const title='Scanborn • The Lost Chart'+(three?' 3D':'');
   const iframe=page.locator('#lostChartDialog.story-ready iframe[title="'+title+'"]');
   await iframe.waitFor({state:'visible'});
   const f=await (await iframe.elementHandle()).contentFrame();
   assert.equal(await f.evaluate(()=>chartHost.world3D),three);
   assert.equal(await f.locator('#genCity').isVisible(),three);
   if(three){
    assert.equal(await f.evaluate(()=>City3.active()),true);
    assert.equal(await f.evaluate(()=>typeof window.storyTest),'undefined');
   }
   return f;
  }
  const pos=f=>f.evaluate(()=>[scene,player.x,player.y,progress.stage]);
  const choose=async(f,key)=>{
   await f.locator('#world').press('Escape');
   if(key==='worldView')await f.locator('#fieldList [data-field="settings"]').click();
   const entry=f.locator('#fieldList [data-field="'+key+'"]');
   await entry.waitFor({state:'visible'});
   if(options.hasTouch)await entry.tap();else await entry.click();
  };
  const first=await ready(true);
  await readComic(first,0,'opening0');
  const start=await pos(first);
  assert.equal(start[0],'city');
  assert.equal(start[3],0);
  await choose(first,'bag');
  await page.locator('#inventorySection').waitFor({state:'visible'});
  await page.locator('#storyReturn').click();
  const returned=await ready(true);
  assert.equal(returned,first);
  assert.deepEqual(await pos(returned),start);
  await choose(returned,'worldView');
  const classic=await ready(false);
  assert.deepEqual(await pos(classic),start);
  await page.reload({waitUntil:'domcontentloaded'});
  await choose(await ready(false),'worldView');
  assert.deepEqual(await pos(await ready(true)),start);
  assert.deepEqual(await collection(page),[]);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});

test(engineName+' / 3D Building guide walks to training and returns to the same counter',{timeout:90000},async()=>{
 const [,options]=profiles.find(([,profile])=>profile.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context,'3d');
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const dialog=page.locator('#lostChartDialog.story-ready');
  await dialog.waitFor({state:'visible'});
  const f=page.frames().find(frame=>frame.url().includes('/chart/index.html'));
  await readComic(f,0,'opening0');
  const press=async target=>options.hasTouch?target.tap():target.click();
  await press(f.locator('#explore [data-do=menu]'));
  await press(f.locator('#fieldList [data-field=map]'));
  await press(f.locator('#fieldList [data-field=services]'));
  const panel=f.locator('#townPanel');
  assert.equal(await panel.locator('h2').innerText(),'Building guide');
  await press(panel.locator('button.request').filter({hasText:/^Training Centre/}));
  // Use the active route and real collisions. Advance its clock without placing
  // the player in a room, granting a starter or changing a quest.
  await f.evaluate(()=>{for(let i=0;i<140&&!chartHost.paused&&!modal;i++)moveFrame(180)});
  await page.locator('#trainingSection').waitFor({state:'visible'});
  const position=()=>f.evaluate(()=>[scene,player.x,player.y,progress.stage]);
  const before=await position();
  assert.equal(before[0],'arena');
  assert.equal(await f.evaluate(()=>distance(player,towns.counters().find(d=>d.services.includes('training')))),1);
  await press(page.locator('#storyReturn'));
  await dialog.waitFor({state:'visible'});
  assert.deepEqual(await position(),before);
  await press(f.locator('#fieldDetail'));
  await panel.waitFor({state:'visible'});
  assert.equal(await panel.locator('h2').innerText(),'Building guide');
  const market=panel.getByRole('button',{name:/^Market/});
  assert.equal(await market.count(),1);
  assert.match(await market.innerText(),/HC and ST/);
  await press(market);
  await f.evaluate(()=>{for(let i=0;i<180&&!chartHost.paused&&!modal;i++)moveFrame(180)});
  await page.locator('#marketplaceSection').waitFor({state:'visible'});
  const shop=await position();
  assert.equal(shop[0],'shop');
  assert.deepEqual(await f.evaluate(()=>towns.counters().map(d=>d.services)),[['market'],['outfit']]);
  assert.equal(await f.evaluate(()=>distance(player,towns.counters()[0])),1);
  await press(page.locator('#storyReturn'));
  await dialog.waitFor({state:'visible'});
  assert.deepEqual(await position(),shop);
  assert.deepEqual(await collection(page),[]);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});

test(engineName+' / 3D Battles opens Arena and Endgame, keeps the checkpoint and returns from Regions to Challenges',{timeout:90000},async()=>{
 const [,options]=profiles.find(([,profile])=>profile.viewport.width===320)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context,'3d');
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  const dialog=page.locator('#lostChartDialog.story-ready');
  await dialog.waitFor({state:'visible'});
  const world=page.frames().find(frame=>frame.url().includes('/chart/index.html'));
  await readComic(world,0,'opening0');
  const press=target=>options.hasTouch?target.tap():target.click();
  const menu=()=>press(world.locator('#explore [data-do=menu]'));
  const field=key=>press(world.locator('#fieldList [data-field="'+key+'"]'));
  const position=()=>world.evaluate(()=>[scene,player.x,player.y,progress.stage]);
  const checkpoint=()=>page.evaluate(()=>localStorage.getItem('scanbornLostChartV1'));
  const start=await position();
  await menu();
  await press(world.locator('#seekerMenu [data-field=save]'));
  const saved=await checkpoint();
  assert.equal(JSON.parse(saved).bookmark.scene,start[0]);
  async function returnToWorld(){
   await press(page.locator('#storyReturn'));
   await dialog.waitFor({state:'visible'});
   assert.deepEqual(await position(),start);
   assert.equal(await checkpoint(),saved);
  }
  const tab=id=>page.locator('#battleHub'+id+'Tab');
  async function checkTab(active){
   await page.locator('#battleModePicker').waitFor({state:'visible'});
   for(const [id,name] of Object.entries({Solo:'Arena',Special:'Challenges',Endgame:'Endgame',Competitive:'Online'})){
    const button=tab(id);
    assert.ok(await button.isVisible(),name);
    assert.equal((await button.innerText()).trim().toLowerCase(),name.toLowerCase());
    assert.equal(await button.getAttribute('aria-pressed'),String(active===id),name);
   }
   await noOverflow(page,active);
  }
  await field('battles');
  await field('arena');
  await checkTab('Solo');
  assert.ok(await page.locator('#arenaModeButton').isVisible());
  assert.ok(await page.locator('#rivalModeButton').isVisible());
  await press(tab('Competitive'));
  await checkTab('Competitive');
  assert.ok(await page.locator('#liveSeekerArenaButton').isVisible());
  await returnToWorld();

  // A direct Endgame visit must override the previously selected Online tab.
  await menu();
  await field('battles');
  await field('endgame');
  await checkTab('Endgame');
  for(const id of ['battleChampionshipButton','battleTowerButton']){
   const card=page.locator('#'+id);
   assert.ok(await card.isVisible()&&await card.isDisabled(),id);
  }
  await press(page.locator('#endgameRegionsButton'));
  await page.locator('#battleRegionPicker').waitFor({state:'visible'});
  await press(page.locator('#battleSetupBack'));
  await checkTab('Special');
  assert.ok(await page.locator('#regionModeButton').isVisible());
  assert.ok(await page.locator('#signalTrialsButton').isVisible());
  await returnToWorld();
  assert.deepEqual(await collection(page),[]);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});

test(engineName+' / 3D final relay, Cindercub rescue and read-only chapter replays',{timeout:120000},async()=>{
 const [,options]=profiles.find(([,p])=>p.viewport.width===390)||profiles[0];
 const context=await browser.newContext({...options,reducedMotion:'reduce'});
 try{
  await isolate(context,'3d');
  await context.addInitScript(()=>{
   if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
   localStorage.setItem('monsterCollection',JSON.stringify([{barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:7,xp:10,attack:23,defence:19}]));
   localStorage.setItem('scanbornLostChartV1',JSON.stringify({stage:2,area:'city',lead:'Tideclaw',lit:[0,1],harbour:{won:[0],boards:{}}}));
  });
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
  await page.locator('#lostChartDialog.story-ready').waitFor({state:'visible'});
  const frame=page.frames().find(f=>f.url().includes('/chart/index.html'));
  assert.equal(await frame.evaluate(()=>chartHost.world3D),true);
  const team=await collection(page);
  await frame.evaluate(installHarbourSolver);
  await frame.evaluate(async()=>{
   go(2);
   for(let i=0;i<400&&(step||route.length||arrive);i++)moveFrame(160);
   if(modal?.type!=='scan'||modal.index!==2)throw Error('Missing final relay');
   settleScan(2);
   await solveHarbour(1)
  });
  await readComic(frame,4,'4.0');
  const fight=frame.getByRole('button',{name:'Battle Cindercub',exact:true});
  await fight.waitFor({state:'visible',timeout:45000});
  assert.ok(await frame.evaluate(()=>distance(player,objectFor('escapee'))<=2));
  assert.deepEqual(await frame.evaluate(()=>[progress.stage,progress.harbour.won,quay.burning()]),[3,[0,1],true]);
  // Like the Classic harbour case, exercise both outcomes with an isolated
  // encounter callback. Intro and result panels must never start a second fight.
  await frame.evaluate(()=>{
   window.quayFights=[];
   storyEncounter=(id,done)=>{window.quayFights.push(id);done(window.quayFights.length===2)}
  });
  for(const win of [false,true]){
   if(win)await frame.evaluate(()=>go('escapee'));
   await fight.click();
   await readComic(frame,4,'4.2',async()=>{
    assert.equal(await frame.evaluate(()=>window.quayFights.length),win?1:0);
   });
   if(win)await readComic(frame,4,'4.9');
   await frame.waitForFunction(n=>window.quayFights.length===n,win?2:1);
   assert.deepEqual(await frame.evaluate(()=>[quay.burning(),!!objectFor('escapee')]),[!win,!win]);
  }
  await frame.waitForFunction(()=>modal?.action==='Visit the museum');
  await frame.evaluate(()=>advance());
  await frame.waitForFunction(()=>scene==='museum');
  assert.deepEqual(await frame.evaluate(()=>window.quayFights),['escape:0','escape:0']);
  assert.deepEqual(await collection(page),team);
  const checkpoint=()=>page.evaluate(()=>localStorage.getItem('scanbornLostChartV1'));
  const journal=key=>frame.locator('#fieldList [data-field="'+key+'"]');
  await frame.locator('#world').press('Escape');
  await journal('journal').click();
  await journal('comics').click();
  const saved=await checkpoint();
  assert.deepEqual(JSON.parse(saved).field.cleared,[0]);
  for(let i=0;i<5;i++){
   await journal('scene'+i).click();
   await readComic(frame,i);
   await journal('scene'+i).waitFor({state:'visible'});
  }
  assert.equal(await checkpoint(),saved);
  assert.deepEqual(await collection(page),team);
  assert.deepEqual(await frame.evaluate(()=>[scene,window.quayFights.length]),['museum',2]);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});

test(engineName+' / 3D Sunwake handoff and final issue replay keep saves and rewards separate',{timeout:120000},async()=>{
 const [,options]=profiles.find(([name])=>/portrait/.test(name))||profiles[0];
 const pier={stage:4,area:'city',lead:'Tideclaw',field:{cleared:[0]},roads:{active:0},comics:{next:0,choices:{}}};
 // This completed save predates the comics. Keep its original journey home.
 const home=emberdeepCheckpoint('map');
 home.kiln={arrived:true,met:true,cooled:['west','east'],rung:true,won:true,done:true,call:'home'};
 home.roads.won.push(13,14);home.roads.petal={step:10};home.roads.dawn={step:10};
 home.origin={arrived:true,met:true,letters:5,letterVersion:1,lit:['west','east','north'],
  bridge:true,won:true,knocks:3,answer:true,done:true};
 home.field.cleared.push(14,15);home.area='city';delete home.bookmark;
 home.finale={arrived:true,met:true,seals:['reef','crater','hollow'],knockVersion:1,echoes:5,
  open:true,won:true,choice:'sea',done:true};
 for(const checkpoint of [pier,home]){
  const context=await browser.newContext({...options,reducedMotion:'reduce'});
  try{
   await isolate(context,'3d');
   await context.addInitScript(save=>{
    if(window!==window.top||localStorage.getItem('scanbornLostChartV1'))return;
    const lead={barcode:'FIRST-HUNT',name:'Tideclaw',familyId:'water',rarity:'Common',level:67,xp:10,attack:23,defence:19};
    localStorage.setItem('monsterCollection',JSON.stringify([lead]));
    localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[lead.barcode],hp:[[lead.barcode,5]]}));
    localStorage.setItem('scanbornLostChartV1',JSON.stringify(save));
   },checkpoint);
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(origin+'/index.html?guest=1',{waitUntil:'domcontentloaded'});
   await page.locator('#lostChartDialog.story-ready').waitFor({state:'visible'});
   const frame=page.frames().find(f=>f.url().includes('/chart/index.html'));
   assert.equal(await frame.evaluate(()=>chartHost.world3D),true);
   const resources=()=>page.evaluate(()=>['monsterCollection','scanbornStoryPartyV1','monsterInventory',
    'scanbornKrakenorRedeemedV1'].map(key=>localStorage.getItem(key)));
   const before=await resources();
   if(checkpoint===pier){
    await readComic(frame,5,'5.0');
    await frame.waitForFunction(()=>!window.FirstSignal.active&&progress.comics.next>0);
    assert.deepEqual(await frame.evaluate(()=>[scene,progress.stage,progress.roads.active,progress.roads.won,progress.sailed]),
     ['trail',4,0,[],false]);
    assert.ok(await frame.evaluate(()=>JSON.parse(chartHost.read()).comics.next>0));
   }else{
    const ending=()=>frame.evaluate(()=>[scene,progress.finale.done,progress.finale.choice]);
    assert.deepEqual(await ending(),['city',true,'sea']);
    const journal=key=>frame.locator('#fieldList [data-field="'+key+'"]');
    await frame.locator('#world').press('Escape');
    await journal('journal').click();
    await journal('comics').click();
    await journal('issue16').click();
    const saved=await frame.evaluate(()=>chartHost.read());
    await journal('scene77').click();
    await readComic(frame,77,'77.0');
    await journal('scene74').click();
    await readComic(frame,74,'74.0',async host=>{
     for(let i=0;i<11;i++)await host.locator('#next').click();
     await host.locator('#actions [data-choice="ride"][data-value="1"]').click();
     await frame.locator('#scanborn-comic[data-panel="74.14"]').waitFor({state:'visible'});
    });
    await journal('scene77').waitFor({state:'visible'});
    assert.deepEqual(await ending(),['city',true,'sea']);
    assert.equal(await frame.evaluate(()=>chartHost.read()),saved);
   }
   assert.deepEqual(await resources(),before);
   assert.deepEqual(errors,[]);
  }finally{await context.close()}
 }
});
