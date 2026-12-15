import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../script.js',import.meta.url),'utf8');
function harness(){
 const state={regionWritable:true,bossMedalsWritable:true,championshipWritable:true,missionsWritable:true,collectionWritable:true,expansionWritable:true,regionClears:0,championshipWins:0,missionState:{lifetimeWins:0},discoveries:0,bossMedals:new Set(),claims:new Set(),regions:Array(4).fill({}),storyTrials:Array(6).fill({}),storyChapters:Array(7).fill({})};
 state.uniqueDiscoveryCount=()=>state.discoveries;state.barcodeClaimed=code=>state.claims.has(code);
 const ctx=vm.createContext(state);
 for(const [a,b] of [['function storyTrialCode','function selectStoryTrial'],['function storyProgress','function storyButton'],['function nextStoryTrial','function storyAction']]){
 const start=source.indexOf(a),end=source.indexOf(b,start);assert.ok(start>=0&&end>start);vm.runInContext(source.slice(start,end),ctx);
 }
 return state;
}
test('fresh player progresses through all seven main chapters in order',()=>{
 const s=harness();const at=n=>assert.equal(s.storyProgress().current,n);const claim=i=>s.claims.add('STORY-TRIAL-'+i);
 at(0);assert.equal(s.nextStoryTrial(0),null);s.missionState.lifetimeWins=1;assert.equal(s.nextStoryTrial(0),0);claim(0);at(1);
 s.discoveries=2;assert.equal(s.nextStoryTrial(1),null);s.discoveries=3;assert.equal(s.nextStoryTrial(1),1);claim(1);at(2);
 for(let i=0;i<4;i++){s.regionClears=i+1;s.bossMedals.add(i);const trial=[2,3,null,4][i];if(trial!==null){at(i+2);assert.equal(s.nextStoryTrial(i+2),trial);claim(trial);}at(i+3);}
 s.championshipWins=1;at(6);assert.equal(s.nextStoryTrial(6),5);claim(5);at(7);
});
test('veteran saves unlock early encounters without old discovery or win records',()=>{const s=harness();s.regionClears=4;s.championshipWins=1;assert.equal(s.nextStoryTrial(0),0);assert.equal(s.nextStoryTrial(1),1);});
test('claimed trial is not offered again',()=>{const s=harness();s.missionState.lifetimeWins=1;s.claims.add('STORY-TRIAL-0');assert.equal(s.nextStoryTrial(0),null);});
test('unavailable save state blocks story progression and trial unlocks',()=>{const s=harness();s.expansionWritable=false;s.missionState.lifetimeWins=1;assert.equal(s.storyProgress().available,false);assert.equal(s.storyTrialUnlocked(0),false);});
test('region clear without medal does not complete chapter',()=>{const s=harness();s.regionClears=1;for(const i of [0,1,2])s.claims.add('STORY-TRIAL-'+i);assert.equal(s.storyProgress().current,2);});
test('invalid trial identifiers never unlock',()=>{const s=harness();s.regionClears=4;s.championshipWins=1;for(const i of [-1,6,0.5,'0',null])assert.equal(s.storyTrialUnlocked(i),false);});
