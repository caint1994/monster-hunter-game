'use strict';
const chimeMap=typeof window!=='undefined'&&window.frameElement?.chimeSession?.reply==='map';
const bellLight=chimeMap?'#ffed9a':'#8ffff0';
const bellMedal='<svg class="prize" viewBox="0 0 80 80" aria-hidden="true">'+
 '<path d="M20 39 6 73l16-4 7 10 11-29 11 29 7-10 16 4-14-34" fill="#c53540" stroke="#250f26" stroke-width="2"/>'+
 '<path d="M23 45 13 68l10-3 5 8 9-26m20-2 10 23-10-3-5 8-9-26" fill="'+bellLight+'"/>'+
 '<path d="M40 1 64 9 75 32 65 56 40 67 15 56 5 32 16 9Z" stroke="#331832" stroke-width="2" fill="#dc762c"/>'+
 '<circle cx="40" cy="33" r="29" fill="#42224c" stroke="#ffe591" stroke-width="3"/>'+
 '<path d="M21 34q-3-10 3-16m35 16q3-10-3-16M15 31q-1-7 3-12m47 12q1-7-3-12" fill="none" stroke="'+bellLight+'" stroke-width="2.6" stroke-linecap="round"/>'+
 '<circle cx="40" cy="16" r="5" fill="#98243f" stroke="#ffc33e" stroke-width="3"/>'+
 '<circle cx="40" cy="48" r="6" fill="#ff8034" stroke="#ffe682" stroke-width="2"/>'+
 '<path d="M21 44q6-6 6-13c0-19 26-19 26 0q0 7 6 13v3H21Z" fill="#ffa321" stroke="#fff8b8" stroke-width="2"/>'+
 '<path d="M30 40q2-6 2-10t6-8l-1 12-2 6Z" fill="#fff9b5"/><path d="M47 24q3 14 6 16h-8z" fill="#d35e16"/>'+
 '<path d="M23 43h34" stroke="#ac4222" stroke-width="3"/><path d="m56 2 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="#fffde9"/></svg>';
Object.assign(glyphs,{
 span:'<path d="M2 19V6m20 13V6M2 7q10 12 20 0M2 17h20M7 12v5m5-4v4m5-5v5"/>',
 yard:'<path d="M7 3v7l-4 9m9-16v7l-4 9m4-8 4 8m-2-15 7 15M4 7h10M3 15h8m2 1 8-3"/>',
 winch:'<circle cx="12" cy="6" r="3"/><path d="M15 6v4l-3 2v1q6 6 0 8-4 0-4-4l3 1M3 5h5m8 0h5"/>',
 lens:'<path d="M2 18 9 5h6l7 13ZM9 5l3 13 3-13M2 18l12-8m8 8L10 10"/>',
 coil:'<path d="M2 17h4V8a3 3 0 0 1 6 0v7a2 2 0 0 1-4 0v-3a5 5 0 0 1 10 0v5h4M1 14v6m22-6v6"/>',
 timber:'<path d="M3 12h18l-5 7H8ZM6 12V7h8v5m-4-5V3h2v4m-9 15 4-1 5 1 5-1 4 1"/>',
 foundryBell:'<path d="M5 12a7 7 0 0 1 14 0l2 5H3Zm5 8q2 3 4 0M12 2v3M2 9q0-3 3-5m17 5q0-3-3-5"/>'
});
const puzzlePack={
 session:'chimeSession',region:'Cinderfall Rift & Emberdeep',chapter:'The First Bell',
 award:'Gold Bell Mastery',medal:bellMedal,
 standard:[...riftGames,...kilnGames],expert:[...expertRiftGames,...expertKilnGames],
 inputs:[...riftInputs,...kilnInputs],
 area:i=>i<3?'Cinderfall Rift':i<5?'Emberdeep':'The Crucible',
 episodes:[
  ['Blackglass Span',chimeMap?'marina':'riven',chimeMap?'Marina':'Riven',chimeMap?
   '“Look where the lighthouse beam hits the glass. See the scratches? Something crossed here in the dark.”':
   '“The shelter cable runs under this bridge. Slide the glass across and you can see which panes still hold.”',
   'The last pane clicks into place. Damp prints glisten in two rows, one on either side of the rail.','span'],
  ['Switchyard','Gearmantis','Gearmantis','Gearmantis tugs at a signal arm. The gold engine whistles twice, but the line to the cooling mill is blocked.',
   'The engine rolls east. A brass plate rattles loose under the points. Two times are stamped on it, one minute apart.','yard'],
  ['Rescue Cradle','Tideclaw','Tideclaw','A glint of red below the platform. Tideclaw plants both paws on the brake. The sling is still swinging.',
   'The sling comes up light. Tideclaw noses a knot in the thread, and something small rings against the hook.','winch'],
  ['Glass Bench','cinder','Cinder',chimeMap?
   '“You brought the light all this way. Help me piece the lens back together and we can start the west pump.”':
   '“We salvaged these panes from the old lighthouse. When they fit, the sun should reach the west tower.”',
   'A thin stripe of sunlight passes through every pane and lands on the west tower gauge. The needle stirs.','lens'],
  ['Cable Works','riven','Riven',chimeMap?
   '“I found a spare line running to the shelter. We can feed the east tower from here if we join every coil.”':
   '“That’s our shelter line. I recognise the knot. Let’s get power through to the pump on the east side.”',
   'The pump shudders to life. Riven peels a strip of red thread from the last coil and holds it up to the light.','coil'],
  ['Hull Print','Tideclaw','Tideclaw','Tideclaw scratches at a plank from the last ferry. Under the rust you can just make out the start of a groove.',
   'Chalk dust settles along the grain. Tideclaw lays a paw on the paper. The smallest mark fits under one claw.','timber'],
  ['Echo Forge','Lavabastion','Lavabastion','Lavabastion lowers its head to the casting. Three taps travel through the bronze. The hammer hasn’t moved.',
   'The bronze answers. A fourth vibration climbs through the soles of your boots, and the ash lifts off the forge.','foundryBell']
 ]
};
