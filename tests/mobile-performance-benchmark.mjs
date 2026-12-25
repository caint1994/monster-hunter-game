import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium:playwright}=require('playwright');
const chromium=require('@sparticuz/chromium').default;
// Synthetic comparison only: local fixtures, 390×844 viewport, 3× DPR and 4× CPU throttle.
// Pass another checked-out game directory to compare an older release.
const args=process.argv.slice(2);
const slowNetwork=args.includes('--slow-network');
const root=resolve(args.find(a=>!a.startsWith('--'))||fileURLToPath(new URL('../',import.meta.url)));
const server=createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 const path=pathname==='/'?'index.html':pathname.slice(1);
 if(path.includes('..')){res.writeHead(400);res.end();return;}
 try{
  const bytes=await readFile(resolve(root,path));
  const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.webp':'image/webp','.png':'image/png'}[extname(path)]||'application/octet-stream';
  res.writeHead(200,{'Content-Type':mime});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port,browser=await playwright.launch({headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
const rows=[];
try{
 for(let run=0;run<3;run++){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  await context.route('**/*',route=>{
   if(route.request().url().startsWith(origin+'/'))return route.continue();
   if(route.request().url().includes('html5-qrcode@'))return route.fulfill({contentType:'text/javascript',body:'window.Html5QrcodeSupportedFormats={EAN_13:0};window.Html5Qrcode=class{};'});
   return route.abort();
  });
  await context.addInitScript(()=>{
   const species=[['fire','Emberfang'],['water','Tideclaw'],['electric','Voltrix']];
   localStorage.setItem('monsterCollection',JSON.stringify(Array.from({length:300},(_,i)=>{
    const body='98'+String(i).padStart(10,'0'),check=(10-[...body].reduce((sum,d,j)=>sum+Number(d)*(j%2?3:1),0)%10)%10;
    const [familyId,name]=species[i%3];return {barcode:body+check,familyId,name,nickname:'Fixture-'+String(i).padStart(3,'0'),level:i%100+1,xp:4,attack:26,defence:18,rarity:i%7===0?'Legendary':'Common'};
   })));
   localStorage.setItem('monsterBestiary','["Emberfang","Tideclaw"]');
   localStorage.setItem('monsterDiscoveryExpansion',JSON.stringify({claims:{},equipped:{},eggs:{},skins:{},profile:{name:'Test Seeker',favourite:''}}));
   localStorage.setItem('scanbornBeginnerTipsHidden','yes');
   const set=Storage.prototype.setItem;
   window.collectionWrites=0;Storage.prototype.setItem=function(k,v){if(k==='monsterCollection')window.collectionWrites++;return set.call(this,k,v);};
  });
  const page=await context.newPage(),requests=[],errors=[];
  page.on('request',r=>requests.push(r.url()));
  page.on('pageerror',e=>errors.push(e.message));
  const cdp=await context.newCDPSession(page);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  if(slowNetwork){await cdp.send('Network.enable');await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:100,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'});}
  await page.goto(origin+'/?guest=1&dashboard=1',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>typeof window.showSection==='function'&&document.querySelector('#homeSection').style.display==='block'&&document.querySelector('#homeHunterIdentity canvas'),null,{timeout:90000});
  const boot=await page.evaluate(()=>Math.round(performance.now()));
  const initialSDK=requests.filter(x=>x.includes('html5-qrcode@')).length;
  const metrics=await page.evaluate(()=>{
   const t0=performance.now();showSection('collectionSection');const opening=performance.now()-t0;
   const before=[...document.querySelectorAll('#collectionList .monster-card')],select=document.querySelector('#collectionSort');
   window.collectionWrites=0;
   const t1=performance.now();select.value='level';select.dispatchEvent(new Event('change'));const sort=performance.now()-t1;
   const after=[...document.querySelectorAll('#collectionList .monster-card')];
   const s=new Set(before);const reused=after.filter(c=>s.has(c)).length;
   return {opening:Math.round(opening),sort:Math.round(sort),reused,total:after.length,sortWrites:window.collectionWrites};
  });
  rows.push({run,boot,initialSDK,...metrics,errors});
  await context.close();
 }
 console.log(JSON.stringify({root,profile:{viewport:"390×844",deviceScaleFactor:3,cpuThrottle:4,slowNetwork},rows},null,2));
}finally{await browser.close();await new Promise(r=>server.close(r));}
