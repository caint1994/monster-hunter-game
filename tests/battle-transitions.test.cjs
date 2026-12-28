const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{
const root=path.join(__dirname,'..'),browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage']});
try{
const page=await browser.newPage({...devices['iPhone 13']});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>.battle-stage-3d{width:374px;height:210px;display:flex;justify-content:space-between}.creature-artwork,img{width:140px;height:130px}</style><div id="battleArena"><div class="battle-stage-3d"><div id="playerBattleMonster" data-element="water"><div class="creature-artwork"><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></div></div><div id="enemyBattleMonster" data-element="electric"><div class="creature-artwork"><img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"></div></div></div></div><div id="battleAnnouncement" role="status"></div><div id="battleTurnStatus">Your turn</div><div><div id="playerSignalBar"></div></div><div id="playerSignalText"></div><div><div id="enemySignalBar"></div></div><div id="enemySignalText"></div><div id="battleResult"><div id="battleResultArtwork"></div><div id="battleResultOverview"><p>actual reward</p></div></div><div id="portrait"></div><p id="line">Actual dialogue</p>');
await page.addStyleTag({path:path.join(root,'battle-transitions.css')});await page.addScriptTag({path:path.join(root,'battle-transitions.js')});
const result=await page.evaluate(()=>{
const api=ScanbornTransitions,b={player:{name:'Reefrazor'},enemy:{name:'Thundoraptor'},playerSignal:20,enemySignal:0,turn:1},banner=()=>document.querySelector('.scanborn-transition-banner'),info=()=>document.getElementById('battleAnnouncement').textContent;
// Messages stay in the reserved status line, with no overlay above a fighter.
const cues=[];window.ScanbornBattleAudio={play:event=>cues.push(event)};
api.begin(b);const intro=info(),clearArt=!banner();
api.defeat('player',b.player.name);const knockedOut=info();
let t=api.capture(b,'player',false);b.player={name:'Aquavelle'};api.switched(b,'player',t);const voluntary=info();
t=api.capture(b,'enemy',true);b.enemy={name:'Lavathan'};b.rivalSquad=[{boss:true,bossTitle:'Flame Guardian'}];b.activeRivalIndex=0;api.switched(b,'enemy',t);const boss=info();
t=api.capture(b,'player',true);api.switched(b,'player',t);const forced=info();
b.playerSignal=100;api.sync(b,100,'player');const full=info();api.turn(b,'enemy');const turn=document.querySelector('#battleTurnStatus').dataset.transitionTurn;
api.result(b,true,0);const victory=document.querySelector('#battleResult').dataset.transitionResult,clean=!banner()&&!document.querySelector('.scanborn-transition-ghost');
api.reset();api.begin({...b,autoEnabled:true});const auto=!banner()&&info()==='Ready to battle';
api.reset();api.begin(b);api.result(b,false,0);const defeat=document.querySelector('#battleResult').dataset.transitionResult;
const line=document.querySelector('#line');api.dialogue(null,document.querySelector('#portrait'),line);return {intro,clearArt,cues,knockedOut,voluntary,boss,forced,full,turn,victory,clean,auto,defeat,dialogue:line.textContent};
});
assert.match(result.intro,/STANDARD ARENA/);assert.ok(result.clearArt);
assert.equal(result.knockedOut,'Reefrazor was defeated!');
assert.deepEqual(result.cues,[{kind:'ko',side:'player',delay:620}]);
assert.match(result.voluntary,/Aquavelle/);assert.match(result.boss,/Flame Guardian/);assert.match(result.forced,/FORCED REPLACEMENT/);assert.match(result.full,/SIGNAL FULL/);assert.equal(result.turn,'enemy');assert.equal(result.victory,'victory');assert.equal(result.defeat,'defeat');assert.ok(result.clean&&result.auto);assert.equal(result.dialogue,'Actual dialogue');
await page.emulateMedia({reducedMotion:'reduce'});await page.evaluate(()=>{ScanbornTransitions.reset();ScanbornTransitions.begin({player:{name:'a'},enemy:{name:'b'}})});assert.equal(await page.locator('.scanborn-transition-banner').count(),0);assert.equal(await page.locator('#battleAnnouncement').textContent(),'Ready to battle');
assert.deepEqual(errors,[]);
const s=fs.readFileSync(path.join(root,'script.js'),'utf8');for(const key of ['begin','capture','switched','sync','turn','result','dialogue','reset'])assert.ok(s.includes('ScanbornTransitions?.'+key+'('));
console.log('PASS battle intro, switching, forced replacement, boss, signal, turn, result, dialogue, auto, reduced motion and cleanup; iPhone viewport');
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
