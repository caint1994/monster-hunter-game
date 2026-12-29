'use strict';
const dawnHome=typeof window==='undefined'||window.frameElement?.dawnSession?.call!=='below';
const dawnGuide=dawnHome?['lyra','Dr. Lyra']:['riven','Riven'];
const dawnMedal='<svg class="prize" viewBox="0 0 80 80" aria-hidden="true">'+
 '<path d="M20 39 9 75l15-5 6 8 10-28 10 28 6-8 15 5-11-36" fill="#cf4e39" stroke="#18223e" stroke-width="2"/>'+
 '<path d="M25 46 17 69l6-3 6-18m26-2 8 23-6-3-6-18" fill="#ffe27c"/>'+
 '<circle cx="40" cy="34" r="31" fill="#bd6828" stroke="#241938" stroke-width="2"/>'+
 '<circle cx="40" cy="32" r="29" stroke="#ffe48c" fill="#204471" stroke-width="4"/>'+
 '<path d="M14 36 1 20l17 5 9 15M66 36 79 20l-17 5-9 15" fill="#fff6b1" stroke="#f4aa46" stroke-width="2"/>'+
 '<path d="M18 38H62M40 7v7M19 18l7 6m35-6-7 6M28 11l4 7m20-7-4 7M16 28l6 2m42-2-6 2" fill="none" stroke="#ffdf7a" stroke-width="3" stroke-linecap="round"/>'+
 '<path d="M25 36a15 15 0 0 1 30 0" fill="#ffb047"/><path d="M30 36a10 10 0 0 1 20 0" fill="#fff7ba"/>'+
 '<path d="M21 44h38m-32 5h26m-19 5h12" stroke="#69ffe6" stroke-width="3" stroke-linecap="round"/>'+
 '<path d="m62 1 2 9 8 2-8 2-2 8-2-8-8-2 8-2Z" fill="#fffef2"/></svg>';
Object.assign(glyphs,{
 cascade:'<path d="M2 4h8q4 0 4 4v9M6 8h1q3 0 3 4v4M2 13h4v3M2 20q3-3 5 0t5 0t5 0t5 0M20 5v10m-3-3 3 3 3-3"/>',
 sunrise:'<path d="M2 16h20M6 16a6 6 0 0 1 12 0M12 3v3M3 7l2 2m16-2-2 2M5 20h14"/>',
 starMap:'<path d="m3 19 5-9 6 5 6-10"/><circle cx="8" cy="10" r="2"/><circle cx="14" cy="15" r="2"/><path d="M20 2v6m-3-3h6M3 17v4m-2-2h4"/>',
 tideEye:'<path d="M1 11Q12-3 23 11Q12 25 1 11ZM3 20q2-2 5 0t6 0t7 0"/><circle cx="12" cy="11" r="4"/>',
 chainLink:'<path d="m10 6 2-2a6 6 0 0 1 8 8l-3 3m-3 3-2 2a6 6 0 0 1-8-8l3-3m1 7 8-8"/>'
});
const puzzlePack={
 session:'dawnSession',region:'Dawn Ascent, Citadel & Sky Vault',chapter:'The Fourth Knock',
 award:'Gold Dawn Mastery',medal:dawnMedal,
 standard:[...towerGames,...vaultGames],expert:[...expertTowerGames,...expertVaultGames],
 inputs:[...towerInputs,...vaultInputs],
 area:i=>i<3?'Dawn Ascent':i<5?'The Citadel':'Sky Vault',
 episodes:[
  ['Storm Tower',...dawnGuide,dawnHome?
   '“I can hear a child on the line. Every time a lamp goes dark, I lose a word. Can you get them all lit?”':
   '“Someone’s calling from above the storm. Watch the lamps. I’ll keep the wire clear of the rail.”',
   'The last lamp glows. Beneath the thunder you hear the click of a little brass key.','bolt'],
  ['Falls Tower','Tideclaw','Tideclaw','Tideclaw puts an ear to the pipe. Someone is counting behind the waterfall, too quietly to hear over the rush.',
   'The water settles at the second mark. The voice starts counting again. This time you can hear every word.','cascade'],
  ['Sun Tower','Prismwing','Prismwing','Prismwing holds one wing against the shutters. In the gold light, numbers appear under the dust.',
   'Daylight reaches the Sky Key. A small sound travels through the palm of your hand.','sunrise'],
  ['Water Clock','riven','Riven','“Grandad marked the waterline just before midnight. There’s something rolled up behind the minute hand.”',
   'The hand ticks over to 11:59. Riven catches a curl of paper before it falls into the water.','clock'],
  ['Star Chart',...dawnGuide,dawnHome?
   '“The first mark is over the reef. Follow the stars the same way we lit the anchors. See where the lines cross?”':
   '“Start at the Hollow. Grandad drew these stars on the back of every ticket. I thought they were just for me.”',
   'All three marks shine through the paper. There’s a thin blue line on the other side.','starMap'],
  ['Tide Lens','Tideclaw','Tideclaw','Tideclaw stands on tiptoe to see through the lens. Two images of the ferry drift apart every time a wave rolls in.',
   'The rail comes into focus. Beneath it, something as wide as the ferry slowly blinks.','tideEye'],
  ['Broken Chain','Krakenor','Krakenor','Three knocks run up the chain. Krakenor holds the ferry steady. One broken link is all that’s left between you.',
   'You brace against the pull. For a heartbeat, you and Krakenor are holding the same weight.','chainLink']
 ]
};
