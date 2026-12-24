import test, {before, after} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const require = createRequire(new URL("./gifting/package.json", import.meta.url));
const {chromium: playwright} = require("playwright");
const chromium = require("@sparticuz/chromium").default;
const root = new URL("../", import.meta.url);
const types = {html:"text/html",css:"text/css",js:"text/javascript",jpg:"image/jpeg",webp:"image/webp",mp4:"video/mp4"};
let browser, server, origin;
before(async () => {
  server = createServer(async (req,res) => {
    const pathname = new URL(req.url, "http://local").pathname;
    if (!/^\/(?:beta(?:-feedback)?\.html|privacy\.html|beta\.css|beta-report\.js|artwork\/(?:scanborn-wordmark\.webp|roster-thumbs\/[A-Za-z]+\.webp)|assets\/beta\/(?:cover\.jpg|hero\.webp|trailer\.mp4))$/.test(pathname)) {
      res.writeHead(404).end(); return;
    }
    try {
      const bytes = await readFile(new URL("." + pathname, root));
      res.writeHead(200,{"Content-Type":types[pathname.split(".").pop()]});res.end(bytes);
    } catch { res.writeHead(404).end(); }
  });
  await new Promise(resolve => server.listen(0,"127.0.0.1",resolve));
  origin = "http://127.0.0.1:" + server.address().port;
  browser = await playwright.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:true});
});
after(async () => {await browser?.close();await new Promise(resolve=>server?.close(resolve));});
test("beta landing is responsive, self-contained and does not preload trailer or game", async () => {
  const releaseSource=await readFile(new URL("script.js",root),"utf8");
  assert.match(releaseSource,/const PUBLIC_BETA_CONTENT_LIMITS = true;/,"Open-beta landing must match the actual release setting");
  const page = await browser.newPage({viewport:{width:390,height:844}});
  const requested = [];
  await page.route("**/*",route => { const url=route.request().url();requested.push(url);return url.startsWith(origin+"/")?route.continue():route.abort();});
  await page.goto(origin+"/beta.html");
  for(const width of [320,390,1280]) {
    await page.setViewportSize({width,height:844});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,"no horizontal overflow at "+width);
    assert.equal(await page.getByRole("link",{name:"Play Scanborn"}).isVisible(),true);
    assert.equal(await page.getByText("The public beta is open.",{exact:true}).isVisible(),true);
    assert.equal(await page.getByText(/New account registration is temporarily paused/).first().isVisible(),true);
    assert.equal(await page.getByRole("heading",{name:"Public beta campaign"}).isVisible(),true);
    assert.equal(await page.getByRole("heading",{name:"Standard Arena battles"}).isVisible(),true);
    assert.equal(await page.getByRole("heading",{name:"Rival Trainer battles"}).isVisible(),true);
    assert.deepEqual(await page.locator(".scope-grid article strong").allTextContents(),["3","50","50"]);
    assert.equal(await page.locator(".scope-grid article").evaluateAll(cards=>cards.every(card=>card.scrollWidth<=card.clientWidth+1)),true);

  }
  assert.equal(await page.locator("video").getAttribute("preload"),"none");
  assert.equal(await page.locator("video").getAttribute("playsinline"),"");
  assert.equal(requested.some(u=>u.endsWith(".mp4") || !u.startsWith(origin+"/")),false);
  assert.equal(await page.getByRole("link",{name:"Play Scanborn"}).getAttribute("href"),"./?guest=1");
  assert.equal(await page.locator(".hero-art img").evaluate(img=>img.complete&&img.naturalWidth>0),true);
  await page.getByText("How can I keep my progress safe?",{exact:true}).click();
  assert.equal(await page.getByText(/Export a backup before changing browsers/).isVisible(),true);
  await page.getByText("What if I forget my password?",{exact:true}).click();
  assert.equal(await page.getByText(/Password recovery is a known beta issue/).isVisible(),true);
  assert.equal(await page.getByRole("link",{name:"private account support"}).getAttribute("href"),"privacy.html#privateSupportEmail");
  await page.getByText("Where can I report an issue?",{exact:true}).click();
  assert.equal(await page.getByRole("link",{name:"feedback tool"}).isVisible(),true);
  assert.equal(await page.getByRole("link",{name:"scanbornmonsters@gmail.com"}).getAttribute("href"),"mailto:scanbornmonsters@gmail.com");


  await page.close();
});
test("feedback generates reviewed text locally without accessing storage, secrets, or network",async()=>{
  const page=await browser.newPage({viewport:{width:390,height:844}});
  const requests=[];
  await page.route("**/*",route=>{const url=route.request().url();requests.push(url);return url.startsWith(origin+"/")?route.continue():route.abort();});
  await page.addInitScript(()=>{
    localStorage.setItem("monsterCollection","PRIVATE_BARCODE_123456");
    localStorage.setItem("mh-account-auth-v1","PRIVATE_TOKEN_ABC");
    const forbidden=()=>{throw Error("Feedback should never access stored account data");};
    Object.defineProperty(Storage.prototype,"getItem",{value:forbidden});
    Object.defineProperty(Storage.prototype,"setItem",{value:forbidden});
    Object.defineProperty(Storage.prototype,"removeItem",{value:forbidden});
  });
  await page.goto(origin+"/beta-feedback.html");
  const initialCount=requests.length;
  assert.equal(await page.getByRole("link",{name:"private support",exact:true}).getAttribute("href"),"privacy.html#privateSupportEmail");

  await page.locator("#description").fill("Camera did not open.");
  await page.locator("#safeToShare").check();
  await page.getByRole("button",{name:"Build report"}).click();
  let report=await page.locator("#reportText").inputValue();
  assert.match(report,/Camera did not open/);
  assert.doesNotMatch(report,/Browser family|PRIVATE_|@|http/);
  await page.locator("#diagnostics").check();
  assert.equal(await page.locator("#reportResult").isVisible(),false);
  await page.locator("#loading").selectOption("3–10 seconds");
  await page.getByRole("button",{name:"Build report"}).click();
  report=await page.locator("#reportText").inputValue();
  assert.match(report,/Browser family: (Chrome|Safari|Firefox|Edge|Other)/);
  assert.match(report,/Screen category: Compact/);
  assert.match(report,/3–10 seconds/);
  assert.doesNotMatch(report,/PRIVATE_|Mozilla\//);
  assert.equal(requests.length,initialCount, "report builder made a request");
  assert.equal(await page.getByRole("link",{name:"Open public issue"}).getAttribute("href"),"https://github.com/caint1994/monster-hunter-game/issues/new?template=beta_feedback.yml");
  await page.locator("#safeToShare").uncheck();
  assert.equal(await page.locator("#reportResult").isVisible(),false);
  await page.close();
});
test("privacy is readable on small phones and available before account login",async()=>{
  const page=await browser.newPage({viewport:{width:320,height:720}});
  await page.goto(origin+"/privacy.html");
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.equal(await page.getByRole("heading",{name:"Privacy & support"}).isVisible(),true);
  assert.equal(await page.getByRole("link",{name:"scanbornmonsters@gmail.com"}).getAttribute("href"),"mailto:scanbornmonsters@gmail.com");
  assert.equal(await page.locator("#privateSupportEmail").isVisible(),true);

  const account=await readFile(new URL("account.html",root),"utf8");
  assert.match(account,/href="privacy.html">Privacy &amp; account support<\/a>/);
  const game=await readFile(new URL("index.html",root),"utf8");
  assert.match(game,/href="beta-feedback.html"/);
  assert.match(game,/href="beta.html"/);
  assert.match(game,/href="privacy.html"/);
  assert.doesNotMatch(game,/<video[^>]*assets\/beta\/trailer/);
  await page.close();
});
