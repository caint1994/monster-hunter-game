// Run from the repository root after installing the pinned gifting test dependencies.
const {createRequire}=require('node:module'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const pinned=createRequire(path.join(__dirname,'gifting/package.json'));
const local=process.env.LOCAL_CHROMIUM;
const {chromium}=local?require('playwright'):pinned('playwright');
const root=path.join(__dirname,'..');
const roster='Blazetail Infernodrake Tideclaw Riptalon Abyssalord Voltrix Stormvex Thundermaw Mossback Briarhorn Elderbloom Terravex Cragclaw Frosttitan Zephyris Tremormaw Frosthorn Glacierfang Gustrel Tempestalon Luminala Prismwing Solmystra Ferravex Gearmantis Steelarchon Virofang Venomcoil Scorpionyx Psionyx Nebuloom Astralume Cindergeist Mourveil Smokewraith Razorfinn Coralith Cindercub Lavabastion Volcanox Gravolith Bouldrake Monolithorn Reefrazor Aquavelle Pearlora Tidalume Lavathan Krakenor Oaklord Thundoraptor'.split(' ');
const fighter=side=>'<div class="arena-'+side+' battle-monster" id="'+side+'BattleMonster"></div>';
const files=['normal-surges','normal-arcana','normal-move-effects','battle-moves','signatures','reactions','battle-stills','roster-still-frames','artwork-portraits','artwork-loading'];
const html='<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="battle-focus.css">'+
 fs.readFileSync(path.join(root,'index.html'),'utf8').match(/<style>\s*\/\* Neutral, nonanimated[\s\S]*?<\/style>/)[0]+
 '<body><div id="battleArena" style="display:block"><div class="battle-stage-3d">'+fighter('player')+fighter('enemy')+'</div></div>'+
 '<div id="playerBattleFeedback"></div><div id="enemyBattleFeedback"></div><div id="enemyHealthBar"></div>'+files.map(s=>'<script src="'+s+'.js"></script>').join('');
const server=http.createServer((req,res)=>{
 const file=req.url.split('?')[0];
 if(file==='/'){res.setHeader('Content-Type','text/html');return res.end(html)}
 if(!/^\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.(?:css|js|webp)$/.test(file)){res.statusCode=404;return res.end()}
 try{res.setHeader('Content-Type',({'.css':'text/css','.js':'text/javascript','.webp':'image/webp'})[path.extname(file)]);res.end(fs.readFileSync(path.join(root,file)))}catch{res.statusCode=404;res.end()}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 const chrome=local?null:pinned('@sparticuz/chromium').default;
 browser=await chromium.launch({headless:true,executablePath:local||await chrome.executablePath(),args:local?['--no-sandbox']:chrome.args});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(/Battle pose fallback|Move effect fallback/.test(m.text()))errors.push(m.text())});
 await page.clock.install({time:new Date('2026-12-22T00:00:00Z')});
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.evaluate(()=>{
  window.pair=async(a,b)=>{
   for(const [host,name] of [[playerBattleMonster,a],[enemyBattleMonster,b]]){
    const art=document.createElement('div'),img=new Image();
    art.className='battle-artwork creature-artwork scanborn-art-placeholder';
    art.dataset.battleSide=host===playerBattleMonster?'player':'enemy';art.dataset.pose='left';
    img.alt=name;img.src=ScanbornArtwork.portrait(name,true,true).src;img.style.cssText='width:100%;height:auto;max-width:260px;object-fit:contain';
    art.append(img);const label=document.createElement('p');label.textContent=name;
    host.replaceChildren(art,label);
   }
   await Promise.all([a,b].map(n=>ScanbornArtwork.loadMotion(n)));
  }
 });
 for(let i=0;i<roster.length;i++){
  const name=roster[i],second=roster[(i+1)%roster.length];
  const moves=JSON.parse(fs.readFileSync(path.join(root,name.toLowerCase()+'.js'),'utf8').split("register('"+name+"',")[1].split('],[')[0]+']');
  assert.equal(moves.length,21);
  await page.evaluate(([a,b])=>pair(a,b),[name,second]);
  await page.waitForFunction(()=>document.querySelectorAll('canvas[data-pose]').length===2,null,{timeout:6000});
  // Sample the shared impact frame even when image decoding stalls the runner.
  await page.clock.pauseAt(new Date(Date.UTC(2026,11,22,0,i+1)));
  const report=await page.evaluate(moves=>{
   const a=playerBattleMonster,b=enemyBattleMonster,layer=host=>host.querySelector('canvas');
   const check=host=>{const c=layer(host);return [getComputedStyle(c).visibility,new DOMMatrix(getComputedStyle(c).transform).a,host.querySelector('img').style.visibility]};
   const results=[check(a),check(b)];
   for(const m of moves.slice(1,15)){
    const self=m.self===true||/Healing Wave|Nature's Guard|Starfall Shift/.test(m.name);
    if(!scanbornMoves.play(self?a:b,a,m.name,'earth'))throw Error(m.name);
   }
   scanbornMoves.play(b,a,moves[1].name,'earth');
   scanbornMoves.play(b,b,'Guard','earth');
   return results;
  },moves);
  assert.deepEqual(report,[['visible',-1,'hidden'],['visible',1,'hidden']]);
  await page.clock.runFor(480);
  const pose=await page.evaluate(()=>[playerBattleMonster.querySelector('canvas').dataset.move,enemyBattleMonster.querySelector('canvas').dataset.pose]);
  assert.equal(pose[0],moves[1].name,JSON.stringify({name,pose,errors}));
  assert.match(pose[1],/shield|landing/,JSON.stringify({second,pose,errors}));
  if(name==='Mourveil'||name==='Smokewraith'){
   // Older online battle announcements may use family-level move titles.
   for(const [alias,canonical] of [['Soot Swipe',moves[1].name],['Smoke Puff',moves[2].name]]){
    assert.equal(await page.evaluate(alias=>scanbornMoves.play(enemyBattleMonster,playerBattleMonster,alias,'smoke'),alias),true);
    await page.clock.runFor(320);
    assert.equal(await page.evaluate(()=>playerBattleMonster.querySelector('canvas').dataset.move),canonical);
   }
  }
  if(name==='Razorfinn'){
   for(const [alias,canonical] of [['Razor Arc','Reef Pursuit'],['Flash Strike','Reef Flash']]){
    assert.equal(await page.evaluate(alias=>scanbornMoves.play(enemyBattleMonster,playerBattleMonster,alias,'reef'),alias),true);
    await page.clock.runFor(320);
    assert.equal(await page.evaluate(()=>playerBattleMonster.querySelector('canvas').dataset.move),canonical);
   }
  }
  if(name==='Coralith'){
   for(const [alias,canonical] of [['Razor Arc','Coral Shear'],['Guard Split','Coral Bastion'],['Coral Cut','Fin Jab'],['Coral Spray','Brine Shot']]){
    assert.equal(await page.evaluate(alias=>scanbornMoves.play(enemyBattleMonster,playerBattleMonster,alias,'reef'),alias),true);
    await page.clock.runFor(320);
    assert.equal(await page.evaluate(()=>playerBattleMonster.querySelector('canvas').dataset.move),canonical);
   }
  }
  if(['Cindercub','Lavabastion','Volcanox','Gravolith','Bouldrake','Monolithorn','Reefrazor','Aquavelle','Pearlora','Tidalume','Lavathan','Krakenor','Oaklord','Thundoraptor'].includes(name)){
   for(const move of moves.slice(1,15)){
    for(const label of [move.name,...(move.aliases||[])]){
     assert.equal(await page.evaluate(({label,self})=>scanbornMoves.play(self?playerBattleMonster:enemyBattleMonster,playerBattleMonster,label,'earth'),{label,self:move.self===true}),true);
     await page.clock.runFor(250);
     assert.equal(await page.evaluate(()=>playerBattleMonster.querySelector('canvas').dataset.move),move.name,name+' '+label);
    }
   }
  }
  if(moves[12].self===true){
   assert.equal(await page.evaluate(title=>scanbornMoves.play(playerBattleMonster,playerBattleMonster,title,'water'),moves[12].name),true);
   await page.clock.runFor(320);
   assert.equal(await page.evaluate(()=>playerBattleMonster.querySelector('canvas').dataset.move),moves[12].name);
   await page.clock.runFor(1200);
  }
  if(name==='Psionyx'||name==='Nebuloom'||name==='Astralume'){
   assert.equal(await page.evaluate(()=>scanbornMoves.play(playerBattleMonster,playerBattleMonster,'Starfall Shift','cosmic')),true);
   await page.clock.runFor(320);
   assert.equal(await page.evaluate(()=>playerBattleMonster.querySelector('canvas').dataset.move),'Starfall Shift');
   await page.clock.runFor(1200);
  }
  const title={Frosttitan:'Polar Citadel',Zephyris:'Slipstream Spiral',Tremormaw:'Continental Rupture',Frosthorn:'Hoarfrost Stampede',Glacierfang:'Whiteout Hunt',Gustrel:'Gale Talons',Tempestalon:'Thunderhead Dive',Luminala:'Dawn Dust',Prismwing:'Mirage Cascade',Solmystra:'Solar Thread',Ferravex:'Magnetic Clamp',Gearmantis:'Flywheel Slash',Steelarchon:'Iron Dominion',Virofang:'Venom Dart',Venomcoil:'Viper Spiral',Scorpionyx:'Blackthorn Sting',Psionyx:'Gravity Ripple',Nebuloom:'Dream Current',Astralume:'Constellation Fall',Cindergeist:'Ghost Lantern',Mourveil:'Veil of Silence',Smokewraith:'Phantom Requiem',Razorfinn:'Wake Cutter',Coralith:'Reef Lancer',Cindercub:'Coalheart Roar',Lavabastion:'Caldera Wall',Volcanox:'Magma Fault',Gravolith:'Shale Barrage',Bouldrake:'Avalanche Wheel',Monolithorn:'Bedrock Bastion',Reefrazor:'Sawtooth Surge',Aquavelle:'Foam Fortress',Pearlora:'Moonpool Pulse',Tidalume:'Beacon of the Deep',Lavathan:'Ashen Resurrection',Krakenor:'Abyssal Undertow',Oaklord:'Ancient Sanctuary',Thundoraptor:'Stormfront Rush'}[name];
  if(title){
   assert.equal(await page.evaluate(([name,title])=>{
    window.surgeCalls=0;
    return scanbornSurges.play(name,title,playerBattleMonster,enemyBattleMonster,null,()=>window.surgeCalls++);
   },[name,title]),true);
   await page.clock.runFor(2050);
   assert.equal(await page.evaluate(()=>playerBattleMonster.querySelector('canvas').dataset.move),title);
   await page.clock.runFor(1650);
   assert.equal(await page.evaluate(()=>window.surgeCalls),1);
  }
  await page.clock.resume();
  if(local&&[0,4,8,12].includes(i))await page.locator('.battle-stage-3d').screenshot({path:'/tmp/stills-'+i+'.png'});
  console.log('PASS',name,second);
 }
 // Nebuloom's battle-only fallback must also show the corrected four-legged portrait.
 await page.evaluate(()=>pair('Nebuloom','Psionyx'));
 await page.waitForFunction(()=>document.querySelectorAll('canvas[data-pose]').length===2);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>{const img=playerBattleMonster.querySelector('img');return img.src.includes('nebuloom-neutral.webp?v=2')&&img.naturalWidth===768&&getComputedStyle(img).visibility==='visible'&&getComputedStyle(playerBattleMonster.querySelector('canvas')).display==='none'});
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.waitForFunction(()=>getComputedStyle(playerBattleMonster.querySelector('canvas')).visibility==='visible');
 console.log('PASS Nebuloom corrected neutral fallback and no-motion mode');
 await page.evaluate(()=>pair('Cragclaw','Cragclaw'));
 await page.waitForFunction(()=>document.querySelectorAll('canvas[data-pose]').length===2);
 await page.evaluate(()=>{
  window.calls=0;
  if(!scanbornSurges.play('Cragclaw','Ravine Rend',playerBattleMonster,enemyBattleMonster,null,()=>window.calls++))throw Error('missing signature');
 });
 await page.waitForFunction(()=>window.calls===1);
 await page.evaluate(()=>scanbornReactions.finish(playerBattleMonster.firstChild,enemyBattleMonster.firstChild));
 await page.waitForFunction(()=>playerBattleMonster.querySelector('canvas').dataset.pose==='proud'&&enemyBattleMonster.querySelector('canvas').dataset.pose==='rest');
 assert.equal(await page.evaluate(()=>window.calls),1);
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.waitForFunction(()=>[...document.querySelectorAll('.battle-artwork img')].every(img=>getComputedStyle(img).visibility==='visible'&&getComputedStyle(img.parentElement.querySelector('canvas')).display==='none'));
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.waitForFunction(()=>[...document.querySelectorAll('.battle-artwork img')].every(img=>getComputedStyle(img).visibility==='hidden'&&getComputedStyle(img.parentElement.querySelector('canvas')).visibility==='visible'));
 assert.deepEqual(errors,[]);
 console.log('PASS mirrored slots, switching, surge completion, persistent results and reduced motion');
 }finally{await browser?.close();server.close()}
 await require('./roster-remakes-browser.cjs')();
})().catch(e=>{console.error(e);process.exitCode=1});
