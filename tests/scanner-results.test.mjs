import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {cloudTransport} from "../cloud-save.mjs";
const source=fs.readFileSync(new URL("../script.js",import.meta.url),"utf8");
const extract=source.slice(source.indexOf('  const dailyScanKey = "monsterHunterDailyScans";'),source.indexOf("  function makeScanner(){"));
const day=new Date().toISOString().slice(0,10);
const code="5901234123457";
const result=(status,replayed=false)=>({status,day,replayed});
function fixture({account=false,claimed=false,owned=null,outcomes=[],loot=false,full=false,developer=false,saveOutcomes=[]}={}){
  const storage=new Map(),feedback=[],awards=[],requests=[],discovered=[];
  let id=0;
  const sandbox=vm.createContext({
    Date,crypto:{randomUUID:()=>String(++id)},navigator:{locks:null},testMode:true,developerScannerSandbox:()=>developer,rewardForBarcode:()=>loot?{kind:"material",items:{crystal:1}}:{kind:"monster"},
    inventoryRewardPlan:()=>full?{ok:false,reason:"full"}:{ok:true},showInventoryRewardBlocked:()=>feedback.push("Inventory full"),
    gameStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value)},
    collection:owned?[owned]:[],expansion:{},secureWild:null,secureWildPending:()=>false,
    document:{getElementById:()=>null},firstHuntBarcode:"0200000000035",firstHuntCamera:false,
    statusText:{textContent:""},barcodeNumber:{textContent:""},monsterPanel:{replaceChildren(){}},
    window:{showSection(){}},showScannerResult(){},showClaimedBarcode(){feedback.push("Reward already claimed");},
    scannerFeedback:(kind,title)=>feedback.push(title),refreshScannerEnergy(){},refreshScannerPanelBatch(){},
    barcodeClaimed:()=>claimed,awardSeekerXP:n=>{awards.push(n);return true;},showSeekerScanXP(){},
    discoverMonster:(code,day)=>{discovered.push({code,day});return saveOutcomes.length?saveOutcomes.shift():true;},
    registerAccountScan:account?async(code,request,localClaimed)=>{
      requests.push({code,request,localClaimed});
      const outcome=outcomes.shift();if(outcome instanceof Error)throw outcome;return outcome;
    }:null
  });
  vm.runInContext(extract,sandbox);
  return {sandbox,storage,feedback,awards,requests,discovered,scan:()=>sandbox.processDailyScan(code)};
}
test("guest repeats are blocked before reward handling and claimed items do not enter daily scan history",async()=>{
  const f=fixture();await f.scan();await f.scan();
  assert.deepEqual(f.discovered,[{code,day}]);assert.deepEqual(f.feedback,["Already scanned today"]);
  const claimed=fixture({claimed:true});await claimed.scan();
  assert.deepEqual(claimed.feedback,["Reward already claimed"]);assert.equal(claimed.storage.size,0);assert.equal(claimed.discovered.length,0);
});
test("account rejection reasons do not award XP or run discovery",async()=>{
  for(const [status,message] of [["already_claimed","Reward already claimed"],["already_scanned_today","Already scanned today"],["insufficient_energy","Insufficient energy"]]){
    const f=fixture({account:true,claimed:status==="already_claimed",outcomes:[result(status)]});
    await f.scan();assert.deepEqual(f.feedback,[message]);assert.equal(f.requests[0].localClaimed,status==="already_claimed");
    assert.equal(f.discovered.length,0);assert.equal(f.awards.length,0);
  }
});
test("an owned duplicate remains eligible and earns training discovery and five Seeker EXP",async()=>{
  const f=fixture({account:true,claimed:true,owned:{barcode:code,level:50},outcomes:[result("accepted")]});
  await f.scan();assert.equal(f.requests[0].localClaimed,false);assert.deepEqual(f.discovered,[{code,day}]);assert.deepEqual(f.awards,[5]);
});
test("a lost response retries the same request; a later deliberate scan gets a fresh request",async()=>{
  const f=fixture({account:true,outcomes:[new Error("offline"),result("accepted",true),result("already_scanned_today")]});
  await f.scan();assert.equal(f.discovered.length,0);await f.scan();await f.scan();
  assert.equal(f.requests[0].request,f.requests[1].request);assert.notEqual(f.requests[1].request,f.requests[2].request);
  assert.equal(f.discovered.length,1);assert.deepEqual(f.feedback,["Already scanned today"]);
});
test("new cloud transport accepts structured outcomes only and preserves verified account binding",async()=>{
  const userId="test-user";let next=result("already_claimed"),calls=[];
  const client={auth:{getSession:async()=>({data:{session:{access_token:"verified-token"}}}),getUser:async()=>({data:{user:{id:userId,email_confirmed_at:"yes"}}})}};
  const transport=cloudTransport(client,token=>({rpc:async(name,args)=>{calls.push({token,name,args});return {data:next,error:null};}}));
  assert.equal((await transport.registerDailyScanResult(userId,code,"request",true)).status,"already_claimed");
  assert.deepEqual(calls[0],{token:"verified-token",name:"register_daily_barcode_scan_v2",args:{p_barcode:code,p_request_id:"request",p_local_claimed:true}});
  for(const bad of [false,{},result("unknown"),{...result("accepted"),day:"yesterday"},{...result("already_claimed"),replayed:true}]){
    next=bad;await assert.rejects(transport.registerDailyScanResult(userId,code,"request"),/Daily scan could not be checked/);
  }
  await assert.rejects(transport.registerDailyScanResult("other",code,"request"),/Verified account/);
});

test("a Level 100 duplicate with today's essence already in the save is rejected before reward handling",async()=>{
  const f=fixture({account:true,claimed:true,owned:{barcode:code,level:100},outcomes:[result("already_scanned_today")]});
  await f.scan();assert.equal(f.requests[0].localClaimed,true);assert.equal(f.discovered.length,0);assert.equal(f.awards.length,0);
});

test("normal inventory cap prevents a server request or local daily scan reservation",async()=>{
 const account=fixture({account:true,loot:true,full:true});
 await account.scan();assert.equal(account.requests.length,0);assert.equal(account.discovered.length,0);assert.deepEqual(account.feedback,["Inventory full"]);
 const guest=fixture({loot:true,full:true});
 await guest.scan();assert.equal(guest.storage.size,0);assert.equal(guest.discovered.length,0);
});

test("accepted loot save failure reuses account request ID and guest daily receipt for same-tab retry",async()=>{
 const f=fixture({account:true,loot:true,outcomes:[result("accepted"),result("accepted",true),result("already_scanned_today")],saveOutcomes:[false,true]});
 await f.scan();await f.scan();await f.scan();
 assert.equal(f.requests[0].request,f.requests[1].request);
 assert.notEqual(f.requests[1].request,f.requests[2].request);
 assert.equal(f.discovered.length,2);assert.deepEqual(f.feedback,["Already scanned today"]);
 const guest=fixture({loot:true,saveOutcomes:[false,true]});
 await guest.scan();await guest.scan();await guest.scan();
 assert.equal(guest.discovered.length,2);assert.deepEqual(guest.feedback,["Already scanned today"]);
 assert.deepEqual(JSON.parse(guest.storage.get("monsterHunterDailyScans")).codes,[code]);
});

test("developer sandbox uses a separate daily ledger and does not register a real account scan",async()=>{
 const f=fixture({account:true,developer:true,loot:true});
 await f.scan();await f.scan();
 assert.equal(f.requests.length,0);assert.equal(f.discovered.length,1);
 assert.deepEqual(f.feedback,["Already scanned today"]);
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
