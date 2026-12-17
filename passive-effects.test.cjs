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

const keys=['fang','shell','tide','clear','hunt','fleet','charge','surge','steady','veil','blaze','phoenix','pulse','sturdy','cold','fortress','chill'];
for(const key of keys)for(const side of ['player','enemy']){
 const r=await page.evaluate(({key,side})=>{ScanbornBattleFX.reset();sync(null,null);step(1000);
 ScanbornBattleFX.event(side,'passive-'+key);step(300);let a=pixels();
 step(300);let b=pixels();step(1800);return {a,b,done:pixels()};},{key,side});
 const own=side==='player'?'left':'right';
 assert.ok(r.a[own]>20&&r.b[own]>20,key+' animated '+side);assert.equal(r.done.hidden,true);assert.equal(r.done.frames,0);
}
const finished=await page.evaluate(()=>{ScanbornBattleFX.reset();sync(null,null);step(1000);ScanbornBattleFX.event('player','passive-hunt');ScanbornBattleFX.finish();step(300);const a=pixels();step(1600);return {a,b:pixels()};});assert.ok(finished.a.left>20);assert.ok(finished.b.hidden);
const switchTest=await page.evaluate(()=>{ScanbornBattleFX.reset();sync(null,null);step(1000);ScanbornBattleFX.event('enemy','passive-shell');e={};sync(null,null);step(1000);return pixels()});assert.equal(switchTest.hidden,true);
const reduced=await page.evaluate(()=>{media.matches=true;ScanbornBattleFX.reset();sync(null,null);step(1000);ScanbornBattleFX.event('player','passive-phoenix');step(200);let a=pixels();ScanbornBattleFX.reset();return a;});assert.ok(reduced.left>20);assert.equal(reduced.frames,0);
assert.deepEqual(errors,[]);
await browser.close();console.log('PASS: all 17 effects both sides, expiry, final knockout, switch cleanup, reduced motion, no browser errors on iPhone viewport.');
})().catch(e=>{console.error(e);process.exit(1)});
