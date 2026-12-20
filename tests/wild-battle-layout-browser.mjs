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
   const presentation=createWildBattleVisuals({document,win:window,artwork(m,side){const a=document.createElement('div');a.className='creature-artwork battle-artwork';a.dataset.battleSide=side;const img=document.createElement('img');img.alt=m.name;img.width=130;img.height=130;img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="130" height="130"><circle cx="65" cy="65" r="45" fill="teal"/></svg>');a.append(img);return a;},moveLabel:(m,k)=>k,types:()=>['water'],loadMotion:name=>motions.push(name)});
   const combat={level:50,role:'support',elements:['water'],moves:['physical','slam','energy','breaker']};
   const state={phase:'player_action',playerCombat:combat,enemyCombat:combat,playerSpecies:'Smokewraith',enemySpecies:'Aquavelle',playerHP:100,playerMaxHP:100,enemyHP:100,enemyMaxHP:100,playerSignal:30,enemySignal:20};
   const view={capabilities:['field','tactic','special'],encounter:{id:'test'},battle:{state,status:'active',turn_number:1},busy:false};
   const client={action(...args){calls.push(args);},refresh(){calls.push(['refresh']);}};
   const draw=()=>renderWildBattlePanel({root,client,view,execute:fn=>fn(),moveLabel:(m,k)=>k,specialLabel:()=> 'Healing Wave',presentation});
   draw();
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
   draw();
   const repeatStable=stage.getBoundingClientRect().top===stageTop&&
     enemyRig===stage.querySelector('#enemyBattleMonster .battle-artwork')&&
     getComputedStyle(root.querySelector('.secure-wild-result')).visibility==='hidden';
   await new Promise(resolve=>setTimeout(resolve,3700));
   const resultVisible=getComputedStyle(root.querySelector('.secure-wild-result')).visibility==='visible'&&
     stage.getBoundingClientRect().top===stageTop&&!stage.querySelector('.secure-wild-actions');
   presentation.restore();
   return {...before,terminalStable,repeatStable,resultVisible,restored:stage.parentNode.id==='battleArena',removedActions:!stage.querySelector('.secure-wild-actions')};
 },{visuals:asModule('wild-battle-visuals.mjs'),panel:asModule('wild-battle-panel.mjs')});
 assert.ok(result.menuOpen&&result.menuClosed&&result.stableStage&&result.nativeLook&&result.nativeInArena&&result.actionInStage&&result.oneActionGroup&&result.offlineHidden&&result.terminalStable&&result.repeatStable&&result.resultVisible&&result.restored&&result.removedActions,JSON.stringify(result));
 assert.deepEqual(result.calls,[['core','physical']]);
 assert.deepEqual(result.motions,['Smokewraith','Aquavelle']);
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
}finally{await browser.close();}
