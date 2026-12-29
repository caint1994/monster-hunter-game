'use strict';
// The points of the Observatory compass double as Prismwing's wings.
const starMedal='<svg class="prize" viewBox="0 0 80 80" aria-hidden="true">'+
 '<path d="M21 44 9 77l16-6 6 8 9-26 9 26 6-8 16 6-12-33" fill="#9255ca" stroke="#2c174c" stroke-width="2"/>'+
 '<path d="M24 50 15 71l12-5 3 7 7-21m19-2 9 21-12-5-3 7-7-21" fill="#ffca5a"/>'+
 '<circle cx="40" cy="35" r="32" fill="#eb8d35" stroke="#4d2258" stroke-width="2"/>'+
 '<circle cx="40" cy="34" r="29" fill="#252452" stroke="#ffed9c" stroke-width="4"/>'+
 range(12).map(i=>'<path d="M38 8h4l-2 5z" fill="#fff1ba" transform="rotate('+i*30+' 40 34)"/>').join('')+
 '<path d="M40 35Q25 12 16 21L27 37 17 44 32 46ZM40 35Q55 12 64 21L53 37 63 44 48 46Z" fill="#76e6ff" stroke="#c3fdff" stroke-width="1.5"/>'+
 '<path d="M40 9 46 28 62 34 46 40 40 59 34 40 18 34 34 28Z" fill="#ffb137" stroke="#fff1ac" stroke-width="2"/>'+
 '<path d="M40 13V34H22L35 29ZM40 55V34H58L45 39Z" fill="#ffed89"/>'+
 '<path d="M40 24 47 34 40 44 33 34Z" fill="#ad7dff" stroke="#fff5c5" stroke-width="2"/><path d="M40 27V34H35Z" fill="white"/>'+
 '<path d="m64 1 2 8 8 2-8 2-2 8-2-8-8-2 8-2Z" fill="#fffbd6"/></svg>';
Object.assign(glyphs,{
 chimes:'<path d="M2 11V9a10 8 0 0 1 20 0v2M6 6v4m6-7v7m6-4v4M3 17h6l-1-5H4Zm6 2h6l-1-7h-4Zm6-2h6l-1-5h-4ZM6 19v1m6 1v1m6-3v1"/>',
 phase:'<circle cx="12" cy="12" r="10"/><path d="M12 6a6 6 0 1 0 6 8 7 7 0 0 1-6-8Zm4-1v5m-2-3h5"/>',
 whale:'<path d="M2 13c0-7 8-9 12-3l4 5q3-2 2-5l-4-3 4 1 2-4q2 6-2 7M2 13q3 9 12 6l5-3M2 13l6 1M7 11h.2M10 7 8 3m3 2 2-3"/>',
 kite:'<path d="M3 7 17 2l4 7-9 11Zm0 0 18 2M17 2l-5 18c-5 6-5-5-10 1"/>',
 lens:'<circle cx="10" cy="10" r="8"/><path d="m16 16 6 6M6 10q0-4 4-4m3 6 5-3 3 2"/>',
 plate:'<path d="M2 3h20v18H2ZM6 3v18M18 3v18M2 9h4M2 15h4M18 9h4M18 15h4M9 14l3-6 3 6Z"/>',
 projector:'<rect x="2" y="10" width="13" height="9" rx="2"/><path d="M15 13l7-3v10l-7-3ZM8 19v3"/><circle cx="6" cy="6" r="3.5"/><circle cx="14" cy="6" r="3.5"/>'
});
const puzzlePack={
 session:'starlightSession',region:'Mirror Shoals & Starfall Isles',chapter:'The Sky Below',
 award:'Gold Starlight Mastery',medal:starMedal,
 standard:[...shoalGames,...isleGames],expert:[...expertShoalGames,...expertIsleGames],
 inputs:[...shoalInputs,...isleInputs],
 area:i=>i<3?'Mirror Shoals':i<5?'Starfall Isles':'Observatory',
 episodes:[
  ['Chime Arch','Coralith','Coralith','Coralith holds the ticket up to the arch. Through the three holes you see a middle bell, a small one and a large one.',
   'A gangplank drops below the waves. Nell leans out of a window and points at the stars in the wake.','chimes'],
  ['Moon Dial','Astralume','Astralume','Astralume steps onto the dial. Its shadow keeps walking, even when it stops.',
   'The water strikes midnight. Your watch says 11:59. For one minute, the two ferries share a deck.','phase'],
  ['Glass Whale','Tidalume','Tidalume','The whale sings the boarding call. Tidalume answers with the last note first. Three rows of glass ribs light up.',
   'The whale plays Lyra’s cough back to you. Even the gull cries in exactly the same place.','whale'],
  ['Sun Kite','Gustrel','Gustrel',starBird?
   'Gustrel nudges the kite into the breeze. A tiny paper bird is caught in the tail. You recognise the crease in its wing.':
   'Gustrel sniffs the kite string. A paper boat is sailing up it, leaving a trail of drops in the air.',
   'The kite’s mirror catches the ferry. On the lower deck, Lyra is talking to an empty seat.','kite'],
  ['Tide Lens','riven','Riven','“Look down. See that window on the seabed? It’s the one I broke at Genesis Lab. Lyra still hasn’t had it fixed.”',
   'A woman in goggles opens the window. A thin silver line runs from the glass to the moon dial.','lens'],
  ['Darkroom','lyra','Dr. Lyra','Lyra’s handwriting runs along the film sleeve. “Keep the red lamp on. If you see a wing, develop the next frame too.”',
   'You tilt the negative. A wingtip moves between two stills of the same minute.','plate'],
  ['Projector','Prismwing','Prismwing','Prismwing shields the reel with its wings. The same sunrise keeps catching on one frame. Lyra turns towards you.',
   'For a moment all three beams agree. You can read Lyra’s lips. Then Prismwing closes its wings over the lens.','projector']
 ]
};
