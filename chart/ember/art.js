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
  turn:'<path stroke-width="2.6" d="M20 9a8.2 8.2 0 1 0 -.7 8M20 3v7h-7"/>',
  up:'<path stroke-width="3" d="M5 15l7-7 7 7"/>',
  crate:'<path d="M2 5h20v16H2zM4 6l16 14M4 20 20 6m-18 3h20"/>',
  rail:'<path d="M7 3 5 21m12-18 2 18M5 5h14M4 10h16M3 15h18M2 20h20"/>',
  dial:'<circle cx="12" cy="12" r="9"/><path d="m12 12 4-5m-11 5h1m12 0h1M12 5v1M10 18h4"/>',
  lens:'<path d="M4 6l6-3h5l5 5v7l-6 6H8l-5-5zM5 5l14 12M7 20l11-14"/>',
  tank:'<path d="M4 3h16M6 3v15q0 3 3 3h6q3 0 3-3V3M6 12q3-2 6 0t6 0M6 7h4m-4 9h4"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 1 1 10 0v3m-5 4v3"/>',
  cart:'<path d="M2 6h20l-3 10H5L2 6zm5 4h10"/><circle cx="7" cy="20" r="1.5"/><circle cx="17" cy="20" r="1.5"/>'
};
const icon=(name,cls='')=>'<svg class="ico '+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">'+glyphs[name]+'</svg>';
const flag='<img src="../reef/art/flag.png" class="flag" alt="">';
const symbols=[
 '<path d="M10 1h3v2h2v3h2v4h2V8h2v9h-2v3h-3v2H8v-1H5v-3H3v-7h2v2h2V8h2V6h2V3h-1z" fill="#be3327"/><path d="M11 2h2v2h2v4h2v4h2V9h1v6h-2v3h-3v2H8v-2H6v-2H4v-3h2v1h2v-4h2V7h2V4h-1z" fill="#ff6e29"/><path d="M13 7h1v4h2v4h2v-2h1v3h-2v2h-2v2H9v-1H7v-4h2v-2h2v-3h2z" fill="#ffbc38"/><path d="M12 12h1v3h2v4h-2v1h-3v-2H9v-2h2v-2h1z" fill="#fff8be"/>',
 '<path d="m12 1 10 9v4l-10 9L2 14v-4z" fill="#1574ba"/><path d="m12 1 9 10-9 10-9-10z" fill="#40e3f2"/><path d="m12 2 4 9-4 9-4-9z" fill="#91ffff"/><path d="m3 11 5 1 4 8zm13 0 5-1-9-8z" fill="#2dbcdc"/><path d="M12 2 8 11H3z" fill="#c4ffff"/><path d="m12 20 9-9-5 1z" fill="#1686cb"/><path d="M11 5h2v3h-2zM7 9h3v2H7z" fill="white"/>',
 '<path d="M10 1h4v4h-4zM1 10h4v4H1zm18 0h4v4h-4zM10 19h4v4h-4zM4 4h4v4H4zm12 0h4v4h-4zM4 16h4v4H4zm12 0h4v4h-4z" fill="#ffae2e"/><path d="M9 5h6v2h2v2h2v6h-2v2h-2v2H9v-2H7v-2H5V9h2V7h2z" fill="#e78318"/><path d="M9 5h6v2h2v2h2v4h-2v2h-2v2H9v-2H7v-2H5V9h2V7h2z" fill="#ffdb39"/><path d="M9 7h5v2h-4v1H9v3H7V9h2z" fill="#fffbc5"/><path d="M10 10h4v4h-4z" fill="#fff18d"/>',
 '<path d="M2 4h20v17H2z" fill="#52252a"/><path d="M3 5h18v14H3z" fill="#d48036"/><path d="M6 8h12v9H6z" fill="#884326"/><path d="M3 5h18v2H3zM3 7h2v10H3z" fill="#ffd17c"/><path stroke="#efaa56" stroke-width="2.5" d="m5 6 14 12M5 18 19 6"/><path fill="#fff5ae" d="M10 2h4v9h-4z"/>',
 '<path fill="#b36547" d="M5 14h2v-2h2v-2h6v2h2v2h2v5h-4v-1H9v1H5zM3 7h4v5H3zm5-4h3v5H8zm5 0h3v5h-3zm4 4h4v5h-4z"/>'
];
const emblems=['flame','crystal','sun'];
const mark=(n,cls='')=>'<svg viewBox="0 0 24 24" class="pixel '+cls+'" shape-rendering="crispEdges" aria-hidden="true">'+symbols[n]+'</svg>';
const slot=(k,body,cls='',label='',disabled=false)=>'<button type="button" data-k="'+k+'" class="'+cls+'"'+(label?' aria-label="'+label+'"':'')+(disabled?' disabled':'')+'>'+body+'</button>';
const spot=(i,n=5)=>'ABCDE'[i%n]+(1+Math.floor(i/n));
const range=n=>Array.from({length:n},(_,i)=>i);
