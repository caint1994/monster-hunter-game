// Run from the repository root with the pinned gifting test dependencies.
const {createRequire}=require('node:module'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const pinned=createRequire(path.join(__dirname,'gifting/package.json'));
const root=path.join(__dirname,'..'),read=name=>fs.readFileSync(path.join(root,name),'utf8');
const files=['normal-surges','normal-arcana','normal-move-effects','battle-moves','signatures','reactions','radiant-stills','battle-stills','roster-still-frames','artwork-portraits','artwork-loading'];
const fighter=side=>'<div class="arena-'+side+' battle-monster" id="'+side+'BattleMonster"></div>';
const html='<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="battle-focus.css">'+
 read('index.html').match(/<style>\s*\/\* Neutral, nonanimated[\s\S]*?<\/style>/)[0]+
 '<body><div id="battleArena" style="display:block"><div class="battle-stage-3d">'+fighter('player')+fighter('enemy')+'</div></div>'+
 '<div id="playerBattleFeedback"></div><div id="enemyBattleFeedback"></div><div id="enemyHealthBar"></div>'+files.map(s=>'<script src="'+s+'.js"></script>').join('');
(async()=>{
 const local=process.env.LOCAL_CHROMIUM,chrome=local?null:pinned('@sparticuz/chromium').default;
 const browser=await pinned('playwright').chromium.launch({headless:true,executablePath:local||await chrome.executablePath(),args:local?['--no-sandbox']:chrome.args});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3});
  const errors=[],requested=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/Battle pose fallback|Move effect fallback/.test(m.text()))errors.push(m.text());});
  await page.route('**/*',route=>{
   const url=new URL(route.request().url()),file=url.pathname.slice(1);
   if(!file)return route.fulfill({contentType:'text/html',body:html});
   if(!/^[a-z0-9_/-]+\.(css|js|webp)$/i.test(file)||!fs.existsSync(path.join(root,file)))return route.fulfill({status:404});
   if(file.startsWith('assets/radiant/'))requested.push(file);
   return route.fulfill({path:path.join(root,file)});
  });
  await page.clock.install({time:new Date('2026-12-27T00:00:00Z')});
  await page.goto('http://scanborn.test/');
  assert.deepEqual(requested,[]);
  const names=await page.evaluate(()=>{
   window.pair=async(a,b)=>{
    for(const [host,input] of [[playerBattleMonster,a],[enemyBattleMonster,b]]){
     const name=input.replace(/^Radiant /,''),isRadiant=name!==input;
     const art=document.createElement('div'),img=new Image();
     art.className='battle-artwork creature-artwork scanborn-art-placeholder';
     art.dataset.battleSide=host===playerBattleMonster?'player':'enemy';art.dataset.pose='left';
     if(isRadiant)img.dataset.radiant='true';
     img.alt=input;img.src=ScanbornArtwork.portrait(name,true,true,isRadiant).src;
     img.style.cssText='width:100%;height:auto;max-width:260px;object-fit:contain';
     art.append(img);const label=document.createElement('p');label.textContent=input;
     host.replaceChildren(art,label);
    }
    await Promise.all([a,b].map(n=>ScanbornArtwork.loadMotion(n.replace(/^Radiant /,''),n.startsWith('Radiant '))));
   };
   return Object.keys(ScanbornMonsterPortraits).filter(n=>n!=='Luminox');
  });
  assert.equal(names.length,52);
  let minute=0;
  async function mount(a,b){
   await page.evaluate(([a,b])=>pair(a,b),[a,b]);
   await page.waitForFunction(()=>[playerBattleMonster,enemyBattleMonster].every(h=>{
    const layer=h.querySelector('.battle-still-layer,.emberfang-still-layer');
    return !!layer?.dataset.pose&&getComputedStyle(layer).visibility==='visible'&&h.querySelector('img').style.visibility==='hidden';
   }),null,{timeout:10000});
   await page.clock.pauseAt(new Date(Date.UTC(2026,11,27,0,++minute)));
  }
  for(const player of [true,false]){
   await mount(...(player?['Radiant Emberfang','Emberfang']:['Emberfang','Radiant Emberfang']));
   await page.evaluate(p=>{
    const [a,b]=p?[playerBattleMonster,enemyBattleMonster]:[enemyBattleMonster,playerBattleMonster];
    scanbornMoves.play(b,a,'Ember Bite','fire');scanbornMoves.play(b,b,'Guard','fire');
   },player);
   await page.clock.fastForward(398);
   const result=await page.evaluate(()=>[document.querySelectorAll('canvas.battle-still-layer').length,
    document.querySelector('canvas.battle-still-layer').dataset.pose,document.querySelector('.emberfang-still-layer').dataset.pose]);
   assert.deepEqual(result,[1,'bite-closed','guard-4']);
   const started=await page.evaluate(p=>{
    const [a,b]=p?[playerBattleMonster,enemyBattleMonster]:[enemyBattleMonster,playerBattleMonster];
    window.done=0;return scanbornSurges.play('Emberfang','Cinderheart Rush',a,b,null,()=>window.done++);
   },player);
   assert.equal(started,true);
   await page.clock.fastForward(2810);
   assert.equal(await page.evaluate(()=>window.done),1);
   await page.clock.resume();
  }
  assert.deepEqual([...new Set(requested)],['assets/radiant/portraits/emberfang.webp','assets/radiant/emberfang.webp']);
  for(let i=0;i<names.length;i+=2){
   const [a,b]=names.slice(i,i+2);
   await mount('Radiant '+a,'Radiant '+b);
   const title=a==='Emberfang'?'Ember Bite':JSON.parse(read(a.toLowerCase()+'.js').split("register('"+a+"',")[1].split('],[')[0]+']')[1].name;
   assert.equal(await page.evaluate(title=>{
    scanbornReactions.hit(enemyBattleMonster,null,'enemy',340);
    return scanbornMoves.play(enemyBattleMonster,playerBattleMonster,title,'earth');
   },title),true);
   await page.clock.fastForward(400);
   assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll('canvas.battle-still-layer'),c=>c.dataset.move)),[title,'Taking Damage'],a+' / '+b+' '+errors.join(' '));
   await page.clock.resume();
  }
  const radiantFiles=new Set(requested);
  assert.equal(radiantFiles.size,104);
  await mount('Radiant Oaklord','Radiant Thundoraptor');
  assert.equal(await page.evaluate(()=>scanbornSurges.play('Oaklord','Ancient Sanctuary',playerBattleMonster,enemyBattleMonster,null,()=>{})),true);
  await page.clock.fastForward(2055);
  assert.equal(await page.evaluate(()=>playerBattleMonster.querySelector('canvas').dataset.move),'Ancient Sanctuary');
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.clock.runFor(100);
  assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.battle-artwork img')].map(i=>getComputedStyle(i).visibility)),['visible','visible']);
  assert.deepEqual(errors,[]);
  console.log('52 Radiants, mixed Emberfang fights, lazy image loading, signature and reduced motion passed at 390 x 844 @3x');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
