import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium}=require('playwright');
const chrome=require('@sparticuz/chromium').default;
const root=new URL('../',import.meta.url);
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg'};
const server=createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(!/^\/[a-zA-Z0-9_./-]+$/.test(pathname)||pathname.includes('..')||!types[extname(pathname)]){res.writeHead(404);return res.end();}
 try{const data=await readFile(new URL(pathname.slice(1),root));res.writeHead(200,{'Content-Type':types[extname(pathname)]});res.end(data);}catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({headless:true,executablePath:await chrome.executablePath(),args:chrome.args});
try{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 await c.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 await c.addInitScript(()=>localStorage.setItem('monsterBestiary',JSON.stringify(['Tideclaw','Riptalon','Luminox','Voltrix','Abyssalord'])));
 const p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(origin+'/index.html?guest=1&dashboard=1');
 await p.waitForFunction(()=>typeof window.showSection==='function');
 await p.evaluate(()=>{
  window.__dexCries=[];
  window.ScanbornCries={...window.ScanbornCries,
   dex:monster=>window.__dexCries.push([monster.name,monster.radiant===true]),
   stop:source=>{if(source==='dex')window.__dexCries.push('closed');}
  };
  window.showSection('bestiarySection');
 });
 const cries=()=>p.evaluate(()=>window.__dexCries);
 await p.locator('#bestiaryList .dex-card').first().waitFor();
 assert.equal(await p.locator('#bestiaryCount').innerText(),'5 / 72 discovered');
 assert.equal(await p.locator('.dex-type-section').count(),15);
 assert.equal(await p.locator('button[aria-label="Open Riptalon journal"]').count(),2);
 const snapshot=()=>p.evaluate(()=>Object.fromEntries(['monsterBestiary','monsterCollection','monsterInventory','monsterRewardBarcodes','monsterDiscoveryExpansion'].map(k=>[k,localStorage.getItem(k)])));
 const before=await snapshot();
 for(const [type,count] of [['insect',5],['warrior',6]]){
  await p.locator('#bestiaryType').selectOption(type);
  assert.equal(await p.locator('.dex-type-section').count(),1);
  assert.equal(await p.locator('.dex-card.locked').count(),count);
  assert.doesNotMatch(await p.locator('#bestiaryList').innerText(),/Gearmantis|Prismwing|Knockturn|Spartant|Wickid|Ginkata|Maplance|Galemur|Tundrum|Solotl|Brontide|Spirlock|Skirmusk|Orcaldera|Pangavolt|Aureign/);
 }
 await p.locator('#bestiaryType').selectOption('water');
 assert.equal(await p.locator('.dex-type-section').count(),1);
 await p.locator('#bestiaryFilter').selectOption('discovered');
 assert.equal(await p.locator('.dex-card').count(),3);
 await p.locator('#bestiarySearch').fill('Riptalon');
 assert.equal(await p.locator('.dex-card').count(),1);
 assert.deepEqual(await cries(),[],'filtering and rendering do not play cries');
 await p.locator('.dex-card').click();
 const journal=p.locator('.dex-journal');
 await journal.waitFor();
 assert.match(await journal.innerText(),/Base stats/);
 assert.match(await journal.innerText(),/Possible passives/);
 assert.match(await journal.innerText(),/Signature Surge/);
 assert.deepEqual(await cries(),[['Riptalon',false]]);
 const replay=journal.getByRole('button',{name:'Play Riptalon cry'});
 await replay.tap();
 await replay.press('Enter');
 assert.deepEqual(await cries(),Array(3).fill(['Riptalon',false]),'journal portrait replays the displayed cry once per tap or key press');
 await journal.locator('button').click();
 await journal.waitFor({state:'detached'});
 assert.equal(await journal.count(),0);
 await p.locator('#bestiarySearch').fill('not-a-monster');
 assert.match(await p.locator('#bestiaryList').innerText(),/No monsters match/);
 await p.locator('#bestiaryList button').click();
 assert.equal(await p.locator('.dex-type-section').count(),15);
 await p.locator('#bestiaryType').selectOption('shadow');
 assert.equal(await p.locator('.dex-type-section').count(),1);
 assert.equal(await p.locator('button[aria-label="Open Abyssalord journal"]').count(),1);
 await p.locator('#bestiaryFilter').selectOption('missing');
 assert.equal(await p.locator('.dex-card.discovered').count(),0);
 await p.locator('#bestiaryType').selectOption('all');
 await p.locator('.dex-card.locked').first().tap();
 assert.deepEqual(await cries(),[...Array(3).fill(['Riptalon',false]),'closed'],'locked cards keep their species silent');
 await p.locator('#bestiaryFilter').selectOption('all');
 await p.locator('#bestiarySort').selectOption('name');
 for(const width of [320,390,430]){
  await p.setViewportSize({width,height:844});
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'no horizontal overflow at '+width);
 }
 assert.deepEqual(await snapshot(),before,'BornDex browsing must not mutate player data');
 assert.deepEqual(errors,[]);
 await c.close();
 console.log('PASS BornDex mobile browsing, dual typing, legacy discovery, journal, filters and read-only player saves');
}finally{await browser.close();await new Promise(r=>server.close(r));}
