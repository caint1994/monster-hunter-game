// Scanborn artwork loading. Cosmetic only: never blocks scan rewards or combat.
(() => {
  "use strict";
  const roster = window.ScanbornMonsterPortraits || {};
  // These are exactly the individual renderers previously loaded by index.html.
  // Use a fixed allowlist, not a player-supplied filename.
  const additions=Object.freeze({
    Knockturn:'knockturn', Rimebell:'rimebell', Frillure:'frillure',
    Wreckhelm:'wreckhelm', Hypnook:'hypnook',
    Sicklecap:'sicklecap', Phantarc:'phantarc', Spartant:'spartant',
    Ginkata:'ginkata', Wickid:'wickid',
    Tundrum:'tundrum', Maplance:'maplance', Galemur:'galemur',
    Solotl:'solotl', Brontide:'brontide',
    Spirlock:'spirlock', Skirmusk:'skirmusk', Aureign:'aureign',
    Orcaldera:'orcaldera', Pangavolt:'pangavolt'
  });
  // Full-size dimensions, with the same aspect ratio in each 420px thumbnail.
  // Maplance and Galemur retain the complete source art on transparent margins.
  const portraitSizes=Object.freeze({
    Maplance:[1764,903], Galemur:[1320,1210], 'Galemur-radiant':[1405,1124],
    'Frillure-radiant':[1536,1024], Solotl:[1536,1024], Brontide:[1536,1024]
  });
  const stem=id=>"artwork/"+id+"/"+id;
  const rigs = Object.freeze({
    ...Object.fromEntries(Object.entries(additions).map(([name,id])=>[name,stem(id)+".js?v=1"])),
    Emberfang:"emberfang.js?v=20261228-sfx2", Blazetail:"blazetail.js?v=20261221-poses2",
    Infernodrake:"infernodrake.js?v=20261221-poses2", Cindercub:"cindercub.js?v=20261223-roster52",
    Lavabastion:"lavabastion.js?v=20261223-roster52", Volcanox:"volcanox.js?v=20261223-roster52",
    Tideclaw:"tideclaw.js?v=20261221-poses2", Riptalon:"riptalon.js?v=20261221-poses2", Abyssalord:"abyssalord.js?v=20261221-poses2",
    Voltrix:"voltrix.js?v=20261221-poses2", Stormvex:"stormvex.js?v=20261221-poses2", Thundermaw:"thundermaw.js?v=20261221-poses2",
    Mossback:"mossback.js?v=20261221-poses2", Briarhorn:"briarhorn.js?v=20261221-poses2", Elderbloom:"elderbloom.js?v=20261221-poses2",
    Terravex:"terravex.js?v=20261221-poses2", Cragclaw:"cragclaw.js?v=20261221-poses2", Tremormaw:"tremormaw.js?v=20261222-poses2",
    Frosthorn:"frosthorn.js?v=20261222-poses2", Glacierfang:"glacierfang.js?v=20261222-poses2", Frosttitan:"frosttitan.js?v=20261222-poses1",
    Gravolith:"gravolith.js?v=20261223-roster52", Bouldrake:"bouldrake.js?v=20261223-roster52", Monolithorn:"monolithorn.js?v=20261223-roster52",
    Zephyris:"zephyris.js?v=20261222-poses1", Gustrel:"gustrel.js?v=20261222-poses3", Tempestalon:"tempestalon.js?v=20261222-poses4",
    Luminala:"luminala.js?v=20261222-poses5", Prismwing:"prismwing.js?v=20261222-poses6", Solmystra:"solmystra.js?v=20261222-poses7",
    Ferravex:"ferravex.js?v=20261222-poses8", Gearmantis:"gearmantis.js?v=20261222-poses9", Steelarchon:"steelarchon.js?v=20261222-poses10",
    Scorpionyx:"scorpionyx.js?v=20261222-poses13", Virofang:"virofang.js?v=20261222-poses11",
    Venomcoil:"venomcoil.js?v=20261222-poses12", Psionyx:"psionyx.js?v=20261222-poses14", Nebuloom:"nebuloom.js?v=20261222-poses15q2",
    Astralume:"astralume.js?v=20261222-poses16", Cindergeist:"cindergeist.js?v=20261222-poses17", Mourveil:"mourveil.js?v=20261222-poses18", Smokewraith:"smokewraith.js?v=20261222-poses19", Razorfinn:"razorfinn.js?v=20261223-poses20", Coralith:"coralith.js?v=20261223-poses21a", Reefrazor:"reefrazor.js?v=20261223-roster52", Aquavelle:"aquavelle.js?v=20261223-roster52", Pearlora:"pearlora.js?v=20261223-roster52", Tidalume:"tidalume.js?v=20261223-roster52", Lavathan:"lavathan.js?v=20261223-roster52", Krakenor:"krakenor.js?v=20261223-roster52", Oaklord:"oaklord.js?v=20261223-roster52", Thundoraptor:"thundoraptor.js?v=20261223-roster52"
  });
  function portrait(name, full, battle = false, radiant = false) {
    if(Object.hasOwn(additions,name)){
      const base=stem(additions[name])+(radiant===true?"-radiant":"");
      const original=base+".webp?v=1";
      const [originalWidth,originalHeight]=(radiant===true&&portraitSizes[name+"-radiant"])||
        portraitSizes[name]||[1254,1254];
      return {src:full?original:base+"-thumb.webp?v=1",original,
        width:full?originalWidth:420,height:full?originalHeight:420*originalHeight/originalWidth,originalWidth,originalHeight};
    }
    if (!Object.hasOwn(roster, name)) return null;
    if (radiant === true) {
      const src = "assets/radiant/portraits/"+name.toLowerCase()+".webp?v=20261230-forms";
      return {src, original:src, width:448, height:448, originalWidth:448, originalHeight:448};
    }
    const [width,height,thumbWidth,thumbHeight,sourceHash,thumbHash] = roster[name];
    // Nebuloom uses four-legged battle-only fallback art, including reduced motion.
    // The original portrait and collection thumbnail remain unchanged.
    if (battle && full && name === "Nebuloom") {
      const src = "assets/stills/nebuloom-neutral.webp?v=2";
      return {src, original:src, width:768, height:768, originalWidth:768, originalHeight:768};
    }
    // Preserve the original art URLs used by the rig scripts. The thumbnail URL
    // is content-versioned so a replacement cannot keep displaying old artwork.
    const version = name==="Astralume" ? "?v=paddles2" : name==="Psionyx" ? "?v=sentinel1" : name==="Terravex" || name==="Zephyris" ? "?v=upright1"
      : name==="Gearmantis" ? "?v=twins1" : name==="Ferravex" ? "?v=horn1"
      : name==="Solmystra" ? "?v=weaver1" : name==="Tempestalon" ? "?v=swoop3" : "";
    const original = "artwork/roster-v2/"+name+".webp"+version;
    return {
      src: full ? original : "artwork/roster-thumbs/"+name+".webp?v="+thumbHash.slice(0,12),
      original, width:full?width:thumbWidth, height:full?height:thumbHeight,
      originalWidth:width, originalHeight:height
    };
  }
  const requests = new Map();
  function loadMotion(name, radiant = false) {
    const player=window.ScanbornRemakes;
    if(!player?.has(name))return loadOriginal(name,radiant);
    return player.prepare(name,radiant===true).then(()=>true,()=>loadOriginal(name,radiant));
  }
  function loadOriginal(name, radiant) {
    if (radiant === true && name === "Emberfang") return Promise.resolve();
    if (!Object.hasOwn(rigs,name) || !document.head) return Promise.resolve(false);
    if (requests.has(name)) return requests.get(name);
    const script = document.createElement("script");
    script.async = true;
    // Core move and reaction scripts are resident; each rig wraps those APIs and
    // mounts existing arena nodes immediately when its network request finishes.
    script.src = rigs[name];
    let resolve;
    const job = new Promise(done => { resolve = done; });
    requests.set(name, job);
    script.onload = () => resolve(true);
    script.onerror = () => {
      requests.delete(name);
      script.remove();
      resolve(false);
    };
    try { document.head.append(script); }
    catch { requests.delete(name); resolve(false); }
    return job;
  }
  // Warm only the current online lead(s), using the identical full-quality URL.
  // Retain at most four image references; no waiting on network or decoding.
  const warmImages = new Map();
  function warmBattle(name, radiant = false) {
    const asset = portrait(name, true, true, radiant);
    if (!asset || typeof Image !== "function") return;
    if (!warmImages.has(asset.src)) {
      const image = new Image();
      image.decoding = "async";
      image.onerror = () => {
        if (warmImages.get(asset.src) === image) warmImages.delete(asset.src);
      };
      warmImages.set(asset.src, image);
      if (warmImages.size > 4) warmImages.delete(warmImages.keys().next().value);
      image.src = asset.src;
    }
    void loadMotion(name, radiant);
  }
  // The original portrait manifest also contains a retired species.
  const names=Object.freeze(Object.keys(rigs).sort());
  window.ScanbornArtwork = Object.freeze({portrait, loadMotion, warmBattle, names});
})();

