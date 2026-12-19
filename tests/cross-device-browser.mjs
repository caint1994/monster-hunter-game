import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname} from 'node:path';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const pw=process.env.SCANBORN_LOCAL_PLAYWRIGHT?await import(process.env.SCANBORN_LOCAL_PLAYWRIGHT):require('playwright');
const engine=process.env.PLAYWRIGHT_BROWSER||'chromium';
const profiles=[['Compact iPhone',320,568,true],['iPhone',390,844,true],['Android compact',360,800,true],['Android large',412,915,true],['Tablet',768,1024,true],['Landscape',844,390,true],['Desktop',1280,800,false]];
const root=new URL('../',import.meta.url);
const types={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg','.mp3':'audio/mpeg','.ogg':'audio/ogg','.json':'application/json'};
const collection=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('monsterCollection')||'[]'));
const identity=items=>items.map(({barcode,level,xp,rarity})=>({barcode,level,xp,rarity}));
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://localhost').pathname;
 if(!/^\/[a-zA-Z0-9_./-]+$/.test(path)||path.includes('..')||!types[extname(path)]){res.writeHead(404);res.end();return;}
 try{const data=await readFile(new URL(path.slice(1),root));res.writeHead(200,{'Content-Type':types[extname(path)]});res.end(data);}catch{res.writeHead(404);res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await pw[engine].launch({headless:true,...(process.env.SCANBORN_BROWSER_PATH?{executablePath:process.env.SCANBORN_BROWSER_PATH}:{}),...(engine==='chromium'?{args:['--no-sandbox']}: {})});
try {
 await test(engine+' cross-device guest smoke', {timeout:180000},async t=>{
  for (const [name,width,height,touch] of profiles) await t.test(name+' '+width+'x'+height,{timeout:25000}, async()=>{
   const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:touch?2:1,hasTouch:touch,...(engine==='firefox'?{}:{isMobile:touch})});
   try{
    await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    const page=await context.newPage(); page.setDefaultTimeout(4500);
    const errors=[],issues=[]; page.on('pageerror',e=>errors.push(e.message));
    await page.addInitScript(()=>{
     let seed=123456;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
     window.__cameraStarts=0;window.__cameraStops=0;window.__denyCamera=false;
     window.Html5QrcodeSupportedFormats={EAN_13:0,EAN_8:1,UPC_A:2,UPC_E:3};
     window.Html5Qrcode=class {
      async start(camera,config,callback){if(window.__denyCamera)throw new DOMException('Permission denied','NotAllowedError');window.__cameraStarts++;window.__scan=callback;}
      async stop(){window.__cameraStops++;} clear(){} getState(){return 1;}
     };
    });
    const layout=async section=>{
     await page.locator('#'+section).waitFor({state:'visible'});
     const size=await page.evaluate(()=>({viewport:innerWidth,expected:document.documentElement.clientWidth,document:document.documentElement.scrollWidth}));
     if(size.document>size.expected+2||size.expected>width+2)issues.push(section+' horizontal overflow '+JSON.stringify(size));
    };
    const go=async section=>{await page.evaluate(id=>window.showSection(id),section);await layout(section);};
    await page.goto(origin+'/index.html?guest=1');
    await layout('firstHuntSection');
    await page.locator('#firstHuntCamera').click();await page.locator('#firstHuntCameraGuide').waitFor({state:'visible'});
    await page.locator('#firstHuntBack').click();
    await page.locator('#scanFirstHunt').click();await page.locator('#scannerRevealDialog').waitFor({state:'visible'});
    const starter=await collection(page);assert.equal(starter.length,1);assert.equal(starter[0].barcode,'FIRST-HUNT');
    await page.reload();await layout('homeSection');assert.deepEqual(identity(await collection(page)),identity(starter));
    for(const section of ['collectionSection','inventorySection','battleSection','settingsSection','scannerSection'])await go(section);
    await page.evaluate(()=>window.__denyCamera=true);await page.locator('#startButton').click();
    await page.waitForFunction(()=>/denied/i.test(document.querySelector('#status').textContent));
    assert.equal(await page.locator('#scannerPhotoButton').isVisible(),true);
    await page.evaluate(()=>window.__denyCamera=false);await page.locator('#startButton').click();
    await page.waitForFunction(()=>window.__cameraStarts===1&&/Fit the whole/.test(document.querySelector('#status').textContent));
    await page.setViewportSize({width:height,height:width});await page.waitForTimeout(100);
    await page.setViewportSize({width,height});
    await go('homeSection');await page.waitForFunction(()=>window.__cameraStops>=1);
    await page.evaluate(()=>window.__scan?.('9900000000141'));await page.waitForTimeout(300);
    assert.deepEqual(identity(await collection(page)),identity(starter),'late camera callback must not change saved starter');
    await page.locator('#battleFirstHunt').click();await page.locator('#battleArena').waitFor({state:'visible'});
    for(const id of ['attackButton','defendButton']){
     const b=page.locator('#'+id);if(!(await b.isVisible()))issues.push(id+' hidden');
     else {const box=await b.boundingBox();if(box.x<0||box.x+box.width>width+2||box.y<0||box.y+box.height>height+2)issues.push(id+' not fully in initial viewport '+JSON.stringify(box));}
    }
    if(width>=651){
     const layoutBoxes=await page.evaluate(()=>{
      const bounds=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom};};
      const fighters=[...document.querySelectorAll('#battleArena .battle-stage-3d .battle-monster')].map(bounds);
      const controls=[...document.querySelectorAll('#battleArena #battleControls button')].filter(e=>!e.hidden&&e.getClientRects().length>0).map(e=>({id:e.id,box:bounds(e)}));
      return {fighters,controls};
     });
     const within=b=>b.left>=-2&&b.top>=-2&&b.right<=width+2&&b.bottom<=height+2;
     const intersects=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2;
     assert.equal(layoutBoxes.fighters.length,2);
     for(const [i,box] of layoutBoxes.fighters.entries())if(!within(box))issues.push('fighter '+i+' not fully visible '+JSON.stringify(box));
     for(const {id,box} of layoutBoxes.controls){
      if(!within(box))issues.push(id+' wide control not visible '+JSON.stringify(box));
      if(layoutBoxes.fighters.some(f=>intersects(f,box)))issues.push(id+' overlaps a fighter');
     }
    }
    await page.locator('#attackButton').click();
    await page.reload();await page.locator('#homeSection').waitFor({state:'visible'});
    assert.equal((await collection(page)).length,1);
    assert.equal((await collection(page))[0].barcode,'FIRST-HUNT');
    // Account failure path with the auth provider deliberately blocked.
    await page.goto(origin+'/account.html');
    await page.locator('#retryConnection').waitFor({state:'visible'});
    assert.match(await page.locator('#accountStatus').innerText(),/saved sign-in and progress/);
    assert.deepEqual(identity(await collection(page)),identity(starter),'account service outage must not remove guest save');
    const accountSize=await page.evaluate(()=>({window:document.documentElement.clientWidth,document:document.documentElement.scrollWidth}));
    if(accountSize.document>accountSize.window+2)issues.push('account horizontal overflow '+JSON.stringify(accountSize));
    assert.deepEqual(errors,[],'no uncaught browser errors');
    assert.deepEqual(issues,[],'responsive layout findings');
   }finally{await context.close();}
  });
 });
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
