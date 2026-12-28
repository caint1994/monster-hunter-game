const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{createServer}=require('node:http'),{createRequire}=require('node:module');
const root=path.join(__dirname,'..');
let chromium,executablePath=process.env.CHROMIUM_PATH;
if(executablePath){({chromium}=require('playwright'))}else{
 const requirePinned=createRequire(path.join(__dirname,'gifting/package.json'));
 ({chromium}=requirePinned('playwright'));
 executablePath=requirePinned('@sparticuz/chromium').default.executablePath();
}
(async()=>{
 const server=createServer((req,res)=>{
  const name=req.url.split('?')[0];
  if(name==='/'){res.setHeader('Content-Type','text/html');return res.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:8px;background:#11243a;color:white}.battle-stage-3d{height:320px;display:grid;grid-template-columns:1fr 1fr;position:relative}.creature-artwork{height:130px;position:relative;display:flex;justify-content:center}.creature-artwork img{max-height:100%;max-width:100%;object-fit:contain}.runner{width:120px;height:100px;position:relative}.game-header h1{height:28px;margin:0}#scannerSection{display:none}</style><link rel="stylesheet" href="/polish-effects.css"><header class="game-header"><h1>Scanborn</h1></header><div class="battle-stage-3d"><div id="target"><div class="creature-artwork battle-artwork"></div><button id="attack">Attack</button></div><div id="other"><div class="creature-artwork battle-artwork"></div></div></div><div id="inspect" class="creature-artwork"><img src="/assets/polish/Reefrazor-idle.webp" alt="Reefrazor"></div><div id="runner" class="runner" data-motion="swim"></div><div id="story"><img src="/assets/polish/Reefrazor-idle.webp" style="width:50px"></div><div id="scannerSection"></div><script src="/polish-effects.js"></script>')}
  const file=path.join(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.statusCode=404;return res.end()}
  res.setHeader('Content-Type',name.endsWith('.js')?'application/javascript':name.endsWith('.css')?'text/css':'image/webp');res.end(fs.readFileSync(file));
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:await executablePath,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  const warnings=[];page.on('pageerror',e=>warnings.push(e.message));page.on('console',m=>{if(m.type()==='warning'&&m.text().includes('Scanborn'))warnings.push(m.text())});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.evaluate(()=>{window.fx=ScanbornPolishFX;window.target=document.querySelector('#target');window.art=target.querySelector('.creature-artwork');window.stage=document.querySelector('.battle-stage-3d');window.battle={};window.monster={name:'Reefrazor',rarity:'Legendary'}});
  assert.equal(await page.locator('.polish-startup').count(),1);
  // Static landscapes are painted once. No frame should replace their pixels on a refresh.
  await page.evaluate(()=>{
   const fill=CanvasRenderingContext2D.prototype.fillRect;
   CanvasRenderingContext2D.prototype.fillRect=function(...args){
    if(this.canvas.classList.contains('polish-arena'))this.canvas.dataset.paints=String(Number(this.canvas.dataset.paints||0)+1);
    return fill.apply(this,args);
   };
  });
  for(const element of ['fire','water','earth','electric','frost','leaf','shadow','light','wind','toxic','metal','psychic','undead']){
   await page.evaluate(element=>{fx.creature(art,monster,element);fx.arena(stage,element)},element);
   await page.waitForTimeout(115);
   assert.equal(await page.locator('.polish-arena').count(),1,element);
   assert.equal(await page.locator('#target .polish-aura').count(),0,element);
   assert.ok(await page.locator('.polish-arena').evaluate(c=>c.getContext('2d').getImageData(10,10,1,1).data[3]>0),element);
   const paints=await page.locator('.polish-arena').getAttribute('data-paints');
   assert.ok(Number(paints)>0,element);
   await page.evaluate(element=>{fx.section();fx.arena(stage,element)},element);
   await page.waitForTimeout(115);
   assert.equal(await page.locator('.polish-arena').getAttribute('data-paints'),paints,element+' backdrop must stay still');
  }
  for(const rarity of ['Epic','Legendary','Mythical']){await page.evaluate(r=>fx.creature(art,{...monster,rarity:r},['water','metal']),rarity);assert.equal(await page.locator('#target .creature-artwork').getAttribute('data-polish-rarity'),rarity);assert.equal(await page.locator('#target .polish-aura').count(),0,rarity)}
  assert.equal(await page.locator('#target .creature-artwork').getAttribute('data-polish-secondary'),'metal');
  // Camera animation is restricted to background, never controls; actual HP transitions only.
  await page.evaluate(()=>{fx.impact(target,{type:'electric',move:'Thunder Strike',critical:true});fx.hp(target,battle,monster,100);fx.hp(target,battle,monster,0)});
  await page.waitForTimeout(130);
  assert.equal(await page.locator('.polish-damage').count(),1);
  assert.equal(await page.locator('.polish-arena.polish-camera').count(),1);
  assert.equal(await page.locator('.polish-knockout').count(),1);
  await page.locator('#attack').click();
  await page.evaluate(()=>fx.hp(target,battle,monster,0));
  assert.equal(await page.locator('.polish-knockout').count(),1);
  await page.waitForTimeout(1300);
  await page.evaluate(()=>fx.hp(target,battle,{name:'New'},0));
  assert.equal(await page.locator('.polish-knockout').count(),0);
  await page.evaluate(()=>{fx.creature(document.querySelector('#inspect'),monster,'water',true);fx.expedition(document.querySelector('#runner'),'water');fx.story(document.querySelector('#story'),document.querySelector('#story'))});
  await page.waitForFunction(()=>document.querySelector('#inspect').classList.contains('polish-profile-ready'));
  assert.equal(await page.locator('#inspect canvas').count(),0,'inspection motion is independent of any aura');
  assert.equal(await page.locator('#inspect .polish-inspection-motion').count(),1);
  assert.equal(await page.locator('.polish-contact').count(),1);
  assert.equal(await page.locator('.polish-story').count(),1);
  await page.addScriptTag({url:'/artwork-portraits.js'});
  const count=await page.evaluate(()=>{
    const host=document.querySelector('#inspect');
    const names=Object.keys(window.ScanbornMonsterPortraits);
    for(const name of names)for(const radiant of [false,true]){
      for(const rarity of ['Common','Uncommon','Rare','Epic','Legendary','Mythical']){
        fx.creature(host,{name,rarity,radiant},['electric','psychic'],true);
        if(host.querySelector('canvas')||host.dataset.polishRarity!==rarity)return 0;
      }
    }
    fx.creature(host,{...monster,radiant:true},['water','metal'],true);
    return names.length;
  });
  assert.ok(count>=52);
  await page.waitForTimeout(120);
  assert.equal(await page.locator('#inspect .polish-inspection-motion').count(),0,'Radiant art must not be replaced by a standard clip');
  assert.ok(await page.locator('#inspect').evaluate(n=>n.classList.contains('polish-profile-idle')));
  await page.evaluate(()=>{fx.creature(document.querySelector('#inspect'),monster,'water',true);stage.dataset.polishFast='true';fx.section()});
  await page.waitForTimeout(120);assert.ok(await page.locator('.polish-arena').evaluate(n=>n.hidden));
  await page.evaluate(()=>{stage.dataset.polishFast='false';document.querySelector('#scannerSection').classList.add('scanner-fullscreen');fx.section()});
  assert.equal(await page.locator('.polish-inspection-motion').count(),0);
  assert.ok(await page.locator('.polish-layer').evaluateAll(nodes=>nodes.every(n=>n.hidden)));
  await page.evaluate(()=>{document.querySelector('#scannerSection').classList.remove('scanner-fullscreen');fx.section()});
  await page.waitForTimeout(120);assert.ok(await page.locator('.polish-arena').isVisible());
  await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(130);
  assert.equal(await page.locator('.polish-layer:visible').count(),0);
  assert.equal(await page.locator('.polish-inspection-motion').count(),0);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>document.documentElement.classList.add('scanborn-reduced-motion'));await page.waitForTimeout(100);
  assert.equal(await page.locator('.polish-layer:visible').count(),0);
  // Verify the independent weather layer while the scenery stays static.
  const weather=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true});
  weather.on('pageerror',e=>warnings.push(e.message));
  await weather.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1">
    <style>body{margin:0}.battle-stage-3d{position:relative;display:flex;padding-top:26px}
      .battle-artwork{height:124px}.fighter{width:50%}.battle-versus{position:absolute}</style>
    <div id="battleArena"><div class="battle-stage-3d">
      <canvas id="battleWeatherFX" hidden></canvas>
      <div class="fighter" id="playerBattleMonster"><div class="creature-artwork battle-artwork"></div><button>Attack</button></div>
      <div class="battle-versus">VS</div>
      <div class="fighter" id="enemyBattleMonster"><div class="creature-artwork battle-artwork"></div></div>
    </div></div>`);
  await weather.addStyleTag({path:path.join(root,'weather-effects.css')});
  await weather.addScriptTag({path:path.join(root,'weather-effects.js')});
  const weatherCanvas=weather.locator('#battleWeatherFX');
  const paint=()=>weatherCanvas.evaluate(c=>c.toDataURL());
  const stills=new Set();
  for(const key of ['heat','rain','snow','sand','storm','growth','eclipse','dawn']){
    await weather.evaluate(k=>window.ScanbornWeather.sync(k),key);
    assert.ok(await weatherCanvas.evaluate(c=>{
      const box=c.getBoundingClientRect();
      const button=document.querySelector('button').getBoundingClientRect();
      return !c.hidden&&getComputedStyle(c).pointerEvents==='none'&&box.bottom<=button.top+1&&
        c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>20);
    }),key+' visible and within artwork');
    assert.equal(await weather.locator('.battle-versus').isVisible(),!['eclipse','dawn'].includes(key));
    const first=await paint();
    stills.add(first);
    await weather.waitForFunction(first=>document.querySelector('#battleWeatherFX').toDataURL()!==first,first,{timeout:3000});
  }
  assert.equal(stills.size,8);
  await weather.setViewportSize({width:320,height:568});
  await weather.waitForFunction(()=>document.querySelector('#battleWeatherFX').width===480);
  await weather.evaluate(()=>document.documentElement.classList.add('scanborn-reduced-motion'));
  await weather.waitForTimeout(100);
  const reduced=await paint();
  await weather.waitForTimeout(180);
  assert.equal((await paint())===reduced,true,'No weather motion with reduced motion enabled');
  await weather.evaluate(()=>window.ScanbornWeather.sync(null));
  assert.ok(await weatherCanvas.evaluate(c=>c.hidden&&c.width===1&&c.height===1&&!c.parentElement.hasAttribute('data-weather')));
  assert.ok(await weather.locator('.battle-versus').isVisible());
  await weather.close();
  assert.deepEqual(warnings,[]);
  const source=fs.readFileSync(path.join(root,'script.js'),'utf8');
  for(const method of ['creature','arena','impact','hp','story','section'])assert.ok(source.includes('ScanbornPolishFX?.'+method),method);
  assert.ok(fs.readFileSync(path.join(root,'world-effects.js'),'utf8').includes('ScanbornPolishFX?.expedition'));
  assert.ok(fs.readFileSync(path.join(root,'index.html'),'utf8').includes('polish-effects.js'));
  console.log('PASS: 8 bounded weather effects, 13 static elemental arenas, no battle auras, preserved rarity metadata, hit and knockout effects, normal and Radiant inspection without auras, scanner safety, fast forward and reduced motion.');
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
