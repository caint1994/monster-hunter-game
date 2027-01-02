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
    if(!/^(?:[a-zA-Z0-9_.-]+\.(?:html|js|mjs|css)|assets\/animations\/[a-z]+\.js|(?:artwork|assets)\/[a-zA-Z0-9_./-]+\.(?:webp|png|mp3)|honour-art\/[a-zA-Z0-9_-]+\.(?:webp|ttf))$/.test(path)||path.includes("..")){
      res.writeHead(404);res.end();return;
    }
    try{
      const file=await readFile(new URL(path,root));
      const type=({html:"text/html",js:"text/javascript",mjs:"text/javascript",css:"text/css",webp:"image/webp",png:"image/png",mp3:"audio/mpeg",ttf:"font/ttf"})[path.split(".").at(-1)];
      res.writeHead(200,{"Content-Type":type});res.end(file);
    }catch{res.writeHead(404);res.end();}
  });
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  origin="http://127.0.0.1:"+server.address().port;
  const local=process.env.SCANBORN_CHROMIUM_EXECUTABLE;
  if(local)browser=await playwright.launch({headless:true,executablePath:local,args:["--no-sandbox"]});
  else{
    const chromium=require("@sparticuz/chromium").default;
    browser=await playwright.launch({headless:true,executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-gpu']});
  }
});
after(async()=>{await browser?.close();await new Promise(r=>server?server.close(r):r());});
async function fixture({count=3,highLevel=false,width=390,height=844,regions=0,medals=[],championship=0,reducedMotion="reduce",beginner=false,lifetimeWins=0,timezoneId="UTC",betaScope=false,ladderProgress=null}={}){
  const context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion,timezoneId});
  await context.route("**/*",async route=>{
    const url=route.request().url();
    if(url.endsWith("/rest/v1/rpc/scanborn_first_hunt_v2"))return route.fulfill({json:{starterId:"54563eef-855e-4f4e-bc77-a187fa078f9d",familyId:"spirlock",name:"Spirlock",radiant:true,token:"feadbabe-0000-4000-8000-000000000001"}});
    if(url.endsWith("/rest/v1/rpc/scanborn_guest_roll"))return route.fulfill({json:{radiant:false}});
    if(!url.startsWith(origin+"/"))return route.abort();
    if(betaScope&&new URL(url).pathname==="/script.js"){
      const source=await readFile(new URL("script.js",root),"utf8");
      const marker="const PUBLIC_BETA_CONTENT_LIMITS = false;";
      assert.ok(source.includes(marker),"Beta fixture must exercise the real release switch");
      return route.fulfill({status:200,contentType:"text/javascript",body:source.replace(marker,"const PUBLIC_BETA_CONTENT_LIMITS = true;")});
    }
    return route.continue();
  });
  await context.addInitScript(({count,highLevel,regions,medals,championship,beginner,lifetimeWins,ladderProgress})=>{
    // Pin scanner-only randomness for reproducible UI scenarios; other crypto calls remain real.
    const realGetRandomValues=crypto.getRandomValues.bind(crypto);
    let scanRewardIndex=0;
    crypto.getRandomValues=values=>{
      if(values instanceof Uint32Array&&values.length===1){
        const sequence=window.__qolRewardSeeds||[37,43,47];
        values[0]=sequence[scanRewardIndex++]??(1000+scanRewardIndex);return values;
      }
      return realGetRandomValues(values);
    };
    window.Html5QrcodeSupportedFormats={EAN_13:0};
    window.Html5Qrcode=class{getState(){return 1;}clear(){}async stop(){}async start(camera,config,onScan){window.__qolScan=onScan;}async scanFileV2(){return window.__qolPhoto();}};
    // A second tab has fresh session storage but shares the first tab's guest save.
    if(sessionStorage.getItem("__qol_init")||localStorage.getItem("monsterCollection")!==null)return;
    sessionStorage.setItem("__qol_init","1");
    const owned=Array.from({length:count},(_,i)=>{
      const body="98"+String(i).padStart(10,"0");
      const check=(10-[...body].reduce((s,d,j)=>s+Number(d)*(j%2?3:1),0)%10)%10;
      return {barcode:body+check,familyId:i%2?"water":"fire",nickname:"Fixture-"+i,level:highLevel&&i===0?99:i+1,xp:highLevel&&i===0?1064:0,attack:26,defence:18,rarity:"Common"};
    });
    localStorage.setItem("monsterCollection",JSON.stringify(owned));
    localStorage.setItem("monsterDiscoveryExpansion",JSON.stringify({claims:{},equipped:{},eggs:{},skins:{},profile:{name:"Test Seeker",favourite:""},...ladderProgress}));
    if(!beginner)localStorage.setItem("scanbornBeginnerTipsHidden","yes");
    if(lifetimeWins)localStorage.setItem("monsterHunterMissions",JSON.stringify({day:"2020-01-01",scans:0,wins:0,evolutions:0,claimed:[],achievements:[],lifetimeWins}));
    localStorage.setItem("monsterRegionProgress",JSON.stringify(regions));
    localStorage.setItem("monsterRegionBossMedals",JSON.stringify(medals));
    localStorage.setItem("monsterChampionshipWins",JSON.stringify(championship));
    localStorage.setItem("monsterInventory",JSON.stringify({xp_charged:20,xp_lesser:20}));
    localStorage.setItem("scanbornBattleSquadPresets",JSON.stringify([owned[0]?[owned[0].barcode]:[],owned[1]?[owned[1].barcode]:[],[]]));
  },{count,highLevel,regions,medals,championship,beginner,lifetimeWins,ladderProgress});
  const page=await context.newPage();
  const errors=[]; page.on("pageerror",e=>errors.push(e.message));
  await page.goto(origin+"/?guest=1",{waitUntil:"domcontentloaded"});
  await page.locator(count===0?"#firstHuntSection":"#homeHunterIdentity").waitFor({state:"visible"});
  return {context,page,errors};
}
const openCollection=page=>page.evaluate(()=>window.showSection("collectionSection"));
const openBattle=async page=>{await page.evaluate(()=>window.showSection("battleSection"));await page.locator("#battleHubSoloTab").click();await page.locator("#arenaModeButton").click();};
const saved=page=>page.evaluate(()=>({collection:localStorage.getItem("monsterCollection"),inventory:localStorage.getItem("monsterInventory")}));
async function playSpeedSet(dialog,wins){
  await dialog.evaluate((box,wins)=>{
    for(let i=0;i<5;i++){
      box.querySelector(".sbpad button").click();
      for(let gate=0;gate<7;gate++){
        const next=box.querySelector(".sbgates .next");
        if(!next)break;
        const lane=[...next.parentElement.children].indexOf(next)%3;
        box.querySelectorAll(".sbpad button")[i<wins?lane:(lane+1)%3].click();
        if(i>=wins)break;
      }
    }
  },wins);
  assert.equal(await dialog.locator(".sbtotal").textContent(),wins+" / 5");
  assert.equal(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await dialog.getByRole("button",{name:"Training Centre",exact:true}).click();
}
for(const webLocks of [true,false])test("Guest tabs preserve training and inventory "+(webLocks?"with Web Locks":"when storage events are delayed without Web Locks"),async()=>{
 const {context,page,errors}=await fixture({width:320,height:568});
 try{
  await page.evaluate(()=>{
    const owned=JSON.parse(localStorage.monsterCollection);
    owned[0].level=35;
    localStorage.monsterCollection=JSON.stringify(owned);
    localStorage.monsterInventory=JSON.stringify({stat_attack:2});
  });
  if(!webLocks)await context.addInitScript(()=>Object.defineProperty(navigator,"locks",{value:undefined}));
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor();
  const other=await context.newPage();
  other.on("pageerror",e=>errors.push(e.message));
  if(!webLocks)await other.addInitScript(()=>window.addEventListener("storage",e=>e.stopImmediatePropagation(),true));
  await other.goto(origin+"/",{waitUntil:"domcontentloaded"});
  const paused=other.locator("#guestSaveGuard");
  if(webLocks){
    await paused.waitFor();
    assert.equal(await paused.evaluate(el=>el.matches(":modal")),true);
    assert.equal(await other.evaluate(()=>typeof window.showSection),"undefined");
  }else await other.locator("#homeHunterIdentity").waitFor();

  async function useCrystal(tab){
    await tab.evaluate(()=>showSection("trainingSection"));
    await tab.locator(".training-roster").getByRole("button",{name:/Fixture-0/}).tap();
    const row=tab.locator("#trainingCentreContent .stat-training-card").filter({hasText:"Strength"});
    tab.once("dialog",d=>d.accept());
    await row.getByRole("button",{name:/USE.*OWNED 2/}).tap();
  }
  await page.bringToFront();
  await useCrystal(page);
  await page.locator('[data-training-stat="speed"] button').first().click();
  await playSpeedSet(page.locator("#trainingChallenge"),5);
  const trained=await saved(page),monster=JSON.parse(trained.collection)[0];
  assert.equal(monster.statTraining.attack,1);
  assert.equal(monster.trainingBests.speed[0].score,5);
  assert.equal(JSON.parse(trained.inventory).stat_attack,1);
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor();
  assert.deepEqual(await saved(page),trained);

  await other.bringToFront();
  if(!webLocks){
    await openCollection(other);
    assert.deepEqual(await saved(other),trained);
    assert.equal(await paused.count(),0,"viewing the collection must not attempt a save");
    await useCrystal(other);
    await paused.waitFor();
    assert.deepEqual(await saved(other),trained);
  }
  await page.close();
  await paused.getByRole("button",{name:"Reload guest game"}).click();
  await other.locator("#homeHunterIdentity").waitFor();
  await openCollection(other);
  assert.deepEqual(await saved(other),trained);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("Guest tabs release ownership before caching and recheck the save on return",async()=>{
 const {context,page,errors}=await fixture();
 try{
  const before=await saved(page);
  const other=await context.newPage();
  other.on("pageerror",e=>errors.push(e.message));
  // Emulate Safari retaining the old document in its back-forward cache.
  await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent("pagehide",{persisted:true})));
  await other.goto(origin+"/?guest=1",{waitUntil:"domcontentloaded"});
  await other.locator("#homeHunterIdentity").waitFor();
  await Promise.all([
    page.waitForEvent("domcontentloaded"),
    page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent("pageshow",{persisted:true})))
  ]);
  await page.locator("#guestSaveGuard").waitFor();
  // A previous game build can still write without participating in Web Locks.
  await page.evaluate(()=>localStorage.setItem("monsterRegionProgress","1"));
  await other.locator("#guestSaveGuard").waitFor();
  assert.deepEqual(await saved(other),before);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
async function acknowledgeDiscovery(page){
  const reveal=page.locator("#scannerRevealDialog");
  await reveal.waitFor({state:"visible"});
  assert.equal(await reveal.evaluate(el=>el.matches(":modal")),true);
  await reveal.getByRole("button",{name:"Next",exact:true}).click();
  await reveal.waitFor({state:"hidden"});
}
test("collection restores sort, filters, search and scroll after leaving and reloading; clearing filters works",async()=>{
 const {context,page,errors}=await fixture({count:18});
 try{
  await openCollection(page);
  await page.locator(".collection-foldout").first().locator("summary").click();
  await page.locator("#collectionSort").selectOption("level");
  await page.locator("#collectionRarityFilter").selectOption("Common");
  await page.locator("#collectionSearch").fill("Fixture");
  assert.equal(await page.locator("#collectionList .monster-card").count(),18);
  assert.equal(await page.locator("#collectionList .monster-card:visible").count(),8);
  await page.locator("#collectionNextPage").click();
  assert.equal(await page.locator("#collectionPageLabel").textContent(),"Page 2 of 3");
  await page.evaluate(()=>window.scrollTo(0,1400));const scroll=await page.evaluate(()=>window.scrollY);assert.ok(scroll>200);
  await page.evaluate(()=>window.showSection("homeSection"));await openCollection(page);
  assert.ok(Math.abs(await page.evaluate(()=>window.scrollY)-scroll)<40);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});await openCollection(page);
  assert.equal(await page.locator("#collectionSort").inputValue(),"level");
  assert.equal(await page.locator("#collectionRarityFilter").inputValue(),"Common");
  assert.equal(await page.locator("#collectionSearch").inputValue(),"Fixture");
  assert.equal(await page.locator("#collectionFilterFoldout").evaluate(el=>el.open),true);
  assert.equal(await page.locator("#collectionPageLabel").textContent(),"Page 2 of 3");
  const restored=await page.evaluate(()=>({scroll:window.scrollY,prefs:localStorage.getItem("scanbornCollectionViewV1")}));
  assert.ok(Math.abs(restored.scroll-scroll)<40,JSON.stringify({scroll,restored}));
  await page.locator("#collectionClearFilters").click();
  assert.equal(await page.locator("#collectionSearch").inputValue(),"");
  assert.equal(await page.locator("#collectionRarityFilter").inputValue(),"all");
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("pinned monsters are protected from extraction; unpin requires confirmation in Sanctuary",async()=>{
 const {context,page,errors}=await fixture();
 try{
  await openCollection(page);const card=page.locator("#collectionList .monster-card").first();
  await card.locator(".monster-pin-button").click();
  await card.locator(".collection-card-extras > summary").click();
  await card.getByRole("button",{name:"Move to Sanctuary"}).click();
  await page.locator("#reserveMonstersButton").click();
  await page.locator("#collectionList .monster-card").first().getByRole("button",{name:"View details"}).click();
  const profile=page.locator("#collectionProfile");assert.match(await profile.textContent(),/Pinned Scanborn are protected/);
  assert.equal(await profile.getByRole("button",{name:"Release Scanborn"}).count(),0);
  const before=await saved(page);
  page.once("dialog",d=>d.dismiss());await profile.getByRole("button",{name:/Unpin \(remove pin protection\)/}).click();
  assert.match(await profile.textContent(),/Pinned Scanborn are protected/);
  page.once("dialog",d=>d.accept());await profile.getByRole("button",{name:/Unpin \(remove pin protection\)/}).click();
  assert.equal(await profile.getByRole("button",{name:"Release Scanborn"}).count(),1);
  assert.deepEqual(await saved(page),before,"pin changes never consume or dismiss a monster");
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("release chooser supports mobile multi-select, protection, preview, cancel and persisted Essence",async()=>{
 // Start narrow, not just after a resize: the complete chooser must fit a
 // small phone even on its first opening.
 const {context,page,errors}=await fixture({count:6,width:320,height:740});
 try{
  await page.evaluate(()=>{
    const owned=JSON.parse(localStorage.getItem("monsterCollection"));
    owned[0]={...owned[0],familyId:"fire",name:"Emberfang",nickname:"Spare A",level:3,rarity:"Common"};
    owned[1]={...owned[1],familyId:"fire",name:"Emberfang",nickname:"Spare B",level:10,rarity:"Uncommon",reserved:true};
    owned[2]={...owned[2],familyId:"fire",name:"Emberfang",nickname:"Keeper"};
    owned[3]={...owned[3],familyId:"water",name:"Tideclaw",nickname:"Pinned"};
    owned[4]={...owned[4],familyId:"electric",name:"Thundermaw",nickname:"Legend",rarity:"Legendary"};
    owned[5]={...owned[5],familyId:"mythfire",name:"Lavathan",nickname:"Myth",rarity:"Mythical"};
    const ex=JSON.parse(localStorage.getItem("monsterDiscoveryExpansion"));ex.profile.favourite=owned[2].barcode;
    localStorage.setItem("monsterCollection",JSON.stringify(owned));
    localStorage.setItem("monsterDiscoveryExpansion",JSON.stringify(ex));
    localStorage.setItem("scanbornPinnedMonsters",JSON.stringify([owned[3].barcode]));
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});await openCollection(page);
  const before=await saved(page);
  await page.locator("#collectionReleaseMode").click();
  const dialog=page.locator("#bulkReleaseDialog");await dialog.waitFor({state:"visible"});
  assert.equal(await dialog.evaluate(e=>e.matches(":modal")),true);
  const assertBounds=async width=>{
   const bounds=await dialog.evaluate(e=>{const b=e.getBoundingClientRect(),confirm=e.querySelector("#bulkReleaseConfirm").getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,height:b.height,viewport:innerWidth,vertical:innerHeight,confirmHeight:confirm.height,overflow:e.scrollWidth-e.clientWidth};});
   assert.equal(bounds.viewport,width,JSON.stringify(bounds));
   assert.ok(bounds.left>=0&&bounds.right<=bounds.viewport+1&&bounds.height<=bounds.vertical&&bounds.confirmHeight>=44&&bounds.overflow<2,JSON.stringify(bounds));
   assert.ok(bounds.top>=0&&bounds.bottom<=bounds.vertical+1,JSON.stringify(bounds));
  };
  await assertBounds(320);
  for(const width of [390,320,390,430]){
   await page.setViewportSize({width,height:740});
   // Mobile emulation updates innerWidth before the next rendered frame.
   // Measure the completed layout, without polling for a passing assertion.
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   await assertBounds(width);
  }
  await page.setViewportSize({width:390,height:844});
  for(const label of ["Keeper","Pinned","Legend","Myth"]){assert.equal(await dialog.getByRole("button",{name:new RegExp("^"+label+" ")}).isEnabled(),false);}
  await dialog.getByRole("button",{name:/^Spare A /}).click();
  await dialog.locator("#bulkReleaseScope").selectOption("all");
  await dialog.getByRole("button",{name:/^Spare B /}).click();
  await dialog.locator("#bulkReleaseDuplicates").click();
  assert.equal(await dialog.locator(".bulk-release-row").count(),3,"duplicates are exact species, including keeper");
  assert.match(await dialog.locator("#bulkReleaseRewards").textContent(),/1 × LESSER ESSENCE \(25 XP\).*1 × CHARGED ESSENCE \(100 XP\)/);
  assert.match(await dialog.locator("#bulkReleaseCount").textContent(),/2 selected/);
  await dialog.locator("#bulkReleaseReview summary").click();
  assert.match(await dialog.locator("#bulkReleaseReviewList").textContent(),/Spare A.*Spare B/);
  await dialog.locator("#bulkReleaseReview summary").click();
  page.once("dialog",d=>d.dismiss());await dialog.locator("#bulkReleaseConfirm").click();
  assert.deepEqual(await saved(page),before);
  page.once("dialog",d=>d.accept());await dialog.locator("#bulkReleaseConfirm").click();
  await dialog.waitFor({state:"hidden"});
  const released=JSON.parse((await saved(page)).collection).filter(m=>m.donated);
  assert.deepEqual(released.map(m=>[m.nickname,m.capsuleXP,m.extractedEssence]).sort(),[["Spare A",25,"xp_lesser"],["Spare B",100,"xp_charged"]]);
  assert.equal((await saved(page)).inventory,before.inventory,"Essence receipts are held in the existing collection format");
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});await openCollection(page);
  assert.equal(await page.locator("#collectionCount").textContent(),"4");
  assert.equal(JSON.parse((await saved(page)).collection).filter(m=>m.donated).length,2);
  await page.locator("#collectionReleaseMode").click();assert.match(await dialog.locator("#bulkReleaseCount").textContent(),/0 selected/);
  await dialog.locator("#bulkReleaseCancel").click();await dialog.waitFor({state:"hidden"});
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("six named squads migrate legacy slots, save and reload without changing collection",async()=>{
 const {context,page,errors}=await fixture();
 try{
  await openBattle(page);await page.locator("#squadSavedToggle").click();const box=page.locator("#squadPresetActions");
  const selector=box.getByLabel("Choose saved squad");assert.equal(await selector.locator("option").count(),6);
  await box.getByRole("button",{name:"Load team"}).click();
  assert.match(await page.locator("#squadSummary").textContent(),/1 \/ 3/);
  await selector.selectOption("5");
  await box.getByLabel("Saved team name").fill("Rift hunters");await box.getByRole("button",{name:"Rename",exact:true}).click();
  await box.getByRole("button",{name:"Save current squad"}).click();
  const before=await saved(page);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});await openBattle(page);await page.locator("#squadSavedToggle").click();
  await box.getByLabel("Choose saved squad").selectOption("5");
  assert.equal(await box.getByLabel("Saved team name").inputValue(),"Rift hunters");
  await box.getByRole("button",{name:"Load team"}).click();assert.match(await page.locator("#squadSummary").textContent(),/1 \/ 3/);
  assert.deepEqual(await saved(page),before);
  for(const button of await box.locator("button").all()){const b=await button.boundingBox();assert.ok(b.height>=44);assert.ok(b.x>=0&&b.x+b.width<=392);}
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("EXP quantity shortcuts preview exact progress, keep unused items at maximum level, and require explicit use",async()=>{
 const {context,page,errors}=await fixture({highLevel:true});
 try{
  await openCollection(page);
  await page.locator("#collectionList .monster-card").filter({hasText:"Fixture-0"}).getByRole("button",{name:"View details"}).click();
  await page.getByRole("tab",{name:"Progression",exact:true}).click();
  await page.getByRole("button",{name:"Use EXP",exact:true}).click();
  await page.locator("#collectionProfile").getByRole("button",{name:/CHARGED ESSENCE \(/}).click();
  const picker=page.locator("#trainingTarget");
  await picker.waitFor({state:"visible"});
  const before=await saved(page);
  await picker.getByRole("button",{name:"10",exact:true}).click();
  assert.match(await picker.textContent(),/Level 99 → 100/);
  assert.match(await picker.textContent(),/unused item\(s\) kept/);
  assert.deepEqual(await saved(page),before,"preview never spends");
  await picker.getByRole("button",{name:"Max useful"}).click();
  assert.equal(await picker.locator('input[type="number"]').inputValue(),"1");
  assert.match(await picker.textContent(),/Level 100 · Max level/);
  for(const button of await picker.locator(".xp-quantity-shortcuts button").all()){const b=await button.boundingBox();assert.ok(b.height>=44);assert.ok(b.x>=0&&b.x+b.width<=392);}
  await picker.getByRole("button",{name:"Use selected items"}).click();
  const after=await saved(page);assert.equal(JSON.parse(after.inventory).xp_charged,JSON.parse(before.inventory).xp_charged-1);
  assert.equal(JSON.parse(after.collection).find(m=>m.nickname==="Fixture-0").level,100);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("bulk EXP rollback restores inventory if the monster save fails",async()=>{
 const {context,page,errors}=await fixture({highLevel:true});
 try{
  await openCollection(page);
  await page.locator("#collectionList .monster-card").filter({hasText:"Fixture-0"}).getByRole("button",{name:"View details"}).click();
  await page.getByRole("tab",{name:"Progression",exact:true}).click();
  await page.getByRole("button",{name:"Use EXP",exact:true}).click();
  await page.locator("#collectionProfile").getByRole("button",{name:/CHARGED ESSENCE \(/}).click();
  const picker=page.locator("#trainingTarget");await picker.waitFor({state:"visible"});
  await picker.getByRole("button",{name:"Max useful"}).click();
  const before=await saved(page);
  await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    let fail=true;
    Storage.prototype.setItem=function(key,value){
      if(fail&&key==="monsterCollection"){fail=false;throw Error("Synthetic collection write failure");}
      return original.call(this,key,value);
    };
  });
  await picker.getByRole("button",{name:"Use selected items"}).click();
  assert.match(await picker.textContent(),/Your items were returned/);
  const after=await saved(page);
  const balances=text=>Object.fromEntries(Object.entries(JSON.parse(text)).filter(([,count])=>count!==0));
  assert.deepEqual(balances(after.inventory),balances(before.inventory),"failed collection save must return spent EXP items");
  assert.equal(after.collection,before.collection,"failed collection save must leave monster data unchanged");
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("successful duplicate scan becomes a device-local discovery; rejection is not logged and UTC reset is shown",async()=>{
  const {context,page,errors}=await fixture();
  try{
    await page.evaluate(()=>window.showSection("scannerSection"));
    // 0299770003490 rolls a Common Infernodrake in roster v6, matching Fixture-0.
    const code=await page.evaluate(()=>{window.__qolRewardSeeds=[349,506,629];return JSON.parse(localStorage.getItem("monsterCollection"))[0].barcode;});
    const progress=()=>page.evaluate(()=>{
      const m=JSON.parse(localStorage.monsterHunterMissions);
      return {count:m.scans,week:m.weekly?.scans||0,month:m.season?.scans||0,seeker:m.seekerXP,
        xp:JSON.parse(localStorage.monsterCollection)[0].xp,coins:localStorage.getItem("monsterHunterEconomy")};
    });
    const before=await progress();
    async function scan(){
      await page.locator("#startButton").click();
      await page.waitForFunction(()=>typeof window.__qolScan==="function"&&document.getElementById("stopButton").hidden===false);
      await page.evaluate(async code=>{await window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}});window.__qolScan=null;},code);
    }
    await scan();
    await acknowledgeDiscovery(page);
    await page.locator("#scannerRewardTitle").getByText("Duplicate Scanborn").waitFor();
    const earned=await progress();
    assert.deepEqual(earned,{count:before.count+1,week:before.week+1,month:before.month+1,
      seeker:before.seeker+5,xp:before.xp+25,coins:before.coins});
    const history=await page.evaluate(()=>JSON.parse(localStorage.getItem("scanbornRecentDiscoveriesV1")));
    assert.equal(history.length,1);assert.equal(history[0].kind,"monster");assert.equal(history[0].detail,"Infernodrake received +25 monster EXP!");assert.ok(!JSON.stringify(history).includes(code));
    await page.locator("#scannerRewardActions").getByRole("button",{name:"Open BornDex"}).click();
    await page.locator("#collectionSection").waitFor({state:"visible"});
    await page.evaluate(()=>window.showSection("scannerSection"));
    await scan();
    await page.getByText("Already scanned today",{exact:true}).waitFor();
    assert.match(await page.locator("#scannerResetCountdown").textContent(),/Daily reset in .*00:00 UTC/);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("scanbornRecentDiscoveriesV1"))),history);
    await page.locator("#discoveryHistory summary").click();
    assert.equal(await page.locator(".discovery-history-row").count(),1);
    await page.locator("#discoveryHistoryFilter").selectOption("item");assert.equal(await page.locator(".discovery-history-row").count(),0);
    await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
    await page.evaluate(()=>window.showSection("scannerSection"));
    await page.locator("#discoveryHistory summary").click();assert.equal(await page.locator(".discovery-history-row").count(),1);
    assert.deepEqual(await progress(),earned,"A same-day retry and reload cannot award duplicate credit");
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});
test("home shows monster quest rewards and opens the first claimable quest",async()=>{
 const {context,page,errors}=await fixture({highLevel:true});
 try{
  assert.match(await page.locator("#homeRewardsSummary").textContent(),/ready/);
  await page.locator("#homeRewardCentre summary").click();
  assert.match(await page.locator("#homeQuestRewards").textContent(),/2 monster quest rewards ready/);
  assert.equal(await page.locator("#homeQuestRewardsButton").evaluate(b=>b.closest(".home-reward-row").classList.contains("reward-ready")),true);
  await page.locator("#homeQuestRewardsButton").click();
  assert.match(await page.locator("#collectionProfile").textContent(),/Bronze: Reach level 10/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("battle move buttons show affinity and missing Signal without enabling unavailable moves",async()=>{
 const {context,page,errors}=await fixture();
 try{
  await openBattle(page);
  await page.locator("#battleMonsterSelect").getByRole("button",{name:"SELECT SCANBORN",exact:true}).first().click();
  await page.locator("#startBattleButton").click();
  await page.locator("#battleArena").waitFor({state:"visible"});
  assert.match(await page.locator("#attackButton").textContent(),/(Advantage|Resisted|Neutral) ×/);
  assert.match(await page.locator("#breakerButton").textContent(),/Need [0-9]+/);
  assert.match(await page.locator("#breakerButton").textContent(),/Guard pierce/);
  assert.equal(await page.locator("#breakerButton").isDisabled(),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("compact iPhone layout can opt into larger full-width battle controls, text and reduced motion",async()=>{
 const {context,page,errors}=await fixture({width:320,reducedMotion:"no-preference"});
 try{
  const before=await saved(page);
  await page.evaluate(()=>window.showSection("settingsSection"));
  await page.locator("#accessibilityTextSize").selectOption("large");
  await page.locator("#accessibilityBattleLayout").selectOption("comfortable");
  await page.locator("#accessibilityReduceMotion").scrollIntoViewIfNeeded();
  await page.locator("#accessibilityReduceMotion").check();
  assert.equal(await page.locator("#battleControls").evaluate(b=>b.parentElement.id),"comfortableBattleControls");
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>window.showSection("settingsSection"));
  assert.equal(await page.locator("#accessibilityTextSize").inputValue(),"large");
  assert.equal(await page.locator("#accessibilityBattleLayout").inputValue(),"comfortable");
  assert.equal(await page.locator("#accessibilityReduceMotion").isChecked(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains("scanborn-reduced-motion")),true);
  await page.evaluate(()=>{
    const original=Element.prototype.animate;
    window.__sectionAnimationCount=0;
    Element.prototype.animate=function(...args){if(this.tagName==="SECTION")window.__sectionAnimationCount++;return original.apply(this,args);};
  });
  await openBattle(page);
  assert.equal(await page.evaluate(()=>window.__sectionAnimationCount),0);
  assert.deepEqual(await saved(page),before);
  await page.locator("#battleMonsterSelect").getByRole("button",{name:"SELECT SCANBORN",exact:true}).first().click();
  await page.locator("#startBattleButton").click();
  await page.locator("#battleArena").waitFor({state:"visible"});
  const controls=page.locator("#battleControls");
  assert.equal(await controls.evaluate(b=>b.parentElement.id),"comfortableBattleControls");
  for(const button of await controls.locator("button:visible").all()){
    const b=await button.boundingBox();assert.ok(b.height>=60);assert.ok(b.x>=0&&b.x+b.width<=321);
    assert.ok(await button.evaluate(b=>parseFloat(getComputedStyle(b).fontSize)>=16));
  }
  assert.equal(await page.locator("#breakerButton").isDisabled(),true);
  assert.match(await page.locator("#specialHelp").textContent(),/Reach Level 50/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"no horizontal page overflow");
  await page.evaluate(()=>window.showSection("settingsSection"));
  await page.locator("#accessibilityBattleLayout").selectOption("compact");
  assert.equal(await controls.evaluate(b=>b.parentElement.id),"compactBattleControls");
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("locked game mode, region and expedition explain real remaining requirements",async()=>{
 const {context,page,errors}=await fixture({regions:1,medals:[0]});
 try{
  await page.evaluate(()=>window.showSection("battleSection"));
  await page.locator("#battleHubEndgameTab").click();
  assert.equal(await page.locator("#battleChampionshipButton").isDisabled(),true);
  assert.match(await page.locator("#battleChampionshipNote").textContent(),/regions \(1\/4\).*medals \(1\/4\)/);
  assert.equal(await page.locator("#battleTowerButton").isDisabled(),true);
  assert.match(await page.locator("#battleTowerNote").textContent(),/Win the Grand Championship/);
  assert.equal(await page.locator("#endgameMedals .earned").count(),1);
  assert.match(await page.locator("#endgameRegionsButton").textContent(),/Ember Crater/);
  await page.locator("#endgameRegionsButton").click();
  const blocked=page.locator("#regionButtons .type-earth");
  assert.equal(await blocked.isDisabled(),true);assert.match(await blocked.textContent(),/Clear Ember Crater first/);
  await page.evaluate(()=>window.showSection("adventureSection"));
  await page.locator("#adventureExpeditionsButton").click();
  assert.match(await page.locator("#expeditionPanel").textContent(),/3\/10 discoveries · 7 more needed/);
  await page.evaluate(()=>window.showSection("trainingSection"));
  await page.locator("#trainingCentreContent button").first().click();
  assert.match(await page.locator("#trainingCentreContent").textContent(),/Next training point unlocks at Level 3/);
  await page.evaluate(()=>window.showSection("bestiarySection"));
  assert.match(await page.locator(".bestiary-intro").textContent(),/72 Scanborn across 15 types/);
  assert.doesNotMatch(await page.locator(".bestiary-intro").textContent(),/evolv|baby|standalone species|standalone Scanborn/i);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("unlocked Championship retains its three-member requirement and explains missing squad members",async()=>{
 const {context,page,errors}=await fixture({regions:4,medals:[0,1,2,3]});
 try{
  await page.evaluate(()=>window.showSection("battleSection"));
  await page.locator("#battleHubEndgameTab").click();
  assert.equal(await page.locator("#battleChampionshipButton").isEnabled(),true);
  await page.locator("#battleChampionshipButton").click();
  const select=page.locator("#battleMonsterSelect").getByRole("button",{name:"SELECT SCANBORN",exact:true});
  assert.match(await page.locator("#startBattleRequirement").textContent(),/0\/3/);
  await select.first().click();
  assert.match(await page.locator("#startBattleRequirement").textContent(),/1\/3/);
  assert.equal(await page.locator("#startBattleButton").isDisabled(),true);
  await select.first().click();await select.first().click();
  assert.equal(await page.locator("#startBattleButton").isEnabled(),true);
  assert.equal(await page.locator("#startBattleRequirement").isVisible(),false);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("inventory filters, sorting and category preference survive navigation and reload without changing balances",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  const before=await saved(page);
  await page.evaluate(()=>window.showSection("inventorySection"));
  const search=page.locator("#inventorySearch"),only=page.locator("#inventoryOnly"),sort=page.locator("#inventorySort");
  await page.locator("#inventoryFilterToggle").click();
  await only.check();assert.equal(await page.locator("#inventoryList .inventory-card").count(),2);
  await sort.selectOption("quantity");
  await search.fill("charged");assert.equal(await page.locator("#inventoryList .inventory-card").count(),1);
  assert.match(await page.locator("#inventoryList").textContent(),/CHARGED ESSENCE/);
  assert.match(await page.locator("#inventoryFilterStatus").textContent(),/1 of 17/);
  await search.fill("made-up");assert.match(await page.locator("#inventoryList").textContent(),/No supplies match/);
  await search.fill("charged");
  await page.locator("#inventoryTabs button").filter({hasText:"Equipment"}).click();
  assert.equal(await search.inputValue(),"");await page.locator("#inventoryFilterToggle").click();await only.check();
  await search.fill("fang");
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>window.showSection("inventorySection"));
  assert.equal(await page.locator("#inventoryTabs button[aria-pressed=true]").textContent(),"⚔️ Equipment (0)");
  assert.equal(await search.inputValue(),"fang");assert.equal(await only.isChecked(),true);
  await page.locator("#inventoryTabs button").filter({hasText:"Supplies"}).click();
  assert.equal(await search.inputValue(),"charged");assert.equal(await sort.inputValue(),"quantity");
  assert.equal(await only.isChecked(),true);
  await page.locator("#inventoryFilterToggle").click();
  await page.locator("#inventoryClearFilters").click();assert.equal(await search.inputValue(),"");assert.equal(await only.isChecked(),false);
  assert.equal(await page.locator("#inventoryList .inventory-card").count(),17);
  assert.deepEqual(await saved(page),before);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("successful EXP use remembers recipient; reopening previews without spending; maxed recipients are excluded",async()=>{
 const {context,page,errors}=await fixture();
 try{
  const inventory=()=>page.evaluate(()=>window.showSection("inventorySection"));
  await inventory();
  const use=name=>page.locator("#inventoryList .inventory-card").filter({hasText:name}).getByRole("button",{name:"USE ON SCANBORN"});
  const chooser=page.locator("#trainingTarget");
  await use("CHARGED ESSENCE").click();
  const target=chooser.locator("select");
  const code=await target.locator("option").filter({hasText:"Fixture-1"}).getAttribute("value");
  await target.selectOption(code);await chooser.getByRole("button",{name:"Use selected items"}).click();
  const after=await saved(page);
  assert.equal(JSON.parse(after.inventory).xp_charged,19);
  await use("LESSER ESSENCE").click();assert.equal(await target.inputValue(),code);
  assert.equal(await chooser.locator("input[type=number]").inputValue(),"1");
  await page.evaluate(()=>window.showSection("homeSection"));await inventory();
  assert.equal(await chooser.isVisible(),false);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});await inventory();
  await use("LESSER ESSENCE").click();assert.equal(await target.inputValue(),code);
  assert.deepEqual(await saved(page),after);
  await page.evaluate(code=>{const monsters=JSON.parse(localStorage.getItem("monsterCollection"));monsters.find(m=>m.barcode===code).level=100;localStorage.setItem("monsterCollection",JSON.stringify(monsters));},code);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});await inventory();
  const before=await saved(page);await use("LESSER ESSENCE").click();
  assert.notEqual(await target.inputValue(),code);assert.deepEqual(await saved(page),before);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("home long-term objectives show actual discovery, species, ladders, rank and guardian goals with direct navigation",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  const before=await saved(page);
  const dashboard=page.locator("#homeLongTermObjectives");
  await dashboard.locator("summary").click();
  const rows=dashboard.locator(".home-objective-row");
  assert.equal(await rows.count(),6);
  assert.match(await rows.filter({hasText:"Lifetime discoveries"}).textContent(),/3 \/ 25/);
  assert.match(await rows.filter({hasText:"BornDex completion"}).textContent(),/\d+ \/ 72/);
  assert.match(await rows.filter({hasText:"Mythical guardians"}).textContent(),/0 \/ 4/);
  for(const bar of await rows.locator("progress").all())assert.ok(await bar.evaluate(el=>el.max>0&&el.value<=el.max));
  await rows.filter({hasText:"Mythical guardians"}).getByRole("button").click();
  assert.match(await page.locator("#inventoryTabs button[aria-pressed=true]").textContent(),/Mythical Awakening/);
  await page.evaluate(()=>window.showSection("homeSection"));
  await rows.filter({hasText:"BornDex completion"}).getByRole("button").click();assert.equal(await page.locator("#bestiarySection").isVisible(),true);
  assert.deepEqual(await saved(page),before);assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("equipment search, unequipped visibility and XP source selection preserve actual ownership and balances",async()=>{
 const {context,page,errors}=await fixture();
 try{
  await page.evaluate(()=>{
    const monsters=JSON.parse(localStorage.getItem("monsterCollection"));
    const data=JSON.parse(localStorage.getItem("monsterDiscoveryExpansion"));
    data.claims={g1:{kind:"equipment",gear:"fang",tier:4},g2:{kind:"equipment",gear:"armour",tier:0}};
    data.equipped={[monsters[0].barcode]:"g1"};
    localStorage.setItem("monsterDiscoveryExpansion",JSON.stringify(data));
    monsters.push({...monsters[1],barcode:"TEST-EXTRACTED-CRYSTAL",donated:true,capsuleXP:100,extractedEssence:"xp_charged"});
    localStorage.setItem("monsterCollection",JSON.stringify(monsters));
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  const before=await saved(page),gearBefore=await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion"));
  await page.evaluate(()=>window.showSection("inventorySection"));
  await page.locator("#inventoryTabs button").filter({hasText:"Equipment"}).click();
  const cards=page.locator("#expansionInventory .inventory-card");
  assert.equal(await cards.count(),2);
  assert.match(await cards.first().textContent(),/Legendary Power Fang/);
  await page.locator("#inventoryFilterToggle").click();
  await page.locator("#inventorySort").selectOption("low");assert.match(await cards.first().textContent(),/Common Guardian Armour/);
  await page.locator("#inventorySearch").fill("fixture-0");assert.equal(await cards.count(),1);
  assert.match(await cards.first().textContent(),/Legendary Power Fang/);
  await page.locator("#inventoryOnly").check();assert.equal(await cards.count(),0);
  await page.locator("#inventorySearch").fill("");assert.equal(await cards.count(),1);
  assert.match(await cards.first().textContent(),/Common Guardian Armour/);
  await page.locator("#inventoryTabs button").filter({hasText:"Supplies"}).click();
  const charged=page.locator("#inventoryList .inventory-card").filter({hasText:"CHARGED ESSENCE"});
  assert.match(await charged.textContent(),/OWNED: 21/);
  await charged.getByRole("button",{name:"USE ON SCANBORN"}).click();
  const picker=page.locator("#trainingTarget");
  await picker.getByRole("button",{name:"Use inventory items (20)"}).click();
  await picker.getByRole("button",{name:"Close item picker"}).click();
  await charged.getByRole("button",{name:"USE ON SCANBORN"}).click();
  await picker.getByRole("button",{name:"Use extracted crystals (1)"}).click();
  assert.match(await picker.textContent(),/100 XP \(1 owned\)/);
  assert.deepEqual(await saved(page),before);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion")),gearBefore);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("compact inventory navigation keeps all categories accessible and never changes saved progress",async()=>{
 for(const width of [320,390,430]){
  const {context,page,errors}=await fixture({width});
  try{
   const snapshot=()=>page.evaluate(()=>Object.fromEntries(["monsterCollection","monsterInventory","monsterDiscoveryExpansion","monsterHunterMissions","monsterRewardBarcodes"].map(key=>[key,localStorage.getItem(key)])));
   const before=await snapshot();
   await page.evaluate(()=>window.showSection("inventorySection"));
   const more=page.locator("#inventoryMoreToggle"),filters=page.locator("#inventoryFilterToggle");
   const card=page.locator("#inventoryList .inventory-card").first();
   assert.equal(await page.locator("#inventoryMoreTabs").isVisible(),false);
   assert.equal(await page.locator("#inventoryFilterPanel").isVisible(),false);
   const start=await page.locator("#inventorySection").boundingBox(),first=await card.boundingBox();
   assert.ok(first.y-start.y<220,"first item should appear within 220 CSS pixels of inventory heading");
   for(const button of [more,filters,page.locator('[data-inventory-category="supplies"]'),page.locator('[data-inventory-category="equipment"]')]){
    assert.ok((await button.boundingBox()).height>=44,"tap target must be at least 44px");
   }
   await filters.click();assert.equal(await filters.getAttribute("aria-expanded"),"true");
   await page.locator('[data-supply-filter="xp"]').click();
   await page.locator("#inventoryOnly").check();
   assert.equal(await page.locator("#inventoryList .inventory-card").count(),2);
   await filters.click();assert.equal(await filters.getAttribute("aria-expanded"),"false");
   assert.match(await filters.textContent(),/Filters \(2\)/);
   assert.match(await page.locator("#inventoryFilterStatus").textContent(),/2 of 7 supply types/);
   await more.click();
   assert.equal(await page.locator("#inventoryMoreTabs button").count(),4);
   for(const category of ["essence","relic","secret","skin"]){
    if(await more.getAttribute("aria-expanded")==="false")await more.click();
    await page.locator('[data-inventory-category="'+category+'"]').click();
    assert.equal(await more.getAttribute("aria-expanded"),"false");
    assert.equal(await page.locator('[data-inventory-category="'+category+'"]').getAttribute("aria-pressed"),"true");
    assert.equal(await page.locator("#inventoryTools").isVisible(),false);
    assert.equal(await page.locator("#expansionInventory").isVisible(),true);
    assert.equal(await page.evaluate(()=>document.activeElement.id),"inventoryMoreToggle");
   }
   await page.locator('[data-inventory-category="supplies"]').click();
   assert.equal(await page.locator("#inventoryList .inventory-card").count(),2);
   assert.match(await filters.textContent(),/Filters \(2\)/);
   await filters.click();await page.locator("#inventoryClearFilters").click();await filters.click();
   assert.equal(await page.locator("#inventoryList .inventory-card").count(),17);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
   assert.deepEqual(await snapshot(),before);
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});

async function seedReadyMissions(page){
 await page.evaluate(()=>{
   const d=new Date(),day=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
   localStorage.setItem("monsterHunterMissions",JSON.stringify({day,scans:5,wins:3,evolutions:0,lifetimeWins:3,claimed:[],achievements:[],seekerXP:0,seekerClaimedRank:1}));
   localStorage.setItem("monsterHunterEconomy","50");
 });
 await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
 await page.evaluate(()=>window.showSection("missionsSection"));
}
const missionBalances=page=>page.evaluate(()=>({missions:JSON.parse(localStorage.getItem("monsterHunterMissions")),coins:JSON.parse(localStorage.getItem("monsterHunterEconomy"))}));

test("claim all collects only ready mission rewards once and restores hidden closest achievements",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  await seedReadyMissions(page);const before=await missionBalances(page);
  const claim=page.locator("#missionsClaimAll");
  assert.match(await claim.textContent(),/Claim all 3 ready rewards · 150 HC/);
  // Closest achievements can be used even when the selected filter hides their cards.
  await page.locator('#missionsFilters [data-missions-filter="claimed"]').click();
  assert.equal(await page.locator('#missionsList [data-mission-status="ready"]:visible').count(),0);
  await page.locator("#missionsClosest button").first().click();
  assert.equal(await page.locator('#missionsFilters [data-missions-filter="all"]').getAttribute("aria-pressed"),"true");
  assert.equal(await page.locator('#missionsList [data-mission-status="ready"]:visible').count(),3);
  assert.deepEqual(await missionBalances(page),before);
  const bounds=await claim.boundingBox();assert.ok(bounds.height>=44&&bounds.x>=0&&bounds.x+bounds.width<=321);
  await claim.click();
  assert.match(await page.locator(".reward-dialog").textContent(),/150 Honour Coins.*3 mission rewards collected/s);
  await page.locator(".reward-dialog button").click();
  const after=await missionBalances(page);
  assert.equal(after.coins,before.coins+150);
  assert.deepEqual([...after.missions.claimed].sort(),["dailyEvolve","dailyScan","dailyWin"]);
  assert.deepEqual(after.missions.achievements,before.missions.achievements);
  assert.equal(await claim.isVisible(),false);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>window.showSection("missionsSection"));assert.equal(await claim.isVisible(),false);
  assert.deepEqual(await missionBalances(page),after);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("failed bulk mission coin save restores every claim and does not show a success celebration",async()=>{
 const {context,page,errors}=await fixture();
 try{
  await seedReadyMissions(page);const before=await missionBalances(page);
  await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){if(key==="monsterHunterEconomy")throw Error("Synthetic coin write failure");return original.call(this,key,value);};
  });
  await page.locator("#missionsClaimAll").click();
  assert.match(await page.locator("#missionsStatus").textContent(),/claims remain available/);
  assert.equal(await page.locator(".reward-dialog").count(),0);
  assert.deepEqual(await missionBalances(page),before);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>window.showSection("missionsSection"));
  assert.match(await page.locator("#missionsClaimAll").textContent(),/150 HC/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("Adventure quick destinations and remembered return link keep the original progression gates",async()=>{
 const {context,page,errors}=await fixture({width:320,regions:1,medals:[0]});
 try{
  const before=await saved(page),progress=await page.evaluate(()=>({region:localStorage.getItem("monsterRegionProgress"),expansion:localStorage.getItem("monsterDiscoveryExpansion")}));
  await page.evaluate(()=>window.showSection("adventureSection"));
  assert.equal(await page.locator("#adventureQuickNav").isVisible(),false);
  await page.locator("#adventureExpeditionsButton").click();
  const nav=page.locator("#adventureQuickNav");assert.equal(await nav.isVisible(),true);
  assert.equal(await nav.locator('[aria-current="page"]').textContent(),"Expeditions");
  for(const button of await nav.locator("button").all()){const box=await button.boundingBox();assert.ok(box.height>=44&&box.x>=0&&box.x+box.width<=321);}
  await nav.getByRole("button",{name:"Regions",exact:true}).click();
  assert.equal(await page.locator("#adventureRegions").isVisible(),true);
  assert.equal(await page.locator("#adventureRegionCards .region-locked button").first().isDisabled(),true);
  assert.equal(await nav.getByRole("button",{name:"Habitats",exact:true}).count(),0);
  await page.evaluate(()=>window.showSection("homeSection"));
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>window.showSection("adventureSection"));
  assert.equal(await page.locator("#adventureMenu").isVisible(),true);
  await page.getByRole("button",{name:"Return to Elemental Regions"}).click();
  assert.equal(await page.locator("#adventureRegions").isVisible(),true);
  await nav.getByRole("button",{name:"Trials",exact:true}).click();
  assert.equal(await page.locator("#adventureStory").isVisible(),true);
  assert.deepEqual(await saved(page),before);
  assert.deepEqual(await page.evaluate(()=>({region:localStorage.getItem("monsterRegionProgress"),expansion:localStorage.getItem("monsterDiscoveryExpansion")})),progress);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("victory quick overview reflects saved coin and Seeker EXP rewards with expandable detail",async()=>{
 const {context,page,errors}=await fixture({highLevel:true,width:320});
 try{
  await page.evaluate(()=>localStorage.setItem("monsterHunterEconomy","50"));
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  const before=await missionBalances(page);
  await openBattle(page);
  await page.locator("#battleMonsterSelect .battle-select-card").filter({hasText:"Level 99"}).getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
  await page.locator("#startBattleButton").click();
  await page.locator("#battleArena").waitFor({state:"visible"});
  const attack=page.locator("#attackButton"),result=page.locator("#battleResult");
  for(let i=0;i<6&&!await result.isVisible();i++){
    await attack.click();await page.waitForFunction(()=>document.getElementById("battleResult").style.display==="block"||!document.getElementById("attackButton").disabled);
  }
  await result.waitFor({state:"visible"});
  assert.match(await page.locator("#battleResultTitle").textContent(),/VICTORY/);
  assert.match(await page.locator("#battleResultContext").textContent(),/Standard Arena · Battle 1\/400/);
  const overview=page.locator("#battleResultOverview"),after=await missionBalances(page);
  assert.equal(await overview.locator(".battle-result-metric").count(),4);
  assert.match(await overview.locator(".battle-result-metric").filter({hasText:"Honour Coins"}).textContent(),new RegExp("\\+"+(after.coins-before.coins)+" HC"));
  assert.match(await overview.locator(".battle-result-metric").filter({hasText:"Seeker EXP"}).textContent(),new RegExp("\\+"+(after.missions.seekerXP-before.missions.seekerXP)));
  assert.match(await overview.locator(".battle-result-metric").filter({hasText:"Squad EXP"}).textContent(),/\+\d+/);
  const detail=page.locator("#battleRewardSummary");assert.equal(await detail.evaluate(el=>el.open),false);
  await detail.locator("summary").click();assert.match(await detail.textContent(),/Total EXP awarded|MAX LEVEL/);
  const savedResult=await missionBalances(page);
  await page.locator("#battleNextStepsActions").getByRole("button",{name:"View mission rewards"}).click();
  assert.equal(await page.locator("#missionsSection").isVisible(),true);
  assert.deepEqual(await missionBalances(page),savedResult);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("guest progress creates an automatic checkpoint while offline, with separate latest and previous recovery exports",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  const prior=await page.evaluate(()=>localStorage.getItem("monsterHunterRecovery"));
  assert.ok(prior);
  await context.setOffline(true);
  await page.locator("#connectionStatus").waitFor({state:"visible"});
  assert.match(await page.locator("#connectionStatus").textContent(),/Offline/);
  await openCollection(page);
  await page.locator("#collectionList .monster-card").filter({hasText:"Fixture-0"}).getByRole("button",{name:"View details"}).click();
  await page.locator("#collectionProfile").getByRole("textbox",{name:"Scanborn nickname"}).fill("Offline rename");
  await page.locator("#collectionProfile").getByRole("button",{name:"SAVE NICKNAME"}).click();
  await page.waitForFunction(()=>JSON.parse(JSON.parse(localStorage.getItem("monsterHunterRecovery")).data.monsterCollection).some(m=>m.nickname==="Offline rename"),null,{timeout:5000});
  const current=await page.evaluate(()=>localStorage.getItem("monsterHunterRecovery"));
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterHunterRecoveryPrevious")),prior);
  await page.evaluate(()=>window.showSection("settingsSection"));
  assert.match(await page.locator("#latestRecoveryInfo").textContent(),/3 Scanborn.*available/);
  assert.match(await page.locator("#previousRecoveryInfo").textContent(),/3 Scanborn.*available/);
  assert.equal(await page.locator("#retryCloudSave").isVisible(),false);
  assert.match(await page.locator("#recoveryCloudStatus").textContent(),/Guest progress/);
  await page.evaluate(()=>Object.defineProperty(navigator,"share",{value:undefined,configurable:true}));
  for(const [id,raw,filename] of [["exportLatestRecoveryButton",current,"scanborn-recovery-latest.json"],["exportRecoveryButton",prior,"scanborn-recovery-previous.json"]]){
    const event=page.waitForEvent("download");
    await page.locator("#"+id).click();
    const download=await event;assert.equal(download.suggestedFilename(),filename);
    assert.equal(await readFile(await download.path(),"utf8"),raw);
  }
  await page.evaluate(()=>localStorage.setItem("monsterHunterRecovery","{corrupt"));
  await page.locator("#createRecoveryCheckpoint").click();
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterHunterRecovery")),current);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterHunterRecoveryPrevious")),prior);
  const before=await saved(page);
  await context.setOffline(false);
  await page.locator("#connectionStatus").waitFor({state:"hidden"});
  assert.deepEqual(await saved(page),before);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("First Hunt checklist tracks the real starter and tutorial without granting repeat rewards",async()=>{
 const {context,page,errors}=await fixture({count:0,beginner:true,width:320});
 try{
  await page.locator("#scanFirstHunt").click();
  await acknowledgeDiscovery(page);
  await page.locator("#monsterPanel").getByRole("button",{name:"Continue",exact:true}).click();
  const guide=page.locator("#newSeekerGuide");
  await guide.waitFor({state:"visible"});
  assert.equal(await page.locator("#newSeekerProgress").textContent(),"1 of 3 steps complete");
  assert.match(await page.locator("#newSeekerRetail").textContent(),/starter does not count/);
  const initial=await saved(page);
  assert.equal(JSON.parse(initial.collection).length,1);
  await guide.getByRole("button",{name:"Start first battle"}).click();
  await page.locator("#firstBattleTip").waitFor({state:"visible"});
  assert.match(await page.locator("#firstBattleTip").textContent(),/Signal/);
  assert.deepEqual(await saved(page),initial);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("experienced players can search help and reopen or dismiss the checklist without modifying saves",async()=>{
 const {context,page,errors}=await fixture({beginner:true,lifetimeWins:2,width:320});
 try{
  assert.equal(await page.locator("#newSeekerGuide").isVisible(),false);
  const initial=await saved(page);
  await page.locator('#mainGameNav [data-section="moreSection"]').click();
  await page.getByRole("button",{name:"Help & tips"}).click();
  const help=page.locator("#helpSection");
  await help.waitFor({state:"visible"});
  const field=help.getByRole("searchbox",{name:"Search help"});
  await field.fill("camera permission");
  assert.equal(await help.locator("details:visible").count(),1);
  assert.match(await help.locator("details:visible").textContent(),/Scanning & energy/);
  await field.fill("not-a-topic");
  assert.match(await help.locator("#gameHelpStatus").textContent(),/No matching topics/);
  await help.getByRole("button",{name:"Clear",exact:true}).click();
  assert.equal(await help.locator("details:visible").count(),8);
  assert.equal(await help.getByText("Eggs & Habitats",{exact:true}).isVisible(),true);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  await help.getByRole("button",{name:"Show my beginner checklist"}).click();
  await page.locator("#newSeekerGuide").waitFor({state:"visible"});
  assert.equal(await page.locator("#newSeekerProgress").textContent(),"3 of 3 steps complete");
  await page.locator("#newSeekerDismiss").click();
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  assert.equal(await page.locator("#newSeekerGuide").isVisible(),false);
  assert.deepEqual(await saved(page),initial);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("secondary screens return to their actual origin, keep nested history, and focus a labelled section",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  const initial=await saved(page);
  await page.getByRole("button",{name:"Explore Adventure",exact:true}).click();
  assert.equal(await page.locator("#secondaryBackButton").textContent(),"‹ Back to Home");
  assert.equal(await page.evaluate(()=>document.activeElement.id),"adventureSection");
  assert.equal(await page.locator("#adventureSection").getAttribute("aria-label"),"Adventure");
  await page.locator("#secondaryBackButton").click();
  await page.locator("#homeSection").waitFor({state:"visible"});
  await page.locator('#mainGameNav [data-section="moreSection"]').click();
  await page.getByRole("button",{name:"Help & tips"}).click();
  await page.locator("#gameHelpSearch").fill("training");
  await page.locator("#helpSection").getByRole("button",{name:"Open Training Centre"}).click();
  assert.equal(await page.locator("#secondaryBackButton").textContent(),"‹ Back to Help & tips");
  await page.locator("#secondaryBackButton").click();
  await page.locator("#helpSection").waitFor({state:"visible"});
  assert.equal(await page.locator("#secondaryBackButton").textContent(),"‹ Back to menu");
  await page.locator("#secondaryBackButton").click();
  await page.locator("#moreSection").waitFor({state:"visible"});
  assert.deepEqual(await saved(page),initial);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("high contrast persists and empty collection/inventory states provide usable recovery actions",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  const initial=await saved(page);
  await page.evaluate(()=>window.showSection("settingsSection"));
  await page.locator("#accessibilityHighContrast").check();
  assert.ok(await page.locator("html").evaluate(el=>el.classList.contains("scanborn-high-contrast")));
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  assert.ok(await page.locator("html").evaluate(el=>el.classList.contains("scanborn-high-contrast")));
  await openCollection(page);
  await page.locator("#collectionSearch").fill("no-such-monster");
  assert.equal(await page.locator("#collectionFilterStatus").textContent(),"0 of 3 active Scanborn match");
  await page.getByRole("button",{name:"Clear collection filters"}).click();
  assert.equal(await page.locator("#collectionFilterStatus").textContent(),"3 of 3 active Scanborn match");
  assert.equal(await page.evaluate(()=>document.activeElement.id),"collectionSearch");
  await page.locator("#reserveMonstersButton").click();
  await page.getByRole("button",{name:"View active Scanborn"}).click();
  assert.equal(await page.locator("#collectionList .monster-card").count(),3);
  await page.evaluate(()=>window.showSection("inventorySection"));
  await page.locator("#inventorySearch").fill("no-such-item");
  await page.getByRole("button",{name:"Reset supply filters"}).click();
  assert.equal(await page.locator("#inventorySearch").inputValue(),"");
  await page.locator('#inventoryTabs [data-inventory-category="equipment"]').click();
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.inventoryCategory),"equipment");
  await page.locator("#expansionInventory .game-empty-state").getByRole("button",{name:"Open Rift Scanner"}).click();
  await page.locator("#scannerSection").waitFor({state:"visible"});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  assert.deepEqual(await saved(page),initial);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("camera permission failure offers clear recovery without leaving fullscreen camera or modifying progress",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  const initial=await saved(page);
  await page.evaluate(()=>{
    window.Html5Qrcode=class{getState(){return 1;}clear(){}async stop(){}async start(){throw new DOMException("Permission denied","NotAllowedError");}};
    window.showSection("scannerSection");
  });
  await page.locator("#startButton").click();
  await page.locator("#status").filter({hasText:"Camera access was denied"}).waitFor({state:"visible"});
  assert.match(await page.locator("#status").textContent(),/browser settings.*upload a photo/);
  assert.equal(await page.locator("#scannerSection").evaluate(el=>el.classList.contains("scanner-fullscreen")),false);
  assert.ok(await page.locator("#scannerPhotoButton").isVisible());
  assert.deepEqual(await saved(page),initial);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("BornDex compares different owned families, actual stats and training progress without save changes",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  await openCollection(page);
  const initial=await saved(page);
  await page.locator("#collectionList .monster-card").filter({hasText:"Fixture-0"}).getByRole("button",{name:"View details"}).click();
  const compare=page.locator(".monster-duplicate-comparison");
  await compare.locator("summary").click();
  assert.equal(await compare.getByLabel("Comparison group").inputValue(),"family");
  await compare.getByLabel("Comparison group").selectOption("all");
  await compare.getByLabel("Compare with Scanborn").selectOption({label:await compare.getByLabel("Compare with Scanborn").locator("option").filter({hasText:"Fixture-1"}).textContent()});
  assert.match(await compare.locator("table").textContent(),/Fixture-1/);
  assert.match(await compare.locator("table").textContent(),/Special Attack/);
  assert.match(await compare.locator("table").textContent(),/Training points/);
  assert.match(await compare.locator("table").textContent(),/EXP to next level/);
  assert.ok((await compare.locator("table tbody tr").filter({has:page.getByRole("rowheader",{name:"Speed",exact:true})}).textContent()).includes("("));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  assert.deepEqual(await saved(page),initial);assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("fill squad keeps manual lead, sorting and manual swaps only reorder the selected team",async()=>{
 const {context,page,errors}=await fixture({count:6,width:320});
 try{
  await openBattle(page);
  const initial=await saved(page);
  const presets=await page.evaluate(()=>localStorage.getItem("scanbornBattleSquadPresets"));
  await page.locator("#battleMonsterSelect .battle-select-card").first().getByRole("button",{name:"SELECT SCANBORN"}).click();
  await page.locator("#squadOrderToggle").click();
  const order=page.locator("#squadOrderList .squad-order-row strong");
  const lead=await order.first().textContent();
  await page.locator("#squadQuickToggle").click();
  await page.locator("#quickSquadFill").click();
  assert.equal(await order.count(),3);
  assert.equal(await order.first().textContent(),lead);
  const members=(await order.allTextContents()).map(t=>t.split(": ")[1]).sort();
  await page.locator("#squadOrderToggle").click();
  await page.locator("#squadOrderSpeed").click();
  assert.deepEqual((await order.allTextContents()).map(t=>t.split(": ")[1]).sort(),members);
  const beforeSwap=await order.allTextContents();
  await page.locator("#squadOrderList .squad-order-row").nth(1).getByRole("button",{name:/Move earlier/}).click();
  assert.equal((await order.first().textContent()).split(": ")[1],beforeSwap[1].split(": ")[1]);
  assert.match(await page.locator("#squadOrderStatus").textContent(),/Only battle order changed/);
  await page.locator("#squadOrderStrength").click();
  assert.deepEqual((await order.allTextContents()).map(t=>t.split(": ")[1]).sort(),members);
  assert.ok(await page.locator("#quickSquadFill").isDisabled());
  assert.equal(await page.evaluate(()=>localStorage.getItem("scanbornBattleSquadPresets")),presets);
  assert.deepEqual(await saved(page),initial);assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("Training Centre searches the owned roster and opens an explicit EXP preview without spending items",async()=>{
 const {context,page,errors}=await fixture({count:5,width:320});
 try{
  const initial=await saved(page);
  await page.evaluate(()=>window.showSection("trainingSection"));
  await page.getByRole("searchbox",{name:"Find a Scanborn to train"}).fill("Fixture-3");
  assert.equal(await page.locator(".training-roster button:visible").count(),1);
  await page.locator(".training-roster button:visible").click();
  await page.getByRole("button",{name:"Use EXP",exact:true}).click();
  await page.locator(".exp-upgrade:visible").getByRole("button",{name:/Recommended/}).click();
  await page.locator("#trainingTarget").waitFor({state:"visible"});
  assert.match(await page.locator("#trainingTarget").textContent(),/Fixture-3|Level 4/);
  assert.deepEqual(await saved(page),initial);assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("expedition preview, Home progress, and completed reward remain tied to saved unique discoveries",async()=>{
 const {context,page,errors}=await fixture({count:10,width:320});
 try{
  await page.evaluate(()=>window.showSection("adventureSection"));
  await page.locator("#adventureExpeditionsButton").click();
  const route=page.locator("#expeditionPanel article").filter({has:page.getByText("Coastal Search",{exact:true})});
  const chooser=route.getByLabel("Choose a Scanborn for Coastal Search");
  await chooser.selectOption({label:await chooser.locator("option").filter({hasText:"Fixture-1"}).textContent()});
  assert.match(await route.locator(".expedition-preview").textContent(),/Requires 4 new discoveries.*Specialisation saves 1/);
  await route.getByRole("button",{name:"START EXPEDITION"}).click();
  const active=page.locator(".adventure-active-route");
  assert.match(await active.textContent(),/0\/4 discoveries · 4 more needed/);
  assert.ok(await active.getByRole("button",{name:"CLAIM EXPEDITION REWARD"}).isDisabled());
  await page.locator('#mainGameNav [data-section="homeSection"]').click();
  await page.locator("#homeExpeditionTracker").waitFor({state:"visible"});
  assert.match(await page.locator("#homeExpeditionProgressText").textContent(),/0\/4 discoveries · 4 to go/);
  // Simulate restoring a valid collection containing four additional unique discoveries.
  await page.evaluate(()=>{
    const owned=JSON.parse(localStorage.getItem("monsterCollection"));
    for(let i=10;i<14;i++){
      const body="98"+String(i).padStart(10,"0");
      const check=(10-[...body].reduce((sum,d,j)=>sum+Number(d)*(j%2?3:1),0)%10)%10;
      owned.push({...owned[0],barcode:body+check,nickname:"New-"+i});
    }
    localStorage.setItem("monsterCollection",JSON.stringify(owned));
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeExpeditionTracker").waitFor({state:"visible"});
  assert.match(await page.locator("#homeExpeditionProgressText").textContent(),/4\/4 discoveries · Reward ready/);
  const before=JSON.parse((await saved(page)).inventory);
  await page.locator("#homeExpeditionOpen").click();
  await active.getByRole("button",{name:"CLAIM EXPEDITION REWARD"}).click();
  await page.locator(".expedition-notice").filter({hasText:"Coastal Search completed"}).waitFor({state:"visible"});
  const after=JSON.parse((await saved(page)).inventory);
  assert.equal(after.potion,(before.potion||0)+2);
  const expansion=await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")));
  assert.equal(expansion.expedition,null);assert.equal(expansion.expeditionHistory.total,1);
  assert.equal(await page.locator(".adventure-active-route").count(),0);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("club activity filtering and member order use the verified snapshot, then hide shared details after failure",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  const initial=await saved(page);
  await page.evaluate(async()=>{
    const {createHunterClubs}=await import("/hunter-clubs.mjs");
    window.showSection("hunterClubsSection");
    document.getElementById("hunterClubPanel").hidden=false;
    document.getElementById("hunterClubSignIn").hidden=true;
    const find=id=>document.getElementById(id);
    const state=window.__clubFixture={reads:0,fail:false};
    const now=new Date();
    const club={name:"Test Scouts",inviteCode:"TEST123",count:9,goal:20,endsAt:new Date(now.getTime()+90000000).toISOString(),
      members:[{name:"Leader",leader:true,you:true,count:2},{name:"Scout",leader:false,you:false,count:7}],
      activity:[{kind:"member_joined",actor:"Scout",occurredAt:now.toISOString()},{kind:"scan_goal_completed",actor:null,occurredAt:now.toISOString()},{kind:"boss_defeated",actor:null,occurredAt:now.toISOString()}]};
    state.api=createHunterClubs({find,request:async(action)=>{if(action!=="read")throw Error("Unexpected mutation");state.reads++;if(state.fail)throw Error("Mock network failure");return club;},copy:async()=>{},pageUrl:location.href,confirmLeave:()=>false,defaultName:()=>"Test Seeker",onMembership:()=>{},onJoin:()=>{}});
    await state.api.refresh();
  });
  assert.match(await page.locator("#hunterClubRemaining").textContent(),/11 distinct discoveries remaining/);
  assert.equal(await page.locator(".club-goal-card").isVisible(),true);
  assert.equal(await page.locator(".club-member-card").isVisible(),true);
  assert.equal(await page.locator(".club-goal-card").evaluate(el=>Boolean(el.compareDocumentPosition(document.getElementById("clubActivityHeading"))&Node.DOCUMENT_POSITION_FOLLOWING)),true);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.match(await page.locator("#hunterClubPersonal").textContent(),/Your contributions: 2 · 2 current club members/);
  await page.locator("#clubActivityFilter").selectOption("boss_defeated");
  assert.equal(await page.locator("#clubActivityList li").count(),1);
  assert.match(await page.locator("#clubActivityList").textContent(),/Abyssalord/);
  await page.locator("#hunterClubMemberSort").selectOption("discoveries");
  assert.match(await page.locator("#hunterClubRoster li").first().textContent(),/Scout/);
  assert.equal(await page.evaluate(()=>window.__clubFixture.reads),1);
  await page.evaluate(()=>{window.__clubFixture.fail=true;});
  await page.locator("#hunterClubRefresh").click();
  assert.match(await page.locator("#hunterClubStatus").textContent(),/Shared details are hidden until you refresh/);
  assert.equal(await page.locator("#hunterClubDetails").isVisible(),false);
  assert.equal(await page.locator("#hunterClubRestricted").isVisible(),true);
  assert.equal(await page.locator("#hunterClubRestrictedLeave").isVisible(),true);
  assert.equal(await page.locator("#hunterClubCode").inputValue(),"");
  assert.equal(await page.locator("#hunterClubName").textContent(),"");
  assert.equal(await page.locator("#hunterClubRoster li").count(),0);
  assert.equal(await page.locator("#clubActivityList li").count(),0);
  assert.equal(await page.evaluate(()=>window.__clubFixture.reads),2);
  // A successful refresh can restore the currently eligible shared state, not
  // a retained stale snapshot. The leave escape hatch remains present if restricted.
  await page.evaluate(()=>{window.__clubFixture.fail=false;});
  await page.locator("#hunterClubRefresh").click();
  assert.equal(await page.locator("#hunterClubDetails").isVisible(),true);
  assert.equal(await page.locator("#hunterClubRestricted").isVisible(),false);
  assert.equal(await page.locator("#hunterClubCode").inputValue(),"TEST123");
  assert.equal(await page.evaluate(()=>window.__clubFixture.reads),3);
  assert.deepEqual(await saved(page),initial);assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("community hunt reports remaining discoveries, verified reset information and a recoverable refresh failure",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  const initial=await saved(page);
  await page.evaluate(async()=>{
    const {createCommunityHunt}=await import("/community-hunt.mjs");
    document.getElementById("homeSection").style.display="none";
    document.getElementById("communityHuntSection").style.display="block";
    const state=window.__huntFixture={reads:0,fail:false};
    const now=Date.now();
    state.api=createCommunityHunt({find:id=>document.getElementById(id),read:async()=>{state.reads++;if(state.fail)throw Error("Mock network failure");return{type:"fire",count:12,goal:25,personalCount:3,endsAt:new Date(now+7200000).toISOString(),badges:[]};},contribute:async()=>{throw Error("Unexpected mutation");},share:{},huntLink:location.href});
    await state.api.refresh();
  });
  assert.match(await page.locator("#communityHuntRemaining").textContent(),/13 more distinct Fire discoveries needed/);
  assert.equal(await page.locator(".hunt-goal-card").isVisible(),true);
  assert.equal(await page.locator(".hunt-share-card").isVisible(),true);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.match(await page.locator("#communityHuntPersonal").textContent(),/3/);
  assert.match(await page.locator("#communityHuntSnapshot").textContent(),/Last verified:.*hours until reset at verification/);
  assert.equal(await page.evaluate(()=>window.__huntFixture.reads),1);
  await page.evaluate(()=>{window.__huntFixture.fail=true;});
  await page.locator("#communityHuntRefresh").click();
  assert.match(await page.locator("#communityHuntStatus").textContent(),/unavailable/);
  assert.equal(await page.locator("#communityHuntDetails").isVisible(),false);
  assert.equal(await page.locator("#communityHuntRefresh").isEnabled(),true);
  assert.deepEqual(await saved(page),initial);assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("daily play distinguishes UTC barcode reset and local mission reset and refreshes after midnight",async()=>{
 const {context,page,errors}=await fixture({count:3,timezoneId:"America/New_York"});
 try{
  // Set the browser date without altering any game rule or grant.
  await page.clock.setFixedTime(new Date("2026-12-16T23:55:00Z"));
  await page.evaluate(()=>{
   const d=new Date(),day=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
   localStorage.setItem("monsterHunterMissions",JSON.stringify({day,scans:1,wins:0,evolutions:0,claimed:[],achievements:[],lifetimeWins:0}));
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.locator("#homeDailyDashboard summary").click();
  assert.match(await page.locator("#homeDailyResetInfo").innerText(),/Mission reset in 5h 05m.*local midnight.*Barcode reset in 0h 05m.*00:00 UTC/);
  assert.match(await page.locator("#homeDailySummary").innerText(),/1\/3 complete.*1 to claim/);
  assert.match(await page.locator("#homeDailyStreak").innerText(),/1\/3/);
  await page.locator("#homeDailyAction").click();
  assert.equal(await page.locator("#missionsSection").isVisible(),true);
  assert.equal(await page.locator('[data-mission-id="dailyEvolve"] button').evaluate(el=>document.activeElement===el),true);
  await page.evaluate(()=>showSection("homeSection"));
  await page.clock.setFixedTime(new Date("2026-12-17T00:05:00Z"));
  await page.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
  assert.match(await page.locator("#homeDailySummary").innerText(),/1\/3 complete/,"UTC midnight must not reset local missions");
  assert.match(await page.locator("#homeDailyResetInfo").innerText(),/Mission reset in 4h 55m.*Barcode reset in 23h 55m/);
  await page.clock.setFixedTime(new Date("2026-12-17T05:05:00Z"));
  await page.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
  assert.match(await page.locator("#homeDailySummary").innerText(),/0\/3 complete/);
  assert.match(await page.locator("#homeDailyAction").innerText(),/Continue scanning/);
  assert.equal(await page.locator("#homeDailyMissionsButton").getAttribute("data-reward-ready"),null);
  await page.locator("#homeDailyAction").click();
  assert.equal(await page.locator("#scannerSection").isVisible(),true);
  assert.match(await page.locator("#scannerDailyResetInfo").innerText(),/00:00 UTC/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Squad Compare counts both types once and keeps bonuses tied to primary types",async()=>{
 const {context,page,errors}=await fixture({count:3,width:320,height:568});
 try{
  await page.evaluate(()=>{
   const roster=JSON.parse(localStorage.getItem("monsterCollection"));
   const names=[["Prismwing","light"],["Gearmantis","metal"],["Emberfang","fire"]];
   roster.forEach((m,i)=>Object.assign(m,{name:names[i][0],nickname:names[i][0],familyId:names[i][1],level:35}));
   localStorage.setItem("monsterCollection",JSON.stringify(roster));
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await openBattle(page);
  const before=await saved(page);
  const cards=page.locator("#battleMonsterSelect .battle-select-card");
  for(const name of ["Prismwing","Gearmantis","Emberfang"]){
   await cards.filter({hasText:name}).getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
  }
  await page.locator("#squadOrderToggle").click();
  await page.locator("#squadComparison summary").first().click();
  const list=page.locator("#squadComparisonList");
  const details=list.locator(".squad-comparison-card > p");
  assert.match(await details.nth(0).innerText(),/Light \/ Insect/);
  assert.match(await details.nth(1).innerText(),/Metal \/ Insect/);
  assert.match(await details.nth(2).innerText(),/Pyro/);
  assert.match(await list.locator(".squad-comparison-note").innerText(),/4 elemental types/);
  assert.match(await list.locator(".squad-strength-guide").innerText(),/Three different primary types provide Elemental Balance/);
  assert.match(await page.locator("#nextBattleStrengths").textContent(),/4 allied elements/);
  assert.equal(await list.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  assert.deepEqual(await saved(page),before);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("exact opponent preview and kit comparison match battle, and next battle restores the same squad without starting",async()=>{
 const {context,page,errors}=await fixture({count:3,highLevel:true,width:390});
 try{
  await openBattle(page);
  const cards=page.locator("#battleMonsterSelect .battle-select-card");
  await cards.filter({hasText:"Level 99"}).getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
  await cards.filter({hasText:"Level 2"}).getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
  const order=page.locator("#squadOrderList .squad-order-row strong"),beforeOrder=await order.allTextContents();
  assert.equal(beforeOrder.length,2);
  await page.locator("#nextBattleMatchups summary").click();
  const opponent=await page.locator("#nextBattleMatchupList article strong").first().innerText();
  const name=opponent.match(/Opening opponent: (.+?) · Lv /)[1];
  assert.match(await page.locator("#nextBattleMatchupList").innerText(),/Equipped attack counters/);
  await page.locator("#squadOrderToggle").click();
  await page.locator("#squadComparison summary").first().click();
  await page.locator(".squad-kit-details summary").first().click();
  assert.match(await page.locator(".squad-kit-details").first().innerText(),/No held item.*Signal.*% hit/s);
  const prefs=await page.evaluate(()=>localStorage.getItem("scanbornBattleSquadPresets"));
  await page.locator("#startBattleButton").click();
  await page.locator("#battleArena").waitFor({state:"visible"});
  assert.ok((await page.locator("#enemyBattleMonster").innerText()).includes(name));
  const result=page.locator("#battleResult");
  for(let i=0;i<6&&!await result.isVisible();i++){await page.locator("#attackButton").click();await page.waitForFunction(()=>document.getElementById("battleResult").style.display==="block"||!document.getElementById("attackButton").disabled);}
  await result.waitFor({state:"visible"});
  assert.match(await page.locator("#battleResultTitle").innerText(),/VICTORY/);
  const rewardState=await missionBalances(page),save=await saved(page);
  await page.locator("#battleNextStepsActions").getByRole("button",{name:"Prepare next with same squad"}).click();
  assert.equal(await page.locator("#battleArena").isVisible(),false);
  assert.equal(await page.locator("#battleSquadPicker").isVisible(),true);
  assert.deepEqual(await order.allTextContents(),beforeOrder);
  assert.match(await page.locator("#nextBattleOpponent").innerText(),/Standard Battle 2\/400/);
  assert.deepEqual(await missionBalances(page),rewardState);assert.deepEqual(await saved(page),save);
  assert.equal(await page.evaluate(()=>localStorage.getItem("scanbornBattleSquadPresets")),prefs);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("The United Signal opens from Battles and shows the trial roster and equipment reward",async()=>{
 const {context,page,errors}=await fixture({lifetimeWins:1,count:3});
 try{
  await page.evaluate(()=>window.showSection("battleSection"));
  await page.locator("#battleHubSpecialTab").click();
  await page.locator("#signalTrialsButton").click();
  assert.match(await page.locator("#adventureStoryHeading").innerText(),/The United Signal.*Optional trials/i);
  assert.equal(await page.locator("#lostChartLaunch").isVisible(),false);
  await page.locator("#adventureStoryBody").getByRole("button",{name:"Challenge Riven's first challenge",exact:true}).first().click();
  assert.match(await page.locator("#nextBattleOpponent").innerText(),/Signal trial · Riven's first challenge.*Level 5/);
  await page.locator("#squadBriefingMore summary").click();
  assert.match(await page.locator("#nextBattleMilestone").innerText(),/No Standard or Rival ladder milestone/);
  assert.match(await page.locator("#nextBattleRewards").innerText(),/First successful completion unlocks/);
  await page.locator("#nextBattleMatchups summary").click();
  assert.match(await page.locator("#nextBattleMatchupList").innerText(),/Opening opponent:.*Lv 5/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("repeat training retains its chosen opponent level and squad on the preparation screen",async()=>{
 const {context,page,errors}=await fixture({count:2,highLevel:true});
 try{
  await page.evaluate(()=>{
    const key="monsterDiscoveryExpansion",data=JSON.parse(localStorage.getItem(key));data.standardCleared=400;localStorage.setItem(key,JSON.stringify(data));
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await openBattle(page);
  await page.locator("#ladderReplayStage").selectOption("4");
  await page.locator("#battleMonsterSelect .battle-select-card").filter({hasText:"Level 99"}).getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
  await page.locator("#startBattleButton").click();
  const result=page.locator("#battleResult");
  for(let i=0;i<6&&!await result.isVisible();i++){await page.locator("#attackButton").click();await page.waitForFunction(()=>document.getElementById("battleResult").style.display==="block"||!document.getElementById("attackButton").disabled);}
  await result.waitFor({state:"visible"});
  assert.match(await page.locator("#battleResultTitle").innerText(),/VICTORY/);
  await page.locator("#battleNextStepsActions").getByRole("button",{name:"Replay with same squad"}).click();
  assert.equal(await page.locator("#ladderReplayStage").inputValue(),"4");
  assert.match(await page.locator("#nextBattleOpponent").innerText(),/Replay \/ practice.*Opponent level 1/);
  assert.equal(await page.locator("#squadOrderList .squad-order-row").count(),1);
  assert.equal(await page.locator("#battleArena").isVisible(),false);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("full inventory preserves the accepted randomized receipt; retries do not reserve twice and a later day is eligible",async()=>{
 const {context,page,errors}=await fixture({count:3});
 const barcode="9900000000141"; // deterministic fixture selects a randomized crystal reward
 try{
  await page.evaluate(()=>localStorage.setItem("monsterInventory",JSON.stringify({crystal:9999})));
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  async function scan(){
    await page.evaluate(()=>showSection("scannerSection"));
    await page.locator("#startButton").click();
    await page.waitForFunction(()=>typeof window.__qolScan==="function"&&document.getElementById("stopButton").hidden===false);
    await page.evaluate(async code=>{await window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}});window.__qolScan=null;},barcode);
  }
  await scan();await page.locator("#scannerRewardTitle").getByText("Inventory full",{exact:true}).waitFor();
  assert.match(await page.locator("#scannerRewardDetails").innerText(),/already accepted/);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterHunterDailyScans")).codes),[barcode]);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterRewardBarcodes")),null);
  const retry=page.locator("#scannerRewardActions").getByRole("button",{name:"Retry this reward"});
  await retry.click();
  await page.locator("#scannerRewardTitle").getByText("Inventory full",{exact:true}).waitFor();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterHunterDailyScans")).codes),[barcode]);
  // A retry is tied to the physical scan's UTC day even if the clock changes.
  await page.evaluate(()=>{
    const RealDate=Date,future=Date.now()+86400000;
    window.__restoreDate=()=>window.Date=RealDate;
    window.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[future]));}static now(){return future;}};
  });
  await retry.click();await page.locator("#scannerRewardTitle").getByText("Retry expired",{exact:true}).waitFor();
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterHunterDailyScans")).codes),[barcode]);
  await page.evaluate(()=>{window.__restoreDate();const daily=JSON.parse(localStorage.getItem("monsterHunterDailyScans"));daily.day="2000-01-01";localStorage.setItem("monsterHunterDailyScans",JSON.stringify(daily));localStorage.setItem("monsterInventory",JSON.stringify({crystal:9998}));});
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await scan();await acknowledgeDiscovery(page);await page.locator("#scannerRewardTitle").getByText("Items added to Inventory",{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterInventory")).crystal),9999);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterRewardBarcodes"))),["0299770000437"]);
  await scan();await page.locator("#scannerRewardTitle").getByText("Already scanned today",{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterInventory")).crystal),9999);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("accepted item save failure can be retried exactly once without the camera or a second daily registration",async()=>{
 const {context,page,errors}=await fixture();
 const barcode="9900000000141";
 try{
  await page.evaluate(()=>{
    window.showSection("scannerSection");
    const set=Storage.prototype.setItem;
    window.__restoreLedger=()=>Storage.prototype.setItem=set;
    Storage.prototype.setItem=function(key,value){
      if(key==="monsterRewardBarcodes")throw Error("mock ledger write failure");
      return set.call(this,key,value);
    };
  });
  await page.locator("#startButton").click();
  await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
  await page.evaluate(async code=>{await window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}});window.__qolScan=null;},barcode);
  await page.locator("#scannerRewardTitle").getByText("Reward not saved",{exact:true}).waitFor();
  const action=page.locator("#scannerRewardActions");
  assert.ok(await action.getByRole("button",{name:"Save & Recovery"}).isVisible());
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterInventory")).crystal||0),0);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterHunterDailyScans")).codes),[barcode]);
  await action.getByRole("button",{name:"Save & Recovery"}).click();
  await page.locator("#settingsSection").waitFor({state:"visible"});
  await page.evaluate(()=>{window.__restoreLedger();showSection("scannerSection");});
  await action.getByRole("button",{name:"Retry this reward"}).click();
  await acknowledgeDiscovery(page);
  await page.locator("#scannerRewardTitle").getByText("Items added to Inventory",{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterInventory")).crystal),1);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterHunterDailyScans")).codes),[barcode]);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterRewardBarcodes"))),["0299770000376"]);
  assert.equal(await action.getByRole("button",{name:"Retry this reward"}).count(),0);
  await action.getByRole("button",{name:"Open Inventory"}).click();
  await page.locator("#inventorySection").waitFor({state:"visible"});
  assert.equal(await page.locator('[data-inventory-category="supplies"]').getAttribute("aria-pressed"),"true");
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("unrecognised photo gives a no-energy message; leaving during decode cancels a readable photo",async()=>{
 const {context,page,errors}=await fixture();
 try{
  await page.evaluate(()=>{showSection("scannerSection");window.__qolPhoto=()=>Promise.reject(Error("mock bad photo"));});
  const photo=page.locator("#barcodePhoto");
  const file={name:"barcode.png",mimeType:"image/png",buffer:Buffer.from([1,2,3])};
  await photo.setInputFiles(file);
  await page.locator("#scannerRewardTitle").getByText("Barcode not recognised",{exact:true}).waitFor();
  assert.match(await page.locator("#scannerRewardNext").textContent(),/No scanner energy was used/);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterHunterDailyScans")),null);
  await page.evaluate(()=>{window.__qolPhoto=()=>new Promise(resolve=>window.__finishPhoto=resolve);});
  await photo.setInputFiles(file);
  await page.waitForFunction(()=>typeof window.__finishPhoto==="function");
  await page.evaluate(()=>{showSection("homeSection");showSection("scannerSection");window.__finishPhoto({decodedText:"9900000000141",result:{format:{formatName:"EAN_13"}}});});
  await page.evaluate(()=>showSection("scannerSection"));
  // Wait until decoding cleanup finishes; no barcode was submitted while away.
  await page.locator("#startButton").waitFor({state:"visible"});
  await page.waitForFunction(()=>!document.getElementById("startButton").disabled);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterHunterDailyScans")),null);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterRewardBarcodes")),null);
  assert.match(await page.locator("#status").textContent(),/Photo scan cancelled/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("equipment transfer previews previous holder and replacement; cancel and failed saves preserve ownership",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  await page.evaluate(()=>{
    const monsters=JSON.parse(localStorage.getItem("monsterCollection"));
    const data=JSON.parse(localStorage.getItem("monsterDiscoveryExpansion"));
    data.claims={g1:{kind:"equipment",gear:"fang",tier:0},g2:{kind:"equipment",gear:"armour",tier:1}};
    data.equipped={[monsters[0].barcode]:"g1",[monsters[1].barcode]:"g2"};
    localStorage.setItem("monsterDiscoveryExpansion",JSON.stringify(data));
    localStorage.setItem("monsterInventory",JSON.stringify({crystal:5}));
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  const codes=await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterCollection")).map(m=>m.barcode));
  const expansion=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")));
  const before=await expansion();
  await page.evaluate(()=>showSection("inventorySection"));
  await page.locator('[data-inventory-category="equipment"]').click();
  const card=page.locator("#expansionInventory .inventory-card").filter({hasText:"Common Power Fang"});
  assert.match(await card.locator(".equipment-owner").textContent(),/Fixture-0/);
  assert.match(await card.locator(".equipment-upgrade-preview").textContent(),/4% → 6%.*3 Rare Crystals.*2 remaining/);
  const assign=card.getByRole("combobox");
  await assign.selectOption(codes[1]);
  assert.match(await card.locator(".equipment-preview").textContent(),/Transfer from Fixture-0 to Fixture-1.*Replaces Guardian Armour.*previous item stays in Inventory/);
  assert.deepEqual(await expansion(),before);
  await card.getByRole("button",{name:"Cancel",exact:true}).click();
  assert.equal(await assign.inputValue(),codes[0]);
  assert.deepEqual(await expansion(),before);
  await assign.selectOption(codes[1]);
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem;
    window.__restoreEquip=()=>Storage.prototype.setItem=write;
    Storage.prototype.setItem=function(key,value){if(key==="monsterDiscoveryExpansion")throw Error("mock blocked expansion");return write.call(this,key,value);};
  });
  await card.getByRole("button",{name:"Confirm assignment"}).click();
  assert.match(await card.locator(".equipment-preview").textContent(),/No assignment was changed/);
  assert.deepEqual(await expansion(),before);
  await page.evaluate(()=>window.__restoreEquip());
  await card.getByRole("button",{name:"Confirm assignment"}).click();
  const after=await expansion();
  assert.deepEqual(after.equipped,{[codes[1]]:"g1"});
  assert.deepEqual(after.claims,before.claims);
  assert.match(await page.locator("#inventoryStatus").textContent(),/assigned to Fixture-1/);
  await card.getByRole("combobox").selectOption("");
  await card.getByRole("button",{name:"Confirm assignment"}).click();
  assert.deepEqual((await expansion()).equipped,{});
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterInventory")).crystal),5);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("training centre shows real EXP and mastery progress and previews permanent crystal use before confirmation",async()=>{
 const {context,page,errors}=await fixture({count:3,width:320});
 try{
  await page.evaluate(()=>{
    const monsters=JSON.parse(localStorage.getItem("monsterCollection"));
    monsters[0].level=12;monsters[0].xp=10;monsters[0].masteryWins=3;
    localStorage.setItem("monsterCollection",JSON.stringify(monsters));
    const items=JSON.parse(localStorage.getItem("monsterInventory"));items.stat_attack=2;
    localStorage.setItem("monsterInventory",JSON.stringify(items));
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>showSection("trainingSection"));
  await page.locator(".training-roster").getByRole("button",{name:/Fixture-0/}).click();
  const panel=page.locator("#trainingCentreContent");
  assert.match(await panel.locator(".training-progress-summary").textContent(),/10 \/ \d+ EXP toward Level 13.*Mastery: Unranked · 2 victories to Bronze.*38 levels remaining/);
  await panel.getByRole("button",{name:"Use EXP",exact:true}).click();
  const plan=panel.getByRole("button",{name:/Plan next level/});
  await plan.click();
  const picker=page.locator("#trainingTarget");await picker.waitFor({state:"visible"});
  assert.match(await picker.textContent(),/EXP Training Assistant/);
  await picker.getByRole("button",{name:"Cancel",exact:true}).click();
  await page.evaluate(()=>showSection("trainingSection"));
  const row=panel.locator(".stat-training-card").filter({hasText:"Strength"});
  const before=await saved(page);
  assert.match(await row.locator(".stat-training-preview").textContent(),/Attack \d+ → \d+ · next allocation \+1%/);
  const crystal=row.getByRole("button",{name:/USE.*OWNED 2/});
  page.once("dialog",d=>d.dismiss());await crystal.click();
  assert.deepEqual(await saved(page),before);
  page.once("dialog",d=>d.accept());await crystal.click();
  const state=await page.evaluate(()=>({monster:JSON.parse(localStorage.getItem("monsterCollection"))[0],inventory:JSON.parse(localStorage.getItem("monsterInventory"))}));
  assert.equal(state.monster.statTraining.attack,1);
  assert.equal(state.inventory.stat_attack,1);
  assert.match(await panel.textContent(),/Attack training saved/);
  assert.match(await row.locator(".stat-training-preview").textContent(),/next allocation \+2%/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("expedition Scanborn and its equipped gear cannot be changed from the training or equipment screens",async()=>{
 const {context,page,errors}=await fixture({count:3});
 try{
  const busyCode=await page.evaluate(()=>{
    const monsters=JSON.parse(localStorage.getItem("monsterCollection"));monsters[0].level=12;
    localStorage.setItem("monsterCollection",JSON.stringify(monsters));
    const data=JSON.parse(localStorage.getItem("monsterDiscoveryExpansion"));
    data.claims={g1:{kind:"equipment",gear:"fang",tier:0},g2:{kind:"equipment",gear:"core",tier:0}};
    data.equipped={[monsters[0].barcode]:"g1"};
    data.expedition={route:0,barcode:monsters[0].barcode,baseline:0,specialised:false};
    localStorage.setItem("monsterDiscoveryExpansion",JSON.stringify(data));
    localStorage.setItem("monsterInventory",JSON.stringify({crystal:5,stat_attack:2}));
    return monsters[0].barcode;
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  const before=await saved(page);
  await page.evaluate(()=>showSection("inventorySection"));
  await page.locator('[data-inventory-category="equipment"]').click();
  const locked=page.locator("#expansionInventory .inventory-card").filter({hasText:"Common Power Fang"});
  assert.ok(await locked.getByRole("combobox").isDisabled());
  assert.ok(await locked.getByRole("button",{name:/UPGRADE/}).isDisabled());
  assert.match(await locked.locator(".equipment-preview").textContent(),/Locked while its holder/);
  const available=page.locator("#expansionInventory .inventory-card").filter({hasText:"Common Vitality Core"});
  assert.ok(await available.locator('option[value="'+busyCode+'"]').isDisabled());
  await page.evaluate(()=>showSection("trainingSection"));
  await page.locator(".training-roster").getByRole("button",{name:/Fixture-0/}).click();
  const training=page.locator("#trainingCentreContent");
  assert.match(await training.textContent(),/Finish the battle or expedition before training/);
  const row=training.locator(".stat-training-card").filter({hasText:"Strength"});
  assert.ok(await row.getByRole("button",{name:/Strength/}).isDisabled());
  assert.ok(await row.getByRole("button",{name:/USE.*OWNED 2/}).isDisabled());
  assert.deepEqual(await saved(page),before);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("mission category and claim-state filters combine, while reward shortcut reveals hidden ready objectives",async()=>{
 const {context,page,errors}=await fixture({width:320});
 try{
  await seedReadyMissions(page);
  const before=await missionBalances(page);
  const category=page.locator("#missionsCategoryFilter");
  await category.selectOption("daily");
  const visible=page.locator('#missionsList [data-mission-status]:visible');
  assert.equal(await visible.count(),3);
  assert.match(await page.locator("#missionsFilterCount").textContent(),/3 of 3 objectives shown · 3 earned, 0 claimed/);
  await category.selectOption("weekly");
  await page.locator('#missionsFilters [data-missions-filter="ready"]').click();
  assert.equal(await visible.count(),0);
  assert.ok(await page.locator("#missionsFilterEmpty").isVisible());
  assert.match(await page.locator("#missionsClaimAll").textContent(),/3 ready rewards · 150 HC/);
  await page.locator("#missionsClaimShortcut").click();
  assert.equal(await category.inputValue(),"all");
  assert.equal(await page.locator('#missionsList [data-mission-category="daily"]:visible').count(),3);
  assert.deepEqual(await missionBalances(page),before);
  await category.selectOption("lifetime");
  assert.equal(await page.locator('#missionsList [data-mission-category="weekly"]:visible').count(),0);
  await page.locator('#missionsFilters [data-missions-filter="claimed"]').click();
  await page.locator("#missionsResetFilters").click();
  assert.equal(await category.inputValue(),"all");
  assert.equal(await page.locator('#missionsFilters [data-missions-filter="all"]').getAttribute("aria-pressed"),"true");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("quest board groups all earned Scanborn quests including Sanctuary and claims group then all exactly once",async()=>{
 const {context,page,errors}=await fixture({highLevel:true,width:320});
 try{
  const codes=await page.evaluate(()=>{
    const monsters=JSON.parse(localStorage.getItem("monsterCollection"));
    monsters[1].level=10;monsters[1].masteryWins=5;monsters[1].reserved=true;
    monsters[2].level=10;
    localStorage.setItem("monsterCollection",JSON.stringify(monsters));return monsters.map(m=>m.barcode);
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  const before=await missionBalances(page),initialSave=await saved(page);
  await page.locator("#homeRewardCentre summary").click();
  await page.locator("#homeQuestBoardButton").click();
  const board=page.locator("#monsterQuestBoard");
  assert.ok(await board.evaluate(el=>el.open));
  assert.match(await board.locator("#monsterQuestBoardSummary").textContent(),/5 unclaimed · 175 HC/);
  const rows=board.locator(".quest-board-row");
  assert.equal(await rows.count(),3);
  assert.match(await rows.filter({hasText:"Fixture-1"}).textContent(),/Sanctuary.*Bronze: Participate in 5 victories/);
  assert.deepEqual(await missionBalances(page),before);
  await rows.filter({hasText:"Fixture-0"}).getByRole("button",{name:"Claim 2 · 100 HC"}).click();
  await page.locator(".reward-dialog button").click();
  assert.match(await board.locator("#monsterQuestBoardSummary").textContent(),/3 unclaimed · 75 HC/);
  await board.locator("#monsterQuestClaimAll").click();
  await page.locator(".reward-dialog button").click();
  assert.match(await board.locator("#monsterQuestBoardSummary").textContent(),/No unclaimed quests/);
  assert.equal(await rows.count(),0);
  assert.equal(await board.locator("#monsterQuestClaimAll").isVisible(),false);
  const after=await missionBalances(page);
  assert.equal(after.coins,(before.coins||0)+175);
  assert.deepEqual([...after.missions.achievements].sort(),[...before.missions.achievements,...[
    "monsterQuest:"+codes[0]+":level10","monsterQuest:"+codes[0]+":level50","monsterQuest:"+codes[1]+":level10","monsterQuest:"+codes[1]+":wins5","monsterQuest:"+codes[2]+":level10"
  ]].sort());
  assert.deepEqual(await saved(page),initialSave);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>showSection("missionsSection"));
  assert.match(await page.locator("#monsterQuestBoardSummary").textContent(),/No unclaimed quests/);
  assert.deepEqual(await missionBalances(page),after);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("failed quest board coin save rolls back every claimed quest and prevents celebration",async()=>{
 const {context,page,errors}=await fixture({highLevel:true});
 try{
  const before=await missionBalances(page);
  await page.evaluate(()=>showSection("missionsSection"));
  await page.locator("#monsterQuestBoard summary").click();
  await page.evaluate(()=>{
    const original=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){if(key==="monsterHunterEconomy")throw Error("Synthetic quest coin failure");return original.call(this,key,value);};
  });
  await page.locator("#monsterQuestClaimAll").click();
  assert.match(await page.locator("#monsterQuestBoardStatus").textContent(),/quest claims remain available/);
  assert.equal(await page.locator(".reward-dialog").count(),0);
  assert.deepEqual(await missionBalances(page),before);
  assert.equal(await page.locator("#monsterQuestClaimAll").isDisabled(),true);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>showSection("missionsSection"));
  await page.locator("#monsterQuestBoard summary").click();
  assert.match(await page.locator("#monsterQuestClaimAll").textContent(),/2 ready quests · 100 HC/);
  assert.equal(await page.locator("#monsterQuestClaimAll").isEnabled(),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("First Hunt can be retried after a temporary collection save failure without changing starter or duplicating rewards",async()=>{
 const {context,page,errors}=await fixture({count:0,beginner:true,width:320});
 try{
  await page.evaluate(()=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k==="monsterCollection"){Storage.prototype.setItem=set;throw Error("temporary storage failure");}
    return set.call(this,k,v);
   };
  });
  await page.locator("#scanFirstHunt").click();
  await page.waitForFunction(()=>document.getElementById("firstHuntStatus").textContent.includes("Collection could not be saved"));
  assert.match(await page.locator("#firstHuntStatus").textContent(),/Collection could not be saved/);
  assert.deepEqual(JSON.parse((await saved(page)).collection),[]);
  const family=await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")).firstHuntFamily);
  assert.ok(family);
  assert.equal(await page.locator("#scanFirstHunt").isVisible(),true,"starter retry must remain accessible");
  await page.locator("#scanFirstHunt").click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("monsterCollection")||"[]").length===1);
  const owned=JSON.parse((await saved(page)).collection);
  assert.equal(owned.length,1);assert.equal(owned[0].familyId,family);
  assert.equal(owned[0].name,"Spirlock");assert.equal(owned[0].radiant,true);
  assert.equal(owned[0].radiantToken,"feadbabe-0000-4000-8000-000000000001");
  assert.equal(owned[0].barcode,"FIRST-HUNT-54563eef-855e-4f4e-bc77-a187fa078f9d");
  assert.equal(await page.locator("#scanFirstHunt").isVisible(),false);
  assert.equal((await missionBalances(page)).missions.seekerXP,25);
  await acknowledgeDiscovery(page);
  await page.locator("#monsterPanel").getByRole("button",{name:"Continue",exact:true}).click();
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  assert.deepEqual(JSON.parse((await saved(page)).collection),owned.map(m=>({...m,masteryWins:m.masteryWins??0})));
  assert.equal((await missionBalances(page)).missions.seekerXP,25);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("blank guest completes First Hunt, tutorial battle, barcode discovery, daily reward and backup restore at 320px",async()=>{
 const context=await browser.newContext({viewport:{width:320,height:844},isMobile:true,hasTouch:true,reducedMotion:"reduce",timezoneId:"Europe/London"});
 const errors=[];
 try{
  await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  await context.route("**/rest/v1/rpc/scanborn_first_hunt_v2",route=>route.fulfill({json:{starterId:"54563eef-855e-4f4e-bc77-a187fa078f9d",familyId:"water",name:"Tideclaw",radiant:false}}));
  await context.route("**/rest/v1/rpc/scanborn_guest_roll",route=>route.fulfill({json:{radiant:false}}));
  await context.addInitScript(()=>{
   const realGetRandomValues=crypto.getRandomValues.bind(crypto);
   crypto.getRandomValues=values=>{if(values instanceof Uint32Array&&values.length===1){values[0]=37;return values;}return realGetRandomValues(values);};
   window.Html5QrcodeSupportedFormats={EAN_13:0};
   window.Html5Qrcode=class{getState(){return 1;}clear(){}async stop(){}async start(camera,config,onScan){window.__qolScan=onScan;}};
   // This draw would give Tideclaw a Thunder counter without First Hunt's type check.
   let seed=617;
   Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
   Object.defineProperty(navigator,"share",{value:undefined,configurable:true});
  });
  const page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));
  const nav=section=>page.locator('#mainGameNav [data-section="'+section+'"]');
  const more=async section=>{await nav("moreSection").click();await page.locator('#moreSection [data-section="'+section+'"]').click();};
  const fits=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"mobile page must not overflow");
  await page.goto(origin+"/?guest=1",{waitUntil:"domcontentloaded"});
  await page.locator("#firstHuntSection").waitFor({state:"visible"});await fits();
  await page.locator("#scanFirstHunt").click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("monsterCollection")||"[]").length===1);
  const starter=JSON.parse((await saved(page)).collection)[0];
  assert.equal(starter.barcode,"FIRST-HUNT-54563eef-855e-4f4e-bc77-a187fa078f9d");assert.equal(starter.level,1);
  await acknowledgeDiscovery(page);
  await page.locator("#monsterPanel").getByRole("button",{name:"Start your first battle"}).click();
  await page.locator("#battleArena").waitFor({state:"visible"});await fits();
  assert.match(await page.locator("#enemyBattleMonster").innerText(),/Pearlora/);
  const attack=page.locator("#attackButton"),result=page.locator("#battleResult");
  for(let i=0;i<24&&!await result.isVisible();i++){
   await attack.click({timeout:10000});await page.waitForFunction(()=>document.getElementById("battleResult").style.display==="block"||!document.getElementById("attackButton").disabled);
  }
  await result.waitFor({state:"visible"});
  assert.match(await page.locator("#battleResultTitle").textContent(),/VICTORY/);
  const won=await missionBalances(page);assert.equal(won.missions.lifetimeWins,1);
  assert.ok(won.missions.seekerXP>25);await fits();
  await page.locator("#battleNextStepsActions").getByRole("button",{name:"View optional trials",exact:true}).click();
  await page.locator("#adventureStory").waitFor({state:"visible"});
  assert.match(await page.locator("#adventureStoryHeading").innerText(),/The United Signal.*Optional trials/i);
  await fits();
  await nav("homeSection").click();await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeSection").waitFor({state:"visible"});
  assert.deepEqual(await missionBalances(page),won);
  async function scan(){
   await nav("scannerSection").click();
   await page.locator("#startButton").click();
   await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
   await page.evaluate(async()=>{await window.__qolScan("9900000000141",{result:{format:{formatName:"EAN_13"}}});window.__qolScan=null;});
  }
  await scan();await acknowledgeDiscovery(page);await page.locator("#scannerRewardTitle").getByText("Items added to Inventory",{exact:true}).waitFor();await fits();
  const found=await saved(page);assert.equal(JSON.parse(found.inventory).crystal,1);
  await more("missionsSection");await fits();
  const before=await missionBalances(page);
  const daily=page.locator('#missionsList [data-mission-id="dailyEvolve"]');
  await daily.locator("button").click();await page.locator(".reward-dialog button").click();
  const claimed=await missionBalances(page);
  assert.equal(claimed.coins,(before.coins||0)+60);
  assert.ok(claimed.missions.claimed.includes("dailyEvolve"));
  await more("settingsSection");
  await page.locator("#createRecoveryCheckpoint").click();
  assert.match(await page.locator("#latestRecoveryInfo").textContent(),/1 Scanborn.*available/);
  const downloaded=page.waitForEvent("download");
  await page.locator("#exportLatestRecoveryButton").click();
  const download=await downloaded,raw=await readFile(await download.path());
  assert.equal(download.suggestedFilename(),"scanborn-recovery-latest.json");
  const checkpoint=JSON.parse(raw);
  assert.equal(JSON.parse(checkpoint.data.monsterCollection)[0].barcode,"FIRST-HUNT-54563eef-855e-4f4e-bc77-a187fa078f9d");
  assert.equal(JSON.parse(checkpoint.data.monsterInventory).crystal,1);
  // Restore the exported checkpoint via the actual file input and confirmation.
  const dialogs=[];
  page.on("dialog",async d=>{dialogs.push(d.message());await d.accept();});
  const reloaded=page.waitForEvent("domcontentloaded");
  await page.locator("#restoreCollectionInput").setInputFiles({name:download.suggestedFilename(),mimeType:"application/json",buffer:raw});
  await reloaded;await page.locator("#homeSection").waitFor({state:"visible"});
  assert.ok(dialogs.some(message=>message.includes("Save restored")),JSON.stringify(dialogs));
  assert.deepEqual(await missionBalances(page),claimed);
  assert.deepEqual(await saved(page),found);
  await more("missionsSection");
  assert.equal(await daily.locator("button:not([disabled])").count(),0);
  await scan();await page.locator("#scannerRewardTitle").getByText("Already scanned today",{exact:true}).waitFor();
  assert.deepEqual(await saved(page),found);assert.deepEqual(await missionBalances(page),claimed);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});


test("full-screen discovery holds monster, item, equipment and encounter reveals until Next without granting twice",async()=>{
  const {context,page,errors}=await fixture({width:320,reducedMotion:"no-preference"});
  try{
    await page.evaluate(()=>{
      window.__qolRewardSeeds=[349,37,2,14];
      window.cries=[];
      window.ScanbornCries={discovery:m=>window.cries.push([m.name,document.getElementById("scannerRevealDialog").dataset.scanPhase])};
      showSection("scannerSection");
    });
    async function camera(code){
      await page.locator("#startButton").click();
      await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
      await page.evaluate(async code=>{await window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}});window.__qolScan=null;},code);
    }
    const before=JSON.parse((await saved(page)).collection).length;
    await camera("9900000000141");
    const reveal=page.locator("#scannerRevealDialog");
    await reveal.waitFor({state:"visible"});
    assert.equal(await reveal.evaluate(el=>el.matches(":modal")),true);
    assert.ok(await reveal.locator("#monsterPanel .creature-artwork img").isVisible());
    assert.equal(await reveal.locator(".scan-warning").count(),0);
    await page.locator('#scannerRevealDialog[data-scan-phase="attack"] canvas.scan-poses[data-pose]').waitFor();
    assert.equal(await reveal.locator(".scanborn-discovery-art").count(),1);
    await page.locator('#scannerRevealDialog[data-scan-phase="idle"]').waitFor();
    assert.match(await reveal.locator("#monsterPanel h2").innerText(),/Infernodrake/i);
    assert.deepEqual(await page.evaluate(()=>window.cries),[["Infernodrake","attack"]]);
    const afterMonster=await saved(page);
    assert.equal(JSON.parse(afterMonster.collection).length,before+1,"the discovery is saved before Next");
    const layout=await reveal.evaluate(el=>{
      const b=el.getBoundingClientRect(),next=document.getElementById("scannerRevealNext").getBoundingClientRect();
      return {width:b.width,vw:innerWidth,height:b.height,vh:innerHeight,next:next.bottom,scroll:el.scrollWidth,client:el.clientWidth,foreground:el.contains(document.elementFromPoint(4,4))};
    });
    assert.ok(layout.width>=layout.vw-1&&layout.height>=layout.vh-1&&layout.next<=layout.vh+1&&layout.scroll<=layout.client+1&&layout.foreground,"reveal fills the phone screen without hiding the Next button");
    assert.equal(await reveal.getByRole("button").count(),1);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(1800); // The finished animation stays until Next.
    await page.evaluate(()=>showSection("inventorySection"));
    assert.equal(await reveal.isVisible(),true);
    await acknowledgeDiscovery(page);
    assert.deepEqual(await saved(page),afterMonster);
    assert.equal(await page.locator("#monsterPanel").isVisible(),false);
    assert.equal(await page.locator("#scannerSection").isVisible(),true);
    // Photo uploads must use the same reveal flow; the fixture supplies a
    // verified barcode rather than relying on a real camera.
    await page.evaluate(()=>window.__qolPhoto=()=>Promise.resolve({decodedText:"5901234123457",result:{format:{formatName:"EAN_13"}}}));
    await page.locator("#barcodePhoto").setInputFiles({name:"barcode.png",mimeType:"image/png",buffer:Buffer.from("fixture")});
    await reveal.waitFor({state:"visible"});
    assert.ok(await reveal.locator(".scanborn-discovery-icon").isVisible());
    assert.match(await reveal.locator("#monsterPanel").innerText(),/RARE CRYSTAL/i);
    const afterItem=await saved(page);
    assert.equal(JSON.parse(afterItem.inventory).crystal,1);
    await acknowledgeDiscovery(page);
    assert.deepEqual(await saved(page),afterItem);
    await camera("5901234123464");
    await reveal.waitFor({state:"visible"});
    assert.ok(await reveal.locator(".scanborn-discovery-icon").isVisible(),"equipment uses its own discovery animation");
    const equipment=await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")).claims);
    assert.equal(equipment["0299770000024"].kind,"equipment");
    await acknowledgeDiscovery(page);
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")).claims),equipment);
    await camera("5901234123471");
    await reveal.waitFor({state:"visible"});
    await reveal.locator(".scan-warning").waitFor({state:"visible"});
    assert.equal(await reveal.locator("#monsterPanel").isVisible(),false);
    assert.equal(await reveal.locator("#scannerRevealNext").isEnabled(),false);
    await page.keyboard.press("Escape");
    await page.evaluate(()=>document.getElementById("scannerRevealNext").click());
    await page.waitForTimeout(1150);
    assert.equal(await reveal.getAttribute("data-scan-phase"),"warning");
    assert.equal(await page.evaluate(()=>window.cries.length),1,"No cry for items, equipment or the warning");
    assert.equal(await reveal.locator("#monsterPanel").isVisible(),false);
    await page.locator('#scannerRevealDialog[data-scan-phase="attack"] canvas.scan-poses[data-pose]').waitFor();
    assert.equal(await reveal.locator(".scan-warning").count(),0);
    assert.match(await reveal.locator("#monsterPanel h2").innerText(),/challenges you!/);
    await page.locator('#scannerRevealDialog[data-scan-phase="idle"]').waitFor();
    await page.emulateMedia({reducedMotion:"reduce"});
    await reveal.locator("canvas.scan-poses").waitFor({state:"hidden"});
    assert.equal(await reveal.locator(".scan-target>img").evaluate(img=>getComputedStyle(img).opacity),"1");
    await page.emulateMedia({reducedMotion:"no-preference"});
    await reveal.locator("canvas.scan-poses").waitFor({state:"visible"});
    assert.equal(await reveal.locator("#scannerRevealNext").isEnabled(),true);
    assert.deepEqual(await page.evaluate(()=>window.cries.map(c=>c[1])),["attack","attack"]);
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")).pendingWildBarcode),"0299770000147");
    assert.equal(await page.locator("#battleSection").isVisible(),false);
    await acknowledgeDiscovery(page);
    assert.equal(await page.locator(".scan-poses, .scan-warning").count(),0);
    assert.equal(await page.locator("#battleSection").isVisible(),true);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("music defaults on and plays real MP3s after a mobile tap, changes on discovery and battle, and preserves progress",async()=>{
 const {context,page,errors}=await fixture({highLevel:true});
 try{
  const waitTrack=name=>page.waitForFunction(n=>window.ScanbornMusic?.status()?.playing===n,name,{timeout:15000});
  assert.equal(await page.evaluate(()=>window.ScanbornMusic.status().enabled),true);
  assert.deepEqual(await page.evaluate(()=>performance.getEntriesByType("resource").filter(e=>e.name.includes("/assets/music/")).map(e=>e.name)),[]);
  const before=await saved(page);
  await page.locator("#mainGameNav").getByRole("button",{name:"MORE",exact:true}).tap();await waitTrack("home");
  await page.getByRole("button",{name:/Settings/}).tap();
  assert.ok(await page.locator("#musicToggle").isVisible());
  assert.equal(await page.locator("#musicToggle").getAttribute("aria-pressed"),"true");
  await page.locator("#musicVolume").fill("55");
  assert.equal(await page.locator("#musicVolumeValue").textContent(),"55%");
  assert.deepEqual(await saved(page),before);
  assert.equal(await page.locator("#soundToggle").getAttribute("aria-pressed"),"false");
  await page.locator("#soundVolume").fill("25");
  assert.equal(await page.locator("#soundVolumeValue").textContent(),"25%");
  assert.equal(await page.evaluate(()=>window.ScanbornMusic.status().volume),55);
  await page.locator("#soundToggle").tap();
  await page.waitForFunction(()=>{const audio=window.ScanbornSound.context();const output=audio&&window.ScanbornSound.output(audio);return audio?.state==="running"&&Math.abs(output.gain.value-.25)<.03;});
  await page.locator("#soundVolume").fill("0");
  await page.waitForFunction(()=>{const audio=window.ScanbornSound.context();return audio&&window.ScanbornSound.output(audio).gain.value<.01;});
  assert.equal(await page.evaluate(()=>window.ScanbornMusic.status().playing),"home");
  await page.locator("#soundVolume").fill("25");
  await page.locator("#soundToggle").tap();
  assert.equal(await page.evaluate(()=>window.ScanbornSound.context()),null);
  assert.deepEqual(await saved(page),before);
  await page.evaluate(()=>window.showSection("scannerSection"));await waitTrack("scanner");
  const barcode=await page.evaluate(()=>{window.__qolRewardSeeds=[349,506,629];return JSON.parse(localStorage.getItem("monsterCollection"))[0].barcode;});
  await page.locator("#startButton").click();
  await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
  await page.evaluate(async code=>{await window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}});window.__qolScan=null;},barcode);
  await page.locator("#scannerRevealDialog").waitFor({state:"visible"});
  await waitTrack("discovery");await acknowledgeDiscovery(page);await waitTrack("scanner");
  await openBattle(page);
  await page.locator("#battleMonsterSelect").getByRole("button",{name:"SELECT SCANBORN",exact:true}).first().click();
  await page.locator("#startBattleButton").click();await waitTrack("arena");
  await page.evaluate(()=>window.showSection("settingsSection"));await waitTrack("home");
  await page.locator("#musicToggle").click();
  assert.equal(await page.evaluate(()=>window.ScanbornMusic.status().playing),null);
  const requests=await page.evaluate(()=>performance.getEntriesByType("resource").filter(e=>e.name.includes("/assets/music/")).map(e=>e.name));
  assert.ok(requests.some(x=>x.includes("score-discovery.mp3")));assert.ok(requests.some(x=>x.includes("score-arena.mp3")));
  assert.ok(!requests.some(x=>x.includes("score-rival.mp3")||x.includes("score-defeat.mp3")));
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>window.showSection("settingsSection"));
  assert.equal(await page.locator("#musicToggle").getAttribute("aria-pressed"),"false");
  assert.equal(await page.locator("#musicVolumeValue").textContent(),"55%");
  assert.equal(await page.locator("#soundVolumeValue").textContent(),"25%");
  assert.equal(await page.locator("#soundToggle").getAttribute("aria-pressed"),"false");
  await page.locator("#mainGameNav").getByRole("button",{name:"HOME",exact:true}).tap();
  assert.equal(await page.evaluate(()=>window.ScanbornMusic.status().playing),null);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("focused combat fits both fighters and every move above the fold at small iPhone sizes",async()=>{
 for(const [width,height,mode] of [[390,660,"rivalModeButton"],[320,568,"arenaModeButton"],[430,740,"arenaModeButton"]]){
  const {context,page,errors}=await fixture({width,height,highLevel:true});
  try{
   await page.evaluate(()=>window.showSection("battleSection"));
   await page.locator("#"+mode).click();
   await page.locator("#battleMonsterSelect").getByRole("button",{name:"SELECT SCANBORN",exact:true}).first().click();
   await page.locator("#battleMonsterSelect").getByRole("button",{name:"SELECT SCANBORN",exact:true}).first().click();
   await page.locator("#startBattleButton").click();
   await page.locator("#battleArena").waitFor({state:"visible"});
   await page.waitForFunction(()=>window.scrollY<2);
   const layout=await page.evaluate(()=>{
    const rect=e=>{const r=e.getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,height:r.height};};
    return {viewport:{width:innerWidth,height:innerHeight},tools:["overloadPanel","fieldMenu","turnTactics"].map(id=>rect(document.getElementById(id))),
      arms:["playerBattleMonster","enemyBattleMonster"].map(id=>rect(document.getElementById(id))),
      controls:[...document.querySelectorAll("#battleControls button")].filter(e=>!e.hidden).map(rect),scroll:scrollY};
   });
   assert.ok(layout.tools.every(t=>t.height>=44&&t.bottom<=Math.min(...layout.arms.map(a=>a.top))),JSON.stringify(layout));
   assert.ok([...layout.arms,...layout.controls].every(b=>b.top>=0&&b.bottom<=height+1&&b.left>=0&&b.right<=width+1),JSON.stringify(layout));
   assert.ok(layout.controls.every(b=>b.height>=44));
   // Random move kits must not make the bottom row overflow the viewport.
   const worst=await page.evaluate(()=>{
    const moves=[...document.querySelectorAll("#battleControls button.core-move")];
    const labels=moves.map(e=>e.dataset.compactLabel);
    try{
     for(const move of moves)move.dataset.compactLabel="CINDERSTEP STRIKE\n−55 · Need 55\n×1.44";
     return [...document.querySelectorAll("#battleControls button:not([hidden])")].map(e=>e.getBoundingClientRect().bottom);
    }finally{moves.forEach((move,i)=>move.dataset.compactLabel=labels[i]);}
   });
   assert.ok(worst.every(bottom=>bottom<=height+1),JSON.stringify({width,height,worst}));
   assert.equal(await page.locator(".battle-stage-3d .polish-aura").count(),0);
   assert.equal(await page.locator(".battle-stage-3d .polish-arena").count(),1);
   const glow=await page.evaluate(()=>{
     const player=document.getElementById("playerBattleMonster"),enemy=document.getElementById("enemyBattleMonster");
     const ambient=[player,enemy].map(node=>getComputedStyle(node,"::before").content);
     enemy.classList.add("arena-boss","arena-boss-awakened");
     const filter=getComputedStyle(enemy.querySelector(".creature-artwork")).filter;
     const animation=getComputedStyle(enemy.querySelector(".creature-artwork")).animationName;
     enemy.classList.remove("arena-boss","arena-boss-awakened");
     return {ambient,filter,animation};
   });
   assert.ok(glow.ambient.every(content=>content==="none"||content==="normal"),JSON.stringify(glow));
   assert.ok(!glow.animation.includes("boss-aura")&&!glow.filter.includes("0px 0px 16px"),JSON.stringify(glow));
   assert.equal(await page.locator("#rivalRoster").isVisible(),false);
   assert.equal(await page.locator("#rivalTrainerName").isVisible(),false);
   assert.equal(await page.locator("#battleSection > h2").isVisible(),false);
   assert.ok(await page.evaluate(()=>document.querySelector(".battle-assistive").getBoundingClientRect().height<=1));
   await page.locator("#turnTactics summary").tap();
   assert.equal(await page.locator("#turnTactics").evaluate(e=>e.open),true);
   await page.locator("#fieldMenu summary").tap();
   assert.equal(await page.locator("#turnTactics").evaluate(e=>e.open),false);
   await page.locator("#fieldMenu summary").tap();
   await page.locator("#overloadPanel summary").tap();
   assert.ok(await page.locator("#overloadPanel button[data-overload=heal]").isVisible());
   await page.locator("#overloadPanel summary").tap();
   await page.locator("#squadSwitchButton").tap();
   assert.ok(await page.locator("#squadSwitchPanel").isVisible());
   const choice=page.locator("#squadSwitchPanel .battle-switch-card").first();
   assert.ok(await choice.isVisible());
   assert.match(await choice.locator(".battle-switch-summary").textContent(),/Entry HP .*Signal /);
   assert.ok((await choice.locator(".battle-switch-type").textContent()).trim().length>0);
   assert.ok(await choice.locator(".battle-switch-hp-fill").isVisible());
   assert.match(await choice.locator(".battle-switch-detail").textContent(),/Available moves:/);
   await choice.locator("img").waitFor({state:"visible"});
   await page.getByRole("button",{name:"Close switch menu",exact:true}).tap();
   if(width===390){
    const feedback=await page.evaluate(()=>{
      const target=document.getElementById("enemyBattleMonster"),bar=document.getElementById("enemyHealthBar");
      const number=document.createElement("span");number.className="battle-floating-number damage";number.textContent="-42";target.append(number);
      window.scanbornReactions.hit(target,bar,"enemy",0,true,true,number);
      window.scanbornReactions.hit(target,bar,"enemy",0,false,false,number,true);
      window.scanbornReactions.notice(target,"MISS");
      const lane=document.getElementById("enemyBattleFeedback");const badges=[...lane.querySelectorAll(".battle-feedback-badge")];
      const strip=document.getElementById("battleMessageStrip").getBoundingClientRect();
      const result={critical:number.textContent,labels:badges.map(e=>e.textContent),fit:[number,...badges].every(e=>e.parentElement===lane)&&strip.top>=Math.max(...["player","enemy"].map(side=>document.getElementById(side+"BattleMonster").getBoundingClientRect().bottom))};
      number.remove();badges.forEach(e=>e.remove());return result;
    });
    assert.match(feedback.critical,/CRIT -42/);
    assert.deepEqual(feedback.labels,["SUPER EFFECTIVE","RESISTED","MISS"]);
    assert.ok(feedback.fit,JSON.stringify(feedback));
   }
   await page.locator(mode==="rivalModeButton"?"#attackButton":"#defendButton").tap();
   await page.waitForFunction(()=>document.getElementById("battleTurnText").textContent!=="TURN 1");
   assert.ok(await page.evaluate(()=>scrollY<2),String(await page.evaluate(()=>scrollY)));
   assert.ok(await page.locator("#playerBattleMonster").isVisible());
   assert.ok(await page.locator("#enemyBattleMonster").isVisible());
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});

test("Battle Centre categories, original routes, illustrated cards and saved return work at mobile sizes",async()=>{
 for(const width of [320,390,430]){
  const {context,page,errors}=await fixture({width,height:width===320?568:844});
  try{
   await page.evaluate(()=>window.showSection("battleSection"));
   const picker=page.locator("#battleModePicker");
   assert.equal(await page.locator("#battleHubSoloTab").getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator("#arenaModeButton").isVisible(),true);
   assert.equal(await page.locator("#rivalModeButton").isVisible(),true);
   assert.equal(await page.locator("#liveSeekerArenaButton").isVisible(),false);
   assert.equal(await page.locator("#standardJourneyBar").evaluate(el=>el.max),400);
   assert.equal(await page.locator("#rivalJourneyBar").evaluate(el=>el.max),400);
   const before=await saved(page);
   for(const tab of ["Solo","Competitive","Endgame","Special"]){
    await page.locator("#battleHub"+tab+"Tab").click();
    assert.equal(await page.locator("#battleHub"+tab+"Tab").getAttribute("aria-pressed"),"true");
    assert.equal(await picker.locator(".battle-hub-category:visible").count(),1);
    for(const card of await picker.locator(".battle-mode-card:visible").all()){
     const b=await card.boundingBox();
     assert.ok(b.height>=44 && b.x>=0 && b.x+b.width<=width+1,tab+" card fits");
     const image=await card.evaluate(el=>getComputedStyle(el).backgroundImage);
     assert.match(image,/artwork\/roster-thumbs/);
    }
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"no horizontal overflow");
    if(process.env.SCANBORN_HUB_SCREENSHOTS&&width===390)await page.screenshot({path:process.env.SCANBORN_HUB_SCREENSHOTS+"/hub-"+tab+".png",fullPage:true});
   }
   assert.equal(await page.locator("#battleChampionshipButton").isDisabled(),true);
   assert.equal(await page.locator("#battleTowerButton").isDisabled(),true);
   await page.locator("#regionModeButton").click();
   assert.equal(await page.locator("#battleRegionPicker").isVisible(),true);
   await page.locator("#battleSetupBack").click();
   assert.equal(await page.locator("#battleHubSpecialTab").getAttribute("aria-pressed"),"true");
   await page.locator("#battleHubCompetitiveTab").click();
   await page.locator("#liveSeekerArenaButton").click();
   assert.equal(await page.locator("#liveSeekerLobby").isVisible(),true);
   await page.locator("#liveSeekerLobby").getByRole("button",{name:"Back to Battles"}).click();
   await page.reload({waitUntil:"domcontentloaded"});
   await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
   await page.evaluate(()=>window.showSection("battleSection"));
   assert.equal(await page.locator("#battleHubCompetitiveTab").getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator("#battleHubResume").textContent(),"Return to Live Seeker Arena");
   await page.locator("#battleHubResume").click();
   assert.equal(await page.locator("#liveSeekerLobby").isVisible(),true);
   await page.locator("#liveSeekerLobby").getByRole("button",{name:"Back to Battles"}).click();
   await page.locator("#battleHubSoloTab").click();
   await page.locator("#openDrills").click();
   assert.equal(await page.locator("#drills").isVisible(),true);
   await page.locator("#drills").getByRole("button",{name:"Exit",exact:true}).click();
   await page.locator("#rivalModeButton").click();
   assert.equal(await page.locator("#battleSquadPicker").isVisible(),true);
   await page.locator("#battleSetupBack").click();
   assert.equal(await page.locator("#battleHubResume").textContent(),"Return to Rival Trainer");
   await page.locator("#battleHubSpecialTab").click();
   // Existing home milestone links must switch to the Arena category before focus/scroll.
   await page.evaluate(()=>{window.showSection("homeSection");document.getElementById("homeStandardRewardsButton").click();});
   assert.equal(await page.locator("#battleHubSoloTab").getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator("#arenaMilestones").evaluate(el=>el.open),true);
   await page.locator("#battleHubSpecialTab").click();
   await page.locator("#challengeEndgameButton").click();
   assert.equal(await page.locator("#battleHubEndgameTab").getAttribute("aria-pressed"),"true");
   await page.locator("#battleHubCompetitiveTab").click();
   assert.ok(await page.locator("#battleClubBossButton").isVisible());
   assert.ok(await page.locator("#battleCommunityHuntButton").isVisible());
   // Expeditions stay in Adventure and the field Journal.
   await page.evaluate(()=>window.showSection("adventureSection"));
   await page.locator("#adventureExpeditionsButton").click();
   assert.equal(await page.locator("#adventureExpeditions").isVisible(),true);
   assert.deepEqual(await saved(page),before,"navigating the hub must not change collection or inventory");
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});
test("Battle Centre shows earned reward counts even from another category and respects large text",async()=>{
 const {context,page,errors}=await fixture({width:320,height:568});
 try{
  await page.evaluate(()=>{
   const key="monsterDiscoveryExpansion",data=JSON.parse(localStorage.getItem(key));
   data.standardCleared=10;data.rivalCleared=10;localStorage.setItem(key,JSON.stringify(data));
   localStorage.setItem("scanbornTextSize","large");
   localStorage.setItem("scanbornHighContrast","on");
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>window.showSection("battleSection"));
  assert.equal(await page.locator("#standardJourneyBar").evaluate(el=>el.value),10);
  assert.equal(await page.locator("#rivalJourneyBar").evaluate(el=>el.value),10);
  await page.locator("#battleHubCompetitiveTab").click();
  assert.equal(await page.locator("#battleHubSoloTab .battle-hub-tab-reward").textContent(),"2");
  assert.equal(await page.locator("#battleHubSoloTab .battle-hub-tab-reward").isVisible(),true);
  await page.locator("#battleHubSoloTab").click();
  assert.equal(await page.locator("#arenaModeButton .reward-notification-badge").textContent(),"1");
  assert.equal(await page.locator("#rivalModeButton .reward-notification-badge").textContent(),"1");
  await page.locator("#arenaMilestones summary").click();
  await page.locator("#arenaMilestones button.arena-milestone-claim").click();
  await page.waitForFunction(()=>document.querySelector("#battleHubSoloTab .battle-hub-tab-reward").textContent==="1");
  assert.equal(await page.locator("#arenaModeButton .reward-notification-badge").count(),0);
  assert.equal(await page.locator("#rivalModeButton .reward-notification-badge").textContent(),"1");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  for(const id of ["Special","Endgame","Competitive"]){
    await page.locator("#battleHub"+id+"Tab").click();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Squad-first preparation pages a large collection, supports search/filter/sort and keeps original squad rules",async()=>{
 for(const width of [320,390,430]){
  const {context,page,errors}=await fixture({count:13,width,height:width===320?568:844});
  try{
   const before=await saved(page);
   await openBattle(page);
   const roster=page.locator("#battleMonsterSelect");
   const visible=roster.locator(".battle-select-card:visible");
   const slots=page.locator("#squadSlotPreview .squad-slot");
   assert.equal(await slots.count(),3);
   assert.equal(await page.locator("#squadSlotCount").innerText(),"0 / 3");
   assert.equal(await visible.count(),4);
   assert.equal(await page.locator("#squadPageLabel").innerText(),"Page 1 of 4");
   assert.equal(await page.locator("#squadQuickPanel").isVisible(),false);
   assert.equal(await page.locator("#squadPresets").isVisible(),false);
   assert.ok(await page.evaluate(()=>Boolean(document.getElementById("battleMonsterSelect").compareDocumentPosition(document.getElementById("nextBattleBriefing"))&Node.DOCUMENT_POSITION_FOLLOWING)));
   // The original action is fixed above, not over, the game's primary navigation.
   const start=page.locator("#startBattleButton");
   let button=await start.boundingBox(),nav=await page.locator("#mainGameNav").boundingBox();
   assert.ok(button.y+button.height<=nav.y+1 && button.y>=0);
   assert.equal(await start.isDisabled(),true);
   await page.locator("#squadNextPage").click();
   assert.equal(await page.locator("#squadPageLabel").innerText(),"Page 2 of 4");
   await visible.first().getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
   assert.equal(await page.locator("#squadSlotCount").innerText(),"1 / 3");
   assert.match(await slots.first().innerText(),/Lead.*Fixture-4/is);
   assert.ok(await page.locator("#squadSlotPreview .squad-slot-filled img").count());
   await page.locator("#squadSearch").fill("Fixture-12");
   assert.equal(await visible.count(),1);
   await visible.first().getByRole("button",{name:"SELECT SCANBORN",exact:true}).click();
   assert.equal(await page.locator("#squadSlotCount").innerText(),"2 / 3");
   await slots.first().click();
   assert.equal(await page.locator("#squadSlotCount").innerText(),"1 / 3");
   assert.match(await slots.first().innerText(),/Lead.*Fixture-12/is);
   await page.locator("#squadSearch").fill("nonexistent");
   assert.equal(await page.locator("#squadNoMatches").isVisible(),true);
   await page.locator("#squadResetSearch").click();
   await page.locator("#squadSort").selectOption("level");
   assert.match(await visible.first().innerText(),/Level 13/);
   await page.locator("#squadSort").selectOption("strength");
   assert.equal(await visible.count(),4);
   await page.locator("#squadSort").selectOption("speed");
   assert.equal(await visible.count(),4);
   await page.locator("#squadSort").selectOption("name");
   assert.match(await visible.first().innerText(),/Fixture-0/);
   await page.locator("#squadSort").selectOption("collection");
   assert.match(await visible.first().innerText(),/Fixture-0/);
   await page.locator("#squadFilterToggle").click();
   await page.locator("#squadElementFilter").selectOption("water");
   assert.equal(await page.locator("#squadRosterCount").innerText(),"6 of 13");
   await page.locator("#squadRarityFilter").selectOption("Legendary");
   assert.equal(await page.locator("#squadNoMatches").isVisible(),true);
   await page.locator("#squadRarityFilter").selectOption("");
   await page.locator("#squadLevelFilter").selectOption("76-100");
   assert.equal(await visible.count(),0);
   await page.locator("#squadClearFilters").click();
   await page.locator("#squadPinnedFilter").check();
   assert.equal(await visible.count(),0);
   await page.locator("#squadClearFilters").click();
   await page.locator("#squadFilterToggle").click();
   await page.locator("#squadQuickToggle").click();
   await page.locator("#quickSquadFill").click();
   assert.equal(await page.locator("#squadSlotCount").innerText(),"3 / 3");
   assert.match(await slots.first().innerText(),/Fixture-12/);
   await page.locator("#squadOrderToggle").click();
   assert.equal(await page.locator("#squadQuickPanel").isVisible(),false);
   await page.locator("#squadOrderSpeed").click();
   const order=await page.locator("#squadOrderList .squad-order-row strong").allTextContents();
   for(let i=0;i<3;i++)assert.ok((await slots.nth(i).innerText()).includes(order[i].split(": ")[1]));
   await page.locator("#squadOrderToggle").click();
   await slots.nth(2).click();
   assert.equal(await page.locator("#squadSlotCount").innerText(),"2 / 3");
   assert.equal(await start.isEnabled(),true);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   if(process.env.SCANBORN_SQUAD_SCREENSHOTS){
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:process.env.SCANBORN_SQUAD_SCREENSHOTS+"/squad-"+width+".png",fullPage:true});
   }
   // Scroll down to the briefing, without losing access to the action.
   await page.locator("#nextBattleBriefingHeading").scrollIntoViewIfNeeded();
   button=await start.boundingBox();nav=await page.locator("#mainGameNav").boundingBox();
   assert.ok(button.y+button.height<=nav.y+1 && button.y>=0);
   await page.locator("#squadBriefingMore summary").click();
   assert.match(await page.locator("#nextBattleRewards").innerText(),/Honour Coins/);
   assert.deepEqual(await saved(page),before,"squad navigation and picks never modify collection or inventory");
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});

test("Mobile BornDex pages large collections and opens dedicated tabbed profiles without changing saves",async()=>{
 for(const width of [320,390,430]){
  const {context,page,errors}=await fixture({count:25,width,height:width===320?568:844});
  try{
   const gearCode="4006381333931";
   await page.evaluate(code=>{
    const state=JSON.parse(localStorage.getItem("monsterDiscoveryExpansion"));
    state.claims[code]={kind:"equipment",gear:"lens",tier:0};
    localStorage.setItem("monsterDiscoveryExpansion",JSON.stringify(state));
   },gearCode);
   await page.reload({waitUntil:"domcontentloaded"});
   await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
   await openCollection(page);
   const initial=await saved(page);
   const expansion=await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion"));
   const cards=page.locator("#collectionList .monster-card:visible");
   assert.equal(await cards.count(),8);
   assert.equal(await page.locator("#collectionPageLabel").textContent(),"Page 1 of 4");
   await page.locator("#collectionSort").selectOption("level");
   assert.match(await cards.first().textContent(),/Fixture-24/);
   await page.locator("#collectionNextPage").click();
   assert.equal(await page.locator("#collectionPageLabel").textContent(),"Page 2 of 4");
   const card=cards.first(),code=await card.getAttribute("data-collection-code");
   const name=await card.locator(".collection-card-name").textContent();

   if(process.env.SCANBORN_COLLECTION_SCREENSHOTS){
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:process.env.SCANBORN_COLLECTION_SCREENSHOTS+"/collection-"+width+".png",fullPage:true});
   }
   await card.getByRole("button",{name:"View details",exact:true}).scrollIntoViewIfNeeded();
   const priorScroll=await page.evaluate(()=>window.scrollY);
   await card.getByRole("button",{name:"View details",exact:true}).click();
   const profile=page.locator("#collectionProfile");
   assert.equal(await page.locator("#collectionList").isVisible(),false);
   assert.equal(await profile.locator("#collectionMonsterName").textContent(),name);
   assert.equal(await profile.locator(".collection-detail-hero img").count()>0,true);
   assert.equal(await profile.locator(".monster-six-stats").isVisible(),true);
   assert.equal(await page.getByRole("tab",{name:"Stats",exact:true}).getAttribute("aria-selected"),"true");
   assert.equal(await page.getByRole("tabpanel").count(),1);
   for(const tab of await profile.getByRole("tab").all()){
    const b=await tab.boundingBox();assert.ok(b.height>=44&&b.x>=-1&&b.x+b.width<=width+1);
   }
   if(process.env.SCANBORN_COLLECTION_SCREENSHOTS){
    await page.evaluate(()=>window.scrollTo(0,0));
    await page.screenshot({path:process.env.SCANBORN_COLLECTION_SCREENSHOTS+"/detail-"+width+".png",fullPage:true});
   }
   await page.getByRole("tab",{name:"Equipment",exact:true}).click();
   const gear=profile.getByLabel("Held item",{exact:true});
   assert.equal(await gear.isVisible(),true);
   await gear.selectOption(gearCode);
   await page.getByRole("tab",{name:"Moves",exact:true}).click();
   const moves=profile.locator(".collection-tabbed-kit > label.kit-moves select");
   assert.equal(await moves.count(),4);
   const former=await moves.first().inputValue();
   const other=await moves.nth(1).inputValue();
   await moves.first().selectOption(other);
   assert.equal(await moves.nth(1).inputValue(),former,"swapping existing unlocked moves preserves the four-slot draft");
   await page.getByRole("tab",{name:"Progression",exact:true}).click();
   assert.equal(await profile.getByRole("button",{name:"Open Training Centre"}).isVisible(),true);
   const exp=profile.getByRole("button",{name:"Use EXP",exact:true});
   assert.equal(await exp.getAttribute("aria-expanded"),"false");
   await exp.click();
   assert.equal(await profile.getByRole("button",{name:/Plan next level/}).isVisible(),true);
   assert.equal(await profile.locator(".monster-six-stats").isVisible(),false);
   await page.getByRole("tab",{name:"Moves",exact:true}).click();
   assert.equal(await moves.first().inputValue(),other);
   await page.getByRole("tab",{name:"Equipment",exact:true}).click();
   assert.equal(await gear.inputValue(),gearCode,"equipment draft survives tab switches");
   assert.equal(await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion")),expansion,"previewing and switching never equips or consumes anything");
   assert.deepEqual(await saved(page),initial);
   await profile.getByRole("button",{name:"Save changes",exact:true}).click();
   const committed=await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")));
   assert.equal(committed.equipped[code],gearCode);
   assert.equal(committed.moves[code][0],other);
   assert.equal(committed.moves[code][1],former);
   assert.deepEqual(await saved(page),initial);
   await profile.getByRole("button",{name:"‹ Back to collection",exact:true}).click();
   assert.equal(await page.locator("#collectionPageLabel").textContent(),"Page 2 of 4");
   assert.equal(await page.evaluate(()=>document.activeElement?.closest(".monster-card")?.dataset.collectionCode),code);
   assert.ok(Math.abs(await page.evaluate(()=>window.scrollY)-priorScroll)<80,"return preserves roster scroll");
   await page.locator("#collectionSearch").fill(name);
   assert.equal(await page.locator("#collectionPager").isVisible(),false);
   assert.equal(await cards.count(),1);
   await page.locator("#collectionSearch").fill("");
   await page.locator("#collectionFilterFoldout summary").click();
   await page.locator("#collectionLevelFilter").selectOption("26-50");
   assert.equal(await cards.count(),0);
   await page.locator("#collectionClearFilters").click();
   assert.equal(await cards.count(),8);
   await cards.first().locator(".monster-pin-button").click();
   await page.locator("#collectionPinnedFilter").click();
   assert.equal(await cards.count(),1);
   assert.equal(await page.locator("#collectionPager").isVisible(),false);
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   assert.deepEqual(await saved(page),initial);
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});

test("Home dashboard keeps play actions, Seeker progress, rewards and discovery routes usable on iPhone without changing saves",async()=>{
 const {context,page,errors}=await fixture({width:320,height:700,lifetimeWins:2});
 try{
  const home=page.locator("#homeSection");
  const before=await saved(page);
  await home.waitFor({state:"visible"});
  await page.locator("#homeStoryProgress").waitFor({state:"visible"});
  assert.match(await page.locator("#homeStoryProgressText").textContent(),/stages cleared/);
  assert.match(await page.locator("#homeHunterIdentity").textContent(),/Test Seeker/);
  assert.equal(await page.locator("#homeHunterIdentity progress").count(),1);
  assert.match(await page.locator("#homeEnergyStatus").textContent(),/Guest scanning/);
  assert.equal(await page.locator("#homeEnergyRefresh").isVisible(),false);
  for(const width of [320,390,430]){
   await page.setViewportSize({width,height:844});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),"No horizontal overflow at "+width);
   for(const selector of ["#homeScanner .home-scan","#homeStory button","#homeSection .home-actions button"]){
    for(const box of await page.locator(selector).evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height)))assert.ok(box>=44,"Touch target is at least 44px");
   }
  }
  const homeNav=page.locator('#mainGameNav button[data-section="homeSection"]');
  await page.locator("#homeRewardCentre summary").click();
  assert.equal(await page.locator("#homeStandardRewardsButton").isVisible(),true);
  await page.locator("#homeDailyDashboard summary").click();
  assert.equal(await page.locator("#homeDailyObjectives .home-daily-objective").count(),2);
  assert.equal(await page.locator("#homeDailyObjectives .home-daily-objective small").count(),3);
  await page.locator("#homeDailyDashboard summary").click();
  await page.locator("#homeRewardCentre summary").click();
  await page.locator("#homeSection .home-actions").getByRole("button",{name:"BornDex",exact:true}).click();
  await page.locator("#bestiarySection").waitFor({state:"visible"});
  await homeNav.click();await home.waitFor({state:"visible"});
  await page.locator("#homeSection .home-actions").getByRole("button",{name:"Training Centre",exact:true}).click();
  await page.locator("#trainingSection").waitFor({state:"visible"});
  await homeNav.click();await home.waitFor({state:"visible"});
  assert.match(await page.locator("#homeStory h2").textContent(),/The United Signal.*Optional trials/);
  await page.locator("#homeStory").getByRole("button",{name:"Continue trials"}).click();
  await page.locator("#adventureStory").waitFor({state:"visible"});
  await homeNav.click();await home.waitFor({state:"visible"});
  await page.locator("#homeScanner .home-scan").click();
  await page.locator("#scannerSection").waitFor({state:"visible"});
  await homeNav.click();await home.waitFor({state:"visible"});
  assert.deepEqual(await saved(page),before);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});


test("Seeker Profile dashboard keeps rank, records and V4 editor accessible on iPhone without implicit saves",async()=>{
 const {context,page,errors}=await fixture({width:320,height:700,lifetimeWins:2});
 try{
  const before=await saved(page);
  const beforeProfile=await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion"));
  await page.locator("#homeHunterIdentity").getByRole("button",{name:"View Seeker profile",exact:true}).click();
  const root=page.locator("#hunterProfileList");
  const hero=page.locator("#seekerProfileHero");
  await hero.waitFor({state:"visible"});
  assert.deepEqual(await root.locator(":scope > article").evaluateAll(nodes=>nodes.map(n=>n.id)),["seekerProfileHero","seekerRankCard","seekerFavouriteCard","seekerLifetimeRecord","seekerMedalsCard","seekerProfileEdit"]);
  assert.match(await hero.textContent(),/Test Seeker/);
  assert.equal(await page.locator("#seekerRankCard progress").count(),1);
  assert.match(await page.locator("#seekerFavouriteCard").textContent(),/No favourite selected/);
  assert.equal(await page.locator("#seekerLifetimeRecord .seeker-stat-tile").count(),8);
  assert.equal(await page.locator("#seekerLifetimeRecord .seeker-stat-tile").filter({hasText:"Scanborn collected"}).locator("strong").textContent(),"3");
  assert.equal(await page.locator("#seekerLifetimeRecord .seeker-stat-tile").filter({hasText:"Recorded battle wins"}).locator("strong").textContent(),"2");
  assert.equal(await page.locator("#noHunterBadges").isVisible(),true);
  const canvas=hero.locator(".seeker-avatar-stage canvas");
  await canvas.waitFor({state:"visible"});
  await canvas.evaluate(el=>{window.__profileDashboardCanvas=el;});
  for(const width of [320,390,430]){
   await page.setViewportSize({width,height:844});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"No horizontal overflow at "+width);
   const heights=await root.locator("button:visible,select:visible,input:visible").evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
   assert.ok(heights.length>5&&heights.every(h=>h>=44),"Touch sized profile actions at "+width);
  }
  await hero.getByRole("button",{name:"Full-screen editor",exact:true}).click();
  const dialog=root.locator(".seeker-focus-dialog[open]");await dialog.waitFor({state:"visible"});
  assert.equal(await dialog.locator("canvas").evaluate(c=>c===window.__profileDashboardCanvas),true);
  assert.equal(await root.locator(".seeker-raster-avatar canvas").count(),1);
  const choice=dialog.getByRole("combobox",{name:"Hairstyle",exact:true});
  const current=await choice.inputValue();
  const another=await choice.locator("option").evaluateAll((options,value)=>options.find(o=>o.value!==value).value,current);
  await choice.selectOption(another);
  await dialog.getByRole("button",{name:"Back",exact:true}).click();
  await dialog.waitFor({state:"hidden"});
  assert.equal(await canvas.evaluate(c=>c===window.__profileDashboardCanvas),true);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion")),beforeProfile,"Preview never saves");
  await hero.getByRole("button",{name:"Edit name & favourite",exact:true}).click();
  assert.equal(await page.locator("#seekerProfileName").evaluate(el=>document.activeElement===el),true);
  await page.locator("#seekerFavouriteCard").getByRole("button",{name:"Choose favourite",exact:true}).click();
  assert.equal(await page.locator("#seekerProfileFavourite").evaluate(el=>document.activeElement===el),true);
  assert.deepEqual(await saved(page),before);
  await page.locator("#seekerMedalsCard").getByRole("button",{name:"View missions & achievements",exact:true}).click();
  await page.locator("#missionsSection").waitFor({state:"visible"});
  await page.locator('#mainGameNav button[data-section="homeSection"]').click();
  await page.locator("#homeHunterIdentity").getByRole("button",{name:"View Seeker profile",exact:true}).click();
  await hero.waitFor({state:"visible"});
  assert.equal(await root.locator(".seeker-layered-controls").count(),1);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion")),beforeProfile);
  assert.deepEqual(await saved(page),before);
  // Only an explicit save commits a new favourite; all other saved game data stays intact.
  const favourite=page.locator("#seekerProfileFavourite");
  await favourite.selectOption({index:1});
  const code=await favourite.inputValue();
  await root.getByRole("button",{name:"SAVE PROFILE",exact:true}).click();
  await page.locator("#seekerProfileStatus[data-state=success]").waitFor();
  const committed=await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")));
  assert.equal(committed.profile.name,"Test Seeker");
  assert.equal(committed.profile.favourite,code);
  assert.equal(committed.profile.avatarV4.enabled,true);
  const original=JSON.parse(beforeProfile);
  const {profile:ignored,...rest}=committed;
  const {profile:oldProfile,...oldRest}=original;
  assert.deepEqual(rest,oldRest,"Saving profile never changes other expansion data");
  const chosen=JSON.parse(before.collection).find(m=>m.barcode===code);
  assert.ok(chosen);
  assert.ok((await page.locator("#seekerFavouriteCard").textContent()).includes("Level "+chosen.level));
  assert.deepEqual(await saved(page),before);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});


test("Missions dashboard groups objectives and prioritises ready rewards without changing saves on iPhone",async()=>{
 const {context,page,errors}=await fixture({width:320,height:700});
 try{
  await seedReadyMissions(page);
  const before=await missionBalances(page),beforeRoster=await saved(page);
  const panel=page.locator("#missionsClaimPanel"),list=page.locator("#missionsList");
  assert.match(await panel.locator("#missionsClaimOverview").textContent(),/3 rewards ready to claim · 150 HC/);
  assert.ok(await page.evaluate(()=>document.querySelector("#missionsClaimPanel").getBoundingClientRect().top<document.querySelector("#missionsList").getBoundingClientRect().top));
  const groups=list.locator("[data-mission-group]");
  assert.deepEqual(await groups.evaluateAll(nodes=>nodes.map(n=>n.dataset.missionGroup)),["daily","weekly","season","lifetime"]);
  assert.equal(await list.locator('[data-mission-category="daily"]').count(),3);
  assert.equal(await list.locator('[data-mission-category="weekly"]').count(),3);
  assert.equal(await list.locator('[data-mission-category="season"]').count(),4);
  assert.equal(await list.locator('[data-mission-category="lifetime"]').count(),14);
  assert.match(await groups.first().textContent(),/0\/3 claimed · 3 ready/);
  const dailyTrack=list.locator('[data-mission-track="daily"]');
  assert.equal(await dailyTrack.locator('strong').textContent(),"Daily scans · 5/5");
  assert.equal(await dailyTrack.locator('progress').count(),1);
  assert.deepEqual(await dailyTrack.locator('[data-mission-id]').evaluateAll(rows=>rows.map(row=>row.dataset.missionId)),["dailyEvolve","dailyScan"]);
  assert.equal(await list.locator('[data-mission-track]').count(),3);
  for(const width of [320,390,430]){
   await page.setViewportSize({width,height:844});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"No horizontal overflow at "+width);
   const heights=await page.locator("#missionsSection button:visible,#missionsCategoryFilter").evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
   assert.ok(heights.length>10&&heights.every(h=>h>=44),"Touch-sized targets at "+width);
  }
  const category=page.locator("#missionsCategoryFilter");
  await category.selectOption("weekly");
  assert.deepEqual(await list.locator("[data-mission-group]:visible").evaluateAll(nodes=>nodes.map(n=>n.dataset.missionGroup)),["weekly"]);
  await page.locator('#missionsFilters [data-missions-filter="ready"]').click();
  assert.equal(await list.locator("[data-mission-group]:visible").count(),0);
  assert.equal(await page.locator("#missionsFilterEmpty").isVisible(),true);
  await panel.locator("#missionsClaimShortcut").click();
  assert.equal(await category.inputValue(),"all");
  assert.equal(await list.locator("[data-mission-group]:visible").count(),4);
  assert.equal(await list.locator("[data-mission-status=ready]:visible").count(),3);
  await category.selectOption("lifetime");
  await page.locator('#missionsFilters [data-missions-filter="claimed"]').click();
  await page.locator('#mainGameNav button[data-section="homeSection"]').click();
  await page.locator("#homeDailyDashboard summary").click();
  await page.locator("#homeDailyAction").click();
  await page.locator("#missionsSection").waitFor({state:"visible"});
  assert.equal(await category.inputValue(),"all","Home daily shortcut restores a hidden category");
  assert.equal(await page.locator('#missionsFilters [data-missions-filter="all"]').getAttribute("aria-pressed"),"true");
  assert.equal(await list.locator('[data-mission-id="dailyScan"] button').evaluate(el=>document.activeElement===el),true);
  assert.deepEqual(await missionBalances(page),before);
  assert.deepEqual(await saved(page),beforeRoster);
  await panel.locator("#missionsClaimAll").click();
  await page.locator(".reward-dialog button").click();
  const after=await missionBalances(page);
  assert.equal(after.coins,before.coins+150);
  assert.deepEqual([...after.missions.claimed].sort(),["dailyEvolve","dailyScan","dailyWin"]);
  assert.match(await panel.locator("#missionsClaimOverview").textContent(),/No mission rewards ready/);
  assert.match(await groups.first().textContent(),/3\/3 claimed/);
  assert.equal(await panel.locator("#missionsClaimAll").isVisible(),false);
  assert.deepEqual(await saved(page),beforeRoster);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Adventure dashboard mobile regression shows real progress first without changing saves",async()=>{
 const {context,page,errors}=await fixture({width:320,regions:1,medals:[0],lifetimeWins:2});
 try{
  const progress=()=>page.evaluate(()=>Object.fromEntries(["monsterCollection","monsterInventory","monsterRegionProgress","monsterRegionBossMedals","monsterDiscoveryExpansion","monsterHunterMissions"].map(key=>[key,localStorage.getItem(key)])));
  const before=await progress();
  await page.evaluate(()=>window.showSection("adventureSection"));
  const menu=page.locator("#adventureMenu");
  assert.equal(await menu.locator("button").count(),3);
  assert.equal(await menu.locator("button").first().getAttribute("id"),"adventureStoryButton");
  assert.match(await page.locator("#adventureRegionsNote").textContent(),/1\/4 regions cleared/);
  assert.equal(await page.locator("#adventureRegionsMenuProgress").evaluate(el=>el.value),1);
  assert.equal(await menu.locator("progress:visible").count(),3);
  const checkMobile=async()=>{
    for(const width of [320,390,430]){
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"No horizontal overflow at "+width);
      const heights=await page.locator("#adventureSection button:visible,#adventureSection select:visible,#habitatPanel button:visible").evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
      assert.ok(heights.length>0&&heights.every(h=>h>=44),"Touch targets at "+width);
    }
  };
  await checkMobile();
  await page.locator("#adventureStoryButton").click();
  const chapter=page.locator(".adventure-current-chapter");
  assert.equal(await chapter.isVisible(),true);
  assert.match(await chapter.locator(".adventure-objective").textContent(),/^Objective:/);
  assert.equal(await chapter.evaluate(el=>!!(el.querySelector("button").compareDocumentPosition(el.lastElementChild)&Node.DOCUMENT_POSITION_FOLLOWING)),true);
  assert.equal(await page.locator(".adventure-chapter-journal > section").count(),7);
  await checkMobile();
  const nav=page.locator("#adventureQuickNav");
  await nav.getByRole("button",{name:"Regions",exact:true}).click();
  assert.equal(await page.locator("#adventureRegionCards .region-landscape").count(),4);
  assert.equal(await page.locator("#adventureRegionCards .region-current button").isEnabled(),true);
  assert.equal(await page.locator("#adventureRegionCards .region-locked button:disabled").count(),2);
  await checkMobile();
  await nav.getByRole("button",{name:"Expeditions",exact:true}).click();
  assert.match(await page.locator("#expeditionPanel").textContent(),/not elapsed time/);
  assert.equal(await page.locator("#expeditionPanel details summary").filter({hasText:"Locked routes"}).count(),1);
  await checkMobile();
  await page.locator("#adventureBack").click();
  assert.equal(await page.getByRole("button",{name:"Return to Expeditions"}).isVisible(),true);
  await page.evaluate(()=>window.openMonsterReserve());
  await page.locator("#sanctuaryHabitats").click();
  assert.equal(await page.locator("#habitatPanel article").count(),15);
  assert.equal(await page.locator("#habitatPanel article progress").count(),15);
  assert.equal(await page.locator("#habitatPanel [data-habitat-state=ready]").count(),0);
  await checkMobile();
  assert.equal(await page.locator("#collectionRoster").isVisible(),false);
  assert.deepEqual(await progress(),before);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Secondary pages mobile regression: grouped navigation and ten polished screens preserve existing saves",async()=>{
 const {context,page,errors}=await fixture({count:3,width:320,lifetimeWins:2});
 try{
  await page.evaluate(()=>{
   const roster=JSON.parse(localStorage.getItem("monsterCollection"));roster[0].level=25;roster[2].level=25;roster[1].reserved=true;localStorage.setItem("monsterCollection",JSON.stringify(roster));
   localStorage.setItem("monsterHunterEconomy","40");
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  const menu=page.locator("#moreSection"),openMenu=()=>page.locator('#mainGameNav [data-section="moreSection"]').click();
  const open=async id=>{await openMenu();await menu.locator('[data-section="'+id+'"]').click();await page.locator("#"+id).waitFor({state:"visible"});};
  const fit=async id=>{
    for(const width of [320,390,430]){
      await page.setViewportSize({width,height:844});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),id+" no overflow at "+width);
      const heights=await page.locator("#"+id+" button:visible,#"+id+" select:visible").evaluateAll(nodes=>nodes.map(node=>node.getBoundingClientRect().height));
      assert.ok(heights.every(h=>h>=44),id+" touch targets at "+width);
    }
  };
  // Genesis Lab already awards unlocked milestones on entry. Preserve that behaviour, then snapshot.
  await open("researchSection");
  assert.equal(await page.locator("#researchOverallProgress").evaluate(el=>el.max),18);
  assert.equal(await page.locator("#researchList article").count(),6);
  assert.equal(await page.locator(".research-branch-summary").count(),6);
  await fit("researchSection");
  const before=await saved(page),economy=await page.evaluate(()=>localStorage.getItem("monsterHunterEconomy")),expansion=await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion"));
  await openMenu();
  const destinations=await menu.locator("button[data-section]").evaluateAll(nodes=>nodes.map(node=>node.dataset.section));
  assert.equal(destinations.length,12);assert.ok(!destinations.includes("breedingSection"));assert.equal(new Set(destinations).size,destinations.length);
  assert.equal(await menu.locator("[data-menu-destination=reserve]").count(),1);
  await fit("moreSection");
  await open("trainingSection");
  await page.locator(".training-roster").getByRole("button",{name:/Fixture-0/}).click();
  assert.equal(await page.locator(".training-selected-hero").isVisible(),true);
  assert.equal(await page.locator(".training-allowance").evaluate(el=>el.max),8);
  assert.equal(await page.locator(".stat-training-card").count(),6);
  await fit("trainingSection");
  await openMenu();await menu.locator("[data-menu-destination=reserve]").click();
  await page.locator("#sanctuaryHatchery").click();
  assert.match(await page.locator(".breeding-availability").textContent(),/2 eligible Scanborn/);
  const first=page.getByRole("combobox",{name:"First parent"}),second=page.getByRole("combobox",{name:"Second parent"});
  await first.selectOption({index:1});await second.selectOption({index:1});
  assert.match(await page.locator(".breeding-gene-preview").textContent(),/Compatible/);
  assert.equal(await page.getByRole("button",{name:"CREATE BREEDING EGG"}).isEnabled(),true);
  await fit("breedingList");
  await open("marketplaceSection");
  assert.equal(await page.locator("#marketplaceList article").count(),6);
  assert.equal(await page.locator("#marketplaceList article:visible").count(),3);
  assert.deepEqual(await page.locator("#stSwitch button").allTextContents(),["Supplies","Training","Upgrades","Special","Cosmetics"]);
  await page.locator("#stShowTraining").click();
  assert.equal(await page.locator("#marketplaceList article:visible").count(),3);
  assert.equal(await page.locator("#marketplaceList article:visible button:disabled").count(),3);
  assert.match(await page.locator("#marketplaceList article:visible").first().textContent(),/20 more HC needed/);
  await page.locator("#stShowSupplies").click();
  assert.equal(await page.locator("#marketplaceList article:visible").count(),3);
  await fit("marketplaceSection");
  assert.equal(await page.locator("#stSignIn").isVisible(),true);
  assert.equal(await page.locator("#stRefresh").isVisible(),false);
  assert.equal(await page.locator("#stBuyEnergy").isDisabled(),true);
  for(const tab of ["Training","Upgrades","Styles","Coins","Earn","Shards","Special"]){
    await page.locator("#stShow"+tab).click();
    assert.equal(await page.locator("#stPanel [aria-pressed=true]:is(#stSwitch button,.st-wallet button)").count(),1);
    assert.equal(await page.locator("#stShow"+tab).getAttribute("aria-pressed"),"true");
    await fit("marketplaceSection");
  }
  assert.equal(await page.locator('[data-st-bundle="stone"]').isDisabled(),true);
  assert.equal(await page.locator("#stBuyFeather").isDisabled(),true);
  await page.locator("#stPacks summary").click();
  assert.equal(await page.locator("#stPacks :is(button,a,form,input,iframe),#marketplaceSection form,#marketplaceSection a[href*=checkout]").count(),0);
  assert.doesNotMatch(await page.locator("#stPacks").textContent(),/£|GBP|token packs/i);
  assert.match(await page.locator("#marketplaceSection").textContent(),/Real-money purchases are disabled/);
  await page.locator("#stShowSupplies").click();
  assert.equal(await page.locator("#marketplaceList article:visible").count(),3);
  await openMenu();await menu.locator("[data-menu-destination=reserve]").click();
  assert.equal(await page.locator("#sanctuaryOverview").isVisible(),true);
  assert.match(await page.locator("#sanctuaryCounts").textContent(),/1 stored · 2 active/);
  assert.equal(await page.locator("#collectionList").getByRole("button",{name:"Return to active collection"}).count(),1);
  await fit("collectionSection");
  await page.locator("#activeMonstersButton").click();
  assert.equal(await page.locator("#sanctuaryOverview").isVisible(),false);
  await open("hunterClubsSection");await fit("hunterClubsSection");
  await open("communityHuntSection");await fit("communityHuntSection");
  await open("settingsSection");
  await page.locator('[data-settings-target="saveRecoveryHeading"]').click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),"saveRecoveryHeading");
  assert.equal(await page.locator("#backupCollectionButton").isVisible(),true);
  await fit("settingsSection");
  await open("helpSection");
  await page.locator('[data-help-query="camera permission"]').click();
  assert.equal(await page.locator("#gameHelpTopics details:visible").count(),1);
  assert.match(await page.locator("#gameHelpTopics details:visible").textContent(),/Scanning & energy/);
  await page.locator("#gameHelpClear").click();
  assert.equal(await page.locator("#gameHelpTopics details:visible").count(),8);
  await fit("helpSection");
  assert.deepEqual(await saved(page),before);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterHunterEconomy")),economy);
  assert.equal(await page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion")),expansion);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("public beta scope displays only three chapters and 50 victories per ladder on mobile, without truncating saves",async()=>{
 const {context,page,errors}=await fixture({width:320,regions:4,medals:[0,1,2,3],championship:2,betaScope:true,
   ladderProgress:{standardCleared:350,rivalCleared:200,towerBest:27,claims:Object.fromEntries([0,1,2].map(i=>["STORY-TRIAL-"+i,{kind:"equipment",gear:"fang",tier:1}]))}});
 try{
  const original=await page.evaluate(()=>Object.fromEntries(["monsterCollection","monsterInventory","monsterDiscoveryExpansion","monsterRegionProgress","monsterRegionBossMedals","monsterChampionshipWins"].map(k=>[k,localStorage.getItem(k)])));
  await page.evaluate(()=>window.showSection("adventureSection"));
  assert.match(await page.locator("#adventureStoryNote").textContent(),/Beta story complete/);
  await page.locator("#adventureStoryButton").click();
  assert.equal(await page.locator("#adventureStoryBody progress").evaluate(el=>el.max),3);
  assert.equal(await page.locator(".adventure-chapter-journal > section").count(),3);
  assert.match(await page.locator(".adventure-current-chapter").textContent(),/Beta story complete/);
  await page.locator("#adventureQuickNav").getByRole("button",{name:"Regions",exact:true}).click();
  assert.equal(await page.locator("#adventureRegionCards > article").count(),1);
  assert.match(await page.locator("#adventureProgressLabel").textContent(),/1\/1/);
  await page.evaluate(()=>window.showSection("battleSection"));
  await page.locator("#battleHubEndgameTab").click();
  assert.equal(await page.locator("#battleChampionshipButton").isDisabled(),true);
  assert.equal(await page.locator("#battleTowerButton").isDisabled(),true);
  await page.locator("#battleHubSoloTab").click();
  for(const id of ["standardJourneyBar","rivalJourneyBar"]){
   assert.deepEqual(await page.locator("#"+id).evaluate(el=>[el.value,el.max]),[50,50]);
  }
  await page.locator("#arenaModeButton").click();
  const replay=page.locator("#ladderReplayStage");
  assert.deepEqual(await replay.evaluate(el=>[...el.options].filter(o=>!o.disabled).map(o=>o.value)),["4","40","50"]);
  await replay.selectOption("50");
  assert.match(await page.locator("#nextBattleOpponent").textContent(),/50\/50.*Replay \/ practice.*level 13/i);
  assert.deepEqual(await page.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(original)),original);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("release chooser keeps all 61 Sanctuary rows readable with long gift IDs and large text",async()=>{
 const {context,page,errors}=await fixture({count:62,width:390,height:844});
 try{
  await page.evaluate(()=>{
    const owned=JSON.parse(localStorage.getItem("monsterCollection"));
    for(let i=1;i<owned.length;i++){
      owned[i]={...owned[i],barcode:"GIFT-01234567-89ab-4cde-8f01-23456789abcd-"+i,
        nickname:i===2?"Very long Sanctuary Scanborn nickname with several words":"Sanctuary "+i,
        name:i%2?"Tideclaw":"Emberfang",familyId:i%2?"water":"fire",
        level:1,rarity:i===1?"Common":"Legendary",reserved:true};
    }
    localStorage.setItem("monsterCollection",JSON.stringify(owned));
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  const before=await saved(page);
  const open=async()=>{
    await openCollection(page);
    await page.locator("#reserveMonstersButton").click();
    await page.locator("#collectionReleaseMode").click();
    await page.locator("#bulkReleaseDialog").waitFor({state:"visible"});
  };
  await open();
  const dialog=page.locator("#bulkReleaseDialog");
  const list=dialog.locator("#bulkReleaseList");
  const assertRows=async()=>{
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const geometry=await list.evaluate(el=>{
      const rect=e=>e.getBoundingClientRect();
      const rows=[...el.querySelectorAll(".bulk-release-row")];
      const failures=[];
      for(let i=0;i<rows.length;i++){
        const b=rect(rows[i]);
        if(b.height<43.9)failures.push("row "+i+" below touch target");
        if(i&&b.top<rect(rows[i-1]).bottom+4)failures.push("row "+i+" overlaps predecessor");
        for(const content of rows[i].querySelectorAll("strong,small")){
          const c=rect(content);
          if(c.top<b.top-1||c.bottom>b.bottom+1||c.left<b.left-1||c.right>b.right+1)
            failures.push("row "+i+" content exceeds row");
          // A wrapped line must also fit inside its own element.
          if(content.scrollWidth-content.clientWidth>1||content.scrollHeight-content.clientHeight>1)
            failures.push("row "+i+" content overflow");
        }
      }
      return {rows:rows.length,protected:rows.filter(row=>row.disabled).length,failures,
        horizontal:el.scrollWidth-el.clientWidth,scrollable:el.scrollHeight>el.clientHeight};
    });
    assert.equal(geometry.rows,61);
    assert.equal(geometry.protected,60);
    assert.deepEqual(geometry.failures,[],JSON.stringify(geometry));
    assert.ok(geometry.horizontal<2&&geometry.scrollable,JSON.stringify(geometry));
    await list.evaluate(el=>{el.scrollTop=el.scrollHeight;});
    assert.ok(await list.evaluate(el=>el.scrollTop>0),"all rows accessible by scrolling");
    await list.evaluate(el=>{el.scrollTop=0;});
  };
  await assertRows();
  for(const width of [320,430,390]){
    await page.setViewportSize({width,height:844});
    await assertRows();
  }
  // Exact full gift identifiers remain searchable, and protected rows stay disabled.
  const code="GIFT-01234567-89ab-4cde-8f01-23456789abcd-29";
  await dialog.locator("#bulkReleaseSearch").fill(code);
  assert.equal(await list.locator(".bulk-release-row").count(),1);
  assert.equal(await list.locator(".bulk-release-row").getAttribute("data-release-code"),code);
  assert.equal(await list.locator(".bulk-release-row").isEnabled(),false);
  await dialog.locator("#bulkReleaseSearch").fill("");
  await dialog.locator("#bulkReleaseCancel").click();
  await page.evaluate(()=>window.showSection("settingsSection"));
  await page.locator("#accessibilityTextSize").selectOption("large");
  await page.setViewportSize({width:320,height:740});
  await open();
  await assertRows();
  const spare=list.getByRole("button",{name:/^Sanctuary 1 \(/});
  assert.equal(await spare.isEnabled(),true);
  await spare.click();
  assert.match(await dialog.locator("#bulkReleaseCount").textContent(),/1 selected/);
  await dialog.locator("#bulkReleaseCancel").click();
  assert.deepEqual(await saved(page),before,"layout, filtering, selecting and cancelling must never change saves");
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Radiant scan reveals the approved portrait and remains filterable after a reload",async()=>{
  const {context,page,errors}=await fixture({width:390});
  try{
    const requests=[];
    await page.route("**/rest/v1/rpc/scanborn_guest_roll",route=>{
      const id=route.request().postDataJSON();
      requests.push(id);
      return route.fulfill({json:{radiant:true,rewardCode:"0299770000628",token:"11234567-0123-4123-8123-0123456789ab"}});
    });
    const before=JSON.parse((await saved(page)).collection);
    await page.evaluate(()=>showSection("scannerSection"));
    await page.locator("#startButton").click();
    await page.waitForFunction(()=>typeof window.__qolScan==="function");
    await page.evaluate(()=>window.__qolScan("9900000000141",{result:{format:{formatName:"EAN_13"}}}));
    const reveal=page.locator("#scannerRevealDialog");
    await reveal.waitFor({state:"visible",timeout:5000});
    assert.equal(requests.length,1);
    assert.deepEqual(Object.keys(requests[0]),["p_request"]);
    assert.match(await reveal.locator("#monsterPanel h2").innerText(),/Radiant Infernodrake/i);
    const portrait=reveal.locator('#monsterPanel img[data-radiant="true"]');
    await portrait.evaluate(img=>img.decode());
    assert.match(await portrait.getAttribute("src"),/radiant\/portraits\/infernodrake\.webp/);
    await acknowledgeDiscovery(page);
    const monsters=JSON.parse((await saved(page)).collection);
    assert.equal(monsters.length,before.length+1);
    assert.equal(monsters.at(-1).radiant,true);
    assert.equal(monsters.at(-1).barcode,"0299770000628");
    await page.reload();
    await page.waitForFunction(()=>typeof window.showSection==="function");
    await openCollection(page);
    await page.locator(".collection-foldout").first().locator("summary").click();
    await page.locator("#collectionRarityFilter").selectOption("Radiant");
    const cards=page.locator("#collectionList .monster-card");
    assert.equal(await cards.count(),1);
    assert.match(await cards.first().textContent(),/Radiant/);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("club activity filtering · discover, request, join and coordinate across two time zones on small phones",async()=>{
 const leader=await fixture({width:320,timezoneId:"Asia/Tokyo"});
 const scout=await fixture({width:320,timezoneId:"America/New_York"});
 const a=leader.page,b=scout.page;
 try{
  const initial=await Promise.all([saved(a),saved(b)]);
  const now=new Date().toISOString();
  const club={id:"hall",name:"Skyward",publicName:"Moon Raiders 72AA",style:"social",mode:"private",emblem:"sun",language:"any",hours:"any",capacity:30,canList:true};
  const members=[{id:"captain",name:"Captain",leader:true,count:7,style:"social",favourite:"",joinedAt:now}];
  const messages=[],calls=[];
  let application="none",alias=null,announcement=null,poll=null,muted=false,restricted=false;
  // Share the simulated service, never browser storage, between two independent Seekers.
  async function mount(page,id){
    page.setDefaultTimeout(5000);
    await page.exposeFunction("clubService",(action,p)=>{
      const owns=m=>m.id===id;
      if(action==="membership")return members.some(owns)?{name:club.name,members:members.map(m=>({...m,you:owns(m)})),
        inviteCode:"CODE123",activity:[],count:7,goal:20,endsAt:new Date(Date.now()+86400000).toISOString()}:null;
      calls.push({id,action,p});
      if(restricted&&id==="scout")throw Error("Cannot verify access");
      if(action==="settings")Object.assign(club,p);
      if(action==="apply"){application="pending";alias=p.name}
      if(action==="approve")application="approved";
      if(action==="join")members.push({id,name:p.name,joinedAt:now,count:0,style:"social",favourite:"",leader:false});
      const me=members.find(owns);
      if(!me)return {club:null,directory:[{...club,count:members.length,name:club.publicName,request:application,requestName:alias}],more:false};
      if(action==="profile")Object.assign(me,p);
      if(action==="post")messages.unshift({id:"msg"+messages.length,author:id,...p,createdAt:now,reactions:{},mine:null});
      if(action==="react"){const m=messages.find(m=>m.id===p.id);m.reactions[p.reaction]=1;m.mine=p.reaction}
      if(action==="mute")muted=true;
      if(action==="announce")announcement=p.phrase;
      if(action==="poll")poll={id:"vote",topic:p.topic,counts:[0,0,0],mine:null};
      if(action==="vote"){poll.counts[p.choice]++;poll.mine=p.choice}
      return {club:{...club,count:members.length},members:members.map(m=>({...m,you:owns(m),muted:muted&&!owns(m)})),messages,announcement,poll,
        requests:me.leader&&application==="pending"?[{id:"ticket",name:alias,createdAt:now}]:[]};
    });
    await page.evaluate(async()=>{
      const {createHunterClubs}=await import("/hunter-clubs.mjs");
      const find=id=>document.getElementById(id);
      window.showSection("hunterClubsSection");find("hunterClubPanel").hidden=false;find("hunterClubSignIn").hidden=true;
      const api=window.clubAPI=createHunterClubs({find,request:()=>window.clubService("membership"),requestHub:window.clubService,
        defaultName:()=>"Scout",onMembership:()=>{},onJoin:()=>{},pageUrl:location.href});
      await api.refresh();
    });
  }
  const refresh=page=>page.evaluate(()=>window.clubAPI.refresh());
  const tap=async(page,name)=>{
    await page.locator("#hunterClubsSection").getByRole("button",{name,exact:typeof name==="string"}).click();
    await page.locator("#clubHub[aria-busy=true],#hunterClubPanel[aria-busy=true]").waitFor({state:"detached"});
  };
  const pick=(page,name,value)=>page.locator("#clubDialog").getByRole("combobox",{name,exact:true}).selectOption(value);
  const fit=async page=>assert.ok(await page.evaluate(()=>[document.documentElement,document.querySelector("#hunterClubsSection"),document.querySelector("#clubDialog")]
    .every(el=>el.scrollWidth<=el.clientWidth+1)),"The club and dialog fit at 320px");
  await mount(a,"captain");await tap(a,"Club");await tap(a,"Club settings");
  await tap(a,"Moon");await pick(a,"Who can join","request");await pick(a,"Club style","raids");
  await pick(a,"Club language","es");await pick(a,"Active hours","18");await fit(a);await tap(a,"Save settings");
  assert.deepEqual(calls.at(-1).p,{club:"hall",emblem:"moon",style:"raids",language:"es",mode:"request",hours:"18"});
  await mount(b,"scout");await fit(b);await tap(b,"Search & filter");
  await b.getByPlaceholder("Club listing name").fill("Moon");await pick(b,"Play style","raids");
  await pick(b,"Club language","es");await pick(b,"Membership","request");await pick(b,"Active hours","18");await tap(b,"Show clubs");
  assert.deepEqual(calls.at(-1).p,{query:"Moon",style:"raids",language:"es",hours:"18",mode:"request",page:0});
  await tap(b,/Apply · Moon/);await tap(b,"Send request");
  assert.equal(alias,"Scout");assert.match(await b.locator("#clubContent").textContent(),/Pending/);
  await refresh(a);await tap(a,"Approve");assert.equal(calls.at(-1).p.id,"ticket");
  await refresh(b);await tap(b,/Accept · Moon/);await tap(b,"Join club");
  assert.deepEqual(calls.find(c=>c.action==="join").p,{id:"hall",name:"Scout"});
  await tap(b,"Members");await tap(b,"Edit my club profile");
  await pick(b,"Favourite Scanborn","Tideclaw");await pick(b,"Your play style","collectors");await fit(b);await tap(b,"Save profile");
  await refresh(a);await tap(a,"Members");await tap(a,/Scout/);
  assert.match(await a.locator("#clubDialog").textContent(),/TideclawCollectors/);
  await tap(a,"Mention on board");await tap(a,"Welcome to the club!");
  assert.deepEqual(calls.at(-1).p,{club:"hall",phrase:"welcome",target:"scout"});
  await tap(a,"Plan meetup");
  const scheduled=await a.locator('input[type="datetime-local"]').inputValue();
  await tap(a,"Post meetup");assert.equal(messages[0].startsAt,new Date(scheduled+"+09:00").toISOString());
  await tap(a,"Club");await tap(a,"Pin message");await pick(a,"Announcement","goal");await tap(a,"Save announcement");
  await tap(a,"Start poll");await pick(a,"Question","focus");await tap(a,"Open voting");
  await refresh(b);await tap(b,"Board");await fit(b);
  assert.match(await b.locator(".ch-pin").textContent(),/weekly goal/);
  const local=await b.evaluate(date=>new Intl.DateTimeFormat(undefined,{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(new Date(date)),messages[0].startsAt);
  assert.equal(await b.locator(".ch-time").textContent(),local+" · your time");
  await tap(b,/Boss hunt/);assert.deepEqual(calls.at(-1).p,{club:"hall",id:"vote",choice:1});
  await tap(b,/Message language ·/);await pick(b,"Message language","es");
  assert.match(await b.locator("#clubContent").textContent(),/@Scout ¡Te damos la bienvenida al club!/);
  await b.locator(".ch-reactions").first().getByRole("button",{name:/Clap/}).click();
  await b.getByRole("button",{name:"Clap · 1"}).waitFor();
  await tap(b,"Members");await tap(b,/Captain/);await tap(b,"Mute member");await tap(b,"Board");
  assert.equal(await b.locator(".ch-text,.ch-meet").count(),0);
  await tap(b,"Plan meetup");restricted=true;await refresh(b);
  assert.equal(await b.locator("#clubContent,#clubDialog").evaluateAll(nodes=>nodes.every(n=>!n.textContent&&!n.open)),true);
  assert.equal(await b.locator("#hunterClubRestrictedLeave").isVisible(),true);
  assert.equal(await b.locator("#hunterClubCode").inputValue(),"");
  assert.deepEqual(await Promise.all([saved(a),saved(b)]),initial);
  assert.deepEqual([...leader.errors,...scout.errors],[]);
 }finally{await leader.context.close();await scout.context.close()}
});

test("Item Balance Update spends HC only on confirmation and retains recycled and exchanged receipts",async()=>{
 const {context,page,errors}=await fixture({width:375,height:812});
 try{
  page.setDefaultTimeout(7000);
  const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
  const open=id=>page.evaluate(k=>window.showSection(k),id);
  const coins=()=>read("monsterHunterEconomy"),items=()=>read("monsterInventory"),gear=()=>read("monsterDiscoveryExpansion");
  await page.evaluate(()=>{
    const roster=JSON.parse(localStorage.monsterCollection);
    Object.assign(roster[0],{level:95,statTraining:{hp:10,attack:10,defence:10},statPractice:{speed:2}});
    localStorage.monsterCollection=JSON.stringify(roster);
    localStorage.monsterHunterEconomy="1500";
    const expansion=JSON.parse(localStorage.monsterDiscoveryExpansion);
    for(const [i,tier] of [0,1,0,1,2,4].entries())expansion.claims["100000000000"+i]={kind:"equipment",tier,gear:"fang"};
    expansion.equipped[roster[0].barcode]="1000000000000";
    expansion.claims.key1={kind:"key",element:0};expansion.claims.key2={kind:"key",element:0};
    for(let i=0;i<16;i++)expansion.claims["piece"+i]={kind:"fragment",element:0};
    localStorage.monsterDiscoveryExpansion=JSON.stringify(expansion);
  });
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor();
  await open("marketplaceSection");
  await page.locator("#stShowTraining").click();
  await page.locator('[data-offer="prism"] select').selectOption("speed");
  page.once("dialog",d=>d.dismiss());await page.locator('[data-offer="prism"] button').click();assert.equal(await coins(),1500);
  page.once("dialog",d=>d.accept());await page.locator('[data-offer="prism"] button').click();
  assert.equal(await coins(),1000);assert.equal((await items()).stat_speed,1);
  const sheet=page.locator("dialog.item-sheet[open]");
  const chip=page.locator('[data-offer="chip"] button');
  await chip.click();
  await sheet.getByRole("button",{name:"Reduce HP"}).click();
  assert.equal(await sheet.getByRole("button",{name:/Apply changes/}).isDisabled(),true);
  await sheet.getByRole("button",{name:"Increase Speed"}).click();
  assert.equal(await sheet.evaluate(d=>d.scrollWidth<=d.clientWidth+1),true);
  await sheet.getByText("Cancel").click();assert.equal(await coins(),1000);
  await chip.click();
  for(let i=0;i<5;i++)await sheet.getByRole("button",{name:"Reduce HP"}).click();
  assert.equal(await sheet.getByRole("button",{name:"Reduce HP"}).isDisabled(),true);
  for(let i=0;i<5;i++)await sheet.getByRole("button",{name:"Increase Speed"}).click();
  await sheet.getByRole("button",{name:/Apply changes/}).click();
  await page.locator(".reward-dialog button").click();
  const updated=(await read("monsterCollection"))[0];
  assert.equal(updated.statTraining.hp,5);assert.equal(updated.statTraining.speed,5);assert.equal(updated.statPractice.speed,2);
  assert.equal(await coins(),250);
  await open("inventorySection");
  await page.locator('[data-inventory-category="equipment"]').click();
  await page.locator(".open-recycler").click();
  assert.equal(await sheet.getByRole("checkbox").count(),3);
  for(const box of await sheet.getByRole("checkbox").all())await box.check();
  page.once("dialog",d=>d.accept());
  await sheet.getByRole("button",{name:/Recycle 3/}).click();await page.locator(".reward-dialog button").click();
  assert.equal((await items()).crystal,1);
  assert.equal(await page.locator(".inventory-equipment-card").count(),3);
  const after=await gear();
  assert.equal(Object.keys(after.claims).length,24);assert.equal(after.equipped[updated.barcode],"1000000000000");
  assert.equal(Object.values(after.claims).filter(r=>r.used).length,3);
  await page.locator("#inventoryMoreToggle").click();await page.locator('[data-inventory-category="relic"]').click();
  page.once("dialog",d=>d.accept());
  await page.getByRole("button",{name:/Trade 1 spare key for 4 Fire/}).click();
  await page.locator(".reward-dialog button").click();
  assert.equal(await page.getByRole("button",{name:/Trade 1 spare/}).count(),0);
  await page.getByRole("button",{name:"ASSEMBLE RELIC"}).first().click();
  await page.locator(".reward-dialog button").click();
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor();
  await open("inventorySection");await page.locator('[data-inventory-category="equipment"]').click();
  assert.equal((await gear()).claims["RELIC-key1"].tier,4);
  assert.equal((await items()).crystal,1);assert.equal(await coins(),250);
  assert.equal(await page.locator(".inventory-equipment-card").count(),4);
  assert.equal(await page.locator(".open-recycler").isDisabled(),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("battle effects decode on mobile, stay independent of music and follow real Guard feedback",async()=>{
 const {context,page,errors}=await fixture({reducedMotion:"no-preference"});
 try{
  const savedBefore=await saved(page);
  // Use the real navigation gestures so the music status above Sound settles
  // before a touch. The first tap also unlocks music, but must not load effects.
  await page.locator("#mainGameNav").getByRole("button",{name:"MORE",exact:true}).tap();
  await page.waitForFunction(()=>window.ScanbornMusic?.status()?.playing==="home");
  await page.getByRole("button",{name:/Settings/}).tap();
  const toggle=page.locator("#soundToggle");
  assert.equal(await toggle.getAttribute("aria-pressed"),"false");
  assert.equal(await page.evaluate(()=>performance.getEntriesByType("resource").some(e=>e.name.includes("/assets/sfx/"))),false);
  await toggle.tap();
  await page.waitForFunction(()=>window.ScanbornSound.context()?.state==="running");
  assert.equal(await toggle.getAttribute("aria-pressed"),"true");
  await page.evaluate(async()=>{
   await Promise.all([window.ScanbornBattleAudio.prepare(),window.ScanbornCries.prepare()]);
   const ctx=window.ScanbornSound.context(),create=ctx.createBufferSource.bind(ctx);
   window.battleSamples=[];
   ctx.createBufferSource=()=>{
    const src=create(),start=src.start.bind(src);
    src.start=(at,offset,length)=>{
     window.battleSamples.push({delay:at-ctx.currentTime,length,duration:src.buffer.duration});
     return start(at,offset,length);
    };
    return src;
   };
  });
  assert.deepEqual(await saved(page),savedBefore);
  await openBattle(page);
  await page.locator("#battleMonsterSelect").getByRole("button",{name:"SELECT SCANBORN",exact:true}).first().tap();
  await page.locator("#startBattleButton").tap();
  await page.locator("#battleArena").waitFor({state:"visible"});
  await page.waitForFunction(()=>window.battleSamples.filter(s=>s.duration>90||Math.abs(s.duration-19.497)<0.05).length===2);
  const calls=await page.evaluate(()=>window.battleSamples.filter(s=>s.duration>90||Math.abs(s.duration-19.497)<0.05));
  assert.ok(calls[0].delay<.02&&calls[1].delay>.4,"Both fighters call in sequence");
  const turn=await page.locator("#battleTurnText").textContent();
  await page.evaluate(()=>{window.battleSamples.length=0;});
  await page.locator("#defendButton").tap();
  await page.waitForFunction(t=>document.getElementById("battleTurnText").textContent!==t,turn);
  const samples=await page.evaluate(()=>window.battleSamples);
  assert.ok(samples.some(s=>s.length===.58&&s.duration>24&&s.delay>0&&s.delay<=.341));
  await page.evaluate(()=>window.showSection("settingsSection"));
  await page.locator("#soundVolume").fill("0");
  assert.equal(await page.evaluate(()=>window.ScanbornBattleAudio.play({kind:"guard"})),null);
  assert.equal(await page.evaluate(()=>window.ScanbornCries.dex("Emberfang")),false);
  assert.equal(await page.evaluate(()=>window.ScanbornMusic.status().enabled),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Training Centre sets preserve practice, save medals once and isolate replays and cancelled sets",async()=>{
 const {context,page,errors}=await fixture({count:2,width:320,height:568});
 try{
  await page.evaluate(()=>{
    const monsters=JSON.parse(localStorage.getItem("monsterCollection"));
    Object.assign(monsters[0],{level:39,statPractice:{speed:2,attack:1}});
    localStorage.setItem("monsterCollection",JSON.stringify(monsters));
  });
  const train=async()=>{
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
    await page.evaluate(()=>showSection("trainingSection"));
    await page.locator(".training-roster button").first().click();
  };
  await train();
  const start=page.locator('[data-training-stat="speed"] button').first();
  const dialog=page.locator("#trainingChallenge");
  const before=await saved(page);
  await start.click();
  await dialog.getByText("Start set",{exact:true}).click();
  await page.evaluate(()=>showSection("collectionSection"));
  assert.equal(await dialog.count(),0);
  assert.deepEqual(await saved(page),before);
  await page.evaluate(()=>showSection("trainingSection"));

  const playSet=wins=>playSpeedSet(dialog,wins);

  await start.click();
  await playSet(3);
  const state=await saved(page);
  const [first,second]=JSON.parse(state.collection);
  assert.equal(first.statTraining.speed,1);
  assert.equal(first.statPractice.speed,1);
  assert.equal(first.statPractice.attack,1);
  assert.equal(first.trainingBests.speed[0].score,3);
  assert.equal(second.trainingBests,undefined);
  assert.equal(state.inventory,before.inventory);
  await train();
  await page.locator(".training-records summary").click();
  assert.match(await page.locator(".training-records").textContent(),/Bronze · Best 3\/5/);
  await page.getByRole("button",{name:/Replay Gate Rush/}).click();
  await playSet(5);
  const afterReplay=await saved(page);
  const updated=JSON.parse(afterReplay.collection)[0];
  assert.deepEqual(updated.statPractice,first.statPractice);
  assert.deepEqual(updated.statTraining,first.statTraining);
  assert.equal(updated.trainingBests.speed[0].score,5);
  assert.ok(updated.trainingBests.speed[0].ms>0);
  await start.click();
  await playSet(2);
  assert.deepEqual(await saved(page),afterReplay);

  // Spend point 30 on Speed. The newly unlocked tier must accept its first
  // personal best even though ordinary training is now disabled.
  await page.evaluate(()=>{
    const roster=JSON.parse(localStorage.getItem("monsterCollection"));
    Object.assign(roster[0],{level:99,statTraining:{hp:9,attack:9,defence:9,speed:2},statPractice:{speed:0}});
    localStorage.setItem("monsterCollection",JSON.stringify(roster));
  });
  await train();
  await start.click();
  await playSet(5);
  const capped=await saved(page);
  const maxed=JSON.parse(capped.collection)[0];
  assert.equal(maxed.statTraining.speed,3);
  assert.equal(maxed.trainingBests.speed[1],undefined);
  assert.equal(await start.isDisabled(),true);
  await page.locator(".training-records summary").click();
  await page.getByRole("button",{name:/Replay Gate Rush · Advanced/}).click();
  assert.match(await dialog.textContent(),/Record attempt only/);
  await playSet(5);
  await train();
  const after=await saved(page);
  const [trained,other]=JSON.parse(after.collection);
  assert.equal(trained.trainingBests.speed[1].score,5);
  assert.ok(trained.trainingBests.speed[1].ms>0);
  assert.deepEqual(trained.statTraining,maxed.statTraining);
  assert.deepEqual(trained.statPractice,maxed.statPractice);
  assert.deepEqual(other,second);
  assert.equal(after.inventory,capped.inventory);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

async function downloadGuestSave(page){
  await page.evaluate(()=>showSection("settingsSection"));
  const result=page.waitForEvent("download");
  await page.locator("#backupCollectionButton").click();
  return readFile(await (await result).path());
}
async function importGuestSave(page,buffer){
  await page.evaluate(()=>showSection("settingsSection"));
  const prompt=page.waitForEvent("dialog");
  await page.locator("#restoreCollectionInput").setInputFiles({name:"scanborn-backup.json",mimeType:"application/json",buffer});
  const confirm=await prompt;
  if(confirm.type()!=="confirm"){await confirm.dismiss();assert.fail(confirm.message());}
  const result=page.waitForEvent("dialog");
  await confirm.accept();
  const notice=await result;
  assert.equal(notice.type(),"alert");
  assert.match(notice.message(),/restored/i);
  const reload=page.waitForEvent("domcontentloaded");
  await notice.accept();
  await reload;
  await page.locator("#homeHunterIdentity").waitFor();
}

test("Backup restores the scan streak earned by three distinct camera scans",async()=>{
  const {context,page,errors}=await fixture();
  try{
    await page.evaluate(()=>{window.__qolRewardSeeds=[349,37,2];showSection("scannerSection");});
    for(const barcode of ["9900000000141","5901234123457","5901234123464"]){
      await page.locator("#startButton").click();
      await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
      await page.evaluate(async code=>{
        await window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}});
        window.__qolScan=null;
      },barcode);
      await acknowledgeDiscovery(page);
    }
    const exported=await downloadGuestSave(page);
    const missions=JSON.parse(JSON.parse(exported).data.monsterHunterMissions);
    assert.equal(missions.scans,3);
    assert.equal(missions.scanStreak,1);
    assert.match(missions.streakDay,/^\d{4}-\d{2}-\d{2}$/);
    await importGuestSave(page,exported);
    const restored=await page.evaluate(()=>JSON.parse(localStorage.monsterHunterMissions));
    assert.equal(restored.streakDay,missions.streakDay);
    assert.equal(restored.scanStreak,missions.scanStreak);
    assert.equal(restored.bestScanStreak,missions.bestScanStreak);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

async function seedDeviceStory(page){
  const story=await page.evaluate(()=>{
    const [first,second]=JSON.parse(localStorage.monsterCollection);
    const chart={stage:4,area:"coast",lead:"Tideclaw",sailed:true,field:{cleared:[0]},roads:{won:[0],active:-1}};
    const party={order:[second.barcode,first.barcode],hp:[[second.barcode,9],[first.barcode,0]]};
    localStorage.scanbornLostChartV1=JSON.stringify(chart);
    localStorage.scanbornStoryPartyV1=JSON.stringify(party);
    return {chart,party};
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor();
  return story;
}
const deviceStory=page=>page.evaluate(()=>({
  chart:JSON.parse(localStorage.getItem("scanbornLostChartV1")),
  party:JSON.parse(localStorage.getItem("scanbornStoryPartyV1"))
}));

test("Backup restores Story Mode, squad order and exact HP in a fresh browser",async()=>{
  const source=await fixture({count:2});
  let exported,story;
  try{
    story=await seedDeviceStory(source.page);
    exported=await downloadGuestSave(source.page);
    const data=JSON.parse(exported).data;
    const savedStory=JSON.parse(data.monsterDiscoveryExpansion).storySaveV1;
    assert.deepEqual(savedStory?.chart,story.chart);
    assert.deepEqual(savedStory.party,story.party);
    await source.page.locator("#createRecoveryCheckpoint").click();
    const checkpoint=await source.page.evaluate(()=>JSON.parse(localStorage.monsterHunterRecovery));
    assert.deepEqual(JSON.parse(checkpoint.data.monsterDiscoveryExpansion).storySaveV1,savedStory);
    assert.deepEqual(source.errors,[]);
  }finally{await source.context.close();}
  const {context,page,errors}=await fixture({count:1});
  try{
    assert.deepEqual(await deviceStory(page),{chart:null,party:null});
    await importGuestSave(page,exported);
    assert.deepEqual(await deviceStory(page),story);
    assert.equal(JSON.parse((await saved(page)).collection).length,2);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Backup without Story Mode preserves the existing device checkpoint and party",async()=>{
  const {context,page,errors}=await fixture({count:2});
  try{
    const story=await seedDeviceStory(page);
    const legacy=JSON.parse(await downloadGuestSave(page));
    const expansion=JSON.parse(legacy.data.monsterDiscoveryExpansion);
    delete expansion.storySaveV1;
    legacy.data.monsterDiscoveryExpansion=JSON.stringify(expansion);
    legacy.data.monsterInventory=JSON.stringify({stat_attack:4});
    await importGuestSave(page,Buffer.from(JSON.stringify(legacy)));
    assert.equal(JSON.parse((await saved(page)).inventory).stat_attack,4);
    assert.deepEqual(await deviceStory(page),story);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Arena pairs existing victories, suggests the next match and keeps manual choices and records",async()=>{
 for(const [standard,rival,expected] of [[0,0,"Standard battle 1"],[10,9,"Rival Trainer 10"],[11,76,"Standard battle 12"],[400,400,null]]){
  const {context,page,errors}=await fixture({width:320,height:568,ladderProgress:{standardCleared:standard,rivalCleared:rival}});
  try{
   const records=()=>page.evaluate(()=>localStorage.getItem("monsterDiscoveryExpansion"));
   const before=await records();
   await page.evaluate(()=>window.showSection("battleSection"));
   assert.deepEqual(await page.locator("#arenaJourneyBar").evaluate(el=>[el.value,el.max]),[standard+rival,800]);
   assert.equal(await page.locator("#arenaNextButton").isVisible(),Boolean(expected));
   if(expected){
    assert.ok((await page.locator("#arenaNextMatch").innerText()).startsWith(expected));
    await page.locator("#arenaNextButton").click();
    assert.ok(await page.locator("#battleSquadPicker").isVisible());
    assert.match(await page.locator("#rivalModeStatus").innerText(),expected.startsWith("Rival")?/TRAINER CHALLENGE/i:/STANDARD ARENA/i);
    await page.locator("#battleSetupBack").click();
   }else assert.match(await page.locator("#arenaChoice").innerText(),/Replay/);
   await page.locator("#rivalModeButton").click();
   assert.match(await page.locator("#rivalModeStatus").innerText(),/TRAINER CHALLENGE/i);
   assert.equal(await records(),before);
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});
test("Endgame uses the saved medals, titles and Tower floor across both entry points",async()=>{
 for(const [medals,wins] of [[[0,1,3],0],[[0,1,2,3],2]]){
  const {context,page,errors}=await fixture({regions:4,medals,championship:wins,ladderProgress:{towerBest:wins?7:0}});
  try{
   const records=()=>page.evaluate(()=>["monsterChampionshipWins","monsterRegionProgress","monsterRegionBossMedals","monsterDiscoveryExpansion"].map(key=>localStorage.getItem(key)));
   const before=await records();
   await page.evaluate(()=>window.showSection("adventureSection"));
   await page.locator("#adventureRegionsButton").click();
   await page.locator("#adventureEndgameButton").click();
   assert.equal(await page.locator("#battleHubEndgameTab").getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator("#endgameMedals .earned").count(),medals.length);
   if(!wins){
    assert.match(await page.locator("#endgameRegionsButton").innerText(),/Replay Verdant Hollow/i);
    assert.ok(await page.locator("#battleChampionshipButton").isDisabled());
    assert.ok(await page.locator("#battleTowerButton").isDisabled());
   }else{
    assert.match(await page.locator("#championshipRecord").textContent(),/2 titles/);
    assert.match(await page.locator("#towerRecord").textContent(),/Best floor 7/);
    await page.locator("#battleTowerButton").click();
    assert.match(await page.locator("#rivalModeStatus").innerText(),/TOWER FLOOR 8/i);
    await page.locator("#battleSetupBack").click();
    assert.ok(await page.locator("#battleTowerButton").isVisible());
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
    await page.evaluate(()=>window.showSection("battleSection"));
    assert.ok(await page.locator("#battleHubEndgame").isVisible());
    await page.locator("#battleHubResume").click();
    assert.match(await page.locator("#rivalModeStatus").innerText(),/TOWER FLOOR 8/i);
   }
   assert.deepEqual(await records(),before);
   assert.deepEqual(errors,[]);
  }finally{await context.close();}
 }
});

test("Reward Centre filters, pays local groups once and keeps earned progress after reload",async()=>{
  const {page,context,errors}=await fixture({width:320,height:740,count:11});
  try{
    await page.evaluate(()=>{
      const day=new Date().toISOString().slice(0,10);
      localStorage.setItem("monsterHunterMissions",JSON.stringify({day,scans:5,wins:3,lifetimeWins:3,evolutions:0,
        claimed:[],achievements:[],seekerXP:100,seekerClaimedRank:1}));
      localStorage.setItem("monsterHunterEconomy","0");
    });
    await page.reload();
    const centre=page.locator("#homeRewardCentre");
    await centre.locator("summary").click();
    const coins=()=>page.evaluate(()=>Number(localStorage.getItem("monsterHunterEconomy")));
    await page.locator("#rewardReady").click();
    assert.equal(await centre.locator(".home-reward-row:visible").count(),3);
    assert.equal(await coins(),0);
    for (const width of [320,390,1024]) {
      await page.setViewportSize({width,height:760});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      for (const rect of await centre.locator("button:visible").evaluateAll(bs=>bs.map(b=>b.getBoundingClientRect().height)))assert.ok(rect>=44);
    }
    for (const [id,value] of [["Mission",150],["Quest",200],["Seeker",250]]){
      await centre.locator("#collect"+id).click();
      assert.equal(await coins(),value);
      assert.equal(await centre.locator("#collect"+id).isVisible(),false);
    }
    assert.equal(await page.locator("#rewardAll").getAttribute("aria-pressed"),"true");
    await page.reload();
    await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
    assert.equal(await coins(),250);
    assert.equal(await page.locator("#rewardReady").isDisabled(),true);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Reward Centre uses verified wallet and energy claims, handles full energy and ignores duplicate clicks",async()=>{
  const {page,context,errors}=await fixture({width:390,height:844});
  try{
    // Stub only the account boundary. Keep the shop's real claim, lock and retry code.
    await page.route("**/script.js?*",async route=>{
      const source=await readFile(new URL("script.js",root),"utf8");
      const marker="recoveryReady=true;";
      assert.ok(source.includes(marker));
      await route.fulfill({contentType:"text/javascript",body:source.replace(marker,marker+`
        window.rewardCalls=[];
        const goal=(id,amount)=>({id,amount,title:id,description:"Test",progress:1,goal:1,claimed:false});
        const account={balance:0,shards:0,history:[],owned:[],equipped:{},club:null,version:2,serverTime:new Date().toISOString(),
          rewards:[goal("streak",10),goal("club",50)],shardRewards:[goal("shard_daily",2),goal("shard_community",15)]};
        window.testEnergy={scans:10,target:10,energy:49,claimed:false};
        scannerWeeklyChallenge=async claim=>{
          if(claim){window.rewardCalls.push("energy");window.testEnergy.claimed=true;}
          return {...window.testEnergy};
        };
        tokenMarket.connect({read:async()=>structuredClone(account),
          claim:async(id,uuid,version)=>{
            if (version!==account.version || !uuid)throw Error("Invalid order");
            window.rewardCalls.push(id);
            const row=[...account.rewards,...account.shardRewards].find(g=>g.id===id);
            row.claimed=true;account.version++;
            return structuredClone({...account,status:"claimed"});
          }});
      `)});
    });
    await page.reload();
    await page.locator("#homeRewardCentre summary").click();
    const header=page.locator("#homeRewardsSummary");
    await page.waitForFunction(()=>document.querySelector("#homeRewardsSummary").textContent.includes("Make space for Energy"));
    assert.match(await header.textContent(),/4 ready/);
    assert.equal(await page.locator("#rewardSocial .collect").count(),2);
    assert.match(await page.locator("#rewardEnergy").textContent(),/47/);
    assert.equal(await page.locator("#stShardReady").textContent(),"2");
    await page.evaluate(()=>{window.testEnergy.energy=47;});
    await page.locator("#rewardRefresh").click();
    await page.waitForFunction(()=>document.querySelector("#homeRewardsSummary").textContent.includes("5 ready"));
    const accountClaim=page.locator("#rewardTokens .collect");
    await accountClaim.focus();
    for (const id of ["#rewardEnergy button","#rewardTokens .collect","#rewardShards .collect","#rewardSocial .collect"]) {
      await page.locator(id).first().evaluate(button=>{button.click();button.click();});
      if(id==="#rewardEnergy button"){
        await page.waitForFunction(()=>document.querySelector("#homeRewardsSummary").textContent.includes("4 ready"));
        assert.ok(await accountClaim.evaluate(button=>document.activeElement===button));
      }
    }
    await page.locator("#rewardSocial button:not(.collect)").click();
    assert.equal(await page.locator("#stShowShards").getAttribute("aria-pressed"),"true");
    await page.evaluate(()=>window.showSection("homeSection"));
    await page.locator("#rewardSocial .collect").evaluate(button=>{button.click();button.click();});
    assert.deepEqual(await page.evaluate(()=>window.rewardCalls),["energy","streak","shard_daily","club","shard_community"]);
    assert.equal(await header.textContent(),"All caught up");
    assert.equal(await page.locator("#homeRewardCentre").isVisible(),true);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Market quantities, cancel, Max, reload and the HC reward route work on a small phone",async()=>{
  const {page,context,errors}=await fixture({width:320,height:688});
  try{
    await page.evaluate(()=>localStorage.setItem("monsterHunterEconomy","315"));
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#homeHunterIdentity").waitFor();
    await page.evaluate(()=>window.showSection("marketplaceSection"));
    const card=page.locator('[data-offer="potion"]');
    const state=()=>page.evaluate(()=>[+localStorage.monsterHunterEconomy,JSON.parse(localStorage.monsterInventory).potion||0]);
    assert.ok(await card.locator(".market-quantities label").evaluateAll(list=>list.length===4&&list.every(el=>el.offsetHeight>=44)));
    await card.locator('input[value="5"]').tap();
    assert.match(await card.locator("button").innerText(),/5.*150 HC/);
    page.once("dialog",d=>d.dismiss());
    await card.locator("button").tap();
    assert.deepEqual(await state(),[315,0]);
    await card.locator('input[value="max"]').tap();
    assert.match(await card.locator("button").innerText(),/10.*300 HC/);
    page.once("dialog",d=>d.accept());
    await card.locator("button").tap();
    assert.deepEqual(await state(),[15,10]);
    await page.locator("#stShowCoins").click();
    await page.locator("#stCoinRewards").click();
    assert.ok(await page.locator("#homeRewardCentre[open]").isVisible());
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#homeHunterIdentity").waitFor();
    assert.deepEqual(await state(),[15,10]);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Phase 5D returns to the same monster, shows per-stat Potential and settles each quest once",async()=>{
 const {context,page,errors}=await fixture({width:320,highLevel:true});
 try{
  await openCollection(page);
  await page.locator("#collectionList .monster-card").filter({hasText:"Fixture-0"}).getByRole("button",{name:"View details"}).click();
  const profile=page.locator("#collectionProfile"),before=await saved(page);
  assert.equal(await profile.locator(".collection-stat-potential").count(),6);
  assert.equal(await profile.locator(".collection-stat-next").count(),6);
  assert.doesNotMatch(await profile.textContent(),/genetic potential.{0,18}\/ 48/i);
  const tab=profile.getByRole("tab",{name:"Progression"});
  await tab.click();
  assert.equal(await tab.getAttribute("data-quest-count"),"2");
  await profile.getByRole("button",{name:"Open Training Centre"}).click();
  assert.match(await page.locator("#trainingCentreContent").innerText(),/Fixture-0/);
  await page.locator("#secondaryBackButton").click();
  assert.equal(await tab.getAttribute("aria-selected"),"true");
  assert.equal(await page.locator("#collectionMonsterName").textContent(),"Fixture-0");
  assert.deepEqual(await saved(page),before);
  await profile.locator(".monster-quest-claim:enabled").first().click();
  await page.locator(".reward-dialog button").click();
  assert.equal(await tab.getAttribute("data-quest-count"),"1");
  assert.match(await profile.locator(".growth-quests summary").innerText(),/1\/6 claimed/);
  const coins=await page.evaluate(()=>localStorage.monsterHunterEconomy);
  assert.equal(Number(coins),25);
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor();
  await openCollection(page);
  await page.locator("#collectionList .monster-card").filter({hasText:"Fixture-0"}).getByRole("button",{name:"View details"}).click();
  await tab.click();
  assert.equal(await profile.locator(".monster-quest-claim:enabled").count(),1);
  assert.equal(await page.evaluate(()=>localStorage.monsterHunterEconomy),coins);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Phase 5D separates ordinary, extracted and retained EXP and previews without spending",async()=>{
 const {context,page,errors}=await fixture({width:390});
 try{
  await page.evaluate(()=>{
    const team=JSON.parse(localStorage.monsterCollection);
    const add=(barcode,capsuleXP,extractedEssence)=>team.push({...team[0],barcode,donated:true,capsuleXP,extractedEssence});
    add("TEST-EXTRACTED-CRYSTAL",100,"xp_charged");
    add("TEST-RETAINED-EXP",44);
    localStorage.monsterCollection=JSON.stringify(team);
  });
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor();
  await openCollection(page);
  const before=await saved(page);
  await page.locator("#collectionList .monster-card").filter({hasText:"Fixture-1"}).getByRole("button",{name:"View details"}).click();
  const profile=page.locator("#collectionProfile");
  await profile.getByRole("tab",{name:"Progression"}).click();
  for(const [source,amount] of [[/CHARGED ESSENCE \(1\).*Extracted/,"100"],[/44 base EXP.*Remaining/,"44"]]){
    await profile.getByRole("button",{name:"Use EXP",exact:true}).click();
    assert.ok(await profile.getByRole("button",{name:/CHARGED ESSENCE \(20\).*Bag/}).isVisible());
    await profile.getByRole("button",{name:source}).click();
    const picker=page.locator("#trainingTarget");
    assert.equal(await picker.locator("select").first().inputValue(),amount);
    assert.match(await picker.innerText(),/Fixture-1/);
    await page.locator("#secondaryBackButton").click();
    assert.equal(await profile.getByRole("tab",{name:"Progression"}).getAttribute("aria-selected"),"true");
    assert.deepEqual(await saved(page),before);
  }
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("Phase 5D interrupted equipment upgrade resumes on guest reload after inventory debit",async()=>{
 const {context,page,errors}=await fixture({width:390});
 try{
  await page.evaluate(()=>{
    const data=JSON.parse(localStorage.monsterDiscoveryExpansion);
    data.claims={g1:{kind:"equipment",gear:"fang",tier:0}};
    localStorage.monsterDiscoveryExpansion=JSON.stringify(data);
    localStorage.monsterInventory=JSON.stringify({crystal:5,potion:4});
  });
  const reload=async()=>{await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});};
  const check=async(crystal,tier,receipt)=>assert.deepEqual(await page.evaluate(()=>[JSON.parse(localStorage.monsterInventory).crystal,JSON.parse(localStorage.monsterInventory).potion,JSON.parse(localStorage.monsterDiscoveryExpansion).claims.g1.tier,!!localStorage.scanbornGearUpgradeV1]),[crystal,4,tier,receipt]);
  const upgrade=async()=>{
    await page.evaluate(()=>showSection("inventorySection"));
    await page.locator('[data-inventory-category="equipment"]').click();
    const card=page.locator("#expansionInventory .inventory-card").filter({hasText:"Common Power Fang"});
    page.once("dialog",dialog=>dialog.accept());
    await card.getByRole("button",{name:/UPGRADE.*3/i}).click();
  };
  await reload();
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
       if(key==="monsterDiscoveryExpansion"||(key==="monsterInventory"&&JSON.parse(value).crystal===5))throw Error("simulated full storage");
       return write.call(this,key,value);
    };
  });
  await upgrade();
  await page.locator("#guestSaveGuard").waitFor();
  await check(2,0,true);
  await reload();await check(5,0,false);
  await upgrade();await check(2,1,false);
  await reload();await check(2,1,false);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Phase 5E habitats keep existing investments, recover interrupted crystal spending and count stored residents",async()=>{
 const {context,page,errors}=await fixture({width:320,count:12});
 try{
  await page.evaluate(()=>{
    const expansion=JSON.parse(localStorage.monsterDiscoveryExpansion);
    expansion.habitats={fire:4,water:5};expansion.research=["1:0"];
    localStorage.monsterDiscoveryExpansion=JSON.stringify(expansion);
    localStorage.monsterInventory=JSON.stringify({crystal:45,potion:4});
    const owned=JSON.parse(localStorage.monsterCollection);
    owned.forEach((m,i)=>{m.familyId="fire";if(i===11)m.reserved=true;});
    localStorage.monsterCollection=JSON.stringify(owned);
  });
  const reload=async()=>{
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#homeHunterIdentity").waitFor();
    await page.evaluate(()=>window.openMonsterReserve('habitats'));
    await page.locator("#habitatPanel").waitFor();
  };
  const check=async(crystal,level,receipt)=>assert.deepEqual(await page.evaluate(()=>{
    const data=JSON.parse(localStorage.monsterDiscoveryExpansion),items=JSON.parse(localStorage.monsterInventory);
    return [items.crystal,items.potion,data.habitats.fire,data.habitats.water,data.research.includes("1:0"),!!localStorage.scanbornHabitatUpgradeV1];
  }),[crystal,4,level,5,true,receipt]);
  const card=page.locator("#habitatPanel .habitat-card.type-fire");
  const upgrade=async()=>{
    page.once("dialog",dialog=>dialog.accept());
    await card.getByRole("button",{name:"UPGRADE HABITAT"}).tap();
  };
  await reload();await check(45,4,false);
  assert.equal(await page.locator("#habitatPanel article").count(),15);
  assert.equal(await card.locator(".habitat-scene img").count(),3);
  await card.locator("summary").tap();
  await card.getByRole("button",{name:"Next"}).tap();
  assert.match(await card.innerText(),/Stored/);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));
  await page.evaluate(()=>{
    const write=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==="monsterDiscoveryExpansion"||(key==="monsterInventory"&&JSON.parse(value).crystal===45))throw Error("Storage full");
      return write.call(this,key,value);
    };
  });
  await upgrade();await page.locator("#guestSaveGuard").waitFor();await check(5,4,true);
  await reload();await check(45,4,false);
  await upgrade();await check(5,5,false);
  await reload();await check(5,5,false);
  assert.equal(await card.getAttribute("data-habitat-state"),"max");
  assert.match(await page.locator("#habitatPanel").innerText(),/2\/15 mastered/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Phase 5E Genesis Lab counts secondary types once and shows Scanner Intelligence on the actual reveal",async()=>{
  const research=["0:0","0:1","0:2","1:0","1:1","1:2","2:0","2:2","3:0","3:1","3:2"];
  const {context,page,errors}=await fixture({count:1,width:320,height:568,ladderProgress:{research}});
  try{
    const lab=page.locator("#researchSection");
    await page.evaluate(()=>showSection("researchSection"));
    assert.match(await lab.locator(".research-next").innerText(),/100 RP to go.*Rift Scanner Intelligence/s);
    assert.equal(await lab.locator("#researchList article").count(),6);
    assert.equal(await lab.locator("#researchList progress").count(),18);
    assert.equal(await lab.locator(".research-nearest button").count(),2);
    await lab.locator(".research-nearest button").first().click();
    assert.equal(await page.locator("#researchList article:focus").count(),1);
    const scan=async (code,seed)=>{
      await page.evaluate(seed=>{window.__qolRewardSeeds=[seed];showSection("scannerSection");},seed);
      await page.locator("#startButton").click();
      await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
      await page.evaluate(code=>window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}}),code);
      await page.locator("#scannerRevealDialog").waitFor({state:"visible"});
    };
    const intel=page.locator("#scannerRevealDialog #scannerIntelligence");
    await scan("5901234123457",37);
    assert.equal(await intel.isVisible(),false);
    await acknowledgeDiscovery(page);
    // Two primary elements, two distinct secondary elements, one duplicate.
    await page.evaluate(()=>{
      const [m]=JSON.parse(localStorage.getItem("monsterCollection"));
      localStorage.setItem("monsterCollection",JSON.stringify([
        {...m,name:"Blazetail",familyId:"fire"},
        {...m,barcode:"5901234123464",name:"Riptalon",familyId:"water",reserved:true},
        {...m,barcode:"5901234123471",name:"Riptalon",familyId:"water"}
      ]));
    });
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
    await page.evaluate(()=>showSection("researchSection"));
    assert.match(await lab.locator("#researchStatus").innerText(),/1200 RP/);
    assert.match(await lab.locator("#researchBranch2").innerText(),/4 battle types.*4\/4/);
    assert.match(await lab.locator(".research-next").innerText(),/600 RP to go.*Master Researcher/s);
    const earned=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("monsterDiscoveryExpansion")).research);
    assert.deepEqual((await earned()).sort(),[...research,"2:1"].sort());
    assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    await scan("9900000000141",1002);
    assert.match(await intel.innerText(),/Scanner Intelligence.*Mystery egg.*Hatchery/);
    assert.ok(await intel.evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector("#scannerRevealNext").getBoundingClientRect().top));
    await acknowledgeDiscovery(page);
    assert.deepEqual((await earned()).sort(),[...research,"2:1"].sort());
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Phase 5E unique discovery makes both eggs ready, alerts once and preserves both hatches across reload",async()=>{
 const code="0299770000512",id="BREED-1788050600123-71";
 const claims={[code]:{kind:"egg",baseline:1,rewardVersion:2}};
 const breeding={id,baseline:1,family:"fire",rarity:"Epic",attack:19,defence:18,geneticTrait:"Gifted"};
 const {context,page,errors}=await fixture({count:24,width:320,height:568,ladderProgress:{claims,breeding}});
 try{
  await page.evaluate(()=>window.openMonsterReserve("hatchery"));
  const panel=page.locator("#breedingList");
  assert.equal(await panel.locator(".egg-entry").count(),2);
  assert.equal(await panel.locator(".egg-entry button").count(),0);
  assert.equal(await panel.getByText("24/25 points",{exact:false}).count(),2);
  await page.evaluate(()=>{window.__qolRewardSeeds=[37,43];});
  await panel.getByRole("button",{name:"Open scanner"}).click();
  async function scan(code){
    await page.locator("#startButton").click();
    await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
    await page.evaluate(code=>window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}}),code);
    await page.locator("#scannerRevealDialog").waitFor();
  }
  await scan("5901234123457");
  assert.match(await page.locator("#eggReadyAlert").innerText(),/2 eggs are ready/);
  await acknowledgeDiscovery(page);
  await scan("9900000000141");
  assert.equal(await page.locator("#eggReadyAlert").isVisible(),false);
  await acknowledgeDiscovery(page);
  await page.evaluate(()=>window.showSection("homeSection"));
  const centre=page.locator("#homeRewardCentre");
  await centre.evaluate(el=>{el.open=true});
  await page.locator("#rewardReady").click();
  assert.match(await page.locator("#rewardEggs").innerText(),/2 eggs are ready/);
  await page.locator("#rewardEggs button").click();
  assert.equal(await panel.locator(".egg-entry button").count(),2);
  await page.evaluate(()=>{window.hatchCries=[];window.ScanbornCries={discovery:m=>window.hatchCries.push(m.name)};});
  // Reduced motion immediately reveals the inherited trait.
  await panel.locator(".egg-breeding button").evaluate(b=>{b.click();b.click()});
  const dialog=page.locator("#hatchReveal[open]");
  assert.equal(await dialog.getAttribute("data-revealed"),"true");
  assert.match(await dialog.innerText(),/Gifted/);
  assert.match(await dialog.innerText(),/Epic/);
  await dialog.getByRole("button",{name:"Continue"}).click();
  await page.locator("#hatchReveal").waitFor({state:"detached"});
  assert.equal(await panel.locator(".egg-entry").count(),1);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await panel.locator(".egg-mystery button").click();
  assert.equal(await dialog.locator("h2").textContent(),"Hatching…");
  assert.equal(await dialog.getByRole("button",{name:"Skip"}).isVisible(),true);
  await page.locator("#hatchReveal[data-revealed=true]").waitFor();
  assert.equal(await dialog.locator("h2").textContent(),"Psionyx");
  assert.match(await dialog.locator(".hatch-facts").innerText(),/Personality.*Genetic trait.*Potential/s);
  assert.equal(await dialog.evaluate(el=>el.scrollWidth<=innerWidth+1),true);
  assert.equal(await page.evaluate(()=>window.hatchCries.length),2);
  await dialog.getByRole("button",{name:"Continue"}).click();
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor();
  assert.equal(await page.locator("#rewardEggs").evaluate(el=>el.hidden),true);
  await page.evaluate(()=>window.openMonsterReserve("hatchery"));
  assert.equal(await panel.locator(".egg-entry").count(),0);
  await panel.getByText("Hatch history · 2").click();
  const hatched=panel.locator(".hatch-fold:last-child .hatch-identity");
  await hatched.first().waitFor({state:"visible"});
  assert.equal(await hatched.count(),2);
  const owned=JSON.parse((await saved(page)).collection);
  assert.equal(owned.filter(m=>m.barcode==="EGG-"+code).length,1);
  assert.deepEqual(owned.filter(m=>m.barcode===id).map(m=>m.geneticTrait),["Gifted"]);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Phase 5E a failed hatch remains claimable and a stale Mystery Egg cannot replace newer progress",async()=>{
 const claims={"0299770000512":{kind:"egg",baseline:1}};
 const {context,page,errors}=await fixture({count:25,ladderProgress:{claims}});
 try{
  await page.evaluate(()=>window.openMonsterReserve("hatchery"));
  const hatch=page.locator(".egg-entry button"),notice=page.locator(".egg-entry p");
  const before=await saved(page);
  await page.evaluate(()=>{
    const real=Storage.prototype.setItem;
    Storage.prototype.setItem=function(key,value){
      if(key==="monsterCollection"){Storage.prototype.setItem=real;throw Error("Synthetic hatch failure");}
      return real.call(this,key,value);
    };
  });
  await hatch.click();
  assert.match(await notice.innerText(),/still here/);
  assert.deepEqual(await saved(page),before);
  assert.equal(await page.locator("#hatchReveal").count(),0);
  await page.evaluate(()=>{
    const list=JSON.parse(localStorage.monsterCollection);
    list[0].nickname="Other device";
    localStorage.monsterCollection=JSON.stringify(list);
  });
  const newer=await saved(page);
  await hatch.click();
  assert.match(await notice.innerText(),/Progress changed/);
  assert.deepEqual(await saved(page),newer);
  assert.equal(await page.locator("#hatchReveal").count(),0);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("Phase 5E storing the last available Scanborn needs confirmation and can be cancelled",async()=>{
 const {context,page,errors}=await fixture({count:1});
 try{
  await openCollection(page);
  const card=page.locator("#collectionList .monster-card").first();
  await card.locator(".collection-card-extras > summary").click();
  const before=await saved(page);
  let prompt="";
  page.once("dialog",d=>{prompt=d.message();return d.dismiss();});
  await card.getByRole("button",{name:"Move to Sanctuary"}).click();
  assert.match(prompt,/last available/);
  assert.deepEqual(await saved(page),before);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});

test("packed guest backup restores, reloads and exports as ordinary JSON on a narrow screen",async()=>{
  const {context,page,errors}=await fixture({width:320,height:568});
  try{
    const before=await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterHunterRecovery")));
    const save=structuredClone(before);
    const ex=JSON.parse(save.data.monsterDiscoveryExpansion);
    ex.scanOrigins=Object.fromEntries(Array.from({length:2500},(_,i)=>{
      const ean=body=>body+(10-[...body].reduce((s,d,j)=>s+Number(d)*(j%2?3:1),0)%10)%10;
      return [ean("029977"+String(i).padStart(6,"0")),ean("5901234"+String(i).padStart(5,"0"))];
    }));
    save.data.monsterDiscoveryExpansion=JSON.stringify(ex);
    save.data.monsterHunterEconomy="531";
    const prompts=[];
    page.on("dialog",async d=>{prompts.push(d.message());await d.accept();});
    await page.evaluate(()=>window.showSection("settingsSection"));
    const restart=page.waitForEvent("domcontentloaded",{timeout:15000});
    await page.locator("#restoreCollectionInput").setInputFiles({name:"checkpoint.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(save))});
    await restart;
    await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
    assert.match(prompts[1],/Save restored/);
    const proof=await page.evaluate(()=>{
      const disk=window.ScanbornDeviceSave.deviceStorage(localStorage);
      const previous=JSON.parse(disk.getItem("monsterFullSavePrevious"));
      return {original:previous.monsterCollection,encoded:localStorage.monsterDiscoveryExpansion.startsWith("~SB1~"),
        checkpoint:localStorage.monsterHunterRecovery.startsWith("~SB1~"),coins:disk.getItem("monsterHunterEconomy")};
    });
    assert.equal(proof.original,before.data.monsterCollection);
    assert.ok(proof.encoded&&proof.checkpoint);
    assert.equal(proof.coins,"531");
    await page.evaluate(()=>{window.showSection("settingsSection");Object.defineProperty(navigator,"share",{value:undefined,configurable:true});});
    const event=page.waitForEvent("download");
    await page.locator("#exportLatestRecoveryButton").click();
    const file=await event;
    const exported=JSON.parse(await readFile(await file.path(),"utf8"));
    assert.equal(exported.version,45);
    assert.deepEqual(JSON.parse(exported.data.monsterDiscoveryExpansion).scanOrigins,ex.scanOrigins);
    assert.equal(exported.data.monsterHunterEconomy,"531");
    assert.equal(exported.data.monsterCollection,before.data.monsterCollection);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("a low-space warning stops a new scan before registration and offers Save & Recovery",async()=>{
  const {context,page,errors}=await fixture({width:375,height:667});
  try{
    let calls=0;
    await context.route("**/rest/v1/rpc/scanborn_guest_roll",r=>{calls++;return r.fulfill({json:{radiant:false}});});
    const before=await saved(page);
    await page.evaluate(()=>{
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==="scanbornCapacityProbeV1")throw new DOMException("Device full","QuotaExceededError");
        return set.call(this,key,value);
      };
      window.showSection("scannerSection");
    });
    await page.locator("#startButton").click();
    await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
    await page.evaluate(()=>window.__qolScan("9900000000141",{result:{format:{formatName:"EAN_13"}}}));
    await page.locator("#scannerRewardTitle").getByText("Device storage nearly full",{exact:true}).waitFor();
    assert.equal(calls,0);
    assert.equal(await page.evaluate(()=>localStorage.getItem("monsterHunterDailyScans")),null);
    assert.deepEqual(await saved(page),before);
    await page.locator("#scannerRewardActions").getByRole("button",{name:"Save & Recovery"}).click();
    await page.locator("#settingsSection").waitFor({state:"visible"});
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

function guestEggDay(baseline){
  // These legacy eggs predate repeat credit. 24 physical barcodes + the Mystery Egg = 25 discoveries.
  const claims={"0299770000512":{kind:"egg",baseline,rewardVersion:2}};
  const breeding={id:"BREED-1788050600123-71",baseline,family:"fire",rarity:"Epic",attack:19,defence:18,geneticTrait:"Gifted"};
  return fixture({count:24,width:320,height:568,timezoneId:"America/New_York",ladderProgress:{claims,breeding}});
}
async function reloadEggDay(page){
  await page.reload({waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor();
}
async function startEggDay(page){
  await page.clock.setFixedTime(new Date("2027-01-04T23:58:00Z"));
  await reloadEggDay(page);
  return page.evaluate(()=>{
    // Pin each guest roll to one Rare Crystal. The scanner still registers and settles each product.
    window.__qolRewardSeeds=[37,43,47,52,63,77,147,189,193,207];
    return JSON.parse(localStorage.monsterCollection).slice(0,3).map(m=>m.barcode);
  });
}
async function scanEggBarcode(page,product){
  await page.locator("#startButton").click();
  await page.waitForFunction(()=>typeof window.__qolScan==="function"&&!document.getElementById("stopButton").hidden);
  await page.evaluate(async code=>{
    await window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}});
    window.__qolScan=null;
  },product);
}
async function scanEggProducts(page,products){
  await page.evaluate(()=>window.showSection("scannerSection"));
  for(const product of products){
    await scanEggBarcode(page,product);
    await page.locator("#scannerRevealDialog").waitFor();
    assert.equal(await page.locator("#eggReadyAlert").isVisible(),false);
    await acknowledgeDiscovery(page);
  }
}
async function checkEggDiscoveries(page,total){
  await page.evaluate(()=>window.showSection("profileSection"));
  const discoveries=page.locator("#seekerLifetimeRecord .seeker-stat-tile").filter({hasText:"Unique discoveries"});
  assert.equal(await discoveries.locator("strong").textContent(),String(total));
}
test("Phase 5F.3 three settled repeats mature both legacy eggs at the next UTC reload and each hatches once",async()=>{
  const {context,page,errors}=await guestEggDay(1);
  try{
    const old=await startEggDay(page);
    const panel=page.locator("#breedingList");
    const rewards=()=>page.evaluate(()=>{
      const {claims,breeding,scanOrigins}=JSON.parse(localStorage.monsterDiscoveryExpansion);
      const {scans,seekerXP,claimed}=JSON.parse(localStorage.monsterHunterMissions);
      return {claims,breeding,scanOrigins,scans,seekerXP,claimed,ledger:JSON.parse(localStorage.getItem("monsterRewardBarcodes")),
        inventory:JSON.parse(localStorage.monsterInventory),coins:localStorage.getItem("monsterHunterEconomy")};
    });
    const before=await rewards();
    await checkEggDiscoveries(page,25);
    await scanEggProducts(page,old);
    const earned=await rewards();
    assert.equal(earned.inventory.crystal,3);
    assert.equal(earned.scans,before.scans+3);
    assert.deepEqual(earned.ledger.map(code=>earned.scanOrigins[code]),old);
    assert.deepEqual(earned.claims,before.claims);
    assert.deepEqual(earned.breeding,before.breeding);
    await checkEggDiscoveries(page,25);
    await page.evaluate(()=>window.openMonsterReserve("hatchery"));
    assert.equal(await panel.getByText("24/25 points",{exact:false}).count(),2);
    assert.equal(await panel.locator(".egg-entry button").count(),0);
    assert.match(await panel.innerText(),/3\/3 repeats/i);
    assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));

    // UTC midnight occurs while the local mission day is unchanged.
    await page.clock.setFixedTime(new Date("2027-01-05T00:03:00Z"));
    await reloadEggDay(page);
    assert.match(await page.locator("#rewardEggs").textContent(),/2 eggs are ready/);
    assert.deepEqual(await rewards(),earned);
    await page.evaluate(()=>window.openMonsterReserve("hatchery"));
    assert.equal(await panel.locator(".egg-entry button").count(),2);
    const dialog=page.locator("#hatchReveal[open]");
    for(const [kind,name] of [["mystery","Psionyx"],["breeding","Infernodrake"]]){
      await panel.locator(".egg-"+kind+" button").evaluate(b=>{b.click();b.click()});
      assert.equal(await dialog.locator("h2").textContent(),name);
      await dialog.getByRole("button",{name:"Continue"}).click();
      await page.locator("#hatchReveal").waitFor({state:"detached"});
    }
    await reloadEggDay(page);
    assert.deepEqual(await rewards(),earned);
    await checkEggDiscoveries(page,25);
    await page.evaluate(()=>window.openMonsterReserve("hatchery"));
    assert.equal(await panel.locator(".egg-entry").count(),0);
    await panel.getByText("Hatch history · 2").click();
    const history=panel.locator(".hatch-fold:last-child .hatch-identity strong");
    await history.first().waitFor();
    assert.deepEqual((await history.allTextContents()).sort(),["Infernodrake","Psionyx"]);
    const owned=JSON.parse((await saved(page)).collection);
    assert.equal(owned.length,26);
    assert.deepEqual(owned.filter(m=>m.barcode==="EGG-0299770000512").map(m=>[m.familyId,m.rarity]),[["cosmic","Epic"]]);
    assert.deepEqual(owned.filter(m=>m.barcode==="BREED-1788050600123-71").map(m=>[m.familyId,m.rarity,m.attack,m.defence,m.geneticTrait]),[["fire","Epic",19,18,"Gifted"]]);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Phase 5F.3 an open Hatchery skips rejected and mixed scans, then awards one point for a repeat-only day",async()=>{
  const {context,page,errors}=await guestEggDay(3);
  try{
    const old=await startEggDay(page);
    const panel=page.locator("#breedingList");
    const points=()=>panel.locator(".egg-entry progress").evaluateAll(bars=>bars.map(b=>b.value));
    async function resumeAt(time){
      await page.clock.setFixedTime(new Date(time));
      await page.evaluate(()=>document.dispatchEvent(new Event("visibilitychange")));
    }
    await scanEggProducts(page,old.slice(0,2));
    await scanEggBarcode(page,old[0]);
    await page.locator("#scannerRewardTitle").getByText("Already scanned today",{exact:true}).waitFor();
    await page.evaluate(()=>window.openMonsterReserve("hatchery"));
    await resumeAt("2027-01-05T00:03:00Z");
    assert.deepEqual(await points(),[22,22]);

    await scanEggProducts(page,[...old,"5901234123457"]);
    await page.evaluate(()=>window.openMonsterReserve("hatchery"));
    assert.match(await panel.innerText(),/New product found/i);
    assert.deepEqual(await points(),[23,23]);
    await resumeAt("2027-01-06T00:03:00Z");
    assert.deepEqual(await points(),[23,23]);
    await scanEggProducts(page,[...old,"5901234123457"]);
    await page.evaluate(()=>window.openMonsterReserve("hatchery"));
    assert.deepEqual(await points(),[23,23]);
    await resumeAt("2027-01-07T00:03:00Z");
    assert.deepEqual(await points(),[24,24]);
    await resumeAt("2027-01-07T00:04:00Z");
    await reloadEggDay(page);
    await checkEggDiscoveries(page,26);
    await page.evaluate(()=>window.openMonsterReserve("hatchery"));
    assert.deepEqual(await points(),[24,24]);
    assert.equal(JSON.parse((await saved(page)).inventory).crystal,10);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

// Phase 5F.4 runs the production Goals dialog and Sanctuary actions without
// replacing the planner, scanner, reward calculation or guest storage adapter.
async function guestGoals(){
  const featherTokens=["eaf28771-4444-4dc5-8bfa-f42d313d0c0a","771245ae-e74d-4242-8899-f55f9038f604"];
  const claims={"0299770000512":{kind:"egg",baseline:7,rewardVersion:2},
    "0299770000727":{kind:"equipment",gear:"fang",tier:0}};
  const app=await fixture({width:320,height:568,count:10,ladderProgress:{
    habitats:{water:5},claims,featherTokens
  }});
  const {page}=app;
  page.setDefaultTimeout(12000);
  const goals=page.locator("#seekerGoals");
  const reload=async()=>{
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#homeHunterIdentity").waitFor();
  };
  const open=async()=>{
    await page.locator("#seekerGoalsButton").tap();
    await goals.locator(".sg-overview").waitFor();
  };
  const checkWidth=async()=>{
    assert.ok(await goals.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth+1));
  };
  const tab=async name=>{
    await goals.locator(".sg-nav").getByRole("button",{name,exact:true}).tap();
    await checkWidth();
  };
  const data=()=>page.evaluate(()=>{
    const disk=window.ScanbornDeviceSave.deviceStorage(localStorage),read=k=>JSON.parse(disk.getItem(k));
    const {honours,...rest}=read("monsterDiscoveryExpansion");
    return {honours,rewards:{rest,items:read("monsterInventory"),roster:read("monsterCollection"),
      missions:read("monsterHunterMissions"),ledger:read("monsterRewardBarcodes"),coins:read("monsterHunterEconomy")}};
  });
  return {...app,goals,reload,open,tab,data,checkWidth,featherTokens};
}

test("Phase 5F.4 saved guest styles reserve Aureign’s Feather and never alter other rewards",async()=>{
  const {context,page,goals,open,reload,tab,data,checkWidth,errors,featherTokens}=await guestGoals();
  try{
    const original=await data();
    assert.deepEqual(original.rewards.rest.featherTokens,featherTokens);
    await open();await checkWidth();
    assert.match(await goals.locator('[data-kind="honours"]').innerText(),/1 spare Feather/);
    await tab("Style");
    const choose=prefix=>goals.getByRole("button",{name:new RegExp("^"+prefix)}).tap();
    const save=goals.getByRole("button",{name:"Wear look",exact:true});
    await choose("Grove frame");await choose("Sunrise plume");
    assert.ok(await goals.getByRole("button",{name:"Locked",exact:true}).isDisabled());
    assert.deepEqual(await data(),original);
    await choose("Dawn plume");
    await page.evaluate(()=>{
      const write=Storage.prototype.setItem;
      Storage.prototype.setItem=function(key,value){
        if(key==="monsterDiscoveryExpansion"){Storage.prototype.setItem=write;throw Error("Simulated storage failure");}
        return write.call(this,key,value);
      };
    });
    await save.tap();
    assert.match(await goals.locator(".sg-status").innerText(),/Could not save/);
    assert.deepEqual(await data(),original);
    await reload();await open();await tab("Style");
    await choose("Grove frame");await choose("Dawn plume");await save.tap();
    const styled={...original,honours:{frame:1,plume:1}};
    assert.deepEqual(await data(),styled);
    await reload();
    const home=page.locator("#homeHunterIdentity .sh-nameplate");
    assert.equal(await home.getAttribute("data-sh-frame"),"1");
    assert.equal(await home.locator(".sh-plume").count(),1);
    await page.locator("#homeHunterIdentity").getByRole("button",{name:"View Seeker profile"}).tap();
    const name=page.locator("#seekerProfileHero .sh-nameplate");
    assert.equal(await name.textContent(),"Test Seeker");
    assert.equal(await name.locator(".sh-plume").count(),1);
    assert.deepEqual(await data(),styled);
    await page.locator("#seekerProfileName").fill("Seeker draft");
    await page.locator("#seekerProfileHero").getByRole("button",{name:"Seeker style",exact:true}).tap();
    await checkWidth();
    await choose("Clear look");assert.deepEqual(await data(),styled);
    await choose("Remove look");
    await goals.getByRole("button",{name:"Close Seeker Goals"}).tap();
    assert.equal(await page.locator("#seekerProfileName").inputValue(),"Seeker draft");
    assert.equal(await name.count(),0);
    await reload();
    assert.equal(await home.count(),0);
    const cleared=await data();
    assert.deepEqual(cleared.honours??{frame:0,plume:0},{frame:0,plume:0});
    assert.deepEqual(cleared.rewards,original.rewards);
    await open();
    await goals.locator('[data-kind="egg"]').tap();
    const egg=page.locator("#breedingList .egg-mystery progress");
    await egg.waitFor();
    assert.deepEqual(await egg.evaluate(bar=>[bar.value,bar.max]),[5,25]);
    assert.deepEqual(await data(),cleared);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Phase 5F.4 guest Goals show the Trial path, specialised route and shared crystal costs before review",async()=>{
  const {context,page,goals,open,reload,tab,data,checkWidth,errors}=await guestGoals();
  try{
    const first=await page.evaluate(()=>{
      const roster=JSON.parse(localStorage.monsterCollection),ex=JSON.parse(localStorage.monsterDiscoveryExpansion);
      ex.expedition={route:0,barcode:roster[3].barcode,specialised:true,baseline:10};
      localStorage.monsterDiscoveryExpansion=JSON.stringify(ex);
      localStorage.monsterInventory=JSON.stringify({crystal:7,potion:4,xp_lesser:17});
      return roster[0].barcode;
    });
    await reload();
    const original=await data();
    await open();await checkWidth();
    await goals.getByRole("button",{name:"View requirements"}).tap();
    await goals.getByRole("combobox",{name:"Your Scanborn"}).selectOption(first);
    await checkWidth();
    assert.match(await goals.locator(".gp-cost").innerText(),/260[^]*150 on Trial victory[^]*Sign in/);
    assert.deepEqual(await goals.locator(".gp-meter progress").evaluateAll(bars=>bars.map(b=>b.max)),[3,100,150,30,500]);
    await tab("Routes");
    assert.equal(await goals.locator(".sg-route-item").count(),7);
    assert.match(await goals.locator(".sg-route-focus").innerText(),/Coastal Search[^]*2 \/ 4 new products[^]*2 more to finish/);
    await goals.getByRole("button",{name:"Manage expedition",exact:true}).tap();
    const route=page.locator('#expeditionPanel [data-route-target="0"] progress');
    await route.waitFor();
    assert.deepEqual(await route.evaluate(bar=>[bar.value,bar.max]),[2,4]);
    assert.deepEqual(await data(),original);
    await page.evaluate(()=>window.showSection("homeSection"));
    await open();await tab("Crystals");
    const habitat=goals.getByRole("combobox",{name:"Habitat",exact:true});
    await habitat.selectOption("water");
    assert.match(await goals.innerText(),/Habitat mastered/);
    await habitat.selectOption("fire");
    assert.match(await goals.locator(".gp-budget").innerText(),/7 held[^]*Both upgrades cost 8 · 1 more crystal needed/);
    assert.match(await goals.innerText(),/4 left afterwards[^]*2 left afterwards/);
    assert.deepEqual(await data(),original);
    const prompts=[];
    page.on("dialog",async d=>{prompts.push(d.message());if(prompts.length===1)await d.dismiss();else await d.accept();});
    const review=goals.getByRole("button",{name:"Review Habitat",exact:true});
    await review.tap();
    assert.match(prompts[0],/Pyro Habitat[^]*5 Rare Crystals/);
    assert.deepEqual(await data(),original);
    await review.tap();
    const result=await data();
    assert.equal(result.rewards.items.crystal,2);
    assert.equal(result.rewards.rest.habitats.fire,2);
    assert.deepEqual(result.rewards.rest.claims,original.rewards.rest.claims);
    assert.deepEqual(result.rewards.rest.expedition,original.rewards.rest.expedition);
    assert.deepEqual(result.rewards.rest.featherTokens,original.rewards.rest.featherTokens);
    assert.deepEqual(result.rewards.roster,original.rewards.roster);
    assert.equal(prompts.length,2);
    await reload();
    assert.equal((await data()).rewards.items.crystal,2);
    assert.equal((await data()).rewards.rest.habitats.fire,2);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

for(const width of [390,1024])test("Phase 5F.5 guest shop preserves rewards and original art at "+width+"px",async()=>{
  const {context,page,errors}=await fixture({count:4,width,height:844});
  try{
    page.setDefaultTimeout(8000);
    await page.evaluate(()=>{
      const members=JSON.parse(localStorage.monsterCollection);
      Object.assign(members[0],{name:"Pangavolt",familyId:"pangavolt",level:21});
      localStorage.monsterCollection=JSON.stringify(members);
      localStorage.monsterHunterEconomy="8500";
    });
    const reload=async()=>{
      await page.reload({waitUntil:"domcontentloaded"});
      await page.locator("#homeHunterIdentity").waitFor();
    };
    await reload();
    const original=await saved(page);
    const open=()=>page.locator("#homeSection [data-honour-shop]").tap();
    const click=key=>page.locator('#honourShop [data-do="'+key+'"]').first().tap();
    const check=()=>page.evaluate(()=>{
      const value=JSON.parse(localStorage.monsterDiscoveryExpansion);
      return {coins:localStorage.monsterHunterEconomy,look:value.hcStyle,receipt:localStorage.scanbornHonourPurchaseV1??null};
    });
    await open();
    await page.waitForFunction(()=>{
      const image=document.querySelector("#honourShop .hc5-star img");
      return image?.naturalWidth>0&&image.getBoundingClientRect().width>0;
    });
    assert.equal(await page.locator('#honourShop [data-do="page:sim"]').count(),0);
    assert.equal(await page.locator("#honourShop").evaluate(d=>d.scrollWidth<=d.clientWidth+1),true);
    // An empty collection and an 8,500 HC wallet can preview every Eclipse
    // piece even though none is affordable. Returning must preserve the save.
    const unopened=await check();
    assert.equal(unopened.look,undefined);
    await click("page:eclipse");
    for(const slot of ["title","badge","frame","habitat","victory","summon"]){
      await click("eclipse:"+slot);
      assert.equal(await page.locator("#honourShop").evaluate(d=>d.scrollWidth<=d.clientWidth+1),true);
      assert.equal(await page.locator('#honourShop [data-do="refill"], #honourShop [data-do="credit"]').count(),0);
      assert.equal(await page.locator('#honourShop [data-do="purchase"]:disabled').count(),1);
    }
    await click("page:shop");await click("slot:summon");await click("show:0");
    assert.deepEqual(await check(),unopened);
    await click("wallet");
    assert.equal(await page.locator('#honourShop [data-do="refill"]').count(),0);
    await click("dismiss");
    await click("purchase");await click("dismiss");
    assert.equal((await check()).coins,"8500");
    await click("purchase");await click("confirm");
    await click("slot:frame");await click("purchase");await click("confirm");
    await click("close");
    await page.locator("#homeHunterIdentity.hc5-frame1").waitFor();
    const result=await check();
    assert.equal(result.coins,"2500");
    assert.deepEqual(result.look.owned,["summon1","frame1"]);
    assert.equal(result.look.effects[JSON.parse(original.collection)[0].barcode].summon,"summon1");
    assert.equal(result.receipt,null);
    await reload();await open();await click("purchase");await click("purchase");
    assert.deepEqual(await check(),result);
    await click("page:train");await click("start");await click("confirm");await click("stop");await click("confirm");
    assert.deepEqual(await check(),result);
    assert.deepEqual(await saved(page),original);
    // Exact funds, a cancelled confirmation, and no duplicate charge on re-equip.
    await click("close");
    await page.evaluate(()=>{localStorage.monsterHunterEconomy="15000";});
    await reload();await open();await click("page:eclipse");await click("eclipse:title");
    await click("purchase");await click("dismiss");
    assert.deepEqual(await check(),{...result,coins:"15000"});
    await click("purchase");await click("confirm");
    const prestige=await check();
    assert.equal(prestige.coins,"0");
    assert.equal(prestige.receipt,null);
    assert.deepEqual(prestige.look.owned,["summon1","frame1","title4"]);
    assert.deepEqual(prestige.look.equipped,{...result.look.equipped,title:"title4"});
    assert.deepEqual(prestige.look.effects,result.look.effects);
    await reload();await open();await click("page:eclipse");await click("eclipse:title");
    await click("purchase");await click("purchase");
    assert.deepEqual(await check(),prestige);
    assert.deepEqual(await saved(page),original);
    assert.deepEqual(errors,[]);
  }finally{await context.close();}
});

test("Move Studio tries a swap before saving, preserves gear and other monsters, and keeps undo and presets",async()=>{
 const {context,page,errors}=await fixture({count:2,width:390,height:844});
 try{
  const [a,b]=await page.evaluate(()=>{
    const roster=JSON.parse(localStorage.monsterCollection);
    for(const mon of roster){mon.level=80;mon.familyId="water";mon.formIndex=0;mon.name="Tideclaw"}
    localStorage.monsterCollection=JSON.stringify(roster);
    const [a,b]=roster.map(m=>m.barcode);
    const e=JSON.parse(localStorage.monsterDiscoveryExpansion);
    const item="4006381333931";
    e.claims[item]={kind:"equipment",gear:"lens",tier:0};e.equipped[a]=item;
    const original=["physical","slam","energy","breaker"];
    e.moves={[a]:original,[b]:["spark","wave","rush","burst"]};
    e.movePresets={[a]:[null,null,original],[b]:[original,null,null]};
    localStorage.monsterDiscoveryExpansion=JSON.stringify(e);
    localStorage.scanbornMoveInboxV1=JSON.stringify([[a,3]]);
    return [a,b];
  });
  const launch=async()=>{
    await page.reload({waitUntil:"domcontentloaded"});
    await page.locator("#homeHunterIdentity").waitFor();
    await openCollection(page);
    await page.locator('[data-collection-code="'+a+'"] .collection-view-details-button').click();
    await page.getByRole("tab",{name:"Moves",exact:true}).click();
    await page.locator(".move-studio-launch").click();
    await page.locator("dialog.sbStudio").waitFor();
  };
  const studio=page.locator("dialog.sbStudio"),click=sel=>studio.locator(sel).first().click();
  const expansion=()=>page.evaluate(()=>JSON.parse(localStorage.monsterDiscoveryExpansion));
  await launch();
  const before=await expansion(),savedBefore=await saved(page);
  assert.ok(before.movePresets[a][2]);assert.ok(before.equipped[a]);
  assert.equal(await studio.locator("#badge").innerText(),"2");
  assert.equal(await studio.locator("h1").innerText(),"Foam Knuckle");
  await click('[data-slot="1"]');
  await click("[data-drill]");
  await click('[data-fight="spark"]');
  await studio.locator('[data-trial="0"]:enabled').waitFor();
  await click('[data-trial="0"]');
  assert.equal(await studio.locator('[data-fight="spark"]').count(),0);
  await click("[data-drill-back]");
  assert.deepEqual(await expansion(),before);
  await click("[data-apply]");
  const equipped=await expansion();
  assert.deepEqual(equipped.moves[a],["physical","spark","energy","breaker"]);
  assert.deepEqual(equipped.moves[b],before.moves[b]);
  assert.deepEqual(equipped.equipped,before.equipped);
  assert.deepEqual(equipped.movePresets,before.movePresets);
  await click("[data-undo]");
  assert.deepEqual(await expansion(),before);
  await click('[data-pick="spark"]');
  await click('[data-slot="1"]');
  await click("[data-apply]");
  await click('[data-go="presets"]');
  await click('[data-save="0"]');
  assert.deepEqual((await expansion()).movePresets[a],[equipped.moves[a],null,before.moves[a]]);
  await click('[data-go="styles"]');
  for(let i=0;i<4;i++){
    await click('[data-style="'+i+'"]');
    assert.equal(await studio.locator(".grid button").count(),4);
  }
  const savedSet=await expansion();
  await click("#form");
  await click("#level");await click("#start");await click("#yes");
  assert.equal(await studio.locator("#level").innerText(),"Lv 1");
  await click("#copy");
  await click("[data-later]");
  await click("#exit");
  assert.deepEqual(await expansion(),savedSet);
  assert.deepEqual(await saved(page),savedBefore);
  await launch();
  assert.equal(await studio.locator("#badge").innerText(),"1");
  await click("[data-keep]");
  await click('[data-go="presets"]');await click('[data-preview="2"]');await click('[data-use]');
  assert.deepEqual((await expansion()).moves,before.moves);
  assert.deepEqual((await expansion()).equipped,before.equipped);
  assert.deepEqual(await saved(page),savedBefore);
  assert.deepEqual(errors,[]);
 }finally{await context.close()}
});
