'use strict';

// Both views visit the same live screens and keep the mounted world on return.
const fieldMenu=(()=>{
 const root=document.getElementById('seekerMenu');
 const active=()=>modal?.type==='fieldMenu';
 const main=[
   ['scanner','Scanner'],['team','My Scanborn'],['bag','Bag'],
   ['dex','BornDex'],['journal','Journal'],['map','Map'],
   ['battles','Battles'],['clubs','Seeker Clubs'],['settings','Settings']
 ];
 const puzzles=['harbour','moonwake','ember','forest','voltage','ghost','wings','forge','lotus','beacon','starlight','pearl','chime','petal','dawn'];
 const collections=()=>[harbourPuzzles,reefPuzzles,emberPuzzles,forestPuzzles,voltagePuzzles,ghostPuzzles,flightPuzzles,forgePuzzles,lotusPuzzles,beaconPuzzles,starlightPuzzles,pearlPuzzles,chimePuzzles,petalPuzzles,dawnPuzzles];
 const puzzleTitles=['Sunwake Pier','Moonwake Reef','Emberfall','Verdant Hollow','Stormspire','Frostlock Pass','Skyreach','Ironveil','Glassfen','Duskport','Starfall Isles','The Undersea','Emberdeep','The Wellspring','The Citadel'];
 const make=(tag,parent,cl='',txt='')=>{
  const el=document.createElement(tag);if(cl)el.className=cl;
  if(txt)el.textContent=txt;
  parent.append(el);return el
 };
  // Report the current location, including unnamed crossings.
  function place(){
    const route=onRoad()?crossings[progress.roads.active]:null;
    const district=districts[districtIndex()];
    const area=route?.name||areaNames[scene]||district?.name||'';
    const chapter=previewMode?'Preview':onRoad()?(route?'Route '+route.number:''):
      district?'Chapter '+String(districtIndex()+1).padStart(2,'0'):'';
    return {area,chapter};
  }
  chartHost.onLocation?.(()=>{
    const {area,chapter}=place();
    return area&&chapter?chapter+' · '+area:'';
  });
 let view='',history=[],info={},pane,scroll,buttonsInView,stamp;
 function pageData(id){
  const q=objective(),p=place(),own=info.owned??0;
  if(id==='main')return ['Seeker menu',main];
  if(id==='team')return ['My Scanborn',[
    ['squad','My team','Choose your three and use healing kits.'],
    ...(progress.finale?.done&&!previewMode&&window.TideCompanion?
      [['tide','Tide · Wild companion',progress.tide?.resting?'Resting at Genesis Lab · Call him back':'Walking with you · Scarf colours and homecoming']]:[]),
    ['monsters','Collection',own+' collected · Stats, moves and equipment'],
    ...(chartHost.world3D?[['companions','Walking companion','Choose who travels beside you.']]:[]),
    ['reserve','Sanctuary',info.eggsReady?info.eggsReady+' ready to hatch · Open Hatchery':'Stored Scanborn, Habitats and Hatchery.'],
    ['training','Training Centre','Six stat training games'],
  ]];
  if(id==='comics')return window.FirstSignal.page();
  if(/^issue([1-9]|1[0-6])$/.test(id))return window.FirstSignal.page(Number(id.slice(5)));
  if(id==='journal')return ['Journal',[
    ['follow','The Lost Chart',q.title,'mainQuest'],
    ['log',onRoad()?'Route progress':'Chapter progress',p.area+' · '+(onRoad()?'Rivals and chart scraps':'Story milestones')],
    ['requests','Side quests',chartHost.world3D?'Local requests and rest stops':'Local requests'],
    ['missions','Missions & achievements','Track goals and milestones.'],
    ['rewards','Reward Centre',info.rewardSummary||'Check rewards from your adventures.'],
    ['puzzles','Puzzle replay','15 sets · 105 puzzles'],
    ...(chartHost.world3D&&!previewMode&&globalThis.window?.FirstSignal?[['comics','Story comics','Replay unlocked scenes from The Lost Chart.']]:[]),
    ['expeditions','Expeditions','Send your Scanborn on a mission.']
  ]];
  if(id==='requests'){
   if(previewMode||!progress.field)return ['Side quests',[['exitPreview','Return to your journey','Side quests are available in your saved journey.']]];
   const rows=[['town','Town directory','Find local requests and services.']];
   if(chartHost.world3D){
    const cp=cafeState(),lp=lampState(),sk=lodgeState();
    if(onBeachCafe()||cp.read||cp.brew||cp.trail||cp.post||region()==='cove'||onRoad()&&progress.roads.active===1)rows.push(['cafe','Brinebell Beach Café','View three requests and claim field kits.']);
    if(atWick()||lp.heard||lp.signal||lp.oil||lp.light)rows.push(['lantern','Lantern House','Review the keeper’s requests.']);
    if(lightActive())rows.push(['lastLight','Last Light',progress.finale.lights.length+' / 3 keepsakes returned to Luma']);
    if(postActive())rows.push(['post','Moonbridge Post','Check the letters in your satchel.']);
    if(atLodge()||climbing()||sk.chimes||sk.cable||sk.flight)rows.push(['lodge','Skylark Lodge','Check the flight board.']);
   }
   for(const r of towns.jobs())rows.push(['resident'+r.n,r.q.title,r.q.who+' · '+r.status+' · '+r.q.goal]);
   return ['Side quests',rows]
  }
  if(id==='map')return ['Map',[
   ...(towns.services?[['services','Building guide','Find services and walk to a counter.']]:[]),
   ['area','Local map',p.area+' · Places and people'],
   ['atlas','World map','All 16 chapters and 15 routes'],
   ['town','Town directory','Find healing, shops and requests.'],
   ['market','Market','Shop for supplies and upgrades with Honour Coins (HC) or Seeker Tokens (ST).'],
   ['lab','Genesis Lab','Research and technology'],
   ['mythicals','Mythical Awakening','Check the items needed to awaken Mythical Scanborn.'],
   ['follow','Follow quest',q.title]
  ]];
  if(id==='battles')return ['Battles',[
    ['train','Wild battles',progress.stage<2?'Win your first battle with Riven to unlock.':'Find a local opponent for EXP.'],
    ...(chartHost.world3D&&!chartHost.beta&&!previewMode&&window.GuardianRush&&chartHost.rush?
      [['rush','Guardian Rush','14 guardians · Practice with a copy of your team']]:[]),
    ['arena','Arena','Standard battles, Rival Trainers and practice'],
    ['challenges','Challenges','Elemental Regions and The United Signal'],
    ['endgame','Endgame','Grand Championship and Endless Battle Tower'],
    ['online','Online & clubs','Friends, matchmaking and group hunts']
  ]];
  if(id==='settings')return ['Settings',[
    ...(chartHost.world3D?[['seeker','Customise Seeker','Name, hair, outfit and accessories']]:[]),
    ['profile','Seeker profile','Rank, badges and milestones'],
    ...(chartHost.switchView&&!chartHost.beta?[['worldView',chartHost.world3D?'Classic 2D':'Play in 3D','Switch views and keep this checkpoint.']]:[]),
    ['options','Game settings','Audio, accessibility, save and recovery'],
    ['help','Help','Scanning, collecting and battle guides'],
    ['more','Community and account','Discord, account links and support']
  ]];
  if(id==='puzzles'){
   const sets=collections();
   return ['Puzzle replay',puzzles.map((k,i)=>{
    const flags=i>=3&&!previewMode?sets[i].flags():null;
    const reward=flags===null?'7 puzzles':flags===14?'Gold mastery':flags+' / 14 Perfect Moves';
    return [k,puzzleTitles[i],'Route '+String(i+1).padStart(2,'0')+' · '+reward,flags===14?'goldSet':'']
   })]
  }
 }
 function btn(parent,id,cl,label){
  const b=make('button',parent,cl);b.type='button';b.dataset.field=id;b.setAttribute('aria-label',label);return b
 }
 function switchTo(id,focus){
  view=id;
  if(id==='journal')info=chartHost.details(true)||info;
  const [title,rows]=pageData(id);
  const mainPage=id==='main',p=place();
  root.replaceChildren();
  pane=make('div',root,'folio '+(mainPage?'mainPage':'leaf'));
  const head=make('header',pane);
  const symbol=mainPage?'seeker':'back';
  const badge=btn(head,symbol,'crest',mainPage?(chartHost.world3D?'Customise Seeker':'Seeker profile'):'Back');
  if(mainPage){
   const c=make('canvas',badge);c.width=24;c.height=31;
   drawActor(c.getContext('2d'),'hero',12,29,'down')
  }else badge.innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M14.5 5L8 12l6.5 7" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const h=make('div',head,'caption');
  make('small',h,'',mainPage?(info.name||'Seeker')+'  ·  '+p.chapter:'Seeker menu');
  make('h2',h,'',title);
  btn(head,'close','dismiss','Close').innerHTML='<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6L18 18M18 6L6 18" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  scroll=make('div',pane,mainPage?'grid':'items');scroll.id='fieldList';
  buttonsInView=rows.map(([key,label,note,style],index)=>{
   const b=btn(scroll,key,mainPage?'tile':'row '+(style||''),label);
   if(mainPage){
    const icon=make('div',b,'tileArt');icon.innerHTML=fieldArt(key);
    make('span',b,'',label)
    if(key==='journal'&&info.rewardSummary&&/ready|waiting|Story reward|Resume rank/.test(info.rewardSummary)){
     b.setAttribute('aria-description',info.rewardSummary);
     b.style.boxShadow='inset 0 0 0 2px #ffd576'
    }
   }else{
    b.removeAttribute('aria-label');const words=make('span',b,'words');
    make('strong',words,'',label);make('span',words,'explain',note);
    if(style==='mainQuest'){b.setAttribute('aria-label','The Lost Chart · Follow '+note);make('b',b,'track','Follow')}
    else make('i',b,'notch')
   }
   return b
  });
  const foot=make('footer',pane);
  stamp=make('div',foot,'stamp');
  stamp.setAttribute('role','status');
  make('span',stamp,'lamp '+(chartHost.sessionOnly||!canSave?'warn':''));
  make('span',stamp,'',previewMode?'Chapter preview':chartHost.sessionOnly||!canSave?'Session only':p.area);
  const save=btn(foot,'save','manual','Save checkpoint');
  save.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 3h12l5 5v13H3V3Z"/><path d="M7 3v6h9V3M7 21v-8h10v8"/></svg> Save';
  const target=buttonsInView.find(b=>b.dataset.field===focus)||buttonsInView[0];
  target.focus({preventScroll:true});
  target.scrollIntoView?.({block:'nearest'})
 }
 function open(id='main'){
  if(modal||chartHost.paused)return;
  openPanel('fieldMenu');
  if(!active())return;
  fieldUI.hide();
  root.hidden=false;screenEl.blur();screenEl.setAttribute('aria-hidden','true');
  info=chartHost.details(true)||{};history=id==='main'?[]:[['main',id]];
  switchTo(id);draw()
 }
 function close(){
  root.hidden=true;screenEl.removeAttribute('aria-hidden');closePanel();
  screenEl.focus({preventScroll:true});lastTime=0;draw()
 }
 function checkpoint(){
  if(previewMode||chartHost.sessionOnly||!canSave){stamp.textContent='Session only';return false}
  if(step){stamp.textContent='Finish moving first';return false}
  remember(true);
  const ok=canSave&&!chartHost.sessionOnly;
  stamp.textContent=ok?'Saved on this device':'Could not save';
  return ok
 }
 function scan(){
  if(chartHost.paused||modal)return;
  const details=chartHost.details();
  if(details.firstHunt&&progress.stage===0&&!previewMode){go('lab');toast('Meet Dr. Lyra for your first scan.');return}
  if(!chartHost.visit('scanner'))toast('Scanner unavailable. Return to your journey.')
 }
 function choose(key){
  if(!active())return;
  if(key==='back'){
   if(!history.length)return close();
   const [id,f]=history.pop();return switchTo(id,f)
  }
  if(/^issue([1-9]|1[0-6])$/.test(key)||['comics','journal','requests','map','team','battles','settings','puzzles'].includes(key)){
   history.push([view,key]);return switchTo(key)
  }
  if(key==='save')return checkpoint();
  if(key==='worldView'){
   if(previewMode||chartHost.sessionOnly||!canSave){
    stamp.textContent='Return to a writable save first';return
   }
   if(checkpoint()&&!chartHost.switchView())stamp.textContent='Could not switch views. Check Save & Recovery.';
   return
  }
  const previous=view;
  close();
  if(key==='close')return;
  if(/^scene(?:[0-9]|[1-6][0-9]|7[0-7])$/.test(key)&&globalThis.window?.FirstSignal){
   const journal=()=>{
    open('journal');choose('comics');
    if(previous.startsWith('issue'))choose(previous);
    scroll.querySelector?.('[data-field="'+key+'"]')?.focus()
   };
   if(!globalThis.window?.FirstSignal.replay(Number(key.slice(-1)),journal))open('journal');
   return
  }
  if(key==='tide')return window.TideCompanion?.open();
  if(key==='rush')return window.GuardianRush?.open();
  if(key==='follow'){if(globalThis.City3?.active()&&City3.followObjective)return City3.followObjective();go(objective().target);return}
  if(key==='scanner')return scan();
  if(key==='companions'&&chartHost.world3D)return City3.companions();
  if(key==='seeker'&&chartHost.world3D)return City3.edit();
  if(puzzles.includes(key)){
   return collections()[puzzles.indexOf(key)].practice()
  }
  if(key==='squad')return towns.team();
  if(key==='train')return towns.train();
  if(key==='log')return openPanel('menu');
  if(key==='exitPreview')return openPanel('title');
  if(key==='lastLight')return towns.lastLight('jobs');
  if(key==='town')return towns.directory();
  if(key==='services')return towns.services();
  if(key==='area')return openPanel('map');
  if(key==='atlas')return openAtlas();
  if(key==='cafe')return towns.beach('board');
  if(key==='post')return towns.post('board');
  if(key==='lantern')return towns.lantern('board');
  if(key==='lodge')return towns.lodge('board');
  if(key.startsWith('resident'))return towns.directJob(+key.slice(-1));
  if(!chartHost.visit(({arena:'battles',profile:'seeker'})[key]||key))toast('Could not open this screen.')
 }
 root.addEventListener('click',e=>{
  if(!active())return;
  if(e.target===root)return close();
  const b=e.target.closest('button[data-field]');
  if(b&&root.contains(b)){choose(b.dataset.field);draw()}
 });
 function keys(e){
  if(!active())return;
  const k=e.key.toLowerCase();e.preventDefault();e.stopPropagation();
  if(e.repeat&&['escape','enter',' ','e','b'].includes(k))return;
  if(k==='escape'||k==='b')return choose('back');
  if(k==='j'&&view==='journal'&&!e.repeat)return close();
  if(['enter',' ','e'].includes(k)){choose(document.activeElement?.dataset.field||buttonsInView[0].dataset.field);draw();return}
  const buttons=k==='tab'?[...root.querySelectorAll('button')]:buttonsInView;
  const i=buttons.indexOf(document.activeElement),n=buttons.length;
  const jump=view==='main'?3:matchMedia('(max-height:515px) and (min-width:480px)').matches?2:1;
  let delta=0;
  if(['arrowup','w'].includes(k))delta=-jump;
  if(['arrowdown','s'].includes(k))delta=jump;
  if(['arrowright','d'].includes(k))delta=1;
  if(['arrowleft','a'].includes(k))delta=-1;
  if(k==='tab')delta=e.shiftKey?-1:1;
  if(k==='home'||k==='end')return buttons[k==='home'?0:n-1].focus();
  if(delta){
   const next=buttons[i<0?0:(i+delta+n)%n];next.focus({preventScroll:true});next.scrollIntoView?.({block:'nearest'})
  }
 }
 chartHost.onResume(reason=>{
    drawActor.refreshHero();
    globalThis.City3?.refreshLook?.();
    reduced=!!chartHost.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
    lastTime=0;release();resumeLyraStarter();resumeArenaScene();
    // A full-health practice team may have fainted in the story. Let the
    // round summary open without a second, unrelated healing dialogue.
    if(reason!=='rush')towns.refreshAfterBattle();
    resize();draw();
    if(!globalThis.window?.FirstSignal?.active&&modal?.type!=='town'&&modal?.type!=='harbour')screenEl.focus({preventScroll:true});
  });
 return {open,keys,active,scan}
})();
