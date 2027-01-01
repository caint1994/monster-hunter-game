'use strict';
// Host controls the lifetime and account scope. The world can request a named encounter, never an outcome or a reward.
window.ScanbornLostChart=function({beta,read,write,reducedMotion,canPlay,visit,details,appearance,saveLook,battle,rushBattle,party,plan,rollTraining,coveSound,moonReward,pearlReward,stoneStatus}){
  const byId=id=>document.getElementById(id);
  const button=byId('lostChartLaunch'),dialog=byId('lostChartDialog');
  const viewport=byId('lostChartViewport'),status=byId('lostChartSave'),loading=byId('lostChartLoading');
  const max=beta?3:16;
  // The game keeps one story per account. Only the view preference belongs
  // to this browser. A failed 3D load can fall back without replacing a save.
  const viewKey='scanborn.story.view';
  let prefer3D=!!(!beta);
  try{if(!beta)prefer3D=window.localStorage.getItem(viewKey)!=='classic'}catch{}
  // Classic doesn't draw the five rest stops. Preserve their receipts across
  // ordinary Classic saves. An explicit restart discards all previous tasks.
  function keepRestStops(previous,value){
    if(!previous)return value;
    try{
      const old=JSON.parse(previous),next=JSON.parse(value);
      if(old?.stage!==4||next?.stage!==4)return value;
      let changed=false;
      for(const key of ['beachCafe','wickHouse','skyLodge']){
        if(old[key]&&typeof old[key]==='object'&&!Array.isArray(old[key])){
          next[key]=old[key];changed=true
        }
      }
      if(next.origin?.bridge&&old.origin?.mail){
        next.origin.mail=old.origin.mail;changed=true
      }
      if(next.finale?.open&&Array.isArray(old.finale?.lights)){
        const f=next.finale;
        f.lights=[2,18,23].filter(n=>f.tokens?.includes(n)&&old.finale.lights.includes(n));
        if(Number.isInteger(old.finale.used)&&f.lights.length){
          f.used=Math.max(f.used||0,Math.min(old.finale.used,f.tokens.length+f.lights.length))
        }
        changed=true
      }
      return changed?JSON.stringify(next):value
    }catch{return value}
  }

  const back=byId('storyReturn');
  let active=null,sessionOnly=false,slot=null,timer,parked=false,ready=false,resumeWorld,storyLocation;
  // Rooms inherit their entrance region. All 15 roads share the 'trail' scene,
  // so use their stable journey IDs in either direction.
  const regionMusic={
    city:'town',coast:'coast',cove:'coast',reef:'deep',shrine:'deep',
    ember:'forge',mine:'forge',heart:'forge',wood:'grove',canopy:'grove',root:'grove',
    spire:'sky',grid:'forge',summit:'sky',pass:'sky',icefall:'sky',glacier:'sky',icevault:'sky',
    reach:'sky',aerie:'sky',eye:'sky',iron:'forge',tunnels:'forge',foundry:'forge',
    fen:'grove',ruins:'deep',sanctum:'deep',dusk:'deep',clockworks:'deep',beacon:'deep',nightferry:'deep',
    starfall:'sky',starGallery:'sky',orrery:'sky',undersea:'deep',oldtown:'deep',archive:'deep',
    emberdeep:'forge',crucible:'forge',wellspring:'grove',sourcehall:'grove',awakening:'vault',skyvault:'vault'
  };
  const roadMusic=[
    'coast','coast','forge','grove','sky',  // Sunwake Pier to Copper Heights
    'sky','sky','forge','grove','coast',    // Aurora Spine to Beacon Strait
    'coast','deep','forge','grove','vault'  // Mirror Shoals to Dawn Ascent
  ];
  let storyTrack,playingTrack;
  function syncMusic(){
    if(!ready||parked||!storyTrack||storyTrack===playingTrack)return;
    playingTrack=storyTrack;
    window.ScanbornMusic?.scene?.(storyTrack,true);
  }
  const warning=byId('guardianPrompt');
  let prepare,decision=null;
  let introduction=null,battleOwner=null,afterArena=null;
  // Tab backgrounding and page cache suspension do not park the story like
  // opening another game screen. Keep the same scene and its remaining time.
  let awayFromPage=false;
  const hidden=()=>awayFromPage||document.hidden;
  document.addEventListener?.('visibilitychange',()=>introduction?.sync());
  window.addEventListener?.('pagehide',()=>{awayFromPage=true;introduction?.sync()});
  window.addEventListener?.('pageshow',()=>{awayFromPage=false;introduction?.sync()});
  function clearIntroduction(){
    const current=introduction;
    if(!current)return;
    introduction=null;
    clearTimeout(current.timer);
    try{current.stop?.()}catch(error){console.warn('Could not close the introduction',error)}
  }
  function choose(action){
    if(!decision)return;
    const resolve=decision;
    decision=null;
    warning.close();
    resolve(action);
  }
  for(const [name,action] of [['Fight','fight'],['Train','train'],['Team','team'],['Back','back']]){
    byId('guardian'+name)?.addEventListener('click',()=>choose(action));
  }
  warning?.addEventListener('cancel',event=>{event.preventDefault();choose('back')});
  function warn(foe,resolve){
    const squad=party?.('view');
    const healthy=squad?.roster.filter(m=>squad.order.includes(m.code)&&m.hp>0);
    if(!healthy?.length)return false;
    const average=Math.round(healthy.reduce((total,m)=>total+m.level,0)/healthy.length);
    const gap=foe.level-average;
    byId('guardianName').textContent=foe.names[0];
    byId('guardianArt').src='artwork/roster-v2/'+foe.names[0]+'.webp';
    byId('guardianLevel').textContent='Lv. '+foe.level;
    byId('guardianAverage').textContent='Lv. '+average;
    const risk=byId('guardianRisk');
    risk.textContent=gap>=6?'Very challenging':gap>=3?'Challenging battle':gap>0?'Close match':gap<=-5?'Level advantage':'Well matched';
    risk.dataset.caution=String(gap>=3);
    const hurt=healthy.length<squad.order.length||healthy.some(m=>m.hp<m.max/2);
    byId('guardianAdvice').textContent=(hurt?'Some partners are down or low on HP. ':'')+
      (gap>=3?'Train nearby or use a type advantage to close the gap. You can still battle now.':
        'Watch the guardian’s cues and time your Guard. Only healthy partners count towards your average.');
    decision=resolve;
    warning.showModal();
    return true;
  }
  // Validate the requested area against the same durable save as road rivals.
  // Interior rooms retain their entrance area when no separate checkpoint exists.
  function trainingPosition(id,p){
    if(!/^train:(?:[0-9]|1[0-5])$/.test(id)||p.stage<2)return false;
    const index=Number(id.slice(6)),road=p.roads?.active;
    if(index>=max||index>0&&p.stage!==4)return false;
    if(road>=0){
      if(!Number.isInteger(road)||index!==road+1||!Array.isArray(p.roads.won)||
        !Array.from({length:road},(_,i)=>i).every(i=>p.roads.won.includes(i)))return false;
      const count=2+Math.round(8*road/14);
      const wins=p.roads.won.includes(road)?count:p.roads.beaten?.[road]??0;
      return Number.isInteger(wins)&&wins>=0&&wins<=count?wins:false;
    }
    const areas=['city lab arena shop home lighthouse clinic postoffice cafe museum',
      'coast cove inn forge brineMedic brineMart lanternHouse brineArchive boatYard surfClinic fishMarket sailLoft tideLab lifeboat stormTower',
      'reef shrine moonClinic moonMart moonHome moonLab moonCave','ember mine heart lodge smithy','wood canopy root',
      'spire grid summit','pass icefall glacier icevault','reach aerie eye','iron tunnels foundry','fen ruins sanctum',
      'dusk clockworks beacon nightferry','starfall starGallery orrery','undersea oldtown archive','emberdeep crucible',
      'wellspring sourcehall','awakening skyvault'];
    return areas[index].split(' ').includes(p.area)?null:false;
  }
  function hide(){
    if(dialog.open)dialog.close();
    document.documentElement.classList.remove('chart-playing');
  }
  function quietWorld(frame){
    try{frame.contentWindow?.Sfx7?.sleep?.()}catch{}
    try{window.ScanbornCries?.stop?.('dex')}catch{}
  }
  // Never detach the frame while a feature is open. Removing it would discard the tile,
  // current quest, party position, and any preview that is separate from the real save.
  function suspend(){
    if(!active||parked)return;
    if(introduction){
      // Interrupted scenes never restart or start a battle from the background.
      afterArena=introduction.interrupted;
      clearIntroduction();
      if(!afterArena)prepare?.('back');
    }
    // Ask the live world once, before parking it. This is display-only context.
    let label;
    try{if(ready)label=storyLocation?.()}catch{}
    const context=typeof label==='string'&&label.length<=80&&
      /^(?:Chapter \d{2}|Route \d{2}|Preview) · [^\r\n]+$/.test(label)?' · '+label:'';
    parked=true;playingTrack=null;
    quietWorld(active);
    document.documentElement.classList.add('story-away');
    hide();
    back.hidden=false;
    back.textContent='‹  Return to story'+context;
  }
  function showWorld(){
    battleOwner=null;
    parked=false;back.hidden=true;
    document.documentElement.classList.remove('story-away');
    dialog.showModal();
    document.documentElement.classList.add('chart-playing');
    if(ready){
      const resume=afterArena;
      afterArena=null;
      syncMusic();
      active.focus({preventScroll:true});
      if(resume)resume();else resumeWorld?.();
    }
  }
  function refresh(){
    if(!sessionOnly){
      try{slot=read()}catch{sessionOnly=true}
    }
    let label=max+' chapters';
    try{
      const p=JSON.parse(slot);
      if(p&&Number.isInteger(p.stage)){
        const marks=[p.stage===4,p.rang&&p.shell,p.message,p.fire?.crown,p.wood?.read,p.storm?.reply,
          p.ice?.decoded,p.wind?.read,p.iron?.home,p.fen?.plant,p.dusk?.done,p.star?.done,
          p.deep?.done,p.kiln?.done,p.origin?.done,p.finale?.done];
        const next=marks.slice(0,max).findIndex(done=>!done);
        if(next<0)label=beta?'Beta complete':'Journey complete';
        else if(p.stage||p.letter)label='Chapter '+(next+1)+' of '+max;
      }
    }catch{}
    byId('lostChartProgress').textContent=label+'  ·  '+(sessionOnly?'Session only':'Local save');
  }
  function close(){
    if(!active)return;
    const child=active;
    active=null;
    battleOwner=afterArena=null;
    clearIntroduction();
    prepare=null;decision=null;
    if(warning?.open)warning.close();
    clearTimeout(timer);
    quietWorld(child);
    child.remove();
    parked=false;ready=false;resumeWorld=null;storyLocation=null;
    if(playingTrack)window.ScanbornMusic?.scene?.('home',true);
    storyTrack=playingTrack=null;
    document.documentElement.classList.remove('story-away');
    back.hidden=false;
    back.textContent='Open story';
    dialog.classList?.remove('story-ready');
    hide();
    refresh();
    if(button.isConnected&&!button.hidden)button.focus({preventScroll:true});
  }
  function start(){
    if(active&&!parked)return;
    if(!canPlay()){
      if(parked)back.textContent='Finish the current action to return';
      return;
    }
    if(active){showWorld();return}
    refresh();
    const frame=document.createElement('iframe');
    const world3D=prefer3D;
    frame.title=world3D?'Scanborn • The Lost Chart 3D':'Scanborn • The Lost Chart';
    frame.allow='camera \'none\'; microphone \'none\'; geolocation \'none\'';
    frame.referrerPolicy='no-referrer';
    const readyText=sessionOnly?'Session only':'Saved on this device';
    status.textContent=readyText;
    loading.hidden=false;loading.textContent='Opening The Lost Chart…';
    function failed(){
      if(active!==frame)return;
      clearTimeout(timer);
      if(world3D&&!ready&&!parked&&!sessionOnly){
        prefer3D=false;close();start();return
      }
      loading.hidden=false;
      loading.textContent='The adventure could not load. Return to Scanborn and try again.';
    }
    function currentSlot(){
      try{return !sessionOnly&&read()===slot}catch{return false}
    }
    function displayLead(fullHealth){
      const squad=party?.('view');
      const lead=squad?.order.map(code=>squad.roster.find(m=>m.code===code&&(fullHealth||m.hp>0))).find(Boolean);
      return lead&&Object.freeze({name:lead.name,radiant:lead.radiant===true});
    }
    // One owner, watchdog and teardown for both sides of a battle. A skip
    // may complete synchronously, even from inside a renderer's teardown.
    function present(play,complete,interrupted){
      const request={interrupted,sync};
      introduction=request;
      let starting=true,answer,remaining=12000,armed=null;
      const clock=()=>window.performance?.now?.()??Date.now();
      function sync(){
        if(introduction!==request||starting)return;
        if(hidden()){
          if(armed){
            remaining=Math.max(0,remaining-(clock()-armed.at));
            clearTimeout(request.timer);
            armed=null;
          }
          return;
        }
        if(answer!==undefined){
          clearIntroduction();
          if(active===frame&&!parked)complete(answer);
          return;
        }
        if(armed)return;
        const token=armed={at:clock()};
        request.timer=setTimeout(()=>{
          // A cleared callback can already be queued across a hide/show pair.
          if(introduction!==request||armed!==token)return;
          if(hidden())sync();else done();
        },remaining);
      }
      function done(proceed=true){
        if(introduction!==request)return;
        answer??=proceed!==false;
        sync();
      }
      let handle;
      try{handle=play(done)}
      catch(error){console.warn('Could not play the encounter scene',error)}
      starting=false;
      if(typeof handle==='function')request.stop=handle;
      if(introduction!==request){request.stop?.();return true}
      if(!handle&&answer===undefined){clearIntroduction();return false}
      sync();
      return true;
    }
    // Keep the world mounted but pause its ordinary controls while the renderer
    // plays the approach. The renderer receives display data, never a result
    // callback, checkpoint, party identifiers or the authority to grant rewards.
    function introduce(id,foe,roadWins,handoff,proceed,cancel){
      let city,spec;
      try{
        city=frame.contentWindow?.City3;
        if(typeof city?.encounterIntro!=='function'||reducedMotion?.())return false;
        foe=foe||plan?.(id,roadWins);
        if(!foe)return false;
        const lead=displayLead(handoff.rush);
        if(!lead)return false;
        // Training is drawn once by the parent. Even if animation setup fails
        // the arena receives this same draw, never an opponent from the frame.
        if(foe.training&&id.startsWith('train:')){
          if(!rollTraining)return false;
          foe=handoff.training=rollTraining(foe);
        }
        if(!foe?.names?.[0])return false;
        const route=foe.title?.match(/^Route\s+\d+\s*·\s*(.+)$/);
        const kind=foe.boss?'guardian':id==='riven'?'riven':
          foe.trainer||route||id.startsWith('route:')||id.startsWith('duel:')?'trainer':'wild';
        spec=Object.freeze({id,kind,foe:foe.names[0],trainer:foe.trainer||route?.[1]||(kind==='riven'?'Riven':''),
          title:foe.title,level:foe.level,district:foe.district,partner:lead.name,radiant:lead.radiant===true});
      }catch{return false}
      const checkpoint=slot;
      return present(done=>city.encounterIntro(spec,done),ok=>{
        // Re-run all checks after the asynchronous scene, without replaying
        // a confirmed warning or drawing a different training opponent.
        if(ok&&slot===checkpoint&&proceed())return;
        if(active===frame&&!parked)cancel();
      },handoff.rush?()=>{resumeWorld?.('rush');cancel()}:null);
    }
    function launchRush(id,finished,introduced=null){
      if(hidden()||beta||!world3D||!rushBattle||active!==frame||!ready||parked||decision||introduction||
         typeof id!=='string'||typeof finished!=='function'||!currentSlot()||!canPlay())return false;
      let foe;
      try{
        foe=plan?.(id);
        if(!foe?.boss||!displayLead(true))return false;
      }catch{return false}
      const handoff=introduced||{rush:true};
      if(!introduced&&introduce(id,foe,null,handoff,()=>launchRush(id,finished,handoff),()=>finished(false)))return true;
      return enterArena(id,finished,true,null,handoff);
    }
    // The story has already settled while parked. This callback only
    // releases the world clock and, for practice, the local round UI.
    function resumeAfterArena(id,lead,won,rushResult){
      function release(){
        // A real team can be exhausted outside practice. Leave its automatic
        // healing prompt closed until the round summary has been dismissed.
        if(rushResult)resumeWorld?.('rush');else resumeWorld?.();
        if(active===frame&&!parked)rushResult?.(won&&currentSlot());
      }
      if(won&&lead&&currentSlot()&&present(done=>{
        const view=frame.contentWindow;
        return !reducedMotion?.()&&view?.playEnding7?.(id,done,{lead});
      },release,release))return;
      release();
    }
    function launchEncounter(id,finished,preview,confirmed=false,introduced=null){
      if(hidden()||decision||introduction)return false;
      let roadWins=null;
      if(active!==frame||!ready||parked||(!preview&&sessionOnly)||!battle||
         typeof id!=='string'||typeof finished!=='function'||!canPlay())return false;
      const vault=id.startsWith('vault:');
      if(vault&&(beta||!/^vault:(?:[0-9]|1[01])$/.test(id)))return false;
      const spring=id.startsWith('spring:');
      if(spring&&!/^spring:(suki|jem|enid|teo|remi|bea|kip|faye|otso|lark|dara|bo|oona|seth|june|ash)$/.test(id))return false;
      if(beta&&(spring||id==='origin'||id==='finale'))return false;
      const inBell=id.startsWith('bell:')||id==='kiln';
      const bellArea={
        'bell:esme':'emberdeep','bell:toby':'emberdeep','bell:rafe':'emberdeep','bell:gwen':'emberdeep',
        'bell:milo':'emberdeep','bell:vera':'emberdeep','bell:jade':'emberdeep','bell:otto':'emberdeep',
        'bell:rae':'emberdeep','bell:zed':'emberdeep','bell:dell':'crucible','bell:otis':'crucible',
        'bell:ines':'crucible','bell:fil':'crucible','bell:quin':'crucible','bell:lux':'crucible','kiln':'crucible'
      }[id];
      if(inBell&&(beta||!bellArea))return false;
      const inQuiet=id.startsWith('quiet:')||id==='deep';
      const quietArea={
        'quiet:faye':'undersea','quiet:brock':'undersea','quiet:ada':'undersea',
        'quiet:luke':'undersea','quiet:fern':'undersea','quiet:basil':'undersea',
        'quiet:ness':'oldtown','quiet:rory':'oldtown','quiet:cam':'oldtown','quiet:may':'oldtown',
        'quiet:elio':'archive','quiet:nia':'archive','quiet:lark':'archive','quiet:ben':'archive','deep':'archive'
      }[id];
      if(inQuiet&&(beta||!quietArea))return false;
      const inIsles=id.startsWith('isles:')||id==='star';
      const isleArea={
        'isles:tavi':'starfall','isles:elle':'starfall','isles:koa':'starfall','isles:niah':'starfall',
        'isles:obi':'starfall','isles:ami':'starfall','isles:rue':'starfall','isles:lynn':'starfall',
        'isles:nox':'starGallery','isles:iris':'starGallery','isles:otto':'starGallery','isles:esme':'starGallery',
        'star':'orrery'
      }[id];
      if(inIsles&&(beta||!isleArea))return false;
      const inPort=id.startsWith('port:')||id==='dusk';
      const portArea={
        'port:bea':'dusk','port:cato':'dusk','port:dell':'dusk','port:mae':'dusk','port:nico':'dusk','port:orin':'dusk',
        'port:reva':'clockworks','port:gus':'clockworks','dusk':'beacon','port:lark':'nightferry','port:ves':'nightferry'
      }[id];
      if(inPort&&(beta||!portArea))return false;
      const inGlass=id.startsWith('fen:')||id==='duel:fenSpar'||id==='duel:scorpionyx';
      const glassArea={
        'fen:paz':'fen','fen:lio':'fen','fen:yara':'fen','fen:renn':'fen','fen:kiri':'fen','duel:fenSpar':'fen',
        'fen:teo':'ruins','fen:marn':'ruins','fen:jess':'ruins','fen:orin':'ruins',
        'fen:vael':'sanctum','fen:nell':'sanctum','fen:iris':'sanctum','duel:scorpionyx':'sanctum'
      }[id];
      if(inGlass&&(beta||!glassArea))return false;
      const inRail=id.startsWith('rail:')||id==='duel:archon'||id==='duel:ironSpar';
      const railArea={'rail:wren':'iron','rail:ivo':'iron','rail:pia':'iron','duel:ironSpar':'iron',
        'rail:orin':'tunnels','rail:jin':'tunnels','rail:rosa':'tunnels',
        'rail:zed':'foundry','rail:uma':'foundry','duel:archon':'foundry'}[id];
      if(inRail&&(beta||!railArea))return false;
      const inSky=id.startsWith('sky:')||id==='duel:tempest'||id==='duel:windSpar';
      const skyArea={'sky:nia':'reach','sky:sol':'reach','sky:reed':'reach','duel:windSpar':'reach',
        'sky:ora':'aerie','sky:finn':'aerie','sky:bea':'aerie','sky:lark':'eye','sky:vale':'eye','duel:tempest':'eye'}[id];
      if(inSky&&(beta||!skyArea))return false;
      const frost=id.startsWith('frost:')||id==='duel:titan';
      const frostArea={'frost:liv':'pass','frost:bo':'pass','frost:jem':'glacier',
        'frost:nellie':'icefall','frost:sion':'icefall','frost:inga':'icefall','duel:titan':'icevault'}[id];
      if(frost&&(beta||!frostArea))return false;
      const spire=id.startsWith('spire:');
      const spireArea={'spire:nia':'spire','spire:otto':'spire','spire:lux':'spire',
        'spire:din':'grid','spire:tesla':'grid','spire:ren':'summit','spire:asha':'summit',
        'duel:raptor':'summit','escape:5':'spire'}[id];
      if((spire&&!spireArea)||(beta&&spireArea))return false;
      const hollow=id.startsWith('hollow:');
      const forestArea={'hollow:tess':'wood','hollow:lev':'wood','hollow:uma':'wood',
        'hollow:elio':'canopy','hollow:nora':'canopy','hollow:aldan':'root'}[id];
      if(hollow&&!forestArea)return false;
      const inHollow=hollow||id==='duel:oak'||id==='escape:4';
      if(beta&&inHollow)return false;
      const cut=id.startsWith('cut:');
      const fern=id.startsWith('fern:');
      if(fern&&!/^fern:(lyle|hazel|syl|arlo|briarhorn)$/.test(id))return false;
      const cloud=id.startsWith('cloud:'),cloudwalk=id==='route:6'||id.startsWith('route:6:');
      const cloudIndex=cloud?['tavi','zee','orris','veda','bryn'].indexOf(id.slice(6)):-1;
      if(cloud&&cloudIndex<0||cloudwalk&&!/^route:6(?::[1-4])?$/.test(id))return false;
      if(beta&&(cloud||cloudwalk))return false;
      const foundry=id.startsWith('foundry:'),foundryRun=id==='route:7'||id.startsWith('route:7:');
      const foundryIndex=foundry?['ada','hugo','mei','kit','otto','tess'].indexOf(id.slice(8)):-1;
      if(foundry&&foundryIndex<0||foundryRun&&!/^route:7(?::[1-5])?$/.test(id))return false;
      if(beta&&(foundry||foundryRun))return false;
      const marsh=id.startsWith('marsh:'),lantern=id==='route:8'||id.startsWith('route:8:');
      const marshIndex=marsh?['lumi','nell','finn','bea','luz','taro','maia'].indexOf(id.slice(6)):-1;
      if(marsh&&marshIndex<0||lantern&&!/^route:8(?::[1-6])?$/.test(id))return false;
      if(beta&&(marsh||lantern))return false;
      const strait=id.startsWith('strait:'),beacon=id==='route:9'||id.startsWith('route:9:');
      const straitIndex=strait?['ada','keel','faye','will','pia','hugo','sera','otto'].indexOf(id.slice(7)):-1;
      if(strait&&straitIndex<0||beacon&&!/^route:9(?::[1-6])?$/.test(id))return false;
      if(beta&&(strait||beacon))return false;
      const shoals=id.startsWith('shoals:'),mirror=id==='route:10'||id.startsWith('route:10:');
      const shoalsIndex=shoals?['nia','bram','liv','orin','suki','pax','vera','sol','fin'].indexOf(id.slice(7)):-1;
      if(shoals&&shoalsIndex<0||mirror&&!/^route:10(?::[1-7])?$/.test(id))return false;
      if(beta&&(shoals||mirror))return false;
      const trench=id.startsWith('trench:'),pearl=id==='route:11'||id.startsWith('route:11:');
      const trenchIndex=trench?['ada','beck','mira','joss','ren','vera','sol','tama','orin','lu'].indexOf(id.slice(7)):-1;
      if(trench&&trenchIndex<0||pearl&&!/^route:11(?::[1-7])?$/.test(id))return false;
      if(beta&&(trench||pearl))return false;
      const rift=id.startsWith('rift:'),cinderfall=id==='route:12'||id.startsWith('route:12:');
      const riftIndex=rift?['inez','moss','wren','ruy','lina','bram','ida','nell','hal','roza','cal'].indexOf(id.slice(5)):-1;
      if(rift&&riftIndex<0||cinderfall&&!/^route:12(?::[1-8])?$/.test(id))return false;
      if(beta&&(rift||cinderfall))return false;
      const petal=id.startsWith('petal:'),moonpetal=id==='route:13'||id.startsWith('route:13:');
      const petalZone=petal?{
        'petal:nellie':0,'petal:kit':1,'petal:amari':2,'petal:sylvie':3,'petal:jiro':4,'petal:hen':4,
        'petal:maeve':5,'petal:jonas':6,'petal:isla':7,'petal:dev':8,'petal:orla':9,'petal:finn':9
      }[id]:null;
      if(petal&&petalZone===undefined||moonpetal&&!/^route:13(?::[1-8])?$/.test(id))return false;
      if(beta&&(petal||moonpetal))return false;
      const dawn=id.startsWith('dawn:'),ascent=id==='route:14'||id.startsWith('route:14:');
      const dawnZone=dawn?{
        'dawn:lux':0,'dawn:kip':2,'dawn:raine':3,'dawn:sol':5,'dawn:orin':7,'dawn:ness':9,'dawn:riven':10
      }[id]:undefined;
      if(dawn&&dawnZone===undefined||ascent&&!/^route:14(?::[1-9])?$/.test(id))return false;
      if(beta&&(dawn||ascent))return false;
      const aurora=id.startsWith('aurora:');
      const spine=id==='route:5'||id.startsWith('route:5:');
      if(aurora&&!/^aurora:(fen|mari|kit|orin|vale|mask)$/.test(id))return false;
      if(spine&&!/^route:5(?::[1-4])?$/.test(id))return false;
      if(beta&&(aurora||spine))return false;
      const copper=id.startsWith('copper:');
      if(copper&&!/^copper:(pax|kite|brix|pip|sola|ferravex)$/.test(id))return false;
      const fall=id.startsWith('fall:');
      if(fall&&(beta||!/^fall:(nix|orin|mae|holt|iris)$/.test(id)))return false;
      if(cut&&!/^cut:(miner|stoker|scout|blazetail)$/.test(id))return false;
      if(beta&&(cut||fern||copper||id==='escape:3'||id==='duel:tyrant'||/^route:[234](?::|$)/.test(id)))return false;
      // Recheck the durable slot before starting a fight that can earn EXP.
      // A parked world cannot launch a second battle. Only its own result can resume it.
      if(!preview)try{
        if(!slot||read()!==slot)return false;
        const p=JSON.parse(slot);
        if(!Number.isInteger(p?.stage)||p.stage<1||p.stage>4)return false;
        if(id.startsWith('train:')){
          roadWins=trainingPosition(id,p);
          if(roadWins===false)return false;
        }else if(id!=='riven'&&p.stage!==4&&!(id==='escape:0'&&p.stage>=2))return false;
        if(id.startsWith('escape:')){
          const i=Number(id.slice(7));
          const areas=['city','coast','reef','ember','wood','spire','pass','reach','iron','fen','dusk','starfall','undersea','emberdeep','wellspring','awakening'];
          if(!areas[i]||p.area!==areas[i]||p.roads?.active>=0||p.field?.cleared?.includes(i))return false;
        }
        // Rescue and guardian fights reopen from their saved checkpoints.
        // Legacy saves with an open crossing can still rematch the guardian.
        if(vault||id==='finale'){
          const {finale,origin,roads}=p;
          const inner=id==='finale'||Number(id.slice(6))>=8;
          if(p.area!==(inner?'skyvault':'awakening')||roads?.active!==-1||origin?.done!==true||
             !Array.isArray(roads.won)||!Array.from({length:15},(_,i)=>i).every(i=>roads.won.includes(i))||
             finale?.arrived!==true)return false;
          if(inner){
            const legacy=!Object.hasOwn(finale,'knockVersion')&&!Object.hasOwn(finale,'echoes');
            if(finale.met!==true||finale.open!==true||!Array.isArray(finale.seals)||finale.seals.length!==3||
               !['reef','crater','hollow'].every(k=>finale.seals.includes(k)))return false;
            if(!legacy&&(finale.knockVersion!==1||!Number.isInteger(finale.echoes)||finale.echoes>5||
               finale.echoes<(id==='finale'?5:3)))return false;
          }
        }
        if(spring||id==='origin'){
          const {origin,kiln,roads}=p;
          if(p.area!==(spring?'wellspring':'sourcehall')||roads?.active!==-1||kiln?.done!==true||
             !['home','below'].includes(kiln.call)||origin?.arrived!==true||!Array.isArray(roads.won)||
             !Array.from({length:14},(_,i)=>i).every(i=>roads.won.includes(i)))return false;
          if(id==='origin'){
            const order=kiln.call==='home'?['west','east','north']:['east','west','north'];
            if(origin.met!==true||origin.bridge!==true||!Array.isArray(origin.lit)||
               !order.every((bank,i)=>origin.lit[i]===bank)||origin.letterVersion!=null&&origin.letters!==5)return false;
          }
        }
        if(inBell){
          const {kiln,deep,roads}=p;
          if(p.area!==bellArea||roads?.active!==-1||deep?.done!==true||kiln?.arrived!==true||
             !Array.isArray(roads.won)||![0,1,2,3,4,5,6,7,8,9,10,11,12].every(i=>roads.won.includes(i)))return false;
          if(bellArea==='crucible'){
            const both=parts=>Array.isArray(parts)&&parts.includes('west')&&parts.includes('east');
            const legacy=kiln.bellVersion==null;
            if(kiln.met!==true||!both(kiln.cooled)||kiln.rung!==true||
               !legacy&&(!both(kiln.supply)||!both(kiln.tuning)))return false;
            if(id==='kiln'&&!both(kiln.echoes)&&!(legacy&&kiln.won===true))return false;
          }
        }
        if(inQuiet){
          const {deep,roads,star}=p;
          if(p.area!==quietArea||roads?.active!==-1||star?.done!==true||deep?.arrived!==true||
             !Array.isArray(roads.won)||![0,1,2,3,4,5,6,7,8,9,10,11].every(i=>roads.won.includes(i)))return false;
          const first=star.reply==='map'?'west':'east',legacy=deep.quietVersion==null;
          if(quietArea!=='undersea'&&(deep.met!==true||!legacy&&deep.primed!==true||
             !Array.isArray(deep.pumps)||!deep.pumps.includes(first)))return false;
          if(quietArea==='archive'){
            const both=parts=>Array.isArray(parts)&&parts.includes('west')&&parts.includes('east');
            if(deep.lyra!==true||deep.record!==true||!both(deep.pumps)||
               !legacy&&(deep.aid!==true||deep.ferry!==true))return false;
            // Earlier victories remain valid even on a save without tape seals.
            if(id==='deep'&&!both(deep.seals)&&!(legacy&&deep.won===true))return false;
          }
        }
        if(inIsles){
          const star=p.star,roads=p.roads;
          if(p.area!==isleArea||roads?.active!==-1||star?.arrived!==true||!Array.isArray(roads.won)||
             ![0,1,2,3,4,5,6,7,8,9,10].every(i=>roads.won.includes(i)))return false;
          if(isleArea!=='starfall'&&(!Array.isArray(star.tuned)||!['star','sun','moon'].every(k=>star.tuned.includes(k))))return false;
          if(id==='star'&&star.projected!==true&&star.won!==true)return false;
        }
        if(inPort){
          const dusk=p.dusk;
          if(p.area!==portArea||p.roads?.active>=0||dusk?.arrived!==true)return false;
          if(portArea!=='dusk'&&(dusk.west!==true||dusk.east!==true))return false;
          if(portArea==='beacon'&&dusk.gears!==2&&dusk.won!==true)return false;
          if(portArea==='nightferry'&&(dusk.won!==true||dusk.lit!==true))return false;
        }
        if(inGlass){
          const fen=p.fen;
          if(p.area!==glassArea||p.roads?.active>=0||fen?.arrived!==true)return false;
          if(glassArea!=='fen'&&(!Array.isArray(fen.bells)||!['westCap','eastCap'].every(k=>fen.bells.includes(k))))return false;
          // Dew, Twin and Moon all need a valid solved board. Original saves can still rematch here.
          if(glassArea==='sanctum'&&(!Array.isArray(fen.best)||
             ![2,3,6].every((par,i)=>Number.isSafeInteger(fen.best[i])&&fen.best[i]>=par)))return false;
        }
        if(inRail){
          const iron=p.iron;
          if(p.area!==railArea||p.roads?.active>=0||iron?.arrived!==true)return false;
          if(railArea!=='iron'&&(!Array.isArray(iron.wheels)||!['westWheel','eastWheel'].every(k=>iron.wheels.includes(k))))return false;
          if(railArea==='foundry'){
            if(!Array.isArray(iron.best)||![2,3,5].every((par,i)=>Number.isSafeInteger(iron.best[i])&&iron.best[i]>=par))return false;
            // Old saves could already reach Steelarchon by clearing the Midnight line.
            if(id==='duel:archon'&&iron.rescue!=null&&iron.rescue.step!==4&&iron.rescue.legacy!==true&&iron.won!==true)return false;
          }
        }
        if(inSky){
          const wind=p.wind;
          if(p.area!==skyArea||p.roads?.active>=0||wind?.arrived!==true)return false;
          if(skyArea!=='reach'&&(!Array.isArray(wind.mills)||!['westMill','eastMill'].every(k=>wind.mills.includes(k))))return false;
          if(skyArea==='eye'){
            if(!Array.isArray(wind.best)||![4,5,7].every((min,i)=>Number.isInteger(wind.best[i])&&wind.best[i]>=min&&wind.best[i]<=min+2))return false;
            // The previous edition opened the Eye as soon as the high course was cleared.
            if(id==='duel:tempest'&&wind.flight!=null&&wind.flight.step!==4&&wind.flight.legacy!==true&&wind.won!==true)return false;
          }
        }
        if(frost){
          const ice=p.ice;
          if(p.area!==frostArea||ice?.arrived!==true||p.roads?.active>=0)return false;
          if(frostArea==='icefall'&&ice.met!==true)return false;
          if(frostArea==='glacier'&&(!Array.isArray(ice.bells)||!['westBell','midBell','eastBell'].every(k=>ice.bells.includes(k))))return false;
          if(frostArea==='icevault'&&ice.bridge!==true)return false;
        }
        if(spireArea){
          const storm=p.storm;
          if(p.area!==spireArea||storm?.arrived!==true||p.roads?.active>=0)return false;
          const both=Array.isArray(storm.rods)&&storm.rods.length===2;
          if(spireArea==='grid'&&!both)return false;
          if(spireArea==='summit'&&storm.power!==true)return false;
          // Legacy saves may already have both rods and no isolation switch.
          if(id==='escape:5'&&!both&&storm.array?.isolated!==true)return false;
        }
        if(inHollow){
          if(p.wood?.arrived!==true||p.roads?.active>=0)return false;
          if(hollow&&p.area!==forestArea)return false;
          if(id==='escape:4'&&p.wood.hollow?.water!==true)return false;
          if((id==='duel:oak'||forestArea==='root')&&(p.area!=='root'||p.wood.open!==true))return false;
        }
        if(id==='escape:3'&&(!p.fire?.arrived||p.fire.fall?.warned!==true||p.fire.fall?.brake!==true))return false;
        if(id==='duel:tyrant'&&(p.area!=='heart'||p.roads?.active>=0||!p.fire?.arrived||p.fire.bridge!==true))return false;
        if(id.startsWith('wild:')&&p.field?.wild?.includes(id.slice(5)))return false;
        if(id==='pier:angler'||id==='pier:voltrix'||id==='route:0:1'){
          const roads=p.roads;
          if(roads?.active!==0)return false;
          const cleared=Array.isArray(roads.won)&&roads.won.includes(0);
          const wins=roads.beaten?.[0];
          if(!cleared&&(!Number.isInteger(wins)||wins<1))return false;
          // Saves that already cleared Route 01 keep their crossing and rematches.
          const powered=cleared||roads.pier?.power===true;
          if((id==='pier:voltrix'&&powered)||(id==='route:0:1'&&!powered))return false;
        }
        if(fall){
          const caves=id==='fall:holt'||id==='fall:iris';
          if(p.fire?.arrived!==true||p.roads?.active>=0||p.area!==(caves?'mine':'ember'))return false;
          if(caves&&p.fire.gloves!==true)return false;
        }
        if(id.startsWith('moon:')){
          if(!p.visited||p.area!=='reef'||p.roads?.active>=0||!/^moon:(aya|ivo|lux|sol)$/.test(id))return false;
          if((id==='moon:lux'||id==='moon:sol')&&!p.low)return false;
        }
        if(id.startsWith('steps:')||id==='route:1:2'){
          const roads=p.roads;
          if(roads?.active!==1||!Array.isArray(roads.won)||!roads.won.includes(0))return false;
          const done=roads.won.includes(1),n=done?3:roads.beaten?.[1];
          if(!Number.isInteger(n)||n<1||n>(done?3:2))return false;
          const clear=done||n===2&&roads.steps?.clear===true;
          if(id==='steps:coralith'&&(n!==2||clear))return false;
          if((id==='steps:surfer'||id==='route:1:2')&&!clear)return false;
        }
        if(cut||id==='route:2:2'){
          const roads=p.roads;
          if(roads?.active!==2||!Array.isArray(roads.won)||!roads.won.includes(0)||!roads.won.includes(1))return false;
          // Older saves with the crossing completed keep every rematch.
          const done=roads.won.includes(2),wins=done?3:roads.beaten?.[2];
          if(!done&&wins!==1&&wins!==2)return false;
          const traced=wins===2&&roads.cut?.trace===2;
          const clear=done||traced&&roads.cut.clear===true;
          if(id==='cut:stoker'&&wins<2)return false;
          if(id==='cut:blazetail'&&(!traced||clear))return false;
          if((id==='cut:scout'||id==='route:2:2')&&!clear)return false;
        }
        if(fern||id==='route:3:3'){
          const roads=p.roads;
          if(roads?.active!==3||!Array.isArray(roads.won)||![0,1,2].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(3),wins=done?4:roads.beaten?.[3];
          if(!done&&(!Number.isInteger(wins)||wins<1||wins>3))return false;
          const traced=wins===3&&roads.fern?.trace===2;
          const clear=done||traced&&roads.fern.clear===true;
          if(id==='fern:hazel'&&wins<2||id==='fern:syl'&&wins<3)return false;
          if(id==='fern:briarhorn'&&(!traced||clear))return false;
          if((id==='fern:arlo'||id==='route:3:3')&&!clear)return false;
        }
        if(copper||id==='route:4:3'){
          const roads=p.roads;
          if(roads?.active!==4||!Array.isArray(roads.won)||![0,1,2,3].every(i=>roads.won.includes(i)))return false;
          // Returning passengers keep their rematches even on pre-rescue saves.
          const done=roads.won.includes(4),wins=done?4:roads.beaten?.[4];
          if(!done&&(!Number.isInteger(wins)||wins<1||wins>3))return false;
          const traced=wins===3&&roads.copper?.trace===2;
          const clear=done||traced&&roads.copper.clear===true;
          if(id==='copper:brix'&&wins<2||id==='copper:pip'&&wins<3)return false;
          if(id==='copper:ferravex'&&(!traced||clear))return false;
          if((id==='copper:sola'||id==='route:4:3')&&!clear)return false;
        }
        if(cloud||cloudwalk){
          const roads=p.roads;
          if(roads?.active!==6||!Array.isArray(roads.won)||![0,1,2,3,4,5].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(6),wins=done?5:(roads.beaten?.[6]??0);
          if(!done&&(!Number.isInteger(wins)||wins<0||wins>4))return false;
          const n=cloud?cloudIndex:Number(id.split(':')[2]||0);
          if(n>wins)return false;
          // Only a new crossing needs the flight clues. Older checkpoints keep earned rematches.
          if(cloudwalk&&n===wins){
            const step=roads.cloud?.step;
            if(!Number.isInteger(step)||step<[1,3,4,6,8][n]||step>8)return false;
          }
        }
        if(foundry||foundryRun){
          const roads=p.roads;
          if(roads?.active!==7||!Array.isArray(roads.won)||![0,1,2,3,4,5,6].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(7),wins=done?6:(roads.beaten?.[7]??0);
          if(!done&&(!Number.isInteger(wins)||wins<0||wins>5))return false;
          const n=foundry?foundryIndex:Number(id.split(':')[2]||0);
          if(n>wins)return false;
          // Side duels and earned rematches don't require the new Flight 07 clues.
          if(foundryRun&&n===wins){
            const step=roads.foundry?.step;
            if(!Number.isInteger(step)||step<[1,2,4,5,7,8][n]||step>8)return false;
          }
        }
        if(marsh||lantern){
          const roads=p.roads;
          if(roads?.active!==8||!Array.isArray(roads.won)||![0,1,2,3,4,5,6,7].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(8),wins=done?7:(roads.beaten?.[8]??0);
          if(!done&&(!Number.isInteger(wins)||wins<0||wins>6))return false;
          const n=marsh?marshIndex:Number(id.split(':')[2]||0);
          if(n>wins)return false;
          // A sector opens at the previous win. Only its new checkpoint needs the lantern clues.
          if(lantern&&n===wins){
            if(roads.marsh?.step!==[1,2,4,5,6,7,8][n])return false;
            if(n===6&&!['blue','gold'].includes(roads.marsh.glow))return false;
          }
        }
        if(strait||beacon){
          const roads=p.roads;
          if(roads?.active!==9||!Array.isArray(roads.won)||![0,1,2,3,4,5,6,7,8].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(9),wins=done?7:(roads.beaten?.[9]??0);
          if(!Number.isInteger(wins)||wins<0||(!done&&wins>6))return false;
          const n=strait?straitIndex:Number(id.split(':')[2]||0);
          if(n>wins)return false;
          // The last optional rival is on the far shore. Only the next new
          // checkpoint needs its clue, so existing crossings retain rematches.
          if(beacon&&n===wins){
            if(roads.strait?.step!==[1,2,4,5,6,7,9][n])return false;
            if(n===6&&!['gold','blue'].includes(roads.strait.beam))return false;
          }
        }
        if(shoals||mirror){
          const roads=p.roads;
          if(roads?.active!==10||p.dusk?.done!==true||!Array.isArray(roads.won)||
             ![0,1,2,3,4,5,6,7,8,9].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(10),wins=done?8:(roads.beaten?.[10]??0);
          if(!Number.isInteger(wins)||wins<0||(!done&&wins>7))return false;
          const n=shoals?shoalsIndex:Number(id.split(':')[2]||0);
          // Each win opens the next island. Old crossings and rematches
          // stay playable even if the save predates the mirror clues.
          if(n>wins||mirror&&n===wins&&roads.shoals?.step!==n+1)return false;
        }
        if(trench||pearl){
          const roads=p.roads;
          if(roads?.active!==11||p.star?.done!==true||!Array.isArray(roads.won)||
             ![0,1,2,3,4,5,6,7,8,9,10].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(11),wins=done?8:(roads.beaten?.[11]??0);
          if(!Number.isInteger(wins)||wins<0||(!done&&wins>7))return false;
          // Orin and Lu share the far end of the trench. Only the next
          // unbeaten checkpoint needs its clue, including on older crossings.
          const n=trench?Math.min(trenchIndex,8):Number(id.split(':')[2]||0);
          if(n>wins||pearl&&n===wins&&roads.trench?.step!==n+1)return false;
        }
        if(rift||cinderfall){
          const roads=p.roads;
          if(roads?.active!==12||p.deep?.done!==true||!Array.isArray(roads.won)||
             ![0,1,2,3,4,5,6,7,8,9,10,11].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(12),wins=done?9:(roads.beaten?.[12]??0);
          if(!Number.isInteger(wins)||wins<0||(!done&&wins>8))return false;
          // Roza and Cal both wait at the lift. Old crossings still allow
          // rematches, but the next new gate requires its station puzzle.
          const n=rift?Math.min(riftIndex,9):Number(id.split(':')[2]||0);
          if(n>wins||cinderfall&&n===wins&&roads.rift?.step!==n+1)return false;
        }
        if(petal||moonpetal){
          const {roads,kiln}=p;
          if(roads?.active!==13||kiln?.done!==true||!['home','below'].includes(kiln.call)||
             !Array.isArray(roads.won)||![0,1,2,3,4,5,6,7,8,9,10,11,12].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(13),wins=done?9:(roads.beaten?.[13]??0);
          if(!Number.isInteger(wins)||wins<0||(!done&&wins>8))return false;
          // A station is required only for a new gate. Keep every cleared
          // section open to rematches, including on pre-expansion saves.
          const n=petal?petalZone:Number(id.split(':')[2]||0);
          if(n>wins||moonpetal&&n===wins&&roads.petal?.step!==n+1)return false;
        }
        if(dawn||ascent){
          const {roads,origin}=p;
          if(roads?.active!==14||origin?.done!==true||!Array.isArray(roads.won)||
             !Array.from({length:14},(_,i)=>i).every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(14),wins=done?10:(roads.beaten?.[14]??0);
          if(!Number.isInteger(wins)||wins<0||(!done&&wins>9))return false;
          // Each station gates the next bridge keeper. Riven waits across the
          // last bridge, even for a returning player on an older clear.
          const n=dawn?dawnZone:Number(id.split(':')[2]||0);
          if(n>wins||ascent&&n===wins&&roads.dawn?.step!==n+1)return false;
        }
        if(aurora||spine){
          const roads=p.roads;
          if(roads?.active!==5||!Array.isArray(roads.won)||![0,1,2,3,4].every(i=>roads.won.includes(i)))return false;
          const done=roads.won.includes(5),wins=done?5:(roads.beaten?.[5]??0);
          if(!done&&(!Number.isInteger(wins)||wins<0||wins>4))return false;
          const step=roads.aurora?.step;
          if(aurora){
            const key=id.slice(7);
            if(key==='mask'){
              if(wins<4||step!==7)return false;
            }else if(wins<['fen','mari','kit','orin','vale'].indexOf(key))return false;
          }else{
            // Require the investigation for the next fight. Legacy wins still allow rematches.
            const n=Number(id.split(':')[2]||0);
            if(n>wins||n===wins&&(!Number.isInteger(step)||step<[1,4,5,6,9][n]||step>9))return false;
          }
        }
        if(id.startsWith('route:')){
          const [,road,slotIndex='0']=id.split(':'),i=Number(road);
          if(p.roads?.active!==i)return false;
          if(!p.roads.won?.includes(i)&&Number(slotIndex)>(p.roads.beaten?.[i]||0))return false;
        }
      }catch{return false}
      let foe;
      if(!preview&&!confirmed&&!introduced&&prepare){
        foe=plan?.(id,roadWins);
        if(foe?.boss)return warn(foe,action=>{
          if(active!==frame||parked)return;
          // Recheck the slot, party and quest requirements after the dialog.
          if(action==='fight'&&launchEncounter(id,finished,false,true))return;
          prepare?.(action==='fight'?'back':action);
        });
      }
      const handoff=introduced||{};
      if(world3D&&!preview&&!introduced&&introduce(id,foe,roadWins,handoff,
          ()=>launchEncounter(id,finished,false,confirmed,handoff),()=>prepare?.('back')))return true;
      return enterArena(id,finished,preview,roadWins,handoff);
    }
    function enterArena(id,finished,preview,roadWins,handoff){
      const rush=handoff.rush===true;
      let guardian=false;
      try{
        guardian=world3D&&(rush||(!preview&&plan?.(id,roadWins)?.boss));
      }catch{} // An optional portrait must never prevent a real fight.
      suspend();
      const owner={};
      battleOwner=owner;
      function settle(won,winner,tideCalled=false){
        if(battleOwner!==owner||active!==frame||!parked)return false;
        battleOwner=null;
        const victory=won===true;
        // Real outcomes must reach the existing checkpoint handler before
        // Continue. The renderer never receives that handler or any rewards.
        if(!rush){
          if(!preview&&!currentSlot()){
            // The waiting dialogue cannot be released until the frame resumes.
            afterArena=()=>{prepare?.('back');resumeWorld?.()};
            return false;
          }
          if(!preview&&victory&&tideCalled===true)finished(true,true);
          else finished(victory);
          if(!preview&&sessionOnly)return false;
        }
        if(active===frame&&parked&&(rush||(victory&&guardian))){
          // The arena knows who landed the final hit, including a forced
          // switch or a practice squad whose saved HP never changed.
          let lead;
          if(victory)try{
            lead=typeof winner?.name==='string'&&winner.name
              ? Object.freeze({name:winner.name,radiant:winner.radiant===true})
              : displayLead(rush);
          }catch{} // Cosmetic fallback only. Settlement is already complete.
          const result=rush?finished:null;
          afterArena=()=>resumeAfterArena(id,lead,victory,result);
        }
      }
      try{
        if(rush?rushBattle(id,settle):battle(id,settle,preview,roadWins,handoff.training??null))return true;
      }catch(error){console.error('Could not start the story battle',error)}
      if(battleOwner!==owner)return true;
      battleOwner=null;
      if(active===frame){
        if(rush)afterArena=()=>resumeWorld?.('rush');
        showWorld();
      }
      return false;
    }
    const bridge=Object.freeze({
      beta,storyFirst:true,world3D,
      switchView(){
        if(beta||active!==frame||!ready||parked||decision||introduction||sessionOnly||!canPlay())return false;
        try{if(read()!==slot)return false}catch{return false}
        prefer3D=!world3D;
        try{window.localStorage.setItem(viewKey,prefer3D?'3d':'classic')}catch{}
        close();start();
        return true
      },
      unlockMusic(){if(active===frame&&ready&&!parked)window.ScanbornMusic?.unlock?.()},
      musicLocation(area,road){
        if(active!==frame)return;
        // Restore may visit a checkpoint, its road and a bookmark before ready().
        // Battles can also move the player while the results are still visible.
        const track=area==='trail'&&Number.isInteger(road)?roadMusic[road]:
          Object.hasOwn(regionMusic,area)?regionMusic[area]:null;
        if(!track)return;
        storyTrack=track;
        syncMusic();
      },
      coveSound(kind){if(active===frame&&ready&&!parked)coveSound?.(kind)},
      get reduceMotion(){return reducedMotion()},
      get paused(){return active!==frame||parked||!!decision||!!introduction},
      get sessionOnly(){return sessionOnly},
      stoneStatus(){return active===frame&&!sessionOnly&&!beta?stoneStatus?.():'unsaved'},
      details(rewards=false){return active===frame?details?.(rewards===true):null},
      appearance(){return active===frame?appearance?.():null},
      wildCry(name){
        if(!world3D||active!==frame||!ready||parked||decision||introduction||typeof name!=='string')return false;
        try{
          if(plan?.('wild:'+name)?.names?.[0]!==name||!window.ScanbornCries?.dex)return false;
          return window.ScanbornCries.dex({name,radiant:false})!==false;
        }catch{return false}
      },
      cry(name,radiant=false){
        if(active!==frame||!ready||parked||decision||typeof name!=='string'||typeof radiant!=='boolean')return;
        // Both the companion panel and the field shortcut share this channel.
        if(world3D&&frame.contentWindow?.Sfx7?.enabled===false)return;
        const species=n=>n==='Luminox'?'Luminala':n;
        const owned=party?.('view')?.roster?.some(m=>species(m.name)===species(name)&&(m.radiant===true)===radiant);
        if(owned)window.ScanbornCries?.dex?.({name:species(name),radiant});
      },
      // Only the active world can submit a Seeker name and a complete V4 look.
      // The parent owns profile metadata, inventory and the current account.
      saveLook(profile){
        if(active!==frame||!ready||parked||decision||introduction||sessionOnly||!saveLook)return false;
        try{
          if(read()!==slot||!canPlay())return false;
          const avatar=profile?.avatarV4,raw=avatar?.choices,api=window.ScanbornSeekerAvatar;
          if(avatar?.version!==1||avatar.enabled!==true||!api?.normalize||
             !raw||typeof raw!=='object'||Array.isArray(raw))return false;
          const choices=api.normalize(raw),keys=Object.keys(choices);
          if(Object.keys(raw).length!==keys.length||!keys.every(k=>Object.hasOwn(raw,k)&&raw[k]===choices[k]))return false;
          if(profile.name!=null&&typeof profile.name!=='string')return false;
          const name=profile.name?.trim()||null;
          if(name&&(name.length>24||/[\x00-\x1f\x7f]/.test(name)))return false;
          return saveLook(name,choices)===true;
        }catch{return false}
      },
      portrait(name,radiant){
        if(active!==frame)return null;
        const asset=window.ScanbornArtwork?.portrait(name,false,false,radiant===true);
        return asset?'../'+asset.src:null;
      },
      plan(id){
        if(active!==frame||typeof id!=='string')return null;
        if(!id.startsWith('train:'))return plan?.(id);
        try{
          const position=trainingPosition(id,JSON.parse(slot));
          return position===false?null:plan?.(id,position);
        }catch{return null}
      },
      onPrepare(callback){if(active===frame&&typeof callback==='function')prepare=callback},
      pearlReward(count,choice){
        if(active!==frame||!ready||parked||introduction||beta||sessionOnly||!pearlReward||!canPlay()||
           ![8,16,24,32].includes(count)||!['kit','crystal','xp_refined'].includes(choice))return false;
        try{
          if(!slot||read()!==slot)return false;
          const p=JSON.parse(slot),roads=p.roads,petal=roads?.petal;
          if(p.stage!==4||p.kiln?.done!==true||!['home','below'].includes(p.kiln.call)||roads?.active!==13||
             !Array.isArray(roads.won)||!Array.from({length:13},(_,i)=>i).every(i=>roads.won.includes(i))||
             !Array.isArray(petal?.choices)||petal.choices[count/8-1]!=='pending'||!Array.isArray(petal.found))return false;
          const cleared=roads.won.includes(13),wins=cleared?9:(roads.beaten?.[13]??0);
          if(!Number.isInteger(wins)||wins<0||(!cleared&&wins>8))return false;
          const reachable=new Set(petal.found.filter(n=>Number.isInteger(n)&&n>=0&&n<32&&
            (n===30?2:n===31?6:Math.floor(n/3))<=wins));
          return reachable.size>=count?pearlReward(count,choice):false;
        }catch{return false}
      },
      // Only the parent grants a fixed reward for a completed, saved request.
      reefReward(id){
        if(active!==frame||!ready||parked||introduction||sessionOnly||!moonReward||!canPlay())return false;
        try{
          if(!slot||read()!==slot)return false;
          const p=JSON.parse(slot),m=p.moon;
          if(!p.visited||p.stage!==4||p.area!=='reef'||p.roads?.active>=0||!m?.accepted?.includes(id)||m.claimed?.includes(id))return false;
          const all=(a,...ids)=>Array.isArray(a)&&ids.every(k=>a.includes(k));
          const eligible={
            nets:all(m.nets,0,1,2),fisher:m.rescued===true&&m.unlocked,
            crystals:m.unlocked&&all(m.shards,0,1,2,3,4),
            champion:all(p.wins,'rivenReef','nella')&&all(m.rivals,'aya','ivo','lux','sol'),
            ruins:m.unlocked&&m.chest===true&&all(m.seals,0,1,2)&&all(m.rivals,'lux','sol')
          };
          if(!Object.hasOwn(eligible,id)||eligible[id]!==true)return false;
          return moonReward(id,'has')?'received':moonReward(id)
        }catch{return false}
      },
      party(action='view',input){
        if(active!==frame||!party)return null;
        if(action!=='view'){
          if(!ready||parked||introduction||sessionOnly||!canPlay())return null;
          try{if(read()!==slot)return null}catch{return null}
        }
        return party(action,input);
      },
      onResume(callback){if(active===frame)resumeWorld=callback},
      onLocation(callback){if(active===frame&&typeof callback==='function')storyLocation=callback},
      battle:(id,finished)=>launchEncounter(id,finished,false),
      practice:(id,finished)=>launchEncounter(id,finished,true),
      rush:(id,finished)=>launchRush(id,finished),
      visit(key){
        if(active!==frame||!ready||parked||introduction||!visit)return false;
        suspend();
        try{if(visit(key))return true}
        catch(error){console.error('Could not open the selected screen',error)}
        if(active===frame)showWorld();
        return false;
      },
      read(){if(active!==frame)throw Error('Closed');return slot},
      write(value){
        if(active===frame&&!world3D&&!beta&&typeof value==='string'&&value.length<=65536)value=keepRestStops(slot,value);
        if(active!==frame||typeof value!=='string'||value.length>65536)throw Error('Invalid checkpoint');
        if(!sessionOnly){
          try{
            if(read()!==slot)throw Error('A newer checkpoint exists');
            write(value);
          }catch{sessionOnly=true}
        }
        slot=value;
        if(sessionOnly){
          status.textContent='Session only';
          throw Error('Session only');
        }
        status.textContent='Saved on this device';
      },
      failed,
      ready(){
        if(active!==frame)return;
        clearTimeout(timer);loading.hidden=true;frame.style.visibility='visible';
        ready=true;
        syncMusic();
        dialog.classList?.add('story-ready');
        if(!parked)frame.focus({preventScroll:true});
      }
    });
    Object.defineProperty(frame,'scanbornChart',{value:bridge});
    frame.src='chart/index.html?v=20270101-story9tide';
    frame.style.visibility='hidden';
    active=frame;
    showWorld();
    timer=setTimeout(failed,30000);
    viewport.append(frame);
  }
  dialog.addEventListener('cancel',event=>{event.preventDefault();if(!ready)close()});
  dialog.addEventListener('close',()=>{if(!dialog.open&&!parked)close()});
  byId('lostChartExit').addEventListener('click',close);
  back.addEventListener('click',start);
  button.addEventListener('click',start);
  const home=document.querySelector?.('#mainGameNav button[data-section="homeSection"]');
  if(home){
    // Keep the original dashboard available via More without rebuilding the navigation.
    const openDashboard=home.onclick;
    home.onclick=event=>{
      if(parked){start();return}
      openDashboard?.call(home,event);
    };
    const oldText=home.lastChild;
    if(oldText?.nodeType===3){
      const base=document.createElement('span'),story=document.createElement('span');
      base.className='chart-nav-home';base.textContent=oldText.textContent;
      story.className='chart-nav-story';story.textContent='STORY';
      oldText.replaceWith(base,story);
    }
  }
  return {
    close,start,suspend,playing:()=>!!active&&!parked,away:()=>!!active&&parked,
    show(visible){
      button.hidden=!visible;
      if(visible&&!active)refresh();
      if(!visible&&active&&!parked)close();
    }
  };
};
