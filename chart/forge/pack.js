'use strict';
// A gold cog around a forge anvil, with the two ribbons of Flight 07.
const forgeMedal='<svg aria-hidden="true" class="prize" viewBox="0 0 76 76">'+
 '<path d="M19 42 8 72l14-5 6 8 10-28 10 28 6-8 14 5-11-30" fill="#bb5c26" stroke="#271d26" stroke-width="3"/>'+
 '<path d="m23 44-8 22 9-4 3 6 8-22m18-2 8 22-9-4-3 6-8-22" fill="#30bfbc"/>'+
 range(10).map(i=>'<path d="M31 11 33 2h10l2 9" transform="rotate('+36*i+' 38 34)" fill="#ffbf3c" stroke="#533122" stroke-width="2.4"/>').join('')+
 '<circle cx="38" cy="34" r="26" fill="#f29028" stroke="#68361c" stroke-width="2"/>'+
 '<circle cx="38" cy="33" r="24" fill="#ffc446" stroke="#fff598" stroke-width="2"/>'+
 '<circle cx="38" cy="34" r="19" fill="#123b48" stroke="#794125" stroke-width="2"/>'+
 '<path fill="#ffd359" d="M21 27h11v-2h22v6l-6 1-6 7 6 4v2H29v-2l6-4-3-5q-8 0-11-7"/>'+
 '<path d="M23 28h10v-2h20M32 43h13" stroke="#fff9c3" stroke-width="2" fill="none"/>'+
 '<path d="m36 15 1 5 5 2-5 1-1 5-2-5-5-1 5-2z" fill="#aaffef"/></svg>';
Object.assign(glyphs,{
 punch:'<path d="M2 5h20v4a3 3 0 0 0 0 6v4H2v-4a3 3 0 0 0 0-6V5zm13 2v1m0 3v2m0 3v1M8 10v4m2-4v4"/>',
 boiler:'<circle cx="12" cy="13" r="9"/><path d="m12 13 4-5M8 2h8M6 13H5m14 0h-1M12 6v1M9 17h6"/>',
 signal:'<rect x="7" y="2" width="10" height="16" rx="4"/><path d="M12 18v4m-5 0h10"/><circle cx="12" cy="7" r="2"/><circle cx="12" cy="13" r="2"/>',
 hoist:'<path d="M2 4h20M5 4v5m14-5v5M12 4v10a4 4 0 1 1-4 4"/><circle cx="12" cy="9" r="3"/>',
 coach:'<rect x="4" y="2" width="16" height="16" rx="3"/><path d="M4 11h16M12 2v9m-4 4h1m6 0h1M8 18l-4 4m12-4 4 4"/>'
});
const puzzlePack={
 session:'forgeSession',region:'Foundry Run & Ironveil',chapter:'The Last Carriage',
 award:'Gold Forge Mastery',medal:forgeMedal,
 standard:[...runGames,...railGames],expert:[...expertRunGames,...expertRailGames],
 inputs:[...runInputs,...railInputs],
 area:i=>i<3?'Foundry Run':i===3?'Ironveil':i<6?'Rail tunnels':'Old Foundry',
 episodes:[
  ['Ticket Punch','riven','Riven','“Two holes and a long slot. See the marks on the press? Sora, hold the stub still.”',
   'The dies click home. The matching ticket carries Iona’s name.','punch'],
  ['Boiler Pressure','Blazetail','Blazetail','Blazetail noses the cold pipe. Someone has scratched a 7 beside the mail tube.',
   'Steam whistles through the tube. A mailbag thumps against the hatch.','boiler'],
  ['Junction Signals','Gearmantis','Gearmantis','Gearmantis points to the centre line. A red mail van is still out there.',
   'Green lights run along the outer tracks. The trolley rolls out of the shed.','signal'],
  ['Ticket Clock','Ferravex','Ferravex','Ferravex has found a clock with a ticket caught inside. The bell is marked 07.',
   'Seven chimes ring across Ironveil. A folded ticket slips through the slot.','clock'],
  ['Signal Relay','riven','Riven','“Sora’s got her ear to the rail. Let’s send their family knock. Two short taps, then a long one.”',
   'A familiar knock comes back. This time, a voice follows it.','radio'],
  ['Cable Winch','Gearmantis','Gearmantis','Gearmantis holds the cable taut. The rescue cradle is swinging below the platform.',
   'The drums settle in line. A pair of goggles catches the light.','hoist'],
  ['Rescue Cradle','Steelarchon','Steelarchon','Steelarchon’s arms are trembling. Sora grabs the centre pin. “Both ends first. Tell me when!”',
   'Sora drives the pin home. The cradle locks beneath the last carriage.','coach']
 ]
};
