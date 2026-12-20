import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium}=require('playwright');
const chromiumPackage=require('@sparticuz/chromium').default;
const root=new URL('../',import.meta.url);
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://localhost').pathname;
 if(!/^\/[a-zA-Z0-9_./-]+$/.test(p)||p.includes('..')||!types[extname(p)]){res.writeHead(404);res.end();return;}
 try{const data=await readFile(new URL(p.slice(1),root));
 res.writeHead(200,{'Content-Type':types[extname(p)]});res.end(data);}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:await chromiumPackage.executablePath(),args:chromiumPackage.args});
const errors=[];
const newContext=async()=>{
 const c=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,acceptDownloads:true});
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await c.addInitScript(()=>{
  let seed=123456;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const values=[3,1,16,4,5]; const original=crypto.getRandomValues.bind(crypto);
  crypto.getRandomValues=function(a){if(a instanceof Uint32Array&&a.length===1&&values.length){a[0]=values.shift();return a;}return original(a);};
  window.Html5QrcodeSupportedFormats={EAN_13:0,EAN_8:1,UPC_A:2,UPC_E:3};
  window.Html5Qrcode=class{async start(a,b,callback){window.__scan=callback;}async stop(){window.__stopped=(window.__stopped||0)+1;} clear(){} getState(){return 1;}};
 });
 return c;
};
const get=async(p,k,f)=>p.evaluate(([k,f])=>JSON.parse(localStorage.getItem(k)||JSON.stringify(f)),[k,f]);
// The save loader supplies an optional zero mastery counter for older/newly generated monsters.
// Normalize only this absent default; every earned value and all other properties still compare.
const normalizeCollection=items=>items.map(m=>({masteryWins:0,...m}));
const coll=async p=>normalizeCollection(await get(p,'monsterCollection',[]));
const mission=p=>get(p,'monsterHunterMissions',{});
const inventory=p=>get(p,'monsterInventory',{});
const ledger=p=>get(p,'monsterRewardBarcodes',[]);
const snapshot=async p=>({monsters:await coll(p),missions:await mission(p),items:await inventory(p),ledger:await ledger(p),daily:await get(p,'monsterHunterDailyScans',{})});
const nav=async(p,section)=>{await p.locator('#mainGameNav button[data-section="'+section+'"]').click();await p.locator('#'+section).waitFor({state:'visible'});};
const settings=async p=>{await nav(p,'moreSection'); await p.locator('#moreSection nav[aria-label="Popular game tools"] button').filter({hasText:'Settings'}).click();await p.locator('#settingsSection').waitFor({state:'visible'});};
const barcode=n=>{let b='990000'+String(n).padStart(6,'0');return b+(10-[...b].reduce((a,d,i)=>a+Number(d)*(i%2?3:1),0)%10)%10;};
try{
 const c=await newContext(),p=await c.newPage();p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
 await p.goto(origin+'/index.html?guest=1');
 await p.locator('#firstHuntSection').waitFor({state:'visible'});
 assert.equal((await coll(p)).length,0);
 await p.locator('#scanFirstHunt').click();
 await p.locator('#scannerRevealDialog').waitFor({state:'visible'});
 const starter=await coll(p);assert.equal(starter.length,1);assert.equal(starter[0].barcode,'FIRST-HUNT');
 await p.reload();await p.locator('#homeSection').waitFor({state:'visible'});assert.deepEqual(await coll(p),starter);
 console.log('PASS starter saved once before reveal acknowledgement and reload');
 await p.locator('#battleFirstHunt').click();await p.locator('#battleArena').waitFor({state:'visible'});
 for(let turn=0;turn<25;turn++){
  await p.waitForFunction(()=>!document.getElementById('attackButton').disabled||getComputedStyle(document.getElementById('battleResult')).display!=='none',null,{timeout:22000});
  if(await p.locator('#battleResult').isVisible())break;
  await p.locator('#attackButton').click();await p.waitForTimeout(400);
 }
 await p.locator('#battleResult').waitFor({state:'visible',timeout:25000});
 const result=await p.locator('#battleResultTitle').innerText();assert.match(result,/VICTORY/);
 const afterBattle=await coll(p);assert.equal((await mission(p)).lifetimeWins,1);assert.notDeepEqual(afterBattle,starter);
 await p.reload();await p.locator('#homeSection').waitFor({state:'visible'});assert.deepEqual(await coll(p),afterBattle);assert.equal((await mission(p)).lifetimeWins,1);
 console.log('PASS tutorial victory, EXP progression, no second win on refresh');
 await nav(p,'scannerSection');
 async function scan(code,repeated=false){
  await p.locator('#startButton').click();await p.waitForFunction(()=>/Fit the whole/.test(document.querySelector('#status').textContent));
  await p.evaluate(code=>window.__scan(code),code);
  if(repeated){await p.waitForFunction(()=>/Already scanned today/.test(document.querySelector('#status').textContent));}
  else{await p.locator('#scannerRevealDialog').waitFor({state:'visible'});await p.locator('#scannerRevealNext').click();await p.locator('#scannerRevealDialog').waitFor({state:'hidden'});}
 }
 await scan(barcode(101));assert.equal((await coll(p)).length,2);let a=await snapshot(p);
 await scan(barcode(101),true);assert.deepEqual(await snapshot(p),a);console.log('PASS scan adds monster once; duplicate leaves collection, inventory, missions, receipts, daily ledger unchanged');
 await scan(barcode(102));await scan(barcode(103));const end=await snapshot(p);assert.ok(end.missions.streakDay);assert.equal(end.daily.codes.length,3);assert.equal(end.monsters.length,2);assert.notDeepEqual(end.items,a.items);
 await p.reload();await p.locator('#homeSection').waitFor({state:'visible'});assert.deepEqual(await snapshot(p),end);
 console.log('PASS three synthetic camera-decoder inputs passed through real application settlement, item rewards and streak persisted');
 await settings(p);
 assert.match(await p.locator('#recoveryCloudStatus').innerText(),/Guest progress/);
 const downloadPromise=p.waitForEvent('download');await p.locator('#backupCollectionButton').click();const dl=await downloadPromise;assert.equal(dl.suggestedFilename(),'scanborn-backup.json');
 const bytes=await readFile(await dl.path());const backup=JSON.parse(bytes);assert.equal(backup.version,45);assert.deepEqual(normalizeCollection(JSON.parse(backup.data.monsterCollection)),end.monsters);
 console.log('PASS full version 45 backup downloads with current collection and progression');
 const c2=await newContext(),q=await c2.newPage();q.on('pageerror',e=>errors.push(e.message));await q.goto(origin+'/index.html?guest=1');
 await q.locator('#scanFirstHunt').click();await q.locator('#scannerRevealDialog').waitFor({state:'visible'});await q.reload();await q.locator('#homeSection').waitFor({state:'visible'});
 const untouched=await snapshot(q);await settings(q);
 const dialogs=[];q.on('dialog',async d=>{dialogs.push(d.message());await d.accept();});
 const malformed=structuredClone(backup);const bad=JSON.parse(malformed.data.monsterHunterMissions);bad.streakDay='2026-02-30';malformed.data.monsterHunterMissions=JSON.stringify(bad);
 await q.locator('#restoreCollectionInput').setInputFiles({name:'invalid-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(malformed))});
 for(let i=0;i<60&&!dialogs.length;i++)await q.waitForTimeout(100);
 assert.match(dialogs.join('\n'),/Invalid streak data/);assert.deepEqual(await snapshot(q),untouched);
 console.log('PASS malformed streak rejected without changing destination guest save');
 dialogs.length=0;
 await q.locator('#restoreCollectionInput').setInputFiles({name:'scanborn-backup.json',mimeType:'application/json',buffer:bytes});
 for(let i=0;i<60&&!dialogs.length;i++)await q.waitForTimeout(100);
 assert.match(dialogs.join('\n'),/Restore this backup/);await q.waitForFunction(()=>JSON.parse(localStorage.getItem('monsterCollection')||'[]').length===2,null,{timeout:15000});await q.locator('#homeSection').waitFor({state:'visible'});assert.match(dialogs.join('\n'),/Full game restored/);const restored=await snapshot(q);for(const k of ['monsters','missions','items','ledger'])assert.deepEqual(restored[k],end[k]);console.log('PASS approved recovery fix restores earned monsters, missions, inventory and reward ledger to separate guest profile');
 assert.deepEqual(await snapshot(p),end,'source save never changed during restore');
 await p.goto(origin+'/account.html');await p.locator('#retryConnection').waitFor({state:'visible'});assert.match(await p.locator('#accountStatus').innerText(),/saved sign-in and progress/);assert.deepEqual(await snapshot(p),end);
 console.log('PASS unavailable authentication service leaves original guest progress unchanged');
 assert.deepEqual(errors,[]);console.log('PASS no uncaught browser exceptions');
 await c2.close();await c.close();
}finally{await browser.close();await new Promise(r=>server.close(r));}
