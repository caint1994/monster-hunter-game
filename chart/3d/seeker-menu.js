'use strict';

// The world keeps its own movement, journal, map and saves. Each feature uses the
// existing signed-in or guest game rather than a second copy of the player's data.
const fieldMenu=(()=>{
  const byId=id=>document.getElementById(id);
  const root=byId('seekerMenu'),list=byId('fieldList'),hint=byId('fieldHint');
  const main=[
    ['companions','Companions','Choose a walking companion from your collection or follow your team lead.'],
    ['customise','Customise','Change your Seeker’s appearance in 3D.'],
    ...(chartHost.switchView&&!chartHost.beta?[['worldView',chartHost.world3D?'Classic 2D':'Play in 3D','Save your place and switch world view. Your squad and story travel with you.']]:[]),
    ['team','Team','Choose up to three Scanborn. Your lead follows you.'],
    ['train','Train','Battle wild Scanborn nearby for EXP. You can train as often as you like.'],
    ['town','Town','Find the Healing Centre, shop, escaped Scanborn and local requests.'],
    ['dex','BornDex','Look up the creatures you’ve discovered and the ones still missing.'],
    ['monsters','Monsters','Check your Scanborn, manage your collection and review moves.'],
    ['bag','Bag','Use items, equip gear and check your supplies.'],
    ['scanner','Scanner','Scan a barcode or use a photo to discover more Scanborn.'],
    ['tokens','Seeker Tokens','Check your balance, refill your scanner or get a Radiant Stone.'],
    ['clubs','Seeker Clubs','Find a club, visit the board and hunt together.'],
    ['battles','Battles','Build your squad and take on rivals, friends or online challengers.'],
    ['journal','Journal','Check your current quest, map and story progress.'],
    ['save','Save','Save your story checkpoint in this browser on this device.'],
    ['options','Options','Adjust sound, music, text and motion, or open Save & Recovery.'],
    ['extra','More','Find missions, training, the market, clubs and more.'],
    ['close','Close','Return to the world right where you stopped.']
  ];
  const extra=[
    ['missions','Missions','Track your objectives, achievements and rewards.'],
    ['training','Training','Train a Scanborn and improve its stats.'],
    ['reserve','Sanctuary','Organise the Scanborn in your reserve.'],
    ['breeding','Breeding','Visit the Breeding Centre and check your eggs.'],
    ['lab','Genesis Lab','Check research projects and discoveries.'],
    ['market','Market','Browse the market for supplies.'],
    ['adventure','Adventures','Open The United Signal, elemental regions, expeditions and habitats.'],
    ['social','Community','Visit your Seeker Club or take part in the Community Hunt.'],
    ['puzzles','Puzzles','Replay story puzzles with new combinations.'],
    ['dashboard','Dashboard','Open the original home screen for rewards, news and quick actions.'],
    ['back','Back','Return to the main menu.']
  ];
  const puzzleSets=[
    ['harbour','Harbour','Seven puzzles from Genesis City, Sunwake Pier and Brinebell Cove.'],
    ['moonwake','Moonwake','Seven puzzles from Coral Steps and Moonwake Reef. Earn Perfect Move flags on cleared puzzles.'],
    ['ember','Ember Line','Seven puzzles from Cinder Cut and Emberfall. Earn Perfect Move flags on cleared puzzles.'],
    ['forest','Fernway & Verdant Hollow','Play seven forest puzzles and collect separate Perfect Move flags on Standard and Expert.'],
    ['voltage','Copper Heights & Stormspire','Play seven puzzles on Standard and Expert.'],
    ['ghost','Aurora Spine & Frostlock Pass','Trace the Ghost Transmission on Standard and Expert.'],
    ['wings','Cloudwalk & Skyreach','Follow Flight 07 through the Windway and the Eye of the Storm.'],
    ['forge','Foundry Run & Ironveil','Trace the rail signals to the last carriage.'],
    ['lotus','Lantern Marsh & Glassfen','Follow the fireflies into the Glass Sanctum.'],
    ['beacon','Beacon Strait & Duskport','Guide the missing ferry home through the fog.'],
    ['starlight','Mirror Shoals & Starfall Isles','Recover a lost minute from the Observatory.'],
    ['pearl','Pearl Trench & The Undersea','Follow the fourth knock to the Signal Archive.'],
    ['chime','Cinderfall Rift & Emberdeep','Follow the tracks to Emberdeep and ring the First Bell.'],
    ['petal','Moonpetal Way & The Wellspring','Trace the red thread from the paper lily to the waiting ferry.'],
    ['dawn','Dawn Ascent, Citadel & Sky Vault','Restore the three towers and follow the fourth knock to Krakenor.'],
    ['previous','Back','Return to more options.']
  ];
  const social=[
    ['clubs','Seeker Clubs','Join a club or visit your club members.'],
    ['hunt','Group hunt','Join the Community Hunt and check shared progress.'],
    ['help','Help','Find answers about collecting, items and battles.'],
    ['more','All features','Open the complete game menu, account links and support.'],
    ['previous','Back','Return to more options.']
  ];
  const profile=['seeker','Seeker','View your profile, change your name or update your appearance.'];

  // Original, 16-unit pixel symbols. Only constant paths are used in this markup.
  const art={
    dawn:['#225993','M2 13V8H4V6H6V4H7V1H9V4H10V6H12V8H14V13Z M1 14H15V15H1Z','M4 12V9H6V7H10V9H12V12Z','#ffd483','M7 11V9H9V11Z M1 4H3V6H1Z M13 4H15V6H13Z'],
    goldDawn:['#c56326','M1 8V6H3V4H6V2H7V1H9V2H10V4H13V6H15V8H13V13H11V14H5V13H3V8Z','M3 7H6V5H7V3H9V5H10V7H13V8H11V12H5V8H3Z','#fff7be','M7 10V7H9V10Z M2 11H4V12H2Z M12 11H14V12H12Z M1 14H15V15H1Z'],
    petal:['#a33975','M1 6H4V4H6V2H7V1H9V2H10V4H12V6H15V10H13V12H10V13H6V12H3V10H1Z','M2 7H5V5H7V3H9V5H11V7H14V10H11V11H5V10H2Z','#ffdbe9','M6 6H7V4H9V6H10V9H9V10H7V9H6Z M1 13H5V14H1Z M10 14H15V15H10Z'],
    goldPetal:['#d58021','M1 5H4V3H6V2H7V1H9V2H10V3H12V5H15V10H13V12H11V14H5V12H3V10H1Z','M2 6H5V4H7V3H9V4H11V6H14V9H12V11H10V12H6V11H4V9H2Z','#fffac4','M6 6H7V4H9V6H10V9H9V10H7V9H6Z M3 7H4V8H5V10H4V9H3Z M12 7H13V9H12V10H11V8H12Z'],
    chime:['#b74335','M2 12V10H3V5H5V3H7V1H9V3H11V5H13V10H14V12Z M6 13H10V15H6Z','M4 10V6H5V5H7V4H10V6H11V10Z','#fff1bf','M5 6H6V5H7V7H6V9H5Z M3 10H13V11H3Z'],
    goldBell:['#c26a20','M1 12V10H3V5H4V3H6V1H10V3H12V5H13V10H15V12Z M6 13H10V15H6Z','M4 10V5H6V4H10V5H12V10Z','#fffbaf','M5 6H6V5H7V7H6V9H5Z M2 10H14V11H2Z M12 1H13V4H12Z M11 2H14V3H11Z'],
    pearl:['#188da0','M1 5H3V3H6V1H10V3H13V5H15V10H13V12H11V14H5V12H3V10H1Z','M5 5H7V4H10V5H11V7H12V9H10V10H6V9H4V6H5Z','#fff4dc','M2 8H4V10H6V11H10V10H12V8H14V10H12V12H4V10H2Z M6 5H8V6H6Z'],
    goldPearl:['#d37333','M5 1H11V3H14V5H15V11H12V15L8 13L4 15V11H1V5H2V3H5Z','M5 2H11V4H13V10H11V12H5V10H3V4H5Z','#ffed88','M6 4H10V5H11V8H10V9H6V8H5V5H6Z M3 7H4V9H6V10H10V9H12V7H13V10H11V11H5V10H3Z'],
    starlight:['#8056cb','M7 0H9V4H12V6H16V9H12V11H10V15H6V11H4V9H0V6H4V4H7Z','M7 2H9V6H13V8H9V12H7V8H3V6H7Z','#ffefa9','M7 6H9V8H7Z M1 2H3V4H1Z M12 12H14V14H12Z'],
    goldStarlight:['#db762a','M5 1H11V3H14V5H15V11H12V15L8 13L4 15V11H1V5H2V3H5Z','M5 2H11V4H13V10H11V12H5V10H3V4H5Z','#fff188','M7 2H9V5H11V6H13V8H10V9H9V12H7V9H6V8H3V6H5V5H7Z'],
    beacon:['#d05549','M2 14H4L6 7H4V4L8 1L12 4V7H10L12 14H14V15H2Z','M6 4H10V7H6Z M5 10H11V12H5Z','#ffedbe','M0 5H3V6H0Z M13 5H16V6H13Z'],
    goldBeacon:['#c56227','M5 1H11V3H14V5H15V11H12V15L8 13L4 15V11H1V5H2V3H5Z','M5 2H11V4H13V10H11V12H5V10H3V4H5Z','#ffeb7c','M6 5L8 3L10 5H9L10 10H6L7 5Z M4 6H6V7H4Z M10 6H12V7H10Z'],
    lotus:['#25716f','M1 6L5 7V4L8 1L11 4V7L15 6V10L12 13H4L1 10Z','M2 8L6 9L8 12H5L2 10Z M14 8L10 9L8 12H11L14 10Z M8 3L10 6L8 10L6 6Z','#ffb4e8','M2 14H14V15H2Z'],
    goldLotus:['#b66428','M1 5H4V3H6L8 1L10 3H12V5H15V11L12 14H4L1 11Z','M2 6L6 8L8 12L10 8L14 6V10L11 13H5L2 10Z M8 3L10 6L8 10L6 6Z','#ffeb79','M2 2H4V4H2Z M12 2H14V4H12Z'],
    forge:['#ce6641','M3 1H13V3H15V11H13V13H15V15H11V13H5V15H1V13H3V11H1V3H3Z','M3 4H7V8H3Z M9 4H13V8H9Z M4 10H6V12H4Z M10 10H12V12H10Z','#98f7e2','M7 2H9V3H7Z'],
    goldForge:['#b15b23','M5 0H11V2H14V5H16V11H14V14H11V16H5V14H2V11H0V5H2V2H5Z','M5 2H11V3H13V5H14V11H13V13H11V14H5V13H3V11H2V5H3V3H5Z','#ffe273','M4 5H12V7H10V8H9V10H11V11H5V10H7V8H6V7H4Z'],
    wings:['#196690','M0 2L6 5H10L16 2V7L13 10H11L8 14L5 10H3L0 7Z','M1 4L7 7H9L15 4V6L12 9H10L8 12L6 9H4L1 6Z','#97f6ee','M6 7H10L8 10Z'],
    goldWings:['#ca661a','M0 1L6 4L8 2L10 4L16 1V7L13 10H11L8 14L5 10H3L0 7Z','M1 3L6 5L8 4L10 5L15 3V5L11 7L15 6L12 9H10L8 12L6 9H4L1 6L5 7L1 5Z','#ffdc5f','M6 7L8 5L10 7L8 10Z'],
    ghost:['#398fc4','M7 0H9V4L13 2L14 4L10 7H16V9H10L14 12L13 14L9 12V16H7V12L3 14L2 12L6 9H0V7H6L2 4L3 2L7 4Z','M7 1H9V6L12 3L13 4L10 7H15V9H10L13 12L12 13L9 10V15H7V10L4 13L3 12L6 9H1V7H6L3 4L4 3L7 6Z','#b6fffc','M7 7H9V9H7Z'],
    voltage:['#2e668d','M9 1H14L10 7H14L4 16L6 10H2Z','M9 2H12L8 8H12L6 13L8 9H4Z','#ffda60',''],
    mastery:['#ad511c','M3 9H13V16L8 14L3 16ZM5 1H11V2H13V4H14V10H12V12H4V10H2V4H3V2H5Z','M5 2H11V3H12V4H13V9H11V11H5V10H4V9H3V4H4V3H5Z','#ffd34f','M8 3H11L8 6H11L6 10L7 7H5Z'],
    train:['#41c58f','M1 13V6L5 9V2L9 8L14 3V10L12 14H3Z','M3 12V9L7 12V7L9 11L12 8V12Z','#aff38c','M1 13H14V15H1Z'],
    dex:['#f56558','M3 1H13V3H15V13H13V15H3V14H1V2H3Z','M3 3H11V10H3Z M4 12H13V14H4Z','#ffe5a2','M5 4H9V5H10V8H9V9H5V8H4V5H5Z M6 6H8V7H6Z M12 4H14V6H12Z M12 7H14V9H12Z'],
    monsters:['#52ddc0','M2 8V4H4V2H6V5H10V2H12V4H14V11H12V13H10V15H6V13H4V11H2Z','M4 6H6V7H10V6H12V10H4Z M6 12H10V14H6Z','#f9efbc','M4 7H6V10H4Z M10 7H12V10H10Z M7 10H9V12H7Z'],
    bag:['#e9943d','M2 6H3V4H6V2H10V4H13V6H14V14H2Z','M4 5H12V8H4Z M5 10H11V13H5Z','#ffcf60','M5 9H11V10H5Z M7 7H9V10H7Z M1 9H3V13H1Z M13 9H15V13H13Z'],
    scanner:['#91e8ff','M2 2H14V10H11V14H6V10H2Z','M3 3H13V8H3Z M7 10H10V13H7Z','#48bcda','M4 4H5V7H4Z M6 4H8V7H6Z M9 4H10V7H9Z M11 4H12V7H11Z M2 8H14V9H2Z'],
    tokens:['#55d9eb','M6 1H10V2H12V3H14V4H15V12H13V13H11V14H9V15H7V14H5V13H3V12H1V4H2V3H4V2H6Z','M6 2H10V3H12V4H13V10H12V11H10V12H6V11H4V10H3V4H4V3H6Z','#baffed','M6 4H11V6H7V7H10V8H11V10H10V11H5V9H9V8H6V7H5V5H6Z'],
    battles:['#ec6851','M1 1H5L14 11L11 14L1 5Z','M2 2H4L12 10L10 12L2 4Z','#ffd47e','M13 1H15V5L6 14L2 10L11 1Z M1 8L8 15 M15 8L8 15'],
    journal:['#946352','M2 3H6L8 4L10 3H14V13H10L8 14L6 13H2Z','M3 4H6L7 5V12L6 11H3Z M9 5L10 4H13V11H10L9 12Z','#fff1bb','M4 6H6V7H4Z M10 6H12V7H10Z M4 8H6V9H4Z M10 8H12V9H10Z'],
    save:['#5582dd','M2 1H12L15 4V15H2Z','M4 2H11V6H4Z M4 9H13V14H4Z','#e2f6fa','M8 2H10V5H8Z M6 10H11V11H6Z M6 12H10V13H6Z'],
    options:['#98b6c5','M6 1H10V3H12V4H14V6H15V10H13V12H12V14H10V15H6V13H4V12H2V10H1V6H3V4H4V3H6Z','M5 6H6V5H10V6H11V10H10V11H6V10H5Z','#e4f6ff','M7 7H9V9H7Z'],
    extra:['#9a82e8','M2 4H14V12H2Z','M3 5H13V10H3Z','#c4b0ff','M4 7H6V9H4Z M7 7H9V9H7Z M10 7H12V9H10Z'],
    close:['#6bcd9a','M1 7L7 2V5H12V6H14V8H15V13H12V10H11V9H7V12Z','M4 7L6 5V6H11V7H6V8Z','#c4ffe7',''],
    star:['#ee9a34','M8 1L10 5H15L11 9L12 14L8 12L4 14L5 9L1 5H6Z','M8 4L9 6H12L9 8L8 11L7 8L4 6H7Z','#ffe273',''],
    lab:['#38c6aa','M5 1H11V3H10V7L14 12V14H2V12L6 7V3H5Z','M7 3H9V7H7Z M5 10H11L13 13H3Z','#9af9c9','M5 1H11V2H5Z M5 8H11V9H5Z'],
    breeding:['#f0e9bf','M6 1H10V3H12V6H14V12H12V14H10V15H6V14H4V12H2V6H4V3H6Z','M6 4H9V7H6Z M9 9H13V12H9Z M4 10H6V12H4Z','#33b99c',''],
    dashboard:['#f4835e','M1 7L8 1L15 7V9H13V14H3V9H1Z','M4 8L8 5L12 8V13H4Z','#ffd48c','M7 10H9V14H7Z']
  };
  const aliases={worldView:'journal',companions:'monsters',customise:'star',puzzles:'journal',harbour:'journal',moonwake:'star',ember:'battles',forest:'monsters',team:'monsters',town:'dashboard',seeker:'star',missions:'star',training:'battles',reserve:'monsters',market:'bag',adventure:'journal',social:'monsters',clubs:'star',hunt:'battles',help:'journal',back:'close',previous:'close',more:'extra'};
  function glyph(key){
    if(key==='dawn'&&dawnPuzzles.mastered())key='goldDawn';
    if(key==='petal'&&petalPuzzles.mastered())key='goldPetal';
    if(key==='chime'&&chimePuzzles.mastered())key='goldBell';
    if(key==='pearl'&&pearlPuzzles.mastered())key='goldPearl';
    if(key==='starlight'&&starlightPuzzles.mastered())key='goldStarlight';
    if(key==='beacon'&&beaconPuzzles.mastered())key='goldBeacon';
    if(key==='lotus'&&lotusPuzzles.mastered())key='goldLotus';
    if(key==='forge'&&forgePuzzles.mastered())key='goldForge';
    if(key==='wings'&&flightPuzzles.mastered())key='goldWings';
    if(key==='ghost'&&ghostPuzzles.mastered()){
      const [,shape,inside]=art.mastery;
      return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path d="'+shape+'" stroke="#432d25" stroke-width="1.5" fill="#dd7928"/><path d="'+inside+'" fill="#ffda5d"/><path d="M8 3V10M5 5L11 8M5 8L11 5" fill="none" stroke="#255078" stroke-width="1.4"/></svg>';
    }
    if(key==='voltage'&&voltagePuzzles.mastered())key='mastery';
    const [outer,shape,inside,inner,mark]=art[aliases[key]||key];
    return '<svg aria-hidden="true" viewBox="0 0 16 16" shape-rendering="crispEdges"><path fill="'+outer+'" stroke="#24334a" stroke-width="1.6" d="'+shape+'"/><path fill="'+inner+'" d="'+inside+'"/><path fill="#263654" d="'+mark+'"/></svg>';
  }

  let current=main,selected=0,items=[],clock,profileButton,currentDetails;
  const active=()=>modal?.type==='fieldMenu';
  function updateClock(){
    const date=new Date(),two=n=>String(n).padStart(2,'0');
    byId('fieldTime').textContent=two(date.getHours())+':'+two(date.getMinutes());
    byId('fieldSun').classList.toggle('night',date.getHours()<6||date.getHours()>=19);
  }
  function describe(entry){
    const [key,label,tip]=entry;
    const info=currentDetails;
    byId('fieldIcon').innerHTML=glyph(key);
    byId('fieldLabel').textContent=label;
    let help=tip;
    if(['voltage','ghost','wings','forge','lotus','beacon','starlight','pearl','chime','petal','dawn'].includes(key)){
      const collection={voltage:voltagePuzzles,ghost:ghostPuzzles,wings:flightPuzzles,forge:forgePuzzles,lotus:lotusPuzzles,beacon:beaconPuzzles,starlight:starlightPuzzles,pearl:pearlPuzzles,chime:chimePuzzles,petal:petalPuzzles,dawn:dawnPuzzles}[key];
      const badge={wings:'Gold Wings Mastery',forge:'Gold Forge Mastery',lotus:'Gold Lotus Mastery',beacon:'Gold Beacon Mastery',starlight:'Gold Starlight Mastery',pearl:'Gold Pearl Mastery',chime:'Gold Bell Mastery',petal:'Gold Petal Mastery',dawn:'Gold Dawn Mastery'}[key]||'Gold Mastery';
      help=collection.mastered()?badge+' earned! All 14 Perfect Move flags collected.':
        collection.flags()+' / 14 Perfect Move flags. Clear each story puzzle, then perfect both modes to earn '+badge+'.';
    }
    if(key==='journal')help=objective().title+'. Follow this quest or check your map.';
    if(key==='scanner'&&info.firstHunt)help=progress.stage===0&&!previewMode?'Visit Dr. Lyra to discover your first partner.':'Collect your First Hunt starter, then scan real barcodes to find more.';
    if(key==='monsters'&&!info.owned)help='Meet Dr. Lyra and scan her starter barcode to begin your collection.';
    if(key==='battles'&&info.firstHunt)help='Meet Dr. Lyra for your First Hunt, then train with Riven in the story.';
    if(key==='train'&&progress.stage<2)help='Win your first battle with Riven to unlock wild training.';
    if(key==='train'&&previewMode)help='Return to your saved story to earn EXP from wild training.';
    if(key==='dex')byId('fieldLabel').textContent='BornDex  ·  '+info.seen+' / '+info.total;
    if(key==='save'&&previewMode)help='Your story save is protected while you preview a chapter.';
    if(key==='save'&&chartHost.sessionOnly)help='Session only. Keep this tab open to retain your progress.';
    hint.textContent=help;
  }
  function pointTo(index,focus=false){
    selected=index;
    for(const [i,b] of items.entries()){
      b.classList.toggle('picked',index===i);b.tabIndex=index===i?0:-1;
    }
    profileButton.classList.toggle('picked',index===-1);
    describe(index===-1?profile:current[index]);
    if(focus){
      const target=index===-1?profileButton:items[index];
      target.focus({preventScroll:true});
      if(index!==-1)target.scrollIntoView({block:'nearest'});
    }
  }
  function wire(btn,index,key){
    btn.type='button';btn.dataset.field=key;
    btn.addEventListener('focus',()=>pointTo(index));
    btn.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse')pointTo(index)});
    btn.addEventListener('pointerdown',()=>pointTo(index));
    btn.addEventListener('click',()=>{if(active()){pointTo(index);choose(key)}});
  }
  function show(rows,first=0){
    current=rows;list.replaceChildren();
    items=rows.map(([key,label],index)=>{
      const btn=document.createElement('button');
      btn.innerHTML='<i></i>'+glyph(key)+'<span>'+label+'</span>';
      wire(btn,index,key);list.append(btn);return btn;
    });
    pointTo(first,true);
  }
  // Report the actual scene, not the next chapter in the save's quest progress.
  function location(){
    const route=onRoad()?crossings[progress.roads.active]:null;
    const district=districts[districtIndex()];
    const area=route?.name||areaNames[scene]||district?.name||'';
    const chapter=previewMode?'Preview':onRoad()?(route?'Route '+route.number:''):
      district?'Chapter '+String(districtIndex()+1).padStart(2,'0'):'';
    return {area,chapter};
  }
  chartHost.onLocation?.(()=>{
    const {area,chapter}=location();
    return area&&chapter?chapter+' · '+area:'';
  });
  function open(){
    if(modal||chartHost.paused)return;
    openPanel('fieldMenu');
    if(!profileButton){
      profileButton=document.createElement('button');
      profileButton.id='fieldSeeker';
      const sprite=document.createElement('canvas');sprite.width=22;sprite.height=29;
      profileButton.append(sprite,document.createElement('span'));
      root.querySelector('.field-info').append(profileButton);
      wire(profileButton,-1,'seeker');
    }
    const sprite=profileButton.firstElementChild;
    const portrait=sprite.getContext('2d');
    portrait.clearRect(0,0,sprite.width,sprite.height);
    drawActor(portrait,'hero',11,27,'down');
    currentDetails=chartHost.details();
    profileButton.lastElementChild.textContent=currentDetails.name;
    const {area,chapter}=location();
    byId('fieldArea').textContent=area;
    byId('fieldChapter').textContent=chapter;
    root.hidden=false;screenEl.blur();screenEl.setAttribute('aria-hidden','true');
    updateClock();clock=setInterval(updateClock,15000);
    show(main);draw();
  }
  function close(){
    clearInterval(clock);root.hidden=true;screenEl.removeAttribute('aria-hidden');
    closePanel();screenEl.focus({preventScroll:true});
    lastTime=0;draw();
  }
  function choose(key){
    if(key==='extra')return show(extra);
    if(key==='social')return show(social);
    if(key==='puzzles')return show(puzzleSets);
    if(key==='previous')return show(extra,extra.findIndex(row=>row[0]===(current===puzzleSets?'puzzles':'social')));
    if(key==='back')return show(main,main.findIndex(row=>row[0]==='extra'));
    if(key==='worldView'){
      if(previewMode||!canSave||chartHost.sessionOnly){
        hint.textContent='Return to a writable story save to change views.';return
      }
      remember(true);
      if(!canSave||chartHost.sessionOnly||!chartHost.switchView()){
        hint.textContent='Could not save your position. Keep this tab open and check Save & Recovery.'
      }
      return
    }
    if(key==='save'){
      if(previewMode)return;
      remember(true);
      const ok=canSave&&!chartHost.sessionOnly;
      byId('fieldLabel').textContent=ok?'Story saved':'Session only';
      hint.textContent=ok?'Checkpoint saved on this device. You can pick up your journey here.':'Couldn’t write to this device. Keep this tab open to retain your progress.';
      return;
    }
    close();
    if(key==='close')return;
    if(key==='companions')return City3.companions?.();
    if(key==='customise')return City3.edit?.();
    if(key==='harbour')return harbourPuzzles.practice();
    if(key==='moonwake')return reefPuzzles.practice();
    if(key==='ember')return emberPuzzles.practice();
    if(key==='forest')return forestPuzzles.practice();
    if(key==='voltage')return voltagePuzzles.practice();
    if(key==='ghost')return ghostPuzzles.practice();
    if(key==='wings')return flightPuzzles.practice();
    if(key==='forge')return forgePuzzles.practice();
    if(key==='lotus')return lotusPuzzles.practice();
    if(key==='beacon')return beaconPuzzles.practice();
    if(key==='starlight')return starlightPuzzles.practice();
    if(key==='pearl')return pearlPuzzles.practice();
    if(key==='chime')return chimePuzzles.practice();
    if(key==='petal')return petalPuzzles.practice();
    if(key==='dawn')return dawnPuzzles.practice();
    if(key==='team')return towns.team();
    if(key==='train')return towns.train();
    if(key==='town')return towns.directory();
    if(key==='journal'){openPanel('menu');draw();return}
    if(key==='scanner'&&currentDetails.firstHunt&&progress.stage===0&&!previewMode){go('lab');toast('Visit Dr. Lyra to scan your starter.');return}
    if(!chartHost.visit(key))toast('Could not open this screen.');
  }
  function keys(e){
    const k=e.key.toLowerCase();
    if(!active())return;
    e.preventDefault();e.stopPropagation();
    if(e.repeat&&['escape','enter',' ','e'].includes(k))return;
    if(k==='escape'||k==='b')return choose(current===main?'close':current===extra?'back':'previous');
    if(k==='enter'||k===' '||k==='e')return choose(selected===-1?'seeker':current[selected][0]);
    if(k==='tab')return pointTo(selected===-1?0:-1,true);
    const across=items[0].offsetTop===items[1].offsetTop;
    let i=selected;
    if(['arrowup','w'].includes(k))i-=across?2:1;
    else if(['arrowdown','s'].includes(k))i+=across?2:1;
    else if(['arrowleft','a'].includes(k))i=across?i-1:-1;
    else if(['arrowright','d'].includes(k))i=across?i+1:0;
    else if(k==='home')i=0;
    else if(k==='end')i=items.length-1;
    else return;
    pointTo(i< -1?items.length-1:i>=items.length?0:i,true);
  }
  root.addEventListener('click',e=>{if(e.target===root)close()});
  chartHost.onResume(()=>{
    drawActor.refreshHero();
    globalThis.City3?.refreshLook?.();
    reduced=!!chartHost.reduceMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
    lastTime=0;release();resumeLyraStarter();resumeArenaScene();towns.refreshAfterBattle();resize();draw();if(modal?.type!=='town'&&modal?.type!=='harbour')screenEl.focus({preventScroll:true});
  });
  return {open,keys,active};
})();
