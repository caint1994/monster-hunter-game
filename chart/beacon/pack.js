'use strict';
// The light in the medal matches the rescue signal sent from the watch post.
const signalColour=beaconBlue?'#88edff':'#ffdf75';
const beaconMedal='<svg class="prize" viewBox="0 0 76 78" aria-hidden="true">'+
 '<path d="M19 44 8 75l15-7 5 8 10-24 10 24 5-8 15 7-11-31" fill="#e0684a" stroke="#522738" stroke-width="2"/>'+
 '<path d="m24 44-9 23 4-2 9-20m24-1 9 23-4-2-9-20" fill="#ffde81"/>'+
 '<circle cx="38" cy="34" r="31" fill="#ffbf43" stroke="#6d361e" stroke-width="2.5"/>'+
 '<circle cx="38" cy="33" r="26" fill="#112e52" stroke="#ffed91" stroke-width="3"/>'+
 range(16).map(i=>'<path d="M36 5h4l-2 5z" fill="#ffefb6" transform="rotate('+i*22.5+' 38 33)"/>').join('')+
 '<path d="M39 24 15 19v10zM37 24l24-5v10z" fill="'+signalColour+'"/>'+
 '<path d="M27 47h22l-5-19H32Z" fill="#ffda6c" stroke="#8a441c" stroke-width="2"/>'+
 '<path d="M30 35h16l1 5H29Z" fill="#f47534"/>'+
 '<path d="M29 28h18v3H29zM28 21l10-9 10 9Z" fill="#ffc74a"/>'+
 '<path d="M32 21h12v7H32z" fill="'+signalColour+'"/><path d="M37 21h2v7h-2z" fill="#ffffec"/>'+
 '<path d="M19 46q4 5 9 0 5 5 10 0 5 5 10 0 5 5 9 0" fill="none" stroke="#93f7ef" stroke-width="3"/>'+
 '<path d="m57 3 2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#fffaec"/></svg>';
Object.assign(glyphs,{
 crane:'<path d="M4 21V6L8 2l13 5H2m6 0v14m-6 0h9M4 9l4 4-4 4m14-10v6a3 3 0 1 1-3 3"/>',
 mast:'<path d="M4 21V3m0 1C11 0 13 9 20 4v10c-7 5-9-4-16 0m5-10v9m6-8v10"/>',
 buoy:'<path d="M2 20q3-3 5 0t5 0 5 0 5 0M7 17l-3-5h16l-3 5M9 12l1-6h4l1 6M12 6V2M4 5l2 2m14-2-2 2"/>',
 bell:'<path d="M5 13V9a7 7 0 0 1 14 0v4l2 4H3l2-4Zm4 8h6"/><circle cx="12" cy="10" r="3"/>',
 weight:'<path d="M12 2v19m-5 0h10M3 6h18M6 6l-4 9h8L6 6Zm12 0-4 9h8l-4-9ZM2 15q4 5 8 0m4 0q4 5 8 0"/>',
 cabin:'<path d="M4 21h16M6 21V3h12v18M9 7h6l-4 7m4 2v1"/>',
 ticket:'<path d="M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4V5Zm14 2v1m0 3v2m0 3v1M6 9h6m-6 5h4"/>'
});
const puzzlePack={
 session:'beaconSession',region:'Beacon Strait & Duskport',chapter:'The Missing Minute',
 award:'Gold Beacon Mastery',medal:beaconMedal,
 standard:[...straitGames,...portGames],expert:[...expertStraitGames,...expertPortGames],
 inputs:[...straitInputs,...portInputs],
 area:i=>i<3?'Beacon Strait':i===3?'Duskport':i===4?'Clockworks':'Midnight ferry',
 episodes:[
  ['Mail Crane','Ferravex','Ferravex','A drop falls from the red mailbag. Ferravex watches it hit the sea, then fly straight back up the rope.',
   'The bag swings over the pier. Inside is a letter with a postmark of 11:59.','crane'],
  ['Flag Mast','riven','Riven','“Nell drew the flags on her letter. Look up. The wind’s pushing them towards the ferry.”',
   'A girl waves from the window seat. A second later the ferry vanishes.','mast'],
  ['Buoy Field','Tideclaw','Tideclaw','Tideclaw taps the hull. You count the buoys by their bells, but the sound keeps coming from behind you.',
   'The mist splits down the middle. There’s Nell again, still waving.','buoy'],
  ['Diving Bell','marina','Marina',beaconBlue?
   '“Your blue beam lit up two wakes. I heard a child calling from the bell under the pier.”':
   '“The amber light caught the cabin window. I could see the girl, but her voice came from below the pier.”',
   'A voice calls out. “Can you see my lamp?” A dry pennant hangs from the wet rope.','bell'],
  ['Counterweights','Gearmantis','Gearmantis','Gearmantis catches a loose gear. The lighthouse lens tips towards the sea and the stairs jam halfway down.',
   'The stairs unfold. A blue scale slips free of the teeth and lands at your feet.','weight'],
  ['Cabin Seven','Riptalon','Riptalon','Riptalon nudges the cabin door. A girl whispers through the keyhole. “One knock and three rings. Remember?”',
   'Nell opens the door. In her hand is a brass key with a single letter scratched into it. L.','cabin'],
  ['Frosted Ticket','lyra','Dr. Lyra','A ticket is frozen to the window in first class. Through the ice you can just make out Dr. Lyra’s name.',
   'Seat 01. The date is tomorrow. There’s a message on the back.','ticket']
 ]
};
