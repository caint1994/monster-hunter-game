// A presentation of an already-saved hatch. The only input is the resulting
// monster, never an egg seed or a second copy of the reward calculation.
(() => {
  'use strict';
  const shell = `
    <svg class="hatch-shell" viewBox="0 0 180 212" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="hatchOpal" cx="30%" cy="20%" r="82%">
          <stop stop-color="#fff"/><stop offset=".21" stop-color="#c2fbff"/>
          <stop offset=".5" stop-color="#63cde0"/><stop offset=".84" stop-color="#3473bb"/>
          <stop offset=".96" stop-color="#26458e"/><stop offset="1" stop-color="#64cfe8"/>
        </radialGradient>
        <linearGradient id="hatchGold" x2=".9" y2=".4">
          <stop stop-color="#d18543"/><stop offset=".32" stop-color="#fff9c7"/>
          <stop offset=".65" stop-color="#ffc166"/><stop offset="1" stop-color="#b75e28"/>
        </linearGradient>
        <radialGradient id="hatchJewel" cx="30%" cy="24%" r="76%">
          <stop stop-color="#fff"/><stop offset=".3" stop-color="#ffde83"/><stop offset="1" stop-color="#e47414"/>
        </radialGradient>
        <g id="hatchShellArt" stroke-linejoin="round">
          <path d="M90 5C53 5 12 82 12 131a78 76 0 0 0 156 0C168 82 127 5 90 5Z" fill="url(#hatchOpal)" stroke="#bdffff" stroke-width="2"/>
          <path d="M14 113Q42 130 90 99Q139 130 166 113L167 142Q138 160 90 129Q42 160 13 142Z" fill="#173961" stroke="url(#hatchGold)" stroke-width="5"/>
          <path d="M90 49L98 73L90 90L82 73Z M38 89L45 101L34 110L30 98Z M142 89L135 101L146 110L150 98Z M90 183L82 165L90 153L98 165Z" fill="#2876aa" stroke="#b2f7ff" stroke-width="1.5"/>
          <path d="M23 122L30 129L23 135L17 129Z M45 121L52 128L45 135L38 128Z M157 122L150 129L157 135L163 129Z M135 121L128 128L135 135L142 128Z" fill="#8df7ff"/>
          <path d="M90 80L118 116L90 153L62 116Z" fill="#132e52" stroke="url(#hatchGold)" stroke-width="5"/>
          <path d="M90 91L96 109L110 116L96 123L90 141L84 123L70 116L84 109Z" fill="url(#hatchJewel)" stroke="#fff7b4" stroke-width="2"/>
          <path d="M40 65Q54 33 73 23Q54 44 48 65Z" fill="white" opacity=".8"/>
        </g>
        <path id="hatchSeam" d="M6 91L32 76L42 90L62 84L74 102L90 96L100 113L122 93L130 98L147 75L174 89"/>
        <clipPath id="hatchTop"><path d="M6 91L32 76L42 90L62 84L74 102L90 96L100 113L122 93L130 98L147 75L174 89V0H6Z"/></clipPath>
        <clipPath id="hatchBase"><path d="M6 91L32 76L42 90L62 84L74 102L90 96L100 113L122 93L130 98L147 75L174 89V212H6Z"/></clipPath>
      </defs>
      <g class="hatch-cap"><use href="#hatchShellArt" clip-path="url(#hatchTop)"/></g>
      <g class="hatch-base"><use href="#hatchShellArt" clip-path="url(#hatchBase)"/></g>
      <g class="hatch-cracks" stroke="#fffde3" stroke-width="4" fill="none">
        <use href="#hatchSeam"/>
        <path d="M62 84L67 67L61 51L78 34M100 113L113 133L99 155L113 175L104 199M147 75L131 66L131 53" stroke-width="2.4"/>
      </g>
    </svg>`;

  function show(monster, kind, {createArtwork, monsterPersonality, geneticTrait, potentialSummary, playGameSound}) {
    const dialog = document.createElement('dialog');
    if (!dialog.showModal || document.getElementById('hatchReveal')) return false;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const reduced = () => motion?.matches || document.documentElement.classList.contains('scanborn-reduced-motion');
    dialog.id = 'hatchReveal';
    dialog.dataset.kind = kind;
    dialog.setAttribute('aria-labelledby', 'hatchTitle');
    dialog.innerHTML = `
      <div class="hatch-content">
        <div class="hatch-stage" aria-hidden="true">
          <div class="hatch-orbit"></div><div class="hatch-platform"></div>
          ${shell}
          <div class="hatch-light"></div><div class="hatch-sparks"></div>
          <div class="hatch-actor" hidden><canvas hidden></canvas></div>
        </div>
        <div class="hatch-card">
          <div role="status" aria-atomic="true">
            <span class="hatch-kind"></span>
            <h2 id="hatchTitle">Hatching…</h2>
            <div class="hatch-result" hidden>
              <strong class="hatch-rarity"></strong>
              <dl class="hatch-facts"></dl>
            </div>
          </div>
          <button type="button" autofocus>Skip</button>
        </div>
      </div>`;
    const get = selector => dialog.querySelector(selector);
    const button = get('button');
    const label = get('.hatch-kind');
    const actor = get('.hatch-actor');
    const canvas = get('canvas');
    const source = kind === 'breeding' ? 'Breeding Egg' : 'Mystery Egg';
    label.textContent = source;
    const art = createArtwork(monster, true);
    actor.append(art);
    const facts = [
      ['Personality', monsterPersonality(monster)?.name],
      ['Genetic trait', geneticTrait(monster)],
      ['Potential', potentialSummary(monster)]
    ];
    const radiant = monster.radiant === true;
    const legendary = monster.rarity === 'Legendary';
    const sparks = get('.hatch-sparks');
    for (let i = 0; i < 24; i++) {
      const spark = document.createElement('i');
      spark.style.setProperty('--angle', (i * 137.5) + 'deg');
      spark.style.setProperty('--delay', (i % 4) * 36 + 'ms');
      sparks.append(spark);
    }
    let timer, pose, revealed = false;
    function reveal() {
      if (revealed || !dialog.open) return;
      revealed = true;
      clearTimeout(timer);
      if (radiant) dialog.classList.add('hatch-radiant');
      if (legendary) dialog.classList.add('hatch-legendary');
      dialog.dataset.revealed = 'true';
      label.textContent = source + ' hatched!';
      get('h2').textContent = monster.name;
      get('.hatch-rarity').textContent = (radiant ? '✦ Radiant · ' : '') + monster.rarity + (legendary ? ' ✦' : '');
      for (const [name, value] of facts) {
        const term = document.createElement('dt'), detail = document.createElement('dd');
        term.textContent = name;
        detail.textContent = value || 'None';
        get('dl').append(term, detail);
      }
      get('.hatch-result').hidden = actor.hidden = false;
      button.textContent = 'Continue';
      pose?.play('victory');
      window.ScanbornCries?.discovery?.(monster);
    }
    function skip() {
      dialog.classList.add('hatch-instant');
      reveal();
    }
    function cleanup() {
      clearTimeout(timer);
      motion?.removeEventListener?.('change', skip);
      dialog.remove();
      pose?.destroy();
      window.ScanbornCries?.stop?.('discovery');
    }
    dialog.addEventListener('close', cleanup, {once:true});
    dialog.addEventListener('cancel', event => {
      if (!revealed) { event.preventDefault(); skip(); }
    });
    button.onclick = () => revealed ? dialog.close() : skip();
    document.body.append(dialog);
    try { dialog.showModal(); } catch { dialog.remove(); return false; }
    if (reduced()) skip();
    else {
      motion?.addEventListener?.('change', skip);
      timer = setTimeout(reveal, 2200);
      playGameSound('egg');
      window.ScanbornCries?.prepare?.(monster);
      // Reuse the close-up pose player without touching either battle slot.
      // The full portrait stays available if the pose sheets fail to load.
      try {
        pose = window.ScanbornStills?.training?.(canvas, monster);
        if (pose) canvas.width = canvas.height = 640;
      } catch { canvas.hidden = true; }
    }
    return true;
  }
  window.ScanbornHatchReveal = Object.freeze({show});
})();
