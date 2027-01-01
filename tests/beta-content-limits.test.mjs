import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

// Exercise the actual client campaign code with synthetic state in both modes.
// Never load or write a real player save. Leave the live release flag unchanged.
const source=readFileSync(new URL('../script.js',import.meta.url),'utf8');
function between(start,end){
  const a=source.indexOf(start),b=source.indexOf(end,a+start.length);
  assert.ok(a>=0&&b>a,`Missing campaign test anchors: ${start}`);
  return source.slice(a,b);
}
function harness(beta=true, saved={standardCleared:0,rivalCleared:0,claims:{}}, regionClears=0, medals=[]){
  const writes=[], input={value:'400',options:[4,40,100,200,300,400].map(value=>({value:String(value)})),append(option){this.options.push(option);}};
  const help={textContent:''};
  const state={
    expansion:structuredClone(saved), regionClears, bossMedals:new Set(medals),
    regions:[{},{},{},{}], storyChapters:Array(7).fill({}),storyTrials:Array(6).fill({}),missionState:{lifetimeWins:0},missionsWritable:true,discoveries:0, regionWritable:true,bossMedalsWritable:true,championshipWritable:true,
    championshipWins:1, expansionWritable:true, collectionWritable:true,
    pendingWildEncounter:null,selectedRegion:null,selectedStoryTrial:null,selectedSquad:[],
    championshipSelected:false,towerSelected:false,developerPracticeSelected:false,rivalModeSelected:false,
    standardTypes:['fire','water','earth','electric'],weakTo:{fire:['water'],water:['electric'],earth:['fire'],electric:['earth']},
    battleTypeNames:{fire:'Fire',water:'Water',earth:'Earth',electric:'Electric'},
    regionProgressKey:'regions',bossMedalsKey:'medals',
    document:{getElementById(id){return id==='ladderReplayStage'?input:id==='ladderReplayHelp'?help:null;},createElement(){return {};}},
    gameStorage:{setItem(key,value){writes.push([key,value]);}},renderBattleSelection(){},showBattleSetupStep(){},renderNextBattleBriefing(){},
    currentSection:'battleSection',authorizedDeveloperTest:false,
    battleCoinReward(){return 1;},uniqueDiscoveryCount(){return state.discoveries;},barcodeClaimed(code){return Boolean(state.expansion.claims[code]);},
    saveExpansion(value){state.expansion=structuredClone(value);writes.push(['expansion',structuredClone(value)]);return true;},
    console
  };
  const context=vm.createContext(state);
  function run(code){return vm.runInContext(code,context);}
  run(between('const PUBLIC_BETA_CONTENT_LIMITS =','function towerBest()')
    .replace(/const PUBLIC_BETA_CONTENT_LIMITS = (?:true|false);/, 'const PUBLIC_BETA_CONTENT_LIMITS = '+beta+';'));
  run(between('const campaignChapterLimit=', 'let selectedStoryTrial=null;'));
  run(between('function storyTrialCode(i)', 'function selectStoryTrial(i)'));
  run(between('function storyProgress()', 'function storyButton('));
  run(between('function nextStoryTrial(index)', 'function storyAction(index)'));
  run(between('function championshipUnlocked()', 'function renderChampionship()'));
  run(between('function selectRegion(index)', 'function renderRegions()'));
  run(between('function saveRegionVictory(regionIndex)', 'function renderSquadComparison()'));
  run(between('function selectBattleMode(mode)', '// Milestone claims use existing durable'));
  run(between('const arenaMilestones=', 'function renderArenaMilestones()'));
  run(between('const rivalMilestones=', 'function renderRivalMilestones()'));
  function encounter(rival) {
    run('globalThis.standardBattle = '+(!rival)+'; globalThis.rivalLadder = '+rival+';');
    return run('(()=>{'+between('const standardNumber = standardBattle','if(standardBattle){')+
      between('const rivalNumber=rivalLadder','if(rivalLadder&&rivalSquad){')+
      'return [standardNumber,standardReplay,rivalNumber,rivalReplay];})()');
  }
  function settle(mode,number){
    state.currentBattle={rivalNumber:mode==='rival'?number:0,standardNumber:mode==='standard'?number:0};
    state.won=true;
    return run('(()=>{let message="";'+between('let ladderNotice=', 'let seekerEarned=null;')+'return message;})()');
  }
  return {state,run,input,writes,encounter,settle};
}
test('Vanguard and Elite unlock on victory while Champion still offers the Legendary claim',()=>{
  for(const mode of ['standard','rival']){
    for(const number of [250,350,400]){
      const f=harness(false,{standardCleared:number-1,rivalCleared:number-1,claims:{}});
      const message=f.settle(mode,number);
      if(number!==400){
        assert.match(message,number===250?/Vanguard milestone earned automatically/:/Elite title earned automatically/);
        assert.doesNotMatch(message,/claim/i);
      }else{
        assert.match(message,/Champion title unlocked/);
        assert.match(message,mode==='rival'?/Claim two Legendary Scanborn/:/Claim one Legendary Scanborn/);
      }
      assert.equal(f.state.expansion[mode+'Cleared'],number);
      assert.doesNotMatch(f.settle(mode,number),/earned automatically|Champion title unlocked/);
    }
  }
});
test('beta configuration exposes 50 per ladder and display clamps never rewrite existing progress',()=>{
  const f=harness(true,{standardCleared:200,rivalCleared:400,claims:{keep:{kind:'equipment'}}},4,[0,1,2,3]);
  const original=structuredClone(f.state.expansion);
  assert.equal(f.run('campaignLadderLimit'),50);
  assert.equal(f.run('ladderDisplayCount(standardCleared())'),50);
  assert.equal(f.run('ladderDisplayCount(rivalCleared())'),50);
  assert.match(f.run('standardStatus()'),/200 total victories saved/);
  assert.match(f.run('rivalStatus()'),/400 total victories saved/);
  assert.deepEqual(f.state.expansion,original);
  assert.equal(f.writes.length,0);
});
test('both ladders stop at 50 and convert subsequent selections to permitted repeat training',()=>{
  for(const mode of ['standard','rival']){
    const f=harness(true,{standardCleared:49,rivalCleared:49,claims:{legacy:true}});
    assert.deepEqual(Array.from(f.encounter(mode==='rival')),mode==='rival'?[0,0,50,0]:[50,0,0,0]);
    assert.match(f.settle(mode,50),/campaign complete/);
    assert.equal(f.state.expansion[mode+'Cleared'],50);
    assert.deepEqual(Array.from(f.encounter(mode==='rival')),mode==='rival'?[0,0,0,50]:[0,50,0,0]);
    const before=structuredClone(f.state.expansion), count=f.writes.length;
    assert.match(f.settle(mode,51),/could not be saved/);
    assert.deepEqual(f.state.expansion,before);
    assert.equal(f.writes.length,count);
    assert.equal(f.state.expansion.claims.legacy,true);
  }
});
test('invalid and later replay stages are rejected, allowed replay options stay selectable',()=>{
  const f=harness();
  f.run('refreshReplayOptions(document.getElementById("ladderReplayStage"))');
  assert.deepEqual(f.input.options.filter(o=>!o.disabled).map(o=>Number(o.value)),[4,40,50]);
  assert.equal(f.input.value,'50');
  for(const stage of [4,40,50]){f.input.value=String(stage);assert.equal(f.run('selectedReplayStage()'),stage);}
  for(const stage of [51,100,400,-1,'invalid']){f.input.value=String(stage);assert.equal(f.run('selectedReplayStage()'),50);}
});
test('beta restricts region selection, medal grants, championship, and Tower without erasing veteran records',()=>{
  const f=harness(true,{standardCleared:150,rivalCleared:300,claims:{},towerBest:40},4,[0,1,2,3]);
  assert.equal(f.run('campaignRegionLimit'),1);
  for(const i of [1,2,3,4,-1]){
    f.run('selectRegion('+i+')');assert.equal(f.state.selectedRegion,null);
    assert.equal(f.run('saveBossMedal('+i+')'),false);
    f.run('saveRegionVictory('+i+')');
  }
  f.run('selectBattleMode("championship");selectBattleMode("tower")');
  assert.equal(f.state.championshipSelected,false);assert.equal(f.state.towerSelected,false);
  assert.equal(f.state.regionClears,4);assert.equal(f.state.bossMedals.size,4);
  assert.equal(f.state.expansion.towerBest,40);assert.equal(f.writes.length,0);
  const fresh=harness(true,undefined,0);
  fresh.run('selectRegion(0)');assert.equal(fresh.state.selectedRegion,0);
  assert.equal(fresh.run('saveBossMedal(0)'),true);
  fresh.run('saveRegionVictory(0);saveRegionVictory(1)');
  assert.equal(fresh.state.regionClears,1);assert.equal(fresh.state.bossMedals.size,1);
});
test('earned veteran milestones remain claimable once and new beta players cannot claim later rewards',()=>{
  const f=harness(true,{standardCleared:150,rivalCleared:150,claims:{}});
  for(const mode of ['Arena','Rival']){
    assert.equal(f.run('claim'+mode+'Milestone(150)'),true);
    assert.equal(f.run('claim'+mode+'Milestone(150)'),false);
  }
  assert.equal(f.state.expansion.standardCleared,150);
  assert.equal(f.state.expansion.rivalCleared,150);
  const fresh=harness(true,{standardCleared:50,rivalCleared:50,claims:{}});
  assert.equal(fresh.run('claimArenaMilestone(150)'),false);
  assert.equal(fresh.run('claimRivalMilestone(150)'),false);
  assert.equal(fresh.writes.length,0);
});
test('turning beta view off restores full campaign access using the unmodified saved values',()=>{
  const saved={standardCleared:150,rivalCleared:277,claims:{legacy:true},towerBest:37};
  const f=harness(true,saved,4,[0,1,2,3]);
  assert.equal(f.run('ladderDisplayCount(standardCleared())'),50);
  const full=harness(false,f.state.expansion,4,[0,1,2,3]);
  assert.equal(full.run('campaignLadderLimit'),400);
  assert.equal(full.run('campaignRegionLimit'),4);
  assert.deepEqual(Array.from(full.encounter(false)),[151,0,0,0]);
  assert.deepEqual(Array.from(full.encounter(true)),[0,0,278,0]);
  assert.equal(full.run('championshipUnlocked()'),true);
  assert.deepEqual(full.state.expansion,saved);
  assert.equal(full.writes.length,0);
});
test('fresh beta story has a complete three-chapter path and never offers later trials',()=>{
  const f=harness(true,undefined,0);f.state.championshipWins=0;
  assert.equal(f.run('storyProgress().current'),0);
  assert.equal(f.run('nextStoryTrial(0)'),null);
  f.state.missionState.lifetimeWins=1;
  assert.equal(f.run('nextStoryTrial(0)'),0);
  f.state.expansion.claims['STORY-TRIAL-0']=true;
  assert.equal(f.run('storyProgress().current'),1);
  f.state.discoveries=3;
  assert.equal(f.run('nextStoryTrial(1)'),1);
  f.state.expansion.claims['STORY-TRIAL-1']=true;
  assert.equal(f.run('storyProgress().current'),2);
  f.state.regionClears=1;f.state.bossMedals.add(0);
  assert.equal(f.run('nextStoryTrial(2)'),2);
  f.state.expansion.claims['STORY-TRIAL-2']=true;
  assert.equal(f.run('storyProgress().current'),3);
  assert.deepEqual(Array.from(f.run('storyProgress().done')),[true,true,true]);
  for(const n of [3,4,5])assert.equal(f.run('storyTrialUnlocked('+n+')'),false);
});
