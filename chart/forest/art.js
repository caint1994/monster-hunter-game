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
  flower:'<path d="M10 8C3-2 0 11 7 12c-9 5 2 13 5 5 3 8 14 0 5-5 8-2 3-14-3-4 2-9-6-9-4 0Z"/><circle cx="12" cy="12" r="3"/>',
  leaf:'<path d="M4 18C1 6 9 5 21 3c-2 14-6 18-17 15Zm-1 3L15 9"/>',
  branch:'<path d="M12 22V8M4 10v3l8 4m8-7v3l-8 4"/><circle cx="12" cy="5" r="3"/><circle cx="4" cy="8" r="2"/><circle cx="20" cy="8" r="2"/>',
  print:'<path d="M10 4Q1 9 3 17q2 5 7 2Zm4 0q9 5 7 13-2 5-7 2Z"/>',
  drop:'<path d="M12 2c0 3-7 9-7 13a7 7 0 0 0 14 0c0-4-7-10-7-13ZM9 15q0 2 2 3"/>',
  bell:'<path d="M4 17c4-3-1-12 8-12s4 9 8 12H4zm6 3q2 3 4 0M12 5V2"/>',
  vine:'<path d="M2 4q10-2 10 9Q3 13 2 4Zm20 1q-10-2-10 11 9 0 10-11ZM12 13v9"/>'
};
const icon=(name,cls='')=>'<svg class="ico '+cls+'" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">'+glyphs[name]+'</svg>';
const flag='<img src="../reef/art/flag.png" class="flag" alt="">';
const slot=(k,body,cls='',label='',disabled=false)=>'<button type="button" data-k="'+k+'" class="'+cls+'"'+(label?' aria-label="'+label+'"':'')+(disabled?' disabled':'')+'>'+body+'</button>';
const spot=(i,n=5)=>'ABCDE'[i%n]+(1+Math.floor(i/n));
const range=n=>Array.from({length:n},(_,i)=>i);
