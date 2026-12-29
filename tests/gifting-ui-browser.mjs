import test, {before, after} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";

const require = createRequire(new URL("./gifting/package.json", import.meta.url));
const {chromium: playwright} = require("playwright");
const chromium = require("@sparticuz/chromium").default;
const root = new URL("../", import.meta.url);
let server;
let browser;
let origin;

const migration = await readFile(new URL("supabase/migrations/20261217144500_gift_exact_species.sql", root), "utf8");
const catalog = JSON.parse(migration.match(/select '(\{[\s\S]*?\})'::jsonb/)[1]);
// Apply the same append-only catalogue change used by the database.
const expansion = await readFile(new URL("supabase/migrations/20261228181000_knockturn.sql",root),"utf8");
const knockturn = JSON.parse(expansion.match(/entry jsonb := '(\{[^'\n]+\})';/)[1]);
assert.equal(knockturn.id, "knockturn");
catalog.families.push(knockturn);
const next = await readFile(new URL("supabase/migrations/20261228211500_four_scanborn.sql",root),"utf8");
const entries = JSON.parse(next.match(/entries jsonb := '(\[[^'\n]+\])';/)[1]);
assert.deepEqual(entries.map(entry=>entry.id),["rimebell","frillure","wreckhelm","hypnook"]);
catalog.families.push(...entries);
const five = await readFile(new URL("supabase/migrations/20261229014000_five_scanborn.sql",root),"utf8");
const additions = JSON.parse(five.match(/entries jsonb := '(\[[^'\n]+\])';/)[1]);
assert.deepEqual(additions.map(entry=>entry.id),["sicklecap","phantarc","spartant","ginkata","wickid"]);
catalog.families.push(...additions);
const wave = await readFile(new URL('supabase/migrations/20261229133000_species_063_067.sql',root),'utf8');
const newest = JSON.parse(wave.match(/entries jsonb := '(\[[^'\n]+\])';/)[1]);
assert.deepEqual(newest.map(entry=>entry.id),["tundrum","maplance","galemur","solotl","brontide"]);
catalog.families.push(...newest);
const roster72 = await readFile(new URL('supabase/migrations/20261229185200_species_068_072.sql',root),'utf8');
const extra = JSON.parse(roster72.match(/entries jsonb := '(\[[^'\n]+\])';/)[1]);
assert.deepEqual(extra.map(entry=>entry.id),["spirlock","skirmusk","orcaldera","pangavolt"]);
catalog.families.push(...extra);
const game = await readFile(new URL("script.js",root), "utf8");
const expectedSpecies = Object.keys(JSON.parse(game.match(/const speciesProfiles=Object.freeze\((\{[^\n]+\})\);/)[1])).filter(name=>name!=="Aureign").sort();
const fixture = `
import {mountGiftPage} from './gifting-ui.mjs';
const params = new URLSearchParams(location.search);
const admin = params.get('actor') !== 'recipient';
const user = {id:'11111111-1111-4111-8111-111111111111',email:admin?'developer@example.test':'player@example.test'};
const catalog = ${JSON.stringify(catalog)};
const pending = [{id:'22222222-2222-4222-8222-222222222222',created_at:'2026-12-10T21:00:00Z',claimed_at:null,rewards:[{type:'monster',familyId:'fire',rarity:'Epic',level:1}],message:'<img src=x onerror="window.injected=true"> Have fun!'}];
window.giftTest = {sends:[],claims:[],stops:0};
const state = window.giftTest;
const session = {user,access:admin,catalog,
 pending:async()=>pending.filter(g=>!g.claimed_at),
 history:async()=>({gifts:pending.map(g=>({...g,direction:admin?'sent':'received',recipient_email:'player@example.test'})),has_more:false}),
 send:async data=>{
  state.sends.push(structuredClone(data));
  const attempts=Number(sessionStorage.getItem('fixtureSendAttempts')||0)+1;
  sessionStorage.setItem('fixtureSendAttempts',String(attempts));
  if(params.has('networkFailure')&&attempts===1) throw Error('Connection lost');
  if(params.has('rejected')&&attempts===1) throw Object.assign(Error('Verified recipient not found'),{code:'22023'});
  return '33333333-3333-4333-8333-333333333333';
 },
 claim:async id=>{state.claims.push(id);if(params.has('deferredClaim')) await new Promise(resolve=>{state.releaseClaim=resolve});pending.find(g=>g.id===id).claimed_at='2026-12-10T22:00:00Z';return{gift_id:id,revision:3};},
 stop:()=>state.stops++};
state.app=mountGiftPage({document,draftStorage:sessionStorage,connect:async ended=>{state.end=ended;return session;}});
await state.app.ready;
state.ready=true;
`;

before(async () => {
  const html = (await readFile(new URL("gifts.html", root), "utf8")).replace(/<script type="module">[\s\S]*?<\/script>/, `<script type="module">${fixture}</script>`);
  server = createServer(async (request, response) => {
    const path = new URL(request.url, "http://localhost").pathname;
    if (path === "/gifts.html") {
      response.writeHead(200, {"Content-Type": "text/html"});
      response.end(html);
      return;
    }
    const allowed = new Map([
      ["/gifting-ui.mjs", "text/javascript"],
      ["/gifting.css", "text/css"],
      ["/artwork/scanborn-wordmark.webp", "image/webp"]
    ]);
    if (!allowed.has(path)) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, {"Content-Type": allowed.get(path)});
    response.end(await readFile(new URL(path.slice(1), root)));
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
  browser = await playwright.launch({headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
});

after(async () => {
  await browser?.close();
  await new Promise(resolve => server ? server.close(resolve) : resolve());
});

async function visit(query = "", mobile = false) {
  const context = await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:900}});
  // All pages use fake sessions; any unexpected external request is blocked.
  await context.route("**/*", route => route.request().url().startsWith(origin + "/") ? route.continue() : route.abort());
  const page = await context.newPage();
  await page.goto(origin + "/gifts.html" + query);
  await page.waitForFunction(() => window.giftTest?.ready);
  return {page,context};
}

test("recipient sees inbox, not developer controls; messages render as text", async () => {
  const {page,context} = await visit("?actor=recipient");
  try {
    assert.equal(await page.locator("#giftDeveloperTab").isVisible(), false);
    await page.locator("#giftDeveloperTab").evaluate(button => button.click());
    assert.equal(await page.locator("#giftDeveloperPanel").isVisible(), false);
    assert.match(await page.locator("#giftInboxList").innerText(), /<img src=x onerror=/);
    assert.equal(await page.locator("#giftInboxList img").count(), 0);
    assert.equal(await page.evaluate(() => window.injected), undefined);
    if (process.env.GIFT_SCREENSHOT_DIR) await page.screenshot({path:process.env.GIFT_SCREENSHOT_DIR+"/gifting-inbox.png",fullPage:true});
  } finally { await context.close(); }
});

test("developer must review before sending the three-family bundle", async () => {
  const {page,context} = await visit();
  try {
    await page.click("#giftDeveloperTab");
    await page.check('input[name="giftMode"][value="bundle"]');
    await page.fill("#giftRecipient", "player@example.test");
    await page.fill("#giftMessage", "Thanks for testing Scanborn!");
    await page.click("#giftReview");
    assert.equal(await page.evaluate(() => giftTest.sends.length), 0);
    assert.match(await page.locator("#giftPreviewRewards").innerText(), /2 random Epic.*1 Legendary.*three different families/);
    if (process.env.GIFT_SCREENSHOT_DIR) await page.screenshot({path:process.env.GIFT_SCREENSHOT_DIR+"/gifting-desktop.png",fullPage:true});
    await page.click("#giftConfirmSend");
    await page.waitForFunction(() => !document.querySelector("#giftSentReceipt").hidden);
    const [sent] = await page.evaluate(() => giftTest.sends);
    assert.deepEqual(sent.rewards, [{type:"bundle",id:"epic_legendary_trio"}]);
    assert.equal(sent.email,"player@example.test");
    assert.equal(sent.message,"Thanks for testing Scanborn!");
    assert.match(sent.requestId,/^[a-f0-9-]{36}$/);
  } finally { await context.close(); }
});

test("uncertain send is frozen and reload retry keeps the same request ID", async () => {
  const {page,context} = await visit("?networkFailure=1");
  try {
    await page.click("#giftDeveloperTab");
    await page.check('input[name="giftMode"][value="bundle"]');
    await page.fill("#giftRecipient","player@example.test");
    await page.click("#giftReview");
    await page.click("#giftConfirmSend");
    await page.waitForFunction(() => document.querySelector("#giftStatus").textContent.includes("Connection lost"));
    const original = await page.evaluate(() => giftTest.sends[0]);
    assert.equal(await page.locator("#giftEdit").isVisible(),false);
    assert.equal(await page.locator("#giftRecipient").isDisabled(),true);
    await page.reload();
    await page.waitForFunction(() => window.giftTest?.ready);
    assert.equal(await page.locator("#giftDeveloperPanel").isVisible(),true);
    await page.click("#giftConfirmSend");
    await page.waitForFunction(() => !document.querySelector("#giftSentReceipt").hidden);
    assert.deepEqual(await page.evaluate(() => giftTest.sends[0]),original);
  } finally { await context.close(); }
});

test("definite server rejection can be edited before a new send", async () => {
  const {page,context} = await visit("?rejected=1");
  try {
    await page.click("#giftDeveloperTab");
    await page.check('input[name="giftMode"][value="bundle"]');
    await page.fill("#giftRecipient","unverified@example.test");
    await page.click("#giftReview");
    await page.click("#giftConfirmSend");
    await page.waitForFunction(() => document.querySelector("#giftStatus").textContent.includes("Verified recipient not found"));
    assert.equal(await page.locator("#giftEdit").isVisible(),true);
    await page.click("#giftEdit");
    assert.equal(await page.locator("#giftRecipient").isDisabled(),false);
    await page.fill("#giftRecipient","player@example.test");
    await page.click("#giftReview");
    await page.click("#giftConfirmSend");
    await page.waitForFunction(() => !document.querySelector("#giftSentReceipt").hidden);
    const sends=await page.evaluate(()=>giftTest.sends);
    assert.notEqual(sends[0].requestId,sends[1].requestId);
  } finally { await context.close(); }
});

test("custom gifts compose ordinary monsters, mythical monsters and items", async () => {
  const {page,context} = await visit();
  try {
    await page.click("#giftDeveloperTab");
    await page.check('input[name="giftMode"][value="bundle"]');
    await page.fill("#giftRecipient","player@example.test");
    await page.check('input[name="giftMode"][value="custom"]');
    await page.selectOption("#giftSpecies","Abyssalord");
    await page.selectOption("#giftRarity","Legendary");
    await page.fill("#giftLevel","25");
    await page.click("#giftAddReward");
    await page.selectOption("#giftSpecies","Lavathan");
    assert.equal(await page.locator("#giftRarity").inputValue(),"Mythical");
    await page.fill("#giftLevel","1");
    await page.click("#giftAddReward");
    await page.selectOption("#giftRewardType","item");
    await page.selectOption("#giftItem","stat_speed");
    await page.fill("#giftQuantity","3");
    await page.click("#giftAddReward");
    await page.click("#giftReview");
    await page.click("#giftConfirmSend");
    await page.waitForFunction(() => !document.querySelector("#giftSentReceipt").hidden);
    assert.deepEqual(await page.evaluate(()=>giftTest.sends[0].rewards),[
      {type:"monster",familyId:"water",species:"Abyssalord",rarity:"Legendary",level:25},
      {type:"monster",familyId:"mythfire",species:"Lavathan",rarity:"Mythical",level:1},
      {type:"item",itemId:"stat_speed",quantity:3}
    ]);
  } finally { await context.close(); }
});

test("claim cannot be double-clicked and success is visible in history", async () => {
  const {page,context} = await visit("?actor=recipient&deferredClaim=1");
  try {
    await page.click("#giftInboxList button");
    await page.waitForFunction(()=>giftTest.claims.length===1);
    assert.equal(await page.locator("#giftInboxList button").isDisabled(),true);
    assert.equal(await page.locator("#giftBackToGame").getAttribute("aria-disabled"),"true");
    await page.evaluate(()=>giftTest.releaseClaim());
    await page.waitForFunction(()=>document.querySelector("#giftCount").textContent==='0');
    assert.match(await page.locator("#giftStatus").innerText(),/Gift claimed.*saved/);
    await page.click("#giftHistoryTab");
    await page.waitForFunction(()=>document.querySelector("#giftHistoryList").textContent.includes("Claimed"));
    assert.equal(await page.evaluate(()=>giftTest.claims.length),1);
  } finally { await context.close(); }
});

test("account change removes the workspace", async () => {
  const {page,context} = await visit();
  try {
    await page.evaluate(()=>giftTest.end("Your gift is safe in the cloud, but this device could not save it."));
    assert.equal(await page.locator("#giftWorkspace").isVisible(),false);
    assert.equal(await page.locator("#giftReconnect").isVisible(),true);
    assert.equal(await page.evaluate(()=>giftTest.stops),1);
    assert.match(await page.locator("#giftStatus").innerText(),/gift is safe in the cloud/);
  } finally { await context.close(); }
});

test("returning through a cached page reconnects after releasing the account session", async () => {
  const {page,context} = await visit();
  try {
    await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true})));
    assert.equal(await page.evaluate(()=>giftTest.stops),1);
    await Promise.all([
      page.waitForEvent("load"),
      page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true})))
    ]);
    await page.waitForFunction(()=>window.giftTest?.ready);
    assert.equal(await page.locator("#giftWorkspace").isVisible(),true);
    assert.equal(await page.evaluate(()=>giftTest.stops),0);
  } finally { await context.close(); }
});

test("mobile inbox and developer preview fit without horizontal scrolling", async () => {
  const {page,context} = await visit("",true);
  try {
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.click("#giftDeveloperTab");
    await page.check('input[name="giftMode"][value="bundle"]');
    await page.fill("#giftRecipient","player@example.test");
    await page.fill("#giftMessage","A".repeat(1000));
    await page.click("#giftReview");
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    if (process.env.GIFT_SCREENSHOT_DIR) {
      await page.click("#giftEdit");
      await page.fill("#giftMessage","A little something for your adventure!");
      await page.click("#giftReview");
      await page.screenshot({path:process.env.GIFT_SCREENSHOT_DIR+"/gifting-mobile.png",fullPage:true});
    }
  } finally { await context.close(); }
});


test("all 71 giftable species appear by name on mobile and choice survives review", async () => {
  const {page,context} = await visit("", true);
  try {
    await page.click("#giftDeveloperTab");
    assert.equal(await page.locator("#giftSpecies").isVisible(), true);
    const names = await page.locator("#giftSpecies option").evaluateAll(options => options.map(o=>o.value).filter(Boolean));
    assert.equal(names.length, 71);
    assert.deepEqual([...names].sort(), expectedSpecies);
    await page.fill("#giftRecipient","player@example.test");
    await page.selectOption("#giftSpecies","Thundoraptor");
    assert.deepEqual(await page.locator("#giftRarity option").evaluateAll(options=>options.map(o=>o.value)),["Mythical"]);
    await page.fill("#giftLevel","1");
    await page.click("#giftAddReward");
    await page.selectOption("#giftSpecies","Voltrix");
    await page.selectOption("#giftRarity","Legendary");
    await page.fill("#giftLevel","100");
    await page.click("#giftAddReward");
    await page.selectOption("#giftSpecies","Knockturn");
    await page.selectOption("#giftRarity","Common");
    await page.fill("#giftLevel","50");
    await page.click("#giftAddReward");
    await page.click("#giftReview");
    assert.match(await page.locator("#giftPreviewRewards").innerText(),/Knockturn.*Common.*level 50/);
    assert.match(await page.locator("#giftPreviewRewards").innerText(),/Thundoraptor.*Mythical.*level 1/);
    assert.match(await page.locator("#giftPreviewRewards").innerText(),/Voltrix.*Legendary.*level 100/);
    assert.equal(await page.evaluate(()=>giftTest.sends.length),0);
    if (process.env.GIFT_SCREENSHOT_DIR) await page.screenshot({path:process.env.GIFT_SCREENSHOT_DIR+"/gifting-species-mobile.png",fullPage:true});
    await page.click("#giftConfirmSend");
    await page.waitForFunction(()=>!document.querySelector("#giftSentReceipt").hidden);
    assert.deepEqual(await page.evaluate(()=>giftTest.sends[0].rewards),[
      {type:"monster", familyId:"mythelectric",species:"Thundoraptor",rarity:"Mythical",level:1},
      {type:"monster", familyId:"electric",species:"Voltrix",rarity:"Legendary",level:100},
      {type:"monster", familyId:"knockturn",species:"Knockturn",rarity:"Common",level:50}
    ]);
  } finally {await context.close();}
});
