import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(new URL('./gifting/package.json',import.meta.url));
const {chromium}=require('playwright');
const chrome=require('@sparticuz/chromium').default;
const browser=await chromium.launch({headless:true,executablePath:await chrome.executablePath(),args:chrome.args});
try {
 const page=await browser.newPage({viewport:{width:355,height:650},isMobile:true,deviceScaleFactor:2,hasTouch:true});
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const stage=html.slice(html.indexOf('<div class="battle-stage-3d">'),html.indexOf('<div id="easyBattleControls"'));
 await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><main class="game"><section id="battleSection" style="display:block"><div id="battleArena" data-secure-wild="true" style="display:block">'+stage+'<div id="nativeExtra"><button>Offline only</button></div><div id="secureWildBattlePanel" data-combat="true"></div></div><details class="affinity-guide"><summary>Guide</summary></details></section></main>');
 for(const file of ['style.css','battle-focus.css'])await page.addStyleTag({content:readFileSync(new URL('../'+file,import.meta.url),'utf8')});
 const asModule=path=>'data:text/javascript;base64,'+Buffer.from(readFileSync(new URL('../'+path,import.meta.url),'utf8')).toString('base64');
 const result=await page.evaluate(async ({visuals,panel})=>{
   const {createWildBattleVisuals}=await import(visuals);
   const {renderWildBattlePanel}=await import(panel);
   const root=document.getElementById('secureWildBattlePanel'), stage=document.querySelector('.battle-stage-3d');
   const calls=[], motions=[];
   const cries=[];
   window.ScanbornCries={
     entrance(player,enemy){cries.push([player.name,enemy.name]);},
     switchIn(member,side){cries.push([side,member.name,member.radiant]);}
   };
   const endings=[], prepared=[];
   let release,current;
   const seekerEnding={
     prepare(won){prepared.push(won)},
     play(won,isCurrent){
       endings.push(won);current=isCurrent;
       return new Promise(resolve=>{release=resolve});
     },
     cancel(){release();endings.push('cancel')}
   };
   const presentation=createWildBattleVisuals({document,win:window,seekerEnding,artwork(m,side){const a=document.createElement('div');a.className='creature-artwork battle-artwork';a.dataset.battleSide=side;const img=document.createElement('img');img.alt=m.name;img.width=130;img.height=130;img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="130" height="130"><circle cx="65" cy="65" r="45" fill="teal"/></svg>');a.append(img);return a;},moveLabel:(m,k)=>k,types:()=>['water'],loadMotion:name=>motions.push(name)});
   const combat={level:50,role:'support',elements:['water'],moves:['physical','slam','energy','breaker']};
   const state={phase:'player_action',playerCombat:combat,enemyCombat:combat,playerSpecies:'Smokewraith',enemySpecies:'Aquavelle',playerHP:100,playerMaxHP:100,enemyHP:100,enemyMaxHP:100,playerSignal:30,enemySignal:20};
   const view={capabilities:['field','tactic','special'],encounter:{id:'test'},battle:{state,status:'active',turn_number:1},busy:false};
   const client={action(...args){calls.push(args);},refresh(){calls.push(['refresh']);}};
   const draw=()=>renderWildBattlePanel({root,client,view,execute:fn=>fn(),moveLabel:(m,k)=>k,specialLabel:()=> 'Healing Wave',presentation});
   draw();
   const shield=()=>Array.from(root.querySelectorAll('button')).find(b=>b.textContent.startsWith('Shield Capsule'));
   state.battleItemStock={shield:2};
   draw();
   if(shield().disabled)throw Error('Ready shield must be selectable');
   state.playerShield=true;
   draw();
   if(!shield().disabled)throw Error('Active shield must not stack');
   const art=stage.querySelector(".battle-artwork"), mutationRecords=[];
   const observer=new MutationObserver(records=>mutationRecords.push(...records));observer.observe(root,{childList:true});
   draw();await Promise.resolve();observer.disconnect();
   const stableStage=art===stage.querySelector(".battle-artwork")&&!mutationRecords.some(r=>Array.from(r.removedNodes).includes(stage));
   const nativeLook=!!root.querySelector(".secure-field")&&!!root.querySelector(".secure-tactics")&&!!root.querySelector('[data-battle-control="special"]')&&getComputedStyle(root.querySelector('[data-battle-control="attack"]')).backgroundImage.includes('163, 59, 66');

   const moves=root.querySelector('.secure-wild-actions');
   const switchControl=moves.querySelector('[data-battle-control="switch"]');switchControl.click();
   const menuOpen=switchControl.getAttribute('aria-expanded')==='true'&&!root.querySelector('.secure-battle-options').hidden;
   // Close through the visible switch menu rather than the underlying grid.
   const closeButton=Array.from(root.querySelectorAll('.secure-menu-close')).find(b=>b.textContent==='Close switch menu');
   closeButton.click();
   const menuClosed=switchControl.getAttribute('aria-expanded')==='false'&&root.querySelector('.secure-battle-options').hidden;
   const first=moves.querySelector('button');first.click();
   const before={menuOpen,menuClosed,stableStage,nativeLook,nativeInArena:stage.closest('#battleArena')!==null,actionInStage:moves.parentNode===stage,oneActionGroup:root.querySelectorAll('.secure-wild-actions').length===1,offlineHidden:getComputedStyle(document.getElementById('battleControls')).display==='none'&&getComputedStyle(document.getElementById('nativeExtra')).display==='none',movesBottom:moves.getBoundingClientRect().bottom,scrollWidth:document.documentElement.scrollWidth,viewport:innerWidth,calls,motions};
   // A confirmed final action must not remove Field/Tactics or move the
   // original stage before its terminal animation completes.
   const stageTop=stage.getBoundingClientRect().top;
   const enemyRig=stage.querySelector('#enemyBattleMonster .battle-artwork');
   const utility=root.querySelector('.secure-battle-utility');
   state.enemyHP=0;view.battle.status='won';
   view.receipt={outcome:'won',coins:20,seekerXP:10};
   draw();presentation.finish(view);
   const terminalStable=stage.getBoundingClientRect().top===stageTop&&
     root.querySelector('.secure-battle-utility')===utility&&utility.inert&&
     enemyRig===stage.querySelector('#enemyBattleMonster .battle-artwork')&&
     stage.querySelector('.secure-wild-actions').inert&&
     getComputedStyle(root.querySelector('.secure-wild-result')).visibility==='hidden';
   draw();presentation.finish(view);
   const repeatStable=stage.getBoundingClientRect().top===stageTop&&
     enemyRig===stage.querySelector('#enemyBattleMonster .battle-artwork')&&
     getComputedStyle(root.querySelector('.secure-wild-result')).visibility==='hidden';
   if(endings.length||prepared.length!==1)throw Error('Seeker must wait for both Scanborn');
   await new Promise(resolve=>setTimeout(resolve,3700));
   draw();presentation.finish(view);
   if(endings.length!==1||!endings[0]||!current()||getComputedStyle(root.querySelector('.secure-wild-result')).visibility!=='hidden')
     throw Error('Settlement redraw must keep the live victory and the result lock');
   release();await Promise.resolve();
   const resultVisible=getComputedStyle(root.querySelector('.secure-wild-result')).visibility==='visible'&&
     stage.getBoundingClientRect().top===stageTop&&!stage.querySelector('.secure-wild-actions');
   presentation.restore();
   draw();presentation.finish(view);
   if(current()||prepared.length!==1||motions.length!==2||stage.dataset.wildFinalMotion)
     throw Error('Restored receipt must not reload artwork or replay the ending');
   if(cries.length!==1)throw Error('Redraws and settled receipts cannot replay cries');
   const firstMotions=motions.slice();
   // Exercise the opposite result with an interrupted presentation.
   view.encounter.id='loss';view.battle.status='active';view.receipt=null;
   state.enemyHP=100;draw();
   state.activeSquadIndex=1;state.playerCombat={...combat,radiant:true};draw();draw();
   state.playerHP=0;view.battle.status='lost';draw();
   const schedule=window.setTimeout;
   let afterPoses;
   window.setTimeout=(fn,ms)=>ms===3600?(afterPoses=fn,0):schedule(fn,ms);
   presentation.finish(view);
   window.setTimeout=schedule;
   const ending=afterPoses();
   if(endings.length!==2||endings[1]!==false||!current())throw Error('Missing wild defeat');
   presentation.restore();
   await ending;
   if(current()||endings[2]!=='cancel'||stage.dataset.wildFinalMotion)throw Error('Stale defeat on a restored stage');
   return {...before,cries,motions:firstMotions,terminalStable,repeatStable,resultVisible,restored:stage.parentNode.id==='battleArena',removedActions:!stage.querySelector('.secure-wild-actions')};
 },{visuals:asModule('wild-battle-visuals.mjs'),panel:asModule('wild-battle-panel.mjs')});
 assert.ok(result.menuOpen&&result.menuClosed&&result.stableStage&&result.nativeLook&&result.nativeInArena&&result.actionInStage&&result.oneActionGroup&&result.offlineHidden&&result.terminalStable&&result.repeatStable&&result.resultVisible&&result.restored&&result.removedActions,JSON.stringify(result));
 assert.deepEqual(result.calls,[['core','physical']]);
 assert.deepEqual(result.motions,['Smokewraith','Aquavelle']);
 assert.deepEqual(result.cries,[['Smokewraith','Aquavelle'],['Smokewraith','Aquavelle'],['player','Smokewraith',true]]);
 assert.ok(result.scrollWidth<=result.viewport,JSON.stringify(result));
 assert.ok(result.movesBottom<=650,JSON.stringify(result));
 console.log('Wild battle mobile layout, server-only controls, motion loading and restoration passed:',result);
 // PvP shares the native stage, but a completed RPC snapshot must not
 // remove the top panels or reflow the live header while effects play.
 await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><main class="game"><section id="battleSection" style="display:block"></section></main>');
 await page.evaluate(html=>{
   const source=new DOMParser().parseFromString(html,'text/html');
   document.getElementById('battleSection').append(source.querySelector('#battleArena'));
   document.getElementById('battleArena').style.display='block';
   for(const style of source.querySelectorAll('style'))document.head.append(style);
 },html);
 for(const file of ['style.css','battle-focus.css'])await page.addStyleTag({content:readFileSync(new URL('../'+file,import.meta.url),'utf8')});
 await page.addScriptTag({content:readFileSync(new URL('../online-battle-view.js',import.meta.url),'utf8')});
 const online=await page.evaluate(()=>{
   const stage=document.querySelector('.battle-stage-3d'),utility=document.getElementById('battleUtility');
   const row={name:'Emberfang',familyId:'fire',hp:100,maxHp:100};
   const match={id:'test-pvp',phase:'active',seat:'a',mode:'competitive',channel:'friend',opponent:'Fixture Opponent',turn:3,eventSeq:0,team:[row],enemyTeam:[row],active:0,enemyActive:0,actions:[],field:{},overload:{}};
   const controller=window.ScanbornOnlineBattleView.create({mount:()=>true,frame(){},result(){},unmount(){}},()=>{});
   controller.present(match);
   const top=stage.getBoundingClientRect().top;
   const headerHeight=document.getElementById('pvpBattleHeader').getBoundingClientRect().height;
   controller.present({...match,phase:'done',result:'Victory',actions:[]});
   controller.setBusy(false,false);
   const stable=Math.abs(stage.getBoundingClientRect().top-top)<1&&utility.inert&&
     Math.abs(document.getElementById('pvpBattleHeader').getBoundingClientRect().height-headerHeight)<1&&
     !document.getElementById('overloadPanel').hidden&&!document.getElementById('fieldMenu').hidden&&!document.getElementById('turnTactics').hidden;
   controller.stop();
   return {stable,headerReset:!document.getElementById('pvpBattleHeader').style.height};
 });
 assert.ok(online.stable&&online.headerReset,JSON.stringify(online));
 console.log('Online terminal snapshot retained the battlefield and header:',online);

 // Run the production overload handler with actual Seeker layers on a narrow viewport.
 const mobile=await browser.newPage({viewport:{width:355,height:650},isMobile:true,hasTouch:true});
 let outage=false,failedAssets=0;
 await mobile.route('https://scanborn.test/**',route=>{
   const path=new URL(route.request().url()).pathname;
   if(/^\/assets\/seeker\/(?:[\w-]+\/)*[\w-]+\.(webp|png)$/.test(path)){
     if(outage){failedAssets++;return route.abort('failed');}
     return route.fulfill({contentType:path.endsWith('.png')?'image/png':'image/webp',body:readFileSync(new URL('..'+path,import.meta.url))});
   }
   return route.fulfill({contentType:'text/html',body:'<meta name="viewport" content="width=device-width,initial-scale=1"><div id="battleArena" style="display:block"><div id="battleUtility">'+html.match(/<details id="overloadPanel"[\s\S]*?<\/details>/)[0]+'</div><div class="battle-stage-3d" style="height:240px"><div id="playerBattleMonster"></div><div id="enemyBattleMonster"></div></div></div>'});
 });
 await mobile.goto('https://scanborn.test/');
 for(const file of ['style.css','battle-focus.css'])await mobile.addStyleTag({content:readFileSync(new URL('../'+file,import.meta.url),'utf8')});
 for(const file of ['seeker-poses.js','seeker-avatar.js'])await mobile.addScriptTag({content:readFileSync(new URL('../'+file,import.meta.url),'utf8')});
 const game=readFileSync(new URL('../script.js',import.meta.url),'utf8');
 await mobile.addScriptTag({content:`
 let currentBattle={player:{name:'Riptalon'},enemy:{name:'Emberfang'},playerHP:30,playerMaxHP:100,enemyHP:100,overload:{charge:100},turn:1},battleFinished=false,pacedBattle=null,expansion={profile:{}},battleLog={},calls=[],soundEnabled=false;
 const lockBattleTurn=b=>pacedBattle=b,unlockBattleTurn=()=>pacedBattle=null,playerConditionAllowsAction=()=>true,moveElement=()=>'',getMoveDamage=()=>1,applyPlayerAttack=()=>calls.push('damage'),moveVisual=()=>{},updateBattleSignals=()=>{};
 window.scanbornSurges={play:(a,m,x,y,z,done)=>{calls.push(m);done();return true}};
 `+game.slice(game.indexOf('const surgeBook='),game.indexOf('function renderField(b,active)'))});
 await mobile.evaluate(async()=>{
   const choices={sex:0,hair:3,hairColor:2,skinColor:0,jacket:1,trousers:1,boots:1};
   expansion.profile={avatarV4:{version:1,choices}};
   await ScanbornSeekerAvatar.loadAssets({...choices,wrist:'scanner'});
 });
 // A missing battle sheet must preserve the profile, finish the turn and
 // release input. Restoring the same URL should animate on the next turn.
 outage=true;
 await mobile.evaluate(()=>document.querySelector('[data-overload=surge]').click());
 await mobile.waitForSelector('.seeker-command canvas[data-sheet=profile][data-pose="0"]',{timeout:3000});
 assert.ok(failedAssets>0);
 await mobile.waitForFunction(()=>calls.length===2);
 assert.deepEqual(await mobile.evaluate(()=>[calls,!!pacedBattle,!!document.querySelector('.seeker-command')]),[['Cyclone Dive','damage'],false,false]);
 outage=false;
 await mobile.evaluate(async()=>{
   calls.length=0;
   currentBattle.overload={charge:100};
   await ScanbornSeekerAvatar.loadCommand({...expansion.profile.avatarV4.choices,wrist:'scanner'});
 });
 await mobile.evaluate(()=>{
   overloadPanel.open=true;
   const btn=document.querySelector('[data-overload=surge]');
   if(btn.offsetWidth<1.8*document.querySelector('[data-overload=heal]').offsetWidth)throw Error('Ultimate must occupy the full row');
   btn.click();btn.click();
 });
 await mobile.waitForSelector('.seeker-command canvas[data-sheet]:not([data-sheet=profile])[data-pose]',{timeout:3000});
 assert.match(await mobile.locator('.seeker-command').textContent(),/Riptalon, use Cyclone Dive!/);
 assert.equal(await mobile.evaluate(()=>calls.length),0);
 await mobile.waitForFunction(()=>calls.length===2);
 assert.deepEqual(await mobile.evaluate(()=>[calls,currentBattle.overload.charge,!!pacedBattle]),[['Cyclone Dive','damage'],0,false]);
 const gestures=await mobile.evaluate(async()=>{
   const api=window.ScanbornSeekerAvatar,endings=new Set(),drawings=new Set();
   for(const key of ['amplify','heal','firewall','reboot','disrupt','surge']){
     const poses=[],draws=[];
     // Record every paint, including any the renderer might perform between
     // pose changes. The command should hold its still until the next cue.
     window.ScanbornSeekerAvatar={...api,renderCommand(canvas,look,power,index){
       draws.push(index);
       return api.renderCommand(canvas,look,power,index);
     }};
     const observer=new MutationObserver(records=>{
       for(const {target} of records){
         if(!target.dataset.sheet||target.dataset.sheet==='profile')continue;
         poses.push(target.dataset.pose);
         if(key==='amplify')drawings.add(target.toDataURL());
         if(target.dataset.pose==='5')endings.add(target.toDataURL());
       }
     });
     observer.observe(playerBattleMonster.parentElement,{subtree:true,attributeFilter:['data-pose']});
     // Exercise the same tap, point and exit with no intermediate frames.
     const raf=window.requestAnimationFrame;
     if(key==='reboot')window.requestAnimationFrame=()=>0;
     try{
       const duration=seekerCommand(key,currentBattle.player,playerBattleMonster);
       await new Promise(resolve=>setTimeout(resolve,duration+40));
     }finally{
       window.requestAnimationFrame=raf;
       window.ScanbornSeekerAvatar=api;
       observer.disconnect();
     }
     if(poses.join(',')!=='0,1,2,3,4,5'||document.querySelector('.seeker-command'))throw Error('Incomplete poses for '+key);
     if(draws.join(',')!==poses.join(','))throw Error('Extra or interpolated drawings for '+key);
   }
   return {drawings:drawings.size,endings:endings.size};
 });
 assert.deepEqual(gestures,{drawings:6,endings:6});
 // Exercise the actual compositor separately from the timers. Hold colours
 // constant across the haircut/jacket grid so an ignored choice is visible.
 const variants=await mobile.evaluate(async()=>{
   const api=window.ScanbornSeekerAvatar,canvas=document.createElement('canvas');
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   const six=[0,1,2,3,4,5],byPose=six.map(()=>new Set());
   async function draw(choices,poses){
     const look=api.fromProfile({avatarV4:{version:1,choices}});
     await api.loadCommand(look);
     return poses.map(pose=>{
       api.renderCommand(canvas,look,'amplify',pose);
       const id=JSON.stringify(choices)+' pose '+pose;
       if(!canvas.dataset.sheet||canvas.dataset.sheet==='profile'||canvas.width!==512||canvas.height!==512)throw Error('Missing command for '+id);
       // Retain a small pixel signature instead of hundreds of full images.
       const data=ctx.getImageData(0,0,512,512).data;
       let r=0,g=0,b=0,opaque=0,reach=0;
       for(let i=0;i<data.length;i+=4){
         if(data[i+3]<128)continue;
         opaque++;
         r+=data[i];g+=data[i+1];b+=data[i+2];
         if((i/4)%512>=384)reach++;
       }
       if(opaque<10000)throw Error('Empty frame for '+id);
       return {pixels:[r,g,b,opaque].join(','),reach,r:r/opaque,g:g/opaque,b:b/opaque};
     });
   }
   const options={hairColor:six,skinColor:six,eyeColor:six,headgear:['none','headband','goggles','cap','headset'],neck:['none','scarf'],gloves:['none','fingerless'],waist:['none','pouch']};
   for(const sex of [0,1]){
     const base={sex,hair:0,jacket:0,wrist:'scanner'};
     const first=await draw(base,six);
     for(const jacket of six)for(const hair of six){
       const choices={...base,jacket,hair};
       const frames=await draw(choices,six);
       if(new Set(frames.map(f=>f.pixels)).size!==6||frames[4].reach<=frames[0].reach)throw Error('Missing distinct poses or pointing arm for '+JSON.stringify(choices));
       frames.forEach((frame,i)=>byPose[i].add(frame.pixels));
     }
     for(const [feature,values] of Object.entries(options)){
       const samples=[];
       for(const value of values){
         const frames=await draw({...base,[feature]:value},[0,4]);
         samples.push(frames);
       }
       if(new Set(samples.map(pair=>pair.map(f=>f.pixels).join('/'))).size!==values.length)throw Error('Indistinguishable '+feature+' choices for body '+sex);
       // Check the profile palette mapping as well as distinctness. Only
       // the selected feature changes between these otherwise equal images.
       const total=(value,channel)=>samples[value][0][channel]+samples[value][1][channel];
       const warmth=value=>total(value,'r')-total(value,'b');
       const light=value=>total(value,'r')+total(value,'g')+total(value,'b');
       const green=value=>total(value,'g')-total(value,'b');
       if(feature==='hairColor'&&warmth(2)<=warmth(5))throw Error('Expected blonde hair to be warmer than blue');
       if(feature==='skinColor'&&light(0)<=light(5))throw Error('Expected the lightest skin to be brighter than the darkest');
       if(feature==='eyeColor'&&green(2)<=green(3))throw Error('Expected green eyes to be greener than blue');
     }
     for(const trousers of six){
       const frames=await draw({...base,trousers,boots:5-trousers,headgear:'cap',neck:'scarf',gloves:'fingerless',waist:'pouch'},six);
       if(new Set(frames.map(f=>f.pixels)).size!==6)throw Error('Combined accessories lost animation for body '+sex);
     }
     if(JSON.stringify(await draw(base,six))!==JSON.stringify(first))throw Error('Prior outfit leaked into command for body '+sex);
   }
   return byPose.map(looks=>looks.size);
 });
 assert.deepEqual(variants,[72,72,72,72,72,72]);
 await mobile.emulateMedia({reducedMotion:'reduce'});
 assert.ok(await mobile.evaluate(()=>{
   for(let i=0;i<33;i++)chargeOverload(currentBattle,10);
   if(currentBattle.overload.charge!==99)return false;
   if(overloadAvailable(currentBattle,'amplify'))return false;
   chargeOverload(currentBattle,10);
   document.querySelector('[data-overload=amplify]').click();
   return currentBattle.overload.amplify&&currentBattle.overload.charge===0&&!document.querySelector('.seeker-command');
 }));
 console.log('Seeker command, double tap lock, repeated charge and reduced motion passed');
}finally{await browser.close();}
