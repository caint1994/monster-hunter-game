const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const executable=process.env.CHROMIUM_PATH||'/tmp/chromium';
const browser=await chromium.launch({executablePath:executable,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({...devices['iPhone 13']});
const page=await context.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>.stage{position:relative;width:370px;height:380px;display:flex;justify-content:space-between}.battle-artwork{width:165px;height:160px}canvas{position:absolute;left:0;width:100%;pointer-events:none}</style><div class="stage"><canvas id="battleWeatherFX" hidden></canvas><canvas id="battleConditionFX" hidden></canvas><div id="playerBattleMonster"><div class="battle-artwork"></div></div><div id="enemyBattleMonster"><div class="battle-artwork"></div></div></div>');
await page.evaluate(()=>{
 let t=0,id=0,callbacks=new Map();
 Object.defineProperty(performance,'now',{value:()=>t});
 window.requestAnimationFrame=f=>{callbacks.set(++id,f);return id};window.cancelAnimationFrame=id=>callbacks.delete(id);
 window.step=ms=>{t+=ms;const f=[...callbacks.values()];callbacks.clear();f.forEach(cb=>cb(t));};
 window.pending=()=>callbacks.size;
 window.pixels=()=>{const c=document.getElementById('battleConditionFX'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let left=0,right=0;for(let i=3;i<a.length;i+=4)if(a[i]>10){if((i>>2)%c.width<c.width/2)left++;else right++;}return {left,right,hidden:c.hidden,frames:pending()};};
 window.media={matches:false,addEventListener(){}};
 window.matchMedia=()=>media;
 window.battle={};window.p={};window.e={};
 window.sync=(own,other,alive=true)=>ScanbornBattleFX.sync(battle,[{identity:p,kind:own,alive:true},{identity:e,kind:other,alive}]);window.field=(state)=>ScanbornBattleFX.fieldSync(battle,state);
});
await page.addScriptTag({path:'battle-effects.js'});
const hazards=['shards','mist','gravity','mine'];
for(const key of hazards)for(const side of ['player','enemy']){
 const r=await page.evaluate(({key,side})=>{ScanbornBattleFX.reset();sync(null,null);field({hazards:{[side]:key}});step(1000);let a=pixels();step(3000);let b=pixels();
  // Switching is synchronous in game: trigger occurs before artwork/identity refresh.
  ScanbornBattleFX.event(side,'hazard-trigger',key);if(side==='player')p={};else e={};sync(null,null);field({hazards:{}});step(300);let trigger=pixels();step(1400);return {a,b,trigger,done:pixels()};},{key,side});
 let own=side==='player'?'left':'right',other=side==='player'?'right':'left';
 assert.ok(r.a[own]>20&&r.b[own]>20,key+' persistent '+side);assert.equal(r.b[other],0,key+' correct side');assert.ok(r.trigger[own]>20,key+' switch trigger');assert.equal(r.done.hidden,true,key+' consumed');assert.equal(r.done.frames,0);
}
const cleared=await page.evaluate(()=>{ScanbornBattleFX.reset();sync(null,null);field({hazards:{player:'mine',enemy:'gravity'}});step(1000);let a=pixels();ScanbornBattleFX.event('player','hazard-clear','mine');field({hazards:{enemy:'gravity'}});step(250);let b=pixels();step(1000);let c=pixels();ScanbornBattleFX.reset();return {a,b,c,reset:pixels()};});
assert.ok(cleared.a.left>20&&cleared.a.right>20);assert.ok(cleared.b.left>20&&cleared.b.right>20);assert.equal(cleared.c.left,0);assert.ok(cleared.c.right>20);assert.equal(cleared.reset.hidden,true);
for(const [key,event] of [['amplify','amplify-hit'],['firewall','firewall-block']]){
 const r=await page.evaluate(({key,event})=>{ScanbornBattleFX.reset();sync(null,null);field({[key]:true});step(1000);let a=pixels();step(5000);let b=pixels();p={};sync(null,null);field({[key]:true});step(1000);let switched=pixels();ScanbornBattleFX.event('player',event);field({});step(350);let triggered=pixels();step(1100);return {a,b,switched,triggered,done:pixels()};},{key,event});
 assert.ok(r.a.left>20&&r.b.left>20&&r.switched.left>20,key+' persists until used');assert.equal(r.b.right,0);assert.ok(r.triggered.left+r.triggered.right>20);assert.equal(r.done.hidden,true);
}
for(const [key,side,extra] of [['surge-charge','player','electric'],['surge-charge','player','water'],['reconstruct','player'],['reboot','player'],['disrupt-pulse','enemy']]){
 const r=await page.evaluate(({key,side,extra})=>{ScanbornBattleFX.reset();sync(null,null);step(1000);ScanbornBattleFX.event(side,key,extra);step(300);let a=pixels();step(2000);return {a,done:pixels()};},{key,side,extra});
 assert.ok(r.a[side==='player'?'left':'right']>20,key);assert.equal(r.done.hidden,true);
}
const disrupt=await page.evaluate(()=>{ScanbornBattleFX.reset();sync(null,null);field({disrupt:{enemy:true}});step(1000);const a=pixels();e={};sync(null,null);field({disrupt:{enemy:false}});step(1000);let b=pixels();field({disrupt:{enemy:true}});step(4000);let c=pixels();field({});step(1000);let d=pixels();return {a,b,c,d};});
assert.ok(disrupt.a.right>20);assert.equal(disrupt.b.hidden,true);assert.ok(disrupt.c.right>20);assert.equal(disrupt.d.hidden,true);
const shared=await page.evaluate(()=>{ScanbornBattleFX.reset();sync('burn','poison');field({hazards:{enemy:'shards'},firewall:true});step(1000);let a=pixels();ScanbornBattleFX.finish();let b=pixels();return {a,b};});
assert.ok(shared.a.left>20&&shared.a.right>20);assert.equal(shared.b.hidden,true);
const reduced=await page.evaluate(()=>{media.matches=true;sync(null,null);field({hazards:{player:'mist'},firewall:true});step(100);let a=pixels();ScanbornBattleFX.reset();return a;});assert.ok(reduced.left>20);assert.equal(reduced.frames,0);
assert.deepEqual(errors,[]);
console.log('PASS: all four hazards on both sides, persistent placement, entry triggers, clearing, all six Overload effects, consumption, switch/expiry, existing conditions coexist, reduced motion; iPhone 13 viewport.');
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
