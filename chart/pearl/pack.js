'use strict';
// A pearl cupped in an open gold shell. Its rim takes the colour of the
// brass bell or service pod used on the crossing from Starfall.
const pearlTint=pearlMap?'#ffcb79':'#7bf5e7';
const pearlMedal='<svg class="prize" viewBox="0 0 80 80" aria-hidden="true">'+
 '<path d="M21 45 7 76l16-5 7 8 10-26 10 26 7-8 16 5-14-31" fill="#196089" stroke="#071b3b" stroke-width="2"/>'+
 '<path d="M24 48 14 71l12-5 3 7 9-21m18-4 10 23-12-5-3 7-9-21" fill="'+pearlTint+'"/>'+
 '<circle cx="40" cy="35" r="32" fill="#c47922" stroke="#3f2335" stroke-width="2"/>'+
 '<circle cx="40" cy="34" r="29" fill="#0b3852" stroke="#ffec98" stroke-width="4"/>'+
 range(16).map(i=>'<circle cx="40" cy="9" r="1.25" fill="#fff6ca" transform="rotate('+i*22.5+' 40 34)"/>').join('')+
 '<path d="M33 51 16 31Q14 23 23 23Q23 15 32 18Q40 8 48 18Q57 15 57 23Q66 23 64 31L47 51Z" fill="#ffa63b" stroke="#fff1ac" stroke-width="2"/>'+
 '<path d="M23 23 38 50 32 18 40 50 48 18 42 50 57 23" stroke="#fff1a0" stroke-width="2.5" fill="none"/>'+
 '<ellipse cx="40" cy="45" rx="16" ry="7" fill="#923f39"/>'+
 '<circle cx="40" cy="37" r="12" fill="#b7a6f8" stroke="#734857" stroke-width="1.5"/>'+
 '<circle cx="39" cy="35" r="10" fill="#98f0ff"/><circle cx="38" cy="34" r="8" fill="#f7fffb"/>'+
 '<circle cx="34" cy="31" r="3" fill="white"/><path d="M21 39Q40 53 59 39Q55 55 40 55T21 39Z" fill="#ffbd42" stroke="#fff1a1" stroke-width="2"/>'+
 '<path d="m59 1 2 8 8 2-8 2-2 8-2-8-8-2 8-2Z" fill="#fffbd6"/></svg>';
Object.assign(glyphs,{
 vane:'<circle cx="12" cy="12" r="9"/><path d="m16 5-1 9-7 5 1-9Zm-6 6 4 2M12 1v3M1 12h3m16 0h3M12 20v3"/>',
 vent:'<path d="M2 21h20M4 21l4-9h8l4 9M7 12h10M7 8q-3-2 0-5m5 5q-3-3 0-6m5 6q-3-2 0-5M9 18h6"/>',
 lamps:'<path d="M3 17q2-2 5 0t5 0q3-2 5 0t4 0M4 21h16M7 15l2-6h6l2 6M10 9V5h4v4M12 1v1M3 5l3 1m12 0 3-1"/>',
 soup:'<path d="M2 12h20Q20 20 12 20T2 12ZM8 22h8M7 9c2-4-2-3 0-6m5 6c2-3-2-4 0-7m5 7c2-4-2-3 0-6"/>',
 ferry:'<path d="M2 13h20l-4 5H6Zm3-1V7h13v5m-9 0V7m4 5V7M7 7V3h4v4M2 21q2-2 5 0t5 0q2-2 5 0t5 0"/>',
 radioReel:'<circle cx="12" cy="12" r="10"/><circle cx="12" cy="7" r="2"/><circle cx="8" cy="15" r="2"/><circle cx="16" cy="15" r="2"/><path d="M12 22h10"/>',
 pulseReel:'<path d="M1 12h3l2-6 3 12 3-15 3 18 3-12 2 3h3M2 3h4m12 18h4"/>'
});
const puzzlePack={
 session:'pearlSession',region:'Pearl Trench & The Undersea',chapter:'The Quiet Minute',
 award:'Gold Pearl Mastery',medal:pearlMedal,
 standard:[...trenchGames,...cityGames],expert:[...expertTrenchGames,...expertCityGames],
 inputs:[...trenchInputs,...cityInputs],
 area:i=>i<3?'Pearl Trench':i<5?'Old Town':'Signal Archive',
 episodes:[
  ['Tide Vane',pearlMap?'marina':'riven',pearlMap?'Marina':'Riven',pearlMap?
   '“The cable’s pinned under the reef. Guide the vane down to it. When the needle points south, I’ll pull from the bell.”':
   '“I’ve cut the pod’s engine. See that cable in the sand? Bring the vane alongside and point it south.”',
   'The cable springs free. A rush of clear water opens a way back to the dock.','vane'],
  ['Black Smokers','Coralith','Coralith','Coralith taps the gauge on a hissing pipe. Someone has circled the number 2 in red grease pencil.',
   'The hiss fades. Three knocks travel along the pipe. A fourth comes through the water.','vent'],
  ['Rescue Buoy','Pearlora','Pearlora','Pearlora drops a pearl into the rim of the buoy. A red lamp flickers. Below it, a street curves into the dark.',
   'Two beams cut through the silt. You know that street. It leads to Dr. Lyra’s lab.','lamps'],
  ['Relief Kitchen','lyra','Dr. Lyra','“Blanket first, then the soup. Put the bread on top so it stays dry. Someone’s coming back for that basket.”',
   'A little girl ties the handles together and points up the hill. “Gran’s waiting for me up there.”','soup'],
  ['Last Ferry','Aquavelle','Aquavelle','Aquavelle steadies a skiff against the pier. Across the channel, the last ferry sounds its horn. Families are still waiting.',
   'You check the list again. Someone’s crossed out Marina’s name. In the margin, a note says she went back for the bread.','ferry'],
  ['West Reel','marina','Marina','“This one recorded the harbour radio. I can hear Lyra between the clicks. Can you clean it up?”',
   'Three knocks, a second apart. Then Lyra’s voice. “If anyone can hear me, please. Show them the way home.”','radioReel'],
  ['East Reel','Abyssalord','Abyssalord','The second reel recorded the water under the boats. The call comes back in reverse. A fourth pulse lights the glass.',
   'The pulse stops at every boat in turn. Something brushes a wooden keel. A vast shadow rises behind the glass.','pulseReel']
 ]
};
