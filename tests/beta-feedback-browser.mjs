import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium:playwright}=require('playwright');
const chromium=require('@sparticuz/chromium').default;
const files={'/beta-feedback.html':'text/html','/beta.css':'text/css','/beta-report.js':'text/javascript'};
test('feedback stays local, accessible and readable at phone widths',async()=>{
 const server=createServer(async(req,res)=>{
   const path=new URL(req.url,'http://localhost').pathname;
   if(!files[path]){res.writeHead(404);res.end();return;}
   try{res.writeHead(200,{'Content-Type':files[path]});res.end(await readFile(new URL('..'+path,import.meta.url)));}catch{res.end();}
 });
 let browser;
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const origin='http://127.0.0.1:'+server.address().port;
  const local=process.env.SCANBORN_CHROMIUM_EXECUTABLE;
  browser=await playwright.launch(local?{headless:true,executablePath:local,args:['--no-sandbox']}:{headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
  for(const width of [320,390,430]){
   const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true});
   try{
    const outside=[];await context.route('**/*',route=>{if(route.request().url().startsWith(origin+'/'))return route.continue();outside.push(route.request().url());return route.abort();});
    const page=await context.newPage(),errors=[],requests=[];
    page.on('pageerror',error=>errors.push(error.message));page.on('request',request=>requests.push(request.url()));
    await page.goto(origin+'/beta-feedback.html?build=20261220-release2',{waitUntil:'networkidle'});
    assert.equal(await page.locator('#gameBuild').inputValue(),'20261220-release2');
    const afterLoad=requests.length;
    await page.locator('#description').fill('Synthetic battle control issue');
    await page.locator('#severity').selectOption('Major problem');
    await page.locator('#frequency').selectOption('Sometimes');
    await page.locator('#steps').fill('Open Battle, choose a move.');
    await page.getByRole('button',{name:'Build report'}).click();
    assert.equal(await page.locator('#reportResult').isVisible(),false,'no preview without consent');
    await page.locator('#safeToShare').check();
    await page.getByRole('button',{name:'Build report'}).click();
    assert.equal(await page.locator('#reportResult').isVisible(),true);
    const text=await page.locator('#reportText').inputValue();
    for(const line of ['Game build: 20261220-release2','Impact: Major problem','Frequency: Sometimes','Open Battle, choose a move.'])assert.ok(text.includes(line),line);
    assert.doesNotMatch(text,/Optional device summary/);
    const size=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:innerWidth,buttons:[...document.querySelectorAll('#reportResult .actions button,#reportResult .actions a,.report-form button')].map(e=>e.getBoundingClientRect().height)}));
    assert.ok(size.width<=size.viewport+1,`horizontal overflow at ${width}: ${size.width}`);
    assert.ok(size.buttons.every(h=>h>=44),`touch targets too small at ${width}: ${size.buttons}`);
    assert.deepEqual(await page.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0]);
    assert.equal(requests.length,afterLoad,'building a report must make no network requests');
    assert.deepEqual(outside,[]);assert.deepEqual(errors,[]);
    await page.locator('#description').fill('Edited synthetic issue');
    assert.equal(await page.locator('#reportResult').isVisible(),false,'editing invalidates preview');
   }finally{await context.close();}
  }
 }finally{await browser?.close();await new Promise(r=>server.close(r));}
});
