import test, {before, after} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium:playwright}=require('playwright');
const chromium=require('@sparticuz/chromium').default;
const root=new URL('../',import.meta.url);
let origin,browser,server;
before(async()=>{
 server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(!/^\/(?:seeker-avatar\.js|assets\/seeker\/[a-z0-9]+\.webp)$/.test(path)){res.writeHead(404);res.end();return;}
  try{
   const file=await readFile(new URL(path.slice(1),root));
   res.writeHead(200,{'Content-Type':path.endsWith('.webp')?'image/webp':'text/javascript'});
   res.end(file);
  }catch{res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));origin='http://127.0.0.1:'+server.address().port;
 browser=await playwright.launch({headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
});
after(async()=>{await browser?.close();await new Promise(r=>server?server.close(r):r());});

test("Seeker artwork is loaded on demand and rapid edits reuse the canvas", {timeout:45000}, async()=>{
  const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3});
  try{
    const page=await context.newPage(),requests=[];
    page.on("request",request=>{
      const match=request.url().match(/\/assets\/seeker\/([^/]+)\.webp$/);
      if(match)requests.push(match[1]);
    });
    await page.route(origin+"/seeker-perf-test",route=>route.fulfill({contentType:"text/html",body:'<!doctype html><script src="/seeker-avatar.js"></script><main></main>'}));
    await page.goto(origin+"/seeker-perf-test");
    await page.evaluate(()=>{
      const api=window.ScanbornSeekerAvatar;
      const a=api.createAvatar({}),b=api.createAvatar({});
      window.testAvatars=[a,b];document.querySelector("main").append(a,b);
    });
    await page.waitForFunction(()=>window.testAvatars.every(a=>a.querySelector("canvas")));
    assert.deepEqual([...requests].sort(),["faces","pieces1","wigs"],"Two default previews share the three necessary sheets");
    const first=await page.evaluate(()=>{
      const a=window.testAvatars[0],c=a.querySelector("canvas");
      window.testCanvas=c;return c.toDataURL();
    });
    let release;
    const delay=new Promise(resolve=>{release=resolve;});
    await page.route("**/assets/seeker/access.webp",async route=>{await delay;await route.continue();});
    try{
      await page.evaluate(()=>window.ScanbornSeekerAvatar.updateAvatar(window.testAvatars[0],{headgear:"cap"}));
      await page.waitForFunction(()=>performance.getEntriesByType("resource").some(e=>e.name.includes("/assets/seeker/wigs.webp")));
      // Wait for the accessory request to start, then edit while it is in flight.
      for(let i=0;i<100&&!requests.includes("access");i++)await new Promise(resolve=>setTimeout(resolve,20));
      assert.ok(requests.includes("access"));
      await page.evaluate(()=>{
        const api=window.ScanbornSeekerAvatar,a=window.testAvatars[0];
        api.updateAvatar(a,{sex:1,jacket:5,boots:5,headgear:"headset"});
        api.updateAvatar(a,{sex:1,jacket:5,boots:5,hairColor:4,gloves:"fingerless"});
      });
    }finally{release();}
    await page.waitForFunction(()=>window.testAvatars[0].querySelector("canvas")?.toDataURL()!==window.testAvatars[1].querySelector("canvas")?.toDataURL());
    const finalChoices={sex:1,jacket:5,boots:5,hairColor:4,gloves:"fingerless"};
    const expected=await page.evaluate(async choices=>{
      const api=window.ScanbornSeekerAvatar;await api.loadAssets(choices);
      return api.renderAvatar(document.createElement("canvas"),choices).toDataURL();
    },finalChoices);
    await page.waitForFunction(expected=>window.testCanvas.toDataURL()===expected,expected);
    assert.notEqual(expected,first);
    assert.equal(await page.evaluate(()=>window.testAvatars[0].querySelector("canvas")===window.testCanvas),true);
    assert.deepEqual([...requests].sort(),["access","faces","gloves","pieces1","pieces2","wigs"]);
    await page.evaluate(()=>window.ScanbornSeekerAvatar.updateAvatar(window.testAvatars[0],{}));
    await page.waitForFunction(first=>window.testCanvas.toDataURL()===first,first);
    assert.equal(requests.length,6,"Returning to previous clothing uses already loaded artwork");
    // The natural hair colour draws the original sheet directly. Populate a
    // second recoloured wig to exercise eviction of all three layer caches.
    await page.evaluate(choices=>window.ScanbornSeekerAvatar.renderAvatar(document.createElement("canvas"),{...choices,hairColor:3}),finalChoices);
    const freed=await page.evaluate(()=>{
      const desc=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,"width");
      let released=0;
      Object.defineProperty(HTMLCanvasElement.prototype,"width",{...desc,set(w){if(w===0&&this.width>0)released++;desc.set.call(this,w);}});
      try{window.dispatchEvent(new Event("pagehide"));}finally{Object.defineProperty(HTMLCanvasElement.prototype,"width",desc);}
      return released;
    });
    assert.ok(freed>=3,"Background cleanup releases older recoloured layers");
    assert.equal(await page.evaluate(()=>window.testCanvas.toDataURL()),first,"Painted avatar stays unchanged");
    await page.evaluate(choices=>window.ScanbornSeekerAvatar.updateAvatar(window.testAvatars[0],choices),finalChoices);
    await page.waitForFunction(expected=>window.testCanvas.toDataURL()===expected,expected);
    assert.equal(requests.length,6,"Evicted layers rebuild from already loaded original sheets");

  }finally{await context.close();}
});
