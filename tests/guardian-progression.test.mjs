import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync(new URL('../script.js',import.meta.url),'utf8');
function part(a,b){const start=source.indexOf(a),end=source.indexOf(b,start);assert.ok(start>=0&&end>start);return source.slice(start,end);}
const rules=part('  const guardianExpeditionFamilies=','  // V73: research')+part('  function rewardHash(','  function discoveryHash(')+part('function beginnerHelpState(','function renderBattleNextSteps(');
const families=['mythfire','mythwater','mythearth','mythelectric'].map(id=>({id,forms:[{name:id}]}));
function fixture(){const c={mythicalFamilies:families};vm.runInNewContext(rules+';globalThis.api={guardianExpeditionFamilies,guardianBossFamily,guardianEssenceCount,addGuardianEssence,beginnerHelpState}',c);return c.api;}
test('all four guardians have a deterministic repeatable expedition source',()=>{
 const a=fixture(),routes=[...a.guardianExpeditionFamilies];assert.equal(routes.length,7);assert.deepEqual([...new Set(routes)].sort(),families.map(f=>f.id).sort());
 let claims={};for(const family of families){const route=routes.indexOf(family.id);for(let i=1;i<=10;i++){const r=a.addGuardianEssence(claims,family.id,'EXP-'+route+'-'+i,5);claims=r.claims;assert.equal(r.added,5);}assert.equal(a.guardianEssenceCount(claims,family.id),50);}
 assert.equal(Object.keys(claims).length,200);
});
test('existing guardian essence and equipment survive, cap preserves old progress and repeated source cannot pay',()=>{
 const a=fixture(),old=Object.fromEntries(Array.from({length:47},(_,i)=>['legacy-'+i,{kind:'essence',family:'mythfire'}]));old.gear={kind:'equipment',gear:'fang',tier:3};const before=JSON.stringify(old);
 const r=a.addGuardianEssence(old,'mythfire','EXP-1-1',5);assert.equal(r.added,3);assert.equal(a.guardianEssenceCount(r.claims,'mythfire'),50);assert.equal(JSON.stringify(old),before);assert.equal(r.claims.gear,old.gear);
 assert.equal(a.addGuardianEssence(r.claims,'mythfire','EXP-1-1',5).added,0);
 assert.equal(a.addGuardianEssence(r.claims,'mythfire','EXP-1-2',5).added,0);
 const historic={...old,...Object.fromEntries(Array.from({length:5},(_,i)=>['old-extra-'+i,{kind:'essence',family:'mythfire'}]))};
 assert.equal(a.addGuardianEssence(historic,'mythfire','EXP-1-2',5).claims,historic);
});
test('a hidden boss grants at most ten matching essence once, including veterans retrying a defeated boss',()=>{
 const a=fixture(),code='0299770123456',family=a.guardianBossFamily(code);assert.equal(a.guardianBossFamily(code),family);
 const claims={[code]:{kind:'secret',family:'fire',defeated:true}};
 const r=a.addGuardianEssence(claims,family,'BOSS-'+code,10);assert.equal(r.added,10);assert.equal(r.claims[code],claims[code]);
 assert.equal(a.addGuardianEssence(r.claims,family,'BOSS-'+code,10).added,0);
 assert.equal(a.addGuardianEssence(r.claims,'other','BOSS-other',10).added,0);
});
test('guardian awards are included in the same expansion transaction as existing reward receipts',()=>{
 const expedition=part('          const essence=addGuardianEssence(expansion.claims,guardianExpeditionFamilies[index]','          renderExpeditions();');
 assert.match(expedition,/saveExpansion\(\{\.\.\.expansion,claims:essence.claims,expedition:null,expeditionHistory\}\)/);
 assert.match(expedition,/inventory\[route.item\]=before/);
 const boss=part('if(won&&currentBattle.secretCode&&!currentBattle.developerPractice)','if(won&&currentBattle.towerFloor)');
 assert.match(boss,/saveExpansion\(\{\.\.\.expansion,claims\}\)/);assert.match(boss,/r.defeated\?essence.claims/);
 const reward=part('function rewardForBarcode(','function restoreWildEncounter(');assert.doesNotMatch(reward,/kind:\s*["']essence|Mythical/);
});
test('beginner help appears on second loss at the same stage, resets on win and excludes all other modes',()=>{
 const a=fixture(),b={standardNumber:1,regionIndex:null};
 let r=a.beginnerHelpState(0,0,b,false);assert.equal(r.show,false);assert.equal(r.count,1);
 r=a.beginnerHelpState(r.stage,r.count,b,false);assert.equal(r.show,true);assert.equal(r.count,2);
 assert.equal(a.beginnerHelpState(r.stage,r.count,{...b,standardNumber:2},false).show,false);
 assert.equal(a.beginnerHelpState(r.stage,r.count,b,true).count,0);
 for(const x of [{standardNumber:0},{standardNumber:5},{tutorial:true},{replayStage:4},{developerPractice:true},{wildEncounter:true},{mandatoryWildBarcode:"x"},{rivalSquad:[{}]},{rivalLadder:true},{rivalNumber:1},{storyTrial:0},{regionIndex:0},{towerFloor:1},{championship:true},{secretCode:'x'}])assert.equal(a.beginnerHelpState(1,2,{...b,...x},false).show,false);
});

test('beginner result exposes concrete actions only after help is earned',()=>{
 const a=fixture(),nodes={};
 const node=()=>({children:[],hidden:true,replaceChildren(){this.children=[]},append(n){this.children.push(n)}});
 for(const id of ['battleNextSteps','battleNextStepsActions','battleNextStepsHint','battleTypeLegend'])nodes[id]=node();
 let section='',retries=0,scrolled=0;
 const details={open:false};
 nodes.battleTypeLegend.closest=tag=>tag==='details'?details:null;
 nodes.battleTypeLegend.scrollIntoView=()=>scrolled++;
 const battle={standardNumber:1,squad:[],beginnerHelp:false};
 const c={currentBattle:battle,document:{getElementById:id=>nodes[id]||null,createElement:node},window:{showSection:s=>section=s},resetBattleSetup(focusModes){
   assert.equal(focusModes,false,"The guide shortcut must skip the intermediate mode picker");
   retries++;
 }};
 vm.runInNewContext(part('function renderBattleNextSteps(','function finishBattle('),c);
 c.renderBattleNextSteps(false);
 const labels=()=>nodes.battleNextStepsActions.children.map(x=>x.textContent);
 assert.ok(!labels().includes('Find another Scanborn'));
 battle.beginnerHelp=a.beginnerHelpState(1,1,battle,false).show;
 c.renderBattleNextSteps(false);
 assert.match(nodes.battleNextStepsHint.textContent,/Need a little help/);
 assert.ok(labels().includes('Find another Scanborn'));assert.ok(labels().includes('Open elemental guide'));
 nodes.battleNextStepsActions.children.find(x=>x.textContent==='Find another Scanborn').onclick();
 assert.equal(section,'scannerSection');
 nodes.battleNextStepsActions.children.find(x=>x.textContent==='Open elemental guide').onclick();
 assert.equal(retries,1);assert.equal(details.open,true);assert.equal(scrolled,1);
});
