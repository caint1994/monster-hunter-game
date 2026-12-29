const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'script.js'),'utf8');
const slice=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const calls=[],rankCalls=[],reveals=[],state={seekerXP:90};
let grantedItems,description;
let shouldSave=false;
const ctx=vm.createContext({missionState:state,initializeSeekerProgress:()=>true,hunterPoints:()=>state.seekerXP,
 hunterRank:xp=>({rank:Math.floor(xp/100)+1,title:'Rookie Seeker'}),seekerRewardLabel:()=> '50 HC + Lesser Essence',
 saveMissions:next=>{if(!shouldSave)return false;Object.assign(state,next);return true;},
 window:{ScanbornDiscoveryFX:{rank:(...args)=>rankCalls.push(args),loot:(_target,shown,tier)=>calls.push({shown:{...shown},tier})}},
 openScannerReveal:tier=>reveals.push(tier),
 document:{createElement:()=>({textContent:'',disabled:false})},monsterPanel:{replaceChildren(){},append(){}},
 statusText:{textContent:''},itemCatalog:{potion:{name:'HEALING POTION'},battery:{name:'SIGNAL BATTERY'}},
 saveInventoryReward:(_barcode,_items,receipt)=>{if(!shouldSave)return false;Object.assign(receipt,{granted:{potion:1},capped:['battery']});return true;},
 showInventoryRewardBlocked:()=>false,inventoryRewardDescription:r=>{grantedItems=r;return JSON.stringify(r);},
 scannerFeedback(){},scanInventoryAction(){},recordDiscovery(_kind,_title,text){description=text;}
});
vm.runInContext(slice('  function awardSeekerXP(','  function showSeekerScanXP(')+slice('  function showLootDiscovery(','  function showClaimedBarcode('),ctx);
assert.equal(ctx.awardSeekerXP(15),false);assert.equal(rankCalls.length,0);assert.equal(state.seekerXP,90);
shouldSave=true;assert.equal(ctx.awardSeekerXP(5),true);assert.equal(rankCalls.length,0);assert.equal(ctx.awardSeekerXP(5),true);assert.deepEqual(rankCalls,[[1,2,'Rookie Seeker','50 HC + Lesser Essence']]);assert.equal(state.seekerXP,100);
shouldSave=false;assert.equal(ctx.showLootDiscovery('sample',{kind:'item',items:{potion:3,battery:2}}),false);assert.equal(calls.length,0);
assert.deepEqual(reveals,[]);
shouldSave=true;
assert.equal(ctx.showLootDiscovery('sample',{kind:'item',items:{potion:3,battery:2}}),true);
// Capped test items appear in the reveal but never count as granted inventory.
assert.deepEqual(reveals,['common']);
assert.deepEqual(calls,[{shown:{potion:1,battery:2},tier:'common'}]);
assert.deepEqual(grantedItems,{potion:1});
assert.match(description,/Added: {"potion":1}/);
assert.match(description,/Already at test inventory cap: SIGNAL BATTERY/);
console.log('PASS saved Seeker rank transitions, scanner reveal after save, and capped items excluded from the granted receipt.');
