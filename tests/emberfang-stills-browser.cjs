const {createRequire}=require('node:module'),{join,extname}=require('node:path'),fs=require('node:fs'),http=require('node:http'),assert=require('node:assert/strict');
const pinned=createRequire(join(__dirname,'gifting/package.json'));
const {chromium}=pinned('playwright'),chrome=pinned('@sparticuz/chromium').default;
const root=join(__dirname,'..');
const img='artwork/roster-v2/Emberfang.webp';
const fighter=(side)=>`<div class="arena-${side} battle-monster" id="${side}BattleMonster" data-element="fire"><div class="creature-artwork battle-artwork" data-battle-side="${side}" data-pose="left" style="display:flex;align-items:center;justify-content:center;width:100%"><img src="${img}" alt="Emberfang" style="width:100%;max-width:260px;height:auto;object-fit:contain;animation:none"></div><p>Emberfang</p></div>`;
const html=`<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="battle-focus.css"><body><div id="battleArena" style="display:block"><div class="battle-stage-3d">${fighter('player')}${fighter('enemy')}</div></div><div id="playerBattleFeedback"></div><div id="enemyBattleFeedback"></div><div><div id="playerHealthBar"></div><div id="enemyHealthBar"></div></div><script src="normal-surges.js"></script><script src="normal-arcana.js"></script><script src="normal-move-effects.js"></script><script src="battle-moves.js"></script><script src="reactions.js"></script><script src="signatures.js"></script><script src="battle-stills.js"></script><script src="emberfang.js"></script>`;
(async()=>{
 const server=http.createServer((req,res)=>{const p=req.url.split('?')[0];if(p==='/'){res.setHeader('Content-Type','text/html');return res.end(html);}
 if(!/^\/(?:style\.css|battle-focus\.css|normal-(?:move-effects|surges|arcana)\.js|battle-stills\.js|battle-moves\.js|reactions\.js|signatures\.js|emberfang\.js|artwork\/roster-v2\/Emberfang\.webp|assets\/emberfang\/(?:poses|bite)\.webp)$/.test(p)){res.statusCode=404;return res.end();}
 try{res.setHeader('Content-Type',({'.css':'text/css','.js':'text/javascript','.webp':'image/webp'})[extname(p)]);res.end(fs.readFileSync(join(root,p)));}catch{res.statusCode=404;res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({headless:true,executablePath:await chrome.executablePath(),args:chrome.args});
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(/Battle pose fallback|Move effect fallback/.test(m.text()))errors.push(m.text());});
 await page.clock.install({time:new Date('2026-12-22T00:00:00Z')});
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.waitForFunction(()=>document.querySelectorAll('[data-emberfang-stills] span[data-pose]').length===2);
 const get=side=>page.locator('#'+side+'BattleMonster span[data-pose]');
 assert.match(await get('player').evaluate(el=>el.style.transform),/scaleX\(-1\)/);
 assert.match(await get('enemy').evaluate(el=>el.style.transform),/scaleX\(1\)/);
 await page.clock.pauseAt(new Date('2026-12-22T00:01:00Z'));
 const initial=await page.locator('.battle-stage-3d').boundingBox();
 // Exercise the real canvas hook, separately from the held pose strip.
 await page.evaluate(()=>{
  const original=ScanbornNormalFX.overlay;
  window.played=new Set();
  window.ScanbornNormalFX={...ScanbornNormalFX,overlay(...args){
   const draw=original(...args);
   return draw&&((...a)=>{const ok=draw(...a);if(ok)played.add(args[3]);return ok;});
  }};
 });
 await page.evaluate(()=>scanbornMoves.play(enemyBattleMonster,playerBattleMonster,'Ember Bite','fire'));
 await page.clock.runFor(416);
 assert.equal(await get('player').getAttribute('data-pose'),'bite-closed');
 await page.evaluate(()=>scanbornMoves.play(playerBattleMonster,playerBattleMonster,'Guard','fire'));
 await page.clock.runFor(560);
 assert.equal(await get('player').getAttribute('data-pose'),'guard-4');
 await page.clock.resume();
 await page.evaluate(()=>scanbornReactions.finish(document.querySelector('#enemyBattleMonster .battle-artwork'),document.querySelector('#playerBattleMonster .battle-artwork')));
 await page.waitForFunction(()=>document.querySelector('#playerBattleMonster span[data-pose]')?.dataset.pose==='defeat-rest');
 await page.waitForFunction(()=>document.querySelector('#enemyBattleMonster span[data-pose]')?.dataset.pose==='victory-settle');
 assert.deepEqual(await page.locator('.battle-stage-3d').boundingBox(),initial);
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('#playerBattleMonster .battle-artwork img')).visibility==='visible'&&getComputedStyle(document.querySelector('#playerBattleMonster .emberfang-still-layer')).display==='none');
 await page.emulateMedia({reducedMotion:'no-preference'});await page.waitForFunction(()=>getComputedStyle(document.querySelector('#playerBattleMonster .battle-artwork img')).visibility==='hidden');
 await page.evaluate(()=>{for(const host of [playerBattleMonster,enemyBattleMonster]){let art=host.querySelector('.battle-artwork'),a=art.cloneNode(true);a.querySelector('span[data-pose]').remove();a.querySelector('img').style.visibility='';art.replaceWith(a);}});
 await page.waitForFunction(()=>document.querySelector('#playerBattleMonster span[data-pose]')?.dataset.pose.startsWith('idle'));
 await page.clock.pauseAt(new Date('2026-12-22T00:02:00Z'));
 assert.equal(await page.evaluate(()=>{window.signatureDone=0;return scanbornSurges.play('Emberfang','Cinderheart Rush',playerBattleMonster,enemyBattleMonster,null,()=>window.signatureDone++);}),true);
 await page.clock.runFor(2224);
 assert.equal(await get('player').getAttribute('data-pose'),'bite-closed');
 await page.clock.resume();
 await page.waitForFunction(()=>window.signatureDone===1);await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.signatureDone),1);
 assert.deepEqual(await page.evaluate(()=>[...played]),['Ember Bite','Guard','Ember Pursuit','Cinderheart Rush']);
 assert.deepEqual(errors,[]);
 console.log('PASS: mobile viewport, both directions, closed bite, complete guard, result poses, stable stage, reduced motion, replacement, signature callback');
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
