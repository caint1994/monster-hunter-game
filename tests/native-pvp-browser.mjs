import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname} from 'node:path';
import {runInNewContext} from 'node:vm';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium:pw}=require('playwright');
const chromium=require('@sparticuz/chromium').default;
const root=new URL('../',import.meta.url);
const markup=await readFile(new URL('index.html',root),'utf8');
const source=[...markup.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('function renderArenaMatch'));
assert.ok(source);
const controller=source.replace('arenaConnection=null,arenaUser=null','arenaConnection=window.fakePvP.connection,arenaUser=null');
const fixture=`
const mon=(name,familyId,types,hp,maxHp,passive)=>({name,familyId,elements:types,level:100,rarity:'Epic',hp,maxHp,signal:100,passive,trait:'Adaptable',personalityIndex:0,stages:{},guard:false,shield:false});
const player=mon('Cindergeist','smoke',['undead'],383,383,'fleet');
const enemy=mon('Tidalume','tide',['water','light'],393,393,'last-stand');
const reserve=mon('Mourveil','smoke',['undead'],379,379,'fleet');
const a=(id,name,group='moves',cost=0,extra={})=>({id,name,group,cost,available:true,...extra});
const actions=[a('physical','Soot Swipe','moves',0,{gain:20,accuracy:100,crit:5,factor:.5}),a('slam','Surge Slam','moves',0,{gain:10,accuracy:80,crit:12}),a('energy','Smoke Puff','moves',35,{accuracy:95,crit:5,energy:true}),a('breaker','Rift Breaker','moves',55,{accuracy:90,crit:5,pierce:true}),a('Guard','Guard','moves',0,{gain:30}),a('Role','Signal Jam','moves',40),a('Signature','Ash Lock'),a('Surge','Ghost Lantern','overload'),...['amplify','heal','firewall','reboot','disrupt'].map(k=>a('Overload:'+k,k,'overload')),...['focus','brace','haste','expose','slow'].map(k=>a('Plan:'+k,k,'tactics',15)),a('jab','Quick Jab','tactics'),a('Field:weather:eclipse','Eclipse','field',20),a('Field:trap:mine','Signal Mine','field',15),a('Field:clear','Clear field','field',10),a('Item:battery','Signal Battery','items',0,{count:2}),a('Switch:1','Switch to Mourveil','switch')];
const m={id:'fixture-room',phase:'active',mode:'competitive',channel:'friend',seat:'a',turn:1,deadline:new Date(Date.now()+900000).toISOString(),name:player.name,enemyName:enemy.name,level:100,enemyLevel:100,hp:player.hp,maxHp:player.maxHp,enemyHp:enemy.hp,enemyMaxHp:enemy.maxHp,signal:100,enemySignal:100,team:[player,reserve],enemyTeam:[enemy],active:0,enemyActive:0,locked:false,actions,field:{hazards:{}},overload:{charge:100,used:false},enemyOverload:{charge:80,used:false},eventSeq:0,events:[],opponent:'Test rival'};
m.opponentLook={avatarV4:{version:1,choices:{sex:1,hair:4,hairColor:2,skinColor:3,eyeColor:5,jacket:2,trousers:5,boots:0,headgear:'cap',neck:'scarf',gloves:'fingerless',waist:'pouch'}}};
window.fakePvP={m,calls:[],frames:[],original:structuredClone(m),localCalls:0};
const oldInterval=window.setInterval;
window.setInterval=(fn,ms,...args)=>{if(fn.name==='pollArenaStatus')fakePvP.poll=fn;return oldInterval(fn,ms,...args)};
fakePvP.connection={client:{auth:{getUser:async()=>({data:{user:{id:'test-user',email_confirmed_at:'2026-12-19T00:00:00Z'}}})},rpc:async(name,args)=>{
 fakePvP.calls.push(structuredClone(args));
 if(args.p_action==='dismiss')fakePvP.m=null;
 else if(['move','replace','boost'].includes(args.p_action))fakePvP.m.locked=true;
 fakePvP.respond?.(args);
 return {data:{mode:fakePvP.m?.mode||'competitive',rankingEnabled:false,match:structuredClone(fakePvP.m),rating:1000,leaders:[],...fakePvP.season}};
}},transport:{read:async()=>({payload:{data:{monsterCollection:JSON.stringify([{barcode:'fixture1',familyId:'smoke',name:'Cindergeist',level:100,rarity:'Epic'}])}}})}};
`;
const scripts=['seeker-poses.js','seeker-avatar.js','seeker-endings.js','battle-moves.js','signatures.js','reactions.js','battle-stills.js','roster-still-frames.js','artwork-portraits.js','artwork-loading.js','weather-effects.js','battle-effects.js','battle-transitions.js','interface-effects.js','polish-effects.js','script.js','online-battle-view.js'];
const html=markup.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g,'').replace('</body>',scripts.map(f=>'<script src="'+f+'"></script>').join('')+'<script type="module">'+fixture+'\n'+controller+'\nwindow.fakePvP.ready=true;</script></body>');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.ttf':'font/ttf'};
test('online warmup reuses exact original portraits, deduplicates requests and never awaits asset loading',async()=>{
 const images=[],rigs=[];
 class FakeImage{constructor(){images.push(this);}}
 const window={ScanbornMonsterPortraits:Object.fromEntries(['Astralume','Emberfang','Cindergeist','Tidalume','Mourveil'].map(name=>[name,[768,768,420,420,'full','thumb']]))};
 const document={createElement:()=>({remove(){}}),head:{append:s=>rigs.push(s)}};
 runInNewContext(await readFile(new URL('artwork-loading.js',root),'utf8'),{window,document,Image:FakeImage});
 const api=window.ScanbornArtwork;
 assert.equal(api.warmBattle('Astralume'),undefined);
 assert.equal(images[0].src,api.portrait('Astralume',true).src);
 assert.match(images[0].src,/roster-v2\/Astralume\.webp\?v=paddles2$/);
 api.warmBattle('Astralume');assert.equal(images.length,1);assert.equal(rigs.length,1);
 api.warmBattle('../invalid');assert.equal(images.length,1);assert.equal(rigs.length,1);
 images[0].onerror();api.warmBattle('Astralume');assert.equal(images.length,2);
 for(const name of ['Emberfang','Cindergeist','Tidalume','Mourveil'])api.warmBattle(name);
 assert.equal(images.length,6);
 api.warmBattle('Astralume');assert.equal(images.length,7);
 assert.equal(rigs.length,5,'existing lazy renderer request is reused');
});

async function withNativeArena(check){
 const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(html);return;}
  // Serve only the repository frontend's static files; absolutely no external requests.
  if(!/^\/[a-zA-Z0-9_./-]+$/.test(path)||path.includes('..')||!types[extname(path)]){res.writeHead(404);res.end();return;}
  try{const data=await readFile(new URL(path.slice(1),root));res.writeHead(200,{'Content-Type':types[extname(path)]});res.end(data);}catch{res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await pw.launch({headless:true,executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-gpu']});
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});
 await context.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>{
  localStorage.setItem('monsterCollection',JSON.stringify([{barcode:'fixture1',name:'Cindergeist',familyId:'smoke',level:100,rarity:'Epic',xp:0}]));
  localStorage.setItem('monsterInventory',JSON.stringify({potion:8,battery:5,shield:2}));
  localStorage.setItem('monsterDiscoveryExpansion',JSON.stringify({claims:{},equipped:{},eggs:{},skins:{},
   profile:{name:'John',avatarV4:{version:1,choices:{sex:0,hair:3,hairColor:2,jacket:1}}}}));
 });
 await page.goto(origin+'/?guest=1');
 await page.waitForFunction(()=>window.fakePvP?.ready&&window.ScanbornNativePvP,{timeout:15000});
 // Record even short-lived appearances during ordinary moves, KOs and switches.
 await page.evaluate(()=>{
  const stage=document.querySelector('#battleArena .battle-stage-3d');
  // Capture each real ending while it is on screen. On busy runners several
  // separate Playwright round trips can outlast the whole animation.
  fakePvP.endings=[];
  const endings=new WeakMap();
  function capture(canvas){
   if(canvas?.id!=='pair-end'||!canvas.isConnected)return;
   const frame=Number(canvas.dataset.frame);
   if(!Number.isInteger(frame))return;
   let entry=endings.get(canvas);
   if(!entry){
    entry={outcome:canvas.dataset.outcome,rival:canvas.dataset.rival};
    endings.set(canvas,entry);
    fakePvP.endings.push(entry);
   }
   const visible=el=>el.getClientRects().length>0&&getComputedStyle(el).visibility==='visible';
   if(!visible(canvas))return;
   const hidden=!visible(document.getElementById('battleResult'));
   entry.start??={hidden,disabled:document.getElementById('pvpExitBattle').disabled,
    status:document.getElementById('pvpActionStatus').innerText,
    inert:document.getElementById('battleControls').inert&&document.getElementById('battleUtility').inert};
   if(frame>=4)entry.late??={frame,hidden};
  }
  new MutationObserver(records=>{
   for(const record of records){
    if(record.type==='attributes')capture(record.target);
    else for(const el of record.addedNodes)capture(el);
   }
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-frame']});
  fakePvP.commands=[];
  fakePvP.defeats=[];
  const defeat=ScanbornNativePvP.defeat;
  ScanbornNativePvP.defeat=(side,name)=>{fakePvP.defeats.push(side);defeat(side,name)};
  new MutationObserver(records=>{
   for(const record of records)for(const el of record.addedNodes){
    if(el.nodeType!==1)continue;
    if(el.matches('.field-seeker')||el.querySelector('.field-seeker'))throw Error('A permanent Seeker was added to the arena');
    if(el.matches('.seeker-command'))fakePvP.commands.push(el.classList.contains('rival-command')?'rival':'player');
   }
  }).observe(stage,{subtree:true,childList:true});
 });
 await check(page,errors);
 assert.deepEqual(errors,[]);
 await context.close();
 }finally{await browser.close();await new Promise(r=>server.close(r));}
}

async function assertMonsterField(page){
 const field=page.locator('#battleArena .battle-stage-3d');
 assert.equal(await field.locator('.field-seeker,.seeker-avatar,.seeker-command').count(),0,'Only Scanborn stay on the field');
 for(const side of ['player','enemy'])assert.equal(await field.locator('#'+side+'BattleMonster > .battle-artwork').count(),1);
}

async function assertSeekerEnding(page,outcome){
 await page.waitForFunction(()=>fakePvP.endings[0]?.start,null,{timeout:15000});
 await page.waitForFunction(()=>fakePvP.endings[0]?.late);
 const ending=await page.evaluate(()=>fakePvP.endings.shift());
 assert.equal(ending.rival,'true');
 assert.equal(ending.outcome,outcome);
 assert.deepEqual(ending.start,{hidden:true,disabled:true,status:'Resolving turn',inert:true});
 assert.ok(ending.late.frame>=4);
 assert.equal(ending.late.hidden,true);
 await page.locator('#battleResult').waitFor();
 assert.equal(await page.locator('body.end-focus,#pair-end').count(),0);
}

test('real native game and combat screen route every online control, replay attacks, switch and Surge with no local rewards', {timeout:120000},()=>withNativeArena(async(page,errors)=>{
 await page.evaluate(()=>{window.showSection('battleSection');document.getElementById('liveSeekerArenaButton').click();});
 await page.waitForFunction(()=>document.querySelector('#battleArena').dataset.onlinePvp==='true'&&!document.querySelector('#liveSeekerLobby').open);
 await page.waitForFunction(()=>[...document.querySelectorAll('#playerBattleMonster img,#enemyBattleMonster img')].length>=2&&[...document.querySelectorAll('#playerBattleMonster img,#enemyBattleMonster img')].every(i=>i.naturalWidth>0));
 assert.equal(await page.locator('#arenaOwnArt').getAttribute('src'),null,'native mount does not fetch duplicate legacy art');
 assert.equal(await page.locator('#arenaEnemyArt').getAttribute('src'),null);
 assert.equal(await page.locator('#playerHealthText').innerText(),'383 / 383 HP');
 assert.match(await page.locator('#attackButton').innerText(),/SOOT SWIPE/);
 assert.equal(await page.locator('#pvpBattleHeader').isVisible(),true);
 assert.equal(await page.locator('#easyBattleControls').isVisible(),false);
 await assertMonsterField(page);
 if(process.env.NATIVE_PVP_SCREENSHOT)await page.screenshot({path:process.env.NATIVE_PVP_SCREENSHOT});
 const storage=await page.evaluate(()=>['monsterCollection','monsterInventory','monsterDiscoveryExpansion'].map(k=>localStorage.getItem(k)));
 // Click each actual battle control, and ensure the native solo listener cannot
 // execute. Each request locks immediately, as a real server would.
 await page.evaluate(()=>{for(const b of document.querySelectorAll('#battleControls button'))b.addEventListener('click',()=>fakePvP.localCalls++);});
 const cases=[
  ['#attackButton','move','physical'],['#surgeButton','move','slam'],['#elementalButton','move','energy'],['#breakerButton','move','breaker'],
  ['#roleMoveButton','move','Role'],['#defendButton','move','Guard'],['#specialButton','move','Signature'],
  ['[data-plan="jab"]','move','jab','#turnTactics'],['[data-plan="focus"]','move','Plan:focus','#turnTactics'],
  ['[data-plan="brace"]','move','Plan:brace','#turnTactics'],['[data-plan="haste"]','move','Plan:haste','#turnTactics'],
  ['[data-plan="expose"]','move','Plan:expose','#turnTactics'],['[data-plan="slow"]','move','Plan:slow','#turnTactics'],
  ['[data-field="weather"]','move','Field:weather:eclipse','#fieldMenu'],['[data-field="trap"]','move','Field:trap:mine','#fieldMenu'],
  ['[data-field="clear"]','move','Field:clear','#fieldMenu'],['[data-overload="amplify"]','boost','Overload:amplify','#overloadPanel'],
  ['[data-overload="heal"]','boost','Overload:heal','#overloadPanel'],['[data-overload="firewall"]','boost','Overload:firewall','#overloadPanel'],
  ['[data-overload="reboot"]','boost','Overload:reboot','#overloadPanel'],['[data-overload="disrupt"]','boost','Overload:disrupt','#overloadPanel'],
  ['[data-pvp-action="Item:battery"]','move','Item:battery','#battleItemsButton'],['[data-pvp-action="Switch:1"]','move','Switch:1','#squadSwitchButton'],
  ['[data-overload="surge"]','move','Surge','#overloadPanel']
 ];
 for(const [selector,action,id,menu] of cases){
  if(menu){
   if(menu.endsWith('Button'))await page.locator(menu).click();
   else await page.locator(menu+' summary').click();
  }
  await page.locator(selector).click();
  await page.waitForFunction(id=>fakePvP.calls.some(c=>c.p_arg.move===id)&&fakePvP.m.locked,id);
  const call=await page.evaluate(()=>fakePvP.calls.filter(c=>c.p_arg.move).at(-1));
  assert.equal(call.p_action,action);assert.equal(call.p_arg.move,id);
  assert.ok(await page.locator('#attackButton').isDisabled());
  await page.evaluate(()=>{fakePvP.m.locked=false;void fakePvP.poll()});
  await page.waitForFunction(()=>!document.getElementById('attackButton').disabled);
 }
 assert.equal(await page.evaluate(()=>fakePvP.localCalls),0);
 // A miss still animates toward the opposing artwork; skipped actions
 // (sleep/freeze) do not animate the selected attack on either side.
 const replayed=await page.evaluate(async()=>{
  const m=fakePvP.m,frame={a:m.team[0],b:m.enemyTeam[0],ia:0,ib:0,turn:1};
  const orig=window.scanbornMoves.play,calls=[];
  window.scanbornMoves.play=function(...args){calls.push({target:args[0]?.id,source:args[1]?.id,name:args[2]});return orig.apply(this,args);};
  try{
   await window.ScanbornNativePvP.animate({side:'a',move:'physical',name:'Soot Swipe',damage:0,hit:false,performed:true,targeted:true,frame},null,m);
   const count=calls.length;
   await window.ScanbornNativePvP.animate({side:'a',move:'physical',name:'Soot Swipe',damage:0,hit:true,performed:false,frame},null,m);
   await window.ScanbornNativePvP.animate({side:'b',move:'Overload:firewall',name:'Phase Shield',performed:false,frame},null,m);
   await window.ScanbornNativePvP.animate({side:'a',move:'Surge',name:'Ghost Lantern',performed:false,frame},null,m);
   return {calls,count};
  }finally{window.scanbornMoves.play=orig;}
 });
 assert.equal(replayed.count,1);assert.equal(replayed.calls.length,1);
 assert.equal(replayed.calls[0].source,'playerBattleMonster');assert.equal(replayed.calls[0].target,'enemyBattleMonster');
 assert.deepEqual(await page.evaluate(()=>fakePvP.commands),[],'Selections, regular attacks and skipped actions must never summon a Seeker');
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(async()=>{
  const m=fakePvP.m,frame={a:m.team[0],b:m.enemyTeam[0],ia:0,ib:0,turn:1};
  await window.ScanbornNativePvP.animate({side:'b',move:'Overload:firewall',name:'Phase Shield',performed:true,frame},null,m);
 });
 assert.deepEqual(await page.evaluate(()=>fakePvP.commands),[],'Reduced motion skips the command');
 await page.emulateMedia({reducedMotion:'no-preference'});
 // Both Scanborn keep their own platform across phone sizes.
 for(const width of [320,390,430]){
  await page.setViewportSize({width,height:844});
  await assertMonsterField(page);
  const positions=await page.evaluate(()=>[playerBattleMonster,enemyBattleMonster].map(host=>{
   const platform=host.getBoundingClientRect(),monster=host.querySelector('.battle-artwork').getBoundingClientRect();
   const centre=(monster.left+monster.right)/2;
   return monster.width>0&&monster.height>0&&centre>platform.left&&centre<platform.right;
  }));
  assert.deepEqual(positions,[true,true]);
 }
 await page.setViewportSize({width:390,height:844});
 // The capped rival previously got one static profile image. Both rivals
 // must perform the entire command with their own saved appearance.
 const commands=await page.evaluate(async()=>{
  const api=window.ScanbornSeekerAvatar,m=fakePvP.m;
  const frost={sex:1,hair:3,hairColor:4,jacket:3,trousers:2,boots:2,skinColor:3,eyeColor:5,
    headgear:'goggles',gloves:'fingerless',waist:'pouch',neck:'scarf'};
  // Compare raster pixels instead of encoded PNG bytes. Chromium can switch
  // between GPU and software compositing after repeated canvas reads.
  function pixels(canvas){
   return canvas.getContext('2d').getImageData(0,0,512,512).data;
  }
  function compare(canvas,expected,key,pose){
   const actual=pixels(canvas);
   const reference=pixels(expected);
   let visible=0,delta=0;
   for(let i=0;i<actual.length;i+=4){
    if(!actual[i+3]&&!reference[i+3])continue;
    visible++;
    for(let c=0;c<4;c++)delta+=Math.abs(actual[i+c]-reference[i+c]);
   }
   if(visible<10000||delta/(4*visible)>3)throw Error(key+' pose '+pose+' outfit mismatch, pixels '+visible+' delta '+delta/(4*visible));
  }
  const results=[];
  for(const [move,name,choices] of [
   ['Overload:firewall','Phase Shield',m.opponentLook.avatarV4.choices],
   ['Surge','Beacon of the Deep',frost]
  ]){
   const look={...choices,wrist:'scanner'};
   await api.loadCommand(look);
   const match={...m,opponentLook:{avatarV4:{version:1,choices}}};
   const frame={a:m.team[0],b:m.enemyTeam[0],ia:0,ib:0,turn:1};
   const key=move==='Surge'?'surge':'firewall',poses=[];
   const snapshots=[];
   const observer=new MutationObserver(records=>{
    for(const {target} of records){
     const banner=target.closest('.seeker-command.rival-command');
     if(!banner||!banner.textContent.includes(name))continue;
     if(!target.dataset.sheet||target.dataset.sheet==='profile')throw Error('Missing rival animation for '+name);
     if(target.width!==512||target.height!==512)throw Error('Expected a 512px square command drawing');
     if(!banner.textContent.includes('RIVAL SEEKER'))throw Error('Missing rival instruction tag');
     if(document.querySelectorAll('.seeker-command').length!==1)throw Error('Overlapping commands');
     const pose=Number(target.dataset.pose);
     if(new DOMMatrix(getComputedStyle(target).transform).a!==-1)throw Error('Rival must face left');
     const snapshot=document.createElement('canvas');
     snapshot.width=snapshot.height=512;
     snapshot.getContext('2d').drawImage(target,0,0);
     snapshots.push(snapshot);
     poses.push(pose);
    }
   });
   observer.observe(document.body,{subtree:true,attributeFilter:['data-pose']});
   await window.ScanbornNativePvP.animate({side:'b',move,name,performed:true,frame},null,match);
   observer.disconnect();
   snapshots.forEach((snapshot,i)=>compare(snapshot,api.renderCommand(document.createElement('canvas'),look,key,poses[i]),key,poses[i]));
   if(new Set(snapshots.map(c=>c.toDataURL())).size!==6)throw Error('Expected six different drawings for '+name);
   results.push(poses);
   if(document.querySelector('.seeker-command'))throw Error('Command did not clear');
  }
  return results;
 });
 assert.deepEqual(commands,[[0,1,2,3,4,5],[0,1,2,3,4,5]],errors.join('\n'));
 // Count actual animation engine calls without replacing their behavior.
 await page.evaluate(()=>{
  const original=window.scanbornMoves.play, surge=window.scanbornSurges.play;fakePvP.visualCalls=[];
  window.scanbornMoves.play=function(...args){fakePvP.visualCalls.push(['move',args[2]]);return original.apply(this,args);};
  window.scanbornSurges.play=function(...args){fakePvP.visualCalls.push(['surge',args[1],!!document.querySelector('.seeker-command')]);return surge.apply(this,args);};
  const m=fakePvP.m,frame={a:structuredClone(m.team[0]),b:{...m.enemyTeam[0],hp:300},ia:0,ib:0,field:{weather:{key:'eclipse',until:5},hazards:{}},oa:{used:true,charge:0},ob:m.enemyOverload,turn:1};
  m.turn=2;m.enemyHp=300;m.enemyTeam[0].hp=300;m.field=frame.field;m.events=[{seq:1,side:'a',move:'Surge',name:'Ghost Lantern',note:'Cindergeist used Ghost Lantern.',damage:93,typed:true,frame}];m.eventSeq=1;m.locked=false;void fakePvP.poll();
 });
 await page.locator('.seeker-command:not(.rival-command) canvas[data-pose][data-sheet]:not([data-sheet=profile])').waitFor();
 assert.match(await page.locator('.seeker-command').textContent(),/SIGNATURE SURGECindergeist, use Ghost Lantern!/);
 assert.equal(await page.locator('#attackButton').isDisabled(),true);
 // The HUD is visually hidden during the command. Damage must still be pending.
 assert.equal(await page.locator('#enemyHealthText').textContent(),'393 / 393 HP');
 assert.ok(await page.evaluate(()=>{
  const banner=document.querySelector('.seeker-command').getBoundingClientRect();
  const buttons=document.getElementById('compactBattleControls').getBoundingClientRect();
  const enemy=document.querySelector('#enemyBattleMonster .battle-artwork').getBoundingClientRect();
  return banner.bottom<=buttons.top&&enemy.top>=banner.top&&enemy.bottom<=banner.bottom;
 }),'The command must stay on the artwork row and clear the controls');
 await page.waitForFunction(()=>fakePvP.visualCalls.some(x=>x[0]==='surge'));
 assert.deepEqual(await page.evaluate(()=>fakePvP.visualCalls.find(x=>x[0]==='surge')),['surge','Ghost Lantern',false],'A Surge must begin after the Seeker leaves');
 // The bespoke still-pose Signature Surge plays directly in the native arena.
 await page.waitForFunction(()=>{const c=document.querySelector('#playerBattleMonster .battle-still-layer');return c?.dataset.move==='Ghost Lantern'&&getComputedStyle(c).visibility==='visible';},null,{timeout:10000});
 await page.waitForFunction(()=>document.getElementById('enemyHealthText').textContent.startsWith('300 / 393 HP')&&!document.getElementById('attackButton').disabled);
 assert.ok((await page.evaluate(()=>fakePvP.visualCalls)).some(x=>x[0]==='move'&&x[1]==='Ghost Lantern'));
 // Real ordered frames show defeat before the forced replacement and prevent
 // stale turns from being submitted while animation is playing.
 await page.evaluate(()=>{
  const m=fakePvP.m,frame={a:{...m.team[0],hp:0},b:m.enemyTeam[0],ia:0,ib:0,field:m.field,oa:m.overload,ob:m.enemyOverload,turn:2};
  m.turn=3;m.hp=0;m.team[0].hp=0;m.replacement=true;m.actions=[{id:'Switch:1',group:'switch',name:'Send out Mourveil',available:true,replacement:true}];
  m.events.push({seq:2,side:'b',move:'physical',name:'Tidal Spin',damage:383,note:'Cindergeist was defeated!',frame});m.eventSeq=2;void fakePvP.poll();
 });
 await page.waitForFunction(()=>document.getElementById('playerHealthText').textContent.startsWith('0 / 383 HP'));
 await page.waitForFunction(()=>!document.getElementById('squadSwitchPanel').hidden);
 await page.locator('#squadSwitchPanel [data-pvp-action="Switch:1"]').click();
 await page.waitForFunction(()=>fakePvP.calls.some(c=>c.p_action==='replace'));
 assert.equal(await page.evaluate(()=>fakePvP.calls.filter(c=>c.p_action==='replace').at(-1).p_arg.turn),3);
 assert.deepEqual(await page.evaluate(()=>['monsterCollection','monsterInventory','monsterDiscoveryExpansion'].map(k=>localStorage.getItem(k))),storage);
 await assertMonsterField(page);
 // A final snapshot arrives before its attack, KO and result poses have played.
 await page.evaluate(()=>{
  const m=fakePvP.m;
  m.active=1;m.hp=m.team[1].hp;m.enemyHp=0;m.enemyTeam[0].hp=0;
  Object.assign(m,{phase:'done',result:'Victory',note:'Victory',locked:false,replacement:false,actions:[]});
  const frame={a:m.team[1],b:m.enemyTeam[0],ia:1,ib:0,turn:3,field:m.field,oa:m.overload,ob:m.enemyOverload};
  m.events.push({seq:3,side:'a',move:'physical',name:'Quick Strike',damage:300,frame});
  m.eventSeq=3;void fakePvP.poll();
 });
 const resultHidden=()=>page.evaluate(()=>!['pvpTimer','pvpActionStatus','battleTurnStatus'].some(id=>document.getElementById(id).textContent.includes('Victory'))&&
  document.getElementById('battleResult').style.display==='none'&&document.getElementById('pvpExitBattle').disabled);
 await page.waitForFunction(()=>document.getElementById('pvpActionStatus').textContent==='Resolving turn');
 assert.ok(await resultHidden(),'Attack must not announce the result');
 await page.waitForFunction(()=>document.getElementById('enemyHealthText').textContent.startsWith('0 /'));
 await page.waitForTimeout(1100); // Let the one-second header clock refresh during the KO.
 assert.ok(await resultHidden(),'Clock ticks must not reveal victory during defeat');
 // The native result sets the controls inert while the Scanborn finish their poses.
 await page.waitForFunction(()=>document.getElementById('battleControls').inert,null,{timeout:10000});
 await assertMonsterField(page);
 assert.ok(await resultHidden(),'Wait for the Scanborn result poses');
 assert.equal(await page.locator('body.end-focus').count(),1);
 assert.equal(await page.locator('#pair-end').count(),0);
 assert.deepEqual(await page.evaluate(()=>fakePvP.defeats),['player'],'Only the mid-battle KO plays a solo defeat');
 await assertSeekerEnding(page,'won');
 await assertMonsterField(page);
 assert.deepEqual(await page.evaluate(()=>fakePvP.commands),['rival','rival','player']);
 assert.deepEqual(await page.evaluate(()=>['pvpTimer','pvpActionStatus','battleResultTitle'].map(id=>document.getElementById(id).textContent)),['Victory','Victory','Victory']);
}));

// Two full animated matches and a return to human PvP share this timeout.
test('AI Seeker offer enters the native arena, replays boosts and replacement, then reveals the server record', {timeout:120000},()=>withNativeArena(async page=>{
 const storage=()=>page.evaluate(()=>['monsterCollection','monsterInventory','monsterDiscoveryExpansion'].map(k=>localStorage.getItem(k)));
 const initial=await storage();
 await page.evaluate(()=>{
  const f=fakePvP;
  const animate=ScanbornNativePvP.animate;
  f.cries=[];
  window.ScanbornCries={
   entrance(player,enemy){f.cries.push([player.name,enemy.name]);},
   switchIn(member,side){f.cries.push([side,member.name]);}
  };
  ScanbornNativePvP.animate=async(...args)=>{await animate(...args);f.frames.push(args[0].seq);};
  f.offer=win=>{
   const m=f.m=structuredClone(f.original);
   const ai={id:48,name:'Wren',style:'Disruptor',skill:4,look:m.opponentLook,wins:win?2:3,losses:1,draws:1,favourite:'Tidalume'};
   Object.assign(m,{id:'practice-'+win,phase:'waiting',mode:'casual',channel:'online',searchSeconds:21,aiOffer:ai,
    opponent:ai.name,level:50,enemyLevel:50,deadline:new Date(Date.now()+90000).toISOString()});
   if(win)m.enemyTeam.push(structuredClone(m.team[1]));
   else m.team.length=1;
   for(const t of [...m.team,...m.enemyTeam])t.level=50;
   m.actions=m.actions.filter(a=>a.group!=='items'&&(win||a.group!=='switch'));
   m.enemyOverload.charge=100;
   f.frames=[];
   // Return canonical events, including a four-event turn with a forced AI switch.
   const emit=(side,move,name,damage=0)=>{
    const frame=structuredClone({a:m.team[0],b:m.enemyTeam[m.enemyActive],ia:0,ib:m.enemyActive,turn:m.turn,field:m.field,oa:m.overload,ob:m.enemyOverload});
    m.events.push({seq:++m.eventSeq,side,move,name,damage,performed:true,frame});
   };
   f.respond=({p_action:action,p_arg:args})=>{
    if(action==='practice'){m.phase='active';m.ai=ai;delete m.aiOffer;}
    if(action==='boost'){
     m.locked=false;m.overload={charge:0,used:true,amplify:true};
     emit('a',args.move,'Amplify');
    }
    if(action!=='move')return;
    m.locked=false;
    if(m.turn===1){
     m.enemyOverload={charge:0,used:true,firewall:true};
     emit('b','Overload:firewall','Phase Shield');
     m.team[0].hp=m.hp=win?289:0;
     emit('b','physical','Tidal Spin',win?94:383);
    }
    if(win){
     const target=m.enemyTeam[m.enemyActive],damage=target.hp;
     target.hp=m.enemyHp=0;
     emit('a',args.move,'Soot Swipe',damage);
     if(m.turn===1){
      m.enemyActive=1;m.enemyName=m.enemyTeam[1].name;m.enemyHp=m.enemyTeam[1].hp;
      emit('b','Replacement','Mourveil');m.turn++;return;
     }
    }
    ai[win?'wins':'losses']++;
    m.phase='done';m.result=m.note=win?'Victory':'Defeat';m.actions=[];
   };
  };
  f.offer(true);window.showSection('battleSection');document.getElementById('liveSeekerArenaButton').click();
 });
 for(const win of [true,false]){
  if(!win){await page.evaluate(()=>fakePvP.offer(false));await page.locator('#arenaLoad').click();}
  await page.locator('#arenaPractice').waitFor();
  assert.equal(await page.locator('#arenaPracticeName').innerText(),'Wren');
  assert.equal(await page.locator('#arenaPracticeWins').innerText(),win?'2':'3');
  await page.locator('#arenaPractice').click();
  await page.locator('#pvpBattleHeader').waitFor();
  await assertMonsterField(page);
  assert.equal(await page.locator('#battleItemsButton').isVisible(),false);
  assert.match(await page.locator('#pvpLiveInfo').textContent(),/AI Seeker Wren · Skill 4\/5/);
  assert.equal(await page.locator('.pvp-ai-badge').isVisible(),true);
  if(win){
   for(const width of [320,430,390]){
    await page.setViewportSize({width,height:844});
    assert.ok(await page.locator('#pvpBattleHeader').evaluate(h=>h.scrollWidth<=h.clientWidth&&h.getBoundingClientRect().right<=innerWidth));
   }
   if(process.env.NATIVE_AI_SCREENSHOT)await page.screenshot({path:process.env.NATIVE_AI_SCREENSHOT});
   await page.locator('#overloadPanel summary').click();
   await page.locator('[data-overload="amplify"]').click();
   await page.locator('.seeker-command:not(.rival-command) canvas[data-pose][data-sheet]:not([data-sheet=profile])').waitFor();
   assert.match(await page.locator('.seeker-command').textContent(),/SCANNER OVERLOADAmplify!/);
   assert.equal(await page.locator('#attackButton').isDisabled(),true);
   assert.equal(await page.evaluate(()=>fakePvP.calls.find(c=>c.p_action==='boost').p_arg.move),'Overload:amplify');
   await page.waitForFunction(()=>!document.getElementById('attackButton').disabled);
   await assertMonsterField(page);
  }
  await page.locator('#attackButton').click();
  await page.locator('.seeker-command.rival-command canvas[data-pose][data-sheet]:not([data-sheet=profile])').waitFor();
  assert.match(await page.locator('.seeker-command.rival-command').textContent(),/AI SEEKERPhase Shield/);
  assert.equal(await page.locator('.pvp-ai-badge').isVisible(),true);
  assert.equal(await page.locator('#attackButton').isDisabled(),true);
  if(win){
   await page.waitForFunction(()=>document.getElementById('enemyHealthText').textContent.startsWith('0 /'));
   await page.waitForFunction(()=>document.getElementById('enemyHealthText').textContent.startsWith('379 /')&&!document.getElementById('attackButton').disabled);
   assert.deepEqual(await page.evaluate(()=>fakePvP.frames),[1,2,3,4,5]);
   assert.deepEqual(await page.evaluate(()=>fakePvP.cries),[['Cindergeist','Tidalume'],['enemy','Mourveil']]);
   await assertMonsterField(page);
   await page.locator('#attackButton').click();
  }
  await page.waitForFunction(()=>document.getElementById('battleControls').inert);
  await assertMonsterField(page);
  assert.equal(await page.locator('#pvpActionStatus').innerText(),'Resolving turn');
  assert.equal(await page.locator('#battleResult').isVisible(),false);
  assert.equal(await page.locator('#pvpExitBattle').isDisabled(),true);
  await assertSeekerEnding(page,win?'won':'lost');
  await assertMonsterField(page);
  assert.deepEqual(await page.evaluate(()=>fakePvP.commands.splice(0)),win?['player','rival']:['rival']);
  assert.equal(await page.locator('#battleResultTitle').textContent(),win?'Victory':'Defeat');
  assert.equal(await page.locator('#battleResultContext').textContent(),'AI Seeker · Wren · Skill 4/5');
  await page.waitForFunction(()=>{
   const record=document.querySelector('.pvp-ai-record')?.getBoundingClientRect();
   return record&&record.top>=0&&record.bottom<=innerHeight;
  });
  assert.equal(await page.locator('.pvp-ai-record').textContent(),'Your record vs Wren 3 wins · '+(win?'1 loss':'2 losses')+' · 1 draw');
  assert.match(await page.locator('#battleResultOverview').textContent(),/no rewards.*rating/);
  assert.deepEqual(await storage(),initial);
  await page.locator('#battleAgainButton').click();
  await page.locator('#liveSeekerLobby').waitFor();
  assert.equal(await page.locator('.pvp-ai-badge').count(),0);
 }
 // A follow-on human battle must restore the normal header and controls.
 await page.evaluate(()=>{fakePvP.respond=null;fakePvP.m=structuredClone(fakePvP.original);});
 await page.locator('#arenaLoad').click();
 await page.locator('#pvpBattleHeader').waitFor();
 assert.equal(await page.locator('#pvpLiveInfo').textContent(),'Competitive · Unranked · Friend · Test rival');
 assert.equal(await page.locator('#battleItemsButton').isVisible(),true);
}));

test('Founders matches display server ratings for AI, human and recovered results without granting rewards', {timeout:60000},()=>withNativeArena(async page=>{
 const saved=()=>page.evaluate(()=>['monsterCollection','monsterInventory','monsterDiscoveryExpansion'].map(k=>localStorage.getItem(k)));
 const before=await saved();
 await page.evaluate(()=>{
  const f=fakePvP;
  f.season={rankingEnabled:true,season:'Founders',standing:{rating:1189,tier:'Gold',rank:166}};
  Object.assign(f.m,{channel:'online',season:'Founders',ranked:true,rating:1189,rank:166,tier:'Gold',opponentRating:1214,deadline:new Date(Date.now()+90000).toISOString(),
   ai:{id:44,name:'Ines',skill:3,rating:1214,tier:'Platinum'},opponent:'Ines'});
  window.showSection('battleSection');document.getElementById('liveSeekerArenaButton').click();
 });
 await page.locator('#pvpBattleHeader[data-founders]').waitFor();
 assert.match(await page.locator('#pvpLiveInfo').textContent(),/Ranked AI Seeker Ines · 1,214/);
 assert.match(await page.locator('#moveHint').textContent(),/Founders Season · Gold · Your rating 1,189/);
 assert.equal(await page.locator('#battleItemsButton').isEnabled(),true);
 for(const width of [320,390]){
  await page.setViewportSize({width,height:844});
  assert.ok(await page.locator('#pvpBattleHeader').evaluate(el=>el.scrollWidth<=el.clientWidth));
 }
 await page.evaluate(()=>{
  Object.assign(fakePvP.m,{phase:'done',result:'Victory',ratingDelta:12,rating:1201,tier:'Platinum',rank:128,
   ratingNote:'Reduced points for a repeat opponent.',actions:[],note:'Battle complete.'});
  void fakePvP.poll();
 });
 await page.waitForFunction(()=>document.querySelector('#pvpActionStatus').textContent==='Resolving turn');
 assert.equal(await page.locator('.pvp-founders-result').count(),0);
 await assertSeekerEnding(page,'won');
 await page.waitForFunction(()=>{
  const card=document.querySelector('.pvp-founders-result')?.getBoundingClientRect();
  return card&&card.top>=0&&card.bottom<=innerHeight;
 });
 const scores=()=>page.locator('.pvp-founders-result strong').allTextContents();
 assert.deepEqual(await scores(),['1,201','+12','#128','Platinum']);
 assert.equal(await page.locator('#pvpTimer').textContent(),'Founders Season');
 assert.match(await page.locator('#battleResultContext').textContent(),/Founders Season · AI Seeker Ines/);
 assert.match(await page.locator('.pvp-rating-note').textContent(),/repeat opponent/);
 assert.match(await page.locator('#battleResultOverview').textContent(),/no EXP, coins or items/);
 assert.equal(await page.locator('.pvp-ai-record,.battle-result-metric').count(),0);
 for(const [outcome,delta] of [['Defeat',-15],['Draw',0]]){
  await page.locator('#battleAgainButton').click();
  await page.locator('#liveSeekerLobby').waitFor();
  await page.evaluate(([result,ratingDelta])=>{
   fakePvP.m={...structuredClone(fakePvP.original),id:result,channel:'online',phase:'done',season:'Founders',
    result,ratingDelta,ranked:true,rating:0,tier:'Bronze',rank:null,opponent:'<img src=x>',opponentRating:1001,actions:[]};
  },[outcome,delta]);
  await page.locator('#arenaLoad').click();
  await page.locator('#battleResult').waitFor({timeout:3000});
  assert.equal(await page.locator('body.end-focus,#pair-end').count(),0,'A recovered result opens immediately');
  assert.deepEqual(await scores(),['0',String(delta),'Unplaced','Bronze']);
  assert.equal(await page.locator('#pvpLiveInfo').textContent(),'Ranked <img src=x> · 1,001');
  assert.equal(await page.locator('#pvpLiveInfo img,#battleResultContext img,.pvp-ai-badge,.pvp-rating-note').count(),0);
 }
 assert.deepEqual(await saved(),before);
}));

test('club results respect ties, reduced motion and cancellation on a new battle', {timeout:45000},()=>withNativeArena(async page=>{
 const immediate=await page.evaluate(()=>{
  window.showSection('battleSection');
  const view=ScanbornOnlineBattleView.create(ScanbornNativePvP,()=>{throw Error('Early dismissal')});
  fakePvP.club=(id,result)=>{
   const m={...structuredClone(fakePvP.original),id,mode:'casual',channel:'club',clubCup:true,clubWar:true,opponent:'Luma'};
   m.opponentLook.avatarV4.choices={sex:1,hair:3,hairColor:4,jacket:3,skinColor:3,eyeColor:5,
     headgear:'goggles',gloves:'fingerless',waist:'pouch',neck:'scarf'};
   if(!view.present(m))throw Error('Club battle did not mount');
   if(!result)return;
   const done={...m,result,phase:'done',actions:[]};
   view.present(done);view.present(done);
   return !document.querySelector('body.end-focus,#pair-end')&&document.getElementById('battleResult').style.display==='block'
     &&!document.getElementById('pvpExitBattle').disabled&&document.getElementById('battleResultTitle').textContent===result;
  };
  const tie=fakePvP.club('tie','Draw');
  document.documentElement.classList.add('scanborn-reduced-motion');
  const reduced=fakePvP.club('reduced','Victory');
  document.documentElement.classList.remove('scanborn-reduced-motion');
  return [tie,reduced];
 });
 assert.deepEqual(immediate,[true,true]);
 await page.evaluate(()=>fakePvP.club('leaving','Defeat'));
 await page.locator('#pair-end[data-outcome="lost"][data-rival="true"]').waitFor();
 assert.deepEqual(await page.evaluate(()=>performance.getEntriesByType('resource')
  .map(e=>new URL(e.name).pathname).filter(p=>p.startsWith('/assets/seeker/end/')&&p.endsWith('.webp')).sort()),
  ['/assets/seeker/end/jl.webp','/assets/seeker/end/nw.webp'],'The player loses and the saved rival wins');
 await page.evaluate(()=>{
  document.getElementById('battleAgainButton').click();
  fakePvP.club('next');
 });
 await page.waitForFunction(()=>!document.querySelector('body.end-focus,#pair-end')&&!document.getElementById('attackButton').disabled);
 assert.equal(await page.locator('#battleResult').isVisible(),false);
 assert.equal(await page.locator('#pvpActionStatus').innerText(),'Your turn — choose a move');
}));

// Mount the original 52 creature renderers in the actual online arena, using
// small independent batches to avoid accumulating canvas textures in one page.
// This is an integration smoke test; it does not judge the visual aesthetics
// of each bespoke rig or substitute for a physical iPhone animation review.
test('all 52 original creature artworks and motion renderers load on both sides of native PvP', {timeout:360000}, async()=>{
 const catalog=await readFile(new URL('tests/pvp/combat-rules-fixture.sql',root),'utf8');
 const roster=[...catalog.matchAll(/insert into private\.wild_species_identity values\('138\.10\.1','([^']+)','([^']+)',\d+,\d+,array\[([^\]]+)\],'([^']+)',array\[([^\]]+)\]/g)].map((m,i)=>({name:m[1]==='Luminox'?'Luminala':m[1],familyId:m[2],elements:m[3].match(/'([^']+)'/g).map(x=>x.slice(1,-1)),role:m[4],passive:m[5].match(/'([^']+)'/)[1],level:50,rarity:'Rare',hp:180,maxHp:180,signal:100,stages:{},personalityIndex:0,guard:false,shield:false,ix:i}));
 assert.equal(roster.length,52);
 const assetProblems=[],errors=[];
 const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://localhost').pathname;
  if(path==='/'){res.writeHead(200,{'Content-Type':'text/html'});res.end(html);return;}
  if(!/^\/[a-zA-Z0-9_./-]+$/.test(path)||path.includes('..')||!types[extname(path)]){res.writeHead(404);res.end();return;}
  try{const data=await readFile(new URL(path.slice(1),root));res.writeHead(200,{'Content-Type':types[extname(path)]});res.end(data);}catch{res.writeHead(404);res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await pw.launch({headless:true,executablePath:await chromium.executablePath(),args:[...chromium.args,'--disable-gpu']});
 try{
  // Each of the 52 appears once on each side (rotation swaps the same two
  // fighters). Validate lazy rig mounting, then invoke the actual attack,
  // reaction, guard and defeat API against that mounted pair.
  for(let start=Number(process.env.NATIVE_RIG_START||0);start<Math.min(Number(process.env.NATIVE_RIG_END||roster.length),roster.length);start+=8){
   const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
   await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
   page.on('console',msg=>{if(msg.type()==='warning'&&/animation unavailable|static fallback|Battle pose fallback/i.test(msg.text()))assetProblems.push(msg.text());});
   await page.goto(origin+'/?guest=1');
   await page.waitForFunction(()=>window.fakePvP?.ready&&window.ScanbornNativePvP&&window.ScanbornArtwork);
   const mounted=await page.evaluate(()=>window.ScanbornNativePvP.mount(fakePvP.m));assert.equal(mounted,true);
   for(let i=start;i<Math.min(start+8,Number(process.env.NATIVE_RIG_END||roster.length),roster.length);i+=2){
    for(const flip of [false,true]){
     const a=roster[i+Number(flip)],b=roster[i+Number(!flip)];
     const loaded=await page.evaluate(async({a,b})=>{
      const m=fakePvP.m,frame={a,b,ia:a.ix,ib:b.ix,turn:1,field:{hazards:{}},oa:m.overload,ob:m.enemyOverload};
      window.ScanbornNativePvP.frame(frame,m);
      return Promise.all([window.ScanbornArtwork.loadMotion(a.name),window.ScanbornArtwork.loadMotion(b.name)]);
     },{a,b});
     assert.deepEqual(loaded,[true,true],a.name+' vs '+b.name+' lazy renderer');
     try{
      await page.waitForFunction(({a,b})=>[['player',a],['enemy',b]].every(([side,m])=>{const host=document.getElementById(side+'BattleMonster'),art=host.querySelector('.battle-artwork'),img=art?.querySelector('img');return img?.alt===m.name&&img.naturalWidth>0&&(m.name==='Emberfang'?(()=>{const pose=art.querySelector('.emberfang-still-layer[data-pose]');return !!pose&&getComputedStyle(pose).visibility==='visible'&&getComputedStyle(pose).backgroundImage!=='none';})():(()=>{const pose=art.querySelector('.battle-still-layer[data-pose]');return !!pose&&getComputedStyle(pose).visibility==='visible'&&getComputedStyle(img).visibility==='hidden'&&pose.width>0&&pose.height>0;})());}),{a,b},{timeout:30000,polling:100});
     }catch(e){const details=await page.evaluate(()=>['player','enemy'].map(side=>{const h=document.getElementById(side+'BattleMonster');return {side,text:h.innerText,visible:!document.hidden,art:h.querySelector('.battle-artwork')?.outerHTML.slice(0,1800),images:[...h.querySelectorAll('img')].map(i=>({alt:i.alt,src:i.getAttribute('src'),loaded:i.naturalWidth})),canvas:h.querySelectorAll('canvas').length};}));throw Error('Original artwork or motion renderer did not mount: '+a.name+' vs '+b.name+' '+JSON.stringify(details)+' ('+e.message+')');}
     // Existing renderer hooks perform the same transitions as an online move,
     // and remain cosmetic: the visual snapshot is never a player save.
     await page.evaluate(async({a,b})=>{
      const m=fakePvP.m,frame={a,b,ia:a.ix,ib:b.ix,turn:1};
      await window.ScanbornNativePvP.animate({side:'a',move:'physical',name:'Quick Strike',damage:10,frame},null,m);
      await window.ScanbornNativePvP.animate({side:'b',move:'Guard',name:'Guard',damage:0,frame},null,m);
      window.ScanbornNativePvP.defeat('enemy',b.name);
     },{a,b});
    }
   }
   await ctx.close();
   console.log('Original creature rig pairs smoke-tested through roster member',Math.min(start+8,roster.length));
  }
  assert.deepEqual(errors,[]);assert.deepEqual(assetProblems,[]);
 }finally{await browser.close();await new Promise(r=>server.close(r));}
});

test('Seeker endings draw six distinct cels for both outcomes across every hairstyle and jacket', {timeout:120000},()=>withNativeArena(async page=>{
 const count=await page.evaluate(async()=>{
  const canvas=document.createElement('canvas');
  canvas.width=144;canvas.height=160;
  const g=canvas.getContext('2d',{willReadFrequently:true});
  const api=ScanbornSeekerAvatar;
  const hats=['none','goggles','cap','headband','headset'];
  let count=0;
  // Cross the full garment and hair matrix, rotating all six palettes,
  // accessory slots and off-camera choices through both body types.
  for(const sex of [0,1])for(const won of [true,false])for(let jacket=0;jacket<6;jacket++){
   for(let hair=0;hair<6;hair++){
    const look=api.normalize({sex,hair,jacket,skinColor:hair,hairColor:jacket,eyeColor:(hair+jacket)%6,
      headgear:hats[(hair+jacket)%5],gloves:hair%2?'fingerless':'none',neck:jacket%2?'scarf':'none',
      waist:(hair+jacket)%2?'pouch':'none',wrist:hair%2?'scanner':'none',trousers:jacket,boots:hair});
    const before=JSON.stringify(look);
    const {draw}=await ScanbornSeekerPoses.loadEnding(look,won);
    const stamps=new Set();
    for(let frame=0;frame<6;frame++){
     g.clearRect(0,0,144,160);
     g.save();g.translate(72,160);draw(g,frame,142);g.restore();
     const pixels=g.getImageData(0,0,144,160).data;
     let head=0,torso=0,stamp=0;
     for(let i=0;i<pixels.length;i+=4){
      if(pixels[i+3]<100)continue;
      if(i<144*46*4)head++;
      if(i>144*83*4)torso++;
      stamp=(Math.imul(stamp,31)+i+pixels[i])|0;
     }
     if(head<125||torso<600)throw Error('Incomplete Seeker '+[sex,jacket,hair,won,frame]);
     stamps.add(stamp);
     count++;
    }
    if(stamps.size!==6||before!==JSON.stringify(look))throw Error('Duplicated frame or mutated profile '+before);
   }
  }
  return count;
 });
 assert.equal(count,864);
}));

test('custom Seeker has continuous skin between the jaw and collar in all twelve ending poses',()=>withNativeArena(async page=>{
 const defects=await page.evaluate(async()=>{
  const canvas=document.createElement('canvas');
  canvas.width=720;canvas.height=820;
  const g=canvas.getContext('2d',{willReadFrequently:true});
  g.setTransform(2,0,0,2,360,806);
  const look=ScanbornSeekerAvatar.normalize({sex:0,hair:0,headgear:'headband',eyeColor:3,jacket:5});
  // Neck centres in the original 403-unit pose space for the purple jacket.
  // Probe exposed skin clear of the jaw, hair and collar, including the bow.
  const centres=[
   [[177,110],[184,106],[211,123],[180,97],[170,103],[184,110]],
   [[182,110],[178,107],[184,116],[197,120],[203,137],[193,126]]
  ];
  const failed=[];
  for(const [side,poses] of centres.entries()){
   const {draw}=await ScanbornSeekerPoses.loadEnding(look,side===0);
   for(const [frame,[x,y]] of poses.entries()){
    g.clearRect(-180,-403,360,410);
    draw(g,frame,403);
    const strip=g.getImageData(2*(x-6),2*(y-16),5,88).data;
    let gap=false,ink=0;
    for(let i=0;i<strip.length;i+=4){
     const row=Math.floor(i/20);
     if(strip[i+3]<240)gap=true;
     // The old diagonal cut drew a second dark outline through the neck.
     if(row>=48&&row<74&&strip[i]<140)ink++;
    }
    if(gap||ink>=3)failed.push({outcome:side?'defeat':'victory',frame,gap,ink});
   }
  }
  return failed;
 });
 assert.deepEqual(defects,[]);
}));
