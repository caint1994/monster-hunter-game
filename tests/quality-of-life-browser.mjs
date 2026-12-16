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
    if(!/^(?:[a-zA-Z0-9_.-]+\.(?:html|js|mjs|css)|(?:artwork|assets)\/[a-zA-Z0-9_./-]+\.(?:webp|png))$/.test(path)||path.includes("..")){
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
async function fixture({count=3,highLevel=false,width=390,regions=0,medals=[],championship=0,reducedMotion="reduce"}={}){
  const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion});
  await context.route("**/*",route=>route.request().url().startsWith(origin+"/")?route.continue():route.abort());
  await context.addInitScript(({count,highLevel,regions,medals,championship})=>{
    window.Html5QrcodeSupportedFormats={EAN_13:0};
    window.Html5Qrcode=class{getState(){return 1;}clear(){}async stop(){}async start(camera,config,onScan){window.__qolScan=onScan;}};
    if(sessionStorage.getItem("__qol_init"))return;
    sessionStorage.setItem("__qol_init","1");
    const owned=Array.from({length:count},(_,i)=>{
      const body="98"+String(i).padStart(10,"0");
      const check=(10-[...body].reduce((s,d,j)=>s+Number(d)*(j%2?3:1),0)%10)%10;
      return {barcode:body+check,familyId:i%2?"water":"fire",nickname:"Fixture-"+i,level:highLevel&&i===0?99:i+1,xp:highLevel&&i===0?1064:0,attack:26,defence:18,rarity:"Common"};
    });
    localStorage.setItem("monsterCollection",JSON.stringify(owned));
    localStorage.setItem("monsterDiscoveryExpansion",JSON.stringify({claims:{},equipped:{},eggs:{},skins:{},profile:{name:"Test Seeker",favourite:""}}));
    localStorage.setItem("scanbornBeginnerTipsHidden","yes");
    localStorage.setItem("monsterRegionProgress",JSON.stringify(regions));
    localStorage.setItem("monsterRegionBossMedals",JSON.stringify(medals));
    localStorage.setItem("monsterChampionshipWins",JSON.stringify(championship));
    localStorage.setItem("monsterInventory",JSON.stringify({xp_charged:20,xp_lesser:20}));
    localStorage.setItem("scanbornBattleSquadPresets",JSON.stringify([[owned[0].barcode],[owned[1].barcode],[]]));
  },{count,highLevel,regions,medals,championship});
  const page=await context.newPage();
  const errors=[]; page.on("pageerror",e=>errors.push(e.message));
  await page.goto(origin+"/?guest=1",{waitUntil:"domcontentloaded"});
  await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  return {context,page,errors};
}
const openCollection=page=>page.evaluate(()=>window.showSection("collectionSection"));
const openBattle=async page=>{await page.evaluate(()=>window.showSection("battleSection"));await page.locator("#arenaModeButton").click();};
const saved=page=>page.evaluate(()=>({collection:localStorage.getItem("monsterCollection"),inventory:localStorage.getItem("monsterInventory")}));
test("collection restores sort, filters, search and scroll after leaving and reloading; clearing filters works",async()=>{
 const {context,page,errors}=await fixture({count:18});
 try{
  await openCollection(page);
  await page.locator(".collection-foldout").first().locator("summary").click();
  await page.locator("#collectionSort").selectOption("level");
  await page.locator("#collectionRarityFilter").selectOption("Common");
  await page.locator("#collectionSearch").fill("Fixture");
  assert.equal(await page.locator("#collectionList .monster-card").count(),18);
  await page.evaluate(()=>window.scrollTo(0,1400));const scroll=await page.evaluate(()=>window.scrollY);assert.ok(scroll>800);
  await page.evaluate(()=>window.showSection("homeSection"));await openCollection(page);
  assert.ok(Math.abs(await page.evaluate(()=>window.scrollY)-scroll)<40);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});await openCollection(page);
  assert.equal(await page.locator("#collectionSort").inputValue(),"level");
  assert.equal(await page.locator("#collectionRarityFilter").inputValue(),"Common");
  assert.equal(await page.locator("#collectionSearch").inputValue(),"Fixture");
  assert.equal(await page.locator("#collectionFilterFoldout").evaluate(el=>el.open),true);
  assert.ok(Math.abs(await page.evaluate(()=>window.scrollY)-scroll)<40);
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
  await card.getByRole("button",{name:"Move to Sanctuary"}).click();
  await page.locator("#reserveMonstersButton").click();
  await page.locator("#collectionList .monster-card").first().getByRole("button",{name:"View details"}).click();
  const profile=page.locator("#collectionProfile");assert.match(await profile.textContent(),/Pinned Scanborn are protected/);
  assert.equal(await profile.getByRole("button",{name:"EXTRACT ESSENCE"}).count(),0);
  const before=await saved(page);
  page.once("dialog",d=>d.dismiss());await profile.getByRole("button",{name:/Unpin \(remove pin protection\)/}).click();
  assert.match(await profile.textContent(),/Pinned Scanborn are protected/);
  page.once("dialog",d=>d.accept());await profile.getByRole("button",{name:/Unpin \(remove pin protection\)/}).click();
  assert.equal(await profile.getByRole("button",{name:"EXTRACT ESSENCE"}).count(),1);
  assert.deepEqual(await saved(page),before,"pin changes never consume or dismiss a monster");
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("six named squads migrate legacy slots, save and reload without changing collection",async()=>{
 const {context,page,errors}=await fixture();
 try{
  await openBattle(page);const box=page.locator("#squadPresetActions");
  const selector=box.getByLabel("Choose saved squad");assert.equal(await selector.locator("option").count(),6);
  await box.getByRole("button",{name:"Load team"}).click();
  assert.match(await page.locator("#squadSummary").textContent(),/1 \/ 3/);
  await selector.selectOption("5");
  await box.getByLabel("Saved team name").fill("Rift hunters");await box.getByRole("button",{name:"Rename",exact:true}).click();
  await box.getByRole("button",{name:"Save current squad"}).click();
  const before=await saved(page);
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});await openBattle(page);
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
    const code=await page.evaluate(()=>JSON.parse(localStorage.getItem("monsterCollection"))[0].barcode);
    async function scan(){
      await page.locator("#startButton").click();
      await page.waitForFunction(()=>typeof window.__qolScan==="function"&&document.getElementById("stopButton").hidden===false);
      await page.evaluate(async code=>{await window.__qolScan(code,{result:{format:{formatName:"EAN_13"}}});window.__qolScan=null;},code);
    }
    await scan();
    await page.locator("#scannerRewardTitle").getByText("Duplicate Scanborn").waitFor();
    const history=await page.evaluate(()=>JSON.parse(localStorage.getItem("scanbornRecentDiscoveriesV1")));
    assert.equal(history.length,1);assert.equal(history[0].kind,"monster");assert.match(history[0].detail,/Duplicate · \+/);assert.ok(!JSON.stringify(history).includes(code));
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
  assert.equal(await controls.evaluate(b=>b.parentElement.classList.contains("arena-player")),true);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("locked game mode, region and expedition explain real remaining requirements",async()=>{
 const {context,page,errors}=await fixture({regions:1,medals:[0]});
 try{
  await page.evaluate(()=>window.showSection("battleSection"));
  assert.equal(await page.locator("#battleChampionshipButton").isDisabled(),true);
  assert.match(await page.locator("#battleChampionshipNote").textContent(),/regions \(1\/4\).*medals \(1\/4\)/);
  assert.equal(await page.locator("#battleTowerButton").isDisabled(),true);
  assert.match(await page.locator("#battleTowerNote").textContent(),/Win the Grand Championship/);
  await page.locator("#regionModeButton").click();
  const blocked=page.locator("#regionButtons .type-earth");
  assert.equal(await blocked.isDisabled(),true);assert.match(await blocked.textContent(),/Clear Ember Crater first/);
  await page.evaluate(()=>window.showSection("adventureSection"));
  await page.locator("#adventureExpeditionsButton").click();
  assert.match(await page.locator("#expeditionPanel").textContent(),/3\/10 discoveries · 7 more needed/);
  await page.evaluate(()=>window.showSection("trainingSection"));
  await page.locator("#trainingCentreContent button").first().click();
  assert.match(await page.locator("#trainingCentreContent").textContent(),/Next training point unlocks at Level 3/);
  await page.evaluate(()=>window.showSection("bestiarySection"));
  assert.match(await page.locator(".bestiary-intro").textContent(),/52 standalone Scanborn/);
  assert.doesNotMatch(await page.locator(".bestiary-intro").textContent(),/evolv|baby/);
  assert.deepEqual(errors,[]);
 }finally{await context.close();}
});
test("unlocked Championship retains its three-member requirement and explains missing squad members",async()=>{
 const {context,page,errors}=await fixture({regions:4,medals:[0,1,2,3]});
 try{
  await page.evaluate(()=>window.showSection("battleSection"));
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
  await only.check();assert.equal(await page.locator("#inventoryList .inventory-card").count(),2);
  await sort.selectOption("quantity");
  await search.fill("charged");assert.equal(await page.locator("#inventoryList .inventory-card").count(),1);
  assert.match(await page.locator("#inventoryList").textContent(),/CHARGED ESSENCE/);
  assert.match(await page.locator("#inventoryFilterStatus").textContent(),/1 of 17/);
  await search.fill("made-up");assert.match(await page.locator("#inventoryList").textContent(),/No supplies match/);
  await search.fill("charged");
  await page.locator("#inventoryTabs button").filter({hasText:"Equipment"}).click();
  assert.equal(await search.inputValue(),"");await only.check();
  await search.fill("fang");
  await page.reload({waitUntil:"domcontentloaded"});await page.locator("#homeHunterIdentity").waitFor({state:"visible"});
  await page.evaluate(()=>window.showSection("inventorySection"));
  assert.equal(await page.locator("#inventoryTabs button[aria-pressed=true]").textContent(),"⚔️ Equipment (0)");
  assert.equal(await search.inputValue(),"fang");assert.equal(await only.isChecked(),true);
  await page.locator("#inventoryTabs button").filter({hasText:"Supplies"}).click();
  assert.equal(await search.inputValue(),"charged");assert.equal(await sort.inputValue(),"quantity");
  assert.equal(await only.isChecked(),true);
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
  assert.match(await rows.filter({hasText:"BornDex completion"}).textContent(),/\d+ \/ 52/);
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
