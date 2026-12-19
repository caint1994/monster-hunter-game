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
  const allowed = new Set(["index.html", "script.js", "style.css", "battle-squad.css", "battle-squad.js", "collection-ui.css", "collection-ui.js", "battle-hub.css", "battle-hub.js", "creature-motion.js", "creature-motion.css", "creature-motion-profiles.js",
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
    if (!sessionStorage.getItem("__preserveEXPTrainingSaveOnReload"))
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

const iphoneUserAgent = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";

async function nativeBattleFixture(t, options = {}) {
  const result = await fixture(t, {userAgent:iphoneUserAgent,viewport:{width:390,height:844},
    realClock:true,gameSeed:[],...options});
  const source = await readFile(new URL("script.js", root), "utf8");
  const marker = "\naccountCheckpoint();\nvoid refreshGiftNotice();\n});";
  assert.equal(source.split(marker).length,2,"instrument only the locally served test copy");
  const hook = `
window.__nativeBattleTest={
  forms:families.flatMap(f=>f.forms.map((form,stage)=>({name:form.name,familyId:f.id,level:[1,10,25][stage]}))),
  render(form){
    const monster={barcode:"native-test-"+form.name,familyId:form.familyId,level:form.level,xp:0,attack:50,defence:50,rarity:"Common"};
    updateMonsterForm(monster);
    renderArenaMonster(playerBattleMonster,monster);
    renderArenaMonster(enemyBattleMonster,{...monster,barcode:monster.barcode+"-enemy"});
  },
  play(side,state){playCreatureState(side==="player"?playerBattleMonster:enemyBattleMonster,state);},
  effect(side,kind){battleEffect(side,5,kind,false);},
  finish(winnerSide){
    const winner=winnerSide==="player"?playerBattleMonster:enemyBattleMonster;
    const loser=winnerSide==="player"?enemyBattleMonster:playerBattleMonster;
    finishNativeBattleMotion(winner.querySelector(".creature-artwork"),loser.querySelector(".creature-artwork"));
  }
};
`;
  await result.context.route(/\/script\.js(?:\?|$)/, route => route.fulfill({
    status:200,contentType:"text/javascript",body:source.replace(marker,hook+marker)
  }));
  await result.page.goto(origin+"/?guest=1",{waitUntil:"load"});
  await result.page.waitForFunction(()=>window.__nativeBattleTest&&window.showSection);
  await result.page.evaluate(()=>{
    showSection("battleSection");
    document.querySelector("#battleSetup").style.display="none";
    document.querySelector("#battleArena").style.display="block";
    document.querySelector("#battleControls").style.display="none";
    document.querySelector("#battleArena").scrollIntoView();
    window.__nativePortrait=side=>document.querySelector("#"+(side==="player"?"playerBattleMonster":"enemyBattleMonster")+" .creature-artwork");
    window.__nativeRead=side=>{
      const art=__nativePortrait(side),child=art.firstElementChild,image=art.querySelector("img");
      const a=getComputedStyle(art),c=getComputedStyle(child),bounds=child.getBoundingClientRect();
      const matrix=new DOMMatrixReadOnly(c.transform==="none"?undefined:c.transform);
      const mirror=side==="player"&&art.dataset.pose==="left";
      const tilt=art.dataset.pose!=="front"||(side==="player"?matrix.m13<0:matrix.m13>0);
      let visible=image?.complete&&image.naturalWidth>0&&bounds.width>1&&bounds.height>1;
      for(let node=child;node&&node!==document.body;node=node.parentElement){
        const css=getComputedStyle(node);visible&&=css.display!=="none"&&css.visibility!=="hidden"&&Number(css.opacity)>.01;
      }
      return {visible,face:(matrix.m11<0)===mirror&&tilt,canvas:!!art.querySelector("canvas"),
        vector:[a.transform,a.translate,a.scale,a.rotate,a.opacity,c.transform,c.translate,c.scale,c.rotate,c.opacity]};
    };
  });
  return result;
}

test("all 60 native iPhone forms animate guard, heal, victory and defeat on both battle sides", async t => {
  const {page,errors}=await nativeBattleFixture(t);
  const results=await page.evaluate(async()=>{
    const results=[];
    for(const form of __nativeBattleTest.forms)for(const side of ["player","enemy"])for(const state of ["guard","heal","victory","defeat"]){
      __nativeBattleTest.render(form);
      await Promise.all(["player","enemy"].map(side=>__nativePortrait(side).querySelector("img").decode()));
      const art=__nativePortrait(side),before=new Set(art.getAnimations({subtree:true}));
      // Idle breathing must not produce a false pass for a missing action pose.
      for(const animation of before){animation.pause();animation.currentTime=0;}
      if(state==="guard"||state==="heal")__nativeBattleTest.effect(side,state);
      else __nativeBattleTest.play(side,state);
      const body=art.getAnimations({subtree:true}).filter(animation=>!before.has(animation));
      const samples=[];
      for(const fraction of [0,.18,.4,.6,.8,.99]){
        for(const animation of body){
          const timing=animation.effect.getTiming();animation.pause();
          animation.currentTime=Number(timing.delay)+(Number(timing.duration)||1)*fraction;
        }
        samples.push(__nativeRead(side));
      }
      results.push({name:form.name,side,state,tracks:body.length,
        moved:samples.some(sample=>JSON.stringify(sample.vector)!==JSON.stringify(samples[0].vector)),
        visible:samples.every(sample=>sample.visible),facing:samples.every(sample=>sample.face),
        native:samples.every(sample=>!sample.canvas)});
    }
    return results;
  });
  assert.equal(results.length,480);
  assert.equal(new Set(results.map(result=>result.name)).size,60);
  for(const result of results){
    const label=result.name+" "+result.side+" "+result.state;
    assert.ok(result.tracks>0&&result.moved,label+" has an action-specific body animation");
    assert.equal(result.visible,true,label+" keeps its artwork visible");
    assert.equal(result.facing,true,label+" preserves the inward facing transform");
    assert.equal(result.native,true,label+" retains native images without a canvas");
  }
  assert.deepEqual(errors,[]);
});

test("native iPhone action poses preserve all forms with reduced motion enabled", async t => {
  const {page,errors}=await nativeBattleFixture(t,{reducedMotion:"reduce"});
  const results=await page.evaluate(async()=>{
    const results=[];
    for(const form of __nativeBattleTest.forms)for(const side of ["player","enemy"])for(const state of ["guard","heal","victory","defeat"]){
      __nativeBattleTest.render(form);
      await __nativePortrait(side).querySelector("img").decode();
      __nativeBattleTest.play(side,state);
      const art=__nativePortrait(side),animations=art.getAnimations({subtree:true}).filter(animation=>{
        // The shared reduced-motion CSS makes transitions effectively instant.
        // Do not stretch a .01ms static-style update into an artificial motion.
        if(animation.constructor.name==="CSSTransition"&&Number(animation.effect.getTiming().duration)<=1){animation.finish();return false;}
        return true;
      });
      const samples=[];
      for(const fraction of [0,.5,.99]){
        for(const animation of animations){const timing=animation.effect.getTiming();animation.pause();animation.currentTime=Number(timing.delay)+(Number(timing.duration)||0)*fraction;}
        samples.push(__nativeRead(side));
      }
      const stable=samples.every(sample=>JSON.stringify(sample.vector)===JSON.stringify(samples[0].vector));
      results.push({name:form.name,side,state,stable,
        safe:samples.every(sample=>sample.visible&&sample.face&&!sample.canvas),
        diagnostic:stable?null:{vectors:samples.map(sample=>sample.vector),tracks:animations.map(animation=>({
          name:animation.animationName||animation.constructor.name,timing:animation.effect.getTiming()
        }))}});
    }
    return results;
  });
  assert.equal(results.length,480);
  for(const result of results){
    const label=result.name+" "+result.side+" "+result.state;
    assert.equal(result.stable,true,label+" respects reduced motion "+JSON.stringify(result.diagnostic));
    assert.equal(result.safe,true,label+" remains visible and correctly oriented");
  }
  assert.deepEqual(errors,[]);
});

test("native action replacement, persistent defeat and remounts do not leak obsolete poses", async t => {
  const {page,errors}=await nativeBattleFixture(t);
  const replacement=await page.evaluate(async()=>{
    __nativeBattleTest.render(__nativeBattleTest.forms.find(form=>form.name==="Voltbit"));
    await __nativePortrait("player").querySelector("img").decode();
    const art=__nativePortrait("player");
    __nativeBattleTest.play("player","guard");
    const guard=art.getAnimations({subtree:true}).filter(animation=>Number.isFinite(Number(animation.effect.getTiming().iterations)));
    for(const animation of guard){animation.pause();animation.currentTime=Number(animation.effect.getTiming().duration)/2;}
    __nativeBattleTest.play("player","heal");
    return {guardTracks:guard.length,oldCancelled:guard.every(animation=>animation.playState==="idle"),
      state:art.dataset.nativeMotionState,safe:__nativeRead("player")};
  });
  assert.ok(replacement.guardTracks>0,"guard started a finite creature pose");
  assert.equal(replacement.oldCancelled,true,"heal replaces an obsolete guard animation");
  assert.equal(replacement.state,"heal");
  assert.ok(replacement.safe.visible&&replacement.safe.face&&!replacement.safe.canvas);

  await page.evaluate(()=>{
    __nativeBattleTest.play("player","idle");
    __nativeBattleTest.play("player","defeat");
    const art=__nativePortrait("player");
    for(const animation of art.getAnimations({subtree:true})){
      if(Number.isFinite(Number(animation.effect.getTiming().iterations)))animation.finish();
    }
  });
  await page.waitForFunction(()=>__nativePortrait("player").classList.contains("motion-native-defeated"));
  const defeated=await page.evaluate(()=>{
    const art=__nativePortrait("player"),before=__nativeRead("player");
    __nativeBattleTest.play("player","heal");
    const after=__nativeRead("player");
    return {before,after,state:art.dataset.nativeMotionState,
      active:art.getAnimations({subtree:true}).filter(animation=>animation.playState==="running"||animation.playState==="paused").length};
  });
  assert.equal(defeated.state,"defeat");
  assert.equal(defeated.active,0,"defeated artwork stays still after its terminal animation");
  assert.deepEqual(defeated.before.vector,defeated.after.vector,"a late heal cannot overwrite defeat");
  assert.ok(defeated.after.visible&&defeated.after.face&&!defeated.after.canvas);

  const reset=await page.evaluate(()=>{
    __nativeBattleTest.play("player","idle");
    const art=__nativePortrait("player");
    for(const animation of art.getAnimations({subtree:true})){animation.pause();animation.currentTime=0;}
    return {defeated:art.classList.contains("motion-native-defeated"),active:art.classList.contains("motion-native-active"),
      opacity:Number(getComputedStyle(art).opacity),safe:__nativeRead("player")};
  });
  assert.equal(reset.defeated,false);assert.equal(reset.active,false);assert.equal(reset.opacity,1);
  assert.ok(reset.safe.visible&&reset.safe.face);

  const remount=await page.evaluate(async()=>{
    __nativeBattleTest.play("player","defeat");
    const old=__nativePortrait("player"),tracks=old.getAnimations({subtree:true});
    __nativeBattleTest.render(__nativeBattleTest.forms.find(form=>form.name==="Tempestalon"));
    await __nativePortrait("player").querySelector("img").decode();
    return {detached:!old.isConnected,oldCancelled:tracks.every(animation=>animation.playState==="idle"),
      defeated:__nativePortrait("player").classList.contains("motion-native-defeated"),safe:__nativeRead("player")};
  });
  assert.equal(remount.detached,true);assert.equal(remount.oldCancelled,true);
  assert.equal(remount.defeated,false);assert.ok(remount.safe.visible&&remount.safe.face&&!remount.safe.canvas);
  assert.deepEqual(errors,[]);
});

test("native victory and defeat wait for the final attack and recoil together", async t => {
  const {page,errors}=await nativeBattleFixture(t);
  const result=await page.evaluate(async()=>{
    __nativeBattleTest.render(__nativeBattleTest.forms.find(form=>form.name==="Voltbit"));
    await Promise.all(["player","enemy"].map(side=>__nativePortrait(side).querySelector("img").decode()));
    __nativeBattleTest.effect("enemy","hit");
    const arts=[__nativePortrait("player"),__nativePortrait("enemy")];
    const previous=arts.flatMap(art=>art.getAnimations({subtree:true})).filter(animation=>Number.isFinite(Number(animation.effect.getTiming().iterations)));
    for(const animation of previous){animation.pause();animation.currentTime=100;}
    const remaining=Math.max(...previous.map(animation=>animation.effect.getComputedTiming().endTime-Number(animation.currentTime)));
    __nativeBattleTest.finish("player");
    const terminals=arts.map(art=>art.getAnimations({subtree:true}).filter(animation=>!previous.includes(animation)&&Number.isFinite(Number(animation.effect.getTiming().iterations))));
    for(const tracks of terminals)for(const animation of tracks){animation.pause();animation.currentTime=remaining/2;}
    const pending=arts.map((art,index)=>({
      side:index===0?"player":"enemy",delays:terminals[index].map(animation=>animation.effect.getTiming().delay),
      opacity:Number(getComputedStyle(art).opacity),safe:__nativeRead(index===0?"player":"enemy")
    }));
    return {remaining,previousTracks:previous.length,
      previousPreserved:previous.every(animation=>animation.playState==="paused"&&animation.currentTime===100),pending};
  });
  assert.ok(result.previousTracks>=2,"the winning attack and its impact are active");
  assert.equal(result.previousPreserved,true,"terminal poses do not cancel the final strike");
  for(const portrait of result.pending){
    assert.equal(portrait.delays.length,1,portrait.side+" has one queued terminal pose");
    assert.ok(portrait.delays[0]>=result.remaining-1,portrait.side+" waits for both strike effects");
    assert.equal(portrait.opacity,1,portrait.side+" does not fade before the strike finishes");
    assert.ok(portrait.safe.visible&&portrait.safe.face&&!portrait.safe.canvas);
  }
  assert.equal(result.pending[0].delays[0],result.pending[1].delays[0],"victory and defeat begin together");
  assert.deepEqual(errors,[]);
});

test("changing reduced-motion preference stops native attacks, guards and defeat safely", async t => {
  const {page,errors}=await nativeBattleFixture(t);
  for(const state of ["attack","guard","defeat"]){
    await page.emulateMedia({reducedMotion:"no-preference"});
    const tracks=await page.evaluate(async state=>{
      __nativeBattleTest.render(__nativeBattleTest.forms.find(form=>form.name==="Voltbit"));
      await Promise.all(["player","enemy"].map(side=>__nativePortrait(side).querySelector("img").decode()));
      if(state==="attack")__nativeBattleTest.effect("enemy","hit");
      else __nativeBattleTest.play("player",state);
      const animations=["player","enemy"].flatMap(side=>__nativePortrait(side).getAnimations({subtree:true}))
        .filter(animation=>Number.isFinite(Number(animation.effect.getTiming().iterations)));
      for(const animation of animations){animation.pause();animation.currentTime=Number(animation.effect.getTiming().duration)/2;}
      return animations.length;
    },state);
    assert.ok(tracks>0,state+" starts real body movement before the preference changes");
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.waitForFunction(()=>["player","enemy"].every(side=>__nativePortrait(side).getAnimations({subtree:true})
      .every(animation=>!["running","paused"].includes(animation.playState))));
    const results=await page.evaluate(()=>["player","enemy"].map(__nativeRead));
    for(const result of results)assert.ok(result.visible&&result.face&&!result.canvas,state+" settles both portraits safely");
    if(state==="defeat"){
      await page.waitForFunction(()=>__nativePortrait("player").classList.contains("motion-native-defeated"));
      await page.emulateMedia({reducedMotion:"no-preference"});
      const stillDefeated=await page.evaluate(()=>__nativePortrait("player").classList.contains("motion-native-defeated"));
      assert.equal(stillDefeated,true,"restoring motion does not resurrect the defeated creature");
    }
  }
  assert.deepEqual(errors,[]);
});

test("native iPhone body poses work when Canvas contexts are unavailable", async t => {
  const {page,errors}=await nativeBattleFixture(t,{canvas:false});
  const guard=await page.evaluate(async()=>{
    __nativeBattleTest.render(__nativeBattleTest.forms.find(form=>form.name==="Voltbit"));
    await __nativePortrait("player").querySelector("img").decode();
    const art=__nativePortrait("player");
    __nativeBattleTest.play("player","guard");
    const tracks=art.getAnimations({subtree:true}).filter(animation=>Number.isFinite(Number(animation.effect.getTiming().iterations)));
    for(const animation of tracks){animation.pause();animation.currentTime=0;}
    const before=__nativeRead("player");
    for(const animation of tracks)animation.currentTime=Number(animation.effect.getTiming().duration)/2;
    const during=__nativeRead("player");
    return {unavailable:document.createElement("canvas").getContext("2d")===null,
      native:art.classList.contains("motion-native-idle"),moved:JSON.stringify(before.vector)!==JSON.stringify(during.vector),during};
  });
  assert.equal(guard.unavailable,true);assert.equal(guard.native,true);assert.equal(guard.moved,true);
  assert.ok(guard.during.visible&&guard.during.face&&!guard.during.canvas);
  await page.evaluate(()=>{
    __nativeBattleTest.play("player","idle");__nativeBattleTest.play("player","defeat");
    for(const animation of __nativePortrait("player").getAnimations({subtree:true})){
      if(Number.isFinite(Number(animation.effect.getTiming().iterations)))animation.finish();
    }
  });
  await page.waitForFunction(()=>__nativePortrait("player").classList.contains("motion-native-defeated"));
  const defeated=await page.evaluate(()=>__nativeRead("player"));
  assert.ok(defeated.visible&&defeated.face&&!defeated.canvas);
  assert.deepEqual(errors,[]);
});


test("iPhone-width collection and battle shortcuts stay usable without changing saves", async t => {
  const seed=[
    {barcode:"5901234123457",familyId:"fire",level:8,xp:4,attack:26,defence:18,rarity:"Common"},
    {barcode:"4006381333931",familyId:"water",level:30,xp:4,attack:48,defence:35,rarity:"Rare"}
  ];
  for(const width of [390,320])await t.test(width+"px viewport",async t=>{
    const {page,errors}=await fixture(t,{realClock:true,userAgent:iphoneUserAgent,
      viewport:{width,height:844},gameSeed:seed});
    await page.goto(origin+"/?guest=1",{waitUntil:"load"});
    await page.waitForFunction(()=>typeof window.showSection==="function");
    await page.evaluate(()=>window.showSection("collectionSection"));
    const original=await page.evaluate(()=>localStorage.getItem("monsterCollection"));
    await page.locator("#collectionTypeFilter").evaluate(node=>node.closest("details").open=true);
    const controls=["collectionSearch","collectionPinnedFilter","collectionTypeFilter","collectionRarityFilter","collectionLevelFilter","collectionClearFilters"];
    for(const id of controls){
      const node=page.locator("#"+id);
      await node.scrollIntoViewIfNeeded();
      const box=await node.boundingBox();
      assert.ok(box&&box.width>0&&box.height>=44,id+" remains touchable at "+width+"px");
      assert.ok(box.x>=-2&&box.x+box.width<=width+2,id+" stays within viewport at "+width+"px");
    }
    await page.locator("#collectionTypeFilter").selectOption("fire");
    assert.equal(await page.locator("#collectionList .monster-card").count(),1);
    await page.locator("#collectionList .monster-pin-button").click();
    await page.locator("#collectionPinnedFilter").click();
    assert.equal(await page.locator("#collectionList .monster-card").count(),1);
    await page.locator("#collectionClearFilters").click();
    assert.equal(await page.locator("#collectionList .monster-card").count(),2);
    assert.equal(await page.evaluate(()=>localStorage.getItem("monsterCollection")),original,
      "filtering and pinning do not mutate collection saves");
    await page.evaluate(()=>window.showSection("battleSection"));
    await page.locator("#arenaModeButton").click();
    await page.locator("#squadQuickToggle").click();
    for(const id of ["quickSquadStrongest","quickSquadBalanced","quickSquadCounter",
      "quickSquadPinned","quickSquadClear","startBattleButton"]){
      const node=page.locator("#"+id);
      await node.scrollIntoViewIfNeeded();
      const box=await node.boundingBox();
      assert.ok(box&&box.height>=40,id+" retains a usable touch area");
      assert.ok(box.x>=-2&&box.x+box.width<=width+2,id+" fits within the "+width+"px viewport");
    }
    await page.locator("#quickSquadCounter").click();
    assert.match(await page.locator("#squadSummary").textContent(),/SQUAD [12] \/ 3/);
    assert.equal(await page.locator("#startBattleButton").isEnabled(),true);
    assert.deepEqual(errors,[]);
  });
});


test("EXP assistant fits small iPhones and cancellation preserves inventory and monster saves", async t => {
  const seed=[{barcode:"5901234123457",familyId:"fire",level:9,xp:120,attack:26,defence:18,rarity:"Common"}];
  for(const width of [320,390])await t.test(width+"px viewport",async t=>{
    const {page,errors}=await fixture(t,{realClock:true,userAgent:iphoneUserAgent,
      viewport:{width,height:844},gameSeed:seed});
    await page.evaluate(()=>localStorage.setItem("monsterInventory",
      JSON.stringify({xp_lesser:3,xp_charged:1,xp_refined:1})));
    await page.goto(origin+"/?guest=1",{waitUntil:"load"});
    await page.waitForFunction(()=>typeof window.showSection==="function");
    await page.evaluate(()=>window.showSection("collectionSection"));
    await page.locator("#collectionList .monster-card button").filter({hasText:"View details"}).first().click();
    await page.getByRole("tab",{name:"Training",exact:true}).click();
    const assistant=page.locator("#collectionProfile button").filter({hasText:"Plan next level"});
    await assistant.click();
    const picker=page.locator("#trainingTarget.smart-essence-chooser");
    await picker.waitFor({state:"visible"});
    const snapshot=await page.evaluate(()=>({
      monsters:localStorage.getItem("monsterCollection"),
      inventory:localStorage.getItem("monsterInventory")
    }));
    assert.match(await picker.textContent(),/EXP Training Assistant/);
    for(const selector of [".smart-essence-summary",".smart-essence-items",".smart-essence-actions button"]){
      const nodes=picker.locator(selector);
      for(let i=0;i<await nodes.count();i++){
        const node=nodes.nth(i);
        await node.scrollIntoViewIfNeeded();
        const bounds=await node.boundingBox();
        assert.ok(bounds&&bounds.width>0&&bounds.height>=20,selector+" remains visible");
        assert.ok(bounds.x>=-2&&bounds.x+bounds.width<=width+2,selector+" does not overflow "+width+"px");
      }
    }
    const buttons=picker.locator(".smart-essence-actions button");
    for(let i=0;i<await buttons.count();i++){
      const box=await buttons.nth(i).boundingBox();
      assert.ok(box.height>=44,"confirmation buttons have touch-friendly targets");
    }
    await picker.locator("button").filter({hasText:"Cancel"}).click();
    assert.equal(await picker.count(),0,"cancel closes assistant");
    const after=await page.evaluate(()=>({
      monsters:localStorage.getItem("monsterCollection"),
      inventory:localStorage.getItem("monsterInventory")
    }));
    assert.deepEqual(after,snapshot,"preview and cancel never consume EXP or change saves");
    assert.deepEqual(errors,[]);
  });
});


test("EXP training transaction survives storage failures and duplicate confirmations",async t=>{
  const seed=[{barcode:"5901234123457",familyId:"fire",level:9,xp:120,attack:26,defence:18,rarity:"Common"}];
  for(const scenario of ["inventory write fails","monster save fails","success and double-tap"])await t.test(scenario,async t=>{
    const {page,errors}=await fixture(t,{realClock:true,userAgent:iphoneUserAgent,
      viewport:{width:390,height:844},gameSeed:seed});
    await page.evaluate(()=>localStorage.setItem("monsterInventory",JSON.stringify({xp_lesser:3,xp_charged:1})));
    await page.goto(origin+"/?guest=1",{waitUntil:"load"});
    await page.waitForFunction(()=>typeof window.showSection==="function");
    await page.evaluate(()=>window.showSection("collectionSection"));
    await page.locator("#collectionList .monster-card button").filter({hasText:"View details"}).first().click();
    await page.getByRole("tab",{name:"Training",exact:true}).click();
    await page.locator("#collectionProfile button").filter({hasText:"Plan next level"}).click();
    const chooser=page.locator("#trainingTarget.smart-essence-chooser");
    await chooser.waitFor({state:"visible"});
    const before=await page.evaluate(()=>({
      collection:localStorage.getItem("monsterCollection"),
      inventory:localStorage.getItem("monsterInventory")
    }));
    await page.evaluate(scenario=>{
      const original=Storage.prototype.setItem;
      let failed=false;
      window.__restoreEXPStorage=()=>{Storage.prototype.setItem=original;};
      if(scenario==="success and double-tap")return;
      Storage.prototype.setItem=function(key,value){
        const target=scenario==="inventory write fails"?"monsterInventory":"monsterCollection";
        if(!failed&&key===target){failed=true;throw new Error("TEST storage fault: "+key);}
        return original.call(this,key,value);
      };
    },scenario);
    if(scenario==="success and double-tap"){
      await chooser.locator(".smart-essence-actions button").first().evaluate(node=>{node.click();node.click();});
    }else await chooser.locator(".smart-essence-actions button").first().click();
    await page.evaluate(()=>window.__restoreEXPStorage?.());
    const after=await page.evaluate(()=>({
      collection:localStorage.getItem("monsterCollection"),
      inventory:localStorage.getItem("monsterInventory")
    }));
    if(scenario==="inventory write fails"||scenario==="monster save fails"){
      assert.deepEqual(JSON.parse(after.collection),JSON.parse(before.collection),scenario+" preserves monsters");
      for(const [id,count] of Object.entries(JSON.parse(before.inventory)))
        assert.equal(JSON.parse(after.inventory)[id],count,scenario+" preserves "+id+" balance");
      assert.equal(await chooser.isVisible(),true,"failed save leaves explanation visible");
      assert.match(await chooser.locator('[role="status"]').textContent(),/could not be saved|save failed/i);
      if(scenario==="monster save fails"){
        const retry=chooser.locator(".smart-essence-actions button").first();
        assert.equal(await retry.isEnabled(),true,"monster save failure allows a safe retry");
        await retry.click();
        const saved=await page.evaluate(()=>({
          collection:JSON.parse(localStorage.getItem("monsterCollection")),
          inventory:JSON.parse(localStorage.getItem("monsterInventory"))
        }));
        assert.equal(saved.collection[0].level,10,"retry levels the monster once");
        assert.equal(saved.inventory.xp_lesser,0,"retry consumes the planned items once");
        assert.equal(saved.inventory.xp_charged,1,"retry preserves unused EXP");
        await page.evaluate(()=>sessionStorage.setItem("__preserveEXPTrainingSaveOnReload","1"));
        await page.reload();
        const persisted=await page.evaluate(()=>({
          collection:JSON.parse(localStorage.getItem("monsterCollection")),
          inventory:JSON.parse(localStorage.getItem("monsterInventory"))
        }));
        assert.equal(persisted.collection[0].level,10,"retried training persists after reload");
        assert.equal(persisted.inventory.xp_lesser,0,"no duplicate item usage after reload");
      }
    }else{
      const monsters=JSON.parse(after.collection),items=JSON.parse(after.inventory);
      assert.equal(monsters[0].level,10,"one training transaction advances exactly one level");
      assert.equal(items.xp_lesser,0,"three Lesser Essence are spent exactly once");
      assert.equal(items.xp_charged,1,"unused expensive item remains untouched");
      await page.evaluate(()=>sessionStorage.setItem("__preserveEXPTrainingSaveOnReload","1"));
      await page.reload();
      const persisted=await page.evaluate(()=>({
        collection:JSON.parse(localStorage.getItem("monsterCollection")),
        inventory:JSON.parse(localStorage.getItem("monsterInventory"))
      }));
      assert.equal(persisted.collection[0].level,10,"monster level persists on reload");
      assert.equal(persisted.inventory.xp_lesser,0,"item balance persists on reload");
    }
    assert.deepEqual(errors,[]);
  });
});


test("Home discovery milestone opens the claimable Missions reward on iPhone",async t=>{
  for(const width of [320,390])await t.test(width+"px home claim navigation",async t=>{
    const {page,errors}=await fixture(t,{realClock:true,userAgent:iphoneUserAgent,
      viewport:{width,height:844},gameSeed:[{barcode:"5901234123457",familyId:"fire",level:5,xp:0,attack:20,defence:15,rarity:"Common"}]});
    const discoveries=Array.from({length:25},(_,n)=>"590"+String(n).padStart(10,"0"));
    await page.evaluate(codes=>localStorage.setItem("monsterRewardBarcodes",JSON.stringify(codes)),discoveries);
    await page.goto(origin+"/?guest=1",{waitUntil:"load"});
    await page.waitForFunction(()=>typeof window.showSection==="function");
    await page.evaluate(()=>window.showSection("homeSection"));
    await page.locator("#homeRewardCentre").evaluate(node=>node.open=true);
    const button=page.locator("#homeMissionRewardsButton");
    assert.match(await button.textContent(),/Claim discovery rewards \(1\)/);
    const before=await page.evaluate(()=>({
      achievements:localStorage.getItem("monsterHunterMissions"),
      ledger:localStorage.getItem("monsterRewardBarcodes"),
      collection:localStorage.getItem("monsterCollection")
    }));
    const bounds=await button.boundingBox();
    assert.ok(bounds&&bounds.height>=44&&bounds.x>=-2&&bounds.x+bounds.width<=width+2,
      "reward action fits a small iPhone and remains easy to tap");
    await button.click();
    const card=page.locator('[data-discovery-achievement="discover25"]');
    await card.waitFor({state:"visible"});
    assert.match(await card.textContent(),/CLAIM REWARD/);
    assert.equal(await card.locator("button").evaluate(node=>node===document.activeElement),true,
      "focus lands on the existing claim button");
    const after=await page.evaluate(()=>({
      achievements:localStorage.getItem("monsterHunterMissions"),
      ledger:localStorage.getItem("monsterRewardBarcodes"),
      collection:localStorage.getItem("monsterCollection")
    }));
    assert.deepEqual(after,before,"opening claims does not change player saves");
    assert.deepEqual(errors,[]);
  });
});


test("closest achievements remain usable on narrow iPhones without changing saved progress",async t=>{
  for(const width of [320,390])await t.test(width+"px objectives",async t=>{
    const {page,errors}=await fixture(t,{realClock:true,userAgent:iphoneUserAgent,
      viewport:{width,height:844},gameSeed:[{barcode:"5901234123457",familyId:"fire",level:5,xp:0,attack:20,defence:15,rarity:"Common"}]});
    await page.goto(origin+"/?guest=1",{waitUntil:"load"});
    await page.waitForFunction(()=>typeof window.showSection==="function");
    const before=await page.evaluate(()=>({
      collection:localStorage.getItem("monsterCollection"),
      missions:localStorage.getItem("monsterHunterMissions")
    }));
    await page.evaluate(()=>window.showSection("missionsSection"));
    const overview=page.locator("#missionsClosest");
    assert.equal(await overview.locator(".missions-closest-row").count(),3);
    for(const button of await overview.locator("button").all()){
      await button.scrollIntoViewIfNeeded();
      const box=await button.boundingBox();
      assert.ok(box&&box.height>=44&&box.x>=-2&&box.x+box.width<=width+2,
        "achievement shortcut fits the screen and has a touch-friendly size");
    }
    await overview.locator("button").first().click();
    const focus=await page.evaluate(()=>{
      const element=document.activeElement;
      const card=element?.closest("[data-mission-id]");
      return {id:card?.dataset.missionId||null,tag:element?.tagName||null,
        claimDisabled:card?.querySelector("button")?.disabled??null};
    });
    assert.ok(focus.id,"shortcut focuses its corresponding achievement");
    assert.equal(focus.tag,focus.claimDisabled?"ARTICLE":"BUTTON",
      "incomplete achievements focus their card; claimable ones focus their action");
    const after=await page.evaluate(()=>({
      collection:localStorage.getItem("monsterCollection"),
      missions:localStorage.getItem("monsterHunterMissions")
    }));
    assert.deepEqual(after,before,"viewing achievements cannot spend or claim rewards");
    assert.deepEqual(errors,[]);
  });
});
