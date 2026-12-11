import test, {before, after} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";

const require = createRequire(new URL("./gifting/package.json", import.meta.url));
const {chromium: playwright} = require("playwright");
const chromium = require("@sparticuz/chromium").default;
const root = new URL("../", import.meta.url);
let server, browser, origin;

const fixtureHtml = `<!doctype html><html><head><meta charset="utf-8">
<link rel="stylesheet" href="/creature-motion.css">
<style>body{margin:0;background:#142030}#cards{display:grid;grid-template-columns:repeat(3,180px);gap:10px}
.creature-artwork{position:relative;width:180px;min-height:140px;display:flex;align-items:center;justify-content:center}
.static-artwork{width:100%;height:140px;object-fit:contain}</style>
</head><body><div id="cards"></div>
<script src="/creature-motion-profiles.js"></script><script src="/creature-motion.js"></script>
</body></html>`;

before(async () => {
  const allowed = new Set(["index.html", "script.js", "style.css", "creature-motion.js", "creature-motion.css", "creature-motion-profiles.js",
    "club-invite.mjs", "community-hunt.mjs", "hunter-clubs.mjs", "club-boss-hunt.mjs", "invite-barcode.mjs"]);
  server = createServer(async (request, response) => {
    const pathname = new URL(request.url, "http://localhost").pathname;
    if (pathname === "/fixture.html") {
      response.writeHead(200, {"Content-Type": "text/html"}); response.end(fixtureHtml); return;
    }
    const file = pathname === "/" ? "index.html" : pathname.slice(1);
    if (!allowed.has(file) && !/^artwork\/[a-zA-Z0-9_/-]+\.(?:png|webp|avif|svg)$/.test(file)) {
      response.writeHead(404); response.end(); return;
    }
    try {
      const bytes = await readFile(new URL(file, root));
      const type = {html:"text/html", js:"text/javascript", mjs:"text/javascript", css:"text/css", png:"image/png", webp:"image/webp", avif:"image/avif", svg:"image/svg+xml"}[file.split(".").at(-1)];
      response.writeHead(200, {"Content-Type": type}); response.end(bytes);
    } catch { response.writeHead(404); response.end(); }
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await playwright.launch({headless: true, executablePath: await chromium.executablePath(), args: chromium.args});
});

after(async () => {
  await browser?.close();
  await new Promise(resolve => server ? server.close(resolve) : resolve());
});

async function fixture(t, {reducedMotion = "no-preference", canvas = true, brokenSheet = false, realClock = false, gameSeed = null,
  userAgent, viewport = {width: 900, height: 700}} = {}) {
  const context = await browser.newContext({viewport, reducedMotion, userAgent});
  t.after(() => context.close());
  context.setDefaultTimeout(5000);
  await context.route("**/*", route => {
    const url = route.request().url();
    if (brokenSheet && url.startsWith(origin + "/artwork/fire-monsters.png")) return route.abort();
    if (url.startsWith(origin + "/")) return route.continue();
    if (url.startsWith("https://unpkg.com/html5-qrcode@")) {
      return route.fulfill({status: 200, contentType: "text/javascript", body: "window.Html5QrcodeSupportedFormats={EAN_13:0};window.Html5Qrcode=class{getState(){return 1;}clear(){}async stop(){}async start(){}};"});
    }
    return route.abort();
  });
  await context.addInitScript(({canvas, realClock, gameSeed}) => {
    const get = Storage.prototype.getItem, set = Storage.prototype.setItem;
    const remove = Storage.prototype.removeItem, clear = Storage.prototype.clear;
    const initial = {monsterCollection: '[{"barcode":"guest-save"}]', "mh-account:11111111-1111-4111-8111-111111111111:monsterCollection": '[{"barcode":"account-save"}]'};
    if(gameSeed)initial.monsterCollection=JSON.stringify(gameSeed);
    for (const [key, value] of Object.entries(initial)) set.call(localStorage, key, value);
    const audit = {storage: [], random: 0, snapshot: () => Object.fromEntries(Object.keys(initial).map(key => [key, get.call(localStorage, key)]))};
    Storage.prototype.getItem = function (key) { audit.storage.push(["get",key]); return get.call(this,key); };
    Storage.prototype.setItem = function (key,value) { audit.storage.push(["set",key]); return set.call(this,key,value); };
    Storage.prototype.removeItem = function (key) { audit.storage.push(["remove",key]); return remove.call(this,key); };
    Storage.prototype.clear = function () { audit.storage.push(["clear"]); return clear.call(this); };
    Math.random = () => { audit.random++; return .438; };
    window.__motionAudit = audit;
    if (!canvas) HTMLCanvasElement.prototype.getContext = () => null;
    if (!realClock) {
      let timestamp = 0, next = 1, maxPending = 0;
      const callbacks = new Map();
      window.requestAnimationFrame = callback => { const id=next++;callbacks.set(id,callback);maxPending=Math.max(maxPending,callbacks.size);return id; };
      window.cancelAnimationFrame = id => callbacks.delete(id);
      window.__motionClock = {
        step(milliseconds = 34) {
          timestamp += milliseconds;
          const frame = [...callbacks.values()]; callbacks.clear();
          for (const callback of frame) callback(timestamp);
          return frame.length;
        },
        get pending() { return callbacks.size; },
        get maxPending() { return maxPending; }
      };
    }
    window.__arts = [];
  }, {canvas, realClock, gameSeed});
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(origin + "/fixture.html", {waitUntil: "load"});
  assert.equal(await page.evaluate(() => typeof window.ScanbornMotion?.mount), "function");
  return {page, context, errors};
}

async function make(page, names) {
  return page.evaluate(names => names.map(name => {
    const art = document.createElement("div"); art.className = "creature-artwork";
    const original = document.createElement("img"); original.className = "static-artwork"; original.alt = name;
    original.src = window.ScanbornMotionProfiles[name]?.src || "/artwork/fire-monsters.png";
    art.append(original); document.querySelector("#cards").append(art);
    const index = window.__arts.push(art) - 1;
    const controller = window.ScanbornMotion.mount(art, {name});
    return {index, mounted: !!controller};
  }), names);
}

async function ready(page, indices) {
  await page.waitForFunction(indices => {
    window.__motionClock?.step(34);
    return indices.every(index => window.ScanbornMotion.inspect(window.__arts[index])?.ready);
  }, indices, {polling: 20});
  // Allow the real IntersectionObserver to report geometry independently of the test clock.
  await page.waitForFunction(indices => indices.some(index => window.ScanbornMotion.inspect(window.__arts[index])?.visible), indices, {polling: 20});
}

async function advance(page, milliseconds, step = 34) {
  return page.evaluate(({milliseconds, step}) => {
    for (let elapsed=0;elapsed<milliseconds;elapsed+=step) window.__motionClock.step(Math.min(step,milliseconds-elapsed));
    return {diagnostics: window.ScanbornMotion.diagnostics(), states: window.__arts.map(art => window.ScanbornMotion.inspect(art)), pending: window.__motionClock.pending, maxPending: window.__motionClock.maxPending};
  }, {milliseconds, step});
}

test("one shared scheduler animates visible creatures without reading saves or consuming combat randomness", async t => {
  const {page, errors} = await fixture(t);
  const initial = await page.evaluate(() => window.__motionAudit.snapshot());
  const mounted = await make(page, ["Emberfang", "Frosthorn", "Mossback", "Voltbit", "Glimoth", "Lavabud"]);
  await ready(page, mounted.map(item => item.index));
  const before = await page.evaluate(() => window.__arts.map(art => window.ScanbornMotion.inspect(art).frames));
  const result = await advance(page, 2000, 17);
  assert.equal(result.maxPending, 1, "many cards share a single pending RAF");
  assert.ok(result.states.every((state,index) => state.frames > before[index]), "every visible creature keeps breathing");
  assert.ok(result.states.every((state,index) => state.frames - before[index] <= 65), "drawing remains capped near 30 FPS");
  const audit = await page.evaluate(() => ({random: __motionAudit.random, storage: __motionAudit.storage, snapshot: __motionAudit.snapshot()}));
  assert.equal(audit.random, 0);
  assert.deepEqual(audit.storage, []);
  assert.deepEqual(audit.snapshot, initial);
  assert.deepEqual(errors, []);
});

test("synchronous attack and counterattack remain visible in their actual order", async t => {
  const {page} = await fixture(t);
  await make(page, ["Emberfang", "Frosthorn"]); await ready(page, [0,1]);
  const accepted = await page.evaluate(() => [
    ScanbornMotion.exchange(__arts[0], __arts[1], {state:"attack", amount:4}),
    ScanbornMotion.exchange(__arts[1], __arts[0], {state:"special", amount:3})
  ]);
  assert.deepEqual(accepted, [true,true]);
  let result = await advance(page, 180);
  assert.equal(result.states[0].state, "attack"); assert.equal(result.states[1].state, "hit");
  result = await advance(page, 460);
  assert.equal(result.states[1].state, "special"); assert.equal(result.states[0].state, "hit");
  result = await advance(page, 500);
  assert.equal(result.states[0].state, "idle"); assert.equal(result.states[1].state, "idle");
});

test("rapid input has bounded visual backlog and terminal states cannot be overwritten", async t => {
  const {page} = await fixture(t);
  await make(page, ["Emberfang", "Frosthorn"]); await ready(page, [0,1]);
  const queued = await page.evaluate(() => {
    for (let index=0;index<40;index++) ScanbornMotion.exchange(__arts[index%2], __arts[1-index%2], {state:"attack"});
    return __arts.map(art=>ScanbornMotion.inspect(art));
  });
  for (const state of queued) {
    assert.ok(state.queue.length <= 8, "rapid actions cannot create an unbounded visual queue");
    const span=Math.max(...state.queue.map(action=>action.end))-Math.min(...state.queue.map(action=>action.start));
    assert.ok(span<=1800,"queued motion stays within the 1.8-second backlog budget");
  }
  assert.equal(await page.evaluate(() => ScanbornMotion.finish(__arts[0], __arts[1])), true);
  let result = await advance(page, 2600);
  assert.equal(result.states[1].state, "defeat");
  assert.equal(result.states[1].defeated, true);
  assert.equal(result.states[0].queue.some(event=>event.state==="hit"), false);
  const defeatedFrames=result.states[1].frames;
  await page.evaluate(() => { ScanbornMotion.play(__arts[1], "attack"); ScanbornMotion.exchange(__arts[1],__arts[0],{state:"special"}); });
  result = await advance(page, 1500);
  assert.equal(result.states[1].state, "defeat", "late combat events cannot resurrect a defeated monster");
  assert.equal(result.states[1].frames,defeatedFrames,"a settled defeated creature is not redrawn on every idle frame");
  await page.evaluate(() => ScanbornMotion.reset(__arts[1]));
  result = await advance(page, 100);
  assert.equal(result.states[1].state, "idle");
});

test("a lethal counterattack plays both strikes before coordinated victory and defeat", async t => {
  const {page}=await fixture(t);
  await make(page,["Emberfang","Frosthorn"]);await ready(page,[0,1]);
  const queue=await page.evaluate(()=>{
    ScanbornMotion.exchange(__arts[0],__arts[1],{state:"attack"});
    ScanbornMotion.exchange(__arts[1],__arts[0],{state:"special"});
    ScanbornMotion.finish(__arts[1],__arts[0]);
    return __arts.map(art=>ScanbornMotion.inspect(art).queue);
  });
  const defeat=queue[0].find(action=>action.state==="defeat");
  const victory=queue[1].find(action=>action.state==="victory");
  assert.ok(defeat&&victory,"both terminal poses are queued");
  assert.equal(defeat.start,victory.start,"the result appears together after the final exchange");
  const opening=queue[0].find(action=>action.state==="attack");
  const openingHit=queue[1].find(action=>action.state==="hit");
  const counter=queue[1].find(action=>action.state==="special");
  const finalHit=queue[0].find(action=>action.state==="hit");
  assert.ok(opening&&openingHit&&counter&&finalHit,"neither same-stack exchange is discarded");
  assert.ok(counter.start>=opening.end,"the counterattack follows the first strike");
  assert.ok(defeat.start>=counter.end&&defeat.start>=finalHit.end,"terminal poses follow the winning impact");
  const first=Math.min(...queue.flat().map(action=>action.start));
  const last=Math.max(...queue.flat().map(action=>action.end));
  assert.ok(last-first<=1800,"the complete two-strike result stays within the visual backlog budget");
  const openingSample=(Math.max(opening.start,openingHit.start)+Math.min(opening.end,openingHit.end))/2;
  const counterSample=(Math.max(counter.start,finalHit.start)+Math.min(counter.end,finalHit.end))/2;
  const terminalSample=(defeat.start+Math.min(defeat.end,victory.end))/2;
  let result=await advance(page,openingSample-first);
  assert.equal(result.states[0].state,"attack");assert.equal(result.states[1].state,"hit");
  result=await advance(page,counterSample-openingSample);
  assert.equal(result.states[1].state,"special","the winning counterattack remains visible");
  assert.equal(result.states[0].state,"hit","the loser reacts to the final hit before falling");
  result=await advance(page,terminalSample-counterSample);
  assert.equal(result.states[1].state,"victory");assert.equal(result.states[0].state,"defeat");
  result=await advance(page,last-terminalSample+100);
  assert.equal(result.states[0].state,"defeat");assert.equal(result.states[0].defeated,true);
});

test("detached or replaced combatants never transfer old hits to incoming creatures", async t => {
  const {page} = await fixture(t);
  await make(page, ["Emberfang", "Frosthorn"]); await ready(page, [0,1]);
  await page.evaluate(() => {
    ScanbornMotion.exchange(__arts[0],__arts[1],{state:"attack"});
    __arts[1].remove();
  });
  await make(page, ["Mossback"]); await ready(page, [2]);
  await page.waitForFunction(() => ScanbornMotion.inspect(__arts[1]) === null, null, {polling:20});
  const result = await advance(page, 1000);
  assert.equal(result.states[1], null);
  assert.equal(result.states[2].state, "idle");
  assert.equal(result.states[2].queue.length, 0);
  await page.evaluate(() => { for(const art of __arts)art.remove(); });
  await page.waitForFunction(() => ScanbornMotion.diagnostics().mounted === 0, null, {polling:20});
  const cleaned = await advance(page, 200);
  assert.equal(cleaned.pending, 0);
});

test("offscreen cards and hidden tabs stop drawing and resume with one scheduler", async t => {
  const {page} = await fixture(t);
  await make(page, ["Emberfang"]); await ready(page, [0]);
  await advance(page, 100);
  await page.evaluate(() => { __arts[0].style.transform="translateY(3000px)"; });
  await page.waitForFunction(() => !ScanbornMotion.inspect(__arts[0]).visible, null, {polling:20});
  let result = await advance(page, 1000);
  const offscreenFrames = result.states[0].frames;
  result = await advance(page, 1000);
  assert.equal(result.states[0].frames, offscreenFrames); assert.equal(result.pending,0);
  await page.evaluate(() => { __arts[0].style.transform=""; });
  await page.waitForFunction(() => ScanbornMotion.inspect(__arts[0]).visible, null, {polling:20});
  result = await advance(page, 200);
  assert.ok(result.states[0].frames > offscreenFrames);
  await page.evaluate(() => { Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange")); });
  result = await advance(page, 500);
  const hiddenFrames = result.states[0].frames;
  result = await advance(page, 1000);
  assert.equal(result.states[0].frames, hiddenFrames); assert.equal(result.pending,0);
  await page.evaluate(() => { Object.defineProperty(document,"hidden",{configurable:true,value:false});document.dispatchEvent(new Event("visibilitychange")); });
  result = await advance(page, 200);
  assert.ok(result.states[0].frames > hiddenFrames); assert.equal(result.maxPending,1);
});

test("changing reduced-motion preference stops movement without losing artwork", async t => {
  const {page} = await fixture(t);
  await make(page,["Emberfang"]);await ready(page,[0]);await advance(page,150);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.waitForFunction(() => ScanbornMotion.diagnostics().reducedMotion, null, {polling:20});
  let result = await advance(page,500);
  const frames=result.states[0].frames;
  result=await advance(page,1000);
  assert.equal(result.states[0].frames,frames);assert.equal(result.pending,0);
  assert.equal(await page.locator(".creature-artwork").isVisible(),true);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.waitForFunction(() => !ScanbornMotion.diagnostics().reducedMotion, null, {polling:20});
  result=await advance(page,200);
  assert.ok(result.states[0].frames>frames);
});

test("unknown artwork, unavailable Canvas and failed images preserve their static fallback", async t => {
  const unknown=await fixture(t);
  assert.deepEqual(await make(unknown.page,["Unmapped future form"]),[{index:0,mounted:false}]);
  assert.equal(await unknown.page.locator(".static-artwork").isVisible(),true);
  const unsupported=await fixture(t,{canvas:false});
  assert.deepEqual(await make(unsupported.page,["Emberfang"]),[{index:0,mounted:false}]);
  assert.equal(await unsupported.page.locator(".static-artwork").isVisible(),true);
  const failed=await fixture(t,{brokenSheet:true});
  await make(failed.page,["Emberfang"]);
  await failed.page.waitForFunction(() => {
    const image=document.querySelector(".static-artwork");return image.complete&&ScanbornMotion.inspect(__arts[0])?.failed;
  },null,{polling:20});
  await advance(failed.page,500);
  assert.equal(await failed.page.locator(".motion-ready").count(),0);
  assert.equal(await failed.page.locator(".static-artwork").isVisible(),true);
  assert.equal(await failed.page.evaluate(()=>ScanbornMotion.play(__arts[0],"hit")),false,"failed artwork leaves the game's ordinary effect fallback available");
  assert.deepEqual(unknown.errors.concat(unsupported.errors,failed.errors),[]);
});

test("all 60 current profiles draw successfully and share only five decoded sheets", async t => {
  const {page,errors}=await fixture(t);
  const names=await page.evaluate(()=>Object.keys(ScanbornMotionProfiles));
  const mounted=await make(page,names);
  assert.equal(mounted.length,60);assert.ok(mounted.every(item=>item.mounted));
  await ready(page,[0,1,2]);
  assert.ok((await page.evaluate(()=>ScanbornMotion.diagnostics())).ready<60,
    "offscreen artwork is prepared lazily");
  for(let start=0;start<60;start+=3){
    await page.evaluate(index=>__arts[index].scrollIntoView({block:"center"}),start);
    await ready(page,[start,start+1,start+2]);
    const coverage=await page.evaluate(indices=>indices.map(index=>{
      const canvas=__arts[index].querySelector("canvas"),pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
      let painted=0;for(let i=3;i<pixels.length;i+=4)if(pixels[i]>20)painted++;
      return {name:ScanbornMotion.inspect(__arts[index]).name,ratio:painted/(canvas.width*canvas.height)};
    }),[start,start+1,start+2]);
    for(const image of coverage)assert.ok(image.ratio>.02,image.name+" produces visible creature pixels");
  }
  const diagnostics=await page.evaluate(()=>ScanbornMotion.diagnostics());
  assert.equal(diagnostics.mounted,60);assert.equal(diagnostics.ready,60);assert.equal(diagnostics.images,5);
  assert.ok(diagnostics.visible<60,"offscreen cards are excluded from live drawing");
  assert.deepEqual(errors,[]);
});

test("battle-facing metadata assigned after mount still makes lunges point toward the opponent", async t => {
  const {page}=await fixture(t);
  await make(page,["Emberfang","Emberfang"]);await ready(page,[0,1]);
  const result=await page.evaluate(()=>{
    function center(art){
      const canvas=art.querySelector("canvas"),pixels=canvas.getContext("2d").getImageData(0,0,canvas.width,canvas.height).data;
      let total=0,weighted=0;
      for(let i=3;i<pixels.length;i+=4){const alpha=pixels[i];total+=alpha;weighted+=((i-3)/4%canvas.width)*alpha;}
      return weighted/total;
    }
    const before=__arts.map(center);
    __arts[0].dataset.battleSide="enemy";
    __arts[1].dataset.battleSide="player";__arts[1].dataset.pose="left";
    for(const art of __arts)ScanbornMotion.play(art,"attack");
    for(let i=0;i<7;i++)__motionClock.step(34);
    return __arts.map((art,index)=>center(art)-before[index]);
  });
  assert.ok(result[0]<-2,"enemy artwork lunges left");
  assert.ok(result[1]<-2,"player artwork uses the opposite local direction before its CSS mirror");
});

test("page lifecycle pause and explicit unmount release scheduled work without losing static art", async t => {
  const {page}=await fixture(t);
  await make(page,["Emberfang"]);await ready(page,[0]);
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true})));
  let result=await advance(page,500);
  assert.equal(result.pending,0);assert.equal(result.diagnostics.paused,true);
  const frames=result.states[0].frames;
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true})));
  result=await advance(page,200);
  assert.ok(result.states[0].frames>frames);
  await page.evaluate(()=>ScanbornMotion.unmount(__arts[0]));
  result=await advance(page,100);
  assert.equal(result.states[0],null);assert.equal(result.pending,0);assert.equal(result.diagnostics.mounted,0);
  assert.equal(await page.locator(".scanborn-motion-canvas").count(),0);
  assert.equal(await page.locator(".static-artwork").isVisible(),true);
});

test("a delayed artwork decode cannot attach a canvas to a removed or replaced creature", async t => {
  const {page,context,errors}=await fixture(t);
  const releases=[];
  await context.route("**/artwork/fire-monsters.png",route=>new Promise(resolve=>{
    releases.push(async()=>{await route.continue();resolve();});
  }));
  await make(page,["Emberfang"]);
  await page.waitForFunction(()=>ScanbornMotion.diagnostics().images===1,null,{polling:20});
  await page.evaluate(()=>__arts[0].remove());
  await make(page,["Frosthorn"]);await ready(page,[1]);
  assert.ok(releases.length>0,"source decode was delayed until after replacement");
  await Promise.all(releases.map(release=>release()));
  await page.waitForFunction(()=>__arts[0].querySelector("img").complete,null,{polling:20});
  await advance(page,700);
  const result=await page.evaluate(()=>({
    stale:ScanbornMotion.inspect(__arts[0]),oldCanvas:__arts[0].querySelectorAll("canvas").length,
    incoming:ScanbornMotion.inspect(__arts[1]),mounted:ScanbornMotion.diagnostics().mounted
  }));
  assert.equal(result.stale,null);assert.equal(result.oldCanvas,0);
  assert.equal(result.incoming.state,"idle");assert.equal(result.mounted,1);
  assert.deepEqual(errors,[]);
});

test("the actual collection and battle mount motion while paced actions resolve in order", async t => {
  const savedMonster={barcode:"5901234123457",familyId:"fire",level:9,xp:4,attack:26,defence:18,rarity:"Common"};
  const {page,errors}=await fixture(t,{realClock:true,gameSeed:[savedMonster]});
  await page.goto(origin+"/?guest=1",{waitUntil:"load"});
  await page.waitForFunction(()=>typeof window.showSection==="function",null,{polling:20});
  await page.evaluate(()=>window.showSection("collectionSection"));
  await page.waitForFunction(()=>{
    const art=document.querySelector("#collectionList .creature-artwork");return art&&ScanbornMotion.inspect(art)?.ready;
  },null,{polling:20});
  const before=await page.evaluate(()=>localStorage.getItem("monsterCollection"));
  const beforeFrames=await page.evaluate(()=>ScanbornMotion.diagnostics().frames);
  await page.waitForFunction(frames=>ScanbornMotion.diagnostics().frames>frames+5,beforeFrames,{polling:20});
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterCollection")),before,"idle motion preserves collection data");
  await page.evaluate(()=>window.showSection("battleSection"));
  await page.locator("#arenaModeButton").click();
  await page.locator("#battleMonsterSelect button").filter({hasText:"SELECT SCANBORN"}).first().click();
  await page.locator("#startBattleButton").click();
  await page.waitForFunction(()=>["playerBattleMonster","enemyBattleMonster"].every(id=>{
    const art=document.querySelector("#"+id+" .creature-artwork");return art&&ScanbornMotion.inspect(art)?.ready;
  }),null,{polling:20});
  const turn=await page.locator("#battleTurnText").textContent();
  await page.locator("#attackButton").click();
  const after=await page.evaluate(()=>({
    turn:document.querySelector("#battleTurnText").textContent,
    states:["playerBattleMonster","enemyBattleMonster"].map(id=>ScanbornMotion.inspect(document.querySelector("#"+id+" .creature-artwork")))
  }));
  assert.equal(after.turn,turn,"turn remains active during the first action");
  assert.equal(await page.locator("#battleArena").getAttribute("aria-busy"),"true");
  assert.equal(await page.locator("#attackButton").isDisabled(),true);
  await page.waitForFunction(()=>document.querySelector("#battleArena").getAttribute("aria-busy")!=="true",null,{timeout:10000,polling:20});
  assert.notEqual(await page.locator("#battleTurnText").textContent(),turn,"turn advances after the exchange");
  for(const id of ["playerBattleMonster","enemyBattleMonster"]){
    const art=page.locator("#"+id+" .creature-artwork");
    assert.equal(await art.isVisible(),true,id+" remains visible");
    const painted=await art.evaluate(node=>{
      const c=node.querySelector("canvas");
      if(!c)return false;
      const p=c.getContext("2d").getImageData(0,0,c.width,c.height).data;
      let n=0;for(let i=3;i<p.length;i+=4)if(p[i]>20)n++;
      return n>c.width*c.height*.02;
    });
    assert.ok(painted,id+" retains visible artwork pixels");
  }
  assert.ok(after.states.every(state=>state&&state.queue.length>0),"actual game events reach both artwork players");
  assert.ok(after.states.every(state=>state.queue.some(action=>["attack","special","hit"].includes(action.state))));
  assert.deepEqual(errors,[]);
});

test("left-facing battle portraits face inward through attacks and squad switches", async t => {
  const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
  const gameSeed = [
    {barcode:"5901234123457",familyId:"electric",level:4,xp:0,attack:16,defence:13,rarity:"Common"},
    {barcode:"4006381333931",familyId:"wind",level:25,xp:0,attack:58,defence:34,rarity:"Common"},
    {barcode:"9780201379624",familyId:"nature",level:25,xp:0,attack:58,defence:34,rarity:"Common"}
  ];
  const variants = [
    {name:"iPhone native artwork",userAgent:iphone,viewport:{width:390,height:844},mode:"native",switches:true},
    {name:"iPhone reduced motion",userAgent:iphone,viewport:{width:390,height:844},reducedMotion:"reduce",mode:"native"},
    {name:"desktop canvas",mode:"canvas"},
    {name:"canvas unavailable",canvas:false,mode:"fallback"}
  ];
  for (const variant of variants) await t.test(variant.name, async t => {
    const {page,errors} = await fixture(t,{...variant,realClock:true,gameSeed});
    await page.goto(origin+"/?guest=1",{waitUntil:"load"});
    await page.waitForFunction(()=>typeof window.showSection==="function",null,{polling:20});
    await page.evaluate(()=>window.showSection("battleSection"));
    await page.locator("#arenaModeButton").click();
    for (let index=0;index<3;index++) {
      await page.locator("#battleMonsterSelect button").filter({hasText:"SELECT SCANBORN"}).first().click();
    }
    await page.locator("#startBattleButton").click();

    async function artworkReady() {
      await page.locator("#playerBattleMonster").scrollIntoViewIfNeeded();
      await page.waitForFunction(mode=>["playerBattleMonster","enemyBattleMonster"].every(id=>{
        const art=document.querySelector("#"+id+" .creature-artwork");
        const image=art?.querySelector("img");
        return art&&image?.complete&&image.naturalWidth>0&&
          (mode!=="canvas"||ScanbornMotion.inspect(art)?.ready);
      }),variant.mode,{polling:20});
    }

    async function assertFacing(name,phase) {
      const portraits=await page.evaluate(()=>["playerBattleMonster","enemyBattleMonster"].map(id=>{
        const art=document.querySelector("#"+id+" .creature-artwork");
        const child=art.querySelector(":scope > .scanborn-motion-canvas")||art.firstElementChild;
        const style=getComputedStyle(child),bounds=child.getBoundingClientRect();
        const matrix=new DOMMatrixReadOnly(style.transform==="none"?undefined:style.transform);
        return {name:art.querySelector("img")?.alt,pose:art.dataset.pose,side:art.dataset.battleSide,
          mirrored:matrix.m11<0,visible:Number(style.opacity)>0&&bounds.width>0&&bounds.height>0,
          canvas:Boolean(art.querySelector("canvas")),native:art.classList.contains("motion-native-idle")};
      }));
      assert.equal(portraits[0].name,name,phase+" renders the selected creature");
      assert.equal(portraits[0].pose,"left",name+" uses its painted facing direction");
      assert.equal(portraits[0].mirrored,true,name+" faces right toward the opponent during "+phase);
      assert.equal(portraits[1].mirrored,false,"opponent keeps facing left during "+phase);
      for (const portrait of portraits) {
        assert.equal(portrait.visible,true,portrait.side+" artwork remains visible during "+phase);
        assert.equal(portrait.canvas,variant.mode==="canvas",portrait.side+" uses the intended renderer");
        assert.equal(portrait.native,variant.mode==="native",portrait.side+" uses the intended native path");
      }
    }

    await artworkReady();
    await assertFacing("Voltbit","idle");
    await page.locator("#attackButton").click();
    await assertFacing("Voltbit","attack exchange");
    await page.waitForFunction(()=>document.querySelector("#battleArena").getAttribute("aria-busy")!=="true",null,{timeout:10000,polling:20});
    await assertFacing("Voltbit","completed attack");
    for (const name of variant.switches?["Tempestalon","Elderbloom"]:[]) {
      await page.locator("#squadSwitchButton").click();
      await page.locator("#squadSwitchPanel button").filter({hasText:"SWITCH TO "+name.toUpperCase()}).click();
      await artworkReady();
      await assertFacing(name,"squad switch");
      await page.waitForFunction(()=>document.querySelector("#battleArena").getAttribute("aria-busy")!=="true",null,{timeout:10000,polling:20});
      await assertFacing(name,"completed switch");
    }
    assert.deepEqual(errors,[]);
  });
});
