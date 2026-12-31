import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname} from 'node:path';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium:pw}=require('playwright');
const chromium=require('@sparticuz/chromium').default;
const root=new URL('../',import.meta.url);
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const readCollection=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('monsterCollection')||'[]'));
const readMissions=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('monsterHunterMissions')||'{}'));

test('new guest starter, camera back, persisted collection and real tutorial battle on a mobile viewport',{timeout:180000},async()=>{
 const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(!/^\/[a-zA-Z0-9_./-]+$/.test(path)||path.includes('..')||!types[extname(path)]){res.writeHead(404);res.end();return;}
  try{const data=await readFile(new URL(path.slice(1),root));res.writeHead(200,{'Content-Type':types[extname(path)]});res.end(data);}catch{res.writeHead(404);res.end();}
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
  browser=await pw.launch({headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
  const requests=[];
  await context.route('**/rest/v1/rpc/scanborn_first_hunt_v2',route=>{
   const body=route.request().postDataJSON();
   assert.deepEqual(Object.keys(body),['p_request']);
   requests.push(body.p_request);
   if(requests.length===1)return route.abort();
   return route.fulfill({json:{starterId:'54563eef-855e-4f4e-bc77-a187fa078f9d',familyId:'orcaldera',name:'Orcaldera',radiant:true,token:'86ab8bda-53ab-4023-9a68-284e415989d4'}});
  });
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Fixed random stream for reproducible guest-only smoke testing.
  await page.addInitScript(()=>{let seed=123456;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);});
  await page.goto(origin+'/index.html?guest=1&dashboard=1');
  await page.locator('#firstHuntSection').waitFor({state:'visible'});
  assert.equal(await page.locator('#mainGameNav').isVisible(),false);
  assert.equal((await readCollection(page)).length,0);
  await page.locator('#firstHuntCamera').click();
  await page.locator('#firstHuntCameraGuide').waitFor({state:'visible'});
  await page.locator('#firstHuntBack').click();
  await page.locator('#scanFirstHunt').waitFor({state:'visible'});
  await page.locator('#scanFirstHunt').click();
  await page.waitForFunction(()=>document.querySelector('#firstHuntStatus').textContent.includes('retry the same draw'));
  assert.deepEqual(await readCollection(page),[]);
  await page.reload();
  await page.locator('#scanFirstHunt').click();
  await page.locator('#scannerRevealDialog').waitFor({state:'visible'});
  assert.equal(requests.length,2);assert.equal(requests[0],requests[1]);
  const starter=await readCollection(page);
  assert.equal(starter.length,1);assert.equal(starter[0].barcode,'FIRST-HUNT-54563eef-855e-4f4e-bc77-a187fa078f9d');assert.equal(starter[0].rarity,'Common');
  assert.equal(starter[0].name,'Orcaldera');assert.equal(starter[0].radiant,true);assert.equal(starter[0].level,1);
  assert.equal(starter[0].radiantToken,'86ab8bda-53ab-4023-9a68-284e415989d4');
  // Simulate a phone/browser refresh while the reveal is open. Reward already
  // exists and the player must be able to continue without collecting twice.
  await page.reload();
  await page.locator('#homeSection').waitFor({state:'visible'});
  const restored=await readCollection(page);
  assert.equal(restored.length,1);
  // The normal load migration initializes missing masteryWins to zero.
  const normalized=m=>({...m,masteryWins:m.masteryWins??0});
  assert.deepEqual(normalized(restored[0]),normalized(starter[0]));
  assert.equal(await page.locator('#firstHuntSection').isVisible(),false);
  assert.equal(await page.locator('#firstHuntBattle').isVisible(),true);
  assert.match(await page.locator('#newSeekerProgress').innerText(),/1 of 3/);
  await page.locator('#battleFirstHunt').click();
  await page.locator('#battleArena').waitFor({state:'visible'});
  assert.equal(await page.locator('#firstBattleTip').isVisible(),true);
  assert.equal(await page.locator('#specialButton').isVisible(),false);
  // Exercise actual turn controls (no server data, no game-state writes).
  for(let turn=0;turn<25;turn++){
   await page.waitForFunction(()=>!document.getElementById('attackButton').disabled||getComputedStyle(document.getElementById('battleResult')).display!=='none',{},{timeout:20000});
   if(await page.locator('#battleResult').isVisible())break;
   await page.locator('#attackButton').click();
   // Allow the normal turn and animation timing rather than bypassing it.
   await page.waitForTimeout(300);
  }
  await page.locator('#battleResult').waitFor({state:'visible',timeout:20000});
  const result=await page.locator('#battleResultTitle').innerText();
  assert.match(result,/VICTORY|BATTLE LOST/);
  const after=await readCollection(page);assert.equal(after.length,1);
  const missions=await readMissions(page);
  console.log('Tutorial completed:',result,'lifetime wins:',missions.lifetimeWins||0);
  await page.evaluate(()=>window.showSection('homeSection'));
  // A winning player still needs the first retail scan.
  if(/VICTORY/.test(result)){
   assert.equal(missions.lifetimeWins,1);
   assert.equal(await page.locator('#newSeekerGuide').isVisible(),true,'first retail scan is still incomplete; guide should remain visible');
   assert.match(await page.locator('#newSeekerProgress').innerText(),/2 of 3/);
  }else{
   assert.equal(await page.locator('#firstHuntBattle').isVisible(),true,'lost tutorial must be retryable');
  }
  assert.deepEqual(errors,[]);
  await context.close();
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
});
