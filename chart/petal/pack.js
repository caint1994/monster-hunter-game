'use strict';
// The bell can reach the laboratory or the water below. The two banks
// trade places in the log, but the puzzle IDs and saved flags stay put.
const petalHome=typeof window==='undefined'||window.frameElement?.petalSession?.call!=='below';
const petalLight=petalHome?'#ffe195':'#8ffde6';
const petalMedal='<svg class="prize" viewBox="0 0 80 80" aria-hidden="true">'+
 '<path d="m21 39-15 35 16-4 7 9 11-30 11 30 7-9 16 4-15-35" fill="#bb386a" stroke="#28193e" stroke-width="2"/>'+
 '<path d="m23 45-9 23 10-3 4 7 9-25m20-2 9 23-10-3-4 7-9-25" fill="'+petalLight+'"/>'+
 '<circle cx="40" cy="34" r="32" fill="#bd6d30" stroke="#311944" stroke-width="2"/>'+
 '<circle cx="40" cy="33" r="28" fill="#2e2554" stroke="#ffde7e" stroke-width="3"/>'+
 '<path d="M20 43Q13 22 33 12Q20 28 36 38" fill="#ffed9a"/>'+
 '<path d="M14 49Q40 41 66 49Q43 54 14 49Z" fill="#3ac1b0"/>'+
 '<path d="M41 47Q19 37 23 23Q37 25 41 47ZM39 47Q61 37 57 23Q43 25 39 47Z" fill="#f47542" stroke="#ffe782" stroke-width="2"/>'+
 '<path d="M40 46Q26 32 40 14Q54 32 40 46" fill="#ffbf3a" stroke="#fff7c0" stroke-width="2"/>'+
 '<path d="M40 48Q19 48 15 33Q30 31 40 48ZM40 48Q61 48 65 33Q50 31 40 48Z" fill="#ffbc42" stroke="#ffec97" stroke-width="2"/>'+
 '<path d="M40 27Q31 39 40 46Q49 39 40 27" fill="#fff6cb"/><path d="M30 54h20m-15 3h9" stroke="'+petalLight+'" stroke-width="2"/>'+
 '<path d="m57 1 2 9 8 2-8 2-2 8-2-8-8-2 8-2Z" fill="#fffde5"/></svg>';
Object.assign(glyphs,{
 koi:'<path d="M3 6q10-6 16 4l3-3v10l-4-3Q8 20 3 6Zm6-1q-2 6-5 5m7 5-1 3 5-4M2 20q4-2 8 0t10 0"/><circle cx="6" cy="7" r=".8"/>',
 lily:'<path d="M12 19Q2 18 2 9q6 0 10 10Q22 18 22 9q-6 0-10 10Zm0-1Q4 11 12 2q8 9 0 16M5 21h14"/>',
 piers:'<path d="M2 21V10h7v11m6 0V10h7v11M1 15h22M3 6l3-3 3 3m6-3a4 4 0 0 0 6 4q-4 0-4-5Z"/>',
 panes:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m12 3 4 9M4 8l10 1M5 18l5-9m2 12-4-9m12 4-10-1m9-9-5 9"/>',
 reeds:'<path d="M3 3h4v17H3zM10 6h4v14h-4zM17 9h4v11h-4zM2 14h20M2 17h20"/>',
 quay:'<path d="M1 5h6v5h6v5h6v5M2 20q3-3 6-1t6 0M19 3v9m-3-6 3-3 3 3"/>',
 ferryLamp:'<path d="M2 14h20l-4 5H6ZM6 13V7h12v6M4 7h16l-3-4H7ZM10 9v3m4-3v3M2 22q4-2 8 0t10 0"/>'
});
const puzzlePack={
 session:'petalSession',region:'Moonpetal Way & The Wellspring',chapter:'The Unsent Letter',
 award:'Gold Petal Mastery',medal:petalMedal,
 standard:[...wayGames,...springGames],expert:[...expertWayGames,...expertSpringGames],
 inputs:[...wayInputs,...springInputs],
 order:petalHome?[0,1,2,3,4,5,6]:[0,1,2,4,3,5,6],
 area:i=>i<3?'Moonpetal Way':i<5?(i===3?'Sea Glass':'Singing Reeds'):'The Wellspring',
 episodes:[
  ['Koi Lock','Tideclaw','Tideclaw','Tideclaw taps the lock wheel. A silver koi presses against the bars. Each time it turns, its reflection slips through.',
   'The gate lifts. A flash of silver darts between the open bars and vanishes under a door made of moonlight.','koi'],
  ['Paper Garden',petalHome?'lyra':'riven',petalHome?'Dr. Lyra':'Riven',petalHome?
   '“I recognise that paper. We used to fold the ferry timetables into lilies and float them home from school.”':
   '“There’s writing between the creases. I used to hide notes like that. Try folding it back into a lily.”',
   'Four petals open on the water. The ink that ran off the timetable has gathered into a line of tiny letters.','lily'],
  ['Mirror Pier','Tideclaw','Tideclaw','Across the gap, a little paw reaches for Tideclaw. Its claws are just short of the last plank.',
   'The two planks touch. Tideclaw leans down until its whiskers brush the water. The little one is waiting.','piers'],
  ['Glassworks','Prismwing','Prismwing','Prismwing tilts a wing. Three spots of light dance across a photograph. Most of the ferry is still in shadow.',
   'Light reaches the rail. You can see a loose rope at one end of the ferry and something fine and red at the other.','panes'],
  ['Reed Choir',petalHome?'lyra':'riven',petalHome?'Dr. Lyra':'Riven',petalHome?
   '“Hold the letter near the reeds. Those little marks in the margin match the holes in the pipes.”':
   '“Grandad used to play these while we waited for the ferry. I’d hold my breath to hear the last note.”',
   'The last reed keeps humming after you stop. A man clears his throat. Riven reaches for the letter.','reeds'],
  ['Old Quay','Tideclaw','Tideclaw','A red thread trails from the second step. Tideclaw reaches over the side of the skiff, but the current pulls you away.',
   'The rope settles over the mooring ring. Under the jetty, the reflection of the old clock comes into focus.','quay'],
  ['Waiting Ferry',petalHome?'lyra':'riven',petalHome?'Dr. Lyra':'Riven',petalHome?
   '“Someone’s put a folded lily on that seat. Leave it in the shade. Light the way on either side.”':
   '“I promised to keep that seat. Leave it dark for him. He’ll follow the lamps to the boat.”',
   'The last lamp catches. The seat stays in shadow. On the paper in your hand, a signature slowly appears.','ferryLamp']
 ]
};
