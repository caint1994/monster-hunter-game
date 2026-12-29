'use strict';
// Flight 07's brass wings sit either side of the pilot's compass.
const wingBadge='<svg aria-hidden="true" class="prize" viewBox="0 0 80 68">'+
 '<path d="M28 34l-6 31 18-9 18 9-6-31" fill="#bc6330" stroke="#352738" stroke-width="3"/>'+
 '<path d="M32 40l-5 18 13-7 13 7-5-18" fill="#3db8c3"/>'+
 [false,true].map(right=>'<g transform="'+(right?'translate(80 0) scale(-1 1)':'')+'">'+
 '<path d="M37 18Q16 17 2 5q-1 10 8 17l-5-1q1 9 11 13h-4q3 9 20 11" fill="#ffbb37" stroke="#4a2930" stroke-width="3" stroke-linejoin="round"/>'+
 '<path d="M5 10q5 10 24 14v-5Q16 17 5 10M9 25q5 6 18 9v-5zm7 12q5 5 12 5v-2z" fill="#fff7b6"/></g>').join('')+
 '<circle cx="40" cy="29" r="21" fill="#ffb62d" stroke="#4a2930" stroke-width="3"/>'+
 '<circle cx="40" cy="29" r="16.5" fill="#10516a" stroke="#fff3af" stroke-width="3"/>'+
 '<path fill="#ffe588" d="m40 12 4 13 11 4-11 4-4 13-4-13-11-4 11-4z"/>'+
 '<path d="M40 21v16l-5-8z" fill="#fffde6"/><circle cx="40" cy="29" r="3.5" fill="#45fff7" stroke="#155f7c" stroke-width="1.5"/></svg>';
Object.assign(glyphs,{
 glider:'<path d="M2 17 12 4l10 13-10-4zM12 5v14m-3-1 3 2 3-2"/>',
 lens:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10a3 3 0 0 1 3-3"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="m3 6 9 7 9-7M4 18l5-7m11 7-5-7"/>',
 bell:'<path d="M5 15V9a7 7 0 0 1 14 0v6l2 3H3zM9 20q3 4 6 0M9 9q0-3 3-3"/>'
});
const puzzlePack={
 session:'wingsSession', region:'Cloudwalk & Skyreach', chapter:'The Missing Flight',
 award:'Gold Wings Mastery',medal:wingBadge,
 standard:[...windGames,...signalGames],expert:[...expertWindGames,...expertSignalGames],
 inputs:[...windInputs,...signalInputs],
 // Follow the story's order even though the glider boards share an index group.
 order:[0,2,1,3,4,5,6],
 area:i=>i<4?'Cloudwalk':['Skyreach','Windway','Eye of the Storm'][i-4],
 episodes:[
  ['Windmill Alignment','Gustrel','Gustrel','Gustrel lands on the windmill. The shadow of a ship slips east. The vanes pull in every direction.',
   'The sails catch the east wind. Down on the launch deck, the first flag lifts.','power'],
  ['Crosswind Navigation','riven','Riven','“That gust nearly took my boots off. Let’s chart a way across before we jump.”',
   'Riven folds the chart and clips it to your glider. The route to the echo lab is clear.','glider'],
  ['Hidden Observatory','lyra','Dr Lyra','An old note sits under the eyepiece. “The lens holds the last thing it saw. Bring the image into focus.”',
   'The shadow has a name. Flight 07. A torn ticket flutters out from behind the lens.','lens'],
  ['Echo Frequency','riven','Riven','“Listen. There’s a voice in that static. I think somebody’s calling the tower.”',
   'A pilot’s voice breaks through. The recording is clear enough to play back at last.','radio'],
  ['The Missing Delivery','riven','Riven','“Sora’s post went missing the day the flight vanished. See if any of these parcels match the old receipt.”',
   'The postage matches. Something small and metal rattles inside the packet marked for Sora.','mail'],
  ['Windway Bells','Zephyris','Zephyris','Zephyris sends a gust up the tower. The pipes still work, but the bells ring in the wrong order.',
   'The last note hangs in the air. The tower answers with a burst of static from Flight 07.','bell'],
  ['Storm Beacon','Gustrel','Gustrel','Three young Gustrel shelter in the cockpit. Rain drips through the roof onto a broken distress beacon.',
   'The beacon flickers back to life. You can send the pilot’s signal now.','bolt']
 ]
};
