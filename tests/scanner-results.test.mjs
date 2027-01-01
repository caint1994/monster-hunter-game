import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {cloudTransport} from "../cloud-save.mjs";
const source=fs.readFileSync(new URL("../script.js",import.meta.url),"utf8");
const extract=source.slice(source.indexOf("function incubationDate("),source.indexOf("  let cloudEggDay="))+
  source.slice(source.indexOf("function uniqueDiscoveryCount("),source.indexOf("  function showExpansionReward("))+
  source.slice(source.indexOf("function savedRosterVersion("),source.indexOf("function scanFamily("))+
  source.slice(source.indexOf("function normalizeBarcode"),source.indexOf("  const energyDisplay"))+source.slice(source.indexOf('  const dailyScanKey = "monsterHunterDailyScans";'),source.indexOf("  function makeScanner(){"));
const day=new Date().toISOString().slice(0,10),code="5901234123457",rewardCode="0299771234565";
const result=(status,replayed=false)=>({status,day,replayed,...(status==="accepted"?{rewardCode}:{})});
function fixture({account=false,claimed=false,outcomes=[],loot=false,full=false,developer=false,saveOutcomes=[]}={}){
  const storage=new Map(),feedback=[],requests=[],discovered=[],used=new Set();
  let id=0,random=100,inventoryFull=full;
  const sandbox=vm.createContext({
    Date,crypto:{randomUUID:()=>"01234567-0123-4123-8123-"+String(++id).padStart(12,"0"),getRandomValues:a=>{a[0]=random++;return a;}},navigator:{locks:null},testMode:true,developerScannerSandbox:()=>developer,
    rewardForBarcode:()=>loot?{kind:"material",items:{crystal:1}}:{kind:"monster"},
    inventoryRewardPlan:()=>inventoryFull?{ok:false,reason:"full"}:{ok:true},showInventoryRewardBlocked:()=>feedback.push("Inventory blocked"),
    inventoryWritable:true,expansionWritable:true,collectionWritable:true,missionsWritable:true,missionState:{},
    gameStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},
    collection:[],donatedMonsters:[],rewardLedger:[],expansion:{claims:{}},saveExpansion:next=>{sandbox.expansion=next;return true;},secureWild:null,secureWildPending:()=>false,
    scannerRevealActive:false,document:{getElementById:()=>null},firstHuntBarcode:"0200000000035",firstHuntCamera:false,
    statusText:{textContent:""},barcodeNumber:{textContent:""},monsterPanel:{replaceChildren(){}},
    window:{showSection(){}},showScannerResult(){},showClaimedBarcode(){feedback.push("Reward already claimed");},
    scannerFeedback:(kind,title)=>feedback.push(title),refreshScannerEnergy(){},refreshScannerPanelBatch(){},
    barcodeClaimed:code=>used.has(code)||(claimed&&code==="5901234123457"),
    discoverMonster:(reward,day,physical)=>{discovered.push({reward,day,physical});const saved=saveOutcomes.length?saveOutcomes.shift():true;if(saved)used.add(reward);return saved;},
    registerAccountScan:account?async(code,request,localClaimed)=>{
      requests.push({code,request,localClaimed});
      const outcome=outcomes.shift();if(outcome instanceof Error)throw outcome;return outcome;
    }:null
  });
  vm.runInContext(extract,sandbox);
  return {sandbox,storage,feedback,requests,discovered,scan:()=>sandbox.processDailyScan(code),space:()=>{inventoryFull=false;}};
}
test("previously claimed physical barcode can receive a random reward; same day is blocked; tomorrow gets another reward",async()=>{
  const f=fixture({claimed:true});await f.scan();await f.scan();
  assert.equal(f.discovered.length,1);assert.equal(f.discovered[0].physical,code);assert.match(f.discovered[0].reward,/^029977\d{7}$/);
  assert.deepEqual(f.feedback,["Already scanned today"]);
  f.storage.set("monsterHunterDailyScans",JSON.stringify({day:"2000-01-01",codes:[code]}));
  await f.scan();assert.equal(f.discovered.length,2);assert.notEqual(f.discovered[0].reward,f.discovered[1].reward);
});
test("server rejections don't run reward handling",async()=>{
  for(const [status,message] of [["already_claimed","Reward already claimed"],["already_scanned_today","Already scanned today"],["insufficient_energy","Insufficient energy"]]){
    const f=fixture({account:true,claimed:true,outcomes:[result(status)]});await f.scan();
    assert.deepEqual(f.feedback,[message]);assert.equal(f.requests[0].localClaimed,false);assert.equal(f.discovered.length,0);
  }
});
test("server determines random reward identity even for previously claimed physical barcode",async()=>{
  const f=fixture({account:true,claimed:true,outcomes:[result("accepted")]});await f.scan();
  assert.deepEqual(f.discovered,[{reward:rewardCode,day,physical:code}]);assert.equal(f.sandbox.expansion.scanOrigins[rewardCode],code);
});
test("lost response retries same request; completed same-day scan needs no new RPC",async()=>{
  const f=fixture({account:true,outcomes:[new Error("offline"),result("accepted",true),result("already_scanned_today")]});
  await f.scan();await f.scan();await f.scan();
  assert.equal(f.requests[0].request,f.requests[1].request);assert.equal(f.requests.length,2);
  assert.equal(f.discovered.length,1);assert.deepEqual(f.feedback,["Already scanned today"]);
});
test("random cloud RPC validates result and keeps verified account binding",async()=>{
  const userId="test-user";let next=result("accepted"),calls=[];
  const client={auth:{getSession:async()=>({data:{session:{access_token:"verified-token"}}}),getUser:async()=>({data:{user:{id:userId,email_confirmed_at:"yes"}}})}};
  const transport=cloudTransport(client,token=>({rpc:async(name,args)=>{calls.push({token,name,args});return {data:next,error:null};}}));
  assert.equal((await transport.registerRandomScanResult(userId,code,"request")).rewardCode,rewardCode);
  assert.deepEqual(calls[0],{token:"verified-token",name:"register_daily_barcode_scan_v3",args:{p_barcode:code,p_request_id:"request",p_local_claimed:false}});
  for(const bad of [false,{},result("unknown"),{...result("accepted"),day:"yesterday"},{...result("already_claimed"),replayed:true},{...result("accepted"),rewardCode:code}]){
    next=bad;await assert.rejects(transport.registerRandomScanResult(userId,code,"request"),/Random scan could not be checked/);
  }
  await assert.rejects(transport.registerRandomScanResult("other",code,"request"),/Verified account/);
});
test("accepted inventory-full reward is held with original code; no reroll or second request ID",async()=>{
  const f=fixture({account:true,loot:true,full:true,outcomes:[result("accepted"),result("accepted",true)]});
  await f.scan();assert.equal(f.discovered.length,0);f.space();await f.scan();
  assert.equal(f.requests[0].request,f.requests[1].request);assert.equal(f.discovered[0].reward,rewardCode);
});
test("accepted reward save failure reuses account request ID and guest reward identity",async()=>{
  const f=fixture({account:true,loot:true,outcomes:[result("accepted"),result("accepted",true),result("already_scanned_today")],saveOutcomes:[false,true]});
  await f.scan();await f.scan();await f.scan();assert.equal(f.requests[0].request,f.requests[1].request);
  assert.equal(f.discovered.length,2);assert.equal(f.discovered[0].reward,f.discovered[1].reward);
  const guest=fixture({loot:true,saveOutcomes:[false,true]});await guest.scan();await guest.scan();await guest.scan();
  assert.equal(guest.discovered.length,2);assert.equal(guest.discovered[0].reward,guest.discovered[1].reward);assert.deepEqual(guest.feedback,["Already scanned today"]);
});
test("developer sandbox does not register a real account scan",async()=>{
  const f=fixture({account:true,developer:true,loot:true});await f.scan();await f.scan();
  assert.equal(f.requests.length,0);assert.equal(f.discovered.length,1);assert.deepEqual(f.feedback,["Already scanned today"]);
});
test("developer capped reward is recorded once without exceeding normal limit; partial cache grants only available space",()=>{
 const inventory={crystal:9999,potion:9998},rewardLedger=new Set(),storage=new Map(),awards=[];
 const ctx=vm.createContext({inventory,rewardLedger,itemCatalog:{crystal:{},potion:{}},testMode:true,authorizedDeveloperTest:true,inventoryWritable:true,expansionWritable:true,
   barcodeClaimed:code=>rewardLedger.has(code),inventoryKey:"inventory",rewardLedgerKey:"ledger",console,
   gameStorage:{setItem:(key,value)=>storage.set(key,value)},earnCoins:n=>awards.push(n),missionEvent:(_,n)=>awards.push(n)});
 vm.runInContext(source.slice(source.indexOf("function developerScannerSandbox()"),source.indexOf("function useInventoryItem(")),ctx);
 const receipt={};assert.equal(ctx.saveInventoryReward(code,{crystal:1,potion:3},receipt),true);
 assert.deepEqual(inventory,{crystal:9999,potion:9999});
 assert.deepEqual(Array.from(receipt.capped),["crystal","potion"]);assert.equal(receipt.granted.potion,1);assert.equal(receipt.granted.crystal,undefined);
 assert.deepEqual(JSON.parse(storage.get("ledger")),[code]);
 assert.equal(ctx.saveInventoryReward(code,{crystal:1},{}),false);assert.deepEqual(awards,[10,25]);
 ctx.testMode=false;const rejected={};assert.equal(ctx.saveInventoryReward("9900000000141",{crystal:1},rejected),false);assert.equal(rejected.reason,"full");
 assert.equal(rewardLedger.size,1);assert.deepEqual(awards,[10,25]);
});

test("failed item ledger write restores inventory and permits a single safe retry",()=>{
 const inventory={crystal:1},rewardLedger=new Set(),storage=new Map([["inventory",'{"crystal":1}']]),awards=[];
 let fail=true;
 const ctx=vm.createContext({inventory,rewardLedger,itemCatalog:{crystal:{}},testMode:false,authorizedDeveloperTest:false,inventoryWritable:true,expansionWritable:true,
  barcodeClaimed:code=>rewardLedger.has(code),inventoryKey:"inventory",rewardLedgerKey:"ledger",console:{error(){}},
  gameStorage:{setItem(key,value){if(key==="ledger"&&fail)throw Error("mock quota");storage.set(key,value);}},earnCoins:n=>awards.push(n),missionEvent:(_,n)=>awards.push(n)});
 vm.runInContext(source.slice(source.indexOf("function developerScannerSandbox()"),source.indexOf("function useInventoryItem(")),ctx);
 const rejected={};assert.equal(ctx.saveInventoryReward(code,{crystal:1},rejected),false);
 assert.equal(rejected.reason,"storage");assert.equal(inventory.crystal,1);assert.equal(JSON.parse(storage.get("inventory")).crystal,1);assert.equal(rewardLedger.size,0);assert.deepEqual(awards,[]);
 fail=false;assert.equal(ctx.saveInventoryReward(code,{crystal:1},{}),true);assert.equal(inventory.crystal,2);
 assert.equal(ctx.saveInventoryReward(code,{crystal:1},{}),false);assert.deepEqual(awards,[10,25]);
});


test("an active discovery reveal prevents a second scan until acknowledged",async()=>{
  const f=fixture({account:true,outcomes:[result("accepted")]});
  f.sandbox.scannerRevealActive=true;
  await f.scan();
  assert.equal(f.requests.length,0);
  assert.equal(f.discovered.length,0);
  f.sandbox.scannerRevealActive=false;
  await f.scan();
  assert.equal(f.requests.length,1);
  assert.equal(f.discovered.length,1);
});


test("storage checks happen before a new request, without blocking an already accepted receipt", async()=>{
  for(const reason of ["cloud","device","unavailable"]){
    const f=fixture({account:true,outcomes:[result("accepted"),result("accepted",true)],saveOutcomes:[false,true]});
    f.sandbox.testMode=false;f.sandbox.scanProgressCurrent=()=>true;f.sandbox.navigator.locks={request:async(_key,fn)=>fn()};
    f.sandbox.gameStorage.scanSpace=()=>reason;
    await f.scan();
    assert.match(f.sandbox.statusText.textContent,/no scan energy used/i);
    assert.equal(f.requests.length,0);
    assert.equal(f.storage.size,0);
    f.sandbox.gameStorage.scanSpace=()=>null;
    await f.scan();
    f.sandbox.gameStorage.scanSpace=()=>reason;
    await f.scan();
    assert.equal(f.requests.length,2);
    assert.equal(f.requests[0].request,f.requests[1].request);
    assert.equal(f.discovered.length,2);
    assert.equal(f.discovered[0].reward,f.discovered[1].reward);
  }
});
