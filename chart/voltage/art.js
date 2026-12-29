'use strict';
const glyphs={
  sound:'<path d="M4 10v4h4l5 4V6l-5 4H4zm12-2c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',
  mute:'<path d="M3 9v6h4l6 5V4L7 9H3zm14 0 5 6m0-6-5 6"/>',
  map:'<path d="M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zm7-2v16m6 2V5"/>',
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
  hint:'<path d="M9 17c0-3.5-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5.5-4 9zm1 4h4"/>',
  undo:'<path d="m8 4-6 6 6 6M2 10h12c9 0 9 10 1 10h-3"/>',
  reset:'<path d="M4 9a8.5 8.5 0 1 1 .5 7M4 3v6h6"/>',
  close:'<path d="M5 5l14 14M19 5 5 19"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  rail:'<path d="M8 2 4 22M16 2l4 20M6 5h12M5 10h14M3 15h18M2 21h20"/>',
  magnet:'<path d="M3 4h5v9a4 4 0 0 0 8 0V4h5v9a9 9 0 0 1-18 0ZM3 9h5m8 0h5"/>',
  bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7Z"/>',
  code:'<path d="M2 8V4h4m12 0h4v4M2 16v4h4m12 0h4v-4M6 9v6m4-6v6m3-6v6m5-6v6"/>',
  circuit:'<circle cx="5" cy="15" r="2"/><circle cx="19" cy="15" r="2"/><path d="M6 13l10-8M1 15h2m18 0h2M6 20h12"/>',
  power:'<circle cx="12" cy="12" r="3"/><path d="M9 11Q0 8 9 2h5q-4 4-1 7m1 1q7-6 8 4l-3 4q-1-5-5-4m-2 1q3 10-7 5l-2-5q5 3 7-1"/>',
  wave:'<path d="M2 12q3-16 7 0t7 0q3-16 6 0"/>'
};
const icon=(name,cls='')=>'<svg class="ico '+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">'+glyphs[name]+'</svg>';
const flag='<img src="../reef/art/flag.png" class="flag" alt="">';
const slot=(k,body,cls='',label='',disabled=false)=>'<button type="button" data-k="'+k+'" class="'+cls+'"'+(label?' aria-label="'+label+'"':'')+(disabled?' disabled':'')+'>'+body+'</button>';
const spot=(i,n=5)=>'ABCDE'[i%n]+(1+Math.floor(i/n));
const range=n=>Array.from({length:n},(_,i)=>i);
// Copper Heights & Stormspire • a winged lightning medal in Seeker colours.
const goldMedal='<svg viewBox="0 0 48 44" shape-rendering="crispEdges" aria-hidden="true">'+
 '<path fill="#6b352a" d="M12 23h24l3 20-10-4-5 5-5-5-10 4z"/>'+
 '<path fill="#38bfff" d="M14 24h8l-4 12-6 3zm12 0h8l2 15-6-3z"/>'+
 '<path fill="#ffe79d" d="M1 8h46v5h-3v5h-4v5h-5v4H13v-4H8v-5H4v-5H1z"/>'+
 '<path fill="#d97d30" d="M3 11h42v2H3zm3 5h36v2H6zm5 5h26v2H11z"/>'+
 '<path fill="#ffe297" d="M17 2h14v3h5v5h3v14h-3v5h-5v3H17v-3h-5v-5H9V10h3V5h5z"/>'+
 '<path fill="#ffa62c" d="M18 4h12v3h4v4h3v12h-3v4h-4v3H18v-3h-4v-4h-3V11h3V7h4z"/>'+
 '<path fill="#733820" d="M19 6h10v3h4v4h2v9h-3v3h-3v3H19v-3h-3v-3h-3V12h3V9h3z"/>'+
 '<path fill="#ffce38" d="M24 8h7l-5 7h5L18 27l4-9h-5z"/>'+
 '<path fill="#fff9ab" d="M24 8h6l-6 7h-4zM17 2h12v2H17zM5 9h7v2H5zM36 9h7v2h-7z"/></svg>';
