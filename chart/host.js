'use strict';
// Only the game can provide an active, scoped save slot and release switch.
// A stand-alone URL, query string or saved URL never launches another edition.
const chartHost=window.frameElement?.scanbornChart;
const chartBeta=chartHost?.beta!==false;
if(!chartHost){
  document.getElementById('frame').hidden=true;
  const home=document.createElement('a');
  home.href='../';home.textContent='Open Scanborn';home.style.color='#a8f6fc';
  document.body.append(home);
}else{
  // Fetch in parallel but evaluate classic scripts in dependency order.
  let failed=false;
  function fail(){failed=true;chartHost.failed()}
  function check(event){if(event.error||event.message)fail()}
  window.addEventListener('error',check);
  // Story opens in its own document. Its gestures do not bubble to the game.
  function unlockMusic(event){if(event.isTrusted)chartHost.unlockMusic?.()}
  for(const name of ['pointerdown','keydown','touchend','click']){
    window.addEventListener(name,unlockMusic,{capture:true,passive:true});
  }
  // 3D uses the live battle and save bridge. Load the renderer before the
  // region scripts, and keep the existing module order in both views.
  const world3D=chartHost.world3D===true&&!chartBeta;
  const build='20270102-signal10e';
  const variants=new Set([
    'genesis','reef-and-hollow','storm-and-ice','wind-and-iron','glassfen','roads','pier',
    'steps','cut-land','cut','fern-land','fernway','copper-land','copper',
    'aurora-land','aurora','cloudwalk-land','cloudwalk','foundry-land','foundry-run','marsh-land',
    'lantern-marsh','strait-land','beacon-strait','shoals-land','mirror-shoals','moonwake','moon-scenes',
    'fall-land','crater-land','emberfall','hollow-land','bough-land','hollow','spire',
    'icefall-land','frostlock','skyreach','iron-rail','fen-land','fen-heart','port-rooms',
    'last-ferry','sky-below','trench-land','pearl-trench','rift-land','cinderfall-rift','petal-land',
    'moonpetal-way','dawn-land','dawn-ascent','dusk-and-starfall','quiet-minute','first-bell','undersea-and-emberdeep',
    'spring-letters','wellspring','last-knock','awakening','world','tidal','brine',
    'glass-and-rail','wind-and-roots','coast','atlas','outposts','controls'
  ]);
  if(world3D){
    const style=document.createElement('link');
    style.rel='stylesheet';style.href='3d/world-3d.css?v='+build;
    style.onerror=fail;document.head.append(style);
    for(const name of ["three.js", "world-3d-coast.js", "world-3d-highlands.js", "world-3d-marsh.js", "world-3d-isles.js", "guidance.js", "encounter-director.js", "entrance-player.js", "world-3d.js", "field-motion.js", "field-cues.js", "cinema.js", "field-audio.js", "guardian-rush.js"]){
      const tag=document.createElement('script');
      tag.async=false;
      tag.src='3d/'+name+'?v='+build;
      tag.onerror=fail;document.head.append(tag);
    }
    // Keep the established dialogue available if the optional reader is offline.
    const chapter=document.createElement('script');
    chapter.async=false;chapter.src='3d/first-signal.js?v='+build;
    document.head.append(chapter);
  }
  const guideFiles=new Set([
    'guide-story','tide-companion','harbour','cinderfall-rift','first-bell','moonpetal-way','spring-letters','brine','genesis','seeker-menu','world','controls','coast','outposts',
    'storm-and-ice','atlas','roads','quay','reef-and-hollow','wind-and-roots',
    'tidal','copper','wind-and-iron','glassfen','dusk-and-starfall','undersea-and-emberdeep',
    'petal-art','wellspring','dawn-ascent','awakening'
  ]);
  const vaultFiles=new Set(['world','roads','controls','coast','awakening','last-knock']);
  const dawnFiles=new Set(['genesis','roads','controls','coast','world','atlas','dawn-land','dawn-art','dawn-ascent']);
  const springFiles=new Set(['roads','controls','coast','world','wellspring','awakening','letter-art','spring-letters']);
  const petalFiles=new Set(['genesis','roads','controls','coast','atlas','world','wellspring','awakening','petal-land','petal-art','moonpetal-way']);
  const bellFiles=new Set(['genesis','roads','outposts','controls','coast','world','wellspring','undersea-and-emberdeep','bell-land','bell-art','first-bell']);
  const riftFiles=new Set(['genesis','roads','controls','coast','atlas','world','undersea-and-emberdeep','rift-land','rift-art','cinderfall-rift']);
  const quietFiles=new Set(['genesis','roads','outposts','controls','coast','world','quiet-land','quiet-art','quiet-minute','undersea-and-emberdeep']);
  const islesFiles=new Set(['genesis','roads','outposts','controls','coast','world','starfall-land','sky-gallery','sky-art','sky-below','dusk-and-starfall','undersea-and-emberdeep']);
  const portFiles=new Set(['port-land','port-rooms','port-art','last-ferry','dusk-and-starfall','genesis','roads','world','controls','coast','outposts']);
  const trenchFiles=new Set(['genesis','roads','controls','coast','atlas','world','undersea-and-emberdeep','trench-land','trench-art','pearl-trench']);
  const shoalFiles=new Set(['roads','shoals-land','shoals-art','mirror-shoals','world','controls','coast','atlas','dusk-and-starfall']);
  const straitFiles=new Set(['roads','strait-land','strait-art','beacon-strait','world','controls','coast','atlas','dusk-and-starfall']);
  const fenFiles=new Set(['glassfen','fen-land','fen-art','fen-heart','world','coast','controls']);
  const marshFiles=new Set(['roads','glassfen','marsh-land','marsh-art','lantern-marsh','world','coast','controls','atlas']);
  const ironFiles=new Set(['wind-and-iron','iron-land','iron-art','iron-rail','world','coast','controls']);
  const runFiles=new Set(['roads','foundry-art','foundry-land','foundry-run','wind-and-iron','world','coast','controls','atlas']);
  const skyFiles=new Set(['reef-and-hollow','wind-and-iron','skyreach-land','skyreach-art','skyreach','world','coast','controls']);
  const cloudFiles=new Set(['roads','cloudwalk-land','cloudwalk-art','cloudwalk','world','coast','controls','atlas']);
  const frostFiles=new Set(['genesis','storm-and-ice','roads','icefall-land','frost-art','frostlock','world','coast','controls','wind-and-roots']);
  const auroraFiles=new Set(['roads','aurora-land','aurora-art','aurora','world','coast','controls','atlas']);
  const spireFiles=new Set(['genesis','storm-and-ice','spire-land','array-land','spire','world','coast','outposts','controls','wind-and-roots']);
  const copperFiles=new Set(['roads','copper-land','copper-art','copper','world','coast','controls','atlas']);
  const hollowFiles=new Set(['genesis','reef-and-hollow','hollow-land','bough-land','hollow','world','coast','outposts','controls']);
  const fernFiles=new Set(['roads','fern-land','fern-art','fernway','world','coast','controls','atlas']);
  const fallFiles=new Set(['genesis','reef-and-hollow','fall-land','crater-land','emberfall','world','coast','outposts','controls']);
  const cutFiles=new Set(['roads','cut','cut-land','cut-art','world','coast','atlas','controls']);
  const moonFiles=new Set(['genesis','reef-and-hollow','roads','controls','world','coast','outposts','moon-land','moon-rooms','moonwake','moon-scenes']);
  const stepFiles=new Set(['steps-land','steps-reef','steps','roads','controls','world','coast','atlas']);
  const brineFiles=new Set(['genesis','reef-and-hollow','roads','quay','brine-houses','brine-land','brine-bell','brine','world','coast','controls','outposts']);
  const tideFiles=new Set(['genesis','tidal-houses','tidal-land','tidal','roads','quay','world','coast','controls','outposts']);
  const pierFiles=new Set(['roads','pier-art','pier','world','coast','atlas','controls']);
  const arenaFiles=new Set(['quay','wind-and-roots','outposts','coast','genesis','controls','world','duels','roads','atlas','seeker-menu','reef-and-hollow','storm-and-ice',
    'wind-and-iron','glassfen','dusk-and-starfall','undersea-and-emberdeep','wellspring','awakening']);
  for(const file of ['compat', 'guide-story', 'tide-companion', 'genesis', 'reef-and-hollow', 'storm-and-ice', 'wind-and-iron', 'glassfen', 'roads', 'pier-art', 'pier', 'steps-land', 'steps-reef', 'steps', 'cut-land', 'cut-art', 'cut', 'fern-land', 'fern-art', 'fernway', 'copper-land', 'copper-art', 'copper', 'aurora-land', 'aurora-art', 'aurora', 'cloudwalk-land', 'cloudwalk-art', 'cloudwalk', 'foundry-land', 'foundry-art', 'foundry-run', 'marsh-land', 'marsh-art', 'lantern-marsh', 'strait-land', 'strait-art', 'beacon-strait', 'shoals-land', 'shoals-art', 'mirror-shoals', 'moon-land', 'moon-rooms', 'moonwake', 'moon-scenes', 'fall-land', 'crater-land', 'emberfall', 'hollow-land', 'bough-land', 'hollow', 'spire-land', 'array-land', 'spire', 'icefall-land', 'frost-art', 'frostlock', 'skyreach-land', 'skyreach-art', 'skyreach', 'iron-land', 'iron-art', 'iron-rail', 'fen-land', 'fen-art', 'fen-heart', 'port-land', 'port-rooms', 'port-art', 'last-ferry', 'starfall-land', 'sky-gallery', 'sky-art', 'sky-below', 'trench-land', 'trench-art', 'pearl-trench', 'rift-land', 'rift-art', 'cinderfall-rift', 'petal-land', 'petal-art', 'moonpetal-way', 'dawn-land', 'dawn-art', 'dawn-ascent', 'dusk-and-starfall', 'quiet-land', 'quiet-art', 'quiet-minute', 'bell-land', 'bell-art', 'first-bell', 'undersea-and-emberdeep', 'letter-art', 'spring-letters', 'wellspring', 'last-knock', 'awakening', 'quay', 'tidal-houses', 'tidal-land', 'brine-houses', 'brine-land', 'brine-bell', 'world', 'tidal', 'brine', 'guardian-poses', 'rivals', 'duels', 'glass-and-rail', 'wind-and-roots', 'coast', 'atlas', 'harbour', 'seeker-menu', 'outposts', 'controls']){
    const tag=document.createElement('script');
    tag.async=false;
    tag.src=world3D&&variants.has(file)?'3d/'+file+'.js?v='+build:
      ['seeker-menu','last-knock','outposts','controls','coast','atlas','world'].includes(file)?file+'.js?v='+build:file+'.js?v='+(guideFiles.has(file)?build:file==='rivals'?'20261229-roster72':['dawn-ascent','last-knock','genesis','harbour','seeker-menu'].includes(file)?'20261229-dawn1':['moonpetal-way','spring-letters'].includes(file)?'20261229-petal1':['cinderfall-rift','first-bell'].includes(file)?'20261229-chime1':['pearl-trench','quiet-minute'].includes(file)?'20261229-pearl1':['mirror-shoals','sky-below'].includes(file)?'20261229-starlight1':['beacon-strait','last-ferry'].includes(file)?'20261229-beacon1':['lantern-marsh','fen-heart'].includes(file)?'20261229-lotus1':['foundry-run','iron-rail','controls'].includes(file)?'20261229-forge1':['cloudwalk','skyreach'].includes(file)?'20261229-wings1':['aurora','frostlock'].includes(file)?'20261229-ghost1':['copper','spire','storm-and-ice','wind-and-roots'].includes(file)?'20261229-voltage1':['fernway','hollow','reef-and-hollow'].includes(file)?'20261228-forest1':['cut','emberfall'].includes(file)?'20261228-ember1':['steps','moonwake'].includes(file)?'20261228-reef1':['world','roads','pier','brine','coast'].includes(file)?'20261228-puzzles1':file==='outposts'?'20261228-curve1':(file==='moonpetal-way'||file==='roads')?'20261227-items1':(file==='seeker-menu'||file==='genesis')?'20261227-sprite1':vaultFiles.has(file)?'20261227-vault1':file==='outposts'?'20261227-radiant1':dawnFiles.has(file)?'20261227-dawn1':springFiles.has(file)?'20261227-spring1':petalFiles.has(file)?'20261227-petal1':bellFiles.has(file)?'20261227-bell1':riftFiles.has(file)?'20261227-rift1':quietFiles.has(file)?'20261227-quiet1':trenchFiles.has(file)?'20261227-pearl1':islesFiles.has(file)?'20261226-isles1':shoalFiles.has(file)?'20261226-shoals1':portFiles.has(file)?'20261226-port1':straitFiles.has(file)?'20261226-strait1':fenFiles.has(file)?'20261226-fen1':marshFiles.has(file)?'20261226-marsh1':ironFiles.has(file)?'20261226-iron1':runFiles.has(file)?'20261226-run8':skyFiles.has(file)?'20261226-sky1':cloudFiles.has(file)?'20261226-cloud1':frostFiles.has(file)?'20261226-frost1':auroraFiles.has(file)?'20261226-aurora1':spireFiles.has(file)?'20261226-spire1':copperFiles.has(file)?'20261226-copper1':hollowFiles.has(file)?'20261226-hollow1':fernFiles.has(file)?'20261225-fern1':fallFiles.has(file)?'20261225-fall1':cutFiles.has(file)?'20261225-cut1':moonFiles.has(file)?'20261225-moon1':stepFiles.has(file)?'20261225-steps1':brineFiles.has(file)?'20261225-cove1':tideFiles.has(file)?'20261225-tide1':pierFiles.has(file)?'20261225-pier1':arenaFiles.has(file)?'20261225-quay1':'20261225-story2');
    tag.onerror=fail;
    if(file==='controls')tag.onload=()=>{
      window.removeEventListener('error',check);
      if(world3D&&!window.City3?.active?.())return fail();
      if(!failed)chartHost.ready();
    };
    document.head.append(tag);
  }
}
