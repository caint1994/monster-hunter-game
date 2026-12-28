const {chromium,devices}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
const executable=process.env.CHROMIUM_PATH||'/tmp/chromium';
const browser=await chromium.launch({executablePath:executable,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({...devices['iPhone 13']});
const page=await context.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><style>.stage{position:relative;width:370px;height:380px;display:flex;justify-content:space-between}.battle-artwork{width:165px;height:160px}canvas{position:absolute;left:0;width:100%;pointer-events:none}</style><div class="stage"><canvas id="battleConditionFX" hidden></canvas><div id="playerBattleMonster"><div class="battle-artwork"></div></div><div id="enemyBattleMonster"><div class="battle-artwork"></div></div></div>');
await page.evaluate(()=>{
 let t=0,id=0,callbacks=new Map();
 Object.defineProperty(performance,'now',{value:()=>t});
 window.requestAnimationFrame=f=>{callbacks.set(++id,f);return id};window.cancelAnimationFrame=id=>callbacks.delete(id);
 window.step=ms=>{t+=ms;const f=[...callbacks.values()];callbacks.clear();f.forEach(cb=>cb(t));};
 window.pending=()=>callbacks.size;
 window.pixels=()=>{const c=document.querySelector('canvas'),a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let left=0,right=0;for(let i=3;i<a.length;i+=4)if(a[i]>10){if((i>>2)%c.width<c.width/2)left++;else right++;}return {left,right,hidden:c.hidden,frames:pending()};};
 window.media={matches:false,addEventListener(){}};
 window.matchMedia=()=>media;
 window.battle={};window.p={};window.e={};
 window.sync=(own,other,alive=true)=>ScanbornBattleFX.sync(battle,[{identity:p,kind:own,alive:true},{identity:e,kind:other,alive}]);
});
await page.addScriptTag({path:'battle-effects.js'});
const status=['burn','poison','paralysis','freeze','rooted','blindness','confusion','sleep','bleeding','armour break','disruption','signal jam'];
// Applying a condition cues it once, on the correct side. Restoring a snapshot,
// repainting it, and switching in a monster with an existing condition stay quiet.
const sounds=await page.evaluate(keys=>{
 const heard=[];window.ScanbornBattleAudio={play:e=>heard.push(e),stop(){}};
 for(const key of keys){
  ScanbornBattleFX.reset();sync(key,null);sync(key,key);sync(key,key);e={};sync(key,key);
 }
 ScanbornBattleFX.reset();delete window.ScanbornBattleAudio;
 return heard.filter(e=>e.kind==='status');
},status);
assert.deepEqual(sounds.map(e=>e.key),status.map(k=>({'armour break':'armour','signal jam':'jam'})[k]||k));
assert.ok(sounds.every(e=>e.side==='enemy'&&e.delay===360));
for(const key of status){
 const r=await page.evaluate(key=>{ScanbornBattleFX.reset();sync(null,key);step(900);step(500);let a=pixels();step(1500);let b=pixels();sync(null,null);step(450);return {a,b,cleared:pixels()};},key);
 assert.ok(r.a.right>20&&r.b.right>20,key+' persistent pixels');assert.equal(r.a.left,0,key+' correct side');assert.equal(r.b.left,0);assert.equal(r.cleared.hidden,true,key+' expiry');assert.equal(r.cleared.frames,0);
}
for(const key of ['drain','up','down','switch','miss','cleanse','intro','level','boss']){
 const r=await page.evaluate(key=>{ScanbornBattleFX.reset();sync(null,null);step(1000);ScanbornBattleFX.event('player',key);step(250);let p=pixels();step(2000);return {p,done:pixels()};},key);
 assert.ok(r.p.left+r.p.right>15,key+' transient pixels');assert.equal(r.done.hidden,true);assert.equal(r.done.frames,0);
}
const swap=await page.evaluate(()=>{ScanbornBattleFX.reset();sync('burn','poison');step(1000);const both=pixels();e={};sync('burn',null);step(900);const switched=pixels();sync('burn','freeze',false);step(500);const ko=pixels();ScanbornBattleFX.finish();return {both,switched,ko,finished:pixels()};});
assert.ok(swap.both.left>20&&swap.both.right>20);assert.ok(swap.switched.left>20&&swap.switched.right===0);assert.equal(swap.ko.right,0);assert.equal(swap.finished.hidden,true);
const reduced=await page.evaluate(()=>{media.matches=true;sync('sleep',null);step(100);let p=pixels();ScanbornBattleFX.reset();return p;});
assert.ok(reduced.left>20);assert.equal(reduced.frames,0);
// Verify movement on both sides. Advancing time while the in-game preference
// is enabled should keep the effect visible without polling or animating it.
for(const kind of status){
 const state=await page.evaluate(async kind=>{
  media.matches=false;ScanbornBattleFX.reset();sync(kind,kind);step(1000);
  const image=()=>document.getElementById('battleConditionFX').toDataURL();
  const start=image();step(270);const moved=start!==image();
  document.documentElement.classList.add('scanborn-reduced-motion');
  await Promise.resolve();step(80);
  const still=pixels(),snapshot=image();step(500);const steady=snapshot===image();
  document.documentElement.classList.remove('scanborn-reduced-motion');
  await Promise.resolve();step(80);
  const resumed=pixels(),changed=snapshot!==image();ScanbornBattleFX.reset();
  return {moved,still,steady,resumed,changed};
 },kind);
 assert.ok(state.moved,kind+' moves');
 assert.ok(state.still.left>20&&state.still.right>20,kind+' static indicator on both sides');
 assert.equal(state.still.frames,0,kind+' no animation loop in reduced motion');
 assert.ok(state.steady,kind+' remains still');
 assert.ok(state.resumed.frames===1&&state.changed,kind+' resumes immediately');
}
const systemOverride=await page.evaluate(async()=>{
 media.matches=true;
 document.documentElement.classList.add('scanborn-reduced-motion');
 await Promise.resolve();sync('poison','freeze');step(1000);
 document.documentElement.classList.remove('scanborn-reduced-motion');
 await Promise.resolve();step(500);const snapshot=pixels();ScanbornBattleFX.reset();return snapshot;
});
assert.ok(systemOverride.left>20&&systemOverride.right>20);
assert.equal(systemOverride.frames,0,'system reduced motion takes precedence');
assert.deepEqual(errors,[]);
console.log('PASS: 12 persistent conditions, 9 transient effects, both sides, switching, KO, cleanup, reduced motion, no page errors (iPhone 13 viewport).');
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
