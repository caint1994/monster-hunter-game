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
const spot=(i,n=5)=>'ABCDEFGHIJ'[i%n]+(1+Math.floor(i/n));
const range=n=>Array.from({length:n},(_,i)=>i);
// Gold Mastery · the Ice Prism set in a six-armed snowflake.
Object.assign(glyphs,{
 radio:'<circle cx="12" cy="10" r="2"/><path d="M8 6q-4 4 0 8m8-8q4 4 0 8M5 3q-7 7 0 14M19 3q7 7 0 14M9 21l3-9 3 9M9 19h6"/>',
 sled:'<path d="M2 17q1 4 5 4h14M9 21v-5m8 5v-5M5 16h16M3 6h4l3 9m2-5h7v6M3 3h4"/>',
 blackbox:'<path d="M3 6h18v12H3zM3 9h18M7 13h3m4 0h3"/>',
 lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M7 10V7a5 5 0 1 1 10 0v3m-5 4v3"/>',
 echo:'<path d="M3 9v6m4-9v12m5-15v18m5-15v12m4-9v6"/>',
 prism:'<path d="m5 9 7-7 7 7-2 9-5 4-5-4zm0 0h14m-7-7v20"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
 tiles:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>'
});
const goldMedal='<svg class="prize" viewBox="0 0 68 68" aria-hidden="true">'+
 '<path fill="#e08c24" stroke="#451d34" stroke-width="3" d="M19 33 7 63l14-4 7 7 7-24 8 24 6-8 13 4-14-32z"/>'+
 '<path fill="#2185bb" d="m21 37-9 20 10-3 5 6 7-19 9 19 5-7 9 4-10-22z"/>'+
 '<path fill="#ffd969" stroke="#51213a" stroke-width="3" d="M34 2 42 6 52 6 56 14 64 21 62 32 63 39 55 46 51 55 40 55 34 59 26 55 17 55 12 46 5 40 6 30 4 21 12 14 16 6 26 6z"/>'+
 '<circle cx="34" cy="30" r="24" fill="#cb6927"/><circle cx="34" cy="30" r="21" fill="#194864" stroke="#fff2ad" stroke-width="2.5"/>'+
 range(6).map(j=>'<path d="M34 12v17m-5-13 5 5 5-5" fill="none" stroke="#ffe078" stroke-width="3.5" stroke-linecap="round" transform="rotate('+j*60+' 34 30)"/>').join('')+
 '<path d="m34 21 8 9-8 9-8-9z" fill="#5ff8ff" stroke="#fff5ba" stroke-width="2"/><path d="m34 23-6 7h6z" fill="#fff"/></svg>';
