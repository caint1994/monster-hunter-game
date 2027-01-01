import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../script.js',import.meta.url),'utf8');
function harness(betaScope=false){
 const state={regionWritable:true,bossMedalsWritable:true,championshipWritable:true,missionsWritable:true,collectionWritable:true,expansionWritable:true,regionClears:0,championshipWins:0,missionState:{lifetimeWins:0},discoveries:0,bossMedals:new Set(),claims:new Set(),regions:Array(4).fill({}),storyTrials:Array(6).fill({}),storyChapters:Array(7).fill({})};
 state.uniqueDiscoveryCount=()=>state.discoveries;state.barcodeClaimed=code=>state.claims.has(code);
 const ctx=vm.createContext(state);
 const limitsStart=source.indexOf("const campaignChapterLimit="),limitsEnd=source.indexOf("let selectedStoryTrial=null;",limitsStart);
 assert.ok(limitsStart>=0&&limitsEnd>limitsStart);
 vm.runInContext(`const PUBLIC_BETA_CONTENT_LIMITS=${betaScope};`+source.slice(limitsStart,limitsEnd),ctx);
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

function frontier(){
 const sourceStart=source.indexOf('function renderMythicalStory()'),sourceEnd=source.indexOf('function renderStory()',sourceStart);
 assert.ok(sourceStart>=0&&sourceEnd>sourceStart);
 const node=()=>({children:[],textContent:'',append(...items){this.children.push(...items)}});
 const s={expansion:{claims:{},expeditionHistory:{total:0}},collection:[],donatedMonsters:[],mythicalFamilies:['mythfire','mythwater','mythearth','mythelectric'].map(id=>({id,forms:[{name:id}]})),claimed:new Set(),floor:0,document:{createElement:node},storyDialogue:()=>node(),storyButton:(label,go)=>({textContent:label,go})};
 s.barcodeClaimed=code=>s.claimed.has(code);s.towerBest=()=>s.floor;
 vm.runInNewContext(source.slice(sourceStart,sourceEnd),s);
 s.rows=()=>s.renderMythicalStory().children.slice(1,5).map(row=>row.children[0].textContent);
 return s;
}
test('post-game objectives advance from relics to expeditions to guardians to tower',()=>{
 const s=frontier();const active=i=>assert.ok(s.rows()[i].startsWith('◆'));
 active(0);s.expansion.claims={a:{kind:'fragment'},b:{kind:'key'},c:{kind:'fragment'}};active(1);
 s.expansion.expeditionHistory.total=3;active(2);
 for(const f of s.mythicalFamilies)s.claimed.add('MYTHICAL-'+f.id);active(3);
 s.floor=24;active(3);s.floor=25;assert.ok(s.rows().every(x=>x.startsWith('✓')));
});
test('Upgrade Bundle relics can be crafted without completing scan discovery goals',()=>{
 const s=frontier();
 s.expansion.claims={a:{kind:'fragment'},b:{kind:'key'},'ST-order-1':{kind:'fragment'},'ST-order-21':{kind:'key'}};
 assert.ok(s.rows()[0].startsWith('◆'));
 s.expansion.claims.c={kind:'key'};
 assert.ok(s.rows()[1].startsWith('◆'));
});
test('duplicate mythical species do not count as different guardians',()=>{
 const s=frontier();s.collection=Array(4).fill({familyId:'mythfire',rarity:'Mythical'});assert.ok(!s.rows()[2].startsWith('✓'));
});
test('previously donated mythical guardians count towards lifetime completion',()=>{
 const s=frontier();s.donatedMonsters=s.mythicalFamilies.map(f=>({familyId:f.id,rarity:'Mythical'}));assert.ok(s.rows()[2].startsWith('✓'));
});
test('ordinary equipment and essence do not count as relic discoveries',()=>{
 const s=frontier();s.expansion.claims={a:{kind:'equipment'},b:{kind:'essence'},c:{kind:'secret'}};assert.ok(s.rows()[0].startsWith('◆'));
});

function bossPhase(regionIndex,storyTrial=null,hp=50){
 const start=source.indexOf('  let bossAnnouncement = "";',source.indexOf('function applyPlayerAttack('));
 const end=source.indexOf('  battleEffect("enemy", actualDamage',start);
 assert.ok(start>=0&&end>start);
 const activeRival={boss:true,bossTitle:"Test guardian",awakened:false};
 const currentBattle={regionIndex,storyTrial,enemyHP:hp,enemyMaxHP:100,enemySignal:10,playerSignal:20,enemyGuard:false};
 const ctx=vm.createContext({activeRival,currentBattle,MAX_SIGNAL:100,enemyBattleMonster:{classList:{add(){}}},bossVisual(){}});
 const run=()=>vm.runInContext('{'+source.slice(start,end)+'}',ctx);
 return {activeRival,currentBattle,run};
}
test('campaign boss awakening effects trigger exactly once at half HP',()=>{
 for(const [region,trial,expected] of [[0,null,[60,45,20,false]],[1,null,[50,60,20,false]],[2,null,[50,45,20,true]],[3,null,[50,45,5,false]],[null,5,[50,60,20,true]]]){
 const s=bossPhase(region,trial);const values=()=>{const b=s.currentBattle;return [b.enemyHP,b.enemySignal,b.playerSignal,b.enemyGuard]};
 s.run();assert.deepEqual(values(),expected);assert.equal(s.activeRival.hasAwakened,true);s.run();assert.deepEqual(values(),expected);
 }
});
test('boss awakening cannot trigger above half HP or after knockout',()=>{
 for(const hp of [51,0]){const s=bossPhase(0,null,hp);s.run();assert.equal(s.activeRival.awakened,false);assert.equal(s.currentBattle.enemyHP,hp);}
});

test('guardian recovery restores campaign allies but tower cannot revive fainted allies',()=>{
 const start=source.indexOf('function guardianRecovery('),end=source.indexOf('// Rival trainer rosters',start);
 assert.ok(start>=0&&end>start);
 const recover=vm.runInNewContext(source.slice(start,end)+';guardianRecovery');
 for(const [towerFloor,expected] of [[0,[65,85,100]],[25,[0,30,100]]]){
 const b={towerFloor,activeSquadIndex:1,squad:[0,20,95].map(hp=>({hp,maxHP:100}))};
 recover(b);assert.deepEqual(b.squad.map(m=>m.hp),expected);assert.equal(b.playerHP,expected[1]);
 }
});
test('boss phase signal effects respect maximum and minimum signal',()=>{
 const magma=bossPhase(1);magma.currentBattle.enemySignal=95;magma.run();assert.equal(magma.currentBattle.enemySignal,100);
 const storm=bossPhase(3);storm.currentBattle.playerSignal=4;storm.run();assert.equal(storm.currentBattle.playerSignal,0);
 const veyr=bossPhase(null,5);veyr.currentBattle.enemySignal=90;veyr.run();assert.equal(veyr.currentBattle.enemySignal,100);
});

test('boss signatures consume Signal and use campaign-specific power once',()=>{
 const start=source.indexOf('} else if (bossAwakened && currentBattle.enemySignal >= ELEMENTAL_COST');
 const end=source.indexOf('} else if (specialtyChoice)',start);
 assert.ok(start>=0&&end>start);
 const branch=source.slice(start+2,end+1).replace(/^else if /,'if ');
 for(const [regionIndex,storyTrial,power] of [[0,null,1.5],[1,null,1.6],[2,null,1.5],[3,null,1.5],[null,5,1.65]]){
 const bossMember={awakened:true,bossTitle:"Guardian",bossMove:"Signature"};
 const currentBattle={regionIndex,storyTrial,enemySignal:70};
 const ctx=vm.createContext({bossAwakened:true,currentBattle,ELEMENTAL_COST:35,playerIsDefending:false,bossMember,enemy:{},player:{},damage:0,specialMotion:false,action:"",getMoveDamage:(e,p,m,energy)=>{assert.equal(energy,true);return m;}});
 vm.runInContext(branch,ctx);
 assert.equal(ctx.damage,power);assert.equal(currentBattle.enemySignal,35);assert.equal(bossMember.awakened,false);assert.equal(ctx.specialMotion,true);assert.match(ctx.action,/Signature/);
 }
});

test('story portraits follow named speakers without revealing unknown transmissions',()=>{
 const start=source.indexOf('const storyPortraits ='),end=source.indexOf('// Optional story trials',start);
 const node=tag=>({tag,children:[],dataset:{},attrs:{},hidden:false,
  setAttribute(key,value){this.attrs[key]=value;},
  append(...items){this.children.push(...items);},
  replaceChildren(...items){this.children=items;},
  addEventListener(name,fn){this[name]=fn;}});
 const ctx=vm.createContext({document:{createElement:node},storyButton:(label,go)=>({...node('button'),textContent:label,go})});
 vm.runInContext(source.slice(start,end),ctx);
 const scene=vm.runInContext('storyDialogue([["Dr. Lyra","Welcome"],["Riven","Ready"],["Unknown transmission","A mystery"],["Director Veyr","Revealed"],["Keeper Marina","Coast"]],"Test")',ctx);
 const [title,layout,count,controls]=scene.children;
 const [portrait,copy]=layout.children,[speaker,line]=copy.children,[previous,next,skip]=controls.children;
 const verify=(name,theme,asset)=>{
  assert.equal(speaker.textContent,name);assert.equal(scene.dataset.speaker,theme);
  assert.equal(portrait.hidden,!asset);assert.equal(portrait.children[0]?.src,asset);
  if(asset)assert.ok(readFileSync(new URL('../'+asset,import.meta.url)).length>0);
 };
 verify('Dr. Lyra','lyra','assets/story/lyra.webp');
 assert.equal(line.attrs['aria-live'],'polite');assert.equal(previous.disabled,true);
 const old=portrait.children[0];
 next.go();verify('Riven','riven','assets/story/riven.webp');
 old.error();assert.equal(portrait.hidden,false);
 next.go();verify('Unknown transmission','neutral',undefined);
 next.go();verify('Director Veyr','veyr','assets/story/veyr.webp');
 portrait.children[0].error();assert.equal(portrait.hidden,true);assert.equal(speaker.textContent,'Director Veyr');
 previous.go();verify('Unknown transmission','neutral',undefined);
 next.go();verify('Director Veyr','veyr','assets/story/veyr.webp');
 next.go();verify('Keeper Marina','marina','assets/story/marina.webp');
 next.go();verify('Transmission complete','neutral',undefined);
 assert.equal(next.hidden,true);assert.equal(skip.textContent,'Replay dialogue');
 skip.go();verify('Dr. Lyra','lyra','assets/story/lyra.webp');
 skip.go();verify('Transmission complete','neutral',undefined);
 assert.equal(count.textContent,'5/5');
});

test('all five campaign leaders have their own artwork and battle introductions and victory dialogue',()=>{
 const start=source.indexOf('const storyPortraits ='),end=source.indexOf('// Optional story trials',start);
 const node=tag=>({tag,children:[],dataset:{},attrs:{},hidden:false,setAttribute(k,v){this.attrs[k]=v;},append(...items){this.children.push(...items);},replaceChildren(...items){this.children=items;},addEventListener(n,fn){this[n]=fn;}});
 const names=['Keeper Marina','Warden Cinder','Guardian Terra','Master Volt','Champion Astra'];
 const themes=['marina','cinder','terra','volt','astra'];
 const ctx=vm.createContext({regions:names.slice(0,4).map(trainer=>({trainer})),document:{createElement:node},storyButton:(label,go)=>({...node('button'),textContent:label,go})});
 vm.runInContext(source.slice(start,end),ctx);
 const host=node('div');
 for(let i=0;i<names.length;i++){
  ctx.host=host;ctx.region=i===4?null:i;ctx.champion=i===4;
  vm.runInContext('renderStoryBattlePortrait(host,region,champion)',ctx);
  assert.equal(host.hidden,false);
  const intro=host.children[0],layout=intro.children[1],copy=layout.children[1],image=layout.children[0].children[0];
  assert.equal(copy.children[0].textContent,names[i]);assert.equal(intro.dataset.speaker,themes[i]);
  assert.equal(image.src,'assets/story/'+themes[i]+'.webp');
  const bytes=readFileSync(new URL('../'+image.src,import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');
  vm.runInContext('renderStoryBattlePortrait(host,region,champion)',ctx);assert.equal(host.children[0],intro);
  vm.runInContext('renderStoryBattlePortrait(host,region,champion,true)',ctx);
  assert.equal(host.children[0].children[0].textContent,"Opponent's response");
  assert.notEqual(host.children[0].children[1].children[1].children[1].textContent,copy.children[1].textContent);
 }
 vm.runInContext('renderStoryBattlePortrait(host,null,false)',ctx);assert.equal(host.hidden,true);assert.equal(host.children.length,0);
 for(const id of [-1,4,1.5,'0',undefined]){ctx.region=id;assert.equal(vm.runInContext('storyBattleCharacter(region,false)',ctx),null);}
});

test('beta story ends after chapter three while veteran progress and claims are preserved',()=>{
 const s=harness(true);s.regionClears=4;s.championshipWins=1;
 for(let i=0;i<4;i++)s.bossMedals.add(i);
 for(let i=0;i<6;i++)s.claims.add('STORY-TRIAL-'+i);
 assert.equal(s.storyProgress().current,3);assert.equal(s.storyProgress().done.length,3);
 for(const i of [3,4,5])assert.equal(s.storyTrialUnlocked(i),false);
 assert.equal(s.regionClears,4);assert.equal(s.championshipWins,1);assert.equal(s.bossMedals.size,4);assert.equal(s.claims.size,6);
});

// Exercise the same authored lineup, species stats and EXP ledger as the
// playable map. This is an XP projection assuming victories, not a win rate.
function mapProgression(){
  const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
  const context=vm.createContext({PUBLIC_BETA_CONTENT_LIMITS:false,
    getFamily:m=>({forms:[{name:m.name}]}),speciesIndex:()=>0,updateMonsterForm(){}});
  vm.runInContext([
    source.match(/const rivalTrainerNames\s*=\s*\[[^\]]*\];/)[0],
    source.match(/const rarityXP = \{[^}]*\};/)[0],
    part('function getXPRequired(','function updateMonsterForm('),
    part('function applyMonsterXP(','function progressionMonster('),
    part('function storyOpponentPlan(','function practicePartner('),
    part('function battleExperience(','function battleCoinReward('),
    'globalThis.species=speciesBaseStats'
  ].join('\n'),context);
  return context;
}
const targets=[1,5,10,15,20,25,30,36,43,50,56,62,69,76,83,90];
const bosses=[null,null,'duel:sovereign','duel:tyrant','duel:oak','duel:raptor','duel:titan','duel:tempest',
  'duel:archon','duel:scorpionyx','dusk','star','deep','kiln','origin','finale'];
test('every road climbs towards the next guardian and all wild pools are valid',()=>{
  const {storyOpponentPlan:plan,species}=mapProgression();
  assert.equal(plan('riven').level,1);
  let rivals=0;
  for(const [i,target] of targets.entries()){
    if(i>=2)assert.equal(plan(bosses[i]).level,target);
    const wild=plan('train:'+i);
    assert.equal(wild.rareChance,.1);
    assert.ok(wild.rareLevel>wild.level&&wild.level<=target);
    for(const name of wild.pool)assert.ok(Object.hasOwn(species,name),name);
    if(i===0)continue;
    let previous=targets[i-1];
    const n=2+Math.round(8*(i-1)/14);
    for(let j=0;j<n;j++){
      const id='route:'+(i-1)+(j?':'+j:'');
      const rival=plan(id);
      assert.equal(rival.district,i);
      assert.ok(rival.level>=previous&&rival.level<=target,id);
      assert.equal(plan('train:'+i,j).level,Math.max(1,rival.level-1));
      previous=rival.level;rivals++;
    }
  }
  assert.equal(rivals,90);
  assert.equal(plan('train:16'),null);
});
test('early story EXP offsets 85% of the rarity surcharge through Oaklord only',()=>{
  const {storyOpponentPlan:plan,earlyStoryBattleXP:reward}=mapProgression();
  for(const [rarity,expected] of Object.entries({Common:100,Uncommon:122,Rare:143,Epic:164,Legendary:185,Mythical:100})){
    for(const id of ['escape:0','route:0','wild:Emberfang','duel:oak']){
      assert.equal(reward(plan(id),{rarity,level:1},100),expected,id+' / '+rarity);
    }
  }
  const legendary={level:11,rarity:'Legendary'};
  assert.equal(reward(plan('duel:oak'),legendary,100),143);
  for(const encounter of [null,{},plan('riven'),plan('train:4'),plan('route:4'),plan('duel:raptor'),plan('finale')]){
    assert.equal(reward(encounter,legendary,100),100,encounter?.id);
  }
});
test('training raises a Common starter from below the final boss to parity and beyond',()=>{
  const {storyOpponentPlan:plan,applyMonsterXP,recordSquadBattleXP}=mapProgression();
  function project(extra){
    const m={level:1,xp:50,rarity:'Common',attack:18,defence:17};
    let battles=0,wilds=0;
    function win(id){
      const a=plan(id);
      if(a.training){
        a.rare=++wilds%10===0;
        if(a.rare)a.level=a.rareLevel;
        a.names=[a.pool[a.rare?3:wilds%3]];
      }else battles++;
      const b={regionIndex:null,arenaEncounter:a,rivalSquad:!!a.trainer,xpLedger:new Map()};
      for(const name of a.names){
        const mythical=['Oaklord','Krakenor','Thundoraptor','Lavathan'].includes(name);
        b.enemy={name,level:a.level,barcode:'BATTLE OPPONENT',rarity:mythical?'Mythical':a.rare?'Rare':'Common'};
        recordSquadBattleXP(b,m,!!a.boss);
      }
      applyMonsterXP(m,b.xpLedger.get(m));
    }
    win('riven');win('escape:0');
    const incidents=[null,'pier:voltrix','steps:coralith','cut:blazetail','fern:briarhorn','copper:ferravex','aurora:mask'];
    for(let d=1;d<16;d++){
      for(let n=0;n<2+Math.round(8*(d-1)/14);n++){
        if(n===[null,1,2,2,3,3,4][d])win(incidents[d]);
        win('route:'+(d-1)+(n?':'+n:''));
      }
      for(let n=0;n<extra;n++)win('train:'+d);
      if(d===2){win('duel:rivenReef');win('duel:nella')}
      if(d>1&&d<15)win(bosses[d]);
      win('escape:'+d);
    }
    assert.equal(battles,128);
    return m.level;
  }
  const levels=[0,2,3,5].map(project);
  console.log('Common before Krakenor at 0/2/3/5 extra wins per route:',levels);
  assert.ok(levels[0]>=78&&levels[0]<=83);
  assert.ok(levels[1]>levels[0]&&levels[1]<90);
  assert.ok(levels[2]>=88&&levels[2]<=92);
  assert.ok(levels[3]>=93&&levels[3]<=97);
});

// Keep the two story editions and the shared guest action in the campaign CI run.
import './lyra-story.test.mjs';
import './tideclaw-guest.test.cjs';
