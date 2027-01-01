import test,{before,after} from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {createRequire} from "node:module";
const require=createRequire(new URL("./gifting/package.json",import.meta.url));
const {chromium:playwright}=require("playwright");
const root=new URL("../",import.meta.url);
let server,browser,origin;
before(async()=>{
  server=createServer(async(req,res)=>{
    const path=new URL(req.url,"http://localhost").pathname.slice(1)||"index.html";
    if(!/^(?:[a-zA-Z0-9_.-]+\.(?:html|js|mjs|css)|assets\/animations\/[a-z]+\.js|(?:artwork|assets)\/[a-zA-Z0-9_./-]+\.(?:webp|png))$/.test(path)||path.includes("..")){
      res.writeHead(404);res.end();return;
    }
    try{
      const file=await readFile(new URL(path,root));
      const type=({html:"text/html",js:"text/javascript",mjs:"text/javascript",css:"text/css",webp:"image/webp",png:"image/png"})[path.split(".").at(-1)];
      res.writeHead(200,{"Content-Type":type});res.end(file);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  origin="http://127.0.0.1:"+server.address().port;
  const local=process.env.SCANBORN_CHROMIUM_EXECUTABLE;
  if(local)browser=await playwright.launch({headless:true,executablePath:local,args:["--no-sandbox"]});
  else{
    const chromium=require("@sparticuz/chromium").default;
    browser=await playwright.launch({headless:true,executablePath:await chromium.executablePath(),args:chromium.args});
  }
});
after(async()=>{await browser?.close();await new Promise(r=>server?server.close(r):r());});
const rigs=/\/(?:assets\/animations\/[a-z]+|emberfang|blazetail|infernodrake|cindercub|lavabastion|volcanox|tideclaw|riptalon|abyssalord|voltrix|stormvex|thundermaw|mossback|briarhorn|elderbloom|terravex|cragclaw|tremormaw|frosthorn|glacierfang|frosttitan|gravolith|bouldrake|monolithorn|zephyris|gustrel|tempestalon|luminala|prismwing|solmystra|ferravex|gearmantis)\.js(?:\?|$)/;
async function fixture({failThumb=false,collectionSize=0}={}){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  if(failThumb)await context.route("**/artwork/roster-thumbs/Tideclaw.webp*",r=>r.abort());
  await context.addInitScript(collectionSize=>{
    const owned=[
      {barcode:"5901234123457",familyId:"fire",name:"Emberfang",level:9,xp:4,attack:26,defence:18,rarity:"Common"},
      {barcode:"9900000000097",familyId:"fire",name:"Emberfang",level:10,xp:4,attack:26,defence:18,rarity:"Common"},
      {barcode:"0036000291452",familyId:"water",name:"Tideclaw",level:8,xp:4,attack:26,defence:18,rarity:"Common"}
    ];
    if(collectionSize){
      const species=[["fire","Emberfang"],["water","Tideclaw"],["electric","Voltrix"]];
      owned.splice(0,owned.length,...Array.from({length:collectionSize},(_,i)=>{
        const body="98"+String(i).padStart(10,"0");
        const check=(10-[...body].reduce((sum,d,j)=>sum+Number(d)*(j%2?3:1),0)%10)%10;
        const [familyId,name]=species[i%species.length];
        return {barcode:body+check,familyId,name,nickname:"Fixture-"+String(i).padStart(3,"0"),
          level:i%100+1,xp:4,attack:26,defence:18,rarity:i%7===0?"Legendary":"Common"};
      }));
    }
    localStorage.setItem("monsterCollection",JSON.stringify(owned));
    localStorage.setItem("monsterBestiary",'["Emberfang","Tideclaw"]');
    localStorage.setItem("monsterDiscoveryExpansion",JSON.stringify({claims:{},equipped:{},eggs:{},skins:{},profile:{name:"Test Seeker",favourite:""}}));
    localStorage.setItem("scanbornBeginnerTipsHidden","yes");
  },collectionSize);
  const page=await context.newPage();
  const requests=[],errors=[];
  page.on("request",r=>requests.push(r.url()));
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto(origin+"/?guest=1",{waitUntil:"domcontentloaded"});
  await page.waitForFunction(()=>typeof window.showSection==="function"&&document.querySelector("#homeHunterIdentity canvas"));
  return {context,page,requests,errors};
}
test("mobile collection, bestiary and squad use reusable Retina thumbnails; only active combat uses full art and rigs",{timeout:60000},async()=>{
  const {context,page,requests,errors}=await fixture();
  try{
    assert.equal(await page.locator("#collectionList .monster-card").count(),0,"No BornDex cards are constructed on Home");
    assert.equal(await page.locator("#collectionCount").textContent(),"3");
    assert.equal(requests.filter(x=>rigs.test(x)).length,0,"No per-monster scripts at home");
    assert.deepEqual(requests.filter(x=>x.includes("/assets/seeker/")).map(x=>x.split("/").at(-1)).sort(),["faces.webp","pieces1.webp","wigs.webp"]);
    await page.evaluate(()=>showSection("collectionSection"));
    const panels=page.locator("#collectionList .collection-card-extras");
    assert.equal(await panels.count(),3);
    assert.equal(await page.locator("#collectionList .collection-card-extras .prestige-stat-grid").count(),0);
    await panels.first().locator(":scope > summary").click();
    await panels.first().locator(".prestige-stat-grid").waitFor({state:"visible"});
    assert.equal(await page.locator("#collectionList .collection-card-extras .prestige-stat-grid").count(),1);
    await panels.first().locator(":scope > summary").click();
    const art=page.locator('#collectionList img[alt="Emberfang"]').first();
    await art.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>[...document.querySelectorAll('#collectionList img[alt="Emberfang"]')].some(i=>i.complete&&i.naturalWidth===420));
    assert.match(await art.getAttribute("src"),/roster-thumbs\/Emberfang\.webp/);
    assert.equal(await art.getAttribute("loading"),"lazy");
    await page.evaluate(()=>{window.initialArtwork=[...document.querySelectorAll('#collectionList img[alt="Emberfang"]')];});
    await page.locator("#collectionFilterFoldout > summary").click();
    await page.locator("#collectionSort").selectOption("level");
    assert.equal(await page.evaluate(()=>[...document.querySelectorAll('#collectionList img[alt="Emberfang"]')].every(i=>window.initialArtwork.includes(i))),true);
    assert.equal(await page.locator('#collectionList img[alt="Emberfang"]').count(),2,"Duplicate creatures have independent reusable nodes");
    await page.evaluate(()=>showSection("bestiarySection"));
    assert.match(await page.locator('#bestiaryList img[alt="Emberfang"]').getAttribute("src"),/roster-thumbs/);
    await page.evaluate(()=>showSection("battleSection"));
    assert.equal(await page.locator("#battleMonsterSelect .battle-select-card").count(),0);
    await page.locator("#arenaModeButton").click();
    assert.match(await page.locator('#battleMonsterSelect img[alt="Emberfang"]').first().getAttribute("src"),/roster-thumbs/);
    assert.equal(requests.filter(x=>rigs.test(x)).length,0,"Browsing lists does not load individual rigs");
    const card=page.locator(".battle-select-card").filter({has:page.locator('img[alt="Emberfang"]')}).first();
    await card.getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
    await page.waitForFunction(()=>[...document.scripts].some(s=>s.src.includes("/assets/animations/emberfang.js")));
    assert.equal(await page.evaluate(()=>window.ScanbornArtwork.loadMotion("Emberfang")),true);
    assert.equal(requests.filter(x=>x.includes("/emberfang.js")).length,1);
    await page.locator("#startBattleButton").click();
    const player=page.locator('#playerBattleMonster .battle-artwork img');
    await player.waitFor({state:"attached"});
    assert.match(await player.getAttribute("src"),/roster-v2\/Emberfang\.webp/);
    assert.equal(await player.getAttribute("loading"),"eager");
    assert.equal(await player.evaluate(img=>img.fetchPriority),"high");
    await page.waitForFunction(()=>document.querySelector('#playerBattleMonster img')?.naturalWidth===1536);
    const enemy=page.locator('#enemyBattleMonster .battle-artwork img');
    assert.match(await enemy.getAttribute("src"),/roster-v2\//);
    await page.waitForFunction(()=>{
      const layer=document.querySelector('#playerBattleMonster canvas.battle-still-layer[data-remake="true"][data-pose]');
      return layer?.style.visibility==='visible'&&document.querySelector('#playerBattleMonster .battle-artwork img')?.style.visibility==='hidden';
    });
    assert.ok(requests.some(x=>x.includes('/assets/emberfang/poses.webp')),"The approved still-image sheet was fetched");
    assert.ok(requests.some(x=>x.includes('/assets/animations/emberfang/std2.webp')),"The additional Emberfang poses were fetched");
    assert.equal(requests.filter(x=>x.includes("/emberfang.js")).length,1,"No second rig download on entry");
    assert.ok(new Set(requests.filter(x=>rigs.test(x))).size<=2,"Only lead and actual opponent rigs requested");
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test("an unavailable thumbnail falls back to original portrait, not a blank card",{timeout:45000},async()=>{
  const {context,page}=await fixture({failThumb:true});
  try{
    await page.evaluate(()=>showSection("collectionSection"));
    const img=page.locator('#collectionList img[alt="Tideclaw"]').first();
    await img.scrollIntoViewIfNeeded();
    await page.waitForFunction(()=>[...document.querySelectorAll('#collectionList img[alt="Tideclaw"]')].some(i=>i.src.includes("/roster-v2/")&&i.complete&&i.naturalWidth>420));
    assert.match(await img.getAttribute("src"),/roster-v2\/Tideclaw\.webp/);
  }finally{await context.close();}
});

test("large mobile BornDex builds prestige requirements only when opened",{timeout:90000},async()=>{
  const count=300;
  const {context,page,requests,errors}=await fixture({collectionSize:count});
  try{
    const before=await page.evaluate(()=>localStorage.getItem("monsterCollection"));
    const cdp=await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
    const result=await page.evaluate(()=>{
      const start=performance.now();
      showSection("collectionSection");
      const list=document.querySelector("#collectionList");
      // Force layout so the measurement includes card creation and layout, not
      // just the JavaScript handler. This is a diagnostic, not a CI timing gate.
      const height=list.scrollHeight;
      return {ms:performance.now()-start,elementCount:list.querySelectorAll("*").length,
        cards:list.querySelectorAll(".monster-card").length,
        requirementRows:list.querySelectorAll(".prestige-legend small").length,height};
    });
    console.log("BornDex 300-card benchmark:",JSON.stringify(result));
    assert.equal(result.cards,count);
    assert.ok(result.height>0);
    assert.equal(result.requirementRows,0,"No collapsed prestige requirements are constructed");
    assert.equal(await page.locator("#collectionList .monster-card:visible").count(),8,"Only eight cards are visible on a mobile page");
    const first=page.locator("#collectionList .monster-card:visible").first();
    await first.locator(".collection-card-extras > summary").click();
    const legend=first.locator(".prestige-legend");
    await legend.locator("summary").click();
    await legend.locator("small").first().waitFor({state:"visible"});
    assert.equal(await legend.locator("small").count(),6);
    assert.match(await legend.locator("small").first().textContent(),/Max level — Level 100/);
    await legend.locator("summary").click();
    await legend.locator("summary").click();
    assert.equal(await legend.locator("small").count(),6,"Repeated openings do not duplicate text");
    const timings=await page.evaluate(()=>{
      const search=document.getElementById("collectionSearch"),list=document.getElementById("collectionList");
      const runs=[];
      for(let i=0;i<3;i++){
        search.value="Fixture-299";search.dispatchEvent(new Event("input"));
        if(list.querySelectorAll(".monster-card").length!==1)throw Error("Search lost a collection member");
        const start=performance.now();
        search.value="";search.dispatchEvent(new Event("input"));
        void list.scrollHeight;runs.push(performance.now()-start);
      }
      return runs;
    });
    console.log("BornDex 300-card clear-search benchmark (ms):",JSON.stringify(timings));
    assert.equal(await page.locator("#collectionList .monster-card").count(),count);
    assert.equal(await page.evaluate(()=>localStorage.getItem("monsterCollection")),before,"Browsing does not alter saved monsters");
    assert.equal(requests.filter(x=>rigs.test(x)).length,0);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("large mobile squad keeps existing cards through quick selections",{timeout:90000},async()=>{
  const count=300;
  const {context,page,errors}=await fixture({collectionSize:count});
  try{
    const before=await page.evaluate(()=>localStorage.getItem("monsterCollection"));
    await page.evaluate(()=>{
      const members=JSON.parse(window.ScanbornDeviceSave.deviceStorage(localStorage).getItem("monsterCollection"));
      localStorage.setItem("scanbornPinnedMonsters",JSON.stringify(members.slice(0,3).map(m=>m.barcode)));
      showSection("battleSection");
      document.getElementById("arenaModeButton").click();
    });
    const cdp=await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
    const results=await page.evaluate(()=>{
      const root=document.getElementById("battleMonsterSelect");
      const original=[...root.children];
      const steps=[
        ["quickSquadStrongest",3],["quickSquadClear",0],
        ["quickSquadBalanced",3],["quickSquadCounter",3],
        ["quickSquadPinned",3],["quickSquadClear",0]
      ];
      return steps.map(([id,expected])=>{
        const started=performance.now();
        document.getElementById(id).click();
        void root.scrollHeight;
        const cards=[...root.children],selected=cards.filter(c=>c.classList.contains("selected"));
        const result={id,ms:performance.now()-started,cards:cards.length,
          retained:cards.filter((card,i)=>card===original[i]).length,
          selected:selected.length,expected,
          selectedLabels:selected.map(c=>c.querySelector("button").textContent).sort(),
          disabledUnselected:cards.filter(c=>!c.classList.contains("selected")&&c.querySelector("button").disabled).length};
        return result;
      });
    });
    console.log("Squad 300-card benchmark:",JSON.stringify(results));
    for(const step of results){
      assert.equal(step.cards,count);
      assert.equal(step.retained,count,"A selection-only action does not rebuild cards");
      assert.equal(step.selected,step.expected);
      assert.equal(step.disabledUnselected,step.expected===3?count-3:0);
      if(step.expected)assert.deepEqual(step.selectedLabels,["REMOVE FROM SQUAD • 1","REMOVE FROM SQUAD • 2","REMOVE FROM SQUAD • 3"]);
    }
    // Manual selection, removal and the held-item dialog remain functional.
    const first=page.locator("#battleMonsterSelect .battle-select-card").first();
    await first.getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
    await first.getByRole("button",{name:"REMOVE FROM SQUAD • 1"}).click();
    await first.getByRole("button",{name:"Moves & held item"}).click();
    await page.locator(".kit-dialog").waitFor({state:"visible"});
    await page.locator(".kit-dialog").getByRole("button",{name:"Close",exact:true}).click();
    assert.equal(await page.evaluate(()=>localStorage.getItem("monsterCollection")),before);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("sorting a large BornDex preserves cards, artwork and opened details without rewriting saved progress",{timeout:60000},async()=>{
  const {context,page,requests,errors}=await fixture({collectionSize:300});
  try{
    assert.equal(requests.filter(url=>url.includes("html5-qrcode@")).length,0);
    await page.evaluate(()=>showSection("collectionSection"));
    const before=await page.evaluate(()=>{
      const cards=[...document.querySelectorAll("#collectionList .monster-card")];
      window.__perfCards=cards;
      window.__perfCardImages=cards.map(c=>c.querySelector("img"));
      window.__perfDetails=cards[0].querySelector(".collection-card-extras");
      window.__perfDetails.open=true;
      const set=Storage.prototype.setItem;
      window.__perfCollectionWrites=0;
      Storage.prototype.setItem=function(key,value){
        if(key==="monsterCollection")window.__perfCollectionWrites++;
        return set.call(this,key,value);
      };
      return {saved:localStorage.getItem("monsterCollection"),cards:cards.length};
    });
    assert.equal(before.cards,300);
    await page.waitForFunction(()=>window.__perfDetails.querySelector(".prestige-stat-grid"));
    await page.evaluate(()=>{
      const select=document.getElementById("collectionSort");
      select.value="level";select.dispatchEvent(new Event("change"));
    });
    assert.deepEqual(await page.evaluate(()=>{
      const cards=[...document.querySelectorAll("#collectionList .monster-card")];
      return {count:cards.length,reused:cards.filter(c=>window.__perfCards.includes(c)).length,
        images:cards.filter(c=>window.__perfCardImages.includes(c.querySelector("img"))).length,
        writes:window.__perfCollectionWrites,open:window.__perfDetails.isConnected&&window.__perfDetails.open,
        saved:localStorage.getItem("monsterCollection")};
    }),{count:300,reused:300,images:300,writes:0,open:true,saved:before.saved});
    await page.evaluate(()=>{
      const search=document.getElementById("collectionSearch");
      search.value="Fixture-042";search.dispatchEvent(new Event("input"));
    });
    assert.equal(await page.locator("#collectionList .monster-card").count(),1);
    assert.equal(await page.evaluate(()=>window.__perfCards.includes(document.querySelector("#collectionList .monster-card"))),true);
    await page.evaluate(()=>{
      const search=document.getElementById("collectionSearch");
      search.value="";search.dispatchEvent(new Event("input"));
    });
    assert.equal(await page.locator("#collectionList .monster-card").count(),300);
    assert.equal(await page.evaluate(()=>window.__perfCollectionWrites),0);
    assert.equal(await page.evaluate(()=>localStorage.getItem("monsterCollection")),before.saved);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

